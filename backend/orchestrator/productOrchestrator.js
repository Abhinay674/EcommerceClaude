/**
 * PRODUCT ORCHESTRATOR
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * WHAT IS AN ORCHESTRATOR?
 *
 *   The orchestrator is the "brain" of the workflow. It doesn't do any work
 *   itself — instead it:
 *     1. Creates a Workflow record to track the job
 *     2. Kicks off all agents IN PARALLEL
 *     3. Waits for all of them to finish
 *     4. Combines their results into a single product
 *     5. Saves the product to MongoDB
 *     6. Updates the Workflow record with the final status
 *
 * WHY SEPARATE AGENTS?
 *
 *   Each agent has a single responsibility. Validation doesn't know about SEO.
 *   SEO doesn't know about images. This means:
 *     - You can update one agent without touching the others
 *     - You can add new agents without changing existing ones
 *     - You can test each agent in isolation
 *     - Failures are isolated — one agent failing doesn't crash the pipeline
 *
 * HOW PARALLEL EXECUTION WORKS:
 *
 *   Promise.allSettled([agentA, agentB, agentC]) launches all three AT ONCE.
 *   Node.js starts all async operations simultaneously and waits until every
 *   one of them resolves or rejects. Total time ≈ slowest single agent,
 *   NOT the sum of all agents.
 *
 *   Example: if each agent takes 500ms, parallel = ~500ms, sequential = ~2500ms
 *
 * WHY allSettled (not Promise.all)?
 *
 *   Promise.all short-circuits — if ANY promise rejects, it throws immediately
 *   and you lose all other results. allSettled always waits for every promise
 *   and returns {status: 'fulfilled'|'rejected', value|reason} for each one.
 *   This is critical here because optional agents (SEO, tags) should never
 *   block the mandatory ones (validation, saving).
 * ─────────────────────────────────────────────────────────────────────────────
 */

const crypto = require('crypto');
const Workflow = require('../models/Workflow');
const Product  = require('../models/Product');

const validationAgent    = require('../agents/validationAgent');
const imageAgent         = require('../agents/imageAgent');
const seoAgent           = require('../agents/seoAgent');
const aiDescriptionAgent = require('../agents/aiDescriptionAgent');
const tagGenerationAgent = require('../agents/tagGenerationAgent');

/**
 * Wraps a single agent call with:
 *   - Live status update in Workflow document (running → completed/failed)
 *   - Timing metadata (startedAt / completedAt)
 * This lets the frontend poll and see each agent's progress in real-time.
 */
async function runAgent(agentFn, input, workflowId, agentName) {
  const startedAt = new Date();

  // Mark this agent as "running" in the DB immediately
  await Workflow.findOneAndUpdate(
    { workflowId },
    {
      [`agents.${agentName}.status`]:    'running',
      [`agents.${agentName}.startedAt`]: startedAt,
    }
  );

  try {
    const result = await agentFn(input);

    await Workflow.findOneAndUpdate(
      { workflowId },
      {
        [`agents.${agentName}.status`]:      result.success ? 'completed' : 'failed',
        [`agents.${agentName}.result`]:      result.data,
        [`agents.${agentName}.error`]:       result.error || null,
        [`agents.${agentName}.completedAt`]: new Date(),
      }
    );

    return result;
  } catch (err) {
    await Workflow.findOneAndUpdate(
      { workflowId },
      {
        [`agents.${agentName}.status`]:      'failed',
        [`agents.${agentName}.error`]:       err.message,
        [`agents.${agentName}.completedAt`]: new Date(),
      }
    );
    return { success: false, error: err.message, data: null };
  }
}

/**
 * Main entry point.
 * Called by adminController with the raw form data + uploaded files.
 */
async function orchestrate(productData, files = [], imageUrls = []) {
  // ── STEP 1: Create Workflow record ─────────────────────────────────────────
  // This document is the "job ticket". The frontend polls it to show progress.
  const workflowId = crypto.randomUUID();

  await Workflow.create({
    workflowId,
    status: 'processing',
    inputData: productData,
    agents: {
      validation:    { status: 'pending' },
      image:         { status: 'pending' },
      seo:           { status: 'pending' },
      aiDescription: { status: 'pending' },
      tagGeneration: { status: 'pending' },
    },
  });

  try {
    // ── STEP 2: Launch all agents IN PARALLEL ────────────────────────────────
    //
    // All five agents start at the same time. Node.js doesn't wait for agent 1
    // before starting agent 2 — they all run concurrently.
    //
    // Promise.allSettled returns an array of result objects like:
    //   { status: 'fulfilled', value: { success: true, data: {...} } }
    //   { status: 'rejected',  reason: Error }
    //
    const [valSettled, imgSettled, seoSettled, aiSettled, tagSettled] =
      await Promise.allSettled([
        runAgent(validationAgent.run,    productData,            workflowId, 'validation'),
        runAgent((f) => imageAgent.run(f, imageUrls, productData.category), files, workflowId, 'image'),
        runAgent(seoAgent.run,           productData,            workflowId, 'seo'),
        runAgent(aiDescriptionAgent.run, productData,            workflowId, 'aiDescription'),
        runAgent(tagGenerationAgent.run, productData,            workflowId, 'tagGeneration'),
      ]);

    // ── STEP 3: Unwrap results ───────────────────────────────────────────────
    // allSettled wraps each result — we extract the actual agent return value
    const validation    = valSettled.value  || { success: false, error: valSettled.reason?.message };
    const image         = imgSettled.value  || { success: false };
    const seo           = seoSettled.value  || { success: false };
    const aiDesc        = aiSettled.value   || { success: false };
    const tags          = tagSettled.value  || { success: false };

    // ── STEP 4: Validation gate ──────────────────────────────────────────────
    // Validation is the ONLY critical agent. Everything else is optional.
    // If the product data is invalid, we abort here and save a failed workflow.
    if (!validation.success) {
      await Workflow.findOneAndUpdate(
        { workflowId },
        { status: 'failed', errorMessage: validation.error }
      );
      return { success: false, error: validation.error, workflowId };
    }

    // ── STEP 5: Combine all agent results ────────────────────────────────────
    // Each optional agent's output is used if available, otherwise we fall back
    // to the admin's original input. The product is always saved.
    const finalProductData = {
      name:          productData.name.trim(),
      description:   aiDesc.success ? aiDesc.data.description : productData.description,
      price:         parseFloat(productData.price),
      originalPrice: productData.originalPrice ? parseFloat(productData.originalPrice) : undefined,
      category:      productData.category,
      brand:         productData.brand || 'StyleStore',
      stockCount:    parseInt(productData.stock) || 0,
      inStock:       parseInt(productData.stock) > 0,
      images:        image.success ? image.data.urls : imageUrls.filter(Boolean),
      tags:          tags.success  ? tags.data.tags  : [],
      seo:           seo.success   ? seo.data        : {},
      colors:        productData.colors ? productData.colors.split(',').map((c) => c.trim()).filter(Boolean) : [],
      sizes:         productData.sizes  ? productData.sizes.split(',').map((s) => s.trim()).filter(Boolean)  : [],
      featured:      productData.featured === 'true' || productData.featured === true,
      workflowMetadata: { workflowId, status: 'completed' },
    };

    // ── STEP 6: Save product to MongoDB ─────────────────────────────────────
    const product = await Product.create(finalProductData);

    // ── STEP 7: Mark workflow complete ──────────────────────────────────────
    await Workflow.findOneAndUpdate(
      { workflowId },
      { status: 'completed', finalProductId: product._id }
    );

    return { success: true, product, workflowId };

  } catch (err) {
    // Catch-all for unexpected failures (DB down, etc.)
    await Workflow.findOneAndUpdate(
      { workflowId },
      { status: 'failed', errorMessage: err.message }
    );
    return { success: false, error: err.message, workflowId };
  }
}

module.exports = { orchestrate };

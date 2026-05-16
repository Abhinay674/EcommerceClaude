/**
 * ADMIN CONTROLLER
 *
 * Thin layer between the HTTP route and the orchestrator.
 * Controllers handle request/response — business logic lives in the orchestrator.
 */

const { orchestrate } = require('../orchestrator/productOrchestrator');
const Workflow = require('../models/Workflow');

// POST /api/admin/products
async function uploadProduct(req, res) {
  try {
    const productData = req.body;
    const files = req.files || [];

    // imageUrls can be a single string or an array from the form
    const imageUrls = productData.imageUrls
      ? Array.isArray(productData.imageUrls)
        ? productData.imageUrls
        : [productData.imageUrls]
      : [];

    if (!productData.name || !productData.price || !productData.category) {
      return res.status(400).json({ error: 'Name, price, and category are required to start the workflow' });
    }

    // Hand off to the orchestrator — it runs all agents and saves the product
    const result = await orchestrate(productData, files, imageUrls);

    if (!result.success) {
      return res.status(400).json({ error: result.error, workflowId: result.workflowId });
    }

    res.status(201).json({
      message: 'Product successfully created via multi-agent orchestration',
      product: result.product,
      workflowId: result.workflowId,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/admin/workflow/:workflowId
// Frontend polls this every few seconds to show live agent progress
async function getWorkflowStatus(req, res) {
  try {
    const workflow = await Workflow.findOne({ workflowId: req.params.workflowId })
      .populate('finalProductId', 'name price category images');

    if (!workflow) return res.status(404).json({ error: 'Workflow not found' });

    res.json(workflow);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/admin/workflows
// Shows recent upload history in the admin panel
async function listWorkflows(req, res) {
  try {
    const workflows = await Workflow.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('finalProductId', 'name price category');

    res.json(workflows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { uploadProduct, getWorkflowStatus, listWorkflows };

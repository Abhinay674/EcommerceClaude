/**
 * AI DESCRIPTION AGENT
 *
 * WHY it's a separate agent:
 *   AI calls are expensive, slow, and can fail. Isolating them means a timeout
 *   or quota error here never blocks validation, image processing, or saving.
 *   The orchestrator gracefully falls back to the admin's original description.
 *
 * Behavior:
 *   - If OPENAI_API_KEY is set → calls GPT-3.5 to write a professional description
 *   - If no key or OpenAI fails → uses a well-written template-based fallback
 *
 * OPTIONAL: failure here never stops the product from being saved.
 */

const CATEGORY_HOOKS = {
  shoes:   'crafted for all-day comfort and street-ready style',
  shirts:  'designed with premium fabric for effortless everyday elegance',
  watches: 'engineered with precision for timeless sophistication',
  pants:   'tailored for the perfect fit and lasting all-day comfort',
};

function templateDescription(productData) {
  const { name, category, price, description } = productData;
  const hook = CATEGORY_HOOKS[category] || 'designed with quality and style in mind';
  return (
    `Introducing the ${name}, ${hook}. ` +
    `${description} ` +
    `Priced at just $${price}, it delivers exceptional value without compromising on craftsmanship. ` +
    `A must-have addition to your collection.`
  );
}

async function callOpenAI(productData) {
  // Dynamically require so the app doesn't crash if openai is not installed
  const { OpenAI } = require('openai');
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const prompt =
    `Write a compelling 2-3 sentence product description for an e-commerce store.\n` +
    `Product: ${productData.name}\n` +
    `Category: ${productData.category}\n` +
    `Price: $${productData.price}\n` +
    `Details: ${productData.description}\n` +
    `Focus on benefits and emotional appeal. Keep it under 150 words.`;

  const res = await client.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 180,
    temperature: 0.7,
  });

  return res.choices[0].message.content.trim();
}

async function run(productData) {
  try {
    let description;
    let usedAI = false;

    if (process.env.OPENAI_API_KEY) {
      try {
        description = await callOpenAI(productData);
        usedAI = true;
      } catch (err) {
        console.warn('[aiDescriptionAgent] OpenAI failed, using template:', err.message);
        description = templateDescription(productData);
      }
    } else {
      description = templateDescription(productData);
    }

    return { success: true, data: { description, usedAI } };
  } catch (err) {
    return { success: false, error: err.message, data: null };
  }
}

module.exports = { run };

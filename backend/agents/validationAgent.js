/**
 * VALIDATION AGENT
 *
 * WHY it's a separate agent:
 *   Validation is a distinct concern — it checks business rules independently
 *   of image processing, SEO generation, or AI. Separating it means we can
 *   update validation rules without touching other agents.
 *
 * ROLE in the workflow:
 *   This is the ONLY critical agent. If validation fails, the orchestrator
 *   aborts the entire pipeline. All other agents are optional/degradable.
 */

const Product = require('../models/Product');

async function run(productData) {
  const errors = [];

  // ── Required field checks ──────────────────────────────────────────────────
  if (!productData.name || productData.name.trim() === '') {
    errors.push('Product name is required');
  }
  if (!productData.category) {
    errors.push('Category is required');
  }
  if (!productData.price || isNaN(productData.price)) {
    errors.push('Valid price is required');
  } else if (parseFloat(productData.price) <= 0) {
    errors.push('Price must be greater than 0');
  }
  if (!productData.description || productData.description.trim().length < 10) {
    errors.push('Description must be at least 10 characters');
  }

  // ── Duplicate name check ───────────────────────────────────────────────────
  if (productData.name && errors.length === 0) {
    const existing = await Product.findOne({
      name: { $regex: new RegExp(`^${productData.name.trim()}$`, 'i') },
    });
    if (existing) {
      errors.push(`A product named "${productData.name.trim()}" already exists`);
    }
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join(' | '), data: null };
  }

  return {
    success: true,
    data: {
      name: productData.name.trim(),
      price: parseFloat(productData.price),
      category: productData.category,
      description: productData.description.trim(),
      stock: parseInt(productData.stock) || 0,
    },
  };
}

module.exports = { run };

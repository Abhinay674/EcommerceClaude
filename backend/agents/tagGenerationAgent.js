/**
 * TAG GENERATION AGENT
 *
 * WHY it's a separate agent:
 *   Tags power search, filtering, and recommendations. The generation logic
 *   (combining name tokens, category keywords, and price tiers) is its own
 *   concern — keeping it separate lets you plug in ML-based tagging later
 *   without touching any other part of the pipeline.
 *
 * OPTIONAL: failure here just means the product is saved with no tags.
 */

const CATEGORY_TAGS = {
  shoes:   ['footwear', 'shoes', 'sneakers', 'comfort', 'casual', 'sport'],
  shirts:  ['shirts', 'tops', 'clothing', 'fashion', 'casual'],
  watches: ['watches', 'accessories', 'luxury', 'timepiece', 'elegant'],
  pants:   ['pants', 'bottoms', 'trousers', 'casual', 'fashion'],
};

function priceTier(price) {
  if (price < 50)  return ['budget-friendly', 'affordable'];
  if (price < 150) return ['mid-range', 'value'];
  return ['premium', 'luxury'];
}

async function run(productData) {
  try {
    const { name, category, price } = productData;

    // Extract words longer than 3 chars from the product name
    const nameTokens = name
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);

    const tags = [
      ...new Set([
        ...nameTokens,
        ...(CATEGORY_TAGS[category] || []),
        ...priceTier(parseFloat(price)),
        'new-arrival',
      ]),
    ].slice(0, 12); // cap at 12 tags

    return { success: true, data: { tags } };
  } catch (err) {
    return { success: false, error: err.message, data: null };
  }
}

module.exports = { run };

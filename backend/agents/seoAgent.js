/**
 * SEO AGENT
 *
 * WHY it's a separate agent:
 *   SEO logic has its own rules, character limits, and keyword strategies.
 *   It runs entirely from product data — no external API needed.
 *   Separating it lets you upgrade the SEO strategy without touching
 *   product saving, image handling, or validation.
 *
 * OPTIONAL: If this agent fails, the product is still saved without SEO data.
 */

const CATEGORY_KEYWORDS = {
  shoes:   ['footwear', 'sneakers', 'comfortable shoes', 'casual shoes', 'sport shoes'],
  shirts:  ['clothing', 'top wear', 'fashion', 'casual wear', 'premium shirt'],
  watches: ['timepiece', 'accessories', 'luxury watch', 'wristwatch', 'premium watch'],
  pants:   ['trousers', 'bottoms', 'casual pants', 'fashion', 'denim'],
};

function buildKeywords(name, category, description) {
  const nameWords = name.toLowerCase().split(/\s+/).filter((w) => w.length > 3);

  // Pull meaningful words from description (skip short/common words)
  const descWords = description
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 5)
    .slice(0, 5);

  const catKeywords = CATEGORY_KEYWORDS[category] || [];

  return [...new Set([...nameWords, ...catKeywords, ...descWords])].slice(0, 10);
}

async function run(productData) {
  try {
    const { name, category, description, price } = productData;
    const capCategory = category.charAt(0).toUpperCase() + category.slice(1);

    const title = `${name} - Premium ${capCategory} | StyleStore`;

    // Meta description: 155–160 chars is ideal for Google
    const snippet = description.length > 100 ? description.slice(0, 100) + '...' : description;
    const metaDescription = `Shop ${name} at StyleStore. ${snippet} From $${price}. Free shipping on orders over $75.`.slice(0, 160);

    const keywords = buildKeywords(name, category, description);

    return { success: true, data: { title, metaDescription, keywords } };
  } catch (err) {
    return { success: false, error: err.message, data: null };
  }
}

module.exports = { run };

/**
 * IMAGE AGENT
 *
 * WHY it's a separate agent:
 *   Image handling is completely different from product data handling — it deals
 *   with files, URLs, sizes, and thumbnails. In production this agent would call
 *   Cloudinary or S3. Keeping it separate means swapping cloud providers only
 *   touches this one file.
 *
 * What it does:
 *   - Accepts uploaded files (via multer) and/or image URLs
 *   - Validates and normalizes them into a consistent format
 *   - Falls back to curated category images so every product always has an image
 *   - Returns final image URL list used to save into the product
 *
 * NOTE on Vercel/serverless: file uploads don't persist after the request ends.
 *   On live deployments, always use image URLs in the admin form.
 */

// Curated Unsplash fallback images per category
// Used when no image is provided — guarantees every product always has a photo
const CATEGORY_FALLBACKS = {
  shoes: [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80&fit=crop',
    'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80&fit=crop',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80&fit=crop',
  ],
  shirts: [
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80&fit=crop',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80&fit=crop',
    'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&q=80&fit=crop',
  ],
  watches: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80&fit=crop',
    'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=600&q=80&fit=crop',
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80&fit=crop',
  ],
  pants: [
    'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80&fit=crop',
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80&fit=crop',
    'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80&fit=crop',
  ],
  default: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80&fit=crop',
  ],
};

async function run(files = [], imageUrls = [], category = '') {
  try {
    const images = [];

    // ── Uploaded files (local dev only — Vercel has no persistent disk) ───────
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    if (files && files.length > 0) {
      for (const file of files) {
        images.push({
          url: `${baseUrl}/uploads/${file.filename}`,
          originalName: file.originalname,
          sizeBytes: file.size,
        });
      }
    }

    // ── Image URLs entered by admin ───────────────────────────────────────────
    if (imageUrls && imageUrls.length > 0) {
      for (const url of imageUrls) {
        const trimmed = url.trim();
        if (trimmed && trimmed.startsWith('http')) {
          images.push({ url: trimmed });
        }
      }
    }

    // ── Fallback: always guarantee at least one image ─────────────────────────
    // Picks one random fallback from the matching category so the product card
    // never shows a broken image icon on the live site
    if (images.length === 0) {
      const pool = CATEGORY_FALLBACKS[category] || CATEGORY_FALLBACKS.default;
      const fallback = pool[Math.floor(Math.random() * pool.length)];
      images.push({ url: fallback, isFallback: true });
    }

    return {
      success: true,
      data: {
        urls: images.map((img) => img.url),
        count: images.length,
        hasFallback: images.some((img) => img.isFallback),
        totalSizeBytes: files ? files.reduce((acc, f) => acc + (f.size || 0), 0) : 0,
      },
    };
  } catch (err) {
    return { success: false, error: err.message, data: null };
  }
}

module.exports = { run };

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
 *   - Returns final image URL list used to save into the product
 *
 * NOTE: This is an OPTIONAL agent. If it fails, the orchestrator will still
 *   save the product using the raw image URLs provided by the admin.
 */

async function run(files = [], imageUrls = []) {
  try {
    const images = [];

    // Process multer-uploaded files → served from /uploads/ static route
    // Use full backend URL so images resolve correctly from any frontend origin
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    if (files && files.length > 0) {
      for (const file of files) {
        images.push({
          url: `${baseUrl}/uploads/${file.filename}`,
          originalName: file.originalname,
          sizeBytes: file.size,
          optimized: true,
        });
      }
    }

    // Process URL inputs — filter out empty strings
    if (imageUrls && imageUrls.length > 0) {
      for (const url of imageUrls) {
        if (url && url.startsWith('http')) {
          images.push({ url, optimized: false });
        }
      }
    }

    if (images.length === 0) {
      return { success: false, error: 'No valid images provided', data: null };
    }

    return {
      success: true,
      data: {
        urls: images.map((img) => img.url),
        count: images.length,
        totalSizeBytes: files ? files.reduce((acc, f) => acc + (f.size || 0), 0) : 0,
      },
    };
  } catch (err) {
    return { success: false, error: err.message, data: null };
  }
}

module.exports = { run };

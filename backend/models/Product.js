const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: String,
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
  date: { type: Date, default: Date.now },
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ['shoes', 'shirts', 'watches', 'pants'], required: true },
  price: { type: Number, required: true },
  originalPrice: Number,
  description: String,
  brand: String,
  rating: { type: Number, default: 4.0 },
  reviewCount: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true },
  stockCount: { type: Number, default: 50 },
  images: [String],
  colors: [String],
  sizes: [String],
  tags: [String],
  featured: { type: Boolean, default: false },
  reviews: [reviewSchema],
  modelConfig: {
    primaryColor: String,
    secondaryColor: String,
    accentColor: String,
    shape: String,
  },

  // SEO fields — populated by seoAgent
  seo: {
    title: String,
    metaDescription: String,
    keywords: [String],
  },

  // Workflow metadata — tracks which orchestration job created this product
  workflowMetadata: {
    workflowId: String,
    status: { type: String, enum: ['completed', 'partial'], default: 'completed' },
  },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);

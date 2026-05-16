const mongoose = require('mongoose');

// Sub-schema to track each agent's individual result
// Each agent runs independently and reports its own status
const agentResultSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'running', 'completed', 'failed', 'skipped'],
      default: 'pending',
    },
    result: mongoose.Schema.Types.Mixed,   // agent's output data
    error: String,                          // error message if agent failed
    startedAt: Date,
    completedAt: Date,
  },
  { _id: false }
);

// Main workflow schema — one document per product upload attempt
const workflowSchema = new mongoose.Schema(
  {
    workflowId: { type: String, required: true, unique: true },

    // Overall pipeline status
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },

    // One entry per agent — tracks each agent independently
    agents: {
      validation:    { type: agentResultSchema, default: () => ({}) },
      image:         { type: agentResultSchema, default: () => ({}) },
      seo:           { type: agentResultSchema, default: () => ({}) },
      aiDescription: { type: agentResultSchema, default: () => ({}) },
      tagGeneration: { type: agentResultSchema, default: () => ({}) },
    },

    inputData: mongoose.Schema.Types.Mixed,           // original form data
    finalProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    errorMessage: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Workflow', workflowSchema);

const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
  {
    candidate: {
      name: { type: String, required: true },
      experience: { type: String, required: true }
    },
    target: {
      company: { type: String, required: true },
      role: { type: String, required: true }
    },
    jd: { type: String, required: true },
    resume: {
      filename: { type: String, required: true },
      mimetype: { type: String, required: true }
    },
    result: {
      match: { type: Object, default: {} },
      plan: { type: Object, default: {} },
      mock: { type: Object, default: {} },
      fixes: { type: Object, default: {} },
      resources: { type: Object, default: {} }
    }
  },
  {
    timestamps: true
  }
);

analysisSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Analysis", analysisSchema);

const mongoose = require("mongoose");

const pdfSchema = new mongoose.Schema(
  {
    pdfId: { type: String, required: true },
    buyers: [
      {
        buyerId: { type: mongoose.Schema.Types.ObjectId, ref: "Buyer", required: true },
        openedCount: { type: Number, default: 0 },
        pdfDownloaded: { type: Boolean, default: false },
        lastOpenedAt: { type: Date },
        pageAnalytics: [
          {
            pageNumber: { type: Number, required: true },
            timeSpent: { type: Number, default: 0 },
            viewCount: { type: Number, default: 0 },
          },
        ],
      },
    ],
    workflowId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Workflow",
        required: true,
    },
    pdfLink: { type: String, required: true },
    orgId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organization',
        required: true
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pdf", pdfSchema);

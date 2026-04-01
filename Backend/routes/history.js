const express = require("express");
const Analysis = require("../models/Analysis");

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const analyses = await Analysis.find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json(analyses);
  } catch (error) {
    console.error("History fetch error:", error.message);
    res.status(500).json({ error: "Unable to fetch saved analyses." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id).lean();

    if (!analysis) {
      return res.status(404).json({ error: "Analysis not found." });
    }

    res.json(analysis);
  } catch (error) {
    console.error("History detail error:", error.message);
    res.status(500).json({ error: "Unable to fetch analysis detail." });
  }
});

module.exports = router;

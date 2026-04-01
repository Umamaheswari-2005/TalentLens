const express  = require("express");
const axios    = require("axios");
const FormData = require("form-data");
const upload   = require("../middleware/upload");
const Analysis = require("../models/Analysis");
const router   = express.Router();
const PYTHON_SERVICE_URL = (process.env.PYTHON_SERVICE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

router.post("/", upload.single("resume"), async (req, res) => {
  try {
    const { jd, name, company, role, experience } = req.body;

    if (!req.file || !jd || !name || !company || !role || !experience) {
      return res.status(400).json({ error: "All fields and resume file are required." });
    }

    const form = new FormData();
    form.append("resume",     req.file.buffer, {
      filename:    req.file.originalname,
      contentType: req.file.mimetype
    });
    form.append("jd",         jd);
    form.append("name",       name);
    form.append("company",    company);
    form.append("role",       role);
    form.append("experience", experience);

    const response = await axios.post(
      `${PYTHON_SERVICE_URL}/analyze`,
      form,
      {
        headers: form.getHeaders(),
        timeout: 120000
      }
    );

    const saved = await Analysis.create({
      candidate: {
        name,
        experience
      },
      target: {
        company,
        role
      },
      jd,
      resume: {
        filename: req.file.originalname,
        mimetype: req.file.mimetype
      },
      result: response.data
    });

    res.json({
      ...response.data,
      analysisId: saved._id,
      createdAt: saved.createdAt
    });

  } catch (err) {
    console.error("Analysis error:", err.message);
    res.status(500).json({ error: err.response?.data?.detail || err.message });
  }
});

module.exports = router;

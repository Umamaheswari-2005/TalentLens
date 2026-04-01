require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connectToDatabase } = require("./db");
const analyze = require("./routes/analyze");
const history = require("./routes/history");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/analyze", analyze);
app.use("/api/analyses", history);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

connectToDatabase()
  .then(() => {
    console.log(`MongoDB connected at ${process.env.MONGODB_URI || "mongodb://localhost:27017/"}`);
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });

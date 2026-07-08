require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const clientRoutes = require("./routes/clients");
const templateRoutes = require("./routes/templates");
const nutritionRoutes = require("./routes/nutrition");
const applicationRoutes = require("./routes/applications");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/nutrition", nutritionRoutes);
app.use("/api/applications", applicationRoutes);

// Fallback error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`FitGrid API running on port ${PORT}`);
});

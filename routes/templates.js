const express = require("express");
const { getDb, nextId } = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

// GET /api/templates
router.get("/", async (req, res) => {
  const db = await getDb();
  const templates = db.data.templates.filter((t) => t.trainerId === req.trainerId);
  res.json(templates);
});

// POST /api/templates
router.post("/", async (req, res) => {
  const { name, exercises } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Template name is required." });
  }
  if (!Array.isArray(exercises) || exercises.length === 0) {
    return res.status(400).json({ error: "At least one exercise is required." });
  }

  const db = await getDb();
  const template = {
    id: nextId(),
    trainerId: req.trainerId,
    name: name.trim(),
    exercises: exercises.map((ex) => ({
      id: nextId(),
      name: ex.name,
      sets: ex.sets,
      reps: ex.reps,
      weight: ex.weight || "",
    })),
    createdAt: new Date().toISOString(),
  };
  db.data.templates.push(template);
  await db.write();
  res.status(201).json(template);
});

// DELETE /api/templates/:id
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  const before = db.data.templates.length;
  db.data.templates = db.data.templates.filter((t) => !(t.id === id && t.trainerId === req.trainerId));
  if (db.data.templates.length === before) {
    return res.status(404).json({ error: "Template not found." });
  }
  // Unassign this plan from any clients that had it
  db.data.clients.forEach((c) => {
    if (c.trainerId === req.trainerId && c.planId === id) c.planId = null;
  });
  await db.write();
  res.status(204).end();
});

module.exports = router;

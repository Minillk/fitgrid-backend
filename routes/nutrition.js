const express = require("express");
const { getDb, nextId } = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

async function assertOwnsClient(db, clientId, trainerId) {
  return db.data.clients.some((c) => c.id === clientId && c.trainerId === trainerId);
}

// GET /api/nutrition/:clientId
router.get("/:clientId", async (req, res) => {
  const clientId = Number(req.params.clientId);
  const db = await getDb();

  if (!(await assertOwnsClient(db, clientId, req.trainerId))) {
    return res.status(404).json({ error: "Client not found." });
  }

  const logs = db.data.nutritionLogs.filter((m) => m.clientId === clientId);
  res.json(logs);
});

// POST /api/nutrition/:clientId
router.post("/:clientId", async (req, res) => {
  const clientId = Number(req.params.clientId);
  const db = await getDb();

  if (!(await assertOwnsClient(db, clientId, req.trainerId))) {
    return res.status(404).json({ error: "Client not found." });
  }

  const { name, calories, protein, carbs, fat } = req.body;
  if (!name || !name.trim() || calories === undefined) {
    return res.status(400).json({ error: "Meal name and calories are required." });
  }

  const entry = {
    id: nextId(),
    clientId,
    name: name.trim(),
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    calories: Number(calories) || 0,
    protein: Number(protein) || 0,
    carbs: Number(carbs) || 0,
    fat: Number(fat) || 0,
    createdAt: new Date().toISOString(),
  };
  db.data.nutritionLogs.push(entry);
  await db.write();
  res.status(201).json(entry);
});

// DELETE /api/nutrition/:clientId/:mealId
router.delete("/:clientId/:mealId", async (req, res) => {
  const clientId = Number(req.params.clientId);
  const mealId = Number(req.params.mealId);
  const db = await getDb();

  if (!(await assertOwnsClient(db, clientId, req.trainerId))) {
    return res.status(404).json({ error: "Client not found." });
  }

  const before = db.data.nutritionLogs.length;
  db.data.nutritionLogs = db.data.nutritionLogs.filter(
    (m) => !(m.id === mealId && m.clientId === clientId)
  );
  if (db.data.nutritionLogs.length === before) {
    return res.status(404).json({ error: "Meal entry not found." });
  }
  await db.write();
  res.status(204).end();
});

module.exports = router;

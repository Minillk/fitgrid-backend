const express = require("express");
const { getDb, nextId } = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// GET /api/clients
router.get("/", async (req, res) => {
  const db = await getDb();
  const clients = db.data.clients.filter((c) => c.trainerId === req.trainerId);
  res.json(clients);
});

// POST /api/clients
router.post("/", async (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Client name is required." });
  }

  const db = await getDb();
  const client = {
    id: nextId(),
    trainerId: req.trainerId,
    name: name.trim(),
    initials: initials(name),
    planId: null,
    compliance: 0,
    lastCheckin: "Never",
    createdAt: new Date().toISOString(),
  };
  db.data.clients.push(client);
  await db.write();
  res.status(201).json(client);
});

// PATCH /api/clients/:id
router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  const client = db.data.clients.find((c) => c.id === id && c.trainerId === req.trainerId);
  if (!client) return res.status(404).json({ error: "Client not found." });

  const { planId, compliance, lastCheckin, name } = req.body;
  if (planId !== undefined) client.planId = planId;
  if (compliance !== undefined) client.compliance = compliance;
  if (lastCheckin !== undefined) client.lastCheckin = lastCheckin;
  if (name !== undefined) {
    client.name = name;
    client.initials = initials(name);
  }

  await db.write();
  res.json(client);
});

// DELETE /api/clients/:id
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  const before = db.data.clients.length;
  db.data.clients = db.data.clients.filter((c) => !(c.id === id && c.trainerId === req.trainerId));
  if (db.data.clients.length === before) {
    return res.status(404).json({ error: "Client not found." });
  }
  await db.write();
  res.status(204).end();
});

module.exports = router;

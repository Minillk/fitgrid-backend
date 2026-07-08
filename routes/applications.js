const express = require("express");
const { getDb, nextId } = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// POST /api/applications — public, called from the marketing landing page.
// No auth: this is how a stranger becomes a lead in the first place.
router.post("/", async (req, res) => {
  const { name, email, tier, triedBefore, whyNow } = req.body;

  if (!name || !name.trim() || !email || !email.trim()) {
    return res.status(400).json({ error: "Name and email are required." });
  }

  const db = await getDb();
  const application = {
    id: nextId(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    tier: tier || "Not sure yet",
    triedBefore: triedBefore || "",
    whyNow: whyNow || "",
    status: "new",
    createdAt: new Date().toISOString(),
  };
  db.data.applications.push(application);
  await db.write();

  res.status(201).json({ received: true });
});

// GET /api/applications — protected. The trainer/admin reviews leads here.
router.get("/", requireAuth, async (req, res) => {
  const db = await getDb();
  const sorted = [...db.data.applications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(sorted);
});

// PATCH /api/applications/:id — protected. Mark reviewed/accepted/declined.
router.patch("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  const application = db.data.applications.find((a) => a.id === id);
  if (!application) return res.status(404).json({ error: "Application not found." });

  const { status } = req.body;
  if (status !== undefined) application.status = status;

  await db.write();
  res.json(application);
});

module.exports = router;

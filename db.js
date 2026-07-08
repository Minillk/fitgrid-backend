const { JSONFilePreset } = require("lowdb/node");
const path = require("path");
const fs = require("fs");

const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

// A fresh deploy (e.g. cloned from GitHub, which doesn't track empty
// folders) won't have this directory yet — create it before lowdb needs it.
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const defaultData = {
  users: [],       // { id, name, email, passwordHash, createdAt }
  clients: [],      // { id, trainerId, name, initials, planId, compliance, lastCheckin, createdAt }
  templates: [],    // { id, trainerId, name, exercises: [{id,name,sets,reps,weight}], createdAt }
  nutritionLogs: [], // { id, clientId, name, time, calories, protein, carbs, fat, createdAt }
  applications: [], // { id, name, email, tier, triedBefore, whyNow, status, createdAt }
};

let dbInstance = null;

async function getDb() {
  if (!dbInstance) {
    dbInstance = await JSONFilePreset(DB_FILE, defaultData);
  }
  return dbInstance;
}

let counter = Date.now();
function nextId() {
  counter += 1;
  return counter;
}

module.exports = { getDb, nextId };

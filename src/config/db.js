const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const seed = require("./seed");

const db = new DatabaseSync(process.env.DB_FILE || path.join(__dirname, "../../data/shop.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS components(
    id INTEGER PRIMARY KEY, category TEXT NOT NULL, brand TEXT NOT NULL, name TEXT NOT NULL,
    price INTEGER NOT NULL, specs TEXT NOT NULL DEFAULT '{}', promo INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS quotes(
    id INTEGER PRIMARY KEY, customer TEXT NOT NULL, phone TEXT NOT NULL, items TEXT NOT NULL,
    total INTEGER NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
`);

if (!db.prepare("SELECT COUNT(*) AS n FROM components").get().n) {
  const add = db.prepare("INSERT INTO components(category,brand,name,price,specs) VALUES(?,?,?,?,?)");
  for (const c of seed) add.run(c.category, c.brand, c.name, c.price, JSON.stringify(c.specs));
}
module.exports = db;

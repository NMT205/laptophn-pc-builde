const db = require("../config/db");
const map = (r) => r && { ...r, specs: JSON.parse(r.specs), promo: !!r.promo };
const values = (c) => [c.category, c.brand, c.name, c.price, JSON.stringify(c.specs), c.promo ? 1 : 0];

module.exports = {
  all: () => db.prepare("SELECT * FROM components ORDER BY category, promo DESC, price").all().map(map),
  find: (id) => map(db.prepare("SELECT * FROM components WHERE id=?").get(id)),
  create: (c) => db.prepare("INSERT INTO components(category,brand,name,price,specs,promo) VALUES(?,?,?,?,?,?)").run(...values(c)),
  update: (id, c) => db.prepare("UPDATE components SET category=?,brand=?,name=?,price=?,specs=?,promo=? WHERE id=?").run(...values(c), id),
  remove: (id) => db.prepare("DELETE FROM components WHERE id=?").run(id),
};

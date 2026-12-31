const db = require("../config/db");
module.exports = {
  create: (q) => db.prepare("INSERT INTO quotes(customer,phone,items,total) VALUES(?,?,?,?)")
    .run(q.customer, q.phone, JSON.stringify(q.items), q.total),
  all: () => db.prepare("SELECT * FROM quotes ORDER BY id DESC").all()
    .map((q) => ({ ...q, items: JSON.parse(q.items) })),
};

import db from "./shared/db.js";

const id = process.argv[2];

if (id) {
  db.run(`DELETE FROM contacts WHERE id = ?`, [id], function (err) {
    if (err) {
      console.error(err.message);
      db.close();
      return;
    }
    if (this.changes === 0) {
      console.warn("Контакт с id", id, "не найден");
    } else {
      console.info("Удалён контакт с id:", id);
    }
    db.close();
  });
} else {
  console.warn("Введите ID");
  console.warn("node deleteDB.js <id> или npm run delete -- <id>");
}

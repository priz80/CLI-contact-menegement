import db from "./shared/db.js";

const nameIdx = process.argv.indexOf("--name");
const phoneIdx = process.argv.indexOf("--phone");
const emailIdx = process.argv.indexOf("--email");

const filters = {
  name: nameIdx !== -1 ? process.argv[nameIdx + 1] : undefined,
  phone: phoneIdx !== -1 ? process.argv[phoneIdx + 1] : undefined,
  email: emailIdx !== -1 ? process.argv[emailIdx + 1] : undefined,
};

const filterKey = Object.keys(filters).find((k) => filters[k]);

if (filterKey) {
  const query = `SELECT * FROM contacts WHERE ${filterKey} = ?`;
  db.all(query, [filters[filterKey]], (err, rows) => {
    if (err) return console.error(err.message);
console.info(
  "Найдено по фильтру:",
);
    console.table(rows.length ? rows : "Контакт не найден");
    console.warn(
      "Формат фильтра: node readDB.js --name <name> | --phone <phone> | --email <email> или npm run read -- --name <name> | --phone <phone> | --email <email>"
    );
    db.close();
  });
} else {
  db.all("SELECT * FROM contacts", (err, rows) => {
    if (err) return console.error(err.message);
    console.table(rows.length ? rows : "Контактов нет");
    console.warn(
      "Формат фильтра: node readDB.js --name <name> | --phone <phone> | --email <email> или npm run read -- --name <name> | --phone <phone> | --email <email>",
    );
    db.close();
  });
}

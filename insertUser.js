import db from "./shared/db.js";

const nameIdx = process.argv.indexOf("--name");
const phoneIdx = process.argv.indexOf("--phone");
const emailIdx = process.argv.indexOf("--email");

const name = nameIdx !== -1 ? process.argv[nameIdx + 1] : null;
const phone = phoneIdx !== -1 ? process.argv[phoneIdx + 1] : null;
const email = emailIdx !== -1 ? process.argv[emailIdx + 1] : null;

const usageText =
  "Использование: node insertUser.js --name <name> --phone <phone> --email <email> или npm run insert -- --name <name> --phone <phone> --email <email>";

// --- Валидация на уровне JS ---

if (!name) {
  console.warn("Поле name обязательно");
  console.warn(usageText);
  process.exit(1);
}

if (!phone) {
  console.warn("Поле phone обязательно");
  console.warn(usageText);
  process.exit(1);
}

// if (!email) {
//   console.warn("Поле email обязательно");
//   console.warn(usageText);
//   process.exit(1);
// }

// Телефон: только цифры, +, -, (), пробел; очищенный — 10-12 цифр
if (phone) {
  const cleanPhone = phone.replace(/[+() -]/g, "");
  if (
    !/^[0-9+() -]+$/.test(phone) ||
    cleanPhone.length < 10 ||
    cleanPhone.length > 12
  ) {
    console.warn(
      "Неверный формат телефона (только цифры, +, -, (), пробел; 10-12 цифр)",
    );
    process.exit(1);
  }
}

// Email: содержит @ и .
if (email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    console.warn("Неверный формат email (должен содержать @ и .)");
    process.exit(1);
  }
}

db.serialize(() => {
  db.run(
    "INSERT INTO contacts (name, phone, email) VALUES (?, ?, ?)",
    [name, phone, email],
    function (err) {
      if (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
          console.warn("Контакт с таким именем или телефоном уже существует");
          if (name) {
            db.all(
              "SELECT* FROM contacts WHERE name=?",
              [name],
              (err, rows) => {
                if (err) {
                  console.error(err.message);
                  return;
                }
                if (rows.length > 0) {
                  console.info("Совпадение name:");
                  console.table(rows);
                }
              },
            );
          }
          if (phone) {
            db.all(
              "SELECT* FROM contacts WHERE phone=?",
              [phone],
              (err, rows) => {
                if (err) {
                  console.error(err.message);
                  return;
                }
                if (rows.length > 0) {
                  console.info("Совпадение phone:");
                  console.table(rows);
                }
              },
            );
          }
        } else {
          console.error("Ошибка:", err.message);
        }
        db.close();
        return;
      }

      console.info("Добавлен контакт с id:", this.lastID);

      // Запрос после вставки — внутри коллбэка
      db.all("SELECT * FROM contacts WHERE name = ?", [name], (err, rows) => {
        if (err) {
          console.error("Ошибка:", err.message);
          db.close();
          return;
        }
        if (rows.length > 0) {
          console.table(rows);
        }
        db.close();
      });
    },
  );
});

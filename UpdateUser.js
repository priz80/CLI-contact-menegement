import db from "./shared/db.js";

const idIdx = process.argv.indexOf("--id");
const phoneIdx = process.argv.indexOf("--phone");
const emailIdx = process.argv.indexOf("--email");

const id = idIdx !== -1 ? process.argv[idIdx + 1] : null;
const phone = phoneIdx !== -1 ? process.argv[phoneIdx + 1] : null;
const email = emailIdx !== -1 ? process.argv[emailIdx + 1] : null;

const useText =
  "Использование: node updateDB.js --id <id> --phone <phone> | --email <email> или npm run update -- --id <id> --phone <phone> | --email <email>";

// --- Валидация ---

if (!id) {
  console.warn(useText);
  db.close();
  process.exit(1);
}

if (!phone && !email) {
  console.warn("Укажите --phone и/или --email");
  console.warn(useText);
  db.close();
  process.exit(1);
}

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
    db.close();
    process.exit(1);
  }
}

if (email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    console.warn("Неверный формат email (должен содержать @ и .)");
    process.exit(1);
  }
}

db.serialize(() => {
  let pending = 0;
  let completed = 0;

  function onDone() {
    completed++;
    if (completed === pending) {
      db.all("SELECT * FROM contacts WHERE id = ?", [id], (err, rows) => {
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
    }
  }

  if (phone) {
    pending++;
    db.run(
      "UPDATE contacts SET phone = ? WHERE id = ?",
      [phone, id],
      function (err) {
        if (err) {
          console.error("Ошибка:", err.message);
          // Не закрываем БД — ждём завершения email-обновления
          completed++;
          if (completed === pending) db.close();
          return;
        }
        console.info(`Обновлён phone у контакта с id: ${id}`);
        onDone();
      },
    );
  }

  if (email) {
    pending++;
    db.run(
      "UPDATE contacts SET email = ? WHERE id = ?",
      [email, id],
      function (err) {
        if (err) {
          console.error("Ошибка:", err.message);
          completed++;
          if (completed === pending) db.close();
          return;
        }
        console.info(`Обновлён email у контакта с id: ${id}`);
        onDone();
      },
    );
  }
});

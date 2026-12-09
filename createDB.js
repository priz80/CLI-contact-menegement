import db from "./shared/db.js";
// Сначала проверяем, существует ли таблица
db.get(
  "SELECT name FROM sqlite_master WHERE type='table' AND name='contacts'",
  (err, row) => {
    if (err) {
      console.error("Ошибка:", err.message);
      db.close();
      return;
    }

    if (row) {
      console.warn(
        "Создание таблицы 'contacts' отклонено! Таблица 'contacts' уже существует:",
      );
      db.all("SELECT * FROM contacts", (err, rows) => {
        if (err) {
          console.error("Ошибка:", err.message);
          db.close();
          return;
        }
        if (rows.length > 0) {
          console.table(rows);
        } else {
          console.log("Нет данных в таблице");
        }
      });
      db.close();
      return;
    }

    // Таблицы нет — создаём
    db.run(
      `
      CREATE TABLE contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        phone TEXT UNIQUE CHECK (
          phone NOT GLOB '*[^0-9+() -]*'
          AND LENGTH(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone, '+', ''), '-', ''), '(', ''), ')', ''), ' ', '')) BETWEEN 10 AND 12
        ),
        email TEXT CHECK (
          email LIKE '%@%.%'
          AND LENGTH(email) >= 5
          AND email NOT LIKE '% %'
        )
      )`,
      (err) => {
        if (err) {
          console.error("Ошибка:", err.message);
          db.close();
          return;
        }
        console.info("Таблица 'contacts' создана!");
        db.close();
      },
    );
  },
);

const db = require("../db");
require("dotenv").config();

async function initDb() {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(180) NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS pengurus (
        id SERIAL PRIMARY KEY,
        foto_url TEXT,
        nama VARCHAR(150) NOT NULL,
        npm VARCHAR(80) NOT NULL,
        jabatan VARCHAR(150) NOT NULL,
        bio TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    console.log("Database berhasil disiapkan: tabel users dan pengurus sudah tersedia.");
  } catch (error) {
    console.error("Gagal menyiapkan database:", error.message);
    process.exitCode = 1;
  } finally {
    await db.pool.end();
  }
}

initDb();

const { Pool } = require("pg");
require("dotenv").config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn("DATABASE_URL belum diisi. Isi file .env sebelum menjalankan backend atau script database.");
}

const shouldUseSSL =
  typeof connectionString === "string" &&
  (connectionString.includes("neon.tech") || connectionString.includes("sslmode=require"));

const pool = new Pool({
  connectionString,
  ssl: shouldUseSSL ? { rejectUnauthorized: false } : false
});

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params)
};

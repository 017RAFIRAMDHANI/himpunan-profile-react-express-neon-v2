const bcrypt = require("bcryptjs");
const db = require("../db");
require("dotenv").config();

async function seedAdmin() {
  const name = process.env.ADMIN_SEED_NAME || "Admin Himpunan";
  const email = (process.env.ADMIN_SEED_EMAIL || "admin@himpunan.test").toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD || "Admin12345!";

  if (password.length < 8) {
    console.error("ADMIN_SEED_PASSWORD minimal 8 karakter.");
    process.exit(1);
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    await db.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = 'admin'`,
      [name, email, passwordHash]
    );

    console.log("Admin berhasil dibuat / diperbarui.");
    console.log(`Email   : ${email}`);
    console.log(`Password: ${password}`);
    console.log("Gunakan data ini untuk login di /admin.");
  } catch (error) {
    console.error("Gagal membuat admin:", error.message);
    process.exitCode = 1;
  } finally {
    await db.pool.end();
  }
}

seedAdmin();

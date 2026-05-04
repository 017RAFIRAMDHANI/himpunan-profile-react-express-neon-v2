const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const db = require("./db");
const { requireAuth } = require("./middleware/auth");

const app = express();

const corsOrigin = process.env.CORS_ORIGIN;
app.use(
  cors({
    origin: corsOrigin && corsOrigin.trim() !== "" ? corsOrigin : true,
    credentials: true
  })
);
app.use(express.json({ limit: "2mb" }));

function normalizePengurus(body) {
  return {
    foto_url: (body.foto_url || "").trim(),
    nama: (body.nama || "").trim(),
    npm: (body.npm || "").trim(),
    jabatan: (body.jabatan || "").trim(),
    bio: (body.bio || "").trim()
  };
}

function validatePengurus(data) {
  const errors = [];
  if (!data.nama) errors.push("Nama wajib diisi.");
  if (!data.npm) errors.push("NPM wajib diisi.");
  if (!data.jabatan) errors.push("Jabatan wajib diisi.");
  if (!data.bio) errors.push("Bio wajib diisi.");
  if (data.foto_url && !/^https?:\/\//i.test(data.foto_url)) {
    errors.push("URL foto harus diawali http:// atau https://.");
  }
  return errors;
}

function validateUser(body) {
  const name = (body.name || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  const errors = [];

  if (!name) errors.push("Nama admin wajib diisi.");
  if (!email) errors.push("Email admin wajib diisi.");
  if (email && !/^\S+@\S+\.\S+$/.test(email)) errors.push("Format email tidak valid.");
  if (!password || password.length < 8) errors.push("Password minimal 8 karakter.");

  return { name, email, password, errors };
}

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!email || !password) {
      return res.status(400).json({ message: "Email dan password wajib diisi." });
    }

    const result = await db.query(
      "SELECT id, name, email, password_hash, role FROM users WHERE email = $1 LIMIT 1",
      [email]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: "Email atau password salah." });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Email atau password salah." });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: "JWT_SECRET belum diatur." });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      secret,
      { expiresIn: "8h" }
    );

    res.json({
      message: "Login berhasil.",
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Gagal login.", detail: error.message });
  }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.get("/api/pengurus", async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, foto_url, nama, npm, jabatan, bio, created_at, updated_at
       FROM pengurus
       ORDER BY id ASC`
    );
    res.json({ data: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data pengurus.", detail: error.message });
  }
});

app.post("/api/pengurus", requireAuth, async (req, res) => {
  try {
    const data = normalizePengurus(req.body);
    const errors = validatePengurus(data);
    if (errors.length > 0) {
      return res.status(400).json({ message: "Validasi gagal.", errors });
    }

    const result = await db.query(
      `INSERT INTO pengurus (foto_url, nama, npm, jabatan, bio)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, foto_url, nama, npm, jabatan, bio, created_at, updated_at`,
      [data.foto_url, data.nama, data.npm, data.jabatan, data.bio]
    );

    res.status(201).json({ message: "Data pengurus berhasil ditambahkan.", data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Gagal menambahkan data pengurus.", detail: error.message });
  }
});

app.put("/api/pengurus/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "ID pengurus tidak valid." });
    }

    const data = normalizePengurus(req.body);
    const errors = validatePengurus(data);
    if (errors.length > 0) {
      return res.status(400).json({ message: "Validasi gagal.", errors });
    }

    const result = await db.query(
      `UPDATE pengurus
       SET foto_url = $1, nama = $2, npm = $3, jabatan = $4, bio = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING id, foto_url, nama, npm, jabatan, bio, created_at, updated_at`,
      [data.foto_url, data.nama, data.npm, data.jabatan, data.bio, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Data pengurus tidak ditemukan." });
    }

    res.json({ message: "Data pengurus berhasil diperbarui.", data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Gagal memperbarui data pengurus.", detail: error.message });
  }
});

app.delete("/api/pengurus/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "ID pengurus tidak valid." });
    }

    const result = await db.query("DELETE FROM pengurus WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Data pengurus tidak ditemukan." });
    }

    res.json({ message: "Data pengurus berhasil dihapus." });
  } catch (error) {
    res.status(500).json({ message: "Gagal menghapus data pengurus.", detail: error.message });
  }
});

app.get("/api/users", requireAuth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, name, email, role, created_at
       FROM users
       ORDER BY id ASC`
    );
    res.json({ data: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data admin.", detail: error.message });
  }
});

app.post("/api/users", requireAuth, async (req, res) => {
  try {
    const { name, email, password, errors } = validateUser(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: "Validasi gagal.", errors });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       RETURNING id, name, email, role, created_at`,
      [name, email, passwordHash]
    );

    res.status(201).json({ message: "Admin baru berhasil dibuat.", data: result.rows[0] });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Email admin sudah terdaftar." });
    }
    res.status(500).json({ message: "Gagal membuat admin baru.", detail: error.message });
  }
});

app.delete("/api/users/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "ID admin tidak valid." });
    }

    if (req.user.id === id) {
      return res.status(400).json({ message: "Akun yang sedang dipakai tidak bisa dihapus." });
    }

    const countResult = await db.query("SELECT COUNT(*)::int AS total FROM users");
    if (countResult.rows[0].total <= 1) {
      return res.status(400).json({ message: "Minimal harus ada satu akun admin." });
    }

    const result = await db.query("DELETE FROM users WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Admin tidak ditemukan." });
    }

    res.json({ message: "Admin berhasil dihapus." });
  } catch (error) {
    res.status(500).json({ message: "Gagal menghapus admin.", detail: error.message });
  }
});

module.exports = app;

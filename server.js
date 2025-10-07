require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 10000;

// Konfigurasi koneksi PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false
});

// Cek koneksi database
pool.connect()
  .then(() => console.log("✅ Database connected successfully!"))
  .catch(err => console.error("❌ Database connection error:", err.message));

// Middleware
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Konfigurasi upload (pakai multer)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "public", "uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Route: Tes koneksi
app.get("/test-connection", async (req, res) => {
  try {
    await pool.query("SELECT NOW()");
    res.json({ status: "success", message: "Database connected successfully!", timestamp: new Date() });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Route: Halaman Form
app.get("/", (req, res) => {
  res.render("index", { title: "Form Input Data" });
});

// Route: Simpan data
app.post("/submit", upload.single("file"), async (req, res) => {
  const { nama, email, telepon } = req.body;
  const file = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    await pool.query(
      "INSERT INTO users (nama, email, telepon, file_path) VALUES ($1, $2, $3, $4)",
      [nama, email, telepon, file]
    );
    res.redirect("/data");
  } catch (err) {
    console.error(err);
    res.send("Terjadi kesalahan saat menyimpan data.");
  }
});

// Route: Tampilkan data
app.get("/data", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users ORDER BY id DESC");
    res.render("data", { title: "Data Pengguna", users: result.rows });
  } catch (err) {
    console.error(err);
    res.send("Gagal mengambil data dari database.");
  }
});

// Route: Hapus data
app.get("/delete/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM users WHERE id = $1", [id]);
    res.redirect("/data");
  } catch (err) {
    console.error(err);
    res.send("Gagal menghapus data.");
  }
});

// Jalankan server
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di port ${PORT}`);
});

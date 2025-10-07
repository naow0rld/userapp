require('dotenv').config();
const express = require('express');
const multer = require('multer');
const { Pool } = require('pg');
const path = require('path');
const fs = require('fs');

const app = express();

// Middleware bawaan
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ====================================================
// Konfigurasi Upload File
// ====================================================
const uploadPath = process.env.STORAGE_PATH || './uploads';

// Pastikan folder upload tersedia
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Konfigurasi multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// ====================================================
// Konfigurasi Database PostgreSQL
// ====================================================
if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL belum diatur di file .env');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Uji koneksi database
pool.connect()
  .then(() => console.log('✅ Terhubung ke Database PostgreSQL!'))
  .catch(err => console.error('❌ Gagal konek ke Database:', err.message));

// ====================================================
// Template HTML dengan Soft Pastel Design
// ====================================================
const getBaseTemplate = (content) => `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>User Management</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, #ffeef8 0%, #e6f3ff 50%, #fff5e6 100%);
      min-height: 100vh;
      padding: 20px;
    }

    .container {
      max-width: 900px;
      margin: 0 auto;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 25px;
      padding: 40px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
      backdrop-filter: blur(10px);
    }

    h2 {
      color: #9b7fa8;
      font-size: 2em;
      margin-bottom: 30px;
      text-align: center;
      font-weight: 600;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.05);
    }

    .form-group {
      margin-bottom: 25px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      color: #8b7a99;
      font-weight: 500;
      font-size: 0.95em;
    }

    input[type="text"],
    input[type="email"] {
      width: 100%;
      padding: 15px 20px;
      border: 2px solid #e8d5f0;
      border-radius: 15px;
      font-size: 1em;
      transition: all 0.3s ease;
      background: #fefcff;
      color: #5a4a6a;
    }

    input[type="text"]:focus,
    input[type="email"]:focus {
      outline: none;
      border-color: #c7a8d8;
      box-shadow: 0 0 0 3px rgba(199, 168, 216, 0.1);
      background: white;
    }

    input[type="file"] {
      width: 100%;
      padding: 15px;
      border: 2px dashed #d4b5e6;
      border-radius: 15px;
      background: #fef9ff;
      cursor: pointer;
      transition: all 0.3s ease;
      color: #8b7a99;
    }

    input[type="file"]:hover {
      border-color: #c7a8d8;
      background: #f5ebff;
    }

    button {
      width: 100%;
      padding: 16px;
      background: linear-gradient(135deg, #d4a5f5 0%, #b8a8d8 100%);
      color: white;
      border: none;
      border-radius: 15px;
      font-size: 1.1em;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 6px 20px rgba(180, 150, 210, 0.3);
      margin-top: 10px;
    }

    button:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(180, 150, 210, 0.4);
      background: linear-gradient(135deg, #c796e8 0%, #a897c9 100%);
    }

    button:active {
      transform: translateY(0);
    }

    .link-container {
      text-align: center;
      margin-top: 25px;
    }

    a {
      display: inline-block;
      padding: 12px 30px;
      margin: 8px;
      background: linear-gradient(135deg, #b5d9f7 0%, #a8c8e8 100%);
      color: #5a6b8a;
      text-decoration: none;
      border-radius: 12px;
      transition: all 0.3s ease;
      font-weight: 500;
      box-shadow: 0 4px 15px rgba(165, 200, 240, 0.3);
    }

    a:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(165, 200, 240, 0.4);
      background: linear-gradient(135deg, #a5c9e7 0%, #98b8d8 100%);
    }

    table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      margin-top: 20px;
      border-radius: 15px;
      overflow: hidden;
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.05);
    }

    th {
      background: linear-gradient(135deg, #d4a5f5 0%, #b8a8d8 100%);
      color: white;
      padding: 16px;
      text-align: left;
      font-weight: 600;
      font-size: 0.95em;
    }

    td {
      padding: 14px 16px;
      border-bottom: 1px solid #f0e6f7;
      color: #5a4a6a;
      background: white;
    }

    tr:hover td {
      background: #fef9ff;
    }

    tr:last-child td {
      border-bottom: none;
    }

    .success-message {
      background: linear-gradient(135deg, #c7f0db 0%, #b8e8d8 100%);
      color: #3a6a5a;
      padding: 20px;
      border-radius: 15px;
      margin-bottom: 25px;
      text-align: center;
      font-weight: 500;
      box-shadow: 0 4px 15px rgba(183, 232, 216, 0.3);
    }

    .file-link {
      color: #8b96d8;
      font-weight: 500;
      text-decoration: none;
      padding: 6px 12px;
      background: #f0f3ff;
      border-radius: 8px;
      transition: all 0.3s ease;
      display: inline-block;
    }

    .file-link:hover {
      background: #e0e8ff;
      color: #7080c8;
    }

    .emoji {
      font-size: 1.3em;
      margin-right: 8px;
    }

    @media (max-width: 600px) {
      .container {
        padding: 25px;
      }
      
      h2 {
        font-size: 1.5em;
      }
      
      a {
        display: block;
        margin: 8px 0;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    ${content}
  </div>
</body>
</html>
`;

// ====================================================
// Routing
// ====================================================

// 🔹 Halaman Utama (Form Input)
app.get('/', (req, res) => {
  const content = `
    <h2><span class="emoji">✨</span>Form Input Data Pengguna</h2>
    <form action="/users" method="POST" enctype="multipart/form-data">
      <div class="form-group">
        <label for="nama"><span class="emoji">👤</span>Nama Lengkap</label>
        <input type="text" id="nama" name="nama" placeholder="Masukkan nama lengkap" required>
      </div>
      
      <div class="form-group">
        <label for="email"><span class="emoji">📧</span>Email</label>
        <input type="email" id="email" name="email" placeholder="contoh@email.com" required>
      </div>
      
      <div class="form-group">
        <label for="file"><span class="emoji">📎</span>Upload File (Opsional)</label>
        <input type="file" id="file" name="file">
      </div>
      
      <button type="submit"><span class="emoji">💾</span>Simpan Data</button>
    </form>
    
    <div class="link-container">
      <a href="/list"><span class="emoji">📄</span>Lihat Semua Data</a>
    </div>
  `;
  
  res.send(getBaseTemplate(content));
});

// 🔹 Proses Simpan Data ke Database
app.post('/users', upload.single('file'), async (req, res) => {
  try {
    const { nama, email } = req.body;
    const filePath = req.file ? `uploads/${req.file.filename}` : null;

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        nama TEXT,
        email TEXT,
        file_path TEXT
      )
    `);

    await pool.query(
      'INSERT INTO users (nama, email, file_path) VALUES ($1, $2, $3)',
      [nama, email, filePath]
    );

    const content = `
      <div class="success-message">
        <span class="emoji">✅</span>Data berhasil disimpan!
      </div>
      <div class="link-container">
        <a href="/"><span class="emoji">⬅️</span>Kembali ke Form</a>
        <a href="/list"><span class="emoji">📄</span>Lihat Semua Data</a>
      </div>
    `;

    res.send(getBaseTemplate(content));
  } catch (err) {
    console.error(err);
    const content = `
      <div style="background: linear-gradient(135deg, #ffc7c7 0%, #ffb8b8 100%); color: #8a3a3a; padding: 20px; border-radius: 15px; text-align: center;">
        <span class="emoji">❌</span>Gagal menyimpan data. Silakan coba lagi.
      </div>
      <div class="link-container">
        <a href="/"><span class="emoji">⬅️</span>Kembali ke Form</a>
      </div>
    `;
    res.status(500).send(getBaseTemplate(content));
  }
});

// 🔹 Tampilkan Semua Data dalam Bentuk HTML
app.get('/list', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY id DESC');

    let tableRows = '';
    for (const row of result.rows) {
      tableRows += `
        <tr>
          <td>${row.id}</td>
          <td>${row.nama}</td>
          <td>${row.email}</td>
          <td>${row.file_path ? `<a href="/${row.file_path}" target="_blank" class="file-link">📎 Lihat File</a>` : '-'}</td>
        </tr>
      `;
    }

    const content = `
      <h2><span class="emoji">📋</span>Daftar Pengguna</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nama</th>
            <th>Email</th>
            <th>File</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows || '<tr><td colspan="4" style="text-align: center; color: #999;">Belum ada data</td></tr>'}
        </tbody>
      </table>
      
      <div class="link-container">
        <a href="/"><span class="emoji">⬅️</span>Kembali ke Form</a>
      </div>
    `;

    res.send(getBaseTemplate(content));
  } catch (err) {
    console.error(err);
    const content = `
      <div style="background: linear-gradient(135deg, #ffc7c7 0%, #ffb8b8 100%); color: #8a3a3a; padding: 20px; border-radius: 15px; text-align: center;">
        <span class="emoji">❌</span>Gagal mengambil data dari database.
      </div>
      <div class="link-container">
        <a href="/"><span class="emoji">⬅️</span>Kembali ke Form</a>
      </div>
    `;
    res.status(500).send(getBaseTemplate(content));
  }
});

// ====================================================
// Akses File Upload dari Browser
// ====================================================
app.use('/uploads', express.static('uploads'));

// ====================================================
// Jalankan Server
// ====================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di port ${PORT}`);
});
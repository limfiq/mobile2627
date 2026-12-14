require('dotenv').config();

const express = require('express');
const cors = require('cors');

const { sequelize } = require('./models');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({
    message: 'API Pendataan Barang UMKM',
    endpoints: {
      health: 'GET /api/health',
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profil: 'GET /api/auth/me (butuh token)',
      barang: 'GET/POST /api/barang (butuh token)',
      detailBarang: 'GET/PUT/DELETE /api/barang/:id (butuh token)',
      stokKritis: 'GET /api/barang/stok-kritis (butuh token)',
    },
  });
});

app.use('/api', routes);

// 404 untuk endpoint yang tidak dikenal.
app.use((req, res) => {
  res.status(404).json({
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
});

// Penanganan error umum, termasuk body JSON yang rusak.
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Body JSON tidak valid' });
  }

  console.error(error);
  return res.status(500).json({ message: 'Terjadi kesalahan server' });
});

async function start() {
  if (!process.env.JWT_SECRET) {
    console.warn('[peringatan] JWT_SECRET belum diatur di file .env');
  }

  try {
    await sequelize.authenticate();
    console.log('Koneksi database berhasil.');

    // Membuat tabel otomatis jika belum ada.
    // Untuk perubahan struktur tabel saat pengembangan, gunakan sync({ alter: true }).
    await sequelize.sync();
    console.log('Tabel database siap.');

    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Gagal terhubung ke database:', error.message);
    console.error('Periksa konfigurasi DB_* pada file .env dan pastikan MySQL berjalan.');
    process.exit(1);
  }
}

start();

# Backend Pendataan Barang UMKM

REST API untuk pendataan barang UMKM menggunakan **Express.js**, **MySQL**, dan **ORM Sequelize**, dengan autentikasi **JWT**.

## Fitur

- Register, login, dan profil user dengan password ter-hash (bcrypt)
- CRUD barang milik user yang sedang login
- Pencarian nama, filter kategori, dan filter stok kritis
- Kode barang otomatis (`BRG-001`, `BRG-002`, ...) jika tidak diisi
- Tabel dibuat otomatis lewat `sequelize.sync()`

## Struktur Folder

```text
backend/
├── config/database.js        # koneksi Sequelize ke MySQL
├── controllers/
│   ├── authController.js
│   └── barangController.js
├── middlewares/auth.js       # verifikasi token JWT
├── models/
│   ├── index.js              # memuat model + relasi
│   ├── user.js
│   └── barang.js
├── routes/
│   ├── index.js
│   ├── authRoutes.js
│   └── barangRoutes.js
├── utils/
│   ├── error.js
│   └── token.js
├── tests/api.test.js        # tes otomatis seluruh endpoint
├── .env.example
├── index.js
├── PANDUAN_UJI.md            # panduan uji coba langkah demi langkah
└── package.json
```

## Cara Menjalankan

### 1. Install dependensi

```bash
npm install
```

### 2. Siapkan database MySQL

```sql
CREATE DATABASE db_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Jika user MySQL Anda butuh dibuat khusus:

```sql
CREATE USER 'umkm'@'localhost' IDENTIFIED BY 'rahasia';
GRANT ALL PRIVILEGES ON db_umkm.* TO 'umkm'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Buat file `.env`

```bash
cp .env.example .env
```

Sesuaikan `DB_USER`, `DB_PASSWORD`, dan `DB_NAME`. Ganti `JWT_SECRET` dengan nilai acak, misalnya:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 4. Jalankan server

```bash
npm run dev    # dengan nodemon, auto-restart
# atau
npm start
```

Server berjalan di `http://localhost:3000`. Tabel `users` dan `barang` dibuat otomatis saat server pertama kali start.

## Endpoint

| Method | Endpoint                   | Keterangan                       | Token |
| ------ | -------------------------- | -------------------------------- | ----- |
| GET    | `/api/health`              | Cek status server                | Tidak |
| POST   | `/api/auth/register`       | Registrasi user                  | Tidak |
| POST   | `/api/auth/login`          | Login, mendapat token            | Tidak |
| GET    | `/api/auth/me`             | Profil user saat ini             | Ya    |
| POST   | `/api/barang`              | Tambah barang                    | Ya    |
| GET    | `/api/barang`              | Daftar barang                    | Ya    |
| GET    | `/api/barang/:id`          | Detail barang                    | Ya    |
| PUT    | `/api/barang/:id`          | Ubah barang                      | Ya    |
| DELETE | `/api/barang/:id`          | Hapus barang                     | Ya    |
| GET    | `/api/barang/stok-kritis`  | Barang dengan stok <= min. stok  | Ya    |

Query opsional untuk `GET /api/barang`:

- `?q=beras` — cari berdasarkan nama
- `?kategori=Sembako` — filter kategori
- `?kritis=true` — hanya stok kritis

## Contoh Penggunaan

### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nama":"Budi","username":"budi","password":"rahasia123"}'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"budi","password":"rahasia123"}'
```

Respons login berisi `token`. Simpan token tersebut untuk request berikutnya.

### Tambah barang

```bash
curl -X POST http://localhost:3000/api/barang \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "nama": "Beras Ramos Super 5kg",
    "kategori": "Sembako",
    "satuan": "Karung",
    "hargaBeli": 64000,
    "hargaJual": 72000,
    "stok": 14,
    "minStok": 5,
    "supplier": "Distributor Beras Sejahtera",
    "deskripsi": "Beras pulen kualitas premium, kemasan karung 5 kg."
  }'
```

### Daftar barang

```bash
curl "http://localhost:3000/api/barang?kategori=Sembako&kritis=true" \
  -H "Authorization: Bearer <TOKEN>"
```

## Format Respons

Berhasil (contoh daftar barang):

```json
{
  "total": 1,
  "data": [
    {
      "id": 1,
      "kode": "BRG-001",
      "nama": "Beras Ramos Super 5kg",
      "kategori": "Sembako",
      "satuan": "Karung",
      "hargaBeli": 64000,
      "hargaJual": 72000,
      "stok": 14,
      "minStok": 5,
      "supplier": "Distributor Beras Sejahtera",
      "deskripsi": "Beras pulen kualitas premium, kemasan karung 5 kg.",
      "userId": 1,
      "createdAt": "2026-12-14T09:30:00.000Z",
      "updatedAt": "2026-12-14T09:30:00.000Z"
    }
  ]
}
```

Gagal:

```json
{ "message": "Nama dan kategori wajib diisi" }
```

## Pengujian

Panduan lengkap (setup database, contoh curl, Postman, troubleshooting) ada di [`PANDUAN_UJI.md`](./PANDUAN_UJI.md).

Untuk tes otomatis, jalankan server lalu di terminal lain:

```bash
npm run test:api
```

Skrip menguji 47 skenario dan membuat user uji dengan username unik, sehingga aman dijalankan berulang.

## Catatan

- Setiap user hanya bisa melihat dan mengubah barang miliknya sendiri (`userId` diambil dari token).
- Jika struktur model berubah saat pengembangan, ubah `sequelize.sync()` menjadi `sequelize.sync({ alter: true })` di `index.js`.
- Folder `frontend/` pada `pertemuan12` dapat memakai API ini dengan menyimpan token dari respons login, lalu mengirim header `Authorization: Bearer <token>` pada setiap request.

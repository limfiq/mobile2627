# Pertemuan 12 — Aplikasi Barang UMKM (Backend + Mobile)

Proyek praktikum **Sistem Informasi Berbasis Mobile**: aplikasi pendataan stok barang UMKM dengan backend REST API dan aplikasi mobile Expo.

- **Backend:** Express.js + MySQL + Sequelize ORM + autentikasi JWT
- **Frontend:** Expo (React Native) + Expo Router + React Native Paper
- **Fitur:** register/login, CRUD barang, pencarian, filter kategori, filter stok kritis, data terpisah per user

![Alur](https://img.shields.io/badge/Expo%20SDK-58-0F766E) ![Express](https://img.shields.io/badge/Express-5-0F766E) ![Sequelize](https://img.shields.io/badge/Sequelize-6-0F766E) ![MySQL](https://img.shields.io/badge/MySQL-8-0F766E)

---

## 1. Arsitektur

```text
┌──────────────────────────┐        HTTP + JSON         ┌──────────────────────────┐
│   Aplikasi Mobile Expo   │  ───────────────────────▶  │   Backend Express.js     │
│                          │                            │                          │
│  • Login / Register      │  Authorization: Bearer     │  • Route /api            │
│  • Daftar barang         │  ◀───────────────────────  │  • Middleware JWT        │
│  • Tambah / Ubah / Hapus │        Respons JSON        │  • Controller + validasi │
│  • Token di SecureStore  │                            │  • Sequelize ORM         │
└──────────────────────────┘                            └────────────┬─────────────┘
                                                                     │
                                                                     ▼
                                                          ┌──────────────────────┐
                                                          │      MySQL 8         │
                                                          │  tabel users, barang │
                                                          └──────────────────────┘
```

Alur satu request:

1. Layar memanggil fungsi di `src/services/*`.
2. `request()` menambahkan header `Authorization: Bearer <token>` bila ada.
3. Express memverifikasi token di middleware `auth`.
4. Controller memvalidasi input dan memanggil model Sequelize.
5. Sequelize menjalankan query ke MySQL.
6. Respons JSON dikirim balik, diubah menjadi objek yang konsisten, lalu ditampilkan di layar.

---

## 2. Struktur Folder

```text
pertemuan12/
├── backend/
│   ├── config/database.js
│   ├── controllers/          # authController, barangController
│   ├── middlewares/auth.js   # verifikasi JWT
│   ├── models/               # User, Barang, relasi
│   ├── routes/               # authRoutes, barangRoutes
│   ├── tests/api.test.js     # 47 tes otomatis
│   ├── utils/                # token JWT, format error
│   ├── index.js              # bootstrap + sequelize.sync()
│   ├── .env.example
│   ├── PANDUAN_UJI.md        # panduan uji backend langkah demi langkah
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── app/              # route Expo Router
│   │   │   ├── _layout.js
│   │   │   ├── index.js      # penentu arah login / daftar barang
│   │   │   ├── login.js
│   │   │   ├── register.js
│   │   │   └── barang/
│   │   │       ├── _layout.js
│   │   │       ├── index.js  # daftar barang
│   │   │       ├── tambah.js
│   │   │       ├── [id].js   # detail
│   │   │       └── edit/[id].js
│   │   ├── components/       # AuthShell, BarangForm, BadgeStok, StatusScreen
│   │   ├── context/          # AuthContext
│   │   ├── services/         # api, auth, barang, storage
│   │   ├── utils/format.js
│   │   └── theme.js
│   ├── assets/
│   ├── app.json
│   ├── .env.example
│   └── package.json
│
└── README.md                 # dokumen ini
```

---

## 3. Proses yang Sudah Dilakukan

### 3.1 Analisis kebutuhan

Data barang mengikuti materi **Pendataan Barang UMKM (pertemuan 7)**: kode, nama, kategori, satuan, harga beli, harga jual, stok, stok minimum, supplier, dan deskripsi. Karena aplikasi dipakai banyak akun, ditambahkan autentikasi dan relasi pemilik data.

### 3.2 Perancangan database

Tabel dibuat otomatis oleh `sequelize.sync()` saat backend pertama kali berjalan.

**Tabel `users`**

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | INTEGER | Primary key, auto increment |
| `nama` | VARCHAR(100) | Nama lengkap |
| `username` | VARCHAR(50) | Unik, untuk login |
| `password` | VARCHAR(255) | Hash bcrypt, tidak pernah dikirim ke client |
| `createdAt`, `updatedAt` | DATETIME | Diisi Sequelize |

**Tabel `barang`**

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | INTEGER | Primary key, auto increment |
| `kode` | VARCHAR(20) | Unik, otomatis `BRG-001`, `BRG-002`, ... |
| `nama` | VARCHAR(150) | Wajib |
| `kategori` | VARCHAR(50) | Wajib |
| `satuan` | VARCHAR(30) | Default `Pcs` |
| `hargaBeli` | INTEGER | Rupiah, >= 0 |
| `hargaJual` | INTEGER | Rupiah, >= 0 |
| `stok` | INTEGER | >= 0 |
| `minStok` | INTEGER | Batas peringatan stok kritis |
| `supplier` | VARCHAR(150) | Opsional |
| `deskripsi` | TEXT | Opsional |
| `userId` | INTEGER | Foreign key ke `users.id`, `ON DELETE CASCADE` |

Relasi: **satu user memiliki banyak barang** (`User.hasMany(Barang)`, `Barang.belongsTo(User)`).

### 3.3 Membangun backend

1. Inisialisasi Express, CORS, parser JSON, dan `dotenv`.
2. Membuat koneksi Sequelize di `config/database.js` (pool, logging via env).
3. Membuat model `User` dan `Barang` beserta validasi dan relasi.
4. Menambahkan `sequelize.sync()` di `index.js` agar tabel siap saat server start.
5. Menambahkan endpoint health check `GET /api/health`.

### 3.4 Autentikasi JWT

1. **Register** — validasi field, cek username unik, hash password dengan bcrypt (10 salt rounds), simpan user, kembalikan token.
2. **Login** — ambil user beserta password (scope khusus), bandingkan hash, kembalikan token.
3. **Token** — payload `{ id, username }`, masa berlaku dari `JWT_EXPIRES_IN` (default `1d`).
4. **Middleware** — membaca `Authorization: Bearer <token>`, memverifikasi, lalu menempelkan `req.user`.
5. **Profil** — `GET /api/auth/me` untuk memulihkan sesi di aplikasi mobile.

### 3.5 CRUD dan validasi

- `POST /api/barang` — wajib `nama` dan `kategori`; nominal angka bulat >= 0; kode otomatis bila kosong.
- `GET /api/barang` — mendukung `?q=`, `?kategori=`, `?kritis=true`; hanya data milik user login.
- `GET /api/barang/:id` — 404 bila bukan milik user.
- `PUT /api/barang/:id` — update parsial, validasi field yang dikirim.
- `DELETE /api/barang/:id` — hanya pemilik data.
- `GET /api/barang/stok-kritis` — barang dengan `stok <= minStok`.

Semua error memakai format `{ "message": "..." }` dengan status yang sesuai (`400`, `401`, `404`, `409`, `500`).

### 3.6 Pengujian backend

`tests/api.test.js` menguji **47 skenario**: register, login, token salah, validasi, CRUD, filter, kode duplikat, dan isolasi data antar user.

```bash
cd pertemuan12/backend
npm run test:api
# Hasil: 47 lulus, 0 gagal
```

Panduan manual lengkap (curl, Postman, troubleshooting): [`backend/PANDUAN_UJI.md`](./backend/PANDUAN_UJI.md).

### 3.7 Membangun aplikasi mobile

1. Proyek Expo SDK 58 dengan **Expo Router** (folder `src/app`) dan **React Native Paper** untuk komponen UI.
2. Konfigurasi `expo-secure-store` untuk menyimpan token JWT.
3. Membuat **lapisan service**:
   - `api.js` — fetch, timeout 15 detik, penambahan token, parsing error.
   - `auth.js` — register, login, profil.
   - `barang.js` — daftar, detail, tambah, ubah, hapus, normalisasi tipe data.
   - `storage.js` — SecureStore (fallback `localStorage` saat di web).
4. Membuat **AuthContext**:
   - Memulihkan sesi saat aplikasi dibuka.
   - Menyimpan token setelah login/register.
   - Logout otomatis saat server mengembalikan `401`.
5. Membuat **routing guard**: pengguna tanpa token diarahkan ke `/login`, pengguna yang sudah login diarahkan ke `/barang`.
6. Membuat layar:
   - **Login & Register** — validasi input, tampilkan/sembunyikan password, pesan error dari server.
   - **Daftar barang** — sapaan pengguna, total barang, jumlah stok kritis, pencarian, chip kategori, filter stok kritis, pull-to-refresh, FAB tambah.
   - **Tambah & Ubah** — form bersama `BarangForm`, validasi angka, loading state.
   - **Detail** — informasi lengkap, badge stok, tombol ubah dan hapus dengan dialog konfirmasi.
7. Menambahkan state **loading, error, kosong, dan refresh** di setiap layar agar nyaman dipakai.

### 3.8 Pemeriksaan kualitas

| Pemeriksaan | Hasil |
| --- | --- |
| Tes API backend | 47 lulus, 0 gagal |
| ESLint frontend | Bersih |
| TypeScript check (`tsc`) | Bersih |
| `expo-doctor` | 20/20 pemeriksaan lolos |
| Bundling (`expo export --platform web`) | Berhasil |
| Uji alur end-to-end aplikasi (browser otomatis) | 15 langkah lulus, 0 gagal |

Uji end-to-end menjalankan alur nyata di atas backend dan database sungguhan: register → tambah barang → buka detail → ubah stok → hapus → logout (token terhapus) → login ulang. Hasil ini memastikan aplikasi tidak hanya berhasil dikompilasi, tetapi juga benar-benar terhubung ke API.

---

## 4. Kontrak API

Base URL: `http://<host>:3000/api`

| Method | Endpoint | Keterangan | Token |
| --- | --- | --- | --- |
| GET | `/health` | Cek server | Tidak |
| POST | `/auth/register` | Registrasi user | Tidak |
| POST | `/auth/login` | Login, dapat token | Tidak |
| GET | `/auth/me` | Profil user aktif | Ya |
| POST | `/barang` | Tambah barang | Ya |
| GET | `/barang` | Daftar barang | Ya |
| GET | `/barang/stok-kritis` | Daftar stok kritis | Ya |
| GET | `/barang/:id` | Detail barang | Ya |
| PUT | `/barang/:id` | Ubah barang | Ya |
| DELETE | `/barang/:id` | Hapus barang | Ya |

Contoh respons login:

```json
{
  "message": "Login berhasil",
  "data": { "id": 1, "nama": "Budi Santoso", "username": "budi01" },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
}
```

---

## 5. Cara Menjalankan

### 5.1 Prasyarat

- Node.js 18+ (disarankan 20/22)
- MySQL 8 atau MariaDB
- Expo Go di HP (Android/iOS) atau emulator
- HP dan komputer berada di jaringan Wi-Fi yang sama (untuk HP fisik)

### 5.2 Menyiapkan database

```sql
CREATE DATABASE db_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'umkm'@'localhost' IDENTIFIED BY 'rahasia';
GRANT ALL PRIVILEGES ON db_umkm.* TO 'umkm'@'localhost';
FLUSH PRIVILEGES;
```

### 5.3 Menjalankan backend

```bash
cd pertemuan12/backend
npm install
cp .env.example .env
```

Isi `.env`:

```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=umkm
DB_PASSWORD=rahasia
DB_NAME=db_umkm
DB_LOGGING=false
JWT_SECRET=string-acak-panjang
JWT_EXPIRES_IN=1d
```

Buat `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Jalankan:

```bash
npm run dev
```

Output yang diharapkan:

```text
Koneksi database berhasil.
Tabel database siap.
Server berjalan di http://localhost:3000
```

Uji cepat:

```bash
curl http://localhost:3000/api/health
```

### 5.4 Menjalankan frontend

```bash
cd pertemuan12/frontend
npm install
cp .env.example .env
```

Sesuaikan `EXPO_PUBLIC_API_URL` dengan tempat aplikasi dijalankan:

| Dijalankan di | Nilai `EXPO_PUBLIC_API_URL` |
| --- | --- |
| Android Emulator | `http://10.0.2.2:3000/api` |
| iOS Simulator | `http://localhost:3000/api` |
| HP fisik (Expo Go) | `http://IP-KOMPUTER:3000/api` |
| Browser (web) | `http://localhost:3000/api` |

Mencari IP komputer:

```bash
# Linux/macOS
hostname -I

# Windows (PowerShell)
ipconfig
```

Contoh `.env` untuk HP fisik:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000/api
```

Jalankan Expo:

```bash
npx expo start
```

Lalu scan QR dengan **Expo Go** (Android) atau kamera (iOS), atau tekan `a` untuk emulator Android / `w` untuk browser.

> Backend harus berjalan lebih dulu. Jika `EXPO_PUBLIC_API_URL` diubah, lakukan reload penuh pada aplikasi (di Expo Go: shake → Reload).

### 5.5 Ringkasan perintah

```bash
# Terminal 1 — backend
cd pertemuan12/backend
npm run dev

# Terminal 2 — tes backend (opsional)
cd pertemuan12/backend
npm run test:api

# Terminal 3 — frontend
cd pertemuan12/frontend
npx expo start
```

---

## 6. Alur Demo Aplikasi

1. Buka aplikasi → layar **Masuk**.
2. Pilih **Daftar sekarang** → isi nama, username, password (min. 6 karakter).
3. Setelah daftar, otomatis masuk ke **Daftar Barang**.
4. Tekan FAB **Tambah** → isi data barang → simpan.
5. Barang muncul di daftar lengkap dengan kode otomatis dan badge stok.
6. Ketuk kartu barang → **Detail** → **Ubah** atau **Hapus**.
7. Gunakan kolom pencarian, chip kategori, dan filter **Stok kritis**.
8. Tarik daftar ke bawah untuk refresh.
9. Tekan ikon **logout** di kanan atas untuk keluar.
10. Login dengan akun lain → daftar barang terpisah (data tidak bocor antar user).

---

## 7. Troubleshooting

| Gejala | Penyebab & solusi |
| --- | --- |
| `Tidak dapat terhubung ke server` | Backend belum jalan, IP/port salah, atau HP dan komputer beda jaringan. Cek `curl` dari komputer. |
| HP fisik tidak bisa akses API | Gunakan IP LAN komputer (bukan `localhost`), pastikan satu Wi-Fi, dan firewall mengizinkan port 3000. |
| Android Emulator gagal konek | Gunakan `10.0.2.2`, bukan `localhost`. |
| Perubahan `.env` tidak terbaca | Lakukan reload penuh aplikasi; bila perlu `npx expo start -c`. |
| `401 Token tidak valid` | Token kedaluwarsa atau `JWT_SECRET` backend berubah. Logout lalu login lagi. |
| `Unknown database 'db_umkm'` | Database belum dibuat. Jalankan SQL pada langkah 5.2. |
| `Access denied for user` | Kredensial `.env` backend salah, atau user MySQL belum dibuat. |
| `EADDRINUSE :::3000` | Port dipakai proses lain. Hentikan proses atau ubah `PORT` backend dan sesuaikan URL frontend. |
| Expo Go menolak proyek | Update Expo Go agar mendukung SDK 58. |
| Ikon tidak muncul | Jalankan `npx expo install expo-font` lalu restart dengan `npx expo start -c`. |
| Data tidak berubah setelah edit | Pastikan memakai akun pemilik data dan ID barang yang benar. |

Masalah backend yang lebih lengkap (MySQL, Sequelize, JWT) ada di [`backend/PANDUAN_UJI.md`](./backend/PANDUAN_UJI.md).

---

## 8. Catatan Pengembangan

- `sequelize.sync()` hanya membuat tabel yang belum ada. Saat struktur model berubah, gunakan sementara `sequelize.sync({ alter: true })` atau buat migration.
- Harga disimpan sebagai bilangan bulat rupiah (tanpa desimal) agar mudah ditampilkan di mobile.
- Pencarian dan filter di aplikasi dilakukan dari daftar yang sudah dimuat. Backend juga menyediakan filter `q`, `kategori`, dan `kritis` bila ingin dipindahkan ke server.
- Token disimpan di SecureStore pada perangkat. Di web (khusus pengembangan) digunakan `localStorage`.
- Untuk rilis produksi, gunakan HTTPS. Jangan pernah menaruh secret di variabel `EXPO_PUBLIC_*` karena nilainya ikut masuk ke bundle aplikasi.

---

## 9. Checklist Hasil

- [ ] Database `db_umkm` dan user MySQL dibuat
- [ ] Backend berjalan tanpa error dan tabel terbentuk
- [ ] `GET /api/health` mengembalikan `200`
- [ ] `npm run test:api` menghasilkan `47 lulus, 0 gagal`
- [ ] Frontend berjalan di Expo Go / emulator
- [ ] Register dan login berhasil
- [ ] Token tersimpan dan sesi pulih setelah aplikasi ditutup
- [ ] Tambah, lihat detail, ubah, dan hapus barang berhasil
- [ ] Pencarian, filter kategori, dan filter stok kritis bekerja
- [ ] Data antar akun terpisah
- [ ] Logout kembali ke halaman masuk
- [ ] `npm run lint`, `npm run typecheck`, dan `npx expo-doctor` bersih

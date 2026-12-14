# Panduan Uji Coba Backend

Panduan ini menjelaskan cara menguji API Barang UMKM dari nol: menyiapkan database, menjalankan server, mencoba setiap endpoint secara manual, sampai menjalankan tes otomatis.

## 1. Prasyarat

Pastikan sudah terpasang:

- Node.js 18 atau lebih baru (`node -v`)
- MySQL 8 / MariaDB yang sedang berjalan
- Terminal (bash / PowerShell / CMD)
- Opsional: `curl` dan `jq` untuk uji manual, atau Postman / Thunder Client

## 2. Siapkan Database

Masuk ke MySQL sebagai admin:

```bash
sudo mysql
```

Buat database dan user khusus aplikasi:

```sql
CREATE DATABASE db_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'umkm'@'localhost' IDENTIFIED BY 'rahasia';
GRANT ALL PRIVILEGES ON db_umkm.* TO 'umkm'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

> Jika MySQL Anda bisa diakses langsung dengan `mysql -uroot -p`, cukup jalankan perintah SQL di atas tanpa `sudo`.

## 3. Siapkan File `.env`

Dari folder `pertemuan12/backend`:

```bash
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
JWT_SECRET=isi-dengan-string-acak-panjang
JWT_EXPIRES_IN=1d
```

Membuat `JWT_SECRET` acak:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Salin hasilnya ke `JWT_SECRET`.

## 4. Jalankan Server

```bash
cd pertemuan12/backend
npm install        # cukup sekali
npm run dev
```

Kalau berhasil, terminal menampilkan:

```text
Koneksi database berhasil.
Tabel database siap.
Server berjalan di http://localhost:3000
```

Tabel `users` dan `barang` dibuat otomatis saat server pertama kali berjalan.

> Biarkan terminal ini tetap terbuka. Buka terminal kedua untuk menjalankan perintah uji di bawah.

## 5. Uji Cepat: Server Hidup?

```bash
curl http://localhost:3000/api/health
```

Respons yang diharapkan (`200 OK`):

```json
{ "status": "ok", "waktu": "2026-12-14T09:30:00.000Z" }
```

Kalau muncul `Failed to connect` / `Connection refused`, server belum berjalan atau `PORT` berbeda.

---

## 6. Uji Manual dengan curl

### Langkah 1 — Registrasi

Gunakan username unik. Kalau `budi01` sudah dipakai, ganti angkanya.

```bash
curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nama":"Budi Santoso","username":"budi01","password":"rahasia123"}'
```

Respons yang diharapkan (`201 Created`):

```json
{
  "message": "Registrasi berhasil",
  "data": { "id": 1, "nama": "Budi Santoso", "username": "budi01" },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
}
```

Yang perlu dicek:

- Status `201`
- Ada `token`
- Tidak ada field `password` di respons

### Langkah 2 — Login dan Simpan Token

```bash
curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"budi01","password":"rahasia123"}'
```

Simpan token ke variabel terminal agar tidak perlu menyalin berulang:

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"budi01","password":"rahasia123"}' | jq -r '.token')

echo "$TOKEN"
```

Kalau `jq` belum ada, salin manual nilai `token` dari respons, lalu:

```bash
TOKEN="paste-token-di-sini"
```

### Langkah 3 — Cek Profil (butuh token)

```bash
curl -s http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

Respons (`200 OK`):

```json
{ "data": { "id": 1, "nama": "Budi Santoso", "username": "budi01" } }
```

### Langkah 4 — Tambah Barang

```bash
curl -s -X POST http://localhost:3000/api/barang \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "nama": "Beras Ramos Super 5kg",
    "kategori": "Sembako",
    "satuan": "Karung",
    "hargaBeli": 64000,
    "hargaJual": 72000,
    "stok": 14,
    "minStok": 5,
    "supplier": "Distributor Beras Sejahtera",
    "deskripsi": "Beras pulen premium 5 kg."
  }'
```

Respons (`201 Created`), perhatikan `kode` terisi otomatis:

```json
{
  "message": "Barang berhasil ditambahkan",
  "data": {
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
    "deskripsi": "Beras pulen premium 5 kg.",
    "userId": 1,
    "createdAt": "2026-12-14T09:31:00.000Z",
    "updatedAt": "2026-12-14T09:31:00.000Z"
  }
}
```

Ulangi sekali lagi dengan data berbeda (misalnya "Minyak Goreng Sania 2L", stok `3`, minStok `6`). Kodenya harus menjadi `BRG-002`.

### Langkah 5 — Daftar Barang

```bash
curl -s http://localhost:3000/api/barang \
  -H "Authorization: Bearer $TOKEN"
```

Respons berisi `total` dan `data`:

```json
{ "total": 2, "data": [ { "id": 1, "kode": "BRG-001" }, { "id": 2, "kode": "BRG-002" } ] }
```

Coba juga filter:

```bash
# Cari berdasarkan nama
curl -s "http://localhost:3000/api/barang?q=beras" -H "Authorization: Bearer $TOKEN"

# Filter kategori
curl -s "http://localhost:3000/api/barang?kategori=Sembako" -H "Authorization: Bearer $TOKEN"

# Hanya stok kritis (stok <= minStok)
curl -s "http://localhost:3000/api/barang?kritis=true" -H "Authorization: Bearer $TOKEN"

# Endpoint khusus stok kritis
curl -s http://localhost:3000/api/barang/stok-kritis -H "Authorization: Bearer $TOKEN"
```

Dengan data contoh di atas, `kritis=true` dan `stok-kritis` sama-sama menampilkan 1 barang (Minyak Goreng, stok 3 <= minStok 6).

### Langkah 6 — Detail Barang

```bash
curl -s http://localhost:3000/api/barang/1 \
  -H "Authorization: Bearer $TOKEN"
```

Respons (`200 OK`) berisi satu barang.

### Langkah 7 — Ubah Barang

Hanya kirim field yang ingin diubah:

```bash
curl -s -X PUT http://localhost:3000/api/barang/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"stok": 20, "hargaJual": 75000}'
```

Respons:

```json
{
  "message": "Barang berhasil diperbarui",
  "data": { "id": 1, "stok": 20, "hargaJual": 75000, "nama": "Beras Ramos Super 5kg" }
}
```

Cek bahwa `nama` tidak berubah dan `stok` menjadi `20`.

### Langkah 8 — Hapus Barang

```bash
curl -s -X DELETE http://localhost:3000/api/barang/2 \
  -H "Authorization: Bearer $TOKEN"
```

Respons (`200 OK`):

```json
{ "message": "Barang berhasil dihapus" }
```

Memastikan sudah terhapus:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/barang/2 \
  -H "Authorization: Bearer $TOKEN"
```

Harus mencetak `404`.

---

## 7. Uji Skenario Gagal

Ini yang membuktikan validasi dan keamanan bekerja.

| Skenario                    | Perintah                                                                 | Hasil       |
| --------------------------- | ------------------------------------------------------------------------ | ----------- |
| Akses tanpa token           | `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/barang` | `401`       |
| Token palsu                 | Tambahkan `-H "Authorization: Bearer token-palsu"`                       | `401`       |
| Password salah             | Login dengan password salah                                             | `401`       |
| Field wajib kosong          | `POST /api/barang` tanpa `kategori`                                     | `400`       |
| Stok negatif                | `PUT /api/barang/1` dengan `{"stok":-5}`                                | `400`       |
| Kode barang duplikat        | Tambah barang dengan `kode` yang sudah ada                              | `409`       |
| Username sudah terdaftar    | Register dengan username yang sama                                      | `409`       |
| Body JSON rusak             | Kirim body `{"nama":`                                                   | `400`       |
| Endpoint tidak ada          | `GET /api/tidak-ada`                                                    | `404`       |

Contoh mengecek status saja:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/barang
```

### Uji isolasi data antar user

1. Register user kedua (`citra01`), lalu login dan simpan tokennya sebagai `TOKEN2`.
2. Daftar barang user kedua harus kosong:

   ```bash
   curl -s http://localhost:3000/api/barang -H "Authorization: Bearer $TOKEN2"
   # {"total":0,"data":[]}
   ```

3. Akses barang milik user pertama dengan token user kedua harus `404`:

   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/barang/1 \
     -H "Authorization: Bearer $TOKEN2"
   # 404
   ```

---

## 8. Uji Otomatis

Sudah tersedia skrip tes yang menguji 47 skenario sekaligus.

1. Pastikan server sedang berjalan (`npm run dev`).
2. Buka terminal lain, jalankan:

   ```bash
   cd pertemuan12/backend
   npm run test:api
   ```

3. Output yang diharapkan:

   ```text
   Menguji API di http://localhost:3000

   PASS  server dapat dihubungi
   PASS  GET /health -> 200
   PASS  register user baru -> 201
   ...
   PASS  endpoint tidak dikenal -> 404

   Hasil: 47 lulus, 0 gagal
   Semua pengujian berhasil.
   ```

Jika ingin menguji server di port lain:

```bash
API_URL=http://localhost:4000 npm run test:api
```

Catatan:

- Setiap kali dijalankan, tes membuat user baru dengan username unik (`uji_...`), jadi aman dijalankan berulang.
- Barang hasil tes dihapus otomatis di akhir, tetapi data user uji tetap tersisa di tabel `users`.
- Tes dianggap gagal jika ada baris `FAIL` atau exit code bukan `0`.

---

## 9. Uji dengan Postman / Thunder Client

### Langkah

1. Buat collection baru, misalnya **Barang UMKM**.
2. Tambahkan request `POST {{baseUrl}}/api/auth/register`:

   - Body → raw → JSON:

     ```json
     { "nama": "Budi", "username": "budi01", "password": "rahasia123" }
     ```

3. Tambahkan request `POST {{baseUrl}}/api/auth/login` dengan body yang sama (tanpa `nama`).
4. Pada tab **Tests** request login, tambahkan skrip untuk menyimpan token otomatis:

   ```js
   pm.environment.set('token', pm.response.json().token);
   ```

5. Di collection, buat variable:

   - `baseUrl` = `http://localhost:3000`
   - `token` = (kosong, akan terisi otomatis)

6. Untuk semua request yang butuh login, pilih **Authorization → Bearer Token → `{{token}}`**.

### Daftar request yang perlu dibuat

| Method | URL                                  | Keterangan            |
| ------ | ------------------------------------ | --------------------- |
| GET    | `{{baseUrl}}/api/health`             | Tanpa token           |
| POST   | `{{baseUrl}}/api/auth/register`      | Tanpa token           |
| POST   | `{{baseUrl}}/api/auth/login`         | Tanpa token           |
| GET    | `{{baseUrl}}/api/auth/me`            | Bearer `{{token}}`    |
| POST   | `{{baseUrl}}/api/barang`             | Bearer `{{token}}`    |
| GET    | `{{baseUrl}}/api/barang`             | Bearer `{{token}}`    |
| GET    | `{{baseUrl}}/api/barang/1`           | Bearer `{{token}}`    |
| PUT    | `{{baseUrl}}/api/barang/1`           | Bearer `{{token}}`    |
| DELETE | `{{baseUrl}}/api/barang/1`           | Bearer `{{token}}`    |
| GET    | `{{baseUrl}}/api/barang/stok-kritis` | Bearer `{{token}}`    |

---

## 10. Troubleshooting

| Gejala / pesan error                                | Penyebab & solusi                                                                                     |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `ECONNREFUSED 127.0.0.1:3306`                       | MySQL belum berjalan. Jalankan service MySQL.                                                         |
| `Access denied for user 'root'@'localhost'`         | User `root` MySQL memakai `auth_socket`. Buat user `umkm` seperti langkah 2, lalu sesuaikan `.env`.    |
| `Unknown database 'db_umkm'`                        | Database belum dibuat. Jalankan `CREATE DATABASE db_umkm ...`.                                        |
| `Table 'db_umkm.users' doesn't exist`               | `sequelize.sync()` gagal atau user DB tidak punya hak `CREATE`. Beri `GRANT ALL` pada database.       |
| `EADDRINUSE: address already in use :::3000`        | Port 3000 dipakai proses lain. Hentikan proses itu atau ganti `PORT` di `.env`.                        |
| `JWT_SECRET belum diatur`                           | `JWT_SECRET` kosong di `.env`. Isi dengan string acak, lalu restart server.                           |
| `Token tidak valid atau sudah kedaluwarsa`          | Token salah/kedaluwarsa, atau `JWT_SECRET` berubah. Login ulang untuk mendapat token baru.            |
| `Token tidak ditemukan`                             | Header belum dikirim. Formatnya harus `Authorization: Bearer <token>` (ada spasi setelah `Bearer`).   |
| `Body JSON tidak valid`                             | JSON rusak (kutip/koma kurang). Validasi body di Postman atau gunakan JSON validator.                  |
| `Cannot GET /api/...` / `404`                       | Path atau method salah. Cek tabel endpoint di `README.md`.                                            |
| Data tidak muncul setelah `PUT`                     | ID barang milik user lain atau sudah dihapus. Pastikan memakai token pemilik data dan ID yang benar.  |
| Perubahan model tidak masuk ke tabel                | `sequelize.sync()` tidak mengubah tabel lama. Untuk pengembangan, ubah sementara ke `sync({ alter: true })`. |

Cara restart bersih kalau server “nyangkut”:

```bash
# hentikan dengan Ctrl+C di terminal server, lalu
npm run dev
```

---

## 11. Checklist Hasil Uji

Centang setelah semuanya berjalan:

- [ ] `GET /api/health` mengembalikan `200`
- [ ] Register berhasil dan mendapat `token`
- [ ] Login berhasil dan mendapat `token`
- [ ] `GET /api/auth/me` menampilkan user yang login
- [ ] Akses tanpa token ditolak `401`
- [ ] Tambah barang berhasil dan `kode` otomatis terbentuk
- [ ] Daftar barang menampilkan data milik user sendiri
- [ ] Filter `q`, `kategori`, dan `kritis` bekerja
- [ ] Detail, update, dan hapus barang bekerja
- [ ] User kedua tidak bisa melihat/mengubah barang user pertama (`404`)
- [ ] Input tidak valid ditolak `400`, duplikat `409`, data tidak ada `404`
- [ ] `npm run test:api` menghasilkan `0 gagal`

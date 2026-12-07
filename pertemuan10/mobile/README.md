# Data Mahasiswa

Aplikasi Expo untuk melihat, menambah, mengubah, dan menghapus data mahasiswa.

## Teknologi dan struktur proyek

- **JavaScript dan React Native** untuk logika serta tampilan aplikasi mobile.
- **Expo** untuk menjalankan aplikasi dan mengelola dependensi.
- **Expo Router** untuk menentukan layar berdasarkan file.
- **React Native Paper** untuk komponen antarmuka seperti tombol, kartu, dialog, dan form.
- **Fetch API** untuk berkomunikasi dengan REST API.

```text
mobile/
├── src/
│   ├── app/
│   │   ├── _layout.js       # Provider, tema, dan navigator aplikasi
│   │   └── index.js         # Layar daftar dan dialog CRUD
│   └── services/
│       └── mahasiswa.js     # Fungsi komunikasi dengan REST API
├── tests/
│   └── mahasiswa.test.mjs   # Pengujian service dengan fetch tiruan
├── .env.example             # Contoh konfigurasi alamat API
├── app.json                 # Konfigurasi Expo
└── package.json             # Dependensi, entry point, dan perintah npm
```

Di `package.json`, nilai `"main": "expo-router/entry"` menjadikan Expo Router sebagai titik masuk aplikasi. Karena itu, layar aktif berasal dari `src/app`, bukan `App.js` atau `index.js` bawaan proyek.

## Konfigurasi

1. Salin `.env.example` menjadi `.env`, lalu sesuaikan `EXPO_PUBLIC_API_URL` dengan URL lengkap endpoint mahasiswa. Contoh perintah PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Contoh isi `.env` untuk Android Emulator jika server berjalan pada port 3000:

   ```env
   EXPO_PUBLIC_API_URL=http://10.0.2.2:3000/api/mahasiswa
   ```

2. Jalankan backend dan pastikan endpoint dapat diakses dari perangkat. `localhost` pada ponsel merujuk ke ponsel itu sendiri.
   - Android Emulator: `http://10.0.2.2:3000/api/mahasiswa` untuk backend pada port 3000 komputer.
   - iOS Simulator atau web di komputer: `http://localhost:3000/api/mahasiswa`.
   - Ponsel fisik: gunakan IP LAN komputer, misalnya `http://192.168.1.10:3000/api/mahasiswa`; pastikan jaringan dan firewall mengizinkan koneksi.
   - Backend di folder `pertemuan10\backend` memakai port 3000 secara default; jika menggunakannya langsung, sertakan `:3000` pada URL.
3. Jalankan `npm install` dan `npx expo start`, lalu buka aplikasi melalui Expo Go atau emulator. Muat ulang aplikasi setelah mengubah `.env`.

   ```powershell
   npm install
   npx expo start
   ```

Backend harus sudah berjalan secara terpisah; `npx expo start` hanya menjalankan aplikasi Expo, bukan server API atau database.

Server harus menerima JSON: POST menggunakan `idMahasiswa`, `nama`, `prodi`, dan `angkatan`; PUT menggunakan `nama`, `prodi`, dan `angkatan`. Respons GET dapat memakai `idMahasiswa` atau `idmahasiswa`. Konfigurasi `EXPO_PUBLIC_` terlihat di aplikasi, jadi jangan simpan rahasia di dalamnya.

HTTP hanya untuk pengembangan pada jaringan tepercaya. Untuk aplikasi produksi gunakan HTTPS; build native dapat memerlukan konfigurasi jaringan tambahan untuk HTTP. Jika menggunakan web, server juga harus mengizinkan CORS.

## Bentuk data dan endpoint

Setiap mahasiswa memiliki empat atribut. Contoh hasil GET:

```json
{
  "idmahasiswa": "3125101010",
  "nama": "M. Taufiq",
  "prodi": "D3 Manajemen Informatika",
  "angkatan": "2025"
}
```

Di dalam aplikasi, ID selalu digunakan dengan nama `idMahasiswa`. Service menerima `idmahasiswa` maupun `idMahasiswa` dari respons GET dan mengubahnya menjadi `idMahasiswa`. Nilai `angkatan` pada respons dapat berupa angka atau string dan akan diubah menjadi string; ID, nama, dan prodi harus berupa string.

Alamat dasar di bawah adalah nilai `EXPO_PUBLIC_API_URL`:

| Operasi | Method | URL | Fungsi service |
| --- | --- | --- | --- |
| Daftar mahasiswa | GET | alamat dasar | `getMahasiswa()` |
| Detail mahasiswa | GET | alamat dasar + `/id` | `getMahasiswaById(id)` |
| Tambah mahasiswa | POST | alamat dasar | `createMahasiswa(data)` |
| Ubah mahasiswa | PUT | alamat dasar + `/id` | `updateMahasiswa(data)` |
| Hapus mahasiswa | DELETE | alamat dasar + `/id` | `deleteMahasiswa(id)` |

Contoh body POST sesuai backend proyek:

```json
{
  "idMahasiswa": "3125101010",
  "nama": "M. Taufiq",
  "prodi": "D3 Manajemen Informatika",
  "angkatan": "2025"
}
```

Body PUT hanya berisi `nama`, `prodi`, dan `angkatan`; ID dikirim melalui URL. Pastikan API yang digunakan menerima nama field dan method tersebut.

## Penjelasan kode

### 1. Layout dan tema: `src/app/_layout.js`

Expo Router membaca `_layout.js` sebagai layout yang membungkus layar dalam direktori `src/app`.

```jsx
<SafeAreaProvider>
  <PaperProvider theme={theme}>
    <StatusBar style="dark" />
    <Stack screenOptions={{ headerShown: false }} />
  </PaperProvider>
</SafeAreaProvider>
```

- `SafeAreaProvider` menyediakan informasi area aman, misalnya untuk menghindari bagian layar yang tertutup status bar.
- `PaperProvider` menyediakan tema dan dukungan komponen React Native Paper, termasuk `Portal` untuk dialog.
- `theme` dibuat dari `MD3LightTheme`, kemudian beberapa warna seperti `primary` dan `background` disesuaikan.
- `Stack` menampilkan layar Expo Router. `headerShown: false` menyembunyikan header bawaan karena judul dibuat di dalam layar.

### 2. Service API: `src/services/mahasiswa.js`

File ini memisahkan komunikasi server dari tampilan. Layar cukup memanggil fungsi service tanpa perlu menyusun URL dan HTTP request sendiri.

**Normalisasi respons.** `parseMahasiswa(value)` memeriksa format satu objek mahasiswa, memilih ID dari `idMahasiswa` atau `idmahasiswa`, lalu mengembalikan objek dengan nama field yang konsisten. Jika field tidak sesuai, fungsi melempar error agar tampilan tidak menganggap data rusak sebagai data yang valid.

**Permintaan umum.** Fungsi internal `request(path, options)`:

1. Membaca URL dari `process.env.EXPO_PUBLIC_API_URL`, menghapus spasi dan garis miring di akhir.
2. Menggabungkan URL dasar dengan `path`, lalu memanggil `fetch` dengan header JSON.
3. Membatalkan permintaan menggunakan `AbortController` jika melewati 15 detik.
4. Membaca respons sebagai teks dan mengubahnya menjadi JSON jika ada isinya. Respons kosong, misalnya HTTP 204, juga diterima.
5. Untuk respons HTTP gagal, menggunakan `message` dari JSON server jika tersedia; jika tidak, menampilkan status HTTP. Respons yang bukan JSON menghasilkan pesan error tersendiri.
6. Membersihkan timer pada blok `finally`.

**Fungsi CRUD.** Contoh pembuatan dan pembaruan:

```js
export async function createMahasiswa(data) {
  await request('', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateMahasiswa(data) {
  const { idMahasiswa, ...fields } = data;
  await request(`/${encodeURIComponent(idMahasiswa)}`, {
    method: 'PUT',
    body: JSON.stringify(fields),
  });
}
```

`JSON.stringify` mengubah objek JavaScript menjadi JSON. Pada update, *destructuring* memisahkan `idMahasiswa` dari field lain. `encodeURIComponent` digunakan untuk menyisipkan ID dengan aman ke dalam URL; fungsi detail dan hapus juga menggunakannya.

`getMahasiswa()` memastikan respons daftar berupa array dan menormalisasi setiap elemen. `getMahasiswaById(id)` menormalisasi satu objek. Fungsi tambah, ubah, dan hapus menunggu respons berhasil, tetapi tidak mengembalikan data respons ke layar.

### 3. State dan pengambilan data: `src/app/index.js`

`MahasiswaScreen` adalah komponen layar utama. React `useState` menyimpan kondisi yang dapat berubah:

| State | Kegunaan |
| --- | --- |
| `students` | Daftar mahasiswa yang ditampilkan. |
| `loading` | Status pemuatan daftar dan indikator refresh. |
| `busy` | Status saat membuka detail atau melakukan perubahan data. |
| `loadError` | Pesan kesalahan saat memuat daftar. |
| `message` | Pesan singkat yang ditampilkan melalui `Snackbar`. |
| `dialog` | Tampilan aktif: `create`, `detail`, `edit`, `delete`, atau `null`. `detail` membuka bottom sheet; yang lain membuka dialog. |
| `form` | Nilai NIM, nama, prodi, dan angkatan pada form atau detail. |
| `formError` | Pesan validasi atau kesalahan saat menyimpan. |

`useEffect` menjalankan `getMahasiswa()` saat layar dipasang. Variabel `active` mencegah pembaruan state dari permintaan awal setelah layar dilepas. Fungsi `loadStudents`, yang dibungkus `useCallback`, digunakan untuk memuat ulang daftar melalui tombol refresh, tarik layar ke bawah, serta setelah operasi CRUD berhasil.

### 4. Alur setiap operasi

**Menampilkan daftar**

1. Saat layar dibuka, `useEffect` memanggil `getMahasiswa()`.
2. Jika berhasil, data disimpan di `students`; jika gagal, pesan disimpan di `loadError`.
3. `FlatList` membuat sebuah `Card` untuk setiap mahasiswa. Jika daftar kosong, layar menampilkan pesan bahwa belum ada data.
4. Tombol refresh, gerakan tarik ke bawah, dan tombol **Coba lagi** memanggil `loadStudents()`.

**Melihat detail**

1. Pengguna menekan kartu mahasiswa.
2. `showDetail(id)` memanggil `getMahasiswaById(id)` ke endpoint GET berdasarkan ID.
3. Hasilnya disimpan ke `form`, lalu `dialog` diubah menjadi `detail` dan bottom sheet muncul dari bawah.
4. Jika gagal, pesan ditampilkan melalui `Snackbar`.

**Menambah data**

1. Tombol **Tambah mahasiswa** mengosongkan `form` dan membuka dialog `create`.
2. Setiap `TextInput` membaca nilai dari `form` dan memperbaruinya melalui `onChangeText`.
3. Tombol **Simpan** memanggil `save()`. Fungsi ini menghapus spasi di awal dan akhir tiap field dengan `trim()`, lalu memastikan semua field terisi.
4. Untuk dialog `create`, `save()` memanggil `createMahasiswa(clean)`. Jika berhasil, dialog ditutup, pesan sukses ditampilkan, dan daftar dimuat ulang. Jika gagal, pesan muncul di form.

**Mengubah data**

1. Dari bottom sheet detail, pilih **Edit**. Nilai pada `form` berasal dari data detail yang telah diambil.
2. NIM tidak dapat diubah pada form edit karena digunakan sebagai ID pada URL.
3. Setelah validasi, `save()` memanggil `updateMahasiswa(clean)` untuk mengirim PUT, kemudian memuat ulang daftar jika berhasil.

**Menghapus data**

1. Dari bottom sheet detail, pilih **Hapus** untuk membuka dialog konfirmasi.
2. Setelah dikonfirmasi, `remove()` memanggil `deleteMahasiswa(form.idMahasiswa)`.
3. Jika berhasil, dialog ditutup dan daftar dimuat ulang; jika gagal, `Snackbar` menampilkan pesan error.

`busy` digunakan untuk menonaktifkan beberapa tombol selama operasi berlangsung. Bila operasi server berhasil tetapi pemuatan ulang daftar gagal, kesalahan pemuatan ditampilkan pada bagian daftar dan pengguna dapat mencoba lagi.

### 5. Komponen tampilan

- `SafeAreaView` menjaga konten layar berada di area aman.
- `FlatList` menampilkan daftar; `keyExtractor` memakai ID mahasiswa sebagai kunci.
- `Card`, `Button`, `IconButton`, `Text`, dan `TextInput` berasal dari React Native Paper.
- `Modal` React Native menampilkan detail sebagai bottom sheet dengan animasi dari bawah. Sheet dapat ditutup melalui tombol tutup, area di luar sheet, atau tombol kembali Android; kontennya dapat digulir jika panjang.
- `Portal` menempatkan `Dialog` form dan konfirmasi di atas konten utama. State `dialog` menentukan tampilan yang terlihat.
- `ActivityIndicator` menunjukkan pemuatan, sedangkan `Snackbar` menampilkan pesan singkat.
- `StyleSheet.create` menyimpan pengaturan tampilan seperti warna, jarak, dan ukuran.

## Pengujian dan pemecahan masalah

```powershell
npm test
npm run lint
npm run typecheck
```

`npm test` menjalankan pengujian service dengan `fetch` tiruan: normalisasi respons GET, URL dan body CRUD, serta penanganan error. Pengujian ini **tidak** menghubungi backend atau menguji tampilan. `npm run lint` memeriksa lint, sedangkan `npm run typecheck` memeriksa konfigurasi proyek JavaScript tanpa pemeriksaan tipe pada isi file.

Jika muncul kesalahan koneksi:

1. Pastikan backend dan database berjalan serta endpoint GET bisa diakses.
2. Periksa IP, port, dan path pada `.env`; jangan gunakan `localhost` untuk mengakses komputer dari ponsel fisik.
3. Pastikan ponsel dan komputer terhubung ke jaringan yang sesuai, dan firewall mengizinkan koneksi.
4. Jika respons menyatakan format tidak valid, periksa bentuk JSON dan nama field yang dijelaskan di atas.
5. Jika muncul `Respons server bukan JSON (HTTP 404)`, periksa kembali port dan path API. Backend proyek ini memakai port 3000 secara default; tanpa `:3000`, permintaan dapat menuju server lain di port 80 yang mengembalikan halaman HTML 404.

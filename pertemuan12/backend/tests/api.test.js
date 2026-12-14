/**
 * Tes otomatis endpoint API Barang UMKM.
 *
 * Jalankan server terlebih dahulu (npm run dev), lalu di terminal lain:
 *   npm run test:api
 *
 * URL API bisa diganti lewat environment variable:
 *   API_URL=http://localhost:4000 npm run test:api
 *
 * Setiap kali dijalankan, tes membuat user baru dengan username unik,
 * sehingga aman dijalankan berulang pada database yang sudah berisi data.
 */

const BASE_URL = (process.env.API_URL || 'http://localhost:3000').replace(/\/+$/, '');
const API = `${BASE_URL}/api`;

const akhiran = `${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
const username1 = `uji_${akhiran}_1`;
const username2 = `uji_${akhiran}_2`;
const kodeManual = `TST-${akhiran.toUpperCase()}`;

let lulus = 0;
let gagal = 0;

function cek(nama, kondisi, info = '') {
  if (kondisi) {
    lulus += 1;
    console.log(`PASS  ${nama}`);
  } else {
    gagal += 1;
    console.log(`FAIL  ${nama}${info ? ` -> ${info}` : ''}`);
  }
}

async function req(method, path, body, token) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)),
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  return { status: res.status, data };
}

async function tungguServer() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`${API}/health`);
      if (res.ok) return true;
    } catch {
      // Server belum siap, coba lagi.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

async function main() {
  console.log(`Menguji API di ${BASE_URL}\n`);

  const siap = await tungguServer();

  if (!siap) {
    console.log('FAIL  server tidak dapat dihubungi');
    console.log('\nPastikan server sudah berjalan dengan perintah: npm run dev');
    process.exit(1);
  }

  cek('server dapat dihubungi', true);

  const health = await req('GET', '/health');
  cek('GET /health -> 200', health.status === 200, JSON.stringify(health.data));

  const reg = await req('POST', '/auth/register', {
    nama: 'User Uji Satu',
    username: username1,
    password: 'rahasia123',
  });
  cek('register user baru -> 201', reg.status === 201, JSON.stringify(reg.data));
  cek('register mengembalikan token', typeof reg.data?.token === 'string' && reg.data.token.length > 20);
  cek('register tidak membocorkan password', Boolean(reg.data?.data) && !('password' in reg.data.data));
  cek('register mengembalikan nama', reg.data?.data?.nama === 'User Uji Satu', JSON.stringify(reg.data?.data));

  const regDup = await req('POST', '/auth/register', {
    nama: 'User Duplikat',
    username: username1,
    password: 'rahasia123',
  });
  cek('register username duplikat -> 409', regDup.status === 409, JSON.stringify(regDup.data));

  const regPendek = await req('POST', '/auth/register', {
    nama: 'User Password Pendek',
    username: `pendek_${akhiran}`,
    password: '123',
  });
  cek('register password kurang dari 6 karakter -> 400', regPendek.status === 400, JSON.stringify(regPendek.data));

  const loginSalah = await req('POST', '/auth/login', { username: username1, password: 'password-salah' });
  cek('login password salah -> 401', loginSalah.status === 401, JSON.stringify(loginSalah.data));

  const login = await req('POST', '/auth/login', { username: username1, password: 'rahasia123' });
  cek('login benar -> 200', login.status === 200, JSON.stringify(login.data));
  cek('login mengembalikan nama user', login.data?.data?.nama === 'User Uji Satu', JSON.stringify(login.data?.data));

  const token = login.data.token;

  const me = await req('GET', '/auth/me', undefined, token);
  cek('GET /auth/me -> 200', me.status === 200, JSON.stringify(me.data));
  cek('profil sesuai user login', me.data?.data?.username === username1, JSON.stringify(me.data?.data));

  const tanpaToken = await req('GET', '/barang');
  cek('GET /barang tanpa token -> 401', tanpaToken.status === 401, JSON.stringify(tanpaToken.data));

  const tokenPalsu = await req('GET', '/barang', undefined, 'token-palsu');
  cek('GET /barang dengan token palsu -> 401', tokenPalsu.status === 401, JSON.stringify(tokenPalsu.data));

  const tanpaKategori = await req('POST', '/barang', { nama: 'Barang Tanpa Kategori' }, token);
  cek('tambah barang tanpa kategori -> 400', tanpaKategori.status === 400, JSON.stringify(tanpaKategori.data));

  const b1 = await req('POST', '/barang', {
    nama: 'Beras Uji 5kg',
    kategori: 'Sembako',
    satuan: 'Karung',
    hargaBeli: 64000,
    hargaJual: 72000,
    stok: 14,
    minStok: 5,
    supplier: 'Supplier Uji',
    deskripsi: 'Barang untuk pengujian otomatis.',
  }, token);
  cek('tambah barang -> 201', b1.status === 201, JSON.stringify(b1.data));
  cek('kode barang otomatis berawalan BRG-', /^BRG-/.test(b1.data?.data?.kode || ''), JSON.stringify(b1.data?.data?.kode));
  cek('userId terisi dari token', typeof b1.data?.data?.userId === 'number');

  const b2 = await req('POST', '/barang', {
    nama: 'Minyak Uji 2L',
    kategori: 'Sembako',
    satuan: 'Pouch',
    hargaBeli: 31000,
    hargaJual: 35500,
    stok: 3,
    minStok: 6,
  }, token);
  cek('tambah barang kedua -> 201', b2.status === 201, JSON.stringify(b2.data));
  cek('kode barang kedua berbeda', b2.data?.data?.kode !== b1.data?.data?.kode);

  const b3 = await req('POST', '/barang', {
    kode: kodeManual.toLowerCase(),
    nama: 'Kopi Uji 165g',
    kategori: 'Minuman',
    hargaBeli: 12000,
    hargaJual: 14500,
    stok: 1,
    minStok: 10,
  }, token);
  cek('tambah barang dengan kode manual -> 201', b3.status === 201, JSON.stringify(b3.data));
  cek('kode manual disimpan dalam huruf besar', b3.data?.data?.kode === kodeManual, JSON.stringify(b3.data?.data?.kode));

  const kodeDuplikat = await req('POST', '/barang', {
    kode: kodeManual,
    nama: 'Barang Kode Duplikat',
    kategori: 'Minuman',
  }, token);
  cek('tambah barang dengan kode duplikat -> 409', kodeDuplikat.status === 409, JSON.stringify(kodeDuplikat.data));

  const list = await req('GET', '/barang', undefined, token);
  cek('GET /barang -> 3 data', list.status === 200 && list.data?.total === 3, JSON.stringify(list.data));
  cek('harga tersimpan sebagai angka', typeof list.data?.data?.[0]?.hargaBeli === 'number');

  const cari = await req('GET', '/barang?q=beras', undefined, token);
  cek('filter ?q=beras -> 1 data', cari.status === 200 && cari.data?.total === 1, JSON.stringify(cari.data));

  const kategori = await req('GET', '/barang?kategori=Sembako', undefined, token);
  cek('filter ?kategori=Sembako -> 2 data', kategori.status === 200 && kategori.data?.total === 2, JSON.stringify(kategori.data));

  const kritis = await req('GET', '/barang?kritis=true', undefined, token);
  cek('filter ?kritis=true -> 2 data', kritis.status === 200 && kritis.data?.total === 2, JSON.stringify(kritis.data));

  const stokKritis = await req('GET', '/barang/stok-kritis', undefined, token);
  cek('GET /barang/stok-kritis -> 2 data', stokKritis.status === 200 && stokKritis.data?.total === 2, JSON.stringify(stokKritis.data));

  const detail = await req('GET', `/barang/${b1.data.data.id}`, undefined, token);
  cek('GET /barang/:id -> 200', detail.status === 200 && detail.data?.data?.id === b1.data.data.id, JSON.stringify(detail.data));

  const update = await req('PUT', `/barang/${b1.data.data.id}`, { stok: 20, hargaJual: 75000 }, token);
  cek('PUT /barang/:id -> 200', update.status === 200, JSON.stringify(update.data));
  cek('stok berhasil diubah', update.data?.data?.stok === 20, JSON.stringify(update.data?.data?.stok));
  cek('nama tidak berubah pada update parsial', update.data?.data?.nama === 'Beras Uji 5kg');

  const updateKosong = await req('PUT', `/barang/${b1.data.data.id}`, {}, token);
  cek('PUT tanpa data -> 400', updateKosong.status === 400, JSON.stringify(updateKosong.data));

  const updateNegatif = await req('PUT', `/barang/${b1.data.data.id}`, { stok: -5 }, token);
  cek('PUT stok negatif -> 400', updateNegatif.status === 400, JSON.stringify(updateNegatif.data));

  const updateKodeDuplikat = await req('PUT', `/barang/${b2.data.data.id}`, { kode: kodeManual }, token);
  cek('PUT kode yang sudah dipakai -> 409', updateKodeDuplikat.status === 409, JSON.stringify(updateKodeDuplikat.data));

  const hapusTidakAda = await req('DELETE', '/barang/999999', undefined, token);
  cek('DELETE id yang tidak ada -> 404', hapusTidakAda.status === 404, JSON.stringify(hapusTidakAda.data));

  const reg2 = await req('POST', '/auth/register', {
    nama: 'User Uji Dua',
    username: username2,
    password: 'rahasia456',
  });
  cek('register user kedua -> 201', reg2.status === 201, JSON.stringify(reg2.data));
  const token2 = reg2.data.token;

  const list2 = await req('GET', '/barang', undefined, token2);
  cek('user kedua tidak melihat barang user pertama', list2.status === 200 && list2.data?.total === 0, JSON.stringify(list2.data));

  const detailOrangLain = await req('GET', `/barang/${b1.data.data.id}`, undefined, token2);
  cek('user kedua GET barang user pertama -> 404', detailOrangLain.status === 404, JSON.stringify(detailOrangLain.data));

  const updateOrangLain = await req('PUT', `/barang/${b1.data.data.id}`, { stok: 1 }, token2);
  cek('user kedua PUT barang user pertama -> 404', updateOrangLain.status === 404, JSON.stringify(updateOrangLain.data));

  const hapusOrangLain = await req('DELETE', `/barang/${b1.data.data.id}`, undefined, token2);
  cek('user kedua DELETE barang user pertama -> 404', hapusOrangLain.status === 404, JSON.stringify(hapusOrangLain.data));

  const hapus = await req('DELETE', `/barang/${b1.data.data.id}`, undefined, token);
  cek('DELETE barang sendiri -> 200', hapus.status === 200, JSON.stringify(hapus.data));

  const setelahHapus = await req('GET', `/barang/${b1.data.data.id}`, undefined, token);
  cek('barang yang sudah dihapus -> 404', setelahHapus.status === 404, JSON.stringify(setelahHapus.data));

  const jsonRusak = await req('POST', '/auth/login', '{"username":');
  cek('body JSON rusak -> 400', jsonRusak.status === 400, JSON.stringify(jsonRusak.data));

  const tidakAda = await req('GET', '/tidak-ada');
  cek('endpoint tidak dikenal -> 404', tidakAda.status === 404, JSON.stringify(tidakAda.data));

  // Bersihkan barang sisa pengujian.
  await req('DELETE', `/barang/${b2.data.data.id}`, undefined, token);
  await req('DELETE', `/barang/${b3.data.data.id}`, undefined, token);

  console.log(`\nHasil: ${lulus} lulus, ${gagal} gagal`);

  if (gagal > 0) {
    console.log('Periksa kembali server, koneksi database, dan file .env.');
    process.exit(1);
  }

  console.log('Semua pengujian berhasil.');
}

main().catch((error) => {
  console.error('Pengujian terhenti:', error.message);
  process.exit(1);
});

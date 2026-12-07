/**
 * Memeriksa dan menyeragamkan satu objek mahasiswa dari server.
 * ID dapat bernama idMahasiswa atau idmahasiswa; angkatan diubah menjadi string.
 * @param {unknown} value - Objek mahasiswa dari respons API.
 * @returns {{idMahasiswa: string, nama: string, prodi: string, angkatan: string}} Data yang sudah diseragamkan.
 * @throws {Error} Jika objek atau field yang diperlukan tidak sesuai format.
 */
function parseMahasiswa(value) {
  if (!value || typeof value !== 'object') {
    throw new Error('Format data mahasiswa dari server tidak valid.');
  }
  const record = value;
  const id = record.idMahasiswa ?? record.idmahasiswa;
  if (
    typeof id !== 'string' ||
    typeof record.nama !== 'string' ||
    typeof record.prodi !== 'string' ||
    (typeof record.angkatan !== 'string' && typeof record.angkatan !== 'number')
  ) {
    throw new Error('Format data mahasiswa dari server tidak valid.');
  }
  return { idMahasiswa: id, nama: record.nama, prodi: record.prodi, angkatan: String(record.angkatan) };
}

/**
 * Mengirim permintaan ke URL API yang dikonfigurasi melalui .env.
 * Respons yang berisi teks harus berupa JSON; permintaan dibatalkan setelah 15 detik.
 * @param {string} [path=''] - Bagian URL setelah endpoint mahasiswa, misalnya /123.
 * @param {RequestInit} [options={}] - Opsi fetch, seperti method dan body.
 * @returns {Promise<unknown>} Data JSON, atau undefined jika respons kosong.
 * @throws {Error} Jika konfigurasi, koneksi, respons JSON, atau status HTTP bermasalah.
 */
async function request(path = '', options = {}) {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
  if (!baseUrl) {
    throw new Error('Alamat API belum diatur. Isi EXPO_PUBLIC_API_URL pada file .env.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    let response;
    try {
      response = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        signal: controller.signal,
      });
    } catch {
      if (controller.signal.aborted) {
        throw new Error('Koneksi ke server terlalu lama. Periksa alamat API dan jaringan.');
      }
      throw new Error('Tidak dapat terhubung ke server. Periksa alamat API dan jaringan.');
    }

    const text = await response.text();
    let body;
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        throw new Error(`Respons server bukan JSON (HTTP ${response.status}).`);
      }
    }
    if (!response.ok) {
      const message = body && typeof body === 'object' && 'message' in body
        ? body.message
        : null;
      throw new Error(typeof message === 'string' ? message : `Permintaan gagal (HTTP ${response.status}).`);
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Mengambil seluruh mahasiswa melalui GET dan memeriksa format setiap data.
 * @returns {Promise<Array<{idMahasiswa: string, nama: string, prodi: string, angkatan: string}>>} Daftar mahasiswa.
 * @throws {Error} Jika permintaan gagal atau format respons tidak valid.
 * @example const daftar = await getMahasiswa();
 */
export async function getMahasiswa() {
  const result = await request();
  if (!Array.isArray(result)) {
    throw new Error('Format daftar mahasiswa dari server tidak valid.');
  }
  return result.map(parseMahasiswa);
}

/**
 * Mengambil detail satu mahasiswa melalui GET berdasarkan ID.
 * @param {string} id - ID mahasiswa yang akan dicari.
 * @returns {Promise<{idMahasiswa: string, nama: string, prodi: string, angkatan: string}>} Detail mahasiswa.
 * @throws {Error} Jika permintaan gagal atau format respons tidak valid.
 * @example const mahasiswa = await getMahasiswaById('3125101010');
 */
export async function getMahasiswaById(id) {
  return parseMahasiswa(await request(`/${encodeURIComponent(id)}`));
}

/**
 * Menambahkan mahasiswa melalui POST dengan body JSON.
 * @param {{idMahasiswa: string, nama: string, prodi: string, angkatan: string}} data - Data mahasiswa baru.
 * @returns {Promise<void>} Selesai setelah server menerima permintaan.
 * @throws {Error} Jika permintaan gagal.
 * @example await createMahasiswa({ idMahasiswa: '123', nama: 'Ani', prodi: 'MI', angkatan: '2025' });
 */
export async function createMahasiswa(data) {
  await request('', { method: 'POST', body: JSON.stringify(data) });
}

/**
 * Memperbarui mahasiswa melalui PUT; ID dikirim di URL dan field lain di body.
 * @param {{idMahasiswa: string, nama: string, prodi: string, angkatan: string}} data - Data terbaru beserta ID.
 * @returns {Promise<void>} Selesai setelah server menerima permintaan.
 * @throws {Error} Jika permintaan gagal.
 * @example await updateMahasiswa({ idMahasiswa: '123', nama: 'Ani', prodi: 'MI', angkatan: '2025' });
 */
export async function updateMahasiswa(data) {
  const { idMahasiswa, ...fields } = data;
  await request(`/${encodeURIComponent(idMahasiswa)}`, { method: 'PUT', body: JSON.stringify(fields) });
}

/**
 * Menghapus satu mahasiswa melalui DELETE berdasarkan ID.
 * @param {string} id - ID mahasiswa yang akan dihapus.
 * @returns {Promise<void>} Selesai setelah server menerima permintaan.
 * @throws {Error} Jika permintaan gagal.
 * @example await deleteMahasiswa('123');
 */
export async function deleteMahasiswa(id) {
  await request(`/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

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

export async function getMahasiswa() {
  const result = await request();
  if (!Array.isArray(result)) {
    throw new Error('Format daftar mahasiswa dari server tidak valid.');
  }
  return result.map(parseMahasiswa);
}

export async function getMahasiswaById(id) {
  return parseMahasiswa(await request(`/${encodeURIComponent(id)}`));
}

export async function createMahasiswa(data) {
  await request('', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateMahasiswa(data) {
  const { idMahasiswa, ...fields } = data;
  await request(`/${encodeURIComponent(idMahasiswa)}`, { method: 'PUT', body: JSON.stringify(fields) });
}

export async function deleteMahasiswa(id) {
  await request(`/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

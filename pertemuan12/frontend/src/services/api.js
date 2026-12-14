const BASE_URL = (process.env.EXPO_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');

let tokenAktif = null;
let penangananTidakTerautentikasi = null;

export function setTokenAktif(token) {
  tokenAktif = token || null;
}

export function setPenangananTidakTerautentikasi(handler) {
  penangananTidakTerautentikasi = handler;
}

export function alamatApi() {
  return BASE_URL;
}

async function bacaPesanError(response, body) {
  if (body && typeof body === 'object' && typeof body.message === 'string' && body.message) {
    return body.message;
  }
  return `Permintaan gagal (HTTP ${response.status}).`;
}

/**
 * Memanggil API backend, menambahkan token bila ada, dan mengubah error
 * menjadi Error dengan pesan dari server.
 */
export async function request(path = '', options = {}) {
  if (!BASE_URL) {
    throw new Error(
      'Alamat API belum diatur. Salin .env.example menjadi .env dan isi EXPO_PUBLIC_API_URL.',
    );
  }

  const tokenDipakai = tokenAktif;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    let response;

    try {
      response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
          Accept: 'application/json',
          ...(options.body ? { 'Content-Type': 'application/json' } : null),
          ...(tokenDipakai ? { Authorization: `Bearer ${tokenDipakai}` } : null),
          ...options.headers,
        },
        signal: controller.signal,
      });
    } catch {
      if (controller.signal.aborted) {
        throw new Error('Koneksi ke server terlalu lama. Periksa alamat API dan jaringan.');
      }
      throw new Error('Tidak dapat terhubung ke server. Periksa alamat API dan jaringan.');
    }

    const text = await response.text();
    let body = null;

    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        throw new Error(`Respons server bukan JSON (HTTP ${response.status}).`);
      }
    }

    if (!response.ok) {
      const error = new Error(await bacaPesanError(response, body));
      error.status = response.status;

      if (response.status === 401 && tokenDipakai && penangananTidakTerautentikasi) {
        penangananTidakTerautentikasi();
      }

      throw error;
    }

    return body;
  } finally {
    clearTimeout(timer);
  }
}

import { request } from './api';

function keAngka(value, namaField) {
  const angka = Number(value);

  if (!Number.isFinite(angka)) {
    throw new Error(`Field ${namaField} dari server tidak valid.`);
  }

  return angka;
}

function parseBarang(value) {
  if (!value || typeof value !== 'object') {
    throw new Error('Format data barang dari server tidak valid.');
  }

  if (typeof value.id !== 'number' || typeof value.nama !== 'string') {
    throw new Error('Format data barang dari server tidak valid.');
  }

  return {
    id: value.id,
    kode: String(value.kode ?? ''),
    nama: value.nama,
    kategori: String(value.kategori ?? ''),
    satuan: String(value.satuan ?? 'Pcs'),
    hargaBeli: keAngka(value.hargaBeli, 'hargaBeli'),
    hargaJual: keAngka(value.hargaJual, 'hargaJual'),
    stok: keAngka(value.stok, 'stok'),
    minStok: keAngka(value.minStok, 'minStok'),
    supplier: value.supplier ? String(value.supplier) : '',
    deskripsi: value.deskripsi ? String(value.deskripsi) : '',
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

export async function getBarang() {
  const hasil = await request('/barang');

  if (!hasil || !Array.isArray(hasil.data)) {
    throw new Error('Format daftar barang dari server tidak valid.');
  }

  return hasil.data.map(parseBarang);
}

export async function getBarangById(id) {
  const hasil = await request(`/barang/${encodeURIComponent(id)}`);

  if (!hasil || !hasil.data) {
    throw new Error('Format detail barang dari server tidak valid.');
  }

  return parseBarang(hasil.data);
}

export async function createBarang(data) {
  const hasil = await request('/barang', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  return parseBarang(hasil?.data);
}

export async function updateBarang(id, data) {
  const hasil = await request(`/barang/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  return parseBarang(hasil?.data);
}

export async function deleteBarang(id) {
  await request(`/barang/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

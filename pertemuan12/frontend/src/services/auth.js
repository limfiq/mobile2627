import { request } from './api';

function parseUser(value) {
  if (!value || typeof value !== 'object') {
    throw new Error('Format data user dari server tidak valid.');
  }

  if (
    typeof value.id !== 'number' ||
    typeof value.nama !== 'string' ||
    typeof value.username !== 'string'
  ) {
    throw new Error('Format data user dari server tidak valid.');
  }

  return { id: value.id, nama: value.nama, username: value.username };
}

function parseSesi(hasil) {
  if (!hasil || typeof hasil.token !== 'string' || !hasil.token) {
    throw new Error('Server tidak mengirim token login.');
  }

  return { token: hasil.token, user: parseUser(hasil.data) };
}

export async function login({ username, password }) {
  const hasil = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

  return parseSesi(hasil);
}

export async function register({ nama, username, password }) {
  const hasil = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ nama, username, password }),
  });

  return parseSesi(hasil);
}

export async function profil() {
  const hasil = await request('/auth/me');
  return parseUser(hasil?.data);
}

export function formatAngka(nilai) {
  const angka = Math.round(Number(nilai) || 0);
  return String(angka).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatRupiah(nilai) {
  return `Rp ${formatAngka(nilai)}`;
}

export function formatTanggal(value) {
  if (!value) {
    return '-';
  }

  const tanggal = new Date(value);

  if (Number.isNaN(tanggal.getTime())) {
    return '-';
  }

  try {
    return tanggal.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return `${tanggal.getDate()}/${tanggal.getMonth() + 1}/${tanggal.getFullYear()}`;
  }
}

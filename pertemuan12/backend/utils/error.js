/**
 * Mengirim respons error yang konsisten untuk error Sequelize maupun error lain.
 */
function kirimError(res, error) {
  if (error.name === 'SequelizeUniqueConstraintError') {
    const pesan = error.errors?.[0]?.message || 'Data sudah terdaftar';
    return res.status(409).json({ message: pesan });
  }

  if (error.name === 'SequelizeValidationError') {
    const pesan = error.errors.map((item) => item.message).join(', ');
    return res.status(400).json({ message: pesan });
  }

  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error(error);
  return res.status(500).json({ message: 'Terjadi kesalahan server' });
}

/**
 * Membuat error dengan status HTTP tertentu agar bisa ditangani kirimError().
 */
function buatError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

module.exports = { kirimError, buatError };

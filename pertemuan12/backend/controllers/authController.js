const bcrypt = require('bcryptjs');

const { User } = require('../models');
const { buatToken } = require('../utils/token');
const { kirimError, buatError } = require('../utils/error');

function keUserPublik(user) {
  return {
    id: user.id,
    nama: user.nama,
    username: user.username,
  };
}

async function register(req, res) {
  const { nama, username, password } = req.body || {};

  try {
    if (!nama || !username || !password) {
      throw buatError(400, 'Nama, username, dan password wajib diisi');
    }

    if (String(password).length < 6) {
      throw buatError(400, 'Password minimal 6 karakter');
    }

    const usernameBersih = String(username).trim();
    const userSudahAda = await User.findOne({ where: { username: usernameBersih } });

    if (userSudahAda) {
      throw buatError(409, 'Username sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      nama: String(nama).trim(),
      username: usernameBersih,
      password: passwordHash,
    });

    return res.status(201).json({
      message: 'Registrasi berhasil',
      data: keUserPublik(user),
      token: buatToken(user),
    });
  } catch (error) {
    return kirimError(res, error);
  }
}

async function login(req, res) {
  const { username, password } = req.body || {};

  try {
    if (!username || !password) {
      throw buatError(400, 'Username dan password wajib diisi');
    }

    const user = await User.scope('withPassword').findOne({
      where: { username: String(username).trim() },
    });

    if (!user) {
      throw buatError(401, 'Username atau password salah');
    }

    const cocok = await bcrypt.compare(String(password), user.password);

    if (!cocok) {
      throw buatError(401, 'Username atau password salah');
    }

    return res.json({
      message: 'Login berhasil',
      data: keUserPublik(user),
      token: buatToken(user),
    });
  } catch (error) {
    return kirimError(res, error);
  }
}

async function me(req, res) {
  return res.json({ data: keUserPublik(req.user) });
}

module.exports = { register, login, me };

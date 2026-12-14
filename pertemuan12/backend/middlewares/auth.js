const jwt = require('jsonwebtoken');

const { User } = require('../models');

async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [skema, token] = header.split(' ');

  if (skema !== 'Bearer' || !token) {
    return res.status(401).json({
      message: 'Token tidak ditemukan. Kirim header Authorization: Bearer <token>',
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.id);

    if (!user) {
      return res.status(401).json({ message: 'User pemilik token tidak ditemukan' });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Token tidak valid atau sudah kedaluwarsa' });
  }
}

module.exports = authenticate;

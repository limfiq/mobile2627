const jwt = require('jsonwebtoken');

function buatToken(user) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET belum diatur pada file .env');
  }

  return jwt.sign(
    { id: user.id, username: user.username },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
  );
}

module.exports = { buatToken };

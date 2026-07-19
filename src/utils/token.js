const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
// Development has an ephemeral key; production must provide JWT_SIGNING_KEY.
const signingKey = env.jwtSigningKey || crypto.randomBytes(64).toString('hex');
const issuer = 'bettertogether-api';
const audience = 'bettertogether-webapp';
const createAccessToken = (userId, sessionId) => jwt.sign({ sub: userId, sid: sessionId }, signingKey, { expiresIn: env.jwtExpiresIn, issuer, audience });
const verifyAccessToken = (token) => jwt.verify(token, signingKey, { issuer, audience });
const expiryDate = () => {
  const match = /^(\d+)\s*([smhd])$/.exec(env.jwtExpiresIn);
  const unit = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return new Date(Date.now() + (match ? Number(match[1]) * unit[match[2]] : 7 * unit.d));
};
module.exports = { createAccessToken, verifyAccessToken, expiryDate };

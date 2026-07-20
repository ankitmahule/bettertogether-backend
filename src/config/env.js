const dotenv = require("dotenv");
dotenv.config({ quiet: true });
const required = ["MONGODB_URI"];
const missing = required.filter((key) => !process.env[key]);
const nodeEnv = process.env.NODE_ENV || "development";

if (nodeEnv === "production" && !process.env.JWT_SIGNING_KEY)
  missing.push("JWT_SIGNING_KEY");
if (nodeEnv === "production" && missing.length) {
  throw new Error(
    `Missing required environment variables: ${missing.join(", ")}`,
  );
}

module.exports = Object.freeze({
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || null,
  jwtSigningKey: process.env.JWT_SIGNING_KEY || null,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  google: Object.freeze({
    clientId: process.env.GOOGLE_CLIENT_ID || null,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || null,
    redirectUri: process.env.GOOGLE_REDIRECT_URI || `http://localhost:${Number(process.env.PORT) || 5000}/api/v1/auth/google/callback`,
  }),
  mail: Object.freeze({
    host: process.env.SMTP_HOST || null,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || null,
    pass: process.env.SMTP_PASS || null,
    from: process.env.EMAIL_FROM || "BetterTogether <no-reply@bettertogether.local>",
    authorityEmails: (process.env.AUTHORITY_EMAILS || "")
      .split(",")
      .map((email) => email.trim())
      .filter(Boolean),
  }),
});

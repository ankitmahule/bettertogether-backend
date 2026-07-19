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
});

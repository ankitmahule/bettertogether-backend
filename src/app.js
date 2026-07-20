const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");
const env = require("./config/env");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const postRoutes = require("./routes/post.routes");
const connectionRoutes = require("./routes/connection.routes");
const issueRoutes = require("./routes/issue.routes");
const meetingRoutes = require("./routes/meeting.routes");
const notificationRoutes = require("./routes/notification.routes");
const uploadRoutes = require("./routes/upload.routes");
const authorityRoutes = require("./routes/authority.routes");
const databaseReady = require("./middleware/database");
const { notFound, errorHandler } = require("./middleware/error");
const configuredOrigins = env.clientUrl
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);
const trustedPreviewOrigin = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i;
const isAllowedOrigin = (origin) =>
  configuredOrigins.includes(origin) || trustedPreviewOrigin.test(origin);
const sharedCorsOptions = {
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  exposedHeaders: ["Content-Length"],
  maxAge: 86400,
  optionsSuccessStatus: 204,
};
const productionCorsOptions = {
  ...sharedCorsOptions,
  origin(origin, callback) {
    if (!origin || isAllowedOrigin(origin))
      return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
};
// Development reflects the requesting origin and its requested headers. This prevents
// local web-app ports and dev-tool headers from causing browser CORS failures.
const corsOptions =
  env.nodeEnv === "production"
    ? productionCorsOptions
    : { ...sharedCorsOptions, origin: true };
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors(corsOptions));
app.use(express.json({ limit: "100kb" }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
if (env.nodeEnv !== "test")
  app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.get("/api/v1/health", (_req, res) =>
  res.json({
    success: true,
    status: mongoose.connection.readyState === 1 ? "ok" : "degraded",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "unavailable",
  }),
);
app.use("/api/v1", databaseReady);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/posts", postRoutes);
app.use("/api/v1/connections", connectionRoutes);
app.use("/api/v1/issues", issueRoutes);
app.use("/api/v1/meetings", meetingRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/uploads", uploadRoutes);
app.use("/api/v1/authorities", authorityRoutes);
app.use(notFound);
app.use(errorHandler);
module.exports = app;

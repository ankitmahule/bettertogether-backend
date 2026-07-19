const env = require("./config/env");
const connectDatabase = require("./config/database");
const app = require("./app");
let server;
async function start() {
  server = app.listen(env.port, () =>
    console.log(`API listening on port ${env.port}`),
  );
  if (!env.mongoUri) {
    console.info(
      "MongoDB is not configured. Add MONGODB_URI to .env to enable authentication and profile endpoints.",
    );
    return;
  }
  try {
    await connectDatabase();
  } catch (error) {
    if (env.nodeEnv === "production") throw error;
    console.info(
      "MongoDB is unavailable. Start MongoDB to use authentication and profile endpoints.",
    );
  }
}
function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully.`);
  if (server) server.close(() => process.exit(0));
  else process.exit(0);
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});

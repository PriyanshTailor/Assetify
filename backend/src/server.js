import { createApp } from "./app.js";
import { connectDB, closeDB } from "./config/db.js";
import { env } from "./config/env.js";

async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error("[mongodb] Connection failed:", err.message);
    console.error("[mongodb] Make sure MONGODB_URI in backend/.env points to a running MongoDB instance or Atlas cluster.");
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[server] ASSETIFY API running on http://localhost:${env.PORT}/api/v1`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[server] ${signal} received, shutting down gracefully...`);
    server.close(async () => {
      await closeDB();
      process.exit(0);
    });
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start();

require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const logger = require("./utils/logger");
const { PORT } = require("./config/env");

// ✅ NEW: Recovery job
const recoverFailedTxs = require("./jobs/txRecovery.job");

// Fail fast if critical env vars are missing
if (!process.env.JWT_SECRET || !process.env.DB_URL) {
  throw new Error("Missing required environment variables");
}

// Connect to MongoDB
connectDB();

const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);

  // ✅ START RECOVERY LOOP (every 60 seconds)
  setInterval(async () => {
    try {
      await recoverFailedTxs();
      logger.info("Tx recovery job executed");
    } catch (err) {
      logger.error("Tx recovery job failed:", err.message);
    }
  }, 60 * 1000);
});

// Graceful shutdown
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

function shutdown() {
  logger.info("Shutting down server...");
  server.close(() => {
    process.exit(0);
  });
}

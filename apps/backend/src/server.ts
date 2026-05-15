import { createApp } from "./app.js";
import { config } from "./config.js";
import { logger } from "./logger.js";

const app = createApp();

const server = app.listen(config.port, () => {
  logger.info(
    { port: config.port, env: config.env },
    "NutriTrack AI backend ready",
  );
});

const shutdown = (signal: string) => {
  logger.info({ signal }, "Shutting down");
  server.close((err) => {
    if (err) logger.error({ err }, "Error during shutdown");
    process.exit(err ? 1 : 0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

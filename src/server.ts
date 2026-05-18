import http from "http";
import { app } from "./app";
import { connectDB } from "./config/db";
import { initSocket } from "./config/socket";
import { env } from "./config/env";
import { logger } from "./lib/logger";

const server = http.createServer(app);
initSocket(server);

connectDB()
  .then(() => {
    server.listen(Number(env.PORT), () => {
      logger.info(`Server listening on port ${env.PORT}`);
    });
  })
  .catch((err) => {
    logger.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });

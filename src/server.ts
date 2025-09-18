import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { Server } from "socket.io";
import { Queue } from "bullmq";
import * as RedisNS from "ioredis";

import { api } from "./api/index.js";
import { env } from "./config/env.js";
import { apiLimiter } from "./utils/rateLimit.js";
import { notFound, errorHandler } from "./utils/error.js";
import { logger } from "./utils/logger.js";

async function main() {
  // Express app
  const app = express();
  app.use(
    cors({
      origin: env.WEB_ORIGIN === "*" ? true : env.WEB_ORIGIN,
      credentials: true,
    })
  );
  app.use(helmet());
  app.use(express.json({ limit: `${env.MAX_UPLOAD_MB}mb` }));

  // API
  app.use("/v1", apiLimiter, api);
  app.use(notFound);
  app.use(errorHandler);

  // HTTP server + Socket.IO
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: env.WEB_ORIGIN === "*" ? true : env.WEB_ORIGIN },
  });

  // Attach socket handlers
  import("./ws/socket.js").then(({ attachSocket }) => attachSocket(io));

  // Mongo
  await mongoose.connect(env.MONGO_URL);
  logger.info("Mongo connected");

  const RedisCtor: any = (RedisNS as any).default ?? (RedisNS as any);
  const connection = new RedisCtor(env.REDIS_URL as string);

  new Queue("analysis", { connection });
  new Queue("diagram", { connection });
  new Queue("tts", { connection });
  logger.info("Redis connected & queues initialized");

  // Listen
  server.listen(env.PORT, () => {
    logger.info(`API listening on :${env.PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

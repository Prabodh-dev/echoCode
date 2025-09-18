import pino, { type LoggerOptions } from "pino";

const dev = process.env.NODE_ENV !== "production";
const opts: LoggerOptions = dev
  ? {
      transport: {
        target: "pino-pretty",
        options: { colorize: true, translateTime: "SYS:standard" },
      },
    }
  : {};

export const logger = pino(opts);

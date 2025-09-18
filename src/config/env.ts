import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(8080),
  WEB_ORIGIN: z.string().default("*"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 chars"),
  JWT_EXPIRES_IN: z.string().default("1d"),
  MONGO_URL: z.string().url().or(z.string().startsWith("mongodb://")),
  REDIS_URL: z.string().url().or(z.string().startsWith("redis://")),
  MAX_UPLOAD_MB: z.coerce.number().default(20),
  NODE_ENV: z.string().default("development"),
});

export const env = envSchema.parse(process.env);

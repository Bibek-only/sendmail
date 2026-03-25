import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["DEV", "TEST", "PROD"]).default("DEV"),
  DATABASE_URL: z.string().min(1, "Db url is required"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(1).max(10).default(3),
  ACCESS_TOKEN_SECRET: z.string("Access token secret is required"),
  ACCESS_TOKEN_EXPIRY: z.string("Access token expiry is required"),
});

const validEnv = envSchema.parse(process.env);

export { validEnv };

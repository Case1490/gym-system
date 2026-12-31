import { z } from 'zod';

// Secrets ship blank in .env.example on purpose: a dev who copies it without
// filling them must see the app refuse to boot, not run with empty secrets.
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(3001),
  WEB_PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  JWT_ACCESS_SECRET: z.string().min(1, 'JWT_ACCESS_SECRET es obligatoria'),
  JWT_ACCESS_TTL: z.string().min(1).default('15m'),
  JWT_REFRESH_SECRET: z.string().min(1, 'JWT_REFRESH_SECRET es obligatoria'),
  JWT_REFRESH_TTL: z.string().min(1).default('7d'),
  COOKIE_DOMAIN: z.string().min(1, 'COOKIE_DOMAIN es obligatoria'),
  REDIS_URL: z.string().min(1, 'REDIS_URL es obligatoria'),
  AUTH_MAX_FAILED_ATTEMPTS: z.coerce.number().int().positive().default(5),
  AUTH_LOCKOUT_MINUTES: z.coerce.number().int().positive().default(15),
  APP_TIMEZONE: z.string().min(1).default('America/Lima'),
  APP_CURRENCY: z.string().min(1).default('PEN'),
  APP_LOCALE: z.string().min(1).default('es-PE'),
  S3_ENDPOINT: z.string().min(1).default('http://localhost:9000'),
  S3_REGION: z.string().min(1).default('us-east-1'),
  S3_FORCE_PATH_STYLE: z.coerce.boolean().default(true),
  MINIO_ROOT_USER: z.string().min(1).default('gymcore'),
  MINIO_ROOT_PASSWORD: z.string().min(1).default('changeme_local_only'),
  MINIO_BUCKET: z.string().min(1).default('gymcore'),
  EXPIRING_THRESHOLD_DAYS: z.coerce.number().int().min(0).default(7),
  CHECKIN_DEBOUNCE_MINUTES: z.coerce.number().int().min(0).default(60),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const result = envSchema.safeParse(config);

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');

    throw new Error(`Variables de entorno invalidas:\n${issues}`);
  }

  return result.data;
}

import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true } as dotenv.DotenvConfigOptions);

const EnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    SUPABASE_URL: z
      .string()
      .trim()
      .url('SUPABASE_URL must be a valid URL')
      .optional()
      .or(z.literal('').transform(() => undefined)),
    SUPABASE_ANON_KEY: z
      .string()
      .trim()
      .min(1)
      .optional()
      .or(z.literal('').transform(() => undefined)),
    SUPABASE_SERVICE_ROLE_KEY: z
      .string()
      .trim()
      .min(1)
      .optional()
      .or(z.literal('').transform(() => undefined)),
  })
  .superRefine((data, ctx) => {
    const hasUrl = Boolean(data.SUPABASE_URL);
    const hasAnon = Boolean(data.SUPABASE_ANON_KEY);
    if (hasUrl !== hasAnon) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [hasUrl ? 'SUPABASE_ANON_KEY' : 'SUPABASE_URL'],
        message: 'SUPABASE_URL and SUPABASE_ANON_KEY must be provided together',
      });
    }
  });

export type AppEnv = Omit<z.infer<typeof EnvSchema>, 'CORS_ORIGIN'> & {
  CORS_ORIGINS: string[];
};

export function parseEnv(rawEnv: Record<string, string | undefined> = process.env): AppEnv {
  const parsed = EnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }

  const corsOrigins = parsed.data.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (corsOrigins.length === 0) {
    throw new Error('Invalid environment configuration: CORS_ORIGIN must contain at least one origin');
  }

  return {
    NODE_ENV: parsed.data.NODE_ENV,
    PORT: parsed.data.PORT,
    LOG_LEVEL: parsed.data.LOG_LEVEL,
    SUPABASE_URL: parsed.data.SUPABASE_URL,
    SUPABASE_ANON_KEY: parsed.data.SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: parsed.data.SUPABASE_SERVICE_ROLE_KEY,
    CORS_ORIGINS: corsOrigins,
  };
}

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (!cachedEnv) {
    cachedEnv = parseEnv();
  }
  return cachedEnv;
}

export function resetEnvCacheForTests(): void {
  cachedEnv = null;
}

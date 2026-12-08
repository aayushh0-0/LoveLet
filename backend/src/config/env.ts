import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true } as dotenv.DotenvConfigOptions);

const optionalKey = z
  .string()
  .trim()
  .min(1)
  .optional()
  .or(z.literal('').transform(() => undefined));

function isHttpOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      url.pathname === '/' &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
}

export const PRODUCTION_FRONTEND_ORIGIN = 'https://aesthetic-letters.pages.dev';

const EnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    FRONTEND_URL: z
      .string()
      .trim()
      .url('FRONTEND_URL must be a valid URL')
      .refine(isHttpOrigin, 'FRONTEND_URL must be an HTTP(S) origin without a path')
      .transform((value) => new URL(value).origin)
      .optional(),
    CORS_ALLOWED_ORIGINS: z
      .string()
      .optional()
      .transform((raw) => {
        if (!raw || !raw.trim()) return [] as string[];
        return raw
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);
      })
      .refine(
        (origins) => origins.every(isHttpOrigin),
        'CORS_ALLOWED_ORIGINS must contain valid HTTP(S) origins without paths'
      )
      .transform((origins) => Array.from(new Set(origins.map((origin) => new URL(origin).origin)))),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    SUPABASE_URL: z
      .string()
      .trim()
      .url('SUPABASE_URL must be a valid URL')
      .refine(
        isHttpOrigin,
        'SUPABASE_URL must be an HTTP(S) Supabase project API origin without a path'
      )
      .optional()
      .or(z.literal('').transform(() => undefined)),
    SUPABASE_PUBLISHABLE_KEY: optionalKey.refine(
      (value) => value === undefined || value.startsWith('sb_publishable_'),
      'SUPABASE_PUBLISHABLE_KEY must use the sb_publishable_ format'
    ),
    SUPABASE_ANON_KEY: optionalKey,
    SUPABASE_SECRET_KEY: optionalKey.refine(
      (value) => value === undefined || value.startsWith('sb_secret_'),
      'SUPABASE_SECRET_KEY must use the sb_secret_ format'
    ),
    SUPABASE_SERVICE_ROLE_KEY: optionalKey,
  })
  .superRefine((data, ctx) => {
    const hasUrl = Boolean(data.SUPABASE_URL);
    const hasPublishableKey = Boolean(
      data.SUPABASE_PUBLISHABLE_KEY ?? data.SUPABASE_ANON_KEY
    );
    if (hasUrl !== hasPublishableKey) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [hasUrl ? 'SUPABASE_PUBLISHABLE_KEY' : 'SUPABASE_URL'],
        message: 'SUPABASE_URL and a publishable key must be provided together',
      });
    }

    if (
      Boolean(data.SUPABASE_SECRET_KEY ?? data.SUPABASE_SERVICE_ROLE_KEY) &&
      !hasUrl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['SUPABASE_URL'],
        message: 'SUPABASE_URL is required when a server secret key is configured',
      });
    }

    if (
      data.SUPABASE_PUBLISHABLE_KEY &&
      data.SUPABASE_ANON_KEY &&
      data.SUPABASE_PUBLISHABLE_KEY !== data.SUPABASE_ANON_KEY
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['SUPABASE_ANON_KEY'],
        message: 'Do not configure different publishable and legacy anon keys',
      });
    }

    if (
      data.SUPABASE_SECRET_KEY &&
      data.SUPABASE_SERVICE_ROLE_KEY &&
      data.SUPABASE_SECRET_KEY !== data.SUPABASE_SERVICE_ROLE_KEY
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['SUPABASE_SERVICE_ROLE_KEY'],
        message: 'Do not configure different secret and legacy service-role keys',
      });
    }
  })
  .transform((data) => {
    const { SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, FRONTEND_URL, ...canonical } = data;
    const resolvedFrontendUrl =
      FRONTEND_URL ??
      (data.NODE_ENV === 'production' ? PRODUCTION_FRONTEND_ORIGIN : 'http://localhost:5173');
    return {
      ...canonical,
      FRONTEND_URL: resolvedFrontendUrl,
      SUPABASE_PUBLISHABLE_KEY:
        data.SUPABASE_PUBLISHABLE_KEY ?? SUPABASE_ANON_KEY,
      SUPABASE_SECRET_KEY:
        data.SUPABASE_SECRET_KEY ?? SUPABASE_SERVICE_ROLE_KEY,
    };
  });

export type AppEnv = z.infer<typeof EnvSchema>;

export function parseEnv(rawEnv: Record<string, string | undefined> = process.env): AppEnv {
  const parsed = EnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }

  return parsed.data;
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

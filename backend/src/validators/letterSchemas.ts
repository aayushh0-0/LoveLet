import { z } from 'zod';

function isSafeMediaOrAssetUrl(value: string): boolean {
  if (value.startsWith('/')) {
    return !value.startsWith('//');
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const safeMediaOrAssetUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) => !value.toLowerCase().startsWith('data:'),
    'Inline base64 data URIs are not permitted; use a URL or asset path'
  )
  .refine(
    isSafeMediaOrAssetUrl,
    'URL must be an HTTP(S) URL or a relative asset path starting with /'
  );

export const letterIdParamSchema = z.object({
  id: z.string().uuid('Letter ID must be a valid UUID'),
});

export const publicTokenParamSchema = z.object({
  token: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{32,128}$/, 'Share link token format is invalid'),
});

export const publishLetterBodySchema = z
  .object({
    regenerateToken: z.boolean().optional(),
  })
  .optional()
  .default({});

export const envelopeConfigSchema = z.object({
  envelopeColor: z.string().trim().min(1).max(32),
  waxSealColor: z.string().trim().min(1).max(32),
  waxSealType: z.enum(['heart', 'flower', 'envelope']),
});

export const pageBackgroundConfigSchema = z.object({
  color: z.string().trim().min(1).max(32),
  texture: z.enum(['none', 'paper-dots', 'parchment']),
  botanicalTrim: z.boolean().optional(),
});

export const letterElementContentSchema = z.object({
  text: z.string().max(25000).optional(),
  url: safeMediaOrAssetUrlSchema.optional(),
  caption: z.string().max(500).optional(),
  stickerId: z.string().max(120).optional(),
});

export const letterElementStyleSchema = z.object({
  fontFamily: z.enum(['display', 'body', 'script']).optional(),
  fontSize: z.enum(['sm', 'md', 'lg', 'xl']).optional(),
  textAlign: z.enum(['left', 'center', 'right']).optional(),
  color: z.string().trim().max(32).optional(),
  italic: z.boolean().optional(),
  x: z.number().finite().min(-100).max(200).optional(),
  y: z.number().finite().min(-100).max(200).optional(),
  width: z.number().finite().min(1).max(200).optional(),
  height: z.number().finite().min(1).max(200).optional(),
  rotation: z.number().finite().min(-3600).max(3600).optional(),
  scale: z.number().finite().min(0.05).max(10).optional(),
  zIndex: z.number().int().min(0).max(1000).optional(),
  locked: z.boolean().optional(),
  flipX: z.boolean().optional(),
  flipY: z.boolean().optional(),
  layerPosition: z.enum(['behind-text', 'in-front-of-text']).optional(),
});

export const letterElementSchema = z.object({
  id: z.string().trim().min(1).max(120),
  pageId: z.string().trim().min(1).max(120),
  type: z.enum(['text', 'photo', 'sticker', 'audio']),
  content: letterElementContentSchema,
  styleConfig: letterElementStyleSchema,
  orderIndex: z.number().int().min(0).max(500),
});

export const letterPageSchema = z.object({
  id: z.string().trim().min(1).max(120),
  letterId: z.string().trim().min(1).max(120),
  orderIndex: z.number().int().min(0).max(100),
  layoutType: z.enum(['centered', 'scrapbook', 'split']),
  backgroundConfig: pageBackgroundConfigSchema,
  elements: z.array(letterElementSchema).max(100),
});

export const letterContentPayloadSchema = z.object({
  closingSignature: z.string().max(200).optional(),
  pages: z.array(letterPageSchema).max(50).optional(),
  activePageId: z.string().trim().min(1).max(120).optional(),
  selectedElementId: z.string().trim().min(1).max(120).nullable().optional(),
});

export const createLetterBodySchema = z.object({
  title: z.string().max(200).optional(),
  recipientName: z.string().max(200).optional(),
  templateType: z.enum(['birthday', 'apology']).optional(),
  envelopeConfig: envelopeConfigSchema.optional(),
  environmentalEffect: z.enum(['petals', 'maple', 'both', 'none']).optional(),
  musicUrl: safeMediaOrAssetUrlSchema.nullable().optional(),
  content: letterContentPayloadSchema.optional(),
  isAutoSave: z.boolean().optional(),
});

export const updateLetterBodySchema = z
  .object({
    title: z.string().max(200).optional(),
    recipientName: z.string().max(200).optional(),
    templateType: z.enum(['birthday', 'apology']).optional(),
    envelopeConfig: envelopeConfigSchema.optional(),
    environmentalEffect: z.enum(['petals', 'maple', 'both', 'none']).optional(),
    musicUrl: safeMediaOrAssetUrlSchema.nullable().optional(),
    content: letterContentPayloadSchema.optional(),
    expectedVersion: z.number().int().min(1).optional(),
    expectedUpdatedAt: z.string().trim().min(1).optional(),
    isAutoSave: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.recipientName !== undefined ||
      data.templateType !== undefined ||
      data.envelopeConfig !== undefined ||
      data.environmentalEffect !== undefined ||
      data.musicUrl !== undefined ||
      data.content !== undefined,
    {
      message: 'At least one updatable letter field must be provided',
    }
  );

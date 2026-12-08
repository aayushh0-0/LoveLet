import type {
  CloudLetter,
  CloudLetterSummary,
  CreateLetterInput,
  EnvelopeConfig,
  EnvironmentalEffect,
  LetterContentPayload,
  LetterElement,
  LetterPage,
  PublicLetterView,
  PublishLetterInput,
  PublishLetterResponse,
  TemplateId,
  UnpublishLetterResponse,
  UpdateLetterInput,
} from '@letters/shared';
import { createSupabaseAdminClient, createSupabaseAnonClient } from '../lib/supabase.js';
import type { AuthenticatedUser } from '../types/express.js';
import {
  generateShareToken,
  hashShareToken,
  sealShareToken,
  unsealShareToken,
} from '../utils/shareTokens.js';
import {
  ConflictError,
  NotFoundError,
  ServiceUnavailableError,
  UnauthorizedError,
} from '../utils/errors.js';

interface LetterRow {
  id: string;
  owner_id: string;
  title: string;
  recipient_name: string;
  template_id: string | null;
  template_type: string;
  status: string;
  is_public: boolean;
  envelope_config: EnvelopeConfig;
  environmental_effect: string;
  music_url: string | null;
  content: unknown;
  version: number;
  last_auto_saved_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

interface LetterSummaryRow {
  id: string;
  owner_id: string;
  title: string;
  recipient_name: string;
  template_type: string;
  status: string;
  is_public?: boolean;
  version: number;
  last_auto_saved_at: string | null;
  published_at: string | null;
  content?: unknown;
  created_at: string;
  updated_at: string;
}

const SEALED_TOKEN_FIELD = '_sealedShareToken';

interface RelationalPageRow {
  id: string;
  letter_id: string;
  order_index: number;
  layout_type: string;
  background_config: LetterPage['backgroundConfig'];
}

interface RelationalElementRow {
  id: string;
  page_id: string;
  type: LetterElement['type'];
  content: LetterElement['content'];
  style_config: LetterElement['styleConfig'];
  order_index: number;
}

export interface LetterService {
  listLetters(authUser: AuthenticatedUser): Promise<CloudLetterSummary[]>;
  getLetter(authUser: AuthenticatedUser, letterId: string): Promise<CloudLetter>;
  createLetter(authUser: AuthenticatedUser, input: CreateLetterInput): Promise<CloudLetter>;
  updateLetter(
    authUser: AuthenticatedUser,
    letterId: string,
    input: UpdateLetterInput
  ): Promise<CloudLetter>;
  deleteLetter(authUser: AuthenticatedUser, letterId: string): Promise<{ deletedId: string }>;
  publishLetter(
    authUser: AuthenticatedUser,
    letterId: string,
    input?: PublishLetterInput
  ): Promise<PublishLetterResponse>;
  unpublishLetter(
    authUser: AuthenticatedUser,
    letterId: string
  ): Promise<UnpublishLetterResponse>;
  getPublicLetterByToken(rawToken: string): Promise<PublicLetterView>;
}

const DEFAULT_ENVELOPE_BY_TEMPLATE: Record<TemplateId, EnvelopeConfig> = {
  birthday: {
    envelopeColor: '#FFF9E8',
    waxSealColor: '#FF3EA5',
    waxSealType: 'flower',
  },
  apology: {
    envelopeColor: '#F5E9D5',
    waxSealColor: '#2D5A27',
    waxSealType: 'heart',
  },
};

function normalizeTemplateType(value: unknown): TemplateId {
  return value === 'apology' ? 'apology' : 'birthday';
}

function normalizeEffect(value: unknown): EnvironmentalEffect {
  if (value === 'petals' || value === 'maple' || value === 'both' || value === 'none') {
    return value;
  }
  return 'both';
}

function normalizeContentPayload(
  rawContent: unknown,
  fallbackPages: LetterPage[] = []
): LetterContentPayload {
  const obj =
    rawContent && typeof rawContent === 'object' ? (rawContent as Record<string, unknown>) : {};
  const pages = Array.isArray(obj.pages) ? (obj.pages as LetterPage[]) : fallbackPages;
  return {
    closingSignature: typeof obj.closingSignature === 'string' ? obj.closingSignature : 'With love',
    pages,
    activePageId: typeof obj.activePageId === 'string' ? obj.activePageId : pages[0]?.id,
    selectedElementId:
      typeof obj.selectedElementId === 'string' || obj.selectedElementId === null
        ? (obj.selectedElementId as string | null)
        : pages[0]?.elements?.[0]?.id ?? null,
  };
}

function extractRawSealedToken(rawContent: unknown): string | null {
  if (!rawContent || typeof rawContent !== 'object') return null;
  const candidate = (rawContent as Record<string, unknown>)[SEALED_TOKEN_FIELD];
  return typeof candidate === 'string' ? candidate : null;
}

function extractOwnerShareToken(row: {
  status: string;
  is_public?: boolean;
  content?: unknown;
}): string | null {
  if (row.status !== 'published' || row.is_public === false) {
    return null;
  }
  const sealed = extractRawSealedToken(row.content);
  return unsealShareToken(sealed);
}

function mapSummaryRow(row: LetterSummaryRow): CloudLetterSummary {
  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    recipientName: row.recipient_name,
    templateType: normalizeTemplateType(row.template_type),
    status: row.status === 'published' ? 'published' : 'draft',
    version: row.version,
    lastAutoSavedAt: row.last_auto_saved_at,
    publishedAt: row.published_at ?? null,
    shareToken: extractOwnerShareToken(row),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapLetterRow(row: LetterRow, fallbackPages: LetterPage[] = []): CloudLetter {
  const templateType = normalizeTemplateType(row.template_type ?? row.template_id);
  return {
    ...mapSummaryRow(row),
    templateId:
      row.template_id === 'birthday' || row.template_id === 'apology'
        ? row.template_id
        : templateType,
    isPublic: Boolean(row.is_public),
    envelopeConfig: row.envelope_config ?? DEFAULT_ENVELOPE_BY_TEMPLATE[templateType],
    environmentalEffect: normalizeEffect(row.environmental_effect),
    musicUrl: row.music_url,
    content: normalizeContentPayload(row.content, fallbackPages),
    publishedAt: row.published_at,
    shareToken: extractOwnerShareToken(row),
  };
}

function requireUserClient(authUser: AuthenticatedUser) {
  const client = createSupabaseAnonClient(authUser.accessToken);
  if (!client) {
    throw new ServiceUnavailableError('Database service is not configured yet');
  }
  return client;
}

function mapSupabaseMutationError(error: { code?: string; message?: string; status?: number }): never {
  if (error.status === 401 || error.code === 'PGRST301') {
    throw new UnauthorizedError('Authentication session expired or invalid');
  }
  throw new ServiceUnavailableError(error.message || 'Unable to process letter request');
}

async function loadFallbackRelationalPages(
  client: ReturnType<typeof requireUserClient>,
  letterId: string
): Promise<LetterPage[]> {
  const { data: pageRows, error: pagesError } = await client
    .from('letter_pages')
    .select('id, letter_id, order_index, layout_type, background_config')
    .eq('letter_id', letterId)
    .order('order_index', { ascending: true });

  if (pagesError || !pageRows || pageRows.length === 0) {
    return [];
  }

  const typedPages = pageRows as RelationalPageRow[];
  const pageIds = typedPages.map((p) => p.id);

  const { data: elementRows } = await client
    .from('letter_elements')
    .select('id, page_id, type, content, style_config, order_index')
    .in('page_id', pageIds)
    .order('order_index', { ascending: true });

  const typedElements = (elementRows ?? []) as RelationalElementRow[];

  return typedPages.map((page) => ({
    id: page.id,
    letterId: page.letter_id,
    orderIndex: page.order_index,
    layoutType:
      page.layout_type === 'scrapbook' || page.layout_type === 'split'
        ? page.layout_type
        : 'centered',
    backgroundConfig: page.background_config,
    elements: typedElements
      .filter((el) => el.page_id === page.id)
      .map((el) => ({
        id: el.id,
        pageId: el.page_id,
        type: el.type,
        content: el.content,
        styleConfig: el.style_config,
        orderIndex: el.order_index,
      })),
  }));
}

export interface SupabaseLetterServiceDeps {
  createAnonClient?: typeof createSupabaseAnonClient;
  createAdminClient?: typeof createSupabaseAdminClient;
}

export function createSupabaseLetterService(
  deps: SupabaseLetterServiceDeps = {}
): LetterService {
  const getAnonClient = deps.createAnonClient ?? createSupabaseAnonClient;
  const getAdminClient = deps.createAdminClient ?? createSupabaseAdminClient;

  function requireScopedUserClient(authUser: AuthenticatedUser) {
    const client = getAnonClient(authUser.accessToken);
    if (!client) {
      throw new ServiceUnavailableError('Database service is not configured yet');
    }
    return client;
  }

  return {
    async listLetters(authUser) {
      const client = requireScopedUserClient(authUser);
    const { data, error } = await client
      .from('letters')
      .select(
        'id, owner_id, title, recipient_name, template_type, status, is_public, version, last_auto_saved_at, published_at, content, created_at, updated_at'
      )
      .eq('owner_id', authUser.id)
      .order('updated_at', { ascending: false });

    if (error) {
      mapSupabaseMutationError(error);
    }

    return ((data ?? []) as LetterSummaryRow[]).map(mapSummaryRow);
  },

    async getLetter(authUser, letterId) {
      const client = requireScopedUserClient(authUser);
    const { data, error } = await client
      .from('letters')
      .select('*')
      .eq('id', letterId)
      .eq('owner_id', authUser.id)
      .maybeSingle();

    if (error) {
      mapSupabaseMutationError(error);
    }
    if (!data) {
      throw new NotFoundError('Letter not found');
    }

    const row = data as LetterRow;
    const content = normalizeContentPayload(row.content);
    const fallbackPages =
      content.pages.length === 0 ? await loadFallbackRelationalPages(client, row.id) : [];

    return mapLetterRow(row, fallbackPages);
  },

    async createLetter(authUser, input) {
      const client = requireScopedUserClient(authUser);
    const templateType = normalizeTemplateType(input.templateType);
    const nowIso = new Date().toISOString();
    const content = normalizeContentPayload(input.content);

    const insertPayload = {
      owner_id: authUser.id,
      title: input.title ?? '',
      recipient_name: input.recipientName ?? '',
      template_id: templateType,
      template_type: templateType,
      status: 'draft',
      is_public: false,
      envelope_config: input.envelopeConfig ?? DEFAULT_ENVELOPE_BY_TEMPLATE[templateType],
      environmental_effect: input.environmentalEffect ?? (templateType === 'apology' ? 'petals' : 'both'),
      music_url: input.musicUrl ?? null,
      content,
      version: 1,
      last_auto_saved_at: input.isAutoSave ? nowIso : null,
    };

    const { data, error } = await client
      .from('letters')
      .insert(insertPayload)
      .select('*')
      .single();

    if (error || !data) {
      mapSupabaseMutationError(error ?? { message: 'Failed to create letter' });
    }

    return mapLetterRow(data as LetterRow);
  },

    async updateLetter(authUser, letterId, input) {
      const client = requireScopedUserClient(authUser);

    const { data: existingData, error: fetchError } = await client
      .from('letters')
      .select('*')
      .eq('id', letterId)
      .eq('owner_id', authUser.id)
      .maybeSingle();

    if (fetchError) {
      mapSupabaseMutationError(fetchError);
    }
    if (!existingData) {
      throw new NotFoundError('Letter not found');
    }

    const existing = existingData as LetterRow;

    const versionMismatch =
      input.expectedVersion !== undefined && existing.version !== input.expectedVersion;
    const timestampMismatch =
      input.expectedUpdatedAt !== undefined &&
      new Date(existing.updated_at).getTime() !== new Date(input.expectedUpdatedAt).getTime();

    if (versionMismatch || timestampMismatch) {
      throw new ConflictError(
        'This letter was modified elsewhere. Please review or reload the latest saved version.',
        {
          currentVersion: existing.version,
          currentUpdatedAt: existing.updated_at,
          latestLetter: mapLetterRow(existing),
        }
      );
    }

    const nextTemplateType =
      input.templateType !== undefined
        ? normalizeTemplateType(input.templateType)
        : normalizeTemplateType(existing.template_type);

    const existingContent = normalizeContentPayload(existing.content);
    const existingSealedToken =
      existing.status === 'published' && existing.is_public
        ? extractRawSealedToken(existing.content)
        : null;
    const mergedContent: Record<string, unknown> =
      input.content !== undefined
        ? {
            closingSignature: input.content.closingSignature ?? existingContent.closingSignature,
            pages: input.content.pages ?? existingContent.pages,
            activePageId: input.content.activePageId ?? existingContent.activePageId,
            selectedElementId:
              input.content.selectedElementId !== undefined
                ? input.content.selectedElementId
                : existingContent.selectedElementId,
          }
        : { ...existingContent };

    if (existingSealedToken) {
      mergedContent[SEALED_TOKEN_FIELD] = existingSealedToken;
    }

    const nowIso = new Date().toISOString();
    const updatePatch: Record<string, unknown> = {
      version: existing.version + 1,
    };

    if (input.title !== undefined) updatePatch.title = input.title;
    if (input.recipientName !== undefined) updatePatch.recipient_name = input.recipientName;
    if (input.templateType !== undefined) {
      updatePatch.template_type = nextTemplateType;
      updatePatch.template_id = nextTemplateType;
    }
    if (input.envelopeConfig !== undefined) updatePatch.envelope_config = input.envelopeConfig;
    if (input.environmentalEffect !== undefined) {
      updatePatch.environmental_effect = input.environmentalEffect;
    }
    if (input.musicUrl !== undefined) updatePatch.music_url = input.musicUrl;
    if (input.content !== undefined) updatePatch.content = mergedContent;
    if (input.isAutoSave) updatePatch.last_auto_saved_at = nowIso;

    const { data: updatedData, error: updateError } = await client
      .from('letters')
      .update(updatePatch)
      .eq('id', letterId)
      .eq('owner_id', authUser.id)
      .eq('version', existing.version)
      .select('*')
      .maybeSingle();

    if (updateError) {
      mapSupabaseMutationError(updateError);
    }

    if (!updatedData) {
      const { data: latestRow } = await client
        .from('letters')
        .select('*')
        .eq('id', letterId)
        .eq('owner_id', authUser.id)
        .maybeSingle();

      throw new ConflictError(
        'A newer save occurred while updating this letter. Please reload the latest version.',
        latestRow
          ? {
              currentVersion: (latestRow as LetterRow).version,
              currentUpdatedAt: (latestRow as LetterRow).updated_at,
              latestLetter: mapLetterRow(latestRow as LetterRow),
            }
          : undefined
      );
    }

    return mapLetterRow(updatedData as LetterRow);
  },

    async deleteLetter(authUser, letterId) {
      const client = requireScopedUserClient(authUser);
    const { data, error } = await client
      .from('letters')
      .delete()
      .eq('id', letterId)
      .eq('owner_id', authUser.id)
      .select('id')
      .maybeSingle();

    if (error) {
      mapSupabaseMutationError(error);
    }
    if (!data) {
      throw new NotFoundError('Letter not found');
    }

    return { deletedId: (data as { id: string }).id };
  },

    async publishLetter(authUser, letterId, input = {}) {
      const client = requireScopedUserClient(authUser);

    const { data: existingData, error: fetchError } = await client
      .from('letters')
      .select('*')
      .eq('id', letterId)
      .eq('owner_id', authUser.id)
      .maybeSingle();

    if (fetchError) {
      mapSupabaseMutationError(fetchError);
    }
    if (!existingData) {
      throw new NotFoundError('Letter not found');
    }

    const existing = existingData as LetterRow;

    // Return existing active link cleanly if already published and rotation was not requested
    if (existing.status === 'published' && existing.is_public && !input.regenerateToken) {
      const recoverableToken = extractOwnerShareToken(existing);
      if (recoverableToken) {
        const { data: activeLinks } = await client
          .from('public_links')
          .select('id')
          .eq('letter_id', letterId)
          .eq('is_active', true)
          .is('revoked_at', null)
          .limit(1);

        if (activeLinks && activeLinks.length > 0) {
          return {
            letter: mapLetterRow(existing),
            shareToken: recoverableToken,
          };
        }
      }
    }

    const nowIso = new Date().toISOString();

    // Revoke any prior active links before issuing the fresh token
    const { error: revokeError } = await client
      .from('public_links')
      .update({
        is_active: false,
        revoked_at: nowIso,
      })
      .eq('letter_id', letterId)
      .eq('is_active', true);

    if (revokeError) {
      mapSupabaseMutationError(revokeError);
    }

    const shareToken = generateShareToken();
    const tokenHash = hashShareToken(shareToken);

    const { error: insertLinkError } = await client.from('public_links').insert({
      letter_id: letterId,
      token_hash: tokenHash,
      is_active: true,
      revoked_at: null,
    });

    if (insertLinkError) {
      mapSupabaseMutationError(insertLinkError);
    }

    const normalizedContent = normalizeContentPayload(existing.content);
    const sealedToken = sealShareToken(shareToken);
    const contentToStore: Record<string, unknown> = { ...normalizedContent };
    if (sealedToken) {
      contentToStore[SEALED_TOKEN_FIELD] = sealedToken;
    }

    const { data: updatedData, error: updateError } = await client
      .from('letters')
      .update({
        status: 'published',
        is_public: true,
        published_at: nowIso,
        content: contentToStore,
        version: existing.version + 1,
      })
      .eq('id', letterId)
      .eq('owner_id', authUser.id)
      .select('*')
      .maybeSingle();

    if (updateError) {
      mapSupabaseMutationError(updateError);
    }
    if (!updatedData) {
      throw new NotFoundError('Letter not found');
    }

    const mapped = mapLetterRow(updatedData as LetterRow);
    return {
      letter: {
        ...mapped,
        shareToken,
      },
      shareToken,
    };
  },

    async unpublishLetter(authUser, letterId) {
      const client = requireScopedUserClient(authUser);

    const { data: existingData, error: fetchError } = await client
      .from('letters')
      .select('*')
      .eq('id', letterId)
      .eq('owner_id', authUser.id)
      .maybeSingle();

    if (fetchError) {
      mapSupabaseMutationError(fetchError);
    }
    if (!existingData) {
      throw new NotFoundError('Letter not found');
    }

    const existing = existingData as LetterRow;
    const nowIso = new Date().toISOString();

    const { data: revokedRows, error: revokeError } = await client
      .from('public_links')
      .update({
        is_active: false,
        revoked_at: nowIso,
      })
      .eq('letter_id', letterId)
      .eq('is_active', true)
      .select('id');

    if (revokeError) {
      mapSupabaseMutationError(revokeError);
    }

    // Preserve published_at so My Letters distinguishes Unpublished from never-published Drafts
    const cleanedContent = normalizeContentPayload(existing.content);

    const { data: updatedData, error: updateError } = await client
      .from('letters')
      .update({
        status: 'draft',
        is_public: false,
        content: cleanedContent,
        version: existing.version + 1,
      })
      .eq('id', letterId)
      .eq('owner_id', authUser.id)
      .select('*')
      .maybeSingle();

    if (updateError) {
      mapSupabaseMutationError(updateError);
    }
    if (!updatedData) {
      throw new NotFoundError('Letter not found');
    }

    return {
      letter: mapLetterRow(updatedData as LetterRow),
      revokedLinksCount: revokedRows ? revokedRows.length : 0,
    };
  },

    async getPublicLetterByToken(rawToken) {
      const adminClient = getAdminClient();
      if (!adminClient) {
        throw new ServiceUnavailableError('Public keepsake viewing is not configured yet');
      }

      const tokenHash = hashShareToken(rawToken);
      const { data: linkData, error: linkError } = await adminClient
        .from('public_links')
        .select('id, letter_id, is_active, revoked_at')
        .eq('token_hash', tokenHash)
        .eq('is_active', true)
        .is('revoked_at', null)
        .maybeSingle();

      if (linkError) {
        throw new ServiceUnavailableError('Unable to verify share link');
      }
      if (!linkData) {
        throw new NotFoundError('This keepsake link is unavailable, unpublished, or has been revoked');
      }

      const linkRow = linkData as {
        id: string;
        letter_id: string;
        is_active: boolean;
        revoked_at: string | null;
      };
      if (linkRow.is_active !== true || linkRow.revoked_at !== null) {
        throw new NotFoundError('This keepsake link is unavailable, unpublished, or has been revoked');
      }

      const { data: letterData, error: letterError } = await adminClient
        .from('letters')
        .select(
          'id, title, recipient_name, template_id, template_type, status, is_public, envelope_config, environmental_effect, music_url, content, published_at'
        )
        .eq('id', linkRow.letter_id)
        .eq('status', 'published')
        .eq('is_public', true)
        .not('published_at', 'is', null)
        .maybeSingle();

      if (letterError) {
        throw new ServiceUnavailableError('Unable to load shared keepsake');
      }
      if (!letterData) {
        throw new NotFoundError('This keepsake link is unavailable, unpublished, or has been revoked');
      }

      const row = letterData as LetterRow;
      if (row.status !== 'published' || !row.is_public || !row.published_at) {
        throw new NotFoundError('This keepsake link is unavailable, unpublished, or has been revoked');
      }

      const content = normalizeContentPayload(row.content);
      const fallbackPages =
        content.pages.length === 0 ? await loadFallbackRelationalPages(adminClient, row.id) : [];
      const pages = content.pages.length > 0 ? content.pages : fallbackPages;
      const templateType = normalizeTemplateType(row.template_type ?? row.template_id);

      return {
        title: row.title,
        recipientName: row.recipient_name,
        templateType,
        envelopeConfig: row.envelope_config ?? DEFAULT_ENVELOPE_BY_TEMPLATE[templateType],
        environmentalEffect: normalizeEffect(row.environmental_effect),
        musicUrl: row.music_url,
        closingSignature: content.closingSignature,
        pages,
        publishedAt: row.published_at,
      };
    },
  };
}

export const supabaseLetterService: LetterService = createSupabaseLetterService();

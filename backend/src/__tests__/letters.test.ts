import crypto from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import type {
  CloudLetter,
  CloudLetterSummary,
  CreateLetterInput,
  PublicLetterView,
  PublishLetterInput,
  PublishLetterResponse,
  UnpublishLetterResponse,
  UpdateLetterInput,
} from '@letters/shared';
import { createApp } from '../app.js';
import { parseEnv } from '../config/env.js';
import {
  createSupabaseLetterService,
  type LetterService,
} from '../services/letterService.js';
import type { AuthenticatedUser } from '../types/express.js';
import { ConflictError, NotFoundError, UnauthorizedError } from '../utils/errors.js';
import {
  generateShareToken,
  hashShareToken,
  sealShareToken,
  unsealShareToken,
} from '../utils/shareTokens.js';

function createInMemoryLetterService(): LetterService {
  const store = new Map<string, CloudLetter>();
  const links = new Map<
    string,
    { letterId: string; tokenHash: string; isActive: boolean; revokedAt: string | null }
  >();

  return {
    async listLetters(authUser): Promise<CloudLetterSummary[]> {
      return Array.from(store.values())
        .filter((letter) => letter.ownerId === authUser.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((letter) => ({
          id: letter.id,
          ownerId: letter.ownerId,
          title: letter.title,
          recipientName: letter.recipientName,
          templateType: letter.templateType,
          status: letter.status,
          version: letter.version,
          lastAutoSavedAt: letter.lastAutoSavedAt,
          publishedAt: letter.publishedAt,
          shareToken: letter.status === 'published' ? letter.shareToken ?? null : null,
          createdAt: letter.createdAt,
          updatedAt: letter.updatedAt,
        }));
    },

    async getLetter(authUser, letterId): Promise<CloudLetter> {
      const letter = store.get(letterId);
      if (!letter || letter.ownerId !== authUser.id) {
        throw new NotFoundError('Letter not found');
      }
      return structuredClone(letter);
    },

    async createLetter(authUser, input: CreateLetterInput): Promise<CloudLetter> {
      const now = new Date().toISOString();
      const templateType = input.templateType === 'apology' ? 'apology' : 'birthday';
      const created: CloudLetter = {
        id: crypto.randomUUID(),
        ownerId: authUser.id,
        title: input.title ?? '',
        recipientName: input.recipientName ?? '',
        templateId: templateType,
        templateType,
        status: 'draft',
        isPublic: false,
        envelopeConfig: input.envelopeConfig ?? {
          envelopeColor: '#FFF9E8',
          waxSealColor: '#FF3EA5',
          waxSealType: 'flower',
        },
        environmentalEffect: input.environmentalEffect ?? 'both',
        musicUrl: input.musicUrl ?? null,
        content: {
          closingSignature: input.content?.closingSignature ?? 'With love',
          pages: input.content?.pages ?? [],
          activePageId: input.content?.activePageId,
          selectedElementId: input.content?.selectedElementId ?? null,
        },
        version: 1,
        lastAutoSavedAt: input.isAutoSave ? now : null,
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      store.set(created.id, created);
      return structuredClone(created);
    },

    async updateLetter(authUser, letterId, input: UpdateLetterInput): Promise<CloudLetter> {
      const existing = store.get(letterId);
      if (!existing || existing.ownerId !== authUser.id) {
        throw new NotFoundError('Letter not found');
      }

      if (
        (input.expectedVersion !== undefined && existing.version !== input.expectedVersion) ||
        (input.expectedUpdatedAt !== undefined && existing.updatedAt !== input.expectedUpdatedAt)
      ) {
        throw new ConflictError('Conflict detected', {
          currentVersion: existing.version,
          currentUpdatedAt: existing.updatedAt,
          latestLetter: structuredClone(existing),
        });
      }

      const now = new Date(Date.now() + existing.version * 10).toISOString();
      const nextTemplateType = input.templateType ?? existing.templateType;
      const updated: CloudLetter = {
        ...existing,
        title: input.title ?? existing.title,
        recipientName: input.recipientName ?? existing.recipientName,
        templateType: nextTemplateType,
        templateId: nextTemplateType,
        envelopeConfig: input.envelopeConfig ?? existing.envelopeConfig,
        environmentalEffect: input.environmentalEffect ?? existing.environmentalEffect,
        musicUrl: input.musicUrl !== undefined ? input.musicUrl : existing.musicUrl,
        content: input.content
          ? {
              closingSignature:
                input.content.closingSignature ?? existing.content.closingSignature,
              pages: input.content.pages ?? existing.content.pages,
              activePageId: input.content.activePageId ?? existing.content.activePageId,
              selectedElementId:
                input.content.selectedElementId !== undefined
                  ? input.content.selectedElementId
                  : existing.content.selectedElementId,
            }
          : existing.content,
        version: existing.version + 1,
        lastAutoSavedAt: input.isAutoSave ? now : existing.lastAutoSavedAt,
        updatedAt: now,
      };

      store.set(letterId, updated);
      return structuredClone(updated);
    },

    async deleteLetter(authUser, letterId): Promise<{ deletedId: string }> {
      const existing = store.get(letterId);
      if (!existing || existing.ownerId !== authUser.id) {
        throw new NotFoundError('Letter not found');
      }
      store.delete(letterId);
      return { deletedId: letterId };
    },

    async publishLetter(
      authUser,
      letterId,
      input: PublishLetterInput = {}
    ): Promise<PublishLetterResponse> {
      const existing = store.get(letterId);
      if (!existing || existing.ownerId !== authUser.id) {
        throw new NotFoundError('Letter not found');
      }

      if (existing.status === 'published' && existing.shareToken && !input.regenerateToken) {
        return { letter: structuredClone(existing), shareToken: existing.shareToken };
      }

      const now = new Date().toISOString();
      for (const link of links.values()) {
        if (link.letterId === letterId && link.isActive) {
          link.isActive = false;
          link.revokedAt = now;
        }
      }

      const shareToken = generateShareToken();
      const tokenHash = hashShareToken(shareToken);
      links.set(tokenHash, {
        letterId,
        tokenHash,
        isActive: true,
        revokedAt: null,
      });

      const updated: CloudLetter = {
        ...existing,
        status: 'published',
        isPublic: true,
        publishedAt: now,
        shareToken,
        version: existing.version + 1,
        updatedAt: now,
      };
      store.set(letterId, updated);
      return { letter: structuredClone(updated), shareToken };
    },

    async unpublishLetter(authUser, letterId): Promise<UnpublishLetterResponse> {
      const existing = store.get(letterId);
      if (!existing || existing.ownerId !== authUser.id) {
        throw new NotFoundError('Letter not found');
      }

      const now = new Date().toISOString();
      let revokedLinksCount = 0;
      for (const link of links.values()) {
        if (link.letterId === letterId && link.isActive) {
          link.isActive = false;
          link.revokedAt = now;
          revokedLinksCount += 1;
        }
      }

      const updated: CloudLetter = {
        ...existing,
        status: 'draft',
        isPublic: false,
        shareToken: null,
        version: existing.version + 1,
        updatedAt: now,
      };
      store.set(letterId, updated);
      return { letter: structuredClone(updated), revokedLinksCount };
    },

    async getPublicLetterByToken(rawToken): Promise<PublicLetterView> {
      const tokenHash = hashShareToken(rawToken);
      const link = links.get(tokenHash);
      if (!link || !link.isActive || link.revokedAt !== null) {
        throw new NotFoundError('This keepsake link is unavailable, unpublished, or has been revoked');
      }

      const letter = store.get(link.letterId);
      if (!letter || letter.status !== 'published' || !letter.isPublic || !letter.publishedAt) {
        throw new NotFoundError('This keepsake link is unavailable, unpublished, or has been revoked');
      }

      return {
        title: letter.title,
        recipientName: letter.recipientName,
        templateType: letter.templateType,
        envelopeConfig: structuredClone(letter.envelopeConfig),
        environmentalEffect: letter.environmentalEffect,
        musicUrl: letter.musicUrl,
        closingSignature: letter.content.closingSignature,
        pages: structuredClone(letter.content.pages),
        publishedAt: letter.publishedAt,
      };
    },
  };
}

describe('Phase 2 Cloud Letters API (/api/letters)', () => {
  const testEnv = parseEnv({ NODE_ENV: 'test', FRONTEND_URL: 'http://localhost:5173' });

  const userA: AuthenticatedUser = {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'alice@example.com',
    fullName: 'Alice',
    avatarUrl: null,
    accessToken: 'token-a',
  };

  const userB: AuthenticatedUser = {
    id: '22222222-2222-4222-8222-222222222222',
    email: 'bob@example.com',
    fullName: 'Bob',
    avatarUrl: null,
    accessToken: 'token-b',
  };

  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    const letterService = createInMemoryLetterService();
    const verifyToken = async (token: string): Promise<AuthenticatedUser> => {
      if (token === 'token-a') return userA;
      if (token === 'token-b') return userB;
      throw new UnauthorizedError('Invalid or expired authentication token');
    };

    app = createApp({
      env: testEnv,
      apiDeps: {
        letters: { verifyToken, letterService },
      },
    });
  });

  it('rejects anonymous requests across all /api/letters endpoints with 401', async () => {
    const id = '33333333-3333-4333-8333-333333333333';
    expect((await request(app).get('/api/letters')).status).toBe(401);
    expect((await request(app).post('/api/letters').send({ title: 'Test' })).status).toBe(401);
    expect((await request(app).get(`/api/letters/${id}`)).status).toBe(401);
    expect((await request(app).patch(`/api/letters/${id}`).send({ title: 'Edit' })).status).toBe(401);
    expect((await request(app).delete(`/api/letters/${id}`)).status).toBe(401);
  });

  it('creates, lists, retrieves, updates, and deletes a letter while ignoring client-supplied ownerId', async () => {
    const createRes = await request(app)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({
        ownerId: userB.id,
        owner_id: userB.id,
        status: 'published',
        isPublic: true,
        title: 'Spring Memories',
        recipientName: 'Clara',
        templateType: 'apology',
        isAutoSave: true,
        content: {
          closingSignature: 'Warmly, Alice',
          pages: [
            {
              id: 'page-1',
              letterId: 'local-draft',
              orderIndex: 0,
              layoutType: 'centered',
              backgroundConfig: { color: '#F5E9D5', texture: 'parchment', botanicalTrim: true },
              elements: [
                {
                  id: 'el-1',
                  pageId: 'page-1',
                  type: 'text',
                  content: { text: 'Thinking of you today.' },
                  styleConfig: { fontFamily: 'display', fontSize: 'md', italic: true },
                  orderIndex: 0,
                },
              ],
            },
          ],
        },
      });

    expect(createRes.status).toBe(201);
    const created = createRes.body.data.letter as CloudLetter;
    expect(created.ownerId).toBe(userA.id);
    expect(created.status).toBe('draft');
    expect(created.isPublic).toBe(false);
    expect(created.version).toBe(1);
    expect(created.templateType).toBe('apology');
    expect(created.lastAutoSavedAt).toBeTruthy();

    const listRes = await request(app)
      .get('/api/letters')
      .set('Authorization', 'Bearer token-a');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.letters).toHaveLength(1);
    expect(listRes.body.data.letters[0].id).toBe(created.id);

    const getRes = await request(app)
      .get(`/api/letters/${created.id}`)
      .set('Authorization', 'Bearer token-a');
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.letter.content.pages[0].elements[0].content.text).toBe(
      'Thinking of you today.'
    );

    const patchRes = await request(app)
      .patch(`/api/letters/${created.id}`)
      .set('Authorization', 'Bearer token-a')
      .send({
        title: 'Spring Memories (Edited)',
        expectedVersion: 1,
        isAutoSave: true,
      });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.letter.title).toBe('Spring Memories (Edited)');
    expect(patchRes.body.data.letter.version).toBe(2);

    const delRes = await request(app)
      .delete(`/api/letters/${created.id}`)
      .set('Authorization', 'Bearer token-a');
    expect(delRes.status).toBe(200);
    expect(delRes.body.data.deletedId).toBe(created.id);

    const afterDeleteRes = await request(app)
      .get(`/api/letters/${created.id}`)
      .set('Authorization', 'Bearer token-a');
    expect(afterDeleteRes.status).toBe(404);
  });

  it('enforces strict ownership isolation between User A and User B', async () => {
    const createRes = await request(app)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({ title: 'Private Draft' });
    const letterId = createRes.body.data.letter.id as string;

    const bobList = await request(app)
      .get('/api/letters')
      .set('Authorization', 'Bearer token-b');
    expect(bobList.status).toBe(200);
    expect(bobList.body.data.letters).toHaveLength(0);

    const bobRead = await request(app)
      .get(`/api/letters/${letterId}`)
      .set('Authorization', 'Bearer token-b');
    expect(bobRead.status).toBe(404);

    const bobPatch = await request(app)
      .patch(`/api/letters/${letterId}`)
      .set('Authorization', 'Bearer token-b')
      .send({ title: 'Hijacked' });
    expect(bobPatch.status).toBe(404);

    const bobDelete = await request(app)
      .delete(`/api/letters/${letterId}`)
      .set('Authorization', 'Bearer token-b');
    expect(bobDelete.status).toBe(404);
  });

  it('returns 409 CONFLICT when expectedVersion or expectedUpdatedAt is stale', async () => {
    const createRes = await request(app)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({ title: 'V1' });
    const created = createRes.body.data.letter as CloudLetter;

    const firstPatch = await request(app)
      .patch(`/api/letters/${created.id}`)
      .set('Authorization', 'Bearer token-a')
      .send({ title: 'V2', expectedVersion: 1 });
    expect(firstPatch.status).toBe(200);

    const staleVersionPatch = await request(app)
      .patch(`/api/letters/${created.id}`)
      .set('Authorization', 'Bearer token-a')
      .send({ title: 'Stale overwrite', expectedVersion: 1 });
    expect(staleVersionPatch.status).toBe(409);
    expect(staleVersionPatch.body.error.code).toBe('CONFLICT');
    expect(staleVersionPatch.body.error.details.currentVersion).toBe(2);
    expect(staleVersionPatch.body.error.details.latestLetter.title).toBe('V2');

    const staleTimestampPatch = await request(app)
      .patch(`/api/letters/${created.id}`)
      .set('Authorization', 'Bearer token-a')
      .send({ title: 'Stale ts', expectedUpdatedAt: created.updatedAt });
    expect(staleTimestampPatch.status).toBe(409);
  });

  it('validates params and request bodies with Zod and rejects invalid inputs with 400', async () => {
    const badIdRes = await request(app)
      .get('/api/letters/not-a-uuid')
      .set('Authorization', 'Bearer token-a');
    expect(badIdRes.status).toBe(400);

    const badTemplateRes = await request(app)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({ templateType: 'invalid-template' });
    expect(badTemplateRes.status).toBe(400);

    const dataUriMusicRes = await request(app)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({ musicUrl: 'data:audio/mp3;base64,AAAA' });
    expect(dataUriMusicRes.status).toBe(400);

    const emptyPatchRes = await request(app)
      .patch('/api/letters/33333333-3333-4333-8333-333333333333')
      .set('Authorization', 'Bearer token-a')
      .send({});
    expect(emptyPatchRes.status).toBe(400);
  });

  it('publishes, serves public keepsakes without auth, enforces ownership, and revokes links immediately', async () => {
    const createRes = await request(app)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({
        title: 'Winter Solstice Note',
        recipientName: 'Sora',
        templateType: 'apology',
        content: {
          closingSignature: 'Warmly, Alice',
          pages: [
            {
              id: 'page-1',
              letterId: 'draft-id',
              orderIndex: 0,
              layoutType: 'centered',
              backgroundConfig: { color: '#F5E9D5', texture: 'parchment', botanicalTrim: true },
              elements: [
                {
                  id: 'el-1',
                  pageId: 'page-1',
                  type: 'text',
                  content: { text: 'Thank you for every patient conversation.' },
                  styleConfig: { fontFamily: 'display', fontSize: 'lg', italic: true },
                  orderIndex: 0,
                },
              ],
            },
          ],
        },
      });
    expect(createRes.status).toBe(201);
    const created = createRes.body.data.letter as CloudLetter;
    expect(created.status).toBe('draft');
    expect(created.isPublic).toBe(false);

    // Anonymous publish/unpublish rejected with 401
    expect((await request(app).post(`/api/letters/${created.id}/publish`)).status).toBe(401);
    expect((await request(app).post(`/api/letters/${created.id}/unpublish`)).status).toBe(401);

    // Non-owner Bob cannot publish Alice's letter
    const bobPublish = await request(app)
      .post(`/api/letters/${created.id}/publish`)
      .set('Authorization', 'Bearer token-b');
    expect(bobPublish.status).toBe(404);

    // Alice publishes the letter -> gets cryptographic CSPRNG URL-safe token
    const alicePublish = await request(app)
      .post(`/api/letters/${created.id}/publish`)
      .set('Authorization', 'Bearer token-a')
      .send({});
    expect(alicePublish.status).toBe(200);
    const { letter: publishedLetter, shareToken } = alicePublish.body.data as PublishLetterResponse;
    expect(publishedLetter.status).toBe('published');
    expect(publishedLetter.isPublic).toBe(true);
    expect(publishedLetter.publishedAt).toBeTruthy();
    expect(shareToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(shareToken).not.toBe(created.id);

    // Logged-out recipient opens /api/public/letters/:token
    const publicRes = await request(app).get(`/api/public/letters/${shareToken}`);
    expect(publicRes.status).toBe(200);
    const publicView = publicRes.body.data.letter as Record<string, unknown>;
    expect(publicView.title).toBe('Winter Solstice Note');
    expect(publicView.recipientName).toBe('Sora');
    expect(publicView.closingSignature).toBe('Warmly, Alice');
    // Internal identifiers and auth fields must never leak
    expect(publicView.id).toBeUndefined();
    expect(publicView.ownerId).toBeUndefined();
    expect(publicView.tokenHash).toBeUndefined();
    expect(publicView.version).toBeUndefined();

    // Private draft token or random nonexistent token fails with 404
    const randomToken = generateShareToken();
    expect((await request(app).get(`/api/public/letters/${randomToken}`)).status).toBe(404);
    expect((await request(app).get('/api/public/letters/invalid!token')).status).toBe(400);

    // Bob cannot revoke Alice's link
    const bobRevoke = await request(app)
      .post(`/api/letters/${created.id}/unpublish`)
      .set('Authorization', 'Bearer token-b');
    expect(bobRevoke.status).toBe(404);

    // Alice unpublishes & revokes access
    const aliceRevoke = await request(app)
      .post(`/api/letters/${created.id}/unpublish`)
      .set('Authorization', 'Bearer token-a');
    expect(aliceRevoke.status).toBe(200);
    const revokedPayload = aliceRevoke.body.data as UnpublishLetterResponse;
    expect(revokedPayload.revokedLinksCount).toBe(1);
    expect(revokedPayload.letter.status).toBe('draft');
    expect(revokedPayload.letter.isPublic).toBe(false);
    expect(revokedPayload.letter.publishedAt).toBeTruthy();

    // Revoked token stops working immediately
    const postRevokePublic = await request(app).get(`/api/public/letters/${shareToken}`);
    expect(postRevokePublic.status).toBe(404);

    // Republishing issues a brand-new token while keeping the old token revoked
    const republishRes = await request(app)
      .post(`/api/letters/${created.id}/publish`)
      .set('Authorization', 'Bearer token-a')
      .send({});
    expect(republishRes.status).toBe(200);
    const nextToken = republishRes.body.data.shareToken as string;
    expect(nextToken).not.toBe(shareToken);
    expect((await request(app).get(`/api/public/letters/${shareToken}`)).status).toBe(404);
    expect((await request(app).get(`/api/public/letters/${nextToken}`)).status).toBe(200);
  });

  it('seals, unseals, and hashes bearer share tokens securely with AES-256-GCM & SHA-256', () => {
    const token = generateShareToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(hashShareToken(token)).toMatch(/^[0-9a-f]{64}$/);

    const testSecret = 'sb_secret_test_key_material_for_aes_256_gcm';
    const sealed = sealShareToken(token, testSecret);
    expect(sealed).toBeTruthy();
    expect(sealed).not.toContain(token);
    expect(unsealShareToken(sealed, testSecret)).toBe(token);
    expect(unsealShareToken(sealed, 'sb_secret_wrong_key')).toBeNull();
    expect(unsealShareToken(`${sealed}tampered`, testSecret)).toBeNull();
  });

  it('uses server service_role admin client for public_links verification and rejects revoked/draft/42501 safely', async () => {
    const validToken = generateShareToken();
    const expectedHash = hashShareToken(validToken);

    let anonCalled = false;
    let adminCalled = 0;

    type QueryResult = { data: unknown; error: { code?: string; message?: string } | null };
    const createMockAdmin = (
      publicLinksHandler: (filters: Record<string, unknown>) => QueryResult,
      lettersHandler: (filters: Record<string, unknown>) => QueryResult
    ) => {
      adminCalled += 1;
      return {
        from(table: string) {
          const filters: Record<string, unknown> = {};
          const builder = {
            select: () => builder,
            eq: (col: string, val: unknown) => {
              filters[col] = val;
              return builder;
            },
            is: (col: string, val: unknown) => {
              filters[col] = val;
              return builder;
            },
            not: (col: string, _op: string, val: unknown) => {
              filters[`not_${col}`] = val;
              return builder;
            },
            maybeSingle: async () => {
              if (table === 'public_links') return publicLinksHandler(filters);
              if (table === 'letters') return lettersHandler(filters);
              return { data: null, error: null };
            },
          };
          return builder;
        },
      };
    };

    // 1. Successful active public_links + published letter lookup
    const serviceSuccess = createSupabaseLetterService({
      createAnonClient: () => {
        anonCalled = true;
        return null;
      },
      createAdminClient: () =>
        createMockAdmin(
          (filters) => {
            expect(filters.token_hash).toBe(expectedHash);
            expect(filters.is_active).toBe(true);
            expect(filters.revoked_at).toBeNull();
            return {
              data: {
                id: 'link-uuid',
                letter_id: 'letter-uuid',
                is_active: true,
                revoked_at: null,
              },
              error: null,
            };
          },
          (filters) => {
            expect(filters.id).toBe('letter-uuid');
            expect(filters.status).toBe('published');
            expect(filters.is_public).toBe(true);
            return {
              data: {
                id: 'letter-uuid',
                title: 'Verified Public Letter',
                recipient_name: 'Elena',
                template_id: 'birthday',
                template_type: 'birthday',
                status: 'published',
                is_public: true,
                envelope_config: {
                  envelopeColor: '#FFF9E8',
                  waxSealColor: '#FF3EA5',
                  waxSealType: 'flower',
                },
                environmental_effect: 'both',
                music_url: null,
                content: {
                  closingSignature: 'Warmly',
                  _sealedShareToken: 'should-never-leak',
                  pages: [
                    {
                      id: 'p1',
                      letterId: 'letter-uuid',
                      orderIndex: 0,
                      layoutType: 'centered',
                      backgroundConfig: { color: '#FFF4E2', texture: 'paper-dots' },
                      elements: [
                        {
                          id: 'e1',
                          pageId: 'p1',
                          type: 'text',
                          content: { text: 'Recipient safe body' },
                          styleConfig: {},
                          orderIndex: 0,
                        },
                      ],
                    },
                  ],
                },
                published_at: '2026-12-08T12:00:00.000Z',
              },
              error: null,
            };
          }
        ) as never,
    });

    const publicView = await serviceSuccess.getPublicLetterByToken(validToken);
    expect(anonCalled).toBe(false);
    expect(adminCalled).toBe(1);
    expect(publicView.title).toBe('Verified Public Letter');
    expect(publicView.recipientName).toBe('Elena');
    expect((publicView as unknown as Record<string, unknown>).id).toBeUndefined();
    expect((publicView as unknown as Record<string, unknown>)._sealedShareToken).toBeUndefined();

    // 2. Revoked / inactive link returns 404 NotFoundError
    const serviceRevoked = createSupabaseLetterService({
      createAdminClient: () =>
        createMockAdmin(
          () => ({ data: null, error: null }),
          () => ({ data: null, error: null })
        ) as never,
    });
    await expect(serviceRevoked.getPublicLetterByToken(validToken)).rejects.toThrow(NotFoundError);

    // 3. Database 42501 permission denied maps cleanly to 503 without leaking internal DB hints
    const serviceDenied = createSupabaseLetterService({
      createAdminClient: () =>
        createMockAdmin(
          () => ({
            data: null,
            error: { code: '42501', message: 'permission denied for table public_links' },
          }),
          () => ({ data: null, error: null })
        ) as never,
    });
    await expect(serviceDenied.getPublicLetterByToken(validToken)).rejects.toThrow(
      'Unable to verify share link'
    );
  });

  it('isolates public recipient rate limiting from general /api limit and sends Retry-After on 429', async () => {
    const isolatedService = createInMemoryLetterService();
    const verifyToken = async (token: string): Promise<AuthenticatedUser> => {
      if (token === 'token-a') return userA;
      throw new UnauthorizedError('Invalid');
    };

    const rateLimitedApp = createApp({
      env: testEnv,
      apiDeps: {
        letters: { verifyToken, letterService: isolatedService },
      },
      rateLimitMax: {
        api: 2,
        publicLetters: 2,
      },
    });

    const createRes = await request(rateLimitedApp)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({ title: 'Rate Limit Keepsake', recipientName: 'Maya' });
    expect(createRes.status).toBe(201);
    const createdId = createRes.body.data.letter.id as string;

    const pubRes = await request(rateLimitedApp)
      .post(`/api/letters/${createdId}/publish`)
      .set('Authorization', 'Bearer token-a')
      .send({});
    expect(pubRes.status).toBe(200);
    const shareToken = pubRes.body.data.shareToken as string;

    // Authenticated /api limit is now exhausted (2 requests done -> 3rd returns 429)
    const auth429 = await request(rateLimitedApp)
      .get('/api/letters')
      .set('Authorization', 'Bearer token-a');
    expect(auth429.status).toBe(429);
    expect(auth429.headers['retry-after']).toBeDefined();

    // Public recipient endpoint uses its own bucket and STILL succeeds (not starved by editor bucket)
    const publicOk1 = await request(rateLimitedApp).get(`/api/public/letters/${shareToken}`);
    const publicOk2 = await request(rateLimitedApp)
      .get(`/api/public/letters/${shareToken}`)
      .set('Origin', 'http://localhost:5173');
    expect(publicOk1.status).toBe(200);
    expect(publicOk2.status).toBe(200);
    expect(publicOk2.headers['access-control-expose-headers']).toContain('Retry-After');

    // 3rd public request hits the public limiter cleanly with 429 + Retry-After header
    const public429 = await request(rateLimitedApp).get(`/api/public/letters/${shareToken}`);
    expect(public429.status).toBe(429);
    expect(public429.headers['retry-after']).toBeDefined();
    expect(public429.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });

  it('rejects unsafe URI schemes like javascript: or protocol-relative // in media URLs', async () => {
    const unsafeMusic = await request(app)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({
        title: 'XSS Check',
        musicUrl: 'javascript:alert(1)',
      });
    expect(unsafeMusic.status).toBe(400);
    expect(unsafeMusic.body.error.code).toBe('BAD_REQUEST');

    const protoRelative = await request(app)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({
        title: 'Proto Relative Check',
        musicUrl: '//evil.example.com/track.mp3',
      });
    expect(protoRelative.status).toBe(400);
    expect(protoRelative.body.error.code).toBe('BAD_REQUEST');
  });

  it('preserves decorative element coordinates, dimensions, rotation, zIndex, and locked metadata across save and fetch', async () => {
    const createRes = await request(app)
      .post('/api/letters')
      .set('Authorization', 'Bearer token-a')
      .send({
        title: 'Scrapbook Keepsake',
        recipientName: 'Clara',
        content: {
          closingSignature: 'Warmly',
          pages: [
            {
              id: 'page-1',
              letterId: 'local-draft',
              orderIndex: 0,
              layoutType: 'centered',
              backgroundConfig: { color: '#FFF6D0', texture: 'paper-dots', botanicalTrim: true },
              elements: [
                {
                  id: 'el-1',
                  pageId: 'page-1',
                  type: 'text',
                  content: { text: 'Happy memories together.' },
                  styleConfig: { fontFamily: 'display', fontSize: 'md' },
                  orderIndex: 0,
                },
                {
                  id: 'sticker-1',
                  pageId: 'page-1',
                  type: 'sticker',
                  content: {
                    stickerId: 'teddy-heart-hug',
                    url: '/assets/elements/teddies/teddy-heart-hug.png',
                    caption: 'Teddy Heart Hug',
                  },
                  styleConfig: {
                    x: -14.5,
                    y: 55.25,
                    width: 21,
                    height: 21.5,
                    rotation: -18,
                    zIndex: 4,
                    locked: true,
                    flipX: true,
                    flipY: true,
                    layerPosition: 'behind-text',
                  },
                  orderIndex: 1,
                },
              ],
            },
          ],
        },
      });

    expect(createRes.status).toBe(201);
    const createdLetter = createRes.body.data.letter as CloudLetter;
    const createdSticker = createdLetter.content.pages[0].elements[1];
    expect(createdSticker.content.stickerId).toBe('teddy-heart-hug');
    expect(createdSticker.styleConfig).toMatchObject({
      x: -14.5,
      y: 55.25,
      width: 21,
      height: 21.5,
      rotation: -18,
      zIndex: 4,
      locked: true,
      flipX: true,
      flipY: true,
      layerPosition: 'behind-text',
    });

    const getRes = await request(app)
      .get(`/api/letters/${createdLetter.id}`)
      .set('Authorization', 'Bearer token-a');
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.letter.content.pages[0].elements[1].styleConfig).toMatchObject({
      x: -14.5,
      y: 55.25,
      width: 21,
      height: 21.5,
      rotation: -18,
      zIndex: 4,
      locked: true,
      flipX: true,
      flipY: true,
      layerPosition: 'behind-text',
    });
  });
});

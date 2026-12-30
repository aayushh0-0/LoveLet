import { create } from 'zustand';
import {
  arrangementChanged,
  clampToBounds,
  constrainFlowerToWrap,
  DECORATION_COMPOSITION_BOUNDS,
  fitArrangement,
  flowerArtworkFitsWrap,
  FLOWER_COMPOSITION_BOUNDS,
  REVEAL_WRAP_INSETS,
  STUDIO_WRAP_INSETS,
  type WrapInsets,
} from '../data/compositionBounds';
import { getFlowerCatalogItem, type BouquetFlowerType } from '../data/flowerCatalog';
import {
  DEFAULT_TEMPLATE_ID,
  getBouquetTemplate,
  isBouquetTemplateId,
  resolveTemplateDesign,
} from '../data/templates/registry';
import {
  clipGraphemes,
  MESSAGE_CHAR_LIMIT,
  RECIPIENT_NAME_CHAR_LIMIT,
  SENDER_NAME_CHAR_LIMIT,
} from '../data/templates/textLimits';
import type {
  BouquetTemplateId,
  RibbonId,
  TagStyle,
  TemplateDesignChoice,
  WrappingId,
} from '../data/templates/types';
import type { BouquetDecorationType, BowStyle, RibbonFinish } from '../data/wrappingCatalog';

export const BOUQUET_DRAFT_STORAGE_KEY = 'lovelet-bouquet-draft-v1';
export const BOUQUET_DRAFT_BACKUP_KEY = 'lovelet-bouquet-draft-v1-backup';
export { MESSAGE_CHAR_LIMIT, RECIPIENT_NAME_CHAR_LIMIT, SENDER_NAME_CHAR_LIMIT };

export interface BouquetFlowerElement {
  id: string;
  type: BouquetFlowerType;
  color: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  flipX: boolean;
  zIndex: number;
}

export interface BouquetDecorationElement {
  id: string;
  type: BouquetDecorationType;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
}

export interface BouquetDraftSnapshot {
  recipientName: string;
  senderName: string;
  message: string;
  wrappingId: string;
  ribbonStyleId: string;
  ribbonColor: string;
  ribbonFinish: RibbonFinish;
  bowStyle: BowStyle;
  ribbonWidth: number;
  flowers: BouquetFlowerElement[];
  decorations: BouquetDecorationElement[];
}

export interface TemplateDraftV2 {
  version: 2;
  savedAt: string;
  activeTemplateId: BouquetTemplateId | null;
  designs: Partial<Record<BouquetTemplateId, TemplateDesignChoice>>;
  recipientName: string;
  senderName: string;
  message: string;
  legacyDraft: BouquetDraftSnapshot | null;
}

export const INITIAL_BOUQUET_DRAFT: BouquetDraftSnapshot = {
  recipientName: '',
  senderName: '',
  message: '',
  wrappingId: 'parchment-wrap',
  ribbonStyleId: 'satin-bow',
  ribbonColor: '#741B20',
  ribbonFinish: 'satin',
  bowStyle: 'classic',
  ribbonWidth: 14,
  flowers: [],
  decorations: [],
};

interface BouquetHistoryState {
  flowers: BouquetFlowerElement[];
  decorations: BouquetDecorationElement[];
  selectedFlowerId: string | null;
  selectedDecorationId: string | null;
}

export interface BouquetState extends BouquetDraftSnapshot {
  hydrated: boolean;
  storageWarning: string | null;
  activeTemplateId: BouquetTemplateId | null;
  designs: Partial<Record<BouquetTemplateId, TemplateDesignChoice>>;
  legacyDraft: BouquetDraftSnapshot | null;
  selectedFlowerId: string | null;
  selectedDecorationId: string | null;
  past: BouquetHistoryState[];
  future: BouquetHistoryState[];
  isDirty: boolean;
  lastSavedAt: string | null;
  compositionWidth: number;
  compositionHeight: number;
  compositionSurface: 'studio' | 'reveal';
  setCompositionSize: (width: number, height: number, surface?: 'studio' | 'reveal') => void;
  setRecipientName: (recipientName: string) => void;
  setSenderName: (senderName: string) => void;
  setMessage: (message: string) => void;
  setWrappingId: (wrappingId: string) => void;
  setRibbonStyleId: (ribbonStyleId: string) => void;
  setRibbonColor: (ribbonColor: string) => void;
  setRibbonFinish: (ribbonFinish: RibbonFinish) => void;
  setBowStyle: (bowStyle: BowStyle) => void;
  setRibbonWidth: (ribbonWidth: number) => void;
  setFlowerColor: (flowerColor: string) => void;
  setRibbonId: (ribbonId: string) => void;
  setTagStyle: (tagStyle: TagStyle) => void;
  selectTemplate: (templateId: string) => void;
  resetDesign: () => void;
  addFlower: (type: BouquetFlowerType) => string;
  removeFlower: (id: string) => void;
  selectFlower: (id: string | null) => void;
  updateFlower: (id: string, patch: Partial<Omit<BouquetFlowerElement, 'id' | 'type'>>) => void;
  moveFlower: (id: string, x: number, y: number, options?: { recordHistory?: boolean }) => void;
  duplicateFlower: (id: string) => string | null;
  bringFlowerForward: (id: string) => void;
  sendFlowerBackward: (id: string) => void;
  addDecoration: (type: BouquetDecorationType) => string;
  removeDecoration: (id: string) => void;
  selectDecoration: (id: string | null) => void;
  moveDecoration: (id: string, x: number, y: number, options?: { recordHistory?: boolean }) => void;
  undo: () => void;
  redo: () => void;
  resetDraft: () => void;
  clearPersistedDraft: () => void;
  saveDraftToStorage: () => boolean;
  hydrateDraftFromStorage: () => boolean;
  hasValidDraft: () => boolean;
}

const HISTORY_LIMIT = 50;
const FLOWER_TYPES: BouquetFlowerType[] = [
  'rose',
  'tulip',
  'lily',
  'lavender',
  'peony',
  'babys-breath',
  'cherry-blossom',
];
const DECORATION_TYPES: BouquetDecorationType[] = [
  'babys-breath',
  'botanical-leaf',
  'tiny-star',
  'heart',
  'gold-accent',
  'gift-tag',
];
const BOW_STYLES: BowStyle[] = ['classic', 'double', 'trailing'];
const RIBBON_FINISHES: RibbonFinish[] = ['satin', 'velvet'];

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && Boolean(window.localStorage);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 10000)}`;
}

function defaultDesign(templateId: BouquetTemplateId): TemplateDesignChoice {
  const template = getBouquetTemplate(templateId);
  return { ...template.defaults };
}

function parseFlower(value: unknown): BouquetFlowerElement | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<BouquetFlowerElement>;
  if (!FLOWER_TYPES.includes(raw.type as BouquetFlowerType)) return null;
  if (typeof raw.id !== 'string' || !raw.id) return null;
  return {
    id: raw.id,
    type: raw.type as BouquetFlowerType,
    color:
      typeof raw.color === 'string' && raw.color
        ? raw.color
        : getFlowerCatalogItem(raw.type as BouquetFlowerType).defaultColor,
    x: clamp(typeof raw.x === 'number' ? raw.x : 50, 6, 94),
    y: clamp(typeof raw.y === 'number' ? raw.y : 50, 6, 94),
    scale: clamp(typeof raw.scale === 'number' ? raw.scale : 1, 0.55, 1.8),
    rotation: typeof raw.rotation === 'number' ? raw.rotation : 0,
    flipX: Boolean(raw.flipX),
    zIndex: typeof raw.zIndex === 'number' ? raw.zIndex : 1,
  };
}

function parseDecoration(value: unknown): BouquetDecorationElement | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<BouquetDecorationElement>;
  if (!DECORATION_TYPES.includes(raw.type as BouquetDecorationType)) return null;
  if (typeof raw.id !== 'string' || !raw.id) return null;
  return {
    id: raw.id,
    type: raw.type as BouquetDecorationType,
    x: clamp(typeof raw.x === 'number' ? raw.x : 50, 6, 94),
    y: clamp(typeof raw.y === 'number' ? raw.y : 50, 6, 94),
    scale: clamp(typeof raw.scale === 'number' ? raw.scale : 1, 0.6, 1.6),
    rotation: typeof raw.rotation === 'number' ? raw.rotation : 0,
    zIndex: typeof raw.zIndex === 'number' ? raw.zIndex : 20,
  };
}

function parseLegacySnapshot(value: unknown): BouquetDraftSnapshot | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<BouquetDraftSnapshot>;
  const flowers = Array.isArray(raw.flowers)
    ? raw.flowers.map(parseFlower).filter((flower): flower is BouquetFlowerElement => Boolean(flower))
    : [];
  const decorations = Array.isArray(raw.decorations)
    ? raw.decorations
        .map(parseDecoration)
        .filter((decoration): decoration is BouquetDecorationElement => Boolean(decoration))
    : [];
  if (flowers.length === 0 && decorations.length === 0 && !raw.recipientName && !raw.message) {
    return null;
  }
  return {
    recipientName: clipGraphemes(typeof raw.recipientName === 'string' ? raw.recipientName : '', RECIPIENT_NAME_CHAR_LIMIT),
    senderName: clipGraphemes(typeof raw.senderName === 'string' ? raw.senderName : '', SENDER_NAME_CHAR_LIMIT),
    message: clipGraphemes(typeof raw.message === 'string' ? raw.message : '', MESSAGE_CHAR_LIMIT),
    wrappingId:
      typeof raw.wrappingId === 'string' && raw.wrappingId.trim()
        ? raw.wrappingId
        : INITIAL_BOUQUET_DRAFT.wrappingId,
    ribbonStyleId:
      typeof raw.ribbonStyleId === 'string' && raw.ribbonStyleId.trim()
        ? raw.ribbonStyleId
        : INITIAL_BOUQUET_DRAFT.ribbonStyleId,
    ribbonColor:
      typeof raw.ribbonColor === 'string' && raw.ribbonColor.trim()
        ? raw.ribbonColor.toUpperCase()
        : INITIAL_BOUQUET_DRAFT.ribbonColor,
    ribbonFinish: RIBBON_FINISHES.includes(raw.ribbonFinish as RibbonFinish)
      ? (raw.ribbonFinish as RibbonFinish)
      : INITIAL_BOUQUET_DRAFT.ribbonFinish,
    bowStyle: BOW_STYLES.includes(raw.bowStyle as BowStyle)
      ? (raw.bowStyle as BowStyle)
      : INITIAL_BOUQUET_DRAFT.bowStyle,
    ribbonWidth: clamp(typeof raw.ribbonWidth === 'number' ? raw.ribbonWidth : INITIAL_BOUQUET_DRAFT.ribbonWidth, 8, 28),
    flowers,
    decorations,
  };
}

function parseDesigns(value: unknown): Partial<Record<BouquetTemplateId, TemplateDesignChoice>> {
  if (!value || typeof value !== 'object') return {};
  const next: Partial<Record<BouquetTemplateId, TemplateDesignChoice>> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!isBouquetTemplateId(key) || !raw || typeof raw !== 'object') continue;
    next[key] = resolveTemplateDesign(getBouquetTemplate(key), raw as Partial<TemplateDesignChoice>);
  }
  return next;
}

function backupRawDraft(raw: string) {
  if (!canUseStorage()) return;
  try {
    if (!window.localStorage.getItem(BOUQUET_DRAFT_BACKUP_KEY)) {
      window.localStorage.setItem(BOUQUET_DRAFT_BACKUP_KEY, raw);
    }
  } catch {
    // Backup is best-effort; the in-memory legacy copy still remains.
  }
}

function readStoredDraft(): {
  draft: TemplateDraftV2 | null;
  warning: string | null;
} {
  if (!canUseStorage()) {
    return { draft: null, warning: 'This bouquet cannot be saved on this device.' };
  }
  try {
    const raw = window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY);
    if (!raw) return { draft: null, warning: null };
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (parsed && parsed.version === 2) {
      const active =
        typeof parsed.activeTemplateId === 'string' && isBouquetTemplateId(parsed.activeTemplateId)
          ? parsed.activeTemplateId
          : null;
      return {
        draft: {
          version: 2,
          savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
          activeTemplateId: active,
          designs: parseDesigns(parsed.designs),
          recipientName: clipGraphemes(typeof parsed.recipientName === 'string' ? parsed.recipientName : '', RECIPIENT_NAME_CHAR_LIMIT),
          senderName: clipGraphemes(typeof parsed.senderName === 'string' ? parsed.senderName : '', SENDER_NAME_CHAR_LIMIT),
          message: clipGraphemes(typeof parsed.message === 'string' ? parsed.message : '', MESSAGE_CHAR_LIMIT),
          legacyDraft: parseLegacySnapshot(parsed.legacyDraft),
        },
        warning: null,
      };
    }

    backupRawDraft(raw);
    const legacySource =
      parsed && typeof parsed === 'object' && 'snapshot' in parsed ? parsed.snapshot : parsed;
    const legacy = parseLegacySnapshot(legacySource);
    return {
      draft: {
        version: 2,
        savedAt: new Date().toISOString(),
        activeTemplateId: null,
        designs: {},
        recipientName: legacy?.recipientName ?? '',
        senderName: legacy?.senderName ?? '',
        message: legacy?.message ?? '',
        legacyDraft: legacy && (legacy.flowers.length > 0 || legacy.decorations.length > 0) ? legacy : null,
      },
      warning: null,
    };
  } catch {
    return { draft: null, warning: 'The saved bouquet could not be read. You can keep designing in this session.' };
  }
}

function handmadeSnapshotFromState(state: BouquetState): BouquetDraftSnapshot {
  return {
    recipientName: state.recipientName,
    senderName: state.senderName,
    message: state.message,
    wrappingId: state.wrappingId,
    ribbonStyleId: state.ribbonStyleId,
    ribbonColor: state.ribbonColor,
    ribbonFinish: state.ribbonFinish,
    bowStyle: state.bowStyle,
    ribbonWidth: state.ribbonWidth,
    flowers: state.flowers,
    decorations: state.decorations,
  };
}

function snapshotHandmadeDraft(state: BouquetState): BouquetDraftSnapshot | null {
  if (state.legacyDraft) return state.legacyDraft;
  if (!state.activeTemplateId && (state.flowers.length > 0 || state.decorations.length > 0)) {
    return handmadeSnapshotFromState(state);
  }
  return null;
}

function writeStoredDraft(state: BouquetState, savedAt: string): boolean {
  if (!canUseStorage()) return false;
  try {
    const handmade = snapshotHandmadeDraft(state);
    const payload: TemplateDraftV2 = {
      version: 2,
      savedAt,
      activeTemplateId: state.activeTemplateId,
      designs: state.designs,
      recipientName: state.recipientName,
      senderName: state.senderName,
      message: state.message,
      legacyDraft: handmade,
    };
    window.localStorage.setItem(BOUQUET_DRAFT_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

function cloneFlowers(flowers: BouquetFlowerElement[]): BouquetFlowerElement[] {
  return flowers.map((flower) => ({ ...flower }));
}

function cloneDecorations(decorations: BouquetDecorationElement[]): BouquetDecorationElement[] {
  return decorations.map((decoration) => ({ ...decoration }));
}

function wrapInsetsFor(surface: 'studio' | 'reveal'): WrapInsets {
  return surface === 'reveal' ? REVEAL_WRAP_INSETS : STUDIO_WRAP_INSETS;
}

function placeFlower(
  flower: Pick<BouquetFlowerElement, 'x' | 'y' | 'scale' | 'rotation'>,
  x: number,
  y: number,
  canvas: { width: number; height: number; surface: 'studio' | 'reveal' }
): { x: number; y: number } {
  if (canvas.width > 0 && canvas.height > 0) {
    return constrainFlowerToWrap(
      { x, y, scale: flower.scale, rotation: flower.rotation },
      { width: canvas.width, height: canvas.height },
      wrapInsetsFor(canvas.surface)
    );
  }
  return clampToBounds(x, y, FLOWER_COMPOSITION_BOUNDS);
}

function constrainFlowersToCanvas(
  flowers: BouquetFlowerElement[],
  canvas: { width: number; height: number; surface: 'studio' | 'reveal' }
): BouquetFlowerElement[] {
  if (canvas.width <= 0 || canvas.height <= 0) return flowers;
  const insets = wrapInsetsFor(canvas.surface);
  return flowers.map((flower) => {
    if (flowerArtworkFitsWrap(flower, { width: canvas.width, height: canvas.height }, insets)) {
      return flower;
    }
    const next = constrainFlowerToWrap(flower, { width: canvas.width, height: canvas.height }, insets);
    return { ...flower, x: next.x, y: next.y };
  });
}

function emptyTemplateState() {
  return {
    hydrated: false,
    storageWarning: null as string | null,
    activeTemplateId: null as BouquetTemplateId | null,
    designs: {} as Partial<Record<BouquetTemplateId, TemplateDesignChoice>>,
    legacyDraft: null as BouquetDraftSnapshot | null,
    recipientName: '',
    senderName: '',
    message: '',
  };
}

export const useBouquetStore = create<BouquetState>((set, get) => {
  const persistSoon = () => {
    if (!get().activeTemplateId && (get().flowers.length > 0 || get().decorations.length > 0)) {
      set({ legacyDraft: handmadeSnapshotFromState(get()) });
    }
    get().saveDraftToStorage();
  };

  const pushHistory = () => {
    const { flowers, decorations, selectedFlowerId, selectedDecorationId, past } = get();
    const nextPast = [
      ...past,
      {
        flowers: cloneFlowers(flowers),
        decorations: cloneDecorations(decorations),
        selectedFlowerId,
        selectedDecorationId,
      },
    ].slice(-HISTORY_LIMIT);
    set({ past: nextPast, future: [] });
  };

  const patchActiveDesign = (patch: Partial<TemplateDesignChoice>) => {
    const templateId = get().activeTemplateId;
    if (!templateId) return;
    const current = get().designs[templateId] ?? defaultDesign(templateId);
    const next = resolveTemplateDesign(getBouquetTemplate(templateId), { ...current, ...patch });
    set({
      designs: { ...get().designs, [templateId]: next },
      wrappingId: next.wrappingId,
      isDirty: true,
    });
    persistSoon();
  };

  return {
    ...INITIAL_BOUQUET_DRAFT,
    ...emptyTemplateState(),
    selectedFlowerId: null,
    selectedDecorationId: null,
    past: [],
    future: [],
    isDirty: false,
    lastSavedAt: null,
    compositionWidth: 0,
    compositionHeight: 0,
    compositionSurface: 'studio',

    setCompositionSize: (width, height, surface = 'studio') => {
      const nextWidth = Math.max(0, width);
      const nextHeight = Math.max(0, height);
      const canvas = { width: nextWidth, height: nextHeight, surface };
      const flowers = constrainFlowersToCanvas(get().flowers, canvas);
      const changed = arrangementChanged(get().flowers, flowers);
      set({
        compositionWidth: nextWidth,
        compositionHeight: nextHeight,
        compositionSurface: surface,
        ...(changed ? { flowers } : {}),
      });
    },

    setRecipientName: (recipientName) => {
      set({ recipientName: clipGraphemes(recipientName, RECIPIENT_NAME_CHAR_LIMIT), isDirty: true });
      persistSoon();
    },
    setSenderName: (senderName) => {
      set({ senderName: clipGraphemes(senderName, SENDER_NAME_CHAR_LIMIT), isDirty: true });
      persistSoon();
    },
    setMessage: (message) => {
      set({ message: clipGraphemes(message, MESSAGE_CHAR_LIMIT), isDirty: true });
      persistSoon();
    },
    setWrappingId: (wrappingId) => {
      if (get().activeTemplateId) {
        patchActiveDesign({ wrappingId: wrappingId as WrappingId });
        return;
      }
      set({ wrappingId, isDirty: true });
      persistSoon();
    },
    setRibbonStyleId: (ribbonStyleId) => {
      set({ ribbonStyleId, isDirty: true });
      persistSoon();
    },
    setRibbonColor: (ribbonColor) => {
      set({ ribbonColor: ribbonColor.toUpperCase(), isDirty: true });
      persistSoon();
    },
    setRibbonFinish: (ribbonFinish) => {
      set({ ribbonFinish, isDirty: true });
      persistSoon();
    },
    setBowStyle: (bowStyle) => {
      set({ bowStyle, isDirty: true });
      persistSoon();
    },
    setRibbonWidth: (ribbonWidth) => {
      set({ ribbonWidth: clamp(ribbonWidth, 8, 28), isDirty: true });
      persistSoon();
    },
    setFlowerColor: (flowerColor) => patchActiveDesign({ flowerColor }),
    setRibbonId: (ribbonId) => patchActiveDesign({ ribbonId: ribbonId as RibbonId }),
    setTagStyle: (tagStyle) => patchActiveDesign({ tagStyle }),

    selectTemplate: (templateId) => {
      const template = getBouquetTemplate(templateId);
      const existing = get().designs[template.id] ?? defaultDesign(template.id);
      set({
        activeTemplateId: template.id,
        designs: { ...get().designs, [template.id]: existing },
        wrappingId: existing.wrappingId,
        isDirty: true,
      });
      persistSoon();
    },

    resetDesign: () => {
      const templateId = get().activeTemplateId;
      if (!templateId) return;
      const defaults = defaultDesign(templateId);
      set({
        designs: { ...get().designs, [templateId]: defaults },
        wrappingId: defaults.wrappingId,
        isDirty: true,
      });
      persistSoon();
    },

    addFlower: (type) => {
      pushHistory();
      const catalog = getFlowerCatalogItem(type);
      const id = createId('flower');
      const offset = get().flowers.length;
      const placements = [
        [50, 54],
        [40, 48],
        [60, 48],
        [44, 62],
        [56, 62],
        [34, 56],
        [66, 56],
        [50, 40],
      ];
      const [baseX, baseY] = placements[offset % placements.length];
      const rotation = (offset % 5) * 5 - 10;
      const placed = placeFlower(
        { x: baseX, y: baseY, scale: 1, rotation },
        baseX,
        baseY,
        {
          width: get().compositionWidth,
          height: get().compositionHeight,
          surface: get().compositionSurface,
        }
      );
      const flower: BouquetFlowerElement = {
        id,
        type,
        color: catalog.defaultColor,
        x: placed.x,
        y: placed.y,
        scale: 1,
        rotation,
        flipX: offset % 2 === 1,
        zIndex: offset + 1,
      };
      set({
        flowers: [...get().flowers, flower],
        selectedFlowerId: id,
        selectedDecorationId: null,
        isDirty: true,
      });
      persistSoon();
      return id;
    },

    removeFlower: (id) => {
      if (!get().flowers.some((flower) => flower.id === id)) return;
      pushHistory();
      const flowers = get().flowers.filter((flower) => flower.id !== id);
      set({
        flowers,
        selectedFlowerId: get().selectedFlowerId === id ? null : get().selectedFlowerId,
        isDirty: true,
      });
      persistSoon();
    },

    selectFlower: (id) => set({ selectedFlowerId: id, selectedDecorationId: id ? null : get().selectedDecorationId }),

    updateFlower: (id, patch) => {
      const current = get().flowers.find((flower) => flower.id === id);
      if (!current) return;
      pushHistory();
      set({
        flowers: get().flowers.map((flower) =>
          flower.id === id
            ? (() => {
                const scale = patch.scale !== undefined ? clamp(patch.scale, 0.55, 1.8) : flower.scale;
                const rotation = patch.rotation !== undefined ? patch.rotation : flower.rotation;
                const placed = placeFlower(
                  { x: flower.x, y: flower.y, scale, rotation },
                  patch.x !== undefined ? patch.x : flower.x,
                  patch.y !== undefined ? patch.y : flower.y,
                  {
                    width: get().compositionWidth,
                    height: get().compositionHeight,
                    surface: get().compositionSurface,
                  }
                );
                return {
                  ...flower,
                  ...patch,
                  scale,
                  rotation,
                  x: placed.x,
                  y: placed.y,
                };
              })()
            : flower
        ),
        isDirty: true,
      });
      persistSoon();
    },

    moveFlower: (id, x, y, options) => {
      const current = get().flowers.find((flower) => flower.id === id);
      if (!current) return;
      if (options?.recordHistory !== false) {
        pushHistory();
      }
      const next = placeFlower(current, x, y, {
        width: get().compositionWidth,
        height: get().compositionHeight,
        surface: get().compositionSurface,
      });
      set({
        flowers: get().flowers.map((flower) =>
          flower.id === id ? { ...flower, x: next.x, y: next.y } : flower
        ),
        isDirty: true,
      });
      persistSoon();
    },

    duplicateFlower: (id) => {
      const current = get().flowers.find((flower) => flower.id === id);
      if (!current) return null;
      pushHistory();
      const copyPosition = placeFlower(current, current.x + 4, current.y + 4, {
        width: get().compositionWidth,
        height: get().compositionHeight,
        surface: get().compositionSurface,
      });
      const copy: BouquetFlowerElement = {
        ...current,
        id: createId('flower'),
        x: copyPosition.x,
        y: copyPosition.y,
        zIndex: get().flowers.length + 1,
      };
      set({
        flowers: [...get().flowers, copy],
        selectedFlowerId: copy.id,
        selectedDecorationId: null,
        isDirty: true,
      });
      persistSoon();
      return copy.id;
    },

    bringFlowerForward: (id) => {
      const maxZ = Math.max(0, ...get().flowers.map((flower) => flower.zIndex));
      get().updateFlower(id, { zIndex: maxZ + 1 });
    },

    sendFlowerBackward: (id) => {
      const minZ = Math.min(0, ...get().flowers.map((flower) => flower.zIndex));
      get().updateFlower(id, { zIndex: minZ - 1 });
    },

    addDecoration: (type) => {
      if (get().decorations.length >= 12) {
        return get().decorations[get().decorations.length - 1]?.id ?? '';
      }
      pushHistory();
      const id = createId('deco');
      const offset = get().decorations.length;
      const placed = clampToBounds(32 + (offset % 5) * 9, 28 + (offset % 4) * 8, DECORATION_COMPOSITION_BOUNDS);
      const decoration: BouquetDecorationElement = {
        id,
        type,
        x: placed.x,
        y: placed.y,
        scale: 1,
        rotation: (offset % 4) * 8 - 12,
        zIndex: 30 + offset,
      };
      set({
        decorations: [...get().decorations, decoration],
        selectedDecorationId: id,
        selectedFlowerId: null,
        isDirty: true,
      });
      persistSoon();
      return id;
    },

    removeDecoration: (id) => {
      if (!get().decorations.some((decoration) => decoration.id === id)) return;
      pushHistory();
      set({
        decorations: get().decorations.filter((decoration) => decoration.id !== id),
        selectedDecorationId: get().selectedDecorationId === id ? null : get().selectedDecorationId,
        isDirty: true,
      });
      persistSoon();
    },

    selectDecoration: (id) =>
      set({
        selectedDecorationId: id,
        selectedFlowerId: id ? null : get().selectedFlowerId,
      }),

    moveDecoration: (id, x, y, options) => {
      const current = get().decorations.find((decoration) => decoration.id === id);
      if (!current) return;
      if (options?.recordHistory !== false) {
        pushHistory();
      }
      const next = clampToBounds(x, y, DECORATION_COMPOSITION_BOUNDS);
      set({
        decorations: get().decorations.map((decoration) =>
          decoration.id === id ? { ...decoration, x: next.x, y: next.y } : decoration
        ),
        isDirty: true,
      });
      persistSoon();
    },

    undo: () => {
      const { past, future, flowers, decorations, selectedFlowerId, selectedDecorationId } = get();
      const previous = past[past.length - 1];
      if (!previous) return;
      set({
        flowers: cloneFlowers(previous.flowers),
        decorations: cloneDecorations(previous.decorations),
        selectedFlowerId: previous.selectedFlowerId,
        selectedDecorationId: previous.selectedDecorationId,
        past: past.slice(0, -1),
        future: [
          {
            flowers: cloneFlowers(flowers),
            decorations: cloneDecorations(decorations),
            selectedFlowerId,
            selectedDecorationId,
          },
          ...future,
        ],
        isDirty: true,
      });
      persistSoon();
    },

    redo: () => {
      const { past, future, flowers, decorations, selectedFlowerId, selectedDecorationId } = get();
      const next = future[0];
      if (!next) return;
      set({
        flowers: cloneFlowers(next.flowers),
        decorations: cloneDecorations(next.decorations),
        selectedFlowerId: next.selectedFlowerId,
        selectedDecorationId: next.selectedDecorationId,
        past: [
          ...past,
          {
            flowers: cloneFlowers(flowers),
            decorations: cloneDecorations(decorations),
            selectedFlowerId,
            selectedDecorationId,
          },
        ],
        future: future.slice(1),
        isDirty: true,
      });
      persistSoon();
    },

    resetDraft: () =>
      set({
        ...INITIAL_BOUQUET_DRAFT,
        ...emptyTemplateState(),
        hydrated: true,
        flowers: [],
        decorations: [],
        selectedFlowerId: null,
        selectedDecorationId: null,
        past: [],
        future: [],
        isDirty: false,
        lastSavedAt: null,
      }),

    clearPersistedDraft: () => {
      if (canUseStorage()) {
        window.localStorage.removeItem(BOUQUET_DRAFT_STORAGE_KEY);
      }
      get().resetDraft();
    },

    saveDraftToStorage: () => {
      const savedAt = new Date().toISOString();
      const ok = writeStoredDraft(get(), savedAt);
      if (ok) {
        set({ isDirty: false, lastSavedAt: savedAt, storageWarning: null });
      } else {
        set({ storageWarning: 'This bouquet cannot be saved on this device.' });
      }
      return ok;
    },

    hydrateDraftFromStorage: () => {
      const { draft, warning } = readStoredDraft();
      if (!draft) {
        set({ hydrated: true, storageWarning: warning });
        return false;
      }
      const legacy = draft.legacyDraft;
      const fittedFlowers = legacy ? fitArrangement(legacy.flowers, FLOWER_COMPOSITION_BOUNDS) : [];
      const fittedDecorations = legacy ? fitArrangement(legacy.decorations, DECORATION_COMPOSITION_BOUNDS) : [];
      const storedLegacy = legacy
        ? { ...legacy, flowers: fittedFlowers, decorations: fittedDecorations }
        : null;
      const flowers = constrainFlowersToCanvas(fittedFlowers, {
        width: get().compositionWidth,
        height: get().compositionHeight,
        surface: get().compositionSurface,
      });
      const decorations = fittedDecorations;
      set({
        hydrated: true,
        storageWarning: warning,
        activeTemplateId: draft.activeTemplateId,
        designs: draft.designs,
        legacyDraft: storedLegacy,
        recipientName: draft.recipientName || legacy?.recipientName || '',
        senderName: draft.senderName || legacy?.senderName || '',
        message: draft.message || legacy?.message || '',
        wrappingId: draft.activeTemplateId
          ? (draft.designs[draft.activeTemplateId]?.wrappingId ?? getBouquetTemplate(draft.activeTemplateId).defaults.wrappingId)
          : legacy?.wrappingId ?? INITIAL_BOUQUET_DRAFT.wrappingId,
        ribbonStyleId: legacy?.ribbonStyleId ?? INITIAL_BOUQUET_DRAFT.ribbonStyleId,
        ribbonColor: legacy?.ribbonColor ?? INITIAL_BOUQUET_DRAFT.ribbonColor,
        ribbonFinish: legacy?.ribbonFinish ?? INITIAL_BOUQUET_DRAFT.ribbonFinish,
        bowStyle: legacy?.bowStyle ?? INITIAL_BOUQUET_DRAFT.bowStyle,
        ribbonWidth: legacy?.ribbonWidth ?? INITIAL_BOUQUET_DRAFT.ribbonWidth,
        flowers,
        decorations,
        selectedFlowerId: null,
        selectedDecorationId: null,
        past: [],
        future: [],
        isDirty: false,
      });
      if (draft.version === 2) {
        get().saveDraftToStorage();
      } else {
        get().saveDraftToStorage();
      }
      return true;
    },

    hasValidDraft: () => Boolean(get().activeTemplateId || (get().legacyDraft && get().legacyDraft!.flowers.length > 0) || get().flowers.length > 0),
  };
});

export function getActiveTemplateDesign() {
  const state = useBouquetStore.getState();
  if (!state.activeTemplateId) return null;
  return resolveTemplateDesign(
    getBouquetTemplate(state.activeTemplateId),
    state.designs[state.activeTemplateId]
  );
}

export { DEFAULT_TEMPLATE_ID };

import { create } from 'zustand';
import type {
  CloudLetter,
  CreateLetterInput,
  ElementLayerPosition,
  EnvelopeConfig,
  EnvironmentalEffect,
  LetterElement,
  LetterElementContent,
  LetterElementStyle,
  LetterPage,
  PageBackgroundConfig,
  TemplateDefinition,
  TemplateId,
} from '@letters/shared';
import {
  clampStickerBounds,
  type DecorativeElementAsset,
  findDecorativeAsset,
  normalizeRotationDegrees,
} from '../components/editor/elementsCatalog';

export const EDITOR_DRAFT_STORAGE_KEY = 'letters-editor-draft-v1';
export const LEGACY_DRAFT_STORAGE_KEY = 'letters-create-draft';
export const MAX_HISTORY_STEPS = 50;

export const INITIAL_TEMPLATES: Record<TemplateId, TemplateDefinition> = {
  birthday: {
    id: 'birthday',
    name: 'Birthday Surprise',
    category: 'Birthday',
    description:
      'Make their special day unforgettable with a heartfelt letter, warm memories, and delightful surprises.',
    primaryColor: '#FF3EA5',
    accentColor: '#FFF6D0',
    defaultEnvelopeConfig: {
      envelopeColor: '#FFF9E8',
      waxSealColor: '#FF3EA5',
      waxSealType: 'flower',
    },
    defaultEnvironmentalEffect: 'both',
    defaultBackgroundConfig: {
      color: '#FFF9E8',
      texture: 'paper-dots',
    },
    defaultFontFamily: 'body',
    defaultItalic: false,
    previewImageUrl: '/assets/templates/birthday-preview.svg',
  },
  apology: {
    id: 'apology',
    name: 'A Heartfelt Apology',
    category: 'Apology',
    description:
      'Some feelings deserve more than a simple sorry. Create a thoughtful letter that expresses what words sometimes cannot.',
    primaryColor: '#2D5A27',
    accentColor: '#F5E9D5',
    defaultEnvelopeConfig: {
      envelopeColor: '#F5E9D5',
      waxSealColor: '#2D5A27',
      waxSealType: 'heart',
    },
    defaultEnvironmentalEffect: 'petals',
    defaultBackgroundConfig: {
      color: '#F5E9D5',
      texture: 'parchment',
    },
    defaultFontFamily: 'display',
    defaultItalic: true,
    previewImageUrl: '/assets/templates/apology-preview.svg',
  },
};

export interface EditorSnapshot {
  title: string;
  templateId: TemplateId;
  recipientName: string;
  closingSignature: string;
  envelopeConfig: EnvelopeConfig;
  environmentalEffect: EnvironmentalEffect;
  musicUrl: string | null;
  pages: LetterPage[];
  activePageId: string;
  selectedElementId: string | null;
}

export type CloudSaveStatus = 'idle' | 'unsaved' | 'saving' | 'saved' | 'error' | 'conflict';

export interface EditorState extends EditorSnapshot {
  elements: LetterElement[];
  isDirty: boolean;
  cloudDirty: boolean;
  editSeq: number;
  draftSessionId: number;
  lastSavedAt: string | null;
  cloudLetterId: string | null;
  cloudVersion: number | null;
  cloudUpdatedAt: string | null;
  cloudSaveStatus: CloudSaveStatus;
  cloudSaveError: string | null;
  conflictLetter: CloudLetter | null;
  past: EditorSnapshot[];
  future: EditorSnapshot[];

  // Document-level actions
  setTitle: (title: string) => void;
  setRecipientName: (recipientName: string) => void;
  setClosingSignature: (closingSignature: string) => void;
  setEnvelopeConfig: (patch: Partial<EnvelopeConfig>) => void;
  setEnvironmentalEffect: (effect: EnvironmentalEffect) => void;
  setMusicUrl: (musicUrl: string | null) => void;
  switchTemplate: (templateId: TemplateId) => void;
  applyStationeryPreset: (
    templateId: TemplateId,
    backgroundPatch: Partial<PageBackgroundConfig>
  ) => void;
  resetDraft: (templateId?: TemplateId) => void;

  // Page & Element actions
  addPage: () => void;
  removePage: (pageId: string) => void;
  setActivePage: (pageId: string) => void;
  updateActivePageBackground: (patch: Partial<PageBackgroundConfig>) => void;
  selectElement: (elementId: string | null) => void;
  updatePrimaryMessage: (text: string) => void;
  reflowPrimaryMessage: (segments: string[]) => void;
  updateElementContent: (elementId: string, contentPatch: Partial<LetterElementContent>) => void;
  updateElementStyle: (elementId: string, stylePatch: Partial<LetterElementStyle>) => void;
  addTextElement: (initialText?: string) => void;
  addStickerElement: (asset: DecorativeElementAsset) => void;
  duplicateElement: (elementId: string, containerAspectWH?: number) => void;
  updateStickerTransform: (
    elementId: string,
    patch: {
      x?: number;
      y?: number;
      width?: number;
      height?: number;
      rotation?: number;
      containerAspectWH?: number;
    }
  ) => void;
  toggleLockElement: (elementId: string) => void;
  toggleFlipElement: (elementId: string, axis: 'x' | 'y') => void;
  setElementLayerPosition: (elementId: string, layerPosition: ElementLayerPosition) => void;
  resetElementPosition: (elementId: string, containerAspectWH?: number) => void;
  reorderStickerLayer: (
    elementId: string,
    direction: 'forward' | 'backward' | 'front' | 'back'
  ) => void;
  removeElement: (elementId: string) => void;

  // History actions
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Local & Cloud persistence
  saveDraftToStorage: (options?: { preserveDirty?: boolean }) => boolean;
  hydrateDraftFromStorage: (requestedTemplateId?: string | null) => boolean;
  hydrateFromCloudLetter: (letter: CloudLetter) => void;
  setCloudSyncMeta: (
    patch: Partial<
      Pick<
        EditorState,
        | 'cloudLetterId'
        | 'cloudVersion'
        | 'cloudUpdatedAt'
        | 'cloudSaveStatus'
        | 'cloudSaveError'
        | 'conflictLetter'
        | 'cloudDirty'
        | 'lastSavedAt'
        | 'isDirty'
      >
    >
  ) => void;
  clearCloudBinding: () => void;
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function isValidTemplateId(value: unknown): value is TemplateId {
  return value === 'birthday' || value === 'apology';
}

function createDefaultPage(
  templateId: TemplateId,
  orderIndex: number,
  pageId = createId('page'),
  elementId = createId('el')
): LetterPage {
  const template = INITIAL_TEMPLATES[templateId];
  return {
    id: pageId,
    letterId: 'local-draft',
    orderIndex,
    layoutType: 'centered',
    backgroundConfig: { ...template.defaultBackgroundConfig },
    elements: [
      {
        id: elementId,
        pageId,
        type: 'text',
        content: { text: '' },
        styleConfig: {
          fontFamily: template.defaultFontFamily,
          fontSize: 'md',
          textAlign: 'center',
          color: '#3C3325',
          italic: template.defaultItalic,
        },
        orderIndex: 0,
      },
    ],
  };
}

export function createInitialSnapshot(templateId: TemplateId = 'birthday'): EditorSnapshot {
  const template = INITIAL_TEMPLATES[templateId];
  const firstPage = createDefaultPage(templateId, 0, 'page-1', 'el-1');
  return {
    title: '',
    templateId,
    recipientName: '',
    closingSignature: 'With love',
    envelopeConfig: { ...template.defaultEnvelopeConfig },
    environmentalEffect: template.defaultEnvironmentalEffect,
    musicUrl: null,
    pages: [firstPage],
    activePageId: firstPage.id,
    selectedElementId: firstPage.elements[0]?.id ?? null,
  };
}

function flattenElements(pages: LetterPage[]): LetterElement[] {
  return pages.flatMap((page) => page.elements);
}

function cloneSnapshot(snapshot: EditorSnapshot): EditorSnapshot {
  return {
    title: snapshot.title,
    templateId: snapshot.templateId,
    recipientName: snapshot.recipientName,
    closingSignature: snapshot.closingSignature,
    envelopeConfig: { ...snapshot.envelopeConfig },
    environmentalEffect: snapshot.environmentalEffect,
    musicUrl: snapshot.musicUrl,
    activePageId: snapshot.activePageId,
    selectedElementId: snapshot.selectedElementId,
    pages: snapshot.pages.map((page) => ({
      ...page,
      backgroundConfig: { ...page.backgroundConfig },
      elements: page.elements.map((el) => ({
        ...el,
        content: { ...el.content },
        styleConfig: { ...el.styleConfig },
      })),
    })),
  };
}

function extractSnapshotRef(state: EditorSnapshot): EditorSnapshot {
  return {
    title: state.title,
    templateId: state.templateId,
    recipientName: state.recipientName,
    closingSignature: state.closingSignature,
    envelopeConfig: state.envelopeConfig,
    environmentalEffect: state.environmentalEffect,
    musicUrl: state.musicUrl,
    pages: state.pages,
    activePageId: state.activePageId,
    selectedElementId: state.selectedElementId,
  };
}

function pushHistory(past: EditorSnapshot[], current: EditorSnapshot): EditorSnapshot[] {
  const next = [...past, current];
  if (next.length > MAX_HISTORY_STEPS) {
    return next.slice(next.length - MAX_HISTORY_STEPS);
  }
  return next;
}

function sanitizeUrlForStorage(url: unknown): string | undefined {
  if (typeof url !== 'string' || !url.trim()) return undefined;
  // Never store base64 data URIs in localStorage to avoid quota exhaustion
  if (url.trim().toLowerCase().startsWith('data:')) return undefined;
  return url;
}

function sanitizeSnapshotForStorage(snapshot: EditorSnapshot): EditorSnapshot {
  const cleaned = cloneSnapshot(snapshot);
  cleaned.musicUrl = sanitizeUrlForStorage(cleaned.musicUrl) ?? null;
  cleaned.pages = cleaned.pages.map((page) => ({
    ...page,
    elements: page.elements.map((el) => ({
      ...el,
      content: {
        ...el.content,
        url: sanitizeUrlForStorage(el.content.url),
      },
    })),
  }));
  return cleaned;
}

function parsePersistedSnapshot(raw: unknown): EditorSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  // Support legacy { templateId, recipientName, letterTitle, message } format
  if (typeof obj.letterTitle === 'string' && !Array.isArray(obj.pages)) {
    const tplId: TemplateId = isValidTemplateId(obj.templateId) ? obj.templateId : 'birthday';
    const base = createInitialSnapshot(tplId);
    base.title = obj.letterTitle;
    base.recipientName = typeof obj.recipientName === 'string' ? obj.recipientName : '';
    if (typeof obj.message === 'string' && base.pages[0]?.elements[0]) {
      base.pages[0].elements[0].content.text = obj.message;
    }
    return base;
  }

  if (!Array.isArray(obj.pages) || obj.pages.length === 0) {
    return null;
  }

  const templateId: TemplateId = isValidTemplateId(obj.templateId) ? obj.templateId : 'birthday';
  const template = INITIAL_TEMPLATES[templateId];

  const validPages: LetterPage[] = [];
  obj.pages.forEach((rawPage, idx) => {
    if (!rawPage || typeof rawPage !== 'object') return;
    const p = rawPage as Record<string, unknown>;
    const pageId = typeof p.id === 'string' && p.id ? p.id : createId('page');
    const bgRaw = (p.backgroundConfig && typeof p.backgroundConfig === 'object'
      ? p.backgroundConfig
      : {}) as Record<string, unknown>;
    const elsRaw = Array.isArray(p.elements) ? p.elements : [];

    const validElements: LetterElement[] = [];
    elsRaw.forEach((rawEl, elIdx) => {
      if (!rawEl || typeof rawEl !== 'object') return;
      const e = rawEl as Record<string, unknown>;
      const type =
        e.type === 'text' || e.type === 'photo' || e.type === 'sticker' || e.type === 'audio'
          ? e.type
          : 'text';
      const contentRaw = (e.content && typeof e.content === 'object' ? e.content : {}) as Record<
        string,
        unknown
      >;
      const styleRaw = (e.styleConfig && typeof e.styleConfig === 'object'
        ? e.styleConfig
        : {}) as Record<string, unknown>;

      validElements.push({
        id: typeof e.id === 'string' && e.id ? e.id : createId('el'),
        pageId,
        type,
        content: {
          text: typeof contentRaw.text === 'string' ? contentRaw.text : undefined,
          url: sanitizeUrlForStorage(contentRaw.url),
          caption: typeof contentRaw.caption === 'string' ? contentRaw.caption : undefined,
          stickerId: typeof contentRaw.stickerId === 'string' ? contentRaw.stickerId : undefined,
        },
        styleConfig: {
          fontFamily:
            styleRaw.fontFamily === 'display' ||
            styleRaw.fontFamily === 'body' ||
            styleRaw.fontFamily === 'script'
              ? styleRaw.fontFamily
              : template.defaultFontFamily,
          fontSize:
            styleRaw.fontSize === 'sm' ||
            styleRaw.fontSize === 'md' ||
            styleRaw.fontSize === 'lg' ||
            styleRaw.fontSize === 'xl'
              ? styleRaw.fontSize
              : 'md',
          textAlign:
            styleRaw.textAlign === 'left' ||
            styleRaw.textAlign === 'center' ||
            styleRaw.textAlign === 'right'
              ? styleRaw.textAlign
              : 'center',
          color: typeof styleRaw.color === 'string' ? styleRaw.color : '#3C3325',
          italic: typeof styleRaw.italic === 'boolean' ? styleRaw.italic : template.defaultItalic,
          ...(typeof styleRaw.x === 'number' && Number.isFinite(styleRaw.x) ? { x: styleRaw.x } : {}),
          ...(typeof styleRaw.y === 'number' && Number.isFinite(styleRaw.y) ? { y: styleRaw.y } : {}),
          ...(typeof styleRaw.width === 'number' && Number.isFinite(styleRaw.width)
            ? { width: styleRaw.width }
            : {}),
          ...(typeof styleRaw.height === 'number' && Number.isFinite(styleRaw.height)
            ? { height: styleRaw.height }
            : {}),
          ...(typeof styleRaw.rotation === 'number' && Number.isFinite(styleRaw.rotation)
            ? { rotation: styleRaw.rotation }
            : {}),
          ...(typeof styleRaw.scale === 'number' && Number.isFinite(styleRaw.scale)
            ? { scale: styleRaw.scale }
            : {}),
          ...(typeof styleRaw.zIndex === 'number' && Number.isFinite(styleRaw.zIndex)
            ? { zIndex: styleRaw.zIndex }
            : {}),
          ...(typeof styleRaw.locked === 'boolean' ? { locked: styleRaw.locked } : {}),
          ...(typeof styleRaw.flipX === 'boolean' ? { flipX: styleRaw.flipX } : {}),
          ...(typeof styleRaw.flipY === 'boolean' ? { flipY: styleRaw.flipY } : {}),
          ...(styleRaw.layerPosition === 'behind-text' ||
          styleRaw.layerPosition === 'in-front-of-text'
            ? { layerPosition: styleRaw.layerPosition }
            : {}),
        },
        orderIndex: typeof e.orderIndex === 'number' ? e.orderIndex : elIdx,
      });
    });

    if (validElements.length === 0) {
      validElements.push(createDefaultPage(templateId, idx, pageId).elements[0]);
    }

    validPages.push({
      id: pageId,
      letterId: typeof p.letterId === 'string' ? p.letterId : 'local-draft',
      orderIndex: typeof p.orderIndex === 'number' ? p.orderIndex : idx,
      layoutType:
        p.layoutType === 'centered' || p.layoutType === 'scrapbook' || p.layoutType === 'split'
          ? p.layoutType
          : 'centered',
      backgroundConfig: {
        color:
          typeof bgRaw.color === 'string' ? bgRaw.color : template.defaultBackgroundConfig.color,
        texture:
          bgRaw.texture === 'none' || bgRaw.texture === 'paper-dots' || bgRaw.texture === 'parchment'
            ? bgRaw.texture
            : template.defaultBackgroundConfig.texture,
        botanicalTrim:
          typeof bgRaw.botanicalTrim === 'boolean' ? bgRaw.botanicalTrim : true,
      },
      elements: validElements,
    });
  });

  if (validPages.length === 0) return null;

  const envRaw = (obj.envelopeConfig && typeof obj.envelopeConfig === 'object'
    ? obj.envelopeConfig
    : {}) as Record<string, unknown>;

  const activePageId =
    typeof obj.activePageId === 'string' && validPages.some((p) => p.id === obj.activePageId)
      ? obj.activePageId
      : validPages[0].id;

  const activePage = validPages.find((p) => p.id === activePageId) ?? validPages[0];
  const selectedElementId =
    typeof obj.selectedElementId === 'string' &&
    activePage.elements.some((el) => el.id === obj.selectedElementId)
      ? obj.selectedElementId
      : activePage.elements[0]?.id ?? null;

  const effect: EnvironmentalEffect =
    obj.environmentalEffect === 'petals' ||
    obj.environmentalEffect === 'maple' ||
    obj.environmentalEffect === 'both' ||
    obj.environmentalEffect === 'none'
      ? obj.environmentalEffect
      : template.defaultEnvironmentalEffect;

  return {
    title: typeof obj.title === 'string' ? obj.title : '',
    templateId,
    recipientName: typeof obj.recipientName === 'string' ? obj.recipientName : '',
    closingSignature:
      typeof obj.closingSignature === 'string' ? obj.closingSignature : 'With love',
    envelopeConfig: {
      envelopeColor:
        typeof envRaw.envelopeColor === 'string'
          ? envRaw.envelopeColor
          : template.defaultEnvelopeConfig.envelopeColor,
      waxSealColor:
        typeof envRaw.waxSealColor === 'string'
          ? envRaw.waxSealColor
          : template.defaultEnvelopeConfig.waxSealColor,
      waxSealType:
        envRaw.waxSealType === 'heart' ||
        envRaw.waxSealType === 'flower' ||
        envRaw.waxSealType === 'envelope'
          ? envRaw.waxSealType
          : template.defaultEnvelopeConfig.waxSealType,
    },
    environmentalEffect: effect,
    musicUrl: sanitizeUrlForStorage(obj.musicUrl) ?? null,
    pages: validPages,
    activePageId,
    selectedElementId,
  };
}

export interface PersistedDraftRecord {
  snapshot: EditorSnapshot;
  savedAt: string | null;
  cloudLetterId: string | null;
  cloudVersion: number | null;
  cloudUpdatedAt: string | null;
}

export function hasMeaningfulDraftContent(snapshot: Pick<EditorSnapshot, 'title' | 'recipientName' | 'pages'>): boolean {
  if (snapshot.title.trim().length > 0 || snapshot.recipientName.trim().length > 0) {
    return true;
  }
  if (snapshot.pages.length > 1) {
    return true;
  }
  return snapshot.pages.some((page) =>
    page.elements.some(
      (el) =>
        (el.type === 'text' && Boolean(el.content.text?.trim())) ||
        (el.type !== 'text' && Boolean(el.content.url || el.content.stickerId))
    )
  );
}

export function buildCloudLetterInput(
  snapshot: EditorSnapshot,
  isAutoSave: boolean
): CreateLetterInput {
  const cleaned = sanitizeSnapshotForStorage(snapshot);
  return {
    title: cleaned.title,
    recipientName: cleaned.recipientName,
    templateType: cleaned.templateId,
    envelopeConfig: cleaned.envelopeConfig,
    environmentalEffect: cleaned.environmentalEffect,
    musicUrl: cleaned.musicUrl,
    isAutoSave,
    content: {
      closingSignature: cleaned.closingSignature,
      pages: cleaned.pages,
      activePageId: cleaned.activePageId,
      selectedElementId: cleaned.selectedElementId,
    },
  };
}

export function readStoredDraftMeta(): PersistedDraftRecord | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;

  try {
    const rawCurrent = window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY);
    if (rawCurrent) {
      const parsed = JSON.parse(rawCurrent) as Record<string, unknown>;
      const candidate =
        parsed && typeof parsed === 'object' && 'snapshot' in parsed ? parsed.snapshot : parsed;
      const snapshot = parsePersistedSnapshot(candidate);
      if (snapshot) {
        return {
          snapshot,
          savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : null,
          cloudLetterId: typeof parsed.cloudLetterId === 'string' ? parsed.cloudLetterId : null,
          cloudVersion: typeof parsed.cloudVersion === 'number' ? parsed.cloudVersion : null,
          cloudUpdatedAt: typeof parsed.cloudUpdatedAt === 'string' ? parsed.cloudUpdatedAt : null,
        };
      }
    }
  } catch {
    // Ignore malformed v1 draft and try legacy fallback
  }

  try {
    const rawLegacy = window.localStorage.getItem(LEGACY_DRAFT_STORAGE_KEY);
    if (rawLegacy) {
      const parsedLegacy = JSON.parse(rawLegacy);
      const snapshot = parsePersistedSnapshot(parsedLegacy);
      if (snapshot) {
        return {
          snapshot,
          savedAt: null,
          cloudLetterId: null,
          cloudVersion: null,
          cloudUpdatedAt: null,
        };
      }
    }
  } catch {
    // Ignore malformed legacy draft
  }

  return null;
}

export function clearDraftFromStorage(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(EDITOR_DRAFT_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

function writeDraftToStorage(
  snapshot: EditorSnapshot,
  savedAt: string,
  cloudMeta?: {
    cloudLetterId: string | null;
    cloudVersion: number | null;
    cloudUpdatedAt: string | null;
  }
): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const payload = {
      version: 1,
      savedAt,
      cloudLetterId: cloudMeta?.cloudLetterId ?? null,
      cloudVersion: cloudMeta?.cloudVersion ?? null,
      cloudUpdatedAt: cloudMeta?.cloudUpdatedAt ?? null,
      snapshot: sanitizeSnapshotForStorage(snapshot),
    };
    window.localStorage.setItem(EDITOR_DRAFT_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

function shallowEnvelopeEqual(a: EnvelopeConfig, b: EnvelopeConfig): boolean {
  return (
    a.envelopeColor === b.envelopeColor &&
    a.waxSealColor === b.waxSealColor &&
    a.waxSealType === b.waxSealType
  );
}

function commitMutation(
  state: EditorState,
  next: EditorSnapshot,
  pagesChanged = next.pages !== state.pages
): Partial<EditorState> {
  const current = extractSnapshotRef(state);
  return {
    ...next,
    elements: pagesChanged ? flattenElements(next.pages) : state.elements,
    past: pushHistory(state.past, current),
    future: [],
    isDirty: true,
    cloudDirty: true,
    editSeq: state.editSeq + 1,
    cloudSaveStatus: state.cloudSaveStatus === 'conflict' ? 'conflict' : 'unsaved',
    cloudSaveError: null,
  };
}

function applyMutation(
  state: EditorState,
  buildNext: (draft: EditorSnapshot) => EditorSnapshot
): Partial<EditorState> | EditorState {
  const current = extractSnapshotRef(state);
  const next = buildNext({ ...current });
  const unchanged =
    next.title === current.title &&
    next.templateId === current.templateId &&
    next.recipientName === current.recipientName &&
    next.closingSignature === current.closingSignature &&
    shallowEnvelopeEqual(next.envelopeConfig, current.envelopeConfig) &&
    next.environmentalEffect === current.environmentalEffect &&
    next.musicUrl === current.musicUrl &&
    next.activePageId === current.activePageId &&
    next.selectedElementId === current.selectedElementId &&
    next.pages === current.pages;

  if (unchanged) {
    return state;
  }
  return commitMutation(state, next, next.pages !== current.pages);
}

function applyTemplateStyling(snapshot: EditorSnapshot, templateId: TemplateId): EditorSnapshot {
  const prevTemplate = INITIAL_TEMPLATES[snapshot.templateId];
  const nextTemplate = INITIAL_TEMPLATES[templateId];
  const next = cloneSnapshot(snapshot);
  next.templateId = templateId;
  next.envelopeConfig = { ...nextTemplate.defaultEnvelopeConfig };
  next.environmentalEffect = nextTemplate.defaultEnvironmentalEffect;
  next.pages = next.pages.map((page) => {
    const usesPrevDefaultBg =
      page.backgroundConfig.color === prevTemplate.defaultBackgroundConfig.color &&
      page.backgroundConfig.texture === prevTemplate.defaultBackgroundConfig.texture;

    return {
      ...page,
      backgroundConfig: usesPrevDefaultBg
        ? { ...nextTemplate.defaultBackgroundConfig }
        : page.backgroundConfig,
      elements: page.elements.map((el) => {
        if (el.type !== 'text') return el;
        const usesPrevDefaultFont =
          el.styleConfig.fontFamily === prevTemplate.defaultFontFamily &&
          el.styleConfig.italic === prevTemplate.defaultItalic;
        return usesPrevDefaultFont
          ? {
              ...el,
              styleConfig: {
                ...el.styleConfig,
                fontFamily: nextTemplate.defaultFontFamily,
                italic: nextTemplate.defaultItalic,
              },
            }
          : el;
      }),
    };
  });
  return next;
}

const initialSnapshot = createInitialSnapshot('birthday');

export const useEditorStore = create<EditorState>((set, get) => ({
  ...initialSnapshot,
  elements: flattenElements(initialSnapshot.pages),
  isDirty: false,
  cloudDirty: false,
  editSeq: 0,
  draftSessionId: 1,
  lastSavedAt: null,
  cloudLetterId: null,
  cloudVersion: null,
  cloudUpdatedAt: null,
  cloudSaveStatus: 'idle',
  cloudSaveError: null,
  conflictLetter: null,
  past: [],
  future: [],

  setTitle: (title) =>
    set((state) => {
      if (state.title === title) return state;
      return commitMutation(state, { ...extractSnapshotRef(state), title }, false);
    }),

  setRecipientName: (recipientName) =>
    set((state) => {
      if (state.recipientName === recipientName) return state;
      return commitMutation(state, { ...extractSnapshotRef(state), recipientName }, false);
    }),

  setClosingSignature: (closingSignature) =>
    set((state) => {
      if (state.closingSignature === closingSignature) return state;
      return commitMutation(state, { ...extractSnapshotRef(state), closingSignature }, false);
    }),

  setEnvelopeConfig: (patch) =>
    set((state) =>
      applyMutation(state, (draft) => {
        const nextEnv = { ...draft.envelopeConfig, ...patch };
        if (shallowEnvelopeEqual(draft.envelopeConfig, nextEnv)) return draft;
        draft.envelopeConfig = nextEnv;
        return draft;
      })
    ),

  setEnvironmentalEffect: (environmentalEffect) =>
    set((state) => {
      if (state.environmentalEffect === environmentalEffect) return state;
      return commitMutation(state, { ...extractSnapshotRef(state), environmentalEffect }, false);
    }),

  setMusicUrl: (musicUrl) =>
    set((state) => {
      if (state.musicUrl === musicUrl) return state;
      return commitMutation(state, { ...extractSnapshotRef(state), musicUrl }, false);
    }),

  switchTemplate: (templateId) =>
    set((state) => {
      if (state.templateId === templateId) return state;
      return applyMutation(state, (draft) => applyTemplateStyling(draft, templateId));
    }),

  applyStationeryPreset: (templateId, backgroundPatch) =>
    set((state) =>
      applyMutation(state, (draft) => {
        const updated =
          draft.templateId !== templateId ? applyTemplateStyling(draft, templateId) : draft;
        const activePage = updated.pages.find((p) => p.id === updated.activePageId);
        if (
          activePage &&
          (backgroundPatch.color === undefined ||
            activePage.backgroundConfig.color === backgroundPatch.color) &&
          (backgroundPatch.texture === undefined ||
            activePage.backgroundConfig.texture === backgroundPatch.texture) &&
          (backgroundPatch.botanicalTrim === undefined ||
            activePage.backgroundConfig.botanicalTrim === backgroundPatch.botanicalTrim) &&
          updated === draft
        ) {
          return draft;
        }
        updated.pages = updated.pages.map((page) =>
          page.id === updated.activePageId
            ? { ...page, backgroundConfig: { ...page.backgroundConfig, ...backgroundPatch } }
            : page
        );
        return updated;
      })
    ),

  resetDraft: (templateId = 'birthday') => {
    const fresh = createInitialSnapshot(templateId);
    set({
      ...fresh,
      elements: flattenElements(fresh.pages),
      isDirty: false,
      cloudDirty: false,
      editSeq: get().editSeq + 1,
      draftSessionId: get().draftSessionId + 1,
      lastSavedAt: null,
      cloudLetterId: null,
      cloudVersion: null,
      cloudUpdatedAt: null,
      cloudSaveStatus: 'idle',
      cloudSaveError: null,
      conflictLetter: null,
      past: [],
      future: [],
    });
  },

  addPage: () =>
    set((state) =>
      applyMutation(state, (draft) => {
        const newPage = createDefaultPage(
          draft.templateId,
          draft.pages.length,
          createId('manual-page')
        );
        draft.pages = [...draft.pages, newPage];
        draft.activePageId = newPage.id;
        draft.selectedElementId = newPage.elements[0]?.id ?? null;
        return draft;
      })
    ),

  removePage: (pageId) =>
    set((state) =>
      applyMutation(state, (draft) => {
        if (draft.pages.length <= 1) return draft;
        const filtered = draft.pages.filter((p) => p.id !== pageId);
        if (filtered.length === draft.pages.length) return draft;
        draft.pages = filtered.map((p, idx) => ({ ...p, orderIndex: idx }));
        if (draft.activePageId === pageId) {
          draft.activePageId = draft.pages[0].id;
          draft.selectedElementId = draft.pages[0].elements[0]?.id ?? null;
        }
        return draft;
      })
    ),

  setActivePage: (pageId) =>
    set((state) => {
      const target = state.pages.find((p) => p.id === pageId);
      if (!target || state.activePageId === pageId) return state;
      return {
        activePageId: pageId,
        selectedElementId: target.elements[0]?.id ?? null,
      };
    }),

  updateActivePageBackground: (patch) =>
    set((state) =>
      applyMutation(state, (draft) => {
        const target = draft.pages.find((p) => p.id === draft.activePageId);
        if (!target) return draft;
        const nextBg = { ...target.backgroundConfig, ...patch };
        if (
          nextBg.color === target.backgroundConfig.color &&
          nextBg.texture === target.backgroundConfig.texture &&
          nextBg.botanicalTrim === target.backgroundConfig.botanicalTrim
        ) {
          return draft;
        }
        draft.pages = draft.pages.map((page) =>
          page.id === draft.activePageId ? { ...page, backgroundConfig: nextBg } : page
        );
        return draft;
      })
    ),

  selectElement: (elementId) =>
    set((state) => {
      if (state.selectedElementId === elementId) return state;
      return { selectedElementId: elementId };
    }),

  updatePrimaryMessage: (text) =>
    set((state) => {
      const targetPage = state.pages[0];
      if (!targetPage) return state;
      const targetElement = targetPage.elements.find((el) => el.type === 'text');
      const nextPages = state.pages.map((page, index) => {
        if (index === 0) {
          if (targetElement) {
            return {
              ...page,
              elements: page.elements.map((element) =>
                element.id === targetElement.id
                  ? { ...element, content: { ...element.content, text } }
                  : element
              ),
            };
          }

          const template = INITIAL_TEMPLATES[state.templateId];
          const newElement: LetterElement = {
            id: createId('el'),
            pageId: page.id,
            type: 'text',
            content: { text },
            styleConfig: {
              fontFamily: template.defaultFontFamily,
              fontSize: 'md',
              textAlign: 'center',
              color: '#3C3325',
              italic: template.defaultItalic,
            },
            orderIndex: page.elements.length,
          };
          return { ...page, elements: [...page.elements, newElement] };
        }

        return {
          ...page,
          elements: page.elements.map((element) =>
            element.type === 'text'
              ? { ...element, content: { ...element.content, text: '' } }
              : element
          ),
        };
      });

      if (
        targetElement?.content.text === text &&
        nextPages.every(
          (page, index) =>
            index === 0 ||
            page.elements.every(
              (element) => element.type !== 'text' || element.content.text === ''
            )
        )
      ) {
        return state;
      }

      return commitMutation(
        state,
        { ...extractSnapshotRef(state), pages: nextPages },
        true
      );
    }),

  reflowPrimaryMessage: (segments) =>
    set((state) => {
      const normalizedSegments = segments.length > 0 ? segments : [''];
      const firstPage = state.pages[0];
      if (!firstPage) return state;
      const firstText = firstPage.elements.find((element) => element.type === 'text');
      const retainedManualPageCount = state.pages.reduce(
        (count, page, index) =>
          index > 0 &&
          (page.id.startsWith('manual-page-') ||
            page.elements.some((element) => element.type !== 'text'))
            ? index + 1
            : count,
        1
      );
      const pageCount = Math.max(normalizedSegments.length, retainedManualPageCount);
      const nextPages = state.pages.slice(0, pageCount);

      while (nextPages.length < pageCount) {
        const page = createDefaultPage(
          state.templateId,
          nextPages.length,
          createId('auto-page')
        );
        page.backgroundConfig = { ...firstPage.backgroundConfig };
        page.elements = page.elements.map((element) =>
          element.type === 'text' && firstText
            ? { ...element, styleConfig: { ...firstText.styleConfig } }
            : element
        );
        nextPages.push(page);
      }

      const idMap = new Map<string, string>();
      const reflowedPages = nextPages.map((page, index) => {
        let pageId = page.id;
        if (index > 0 && index < normalizedSegments.length && !pageId.startsWith('auto-page-')) {
          pageId = createId('auto-page');
          idMap.set(page.id, pageId);
        }
        const messageElement = page.elements.find((element) => element.type === 'text');
        const elements = messageElement
          ? page.elements.map((element) => {
              if (element.type !== 'text') return element;
              if (element.id !== messageElement.id) {
                return {
                  ...element,
                  content: {
                    ...element.content,
                    text: index < normalizedSegments.length ? '' : element.content.text ?? '',
                  },
                };
              }
              return {
                ...element,
                pageId,
                content: {
                  ...element.content,
                  text: normalizedSegments[index] ?? '',
                },
                styleConfig: firstText
                  ? { ...element.styleConfig, ...firstText.styleConfig }
                  : element.styleConfig,
              };
            })
          : [
              ...page.elements,
              {
                id: createId('el'),
                pageId,
                type: 'text' as const,
                content: { text: normalizedSegments[index] ?? '' },
                styleConfig: firstText
                  ? { ...firstText.styleConfig }
                  : {
                      fontFamily: INITIAL_TEMPLATES[state.templateId].defaultFontFamily,
                      fontSize: 'md' as const,
                      textAlign: 'center' as const,
                      color: '#3C3325',
                      italic: INITIAL_TEMPLATES[state.templateId].defaultItalic,
                    },
                orderIndex: page.elements.length,
              },
            ];

        return {
          ...page,
          id: pageId,
          orderIndex: index,
          elements: elements.map((element) => ({
            ...element,
            pageId,
          })),
        };
      });

      const activePageId = idMap.get(state.activePageId) ?? state.activePageId;
      const hasChanged =
        reflowedPages.length !== state.pages.length ||
        reflowedPages.some((page, index) => {
          const oldPage = state.pages[index];
          return (
            !oldPage ||
            page.id !== oldPage.id ||
            page.elements.length !== oldPage.elements.length ||
            page.elements.some((element, elementIndex) => {
              const oldElement = oldPage.elements[elementIndex];
              return (
                !oldElement ||
                element.id !== oldElement.id ||
                element.pageId !== oldElement.pageId ||
                element.content.text !== oldElement.content.text ||
                element.styleConfig.fontFamily !== oldElement.styleConfig.fontFamily ||
                element.styleConfig.fontSize !== oldElement.styleConfig.fontSize ||
                element.styleConfig.textAlign !== oldElement.styleConfig.textAlign ||
                element.styleConfig.color !== oldElement.styleConfig.color ||
                element.styleConfig.italic !== oldElement.styleConfig.italic
              );
            })
          );
        });
      if (!hasChanged) return state;

      const activePageExists = reflowedPages.some((page) => page.id === activePageId);
      const nextActivePageId = activePageExists ? activePageId : reflowedPages[0].id;
      const activePage = reflowedPages.find((page) => page.id === nextActivePageId)!;
      const selectedElementId = activePage.elements.some(
        (element) => element.id === state.selectedElementId
      )
        ? state.selectedElementId
        : activePage.elements.find((element) => element.type === 'text')?.id ?? null;

      return {
        pages: reflowedPages,
        elements: flattenElements(reflowedPages),
        activePageId: nextActivePageId,
        selectedElementId,
        isDirty: true,
        cloudDirty: true,
        editSeq: state.editSeq + 1,
        cloudSaveStatus: state.cloudSaveStatus === 'conflict' ? 'conflict' : 'unsaved',
        cloudSaveError: null,
      };
    }),

  updateElementContent: (elementId, contentPatch) =>
    set((state) => {
      let changed = false;
      const nextPages = state.pages.map((page) => {
        let pageChanged = false;
        const nextElements = page.elements.map((el) => {
          if (el.id !== elementId) return el;
          const nextContent = { ...el.content, ...contentPatch };
          if (
            nextContent.text === el.content.text &&
            nextContent.url === el.content.url &&
            nextContent.caption === el.content.caption &&
            nextContent.stickerId === el.content.stickerId
          ) {
            return el;
          }
          pageChanged = true;
          changed = true;
          return { ...el, content: nextContent };
        });
        return pageChanged ? { ...page, elements: nextElements } : page;
      });
      if (!changed) return state;
      return commitMutation(state, { ...extractSnapshotRef(state), pages: nextPages }, true);
    }),

  updateElementStyle: (elementId, stylePatch) =>
    set((state) =>
      applyMutation(state, (draft) => {
        let changed = false;
        const nextPages = draft.pages.map((page) => {
          let pageChanged = false;
          const nextElements = page.elements.map((el) => {
            if (el.id !== elementId) return el;
            const nextStyle = { ...el.styleConfig, ...stylePatch };
            const keys = Object.keys(stylePatch) as Array<keyof LetterElementStyle>;
            if (keys.every((k) => el.styleConfig[k] === nextStyle[k])) {
              return el;
            }
            pageChanged = true;
            changed = true;
            return { ...el, styleConfig: nextStyle };
          });
          return pageChanged ? { ...page, elements: nextElements } : page;
        });
        if (changed) {
          draft.pages = nextPages;
        }
        return draft;
      })
    ),

  addTextElement: (initialText = '') =>
    set((state) =>
      applyMutation(state, (draft) => {
        const template = INITIAL_TEMPLATES[draft.templateId];
        const page = draft.pages.find((p) => p.id === draft.activePageId);
        if (!page) return draft;
        const newEl: LetterElement = {
          id: createId('el'),
          pageId: page.id,
          type: 'text',
          content: { text: initialText },
          styleConfig: {
            fontFamily: template.defaultFontFamily,
            fontSize: 'md',
            textAlign: 'center',
            color: '#3C3325',
            italic: template.defaultItalic,
          },
          orderIndex: page.elements.length,
        };
        draft.pages = draft.pages.map((p) =>
          p.id === page.id ? { ...p, elements: [...p.elements, newEl] } : p
        );
        draft.selectedElementId = newEl.id;
        return draft;
      })
    ),

  addStickerElement: (asset) =>
    set((state) =>
      applyMutation(state, (draft) => {
        const page = draft.pages.find((p) => p.id === draft.activePageId);
        if (!page) return draft;

        const existingStickers = page.elements.filter((el) => el.type === 'sticker');
        const maxZ = existingStickers.reduce(
          (acc, el) => Math.max(acc, el.styleConfig.zIndex ?? 1),
          0
        );
        const aspectRatioHW = asset.naturalHeight / Math.max(1, asset.naturalWidth);
        const cascadeIndex = existingStickers.length % 5;
        const offset = (cascadeIndex - 2) * 2.5;
        const clamped = clampStickerBounds({
          x: 50 - asset.defaultWidthPct / 2 + offset,
          y: 42 + offset,
          width: asset.defaultWidthPct,
          aspectRatioHW,
        });

        const newSticker: LetterElement = {
          id: createId('sticker'),
          pageId: page.id,
          type: 'sticker',
          content: {
            stickerId: asset.id,
            url: asset.assetPath,
            caption: asset.name,
          },
          styleConfig: {
            x: clamped.x,
            y: clamped.y,
            width: clamped.width,
            height: clamped.height,
            rotation: 0,
            zIndex: maxZ + 1,
            locked: false,
            flipX: false,
            flipY: false,
            layerPosition: 'in-front-of-text',
          },
          orderIndex: page.elements.length,
        };

        draft.pages = draft.pages.map((p) =>
          p.id === page.id ? { ...p, elements: [...p.elements, newSticker] } : p
        );
        draft.selectedElementId = newSticker.id;
        return draft;
      })
    ),

  duplicateElement: (elementId, containerAspectWH) =>
    set((state) =>
      applyMutation(state, (draft) => {
        const page = draft.pages.find((p) => p.elements.some((el) => el.id === elementId));
        if (!page) return draft;
        const source = page.elements.find((el) => el.id === elementId);
        if (!source || source.type !== 'sticker') return draft;

        const existingStickers = page.elements.filter((el) => el.type === 'sticker');
        const maxZ = existingStickers.reduce(
          (acc, el) => Math.max(acc, el.styleConfig.zIndex ?? 1),
          0
        );
        const assetMeta = findDecorativeAsset(source.content.stickerId, source.content.url);
        const aspectRatioHW = assetMeta
          ? assetMeta.naturalHeight / Math.max(1, assetMeta.naturalWidth)
          : 1;
        const clamped = clampStickerBounds({
          x: (source.styleConfig.x ?? 38) + 4,
          y: (source.styleConfig.y ?? 38) + 4,
          width: source.styleConfig.width ?? assetMeta?.defaultWidthPct ?? 20,
          aspectRatioHW,
          containerAspectWH,
        });

        const copy: LetterElement = {
          id: createId('sticker'),
          pageId: page.id,
          type: 'sticker',
          content: { ...source.content },
          styleConfig: {
            ...source.styleConfig,
            x: clamped.x,
            y: clamped.y,
            width: clamped.width,
            height: clamped.height,
            zIndex: maxZ + 1,
            locked: false,
          },
          orderIndex: page.elements.length,
        };

        draft.pages = draft.pages.map((p) =>
          p.id === page.id ? { ...p, elements: [...p.elements, copy] } : p
        );
        draft.selectedElementId = copy.id;
        return draft;
      })
    ),

  updateStickerTransform: (elementId, patch) =>
    set((state) => {
      const pageIndex = state.pages.findIndex((p) =>
        p.elements.some((el) => el.id === elementId)
      );
      if (pageIndex === -1) return state;
      const targetPage = state.pages[pageIndex];
      const target = targetPage.elements.find((el) => el.id === elementId);
      if (!target || target.type !== 'sticker' || target.styleConfig.locked) {
        return state;
      }

      const assetMeta = findDecorativeAsset(target.content.stickerId, target.content.url);
      const aspectRatioHW = assetMeta
        ? assetMeta.naturalHeight / Math.max(1, assetMeta.naturalWidth)
        : 1;
      const nextBounds = clampStickerBounds({
        x: patch.x ?? target.styleConfig.x ?? 38,
        y: patch.y ?? target.styleConfig.y ?? 38,
        width: patch.width ?? target.styleConfig.width ?? assetMeta?.defaultWidthPct ?? 20,
        aspectRatioHW,
        containerAspectWH: patch.containerAspectWH,
      });
      const nextRotation =
        patch.rotation !== undefined
          ? normalizeRotationDegrees(patch.rotation)
          : target.styleConfig.rotation ?? 0;
      const nextHeight = patch.height ?? nextBounds.height;

      if (
        target.styleConfig.x === nextBounds.x &&
        target.styleConfig.y === nextBounds.y &&
        target.styleConfig.width === nextBounds.width &&
        target.styleConfig.height === nextHeight &&
        (target.styleConfig.rotation ?? 0) === nextRotation
      ) {
        return state;
      }

      const nextPages = state.pages.map((page, idx) => {
        if (idx !== pageIndex) return page;
        return {
          ...page,
          elements: page.elements.map((el) =>
            el.id === elementId
              ? {
                  ...el,
                  styleConfig: {
                    ...el.styleConfig,
                    x: nextBounds.x,
                    y: nextBounds.y,
                    width: nextBounds.width,
                    height: nextHeight,
                    rotation: nextRotation,
                  },
                }
              : el
          ),
        };
      });

      return commitMutation(state, { ...extractSnapshotRef(state), pages: nextPages }, true);
    }),

  toggleLockElement: (elementId) =>
    set((state) =>
      applyMutation(state, (draft) => {
        draft.pages = draft.pages.map((page) => ({
          ...page,
          elements: page.elements.map((el) =>
            el.id === elementId
              ? {
                  ...el,
                  styleConfig: {
                    ...el.styleConfig,
                    locked: !el.styleConfig.locked,
                  },
                }
              : el
          ),
        }));
        return draft;
      })
    ),

  toggleFlipElement: (elementId, axis) =>
    set((state) =>
      applyMutation(state, (draft) => {
        draft.pages = draft.pages.map((page) => ({
          ...page,
          elements: page.elements.map((el) => {
            if (el.id !== elementId || el.type !== 'sticker') return el;
            return {
              ...el,
              styleConfig: {
                ...el.styleConfig,
                ...(axis === 'x'
                  ? { flipX: !el.styleConfig.flipX }
                  : { flipY: !el.styleConfig.flipY }),
              },
            };
          }),
        }));
        return draft;
      })
    ),

  setElementLayerPosition: (elementId, layerPosition) =>
    set((state) =>
      applyMutation(state, (draft) => {
        draft.pages = draft.pages.map((page) => ({
          ...page,
          elements: page.elements.map((el) =>
            el.id === elementId && el.type === 'sticker'
              ? {
                  ...el,
                  styleConfig: {
                    ...el.styleConfig,
                    layerPosition,
                  },
                }
              : el
          ),
        }));
        return draft;
      })
    ),

  resetElementPosition: (elementId, containerAspectWH) =>
    set((state) =>
      applyMutation(state, (draft) => {
        draft.pages = draft.pages.map((page) => ({
          ...page,
          elements: page.elements.map((el) => {
            if (el.id !== elementId || el.type !== 'sticker' || el.styleConfig.locked) {
              return el;
            }
            const assetMeta = findDecorativeAsset(el.content.stickerId, el.content.url);
            const width = el.styleConfig.width ?? assetMeta?.defaultWidthPct ?? 20;
            const aspectRatioHW = assetMeta
              ? assetMeta.naturalHeight / Math.max(1, assetMeta.naturalWidth)
              : 1;
            const centered = clampStickerBounds({
              x: 50 - width / 2,
              y: 42,
              width,
              aspectRatioHW,
              containerAspectWH,
            });
            return {
              ...el,
              styleConfig: {
                ...el.styleConfig,
                x: centered.x,
                y: centered.y,
                width: centered.width,
                height: centered.height,
              },
            };
          }),
        }));
        return draft;
      })
    ),

  reorderStickerLayer: (elementId, direction) =>
    set((state) =>
      applyMutation(state, (draft) => {
        const page = draft.pages.find((p) => p.elements.some((el) => el.id === elementId));
        if (!page) return draft;
        const stickers = page.elements
          .filter((el) => el.type === 'sticker')
          .slice()
          .sort((a, b) => (a.styleConfig.zIndex ?? 1) - (b.styleConfig.zIndex ?? 1));

        const idx = stickers.findIndex((el) => el.id === elementId);
        if (idx === -1) return draft;

        const reordered = stickers.slice();
        const [moved] = reordered.splice(idx, 1);

        if (direction === 'front') {
          reordered.push(moved);
        } else if (direction === 'back') {
          reordered.unshift(moved);
        } else if (direction === 'forward') {
          reordered.splice(Math.min(reordered.length, idx + 1), 0, moved);
        } else {
          reordered.splice(Math.max(0, idx - 1), 0, moved);
        }

        const nextZById = new Map<string, number>();
        reordered.forEach((sticker, orderIdx) => {
          nextZById.set(sticker.id, orderIdx + 1);
        });
        draft.pages = draft.pages.map((p) =>
          p.id === page.id
            ? {
                ...p,
                elements: p.elements.map((el) => {
                  const nextZ = nextZById.get(el.id);
                  return nextZ !== undefined
                    ? { ...el, styleConfig: { ...el.styleConfig, zIndex: nextZ } }
                    : el;
                }),
              }
            : p
        );
        return draft;
      })
    ),

  removeElement: (elementId) =>
    set((state) =>
      applyMutation(state, (draft) => {
        const page = draft.pages.find((p) => p.elements.some((el) => el.id === elementId));
        if (!page) return draft;
        const target = page.elements.find((el) => el.id === elementId);
        if (!target) return draft;
        const textCount = page.elements.filter((el) => el.type === 'text').length;
        if (target.type === 'text' && textCount <= 1) return draft;

        const nextElements = page.elements
          .filter((el) => el.id !== elementId)
          .map((el, idx) => ({ ...el, orderIndex: idx }));
        draft.pages = draft.pages.map((p) =>
          p.id === page.id ? { ...p, elements: nextElements } : p
        );
        if (draft.selectedElementId === elementId) {
          draft.selectedElementId = target.type === 'sticker' ? null : nextElements[0]?.id ?? null;
        }
        return draft;
      })
    ),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const current = extractSnapshotRef(state);
      const nextPast = state.past.slice(0, -1);
      return {
        ...previous,
        elements: flattenElements(previous.pages),
        past: nextPast,
        future: [current, ...state.future].slice(0, MAX_HISTORY_STEPS),
        isDirty: true,
        cloudDirty: true,
        editSeq: state.editSeq + 1,
        cloudSaveStatus: state.cloudSaveStatus === 'conflict' ? 'conflict' : 'unsaved',
      };
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state;
      const [nextSnapshot, ...restFuture] = state.future;
      const current = extractSnapshotRef(state);
      return {
        ...nextSnapshot,
        elements: flattenElements(nextSnapshot.pages),
        past: pushHistory(state.past, current),
        future: restFuture,
        isDirty: true,
        cloudDirty: true,
        editSeq: state.editSeq + 1,
        cloudSaveStatus: state.cloudSaveStatus === 'conflict' ? 'conflict' : 'unsaved',
      };
    }),

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,

  saveDraftToStorage: (options) => {
    const state = get();
    const savedAt = new Date().toISOString();
    const ok = writeDraftToStorage(extractSnapshotRef(state), savedAt, {
      cloudLetterId: state.cloudLetterId,
      cloudVersion: state.cloudVersion,
      cloudUpdatedAt: state.cloudUpdatedAt,
    });
    if (ok) {
      set({
        isDirty: options?.preserveDirty ? state.isDirty : false,
        lastSavedAt: savedAt,
      });
    }
    return ok;
  },

  hydrateDraftFromStorage: (requestedTemplateId) => {
    const persisted = readStoredDraftMeta();
    if (persisted) {
      let restored = persisted.snapshot;
      if (isValidTemplateId(requestedTemplateId) && requestedTemplateId !== restored.templateId) {
        restored = applyTemplateStyling(restored, requestedTemplateId);
      }
      set({
        ...restored,
        elements: flattenElements(restored.pages),
        isDirty: false,
        cloudDirty: false,
        draftSessionId: get().draftSessionId + 1,
        lastSavedAt: persisted.savedAt,
        cloudLetterId: persisted.cloudLetterId,
        cloudVersion: persisted.cloudVersion,
        cloudUpdatedAt: persisted.cloudUpdatedAt,
        cloudSaveStatus: persisted.cloudLetterId ? 'saved' : 'idle',
        cloudSaveError: null,
        conflictLetter: null,
        past: [],
        future: [],
      });
      return true;
    }

    const templateId: TemplateId = isValidTemplateId(requestedTemplateId)
      ? requestedTemplateId
      : 'birthday';
    const fresh = createInitialSnapshot(templateId);
    set({
      ...fresh,
      elements: flattenElements(fresh.pages),
      isDirty: false,
      cloudDirty: false,
      draftSessionId: get().draftSessionId + 1,
      lastSavedAt: null,
      cloudLetterId: null,
      cloudVersion: null,
      cloudUpdatedAt: null,
      cloudSaveStatus: 'idle',
      cloudSaveError: null,
      conflictLetter: null,
      past: [],
      future: [],
    });
    return false;
  },

  hydrateFromCloudLetter: (letter) => {
    const templateId: TemplateId = isValidTemplateId(letter.templateType)
      ? letter.templateType
      : 'birthday';
    const parsedSnapshot =
      parsePersistedSnapshot({
        title: letter.title,
        templateId,
        recipientName: letter.recipientName,
        closingSignature: letter.content?.closingSignature,
        envelopeConfig: letter.envelopeConfig,
        environmentalEffect: letter.environmentalEffect,
        musicUrl: letter.musicUrl,
        pages: letter.content?.pages?.length
          ? letter.content.pages
          : createInitialSnapshot(templateId).pages,
        activePageId: letter.content?.activePageId,
        selectedElementId: letter.content?.selectedElementId,
      }) ?? createInitialSnapshot(templateId);

    const savedAt = letter.lastAutoSavedAt ?? letter.updatedAt;
    writeDraftToStorage(parsedSnapshot, savedAt, {
      cloudLetterId: letter.id,
      cloudVersion: letter.version,
      cloudUpdatedAt: letter.updatedAt,
    });

    set({
      ...parsedSnapshot,
      elements: flattenElements(parsedSnapshot.pages),
      isDirty: false,
      cloudDirty: false,
      editSeq: get().editSeq + 1,
      draftSessionId: get().draftSessionId + 1,
      lastSavedAt: savedAt,
      cloudLetterId: letter.id,
      cloudVersion: letter.version,
      cloudUpdatedAt: letter.updatedAt,
      cloudSaveStatus: 'saved',
      cloudSaveError: null,
      conflictLetter: null,
      past: [],
      future: [],
    });
  },

  setCloudSyncMeta: (patch) => set(patch),

  clearCloudBinding: () =>
    set({
      cloudLetterId: null,
      cloudVersion: null,
      cloudUpdatedAt: null,
      cloudSaveStatus: 'idle',
      cloudSaveError: null,
      conflictLetter: null,
      cloudDirty: false,
      draftSessionId: get().draftSessionId + 1,
    }),
}));

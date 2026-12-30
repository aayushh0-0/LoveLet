import { create } from 'zustand';
import { isBloomId, MAX_BLOOMS, MIN_BLOOMS, type BloomId } from '../data/blooms';
import { isGreeneryId, nextGreeneryId, type GreeneryId } from '../data/greenery';
import {
  clipGraphemes,
  MESSAGE_CHAR_LIMIT,
  RECIPIENT_NAME_CHAR_LIMIT,
  SENDER_NAME_CHAR_LIMIT,
} from '../data/textLimits';
import { LAYOUT_VERSION } from '../engine/arrangeBouquet';

export const MAKER_DRAFT_STORAGE_KEY = 'lovelet-bouquet-maker-v1';

export const MAKER_STEPS = ['blooms', 'arrange', 'card', 'preview'] as const;
export type MakerStep = (typeof MAKER_STEPS)[number];

export interface MakerDraft {
  version: 1;
  step: MakerStep;
  flowers: BloomId[];
  greenery: GreeneryId;
  seed: number;
  layoutVersion: number;
  recipient: string;
  message: string;
  sender: string;
  sharedId: string | null;
}

export interface MakerState extends MakerDraft {
  hydrated: boolean;
  storageWarning: string | null;
  hydrate: () => void;
  addFlower: (id: BloomId) => void;
  removeFlower: (id: BloomId) => void;
  clearFlowers: () => void;
  setStep: (step: MakerStep) => void;
  goNext: () => void;
  goBack: () => void;
  newArrangement: () => void;
  cycleGreenery: () => void;
  setRecipient: (value: string) => void;
  setMessage: (value: string) => void;
  setSender: (value: string) => void;
  markShared: (id: string) => void;
  resetDraft: () => void;
}

export function createDefaultDraft(): MakerDraft {
  return {
    version: 1,
    step: 'blooms',
    flowers: [],
    greenery: 'broad-leaves',
    seed: 1,
    layoutVersion: LAYOUT_VERSION,
    recipient: '',
    message: '',
    sender: '',
    sharedId: null,
  };
}

function isMakerStep(value: unknown): value is MakerStep {
  return typeof value === 'string' && (MAKER_STEPS as readonly string[]).includes(value);
}

export function sanitizeDraft(value: unknown): MakerDraft | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  if (raw.version !== 1) return null;
  if (!Array.isArray(raw.flowers)) return null;
  const flowers = raw.flowers.filter((item): item is BloomId => typeof item === 'string' && isBloomId(item));
  if (flowers.length !== raw.flowers.length || flowers.length > MAX_BLOOMS) return null;
  if (typeof raw.greenery !== 'string' || !isGreeneryId(raw.greenery)) return null;
  if (typeof raw.seed !== 'number' || !Number.isFinite(raw.seed)) return null;
  if (typeof raw.layoutVersion !== 'number' || !Number.isFinite(raw.layoutVersion)) return null;
  if (typeof raw.recipient !== 'string' || typeof raw.message !== 'string' || typeof raw.sender !== 'string') {
    return null;
  }
  const step = isMakerStep(raw.step) ? raw.step : 'blooms';
  const safeStep = flowers.length >= MIN_BLOOMS ? step : 'blooms';
  return {
    version: 1,
    step: safeStep,
    flowers,
    greenery: raw.greenery,
    seed: Math.trunc(raw.seed),
    layoutVersion: Math.trunc(raw.layoutVersion) || LAYOUT_VERSION,
    recipient: clipGraphemes(raw.recipient, RECIPIENT_NAME_CHAR_LIMIT),
    message: clipGraphemes(raw.message, MESSAGE_CHAR_LIMIT),
    sender: clipGraphemes(raw.sender, SENDER_NAME_CHAR_LIMIT),
    sharedId: typeof raw.sharedId === 'string' ? raw.sharedId : null,
  };
}

function readStorage(): { draft: MakerDraft; warning: string | null } {
  try {
    const raw = window.localStorage.getItem(MAKER_DRAFT_STORAGE_KEY);
    if (!raw) return { draft: createDefaultDraft(), warning: null };
    const parsed = JSON.parse(raw) as unknown;
    const draft = sanitizeDraft(parsed);
    if (!draft) {
      return {
        draft: createDefaultDraft(),
        warning: 'Your saved bouquet could not be restored, so a fresh draft was started.',
      };
    }
    return { draft, warning: null };
  } catch {
    return {
      draft: createDefaultDraft(),
      warning: 'Bouquet drafts could not be read from this browser.',
    };
  }
}

function writeStorage(draft: MakerDraft): string | null {
  try {
    window.localStorage.setItem(MAKER_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    return null;
  } catch {
    return 'This browser could not save your bouquet draft.';
  }
}

function persist(state: MakerState): Pick<MakerState, 'storageWarning'> {
  const draft: MakerDraft = {
    version: 1,
    step: state.step,
    flowers: state.flowers,
    greenery: state.greenery,
    seed: state.seed,
    layoutVersion: state.layoutVersion,
    recipient: state.recipient,
    message: state.message,
    sender: state.sender,
    sharedId: state.sharedId,
  };
  return { storageWarning: writeStorage(draft) };
}

function canEnter(step: MakerStep, flowers: BloomId[]): boolean {
  if (step === 'blooms') return true;
  return flowers.length >= MIN_BLOOMS && flowers.length <= MAX_BLOOMS;
}

const NEXT_STEP: Record<MakerStep, MakerStep | null> = {
  blooms: 'arrange',
  arrange: 'card',
  card: 'preview',
  preview: null,
};

const PREV_STEP: Record<MakerStep, MakerStep | null> = {
  blooms: null,
  arrange: 'blooms',
  card: 'arrange',
  preview: 'card',
};

export const useMakerStore = create<MakerState>((set, get) => ({
  ...createDefaultDraft(),
  hydrated: false,
  storageWarning: null,
  hydrate: () => {
    const { draft, warning } = readStorage();
    set({ ...draft, hydrated: true, storageWarning: warning });
  },
  addFlower: (id) => {
    const state = get();
    if (state.flowers.length >= MAX_BLOOMS) return;
    set((current) => {
      const next = { ...current, flowers: [...current.flowers, id] };
      return { flowers: next.flowers, ...persist(next) };
    });
  },
  removeFlower: (id) => {
    set((current) => {
      const index = [...current.flowers].reverse().findIndex((flower) => flower === id);
      if (index < 0) return current;
      const actual = current.flowers.length - 1 - index;
      const flowers = current.flowers.filter((_, flowerIndex) => flowerIndex !== actual);
      const step = flowers.length >= MIN_BLOOMS ? current.step : 'blooms';
      const next = { ...current, flowers, step };
      return { flowers, step, ...persist(next) };
    });
  },
  clearFlowers: () => {
    set((current) => {
      const next = { ...current, flowers: [], step: 'blooms' as const };
      return { flowers: [], step: 'blooms', ...persist(next) };
    });
  },
  setStep: (step) => {
    const state = get();
    if (!canEnter(step, state.flowers)) return;
    set((current) => {
      const next = { ...current, step };
      return { step, ...persist(next) };
    });
  },
  goNext: () => {
    const state = get();
    const nextStep = NEXT_STEP[state.step];
    if (!nextStep || !canEnter(nextStep, state.flowers)) return;
    get().setStep(nextStep);
  },
  goBack: () => {
    const state = get();
    const previous = PREV_STEP[state.step];
    if (!previous) return;
    get().setStep(previous);
  },
  newArrangement: () => {
    set((current) => {
      const next = { ...current, seed: current.seed + 1, layoutVersion: LAYOUT_VERSION };
      return { seed: next.seed, layoutVersion: next.layoutVersion, ...persist(next) };
    });
  },
  cycleGreenery: () => {
    set((current) => {
      const greenery = nextGreeneryId(current.greenery);
      const next = { ...current, greenery };
      return { greenery, ...persist(next) };
    });
  },
  setRecipient: (value) => {
    const recipient = clipGraphemes(value, RECIPIENT_NAME_CHAR_LIMIT);
    set((current) => {
      const next = { ...current, recipient };
      return { recipient, ...persist(next) };
    });
  },
  setMessage: (value) => {
    const message = clipGraphemes(value, MESSAGE_CHAR_LIMIT);
    set((current) => {
      const next = { ...current, message };
      return { message, ...persist(next) };
    });
  },
  setSender: (value) => {
    const sender = clipGraphemes(value, SENDER_NAME_CHAR_LIMIT);
    set((current) => {
      const next = { ...current, sender };
      return { sender, ...persist(next) };
    });
  },
  markShared: (id) => {
    set((current) => {
      const next = { ...current, sharedId: id };
      return { sharedId: id, ...persist(next) };
    });
  },
  resetDraft: () => {
    const draft = { ...createDefaultDraft(), seed: Date.now() % 100000 };
    writeStorage(draft);
    set({ ...draft, hydrated: true, storageWarning: null });
  },
}));

export function draftFromState(state: MakerState): MakerDraft {
  return {
    version: 1,
    step: state.step,
    flowers: state.flowers,
    greenery: state.greenery,
    seed: state.seed,
    layoutVersion: state.layoutVersion,
    recipient: state.recipient,
    message: state.message,
    sender: state.sender,
    sharedId: state.sharedId,
  };
}

import { beforeEach, describe, expect, it } from 'vitest';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../../../../stores/editor';
import {
  BOUQUET_DRAFT_STORAGE_KEY,
  MESSAGE_CHAR_LIMIT,
  RECIPIENT_NAME_CHAR_LIMIT,
  SENDER_NAME_CHAR_LIMIT,
  useBouquetStore,
} from '../bouquetStore';

describe('useBouquetStore Phase 4 — personalisation and wrapping', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
    useBouquetStore.getState().resetDraft();
  });

  it('updates wrapping and ribbon settings without disturbing flowers', () => {
    const flowerId = useBouquetStore.getState().addFlower('rose');

    useBouquetStore.getState().setWrappingId('blush-pink');
    useBouquetStore.getState().setRibbonStyleId('velvet-bow');
    useBouquetStore.getState().setRibbonFinish('velvet');
    useBouquetStore.getState().setBowStyle('trailing');
    useBouquetStore.getState().setRibbonColor('#C45C74');
    useBouquetStore.getState().setRibbonWidth(18);

    const state = useBouquetStore.getState();
    expect(state.wrappingId).toBe('blush-pink');
    expect(state.ribbonStyleId).toBe('velvet-bow');
    expect(state.ribbonFinish).toBe('velvet');
    expect(state.bowStyle).toBe('trailing');
    expect(state.ribbonColor).toBe('#C45C74');
    expect(state.ribbonWidth).toBe(18);
    expect(state.flowers).toHaveLength(1);
    expect(state.flowers[0]?.id).toBe(flowerId);
  });

  it('adds, moves, and removes decorations', () => {
    const id = useBouquetStore.getState().addDecoration('heart');
    expect(useBouquetStore.getState().decorations).toHaveLength(1);
    expect(useBouquetStore.getState().selectedDecorationId).toBe(id);

    useBouquetStore.getState().moveDecoration(id, 28, 64);
    expect(useBouquetStore.getState().decorations[0]).toMatchObject({
      id,
      type: 'heart',
      x: 28,
      y: 64,
    });

    useBouquetStore.getState().removeDecoration(id);
    expect(useBouquetStore.getState().decorations).toHaveLength(0);
    expect(useBouquetStore.getState().selectedDecorationId).toBeNull();
  });

  it('stores recipient, sender, and message within character limits', () => {
    useBouquetStore.getState().setRecipientName('A'.repeat(RECIPIENT_NAME_CHAR_LIMIT + 8));
    useBouquetStore.getState().setSenderName('B'.repeat(SENDER_NAME_CHAR_LIMIT + 8));
    useBouquetStore.getState().setMessage('C'.repeat(MESSAGE_CHAR_LIMIT + 12));

    expect(useBouquetStore.getState().recipientName).toHaveLength(RECIPIENT_NAME_CHAR_LIMIT);
    expect(useBouquetStore.getState().senderName).toHaveLength(SENDER_NAME_CHAR_LIMIT);
    expect(useBouquetStore.getState().message).toHaveLength(MESSAGE_CHAR_LIMIT);
  });

  it('persists wrapping, ribbon, decorations, and personal details without touching letter drafts', () => {
    useEditorStore.getState().setTitle('A letter for Maya');
    useEditorStore.getState().saveDraftToStorage();

    useBouquetStore.getState().addFlower('tulip');
    useBouquetStore.getState().setWrappingId('sage-botanical');
    useBouquetStore.getState().setRibbonColor('#3F7A4A');
    useBouquetStore.getState().setRibbonWidth(14);
    useBouquetStore.getState().addDecoration('gold-accent');
    useBouquetStore.getState().setRecipientName('Clara');
    useBouquetStore.getState().setSenderName('Julian');
    useBouquetStore.getState().setMessage('For you, always.');
    useBouquetStore.getState().saveDraftToStorage();

    const bouquetDraft = window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY) ?? '';
    expect(bouquetDraft).toContain('sage-botanical');
    expect(bouquetDraft).toContain('#3F7A4A');
    expect(bouquetDraft).toContain('gold-accent');
    expect(bouquetDraft).toContain('Clara');
    expect(bouquetDraft).toContain('Julian');
    expect(bouquetDraft).toContain('For you, always.');
    expect(bouquetDraft).toContain('tulip');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain('A letter for Maya');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).not.toContain('sage-botanical');

    useBouquetStore.getState().resetDraft();
    expect(useBouquetStore.getState().wrappingId).not.toBe('sage-botanical');
    expect(useBouquetStore.getState().flowers).toHaveLength(0);

    useBouquetStore.getState().hydrateDraftFromStorage();
    const restored = useBouquetStore.getState();
    expect(restored.wrappingId).toBe('sage-botanical');
    expect(restored.ribbonColor).toBe('#3F7A4A');
    expect(restored.ribbonWidth).toBe(14);
    expect(restored.decorations[0]?.type).toBe('gold-accent');
    expect(restored.recipientName).toBe('Clara');
    expect(restored.senderName).toBe('Julian');
    expect(restored.message).toBe('For you, always.');
    expect(restored.flowers[0]?.type).toBe('tulip');
    expect(useEditorStore.getState().title).toBe('A letter for Maya');
  });
});

import { useEffect } from 'react';
import { useEditorStore } from '../stores/editor';

export function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) {
    return false;
  }
  const tagName = target.tagName.toLowerCase();
  if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
    return true;
  }
  if (target.isContentEditable || target.getAttribute('contenteditable') === 'true') {
    return true;
  }
  return Boolean(target.closest('[contenteditable="true"]'));
}

export function handleEditorShortcutKeyDown(
  event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'target' | 'preventDefault'>,
  undo: () => void,
  redo: () => void,
  stickerHandlers?: {
    hasSelectedSticker: boolean;
    onDeleteSelectedSticker: () => void;
    onDeselectSticker: () => void;
  }
): boolean {
  if (isEditableElement(event.target)) {
    return false;
  }

  if (!event.metaKey && !event.ctrlKey && !event.altKey && stickerHandlers?.hasSelectedSticker) {
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      stickerHandlers.onDeleteSelectedSticker();
      return true;
    }
    if (event.key === 'Escape') {
      stickerHandlers.onDeselectSticker();
      return true;
    }
  }

  const hasModifier = (event.metaKey || event.ctrlKey) && !event.altKey;
  if (!hasModifier) {
    return false;
  }

  if (event.key.toLowerCase() === 'z') {
    event.preventDefault();
    if (event.shiftKey) {
      redo();
    } else {
      undo();
    }
    return true;
  }

  return false;
}

export function useEditorShortcuts(): void {
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const removeElement = useEditorStore((state) => state.removeElement);
  const selectElement = useEditorStore((state) => state.selectElement);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const state = useEditorStore.getState();
      const activePage = state.pages.find((p) => p.id === state.activePageId);
      const selectedSticker = activePage?.elements.find(
        (el) => el.id === state.selectedElementId && el.type === 'sticker'
      );

      handleEditorShortcutKeyDown(event, undo, redo, {
        hasSelectedSticker: Boolean(selectedSticker),
        onDeleteSelectedSticker: () => {
          if (selectedSticker) {
            removeElement(selectedSticker.id);
          }
        },
        onDeselectSticker: () => selectElement(null),
      });
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [undo, redo, removeElement, selectElement]);
}

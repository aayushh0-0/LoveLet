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
  redo: () => void
): boolean {
  if (isEditableElement(event.target)) {
    return false;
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

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      handleEditorShortcutKeyDown(event, undo, redo);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [undo, redo]);
}

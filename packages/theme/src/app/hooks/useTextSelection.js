import {useEffect, useState} from 'react';

// Touch selections change while the reader drags the native handles and end
// without a pointer event, so a selection counts once it stops changing.
const SETTLE_DELAY = 250;

// Returns a copy of the current text selection when it lies inside contentRef,
// or null when nothing usable is selected.
export default function useTextSelection(contentRef, controlsRef) {
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    let timer = 0;
    let mousePressed = false;

    const evaluate = () => {
      const current = document.getSelection();
      const content = contentRef.current;
      if (!content || !current || current.rangeCount === 0 || current.isCollapsed) {
        setSelection(null);
        return;
      }
      const range = current.getRangeAt(0);
      const inside = content.contains(range.commonAncestorContainer);
      setSelection(inside && current.toString().trim() ? range.cloneRange() : null);
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (!mousePressed) timer = window.setTimeout(evaluate, SETTLE_DELAY);
    };
    // A mouse drag is finished on release, so show the button without waiting.
    const handlePointerDown = (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      if (controlsRef.current?.contains(event.target)) return;
      mousePressed = true;
    };
    const handlePointerUp = () => {
      if (!mousePressed) return;
      mousePressed = false;
      window.clearTimeout(timer);
      timer = window.setTimeout(evaluate, 0);
    };

    document.addEventListener('selectionchange', schedule);
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('pointerup', handlePointerUp, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('selectionchange', schedule);
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('pointerup', handlePointerUp, true);
    };
  }, [contentRef, controlsRef]);

  return selection;
}

import {useEffect, useState} from 'react';
import {UNBOUNDED, intersectRect, toLineBoxes} from '../logic/comment-boxes.js';

// Text inside a scrolling block (code, wide tables) must not be drawn outside it.
function clipRectOf(element, root, cache) {
  if (!element || element === root || !root.contains(element)) return UNBOUNDED;
  if (cache.has(element)) return cache.get(element);
  const parentClip = clipRectOf(element.parentElement, root, cache);
  const style = window.getComputedStyle(element);
  const clips = style.overflowX !== 'visible' || style.overflowY !== 'visible';
  const clip =
    parentClip && clips ? intersectRect(parentClip, element.getBoundingClientRect()) : parentClip;
  cache.set(element, clip);
  return clip;
}

function textNodesIn(range) {
  const ancestor = range.commonAncestorContainer;
  if (ancestor.nodeType === Node.TEXT_NODE) return [ancestor];
  const walker = document.createTreeWalker(ancestor, NodeFilter.SHOW_TEXT);
  const nodes = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (range.intersectsNode(node)) nodes.push(node);
  }
  return nodes;
}

// Range.getClientRects() also returns whole element boxes for fully selected
// paragraphs, so measure each selected text fragment instead.
function textRects(range, root, cache) {
  const rects = [];
  for (const node of textNodesIn(range)) {
    if (!node.textContent.trim()) continue;
    const clip = clipRectOf(node.parentElement, root, cache);
    if (!clip) continue;
    const part = document.createRange();
    part.selectNodeContents(node);
    if (node === range.startContainer) part.setStart(node, range.startOffset);
    if (node === range.endContainer) part.setEnd(node, range.endOffset);
    for (const rect of part.getClientRects()) {
      const visible = intersectRect(rect, clip);
      if (visible) rects.push(visible);
    }
  }
  return rects;
}

// Measures each entry's range as boxes relative to rootRef. Boxes live inside
// rootRef, so page scrolling moves them with the text; layout changes re-measure.
export default function useHighlightBoxes(rootRef, entries) {
  const [boxes, setBoxes] = useState({});

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let active = true;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (!active) return;
      const origin = root.getBoundingClientRect();
      const cache = new Map();
      const next = {};
      for (const {key, range} of entries) {
        next[key] = toLineBoxes(textRects(range, root, cache), origin);
      }
      setBoxes(next);
    };
    const schedule = () => {
      if (active && !frame) frame = window.requestAnimationFrame(measure);
    };

    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    root.addEventListener('scroll', schedule, {capture: true, passive: true});
    window.addEventListener('resize', schedule);
    document.fonts?.ready.then(schedule);
    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener('scroll', schedule, {capture: true});
      window.removeEventListener('resize', schedule);
    };
  }, [rootRef, entries]);

  return boxes;
}

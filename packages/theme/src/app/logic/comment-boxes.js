// Geometry for document comment highlights. Rects use viewport coordinates
// ({left, top, right, bottom}); boxes are relative to the comment layer.

export const UNBOUNDED = {left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity};

export function intersectRect(first, second) {
  const left = Math.max(first.left, second.left);
  const top = Math.max(first.top, second.top);
  const right = Math.min(first.right, second.right);
  const bottom = Math.min(first.bottom, second.bottom);
  return right > left && bottom > top ? {left, top, right, bottom} : null;
}

function sameLine(first, second) {
  const overlap = Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
  const smallerHeight = Math.min(first.bottom - first.top, second.bottom - second.top);
  return overlap >= smallerHeight / 2;
}

// Inline text produces one rect per text fragment. Fragments on the same line
// that touch become one box, while separate cells or columns stay apart.
export function toLineBoxes(rects, origin, gap = 2) {
  const boxes = rects
    .filter((rect) => rect.right - rect.left >= 1 && rect.bottom - rect.top >= 1)
    .map((rect) => ({
      left: rect.left - origin.left,
      top: rect.top - origin.top,
      right: rect.right - origin.left,
      bottom: rect.bottom - origin.top,
    }))
    .sort((first, second) => first.top - second.top || first.left - second.left);
  const lines = [];
  for (const box of boxes) {
    const line = lines.find((candidate) => sameLine(candidate.bounds, box));
    if (line) {
      line.boxes.push(box);
      line.bounds.top = Math.min(line.bounds.top, box.top);
      line.bounds.bottom = Math.max(line.bounds.bottom, box.bottom);
    } else {
      lines.push({bounds: {top: box.top, bottom: box.bottom}, boxes: [box]});
    }
  }
  const merged = [];
  for (const line of lines) {
    const sorted = line.boxes.sort((first, second) => first.left - second.left);
    let current = {...sorted[0]};
    for (const box of sorted.slice(1)) {
      if (box.left <= current.right + gap) {
        current.right = Math.max(current.right, box.right);
        current.top = Math.min(current.top, box.top);
        current.bottom = Math.max(current.bottom, box.bottom);
      } else {
        merged.push(current);
        current = {...box};
      }
    }
    merged.push(current);
  }
  return merged.sort((first, second) => first.top - second.top || first.left - second.left);
}

// Controls open just below the end of the highlighted text.
export function anchorBelow(boxes) {
  const last = boxes?.at(-1);
  return last ? {x: last.right, y: last.bottom} : null;
}

// keys are checked in order, so pass the newest comment first.
export function findBoxOwner(boxesByKey, keys, point, tolerance = 2) {
  return (
    keys.find((key) =>
      (boxesByKey[key] ?? []).some(
        (box) =>
          point.x >= box.left - tolerance &&
          point.x <= box.right + tolerance &&
          point.y >= box.top - tolerance &&
          point.y <= box.bottom + tolerance,
      ),
    ) ?? null
  );
}

// Controls read their position from CSS variables so the stylesheet can keep
// them inside the document column.
export function anchorStyle(anchor) {
  return {'--comment-anchor-x': `${anchor.x}px`, '--comment-anchor-y': `${anchor.y}px`};
}

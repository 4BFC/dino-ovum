// A saved comment points at its text with the text itself, so it can be found
// again after a reload: the selected text and a little of what surrounds it.
const CONTEXT_LENGTH = 32;

export function anchorAt(text, start, end) {
  return {
    exact: text.slice(start, end),
    prefix: Array.from(text.slice(0, start)).slice(-CONTEXT_LENGTH).join(''),
    suffix: Array.from(text.slice(end)).slice(0, CONTEXT_LENGTH).join(''),
  };
}

// Where the anchored text starts, or -1. The surrounding text decides between
// repeats; when the document changed around it, a single match is still used.
export function findAnchor(text, anchor) {
  const {exact, prefix = '', suffix = ''} = anchor ?? {};
  if (!exact) return -1;
  const matches = [];
  for (let at = text.indexOf(exact); at !== -1; at = text.indexOf(exact, at + 1)) {
    matches.push(at);
  }
  const inContext = matches.filter(
    (at) => text.slice(0, at).endsWith(prefix) && text.startsWith(suffix, at + exact.length),
  );
  if (inContext.length === 1) return inContext[0];
  return matches.length === 1 ? matches[0] : -1;
}

function textOffset(root, container, offset) {
  const before = root.ownerDocument.createRange();
  before.selectNodeContents(root);
  before.setEnd(container, offset);
  return before.toString().length;
}

export function rangeToAnchor(root, range) {
  return anchorAt(
    root.textContent,
    textOffset(root, range.startContainer, range.startOffset),
    textOffset(root, range.endContainer, range.endOffset),
  );
}

// The range of the anchored text in root, or null when it is not there (yet).
export function anchorToRange(root, anchor) {
  const start = findAnchor(root.textContent, anchor);
  if (start === -1) return null;
  const end = start + anchor.exact.length;
  const range = root.ownerDocument.createRange();
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let position = 0;
  let started = false;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const next = position + node.length;
    if (!started && start < next) {
      range.setStart(node, start - position);
      started = true;
    }
    if (started && end <= next) {
      range.setEnd(node, end - position);
      return range;
    }
    position = next;
  }
  return null;
}

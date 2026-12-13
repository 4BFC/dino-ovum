// Range.START_TO_START, written out so the order can be checked outside a browser.
const START_TO_START = 0;

// Selected text keeps the line breaks between paragraphs and cells; the list
// shows it on one line.
export function commentQuote(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function compareStart(first, second) {
  try {
    return first.range.compareBoundaryPoints(START_TO_START, second.range);
  } catch {
    // A range whose text has left the page has no place in the order.
    return 0;
  }
}

// The list follows the reading order of the document, not the writing order.
export function inDocumentOrder(comments) {
  return [...comments].sort(
    (first, second) =>
      compareStart(first, second) ||
      String(first.id).localeCompare(String(second.id), undefined, {numeric: true}),
  );
}

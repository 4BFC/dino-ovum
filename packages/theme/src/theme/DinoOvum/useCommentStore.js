// Where document comments are kept. By default nothing is kept: comments stay
// on the page until it is reloaded or left. A site that keeps comments wraps
// this hook and returns a store; see docs/configuration.md.
//
// store.load()                -> Promise<[{id, text, anchor}]>
// store.save({text, anchor})  -> Promise<{id}>
// store.remove(id)            -> Promise (optional; without it saved comments cannot be deleted)
//
// anchor is {exact, prefix, suffix}: the selected text and up to 32 characters
// of the document text before and after it.
export default function useCommentStore() {
  return null;
}

import {createContext, useContext, useMemo, useState} from 'react';
import {useLocation} from '@docusaurus/router';

// The document that owns the comments publishes them here, so the top bar
// button and the drawer beside the document can show them.
const PublishContext = createContext(() => {});
const CommentDrawerContext = createContext(null);

export function CommentDrawerProvider({children}) {
  const {pathname} = useLocation();
  // {comments, openComment} from the document on screen, or null on other pages.
  const [page, setPage] = useState(null);
  const [open, setOpen] = useState(false);
  // Comments belong to one document, so the drawer closes when the page changes.
  const [drawerPath, setDrawerPath] = useState(pathname);
  if (drawerPath !== pathname) {
    setDrawerPath(pathname);
    setOpen(false);
  }
  const value = useMemo(() => ({page, open, setOpen}), [page, open]);
  return (
    <PublishContext.Provider value={setPage}>
      <CommentDrawerContext.Provider value={value}>{children}</CommentDrawerContext.Provider>
    </PublishContext.Provider>
  );
}

// Separate from the drawer state so publishing does not re-render the document.
export const usePublishComments = () => useContext(PublishContext);
export const useCommentDrawer = () => useContext(CommentDrawerContext);

import {useMemo} from 'react';
import {useWindowSize} from '@docusaurus/theme-common';
import Translate, {translate} from '@docusaurus/Translate';
import {inDocumentOrder} from '../../logic/comment-list.js';
import {useCommentDrawer} from '../../providers/CommentDrawer.jsx';
import styles from '../../styles/components/comments/CommentDrawer.module.scss';

export const COMMENT_DRAWER_ID = 'document-comment-drawer';

// The comments of the document on screen. It opens like the library
// navigation from the other side: beside the document on wide screens and
// over it on narrow ones.
export default function CommentDrawer() {
  const {page, open, setOpen} = useCommentDrawer();
  const isMobile = useWindowSize() === 'mobile';
  const comments = useMemo(() => (page ? inDocumentOrder(page.comments) : []), [page]);
  if (!page) return null;

  const title = translate({id: 'docnest.comments.title', message: 'Comments on this page'});
  const closeLabel = translate({id: 'docnest.comments.close', message: 'Close'});
  const choose = (id) => {
    // Over the document the drawer would hide the highlight it scrolls to.
    if (isMobile) setOpen(false);
    page.openComment(id);
  };

  return (
    <>
      <div
        className={styles.backdrop}
        data-open={open}
        aria-hidden="true"
        onClick={() => setOpen(false)}
      />
      <aside
        id={COMMENT_DRAWER_ID}
        className={styles.drawer}
        data-open={open}
        inert={!open}
        aria-hidden={!open || undefined}
        aria-label={title}
      >
        <div className={styles.panel}>
          <div className={styles.header}>
            <h2 className={styles.title}>
              {title}
              <span className={styles.count}>{comments.length}</span>
            </h2>
            <button
              type="button"
              className={`clean-btn ${styles.close}`}
              aria-label={closeLabel}
              title={closeLabel}
              onClick={() => setOpen(false)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {comments.length === 0 ? (
            <p className={styles.empty}>
              <Translate id="docnest.comments.empty">
                Select text in the document to add a comment.
              </Translate>
            </p>
          ) : (
            <ol className={styles.list}>
              {comments.map((comment) => (
                <li key={comment.id}>
                  <button
                    type="button"
                    className={styles.item}
                    onClick={() => choose(comment.id)}
                  >
                    <span className={styles.quote}>{comment.quote}</span>
                    <span className={styles.text}>{comment.text}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          {page.loadFailed && (
            <p
              className={styles.notice}
              role="alert"
            >
              <Translate id="docnest.comments.loadFailed">
                Saved comments could not be loaded.
              </Translate>
            </p>
          )}
          {!page.saved && (
            <p className={styles.notice}>
              <Translate id="docnest.comments.notice">
                Comments disappear when you reload or leave this page.
              </Translate>
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

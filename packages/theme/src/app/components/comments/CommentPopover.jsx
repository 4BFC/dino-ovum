import Translate, {translate} from '@docusaurus/Translate';
import {anchorStyle} from '../../logic/comment-boxes.js';
import styles from '../../styles/components/comments/DocumentComments.module.scss';

// compose: write a new comment for the selected text. view: read or delete one.
// saved: the site keeps comments, so they do not disappear on reload.
// onDelete is left out when the comment cannot be deleted.
export default function CommentPopover({
  anchor,
  mode,
  text,
  draft,
  saved,
  busy,
  failure,
  onDraftChange,
  onSave,
  onDelete,
  onClose,
}) {
  const label = translate({id: 'docnest.comments.label', message: 'Comment'});
  const failureMessage =
    failure === 'save' ? (
      <Translate id="docnest.comments.saveFailed">The comment could not be saved.</Translate>
    ) : failure === 'delete' ? (
      <Translate id="docnest.comments.deleteFailed">The comment could not be deleted.</Translate>
    ) : null;
  return (
    <div
      role="dialog"
      aria-label={label}
      className={styles.popover}
      style={anchorStyle(anchor)}
    >
      {mode === 'compose' ? (
        <>
          <textarea
            className={styles.input}
            value={draft}
            aria-label={label}
            placeholder={translate({
              id: 'docnest.comments.placeholder',
              message: 'Write a comment',
            })}
            autoFocus
            disabled={busy}
            onChange={(event) => onDraftChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                onSave();
              }
            }}
          />
          {failureMessage ? (
            <p
              className={styles.notice}
              role="alert"
            >
              {failureMessage}
            </p>
          ) : (
            !saved && (
              <p className={styles.notice}>
                <Translate id="docnest.comments.notice">
                  Comments disappear when you reload or leave this page.
                </Translate>
              </p>
            )
          )}
          <div className={styles.actions}>
            <button
              type="button"
              className="button button--secondary button--sm"
              onClick={onClose}
            >
              <Translate id="docnest.comments.cancel">Cancel</Translate>
            </button>
            <button
              type="button"
              className="button button--primary button--sm"
              disabled={!draft.trim() || busy}
              onClick={onSave}
            >
              <Translate id="docnest.comments.save">Add</Translate>
            </button>
          </div>
        </>
      ) : (
        <>
          <p className={styles.text}>{text}</p>
          {failureMessage && (
            <p
              className={styles.notice}
              role="alert"
            >
              {failureMessage}
            </p>
          )}
          <div className={styles.actions}>
            {onDelete && (
              <button
                type="button"
                className="button button--secondary button--sm"
                disabled={busy}
                onClick={onDelete}
              >
                <Translate id="docnest.comments.delete">Delete</Translate>
              </button>
            )}
            <button
              type="button"
              className="button button--primary button--sm"
              onClick={onClose}
            >
              <Translate id="docnest.comments.close">Close</Translate>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

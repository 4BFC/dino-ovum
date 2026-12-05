import Translate, {translate} from '@docusaurus/Translate';
import {anchorStyle} from '../../logic/comment-boxes.js';
import styles from '../../styles/components/comments/DocumentComments.module.scss';

// compose: write a new comment for the selected text. view: read or delete one.
export default function CommentPopover({
  anchor,
  mode,
  text,
  draft,
  onDraftChange,
  onSave,
  onDelete,
  onClose,
}) {
  const label = translate({id: 'docnest.comments.label', message: 'Comment'});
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
            onChange={(event) => onDraftChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                onSave();
              }
            }}
          />
          <p className={styles.notice}>
            <Translate id="docnest.comments.notice">
              Comments disappear when you reload or leave this page.
            </Translate>
          </p>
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
              disabled={!draft.trim()}
              onClick={onSave}
            >
              <Translate id="docnest.comments.save">Add</Translate>
            </button>
          </div>
        </>
      ) : (
        <>
          <p className={styles.text}>{text}</p>
          <div className={styles.actions}>
            <button
              type="button"
              className="button button--secondary button--sm"
              onClick={onDelete}
            >
              <Translate id="docnest.comments.delete">Delete</Translate>
            </button>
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

import Translate, {translate} from '@docusaurus/Translate';
import {anchorStyle} from '../../logic/comment-boxes.js';
import styles from '../../styles/components/comments/DocumentComments.module.scss';

// compose: write a new comment for the selected text. edit: change one.
// view: read one, then edit or delete it.
// saved: the site keeps comments, so they do not disappear on reload.
// canEdit, canDelete: false when the site's store does not support the action;
// the button stays visible but disabled.
export default function CommentPopover({
  anchor,
  mode,
  text,
  draft,
  saved,
  busy,
  canEdit,
  canDelete,
  onDraftChange,
  onSave,
  onEdit,
  onDelete,
  onClose,
}) {
  const label = translate({id: 'docnest.comments.label', message: 'Comment'});
  const writing = mode === 'compose' || mode === 'edit';
  return (
    <div
      role="dialog"
      aria-label={label}
      className={styles.popover}
      style={anchorStyle(anchor)}
    >
      {writing ? (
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
          {!saved && (
            <p className={styles.notice}>
              <Translate id="docnest.comments.notice">
                Comments disappear when you reload or leave this page.
              </Translate>
            </p>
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
              disabled={!draft.trim() || busy || (mode === 'edit' && draft.trim() === text)}
              onClick={onSave}
            >
              {mode === 'edit' ? (
                <Translate id="docnest.comments.update">Save</Translate>
              ) : (
                <Translate id="docnest.comments.save">Add</Translate>
              )}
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
              disabled={busy || !canEdit}
              onClick={onEdit}
            >
              <Translate id="docnest.comments.edit">Edit</Translate>
            </button>
            <button
              type="button"
              className="button button--secondary button--sm"
              disabled={busy || !canDelete}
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

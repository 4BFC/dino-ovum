import {useEffect} from 'react';
import {createPortal} from 'react-dom';
import Translate from '@docusaurus/Translate';
import styles from '../../styles/components/comments/CommentToast.module.scss';

// Matches the animation length in CommentToast.module.scss.
const VISIBLE_FOR = 4000;

const MESSAGES = {
  load: <Translate id="docnest.comments.loadFailed">Saved comments could not be loaded.</Translate>,
  save: <Translate id="docnest.comments.saveFailed">The comment could not be saved.</Translate>,
  update: (
    <Translate id="docnest.comments.updateFailed">The comment could not be updated.</Translate>
  ),
  delete: (
    <Translate id="docnest.comments.deleteFailed">The comment could not be deleted.</Translate>
  ),
};

// A short message at the bottom of the screen that goes away on its own.
// toast is {key, failure}; a new key shows the message again.
export default function CommentToast({toast, onDone}) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onDone, VISIBLE_FOR);
    return () => clearTimeout(timer);
  }, [toast, onDone]);

  if (!toast) return null;
  return createPortal(
    <div
      key={toast.key}
      role="alert"
      className={styles.toast}
    >
      {MESSAGES[toast.failure]}
    </div>,
    document.body,
  );
}

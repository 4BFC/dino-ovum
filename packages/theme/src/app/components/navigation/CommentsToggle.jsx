import {translate} from '@docusaurus/Translate';
import {COMMENT_DRAWER_ID} from '../comments/CommentDrawer.jsx';
import {useCommentDrawer} from '../../providers/CommentDrawer.jsx';
import styles from '../../styles/components/navigation/NavigationControls.module.scss';

export default function CommentsToggle({mobile = false}) {
  const {page, open, setOpen} = useCommentDrawer();
  // Shown only on documents, and kept in the top bar at every viewport size.
  if (mobile || !page) return null;

  const count = page.comments.length;
  const label = open
    ? translate({id: 'docnest.comments.hide', message: 'Hide comments'})
    : translate({id: 'docnest.comments.show', message: 'Show comments'});
  return (
    <button
      type="button"
      className={`clean-btn ${styles.control} ${styles['comments-toggle']}`}
      aria-label={count ? `${label} (${count})` : label}
      title={label}
      aria-expanded={open}
      aria-controls={COMMENT_DRAWER_ID}
      onClick={() => setOpen((shown) => !shown)}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-8l-5 4v-4H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5Z" />
        <path d="M8 9h8M8 12h5" />
      </svg>
      {count > 0 && (
        <span
          className={styles.badge}
          aria-hidden="true"
        >
          {count}
        </span>
      )}
    </button>
  );
}

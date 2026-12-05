import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import useHighlightBoxes from '../../hooks/useHighlightBoxes.js';
import useTextSelection from '../../hooks/useTextSelection.js';
import {anchorBelow, findBoxOwner} from '../../logic/comment-boxes.js';
import {commentQuote} from '../../logic/comment-list.js';
import {usePublishComments} from '../../providers/CommentDrawer.jsx';
import CommentButton from './CommentButton.jsx';
import CommentPopover from './CommentPopover.jsx';
import HighlightLayer from './HighlightLayer.jsx';
import styles from '../../styles/components/comments/DocumentComments.module.scss';

const SELECTION_KEY = 'selection';
const DRAFT_KEY = 'draft';
// A click on these keeps its normal behavior instead of opening a comment.
const INTERACTIVE = 'a, button, input, select, textarea, summary, label';

// Temporary comments on the document body. Comments live only in this
// component's state: nothing is sent, stored, or written to the Markdown source.
export default function DocumentComments({children}) {
  const rootRef = useRef(null);
  const contentRef = useRef(null);
  const controlsRef = useRef(null);
  const nextIdRef = useRef(1);
  const [comments, setComments] = useState([]);
  const [popover, setPopover] = useState(null);
  const [draft, setDraft] = useState('');
  const selection = useTextSelection(contentRef, controlsRef);
  const publish = usePublishComments();

  const entries = useMemo(
    () => [
      ...comments.map(({id, range}) => ({key: String(id), range})),
      ...(popover?.mode === 'compose' ? [{key: DRAFT_KEY, range: popover.range}] : []),
      ...(selection && !popover ? [{key: SELECTION_KEY, range: selection}] : []),
    ],
    [comments, popover, selection],
  );
  const boxes = useHighlightBoxes(rootRef, entries);

  useEffect(() => {
    if (!popover) return undefined;
    const close = () => {
      setPopover(null);
      setDraft('');
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') close();
    };
    // A written draft stays open until it is added or cancelled.
    const handlePointerDown = (event) => {
      if (controlsRef.current?.contains(event.target)) return;
      if (popover.mode === 'view' || !draft.trim()) close();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [popover, draft]);

  const startComment = () => {
    setPopover({mode: 'compose', range: selection});
    setDraft('');
    // The draft highlight replaces the native selection, which touch browsers
    // clear on their own once the text field takes focus.
    document.getSelection()?.removeAllRanges();
  };
  const saveComment = () => {
    const text = draft.trim();
    if (!text || popover?.mode !== 'compose') return;
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    const quote = commentQuote(popover.range.toString());
    setComments((current) => [...current, {id, range: popover.range, text, quote}]);
    setPopover(null);
    setDraft('');
  };
  const deleteComment = (id) => {
    setComments((current) => current.filter((comment) => comment.id !== id));
    setPopover(null);
  };
  const closePopover = () => {
    setPopover(null);
    setDraft('');
  };
  const openCommentAt = (event) => {
    if (popover?.mode === 'compose' || event.target.closest(INTERACTIVE)) return;
    // The click that ends a drag selection is not a click on a highlight.
    if (!document.getSelection()?.isCollapsed) return;
    const origin = rootRef.current.getBoundingClientRect();
    const newestFirst = comments.map(({id}) => String(id)).reverse();
    const key = findBoxOwner(boxes, newestFirst, {
      x: event.clientX - origin.left,
      y: event.clientY - origin.top,
    });
    if (key) setPopover({mode: 'view', id: Number(key)});
  };

  // Chosen in the drawer: bring the highlight into view and open it there.
  // A comment being written stays open, as it does for clicks on highlights.
  const composing = popover?.mode === 'compose';
  const openComment = useCallback(
    (id) => {
      if (composing) return;
      setPopover({mode: 'view', id});
      const highlight = rootRef.current?.querySelector(`[data-comment-key="${id}"]`);
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      highlight?.scrollIntoView({block: 'center', behavior: reduceMotion ? 'auto' : 'smooth'});
    },
    [composing],
  );

  // The top bar button and the drawer live outside this component.
  useEffect(() => {
    publish({comments, openComment});
    return () => publish(null);
  }, [publish, comments, openComment]);

  const viewing =
    popover?.mode === 'view' ? comments.find((comment) => comment.id === popover.id) : null;
  const highlights = [
    ...comments.map(({id}) => ({
      key: String(id),
      boxes: boxes[String(id)] ?? [],
      variant: viewing?.id === id ? 'active' : 'comment',
    })),
    ...(popover?.mode === 'compose'
      ? [{key: DRAFT_KEY, boxes: boxes[DRAFT_KEY] ?? [], variant: 'draft'}]
      : []),
  ];
  const buttonAnchor = selection && !popover ? anchorBelow(boxes[SELECTION_KEY]) : null;
  const popoverAnchor =
    popover?.mode === 'compose'
      ? anchorBelow(boxes[DRAFT_KEY])
      : viewing
        ? anchorBelow(boxes[String(viewing.id)])
        : null;

  return (
    <div
      ref={rootRef}
      className={styles.root}
    >
      <div
        ref={contentRef}
        onClick={openCommentAt}
      >
        {children}
      </div>
      <HighlightLayer highlights={highlights} />
      <div ref={controlsRef}>
        {buttonAnchor && (
          <CommentButton
            anchor={buttonAnchor}
            onClick={startComment}
          />
        )}
        {popoverAnchor && (
          <CommentPopover
            anchor={popoverAnchor}
            mode={popover.mode}
            text={viewing?.text}
            draft={draft}
            onDraftChange={setDraft}
            onSave={saveComment}
            onDelete={() => deleteComment(viewing.id)}
            onClose={closePopover}
          />
        )}
      </div>
    </div>
  );
}

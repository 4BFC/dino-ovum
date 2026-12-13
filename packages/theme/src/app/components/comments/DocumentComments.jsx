import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import useCommentStore from '@theme/DinoOvum/useCommentStore';
import useHighlightBoxes from '../../hooks/useHighlightBoxes.js';
import useTextSelection from '../../hooks/useTextSelection.js';
import {anchorToRange, rangeToAnchor} from '../../logic/comment-anchor.js';
import {anchorBelow, findBoxOwner} from '../../logic/comment-boxes.js';
import {commentQuote} from '../../logic/comment-list.js';
import {usePublishComments} from '../../providers/CommentDrawer.jsx';
import CommentButton from './CommentButton.jsx';
import CommentPopover from './CommentPopover.jsx';
import CommentToast from './CommentToast.jsx';
import HighlightLayer from './HighlightLayer.jsx';
import styles from '../../styles/components/comments/DocumentComments.module.scss';

const SELECTION_KEY = 'selection';
const DRAFT_KEY = 'draft';
// A click on these keeps its normal behavior instead of opening a comment.
const INTERACTIVE = 'a, button, input, select, textarea, summary, label';

// Comments on the document body. Without a store from useCommentStore they
// live only in this component's state. The Markdown source is never changed.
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
  const store = useCommentStore();
  // Saved comments whose text is not on the page yet, such as inside a diagram.
  const [unplaced, setUnplaced] = useState([]);
  // A failed request to the store, shown at the bottom of the screen for a moment.
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);
  const showFailure = useCallback(
    (failure) => setToast((current) => ({key: (current?.key ?? 0) + 1, failure})),
    [],
  );
  const hideToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!store) return undefined;
    let current = true;
    Promise.resolve()
      .then(() => store.load())
      .then((saved) => current && setUnplaced(saved ?? []))
      .catch(() => current && showFailure('load'));
    return () => {
      current = false;
    };
  }, [store, showFailure]);

  // Place saved comments on their text, again whenever the body changes.
  useEffect(() => {
    if (unplaced.length === 0) return undefined;
    const place = () => {
      const placed = [];
      const waiting = [];
      for (const comment of unplaced) {
        const range = anchorToRange(contentRef.current, comment.anchor);
        if (range) {
          placed.push({
            id: String(comment.id),
            range,
            text: comment.text,
            quote: commentQuote(comment.anchor.exact),
          });
        } else waiting.push(comment);
      }
      if (placed.length === 0) return;
      setComments((current) => [...current, ...placed]);
      setUnplaced(waiting);
    };
    const frame = requestAnimationFrame(place);
    const observer = new MutationObserver(place);
    observer.observe(contentRef.current, {childList: true, subtree: true, characterData: true});
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [unplaced]);

  const entries = useMemo(
    () => [
      ...comments.map(({id, range}) => ({key: id, range})),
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
  const saveComment = async () => {
    const text = draft.trim();
    if (!text || popover?.mode !== 'compose' || busy) return;
    const {range} = popover;
    let id = `local-${nextIdRef.current}`;
    nextIdRef.current += 1;
    if (store) {
      setBusy(true);
      try {
        ({id} = await store.save({text, anchor: rangeToAnchor(contentRef.current, range)}));
      } catch {
        // The draft stays open so it can be added again.
        showFailure('save');
        return;
      } finally {
        setBusy(false);
      }
    }
    const quote = commentQuote(range.toString());
    setComments((current) => [...current, {id: String(id), range, text, quote}]);
    setPopover(null);
    setDraft('');
  };
  // A saved comment can be deleted only when the store can remove it.
  const canDelete = !store || typeof store.remove === 'function';
  const deleteComment = async (id) => {
    if (busy) return;
    if (store) {
      setBusy(true);
      try {
        await store.remove(id);
      } catch {
        showFailure('delete');
        return;
      } finally {
        setBusy(false);
      }
    }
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
    if (key) setPopover({mode: 'view', id: key});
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
  const saved = Boolean(store);
  useEffect(() => {
    publish({comments, openComment, saved});
    return () => publish(null);
  }, [publish, comments, openComment, saved]);

  const viewing =
    popover?.mode === 'view' ? comments.find((comment) => comment.id === popover.id) : null;
  const highlights = [
    ...comments.map(({id}) => ({
      key: id,
      boxes: boxes[id] ?? [],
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
        ? anchorBelow(boxes[viewing.id])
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
            saved={saved}
            busy={busy}
            onSave={saveComment}
            onDelete={canDelete ? () => deleteComment(viewing.id) : undefined}
            onClose={closePopover}
          />
        )}
      </div>
      <CommentToast
        toast={toast}
        onDone={hideToast}
      />
    </div>
  );
}

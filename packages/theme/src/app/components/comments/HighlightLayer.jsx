import clsx from 'clsx';
import styles from '../../styles/components/comments/DocumentComments.module.scss';

// Boxes drawn over the document text. They ignore the pointer so the text,
// links, and new selections underneath keep working.
export default function HighlightLayer({highlights}) {
  return (
    <div
      className={styles.layer}
      aria-hidden="true"
    >
      {highlights.flatMap(({key, boxes, variant}) =>
        boxes.map((box, index) => (
          <span
            key={`${key}-${index}`}
            // The drawer scrolls to the first box of a comment.
            data-comment-key={key}
            className={clsx(styles.highlight, styles[`highlight-${variant}`])}
            style={{
              left: box.left,
              top: box.top,
              width: box.right - box.left,
              height: box.bottom - box.top,
            }}
          />
        )),
      )}
    </div>
  );
}

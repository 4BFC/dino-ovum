import clsx from 'clsx';
import Translate from '@docusaurus/Translate';
import {anchorStyle} from '../../logic/comment-boxes.js';
import styles from '../../styles/components/comments/DocumentComments.module.scss';

export default function CommentButton({anchor, onClick}) {
  return (
    <button
      type="button"
      className={clsx('button button--primary button--sm', styles['add-button'])}
      style={anchorStyle(anchor)}
      // Pressing the mouse here must not clear the text selection.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Translate id="docnest.comments.add">Add comment</Translate>
    </button>
  );
}

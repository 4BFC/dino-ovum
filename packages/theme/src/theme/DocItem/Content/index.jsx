import {useLocation} from '@docusaurus/router';
import {usePluginData} from '@docusaurus/useGlobalData';
import OriginalDocItemContent from '@theme-init/DocItem/Content';
import DocumentComments from '../../../app/components/comments/DocumentComments.jsx';

// The `comments` option adds temporary comments to the document body only.
export default function DocItemContent(props) {
  const {comments} = usePluginData('dino-ovum-theme') ?? {};
  const {pathname} = useLocation();
  if (!comments) return <OriginalDocItemContent {...props} />;
  return (
    // A new document starts without comments.
    <DocumentComments key={pathname}>
      <OriginalDocItemContent {...props} />
    </DocumentComments>
  );
}

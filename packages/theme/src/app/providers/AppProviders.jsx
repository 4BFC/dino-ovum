import {CommentDrawerProvider} from './CommentDrawer.jsx';
import {SidebarVisibilityProvider} from './SidebarVisibility.jsx';

export default function AppProviders({children}) {
  return (
    <SidebarVisibilityProvider>
      <CommentDrawerProvider>{children}</CommentDrawerProvider>
    </SidebarVisibilityProvider>
  );
}

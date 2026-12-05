import ComponentTypes from '@theme-init/NavbarItem/ComponentTypes';
import SidebarToggle from '../../app/components/navigation/SidebarToggle.jsx';
import RecentUpdatesLink from '../../app/components/navigation/RecentUpdatesLink.jsx';
import LanguageDropdown from '../../app/components/navigation/LanguageDropdown.jsx';
import CommentsToggle from '../../app/components/navigation/CommentsToggle.jsx';
import MoreMenu from '../../app/components/navigation/MoreMenu.jsx';

export default {
  ...ComponentTypes,
  'custom-sidebarToggle': SidebarToggle,
  'custom-comments': CommentsToggle,
  'custom-recentUpdates': RecentUpdatesLink,
  'custom-languageDropdown': LanguageDropdown,
  'custom-moreMenu': MoreMenu,
};

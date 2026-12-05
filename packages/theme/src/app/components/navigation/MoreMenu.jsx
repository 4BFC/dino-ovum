import {useEffect, useId, useRef, useState} from 'react';
import {useColorMode, useThemeConfig} from '@docusaurus/theme-common';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {translate} from '@docusaurus/Translate';
import IconLightMode from '@theme/Icon/LightMode';
import IconDarkMode from '@theme/Icon/DarkMode';
import useColorModeSwitch, {colorModeLabel} from '../../hooks/useColorModeSwitch.js';
import useLocaleLinks from '../../hooks/useLocaleLinks.js';
import RecentUpdatesLink from './RecentUpdatesLink.jsx';
import controls from '../../styles/components/navigation/NavigationControls.module.scss';
import styles from '../../styles/components/navigation/MoreMenu.module.scss';

// On narrow screens the top bar has no room for every control, so recent
// updates, the color mode, and the languages move into this menu.
export default function MoreMenu({mobile = false}) {
  const {
    navbar: {items},
    colorMode: {disableSwitch},
  } = useThemeConfig();
  const {colorMode, setColorMode} = useColorMode();
  const isBrowser = useIsBrowser();
  const toggleTheme = useColorModeSwitch(setColorMode);
  const localeLinks = useLocaleLinks();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const button = useRef(null);
  const id = useId();
  const label = translate({id: 'docnest.navigation.more', message: 'More'});

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);

  if (mobile) return null;

  // Only the controls this site shows in the top bar.
  const hasUpdates = items.some((item) => item.type === 'custom-recentUpdates');
  const hasLanguages =
    localeLinks.length > 1 && items.some((item) => item.type === 'custom-languageDropdown');
  const close = () => setOpen(false);

  return (
    <div
      className={`${styles.dropdown} ${controls['narrow-only']}`}
      ref={root}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          close();
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        className={`clean-btn ${controls.control}`}
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((shown) => !shown)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle
            cx="5"
            cy="12"
            r="1.8"
          />
          <circle
            cx="12"
            cy="12"
            r="1.8"
          />
          <circle
            cx="19"
            cy="12"
            r="1.8"
          />
        </svg>
      </button>
      <div
        id={id}
        className={styles.panel}
        hidden={!open}
      >
        <ul className="menu__list">
          {hasUpdates && (
            <RecentUpdatesLink
              mobile
              onClick={close}
            />
          )}
          {!disableSwitch && (
            <li className="menu__list-item">
              <button
                type="button"
                className={`clean-btn menu__link ${controls['menu-link']} ${styles.action}`}
                disabled={!isBrowser}
                onClick={toggleTheme}
              >
                <IconLightMode
                  className={controls['light-icon']}
                  width={20}
                  height={20}
                  aria-hidden="true"
                />
                <IconDarkMode
                  className={controls['dark-icon']}
                  width={20}
                  height={20}
                  aria-hidden="true"
                />
                <span>{colorModeLabel(colorMode)}</span>
              </button>
            </li>
          )}
        </ul>
        {hasLanguages && (
          <>
            <p className={styles.heading}>
              {translate({id: 'docnest.language.label', message: 'Change language'})}
            </p>
            <ul className="menu__list">
              {localeLinks.map((link) => (
                <li
                  key={link.locale}
                  className="menu__list-item"
                >
                  <a
                    className={`menu__link ${styles.language}`}
                    href={link.href}
                    lang={link.lang}
                    hrefLang={link.lang}
                    aria-current={link.current ? 'true' : undefined}
                  >
                    <span>{link.label}</span>
                    {link.current && <span aria-hidden="true">✓</span>}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

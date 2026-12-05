import {useEffect, useId, useRef, useState} from 'react';
import {translate} from '@docusaurus/Translate';
import IconLanguage from '@theme/Icon/Language';
import useLocaleLinks from '../../hooks/useLocaleLinks.js';
import controls from '../../styles/components/navigation/NavigationControls.module.scss';
import styles from '../../styles/components/navigation/LanguageDropdown.module.scss';

export default function LanguageDropdown({mobile = false}) {
  const localeLinks = useLocaleLinks();
  const current = localeLinks.find((link) => link.current);
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const button = useRef(null);
  const id = useId();
  const label = translate({id: 'docnest.language.label', message: 'Change language'});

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

  // The top bar keeps it above the narrow breakpoint; below, the More menu lists the languages.
  if (mobile) return null;

  return (
    <div
      className={`${styles.dropdown} ${controls['wide-only']}`}
      ref={root}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        className={`clean-btn ${controls.control} ${styles.trigger}`}
        title={label}
        aria-label={`${label}: ${current?.label}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => root.current?.querySelector('a')?.focus());
          }
        }}
      >
        <IconLanguage
          width={20}
          height={20}
          aria-hidden="true"
        />
        <svg
          width="8"
          height="8"
          viewBox="0 0 8 8"
          aria-hidden="true"
        >
          <path
            d="m1 2.5 3 3 3-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
      </button>
      <ul
        id={id}
        className={styles.options}
        hidden={!open}
        aria-label={label}
      >
        {localeLinks.map((link) => (
          <li key={link.locale}>
            <a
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
    </div>
  );
}

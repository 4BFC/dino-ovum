import styles from '../../styles/components/navigation/NavigationControls.module.scss';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {useColorMode} from '@docusaurus/theme-common';
import IconLightMode from '@theme/Icon/LightMode';
import IconDarkMode from '@theme/Icon/DarkMode';
import useColorModeSwitch, {colorModeLabel} from '../../hooks/useColorModeSwitch.js';

export default function ColorModeToggle({className, buttonClassName, onChange}) {
  const {colorMode} = useColorMode();
  const isBrowser = useIsBrowser();
  const toggleTheme = useColorModeSwitch(onChange);
  const label = colorModeLabel(colorMode);

  return (
    <div className={`${styles['theme-toggle']} ${className ?? ''}`}>
      <button
        type="button"
        className={`library-theme-toggle clean-btn ${styles.control} ${buttonClassName ?? ''}`}
        aria-label={label}
        title={label}
        disabled={!isBrowser}
        onClick={toggleTheme}
      >
        <IconLightMode
          className={styles['light-icon']}
          aria-hidden="true"
        />
        <IconDarkMode
          className={styles['dark-icon']}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}

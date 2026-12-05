import {useEffect, useRef} from 'react';
import {flushSync} from 'react-dom';
import {translate} from '@docusaurus/Translate';

// The label names the mode the button switches to.
export function colorModeLabel(colorMode) {
  return colorMode === 'dark'
    ? translate({id: 'docnest.theme.light', message: 'Switch to light mode'})
    : translate({id: 'docnest.theme.dark', message: 'Switch to dark mode'});
}

// Switches between light and dark, with a view transition where the browser
// supports one and motion is not reduced.
export default function useColorModeSwitch(onChange) {
  const transitionRef = useRef(null);

  useEffect(() => () => transitionRef.current?.skipTransition(), []);

  return function toggleTheme() {
    transitionRef.current?.skipTransition();
    // Read at update time so rapid clicks still alternate correctly.
    const updateTheme = () =>
      onChange(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

    if (
      !document.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      updateTheme();
      return;
    }

    const transition = document.startViewTransition(() => flushSync(updateTheme));
    transitionRef.current = transition;
    // Skipping an interrupted transition rejects ready, but still applies its update.
    transition.ready.catch(() => {});
    const clearTransition = () => {
      if (transitionRef.current === transition) transitionRef.current = null;
    };
    transition.finished.then(clearTransition, clearTransition);
  };
}

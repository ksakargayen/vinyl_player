import { useEffect, useRef } from 'react';

/** Space toggles play when nothing else has focus (as in the prototype). */
export function useKeys(toggle: () => void) {
  const ref = useRef(toggle);
  useEffect(() => {
    ref.current = toggle;
  }, [toggle]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' || e.target !== document.body) return;
      e.preventDefault();
      ref.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
}

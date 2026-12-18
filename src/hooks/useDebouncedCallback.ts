import { useEffect, useRef } from 'react';

/** Returns a function that calls `callback` once it hasn't been called for `delay` ms. */
export function useDebouncedCallback<T>(
  callback: (value: T) => void,
  delay: number,
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  return (value: T) => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => callback(value), delay);
  };
}

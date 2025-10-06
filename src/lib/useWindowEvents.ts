import { useCallback } from 'react';

/**
 * Hook for debounced window event listeners
 * Optimizes performance by debouncing expensive operations
 */
export function useWindowEvents() {
  const debouncedResize = useCallback(
    debounce((callback: () => void) => callback(), 100),
    []
  );

  const debouncedScroll = useCallback(
    debounce((callback: () => void) => callback(), 16), // ~60fps
    []
  );

  const addResizeListener = useCallback((callback: () => void) => {
    const handler = () => debouncedResize(callback);
    window.addEventListener('resize', handler, { passive: true });
    return () => window.removeEventListener('resize', handler);
  }, [debouncedResize]);

  const addScrollListener = useCallback((callback: () => void) => {
    const handler = () => debouncedScroll(callback);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, [debouncedScroll]);

  return {
    addResizeListener,
    addScrollListener,
  };
}

/**
 * Simple debounce utility
 */
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: number;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

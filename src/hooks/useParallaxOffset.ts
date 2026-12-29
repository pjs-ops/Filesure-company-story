import { useEffect, useState } from 'react';
import { prefersReducedMotion } from './useInViewReveal';

/**
 * Lightweight scroll-progress hook for subtle desktop parallax without external dependencies.
 * Returns 0 on mobile or when prefers-reduced-motion is enabled.
 */
export function useParallaxOffset(factor = 0.08): number {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (typeof window === 'undefined' || window.innerWidth < 1024) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setOffset(Math.min(48, window.scrollY * factor));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [factor]);

  return offset;
}

import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './useInViewReveal';

export function useCountUp(
  target: number | null | undefined,
  durationMs = 480
): number | null {
  const [displayValue, setDisplayValue] = useState<number | null>(
    target ?? null
  );
  const prevRef = useRef<number>(target ?? 0);

  useEffect(() => {
    if (target === null || target === undefined || !Number.isFinite(target)) {
      setDisplayValue(null);
      return;
    }

    if (prefersReducedMotion()) {
      prevRef.current = target;
      setDisplayValue(target);
      return;
    }

    const startValue = prevRef.current;
    const delta = target - startValue;
    if (Math.abs(delta) < 0.001) {
      setDisplayValue(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + delta * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
        setDisplayValue(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return displayValue;
}

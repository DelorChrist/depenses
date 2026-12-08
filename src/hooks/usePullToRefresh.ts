import { useEffect, useRef, useState, type RefObject } from 'react';

const TRIGGER_THRESHOLD = 64;
const MAX_PULL = 96;

interface UsePullToRefreshOptions {
  disabled?: boolean;
  scrollRef?: RefObject<HTMLElement | null>;
  onRefresh: () => Promise<void> | void;
}

export function usePullToRefresh({
  disabled = false,
  scrollRef,
  onRefresh,
}: UsePullToRefreshOptions) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const startYRef = useRef<number | null>(null);
  const pullRef = useRef(0);
  const refreshingRef = useRef(false);

  useEffect(() => {
    if (disabled) {
      startYRef.current = null;
      pullRef.current = 0;
      setPullDistance(0);
      return;
    }

    const getScrollTop = () => scrollRef?.current?.scrollTop ?? window.scrollY;

    const handleTouchStart = (e: TouchEvent) => {
      if (refreshingRef.current) return;
      if (getScrollTop() > 2) return;
      startYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (refreshingRef.current || startYRef.current === null) return;
      if (getScrollTop() > 2) {
        startYRef.current = null;
        pullRef.current = 0;
        setPullDistance(0);
        return;
      }

      const currentY = e.touches[0]?.clientY ?? startYRef.current;
      const delta = currentY - startYRef.current;

      if (delta > 0) {
        const damped = Math.min(MAX_PULL, Math.round(delta * 0.5));
        pullRef.current = damped;
        setPullDistance(damped);
      } else {
        pullRef.current = 0;
        setPullDistance(0);
      }
    };

    const handleTouchEnd = async () => {
      if (refreshingRef.current) return;
      const distance = pullRef.current;
      startYRef.current = null;
      pullRef.current = 0;
      setPullDistance(0);

      if (distance >= TRIGGER_THRESHOLD) {
        refreshingRef.current = true;
        setIsRefreshing(true);
        try {
          await onRefresh();
        } finally {
          refreshingRef.current = false;
          setIsRefreshing(false);
        }
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [disabled, scrollRef, onRefresh]);

  return {
    pullDistance,
    isReady: pullDistance >= TRIGGER_THRESHOLD,
    isRefreshing,
  };
}

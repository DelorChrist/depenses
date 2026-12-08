import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

interface BottomSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  role?: 'dialog' | 'alertdialog';
  maxWidthClass?: string;
  children: ReactNode;
}

const SWIPE_CLOSE_THRESHOLD = 85;
const EXIT_DURATION_MS = 340;

export function BottomSheetModal({
  isOpen,
  onClose,
  ariaLabelledBy,
  ariaDescribedBy,
  role = 'dialog',
  maxWidthClass = 'max-w-lg',
  children,
}: BottomSheetModalProps) {
  const [isClosing, setIsClosing] = useState(false);
  const [dragY, setDragY] = useState(0);

  const startYRef = useRef<number | null>(null);
  const dragYRef = useRef(0);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const isClosingRef = useRef(false);

  useEffect(() => {
    isClosingRef.current = isClosing;
  }, [isClosing]);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      isClosingRef.current = false;
      setDragY(0);
      dragYRef.current = 0;
    }
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, [isOpen]);

  const triggerClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      isClosingRef.current = false;
      setIsClosing(false);
      setDragY(0);
      onClose();
    }, EXIT_DURATION_MS);
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, triggerClose]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!isOpen || !panel) return;

    const onTouchStart = (e: TouchEvent) => {
      if (isClosingRef.current) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Ne pas interférer avec les champs de saisie ou les boutons
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const scrollable = target.closest('[data-sheet-scroll]') as HTMLElement | null;
      if (scrollable && scrollable.scrollTop > 2) {
        startYRef.current = null;
        return;
      }

      startYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isClosingRef.current || startYRef.current === null) return;
      const currentY = e.touches[0]?.clientY ?? startYRef.current;
      const delta = currentY - startYRef.current;

      if (delta > 6) {
        if (e.cancelable) {
          e.preventDefault();
        }
        dragYRef.current = delta;
        setDragY(delta);
      } else if (delta < -6 && dragYRef.current === 0) {
        // L'utilisateur scrolle vers le haut dans le contenu
        startYRef.current = null;
      }
    };

    const onTouchEnd = () => {
      if (isClosingRef.current || startYRef.current === null) return;
      const finalDrag = dragYRef.current;
      startYRef.current = null;
      dragYRef.current = 0;

      if (finalDrag >= SWIPE_CLOSE_THRESHOLD) {
        triggerClose();
      } else {
        setDragY(0);
      }
    };

    panel.addEventListener('touchstart', onTouchStart, { passive: true });
    panel.addEventListener('touchmove', onTouchMove, { passive: false });
    panel.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      panel.removeEventListener('touchstart', onTouchStart);
      panel.removeEventListener('touchmove', onTouchMove);
      panel.removeEventListener('touchend', onTouchEnd);
    };
  }, [isOpen, triggerClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={triggerClose}
      role={role}
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      className={`fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-0 backdrop-blur-sm transition-opacity duration-350 ease-out sm:items-center sm:p-4 ${
        isClosing ? 'opacity-0' : 'animate-backdrop-in opacity-100'
      }`}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: isClosing
            ? 'translateY(100%)'
            : dragY > 0
            ? `translateY(${dragY}px)`
            : undefined,
          transition:
            dragY > 0 && !isClosing
              ? 'none'
              : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`glass-panel flex max-h-[94dvh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl ${
          !isClosing && dragY === 0 ? 'animate-sheet-in' : ''
        }`}
      >
        {/* Poignée visuelle pour glisser vers le bas */}
        <div
          aria-hidden="true"
          className="flex shrink-0 touch-none justify-center pb-2 pt-3 sm:hidden"
        >
          <span className="h-1.5 w-12 rounded-full bg-white/30" />
        </div>

        {children}
      </div>
    </div>
  );
}

'use client';

import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from './button';

type Props = { open: boolean; onClose: () => void; title: string; side?: 'left' | 'right'; children: ReactNode };

export function Drawer({ open, onClose, title, side = 'right', children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // stop the page scrolling behind the drawer
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  // Portal to <body>: the sticky header uses backdrop-blur, which would otherwise
  // trap this fixed-position element inside the header
  return createPortal(
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-fade-in bg-stone-950/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cn(
          'absolute inset-y-0 flex w-full max-w-sm flex-col bg-white shadow-2xl',
          side === 'right' ? 'right-0 animate-slide-in-right' : 'left-0 animate-slide-in-left',
        )}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="font-display text-xl">{title}</h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close" autoFocus>
            <X className="size-5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
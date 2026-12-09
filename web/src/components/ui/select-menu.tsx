'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpDown, Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
  label: string; // accessible name, e.g. "Sort products"
  className?: string;
};

// Styled replacement for a native <select> (whose popup can't be styled).
// Follows the WAI-ARIA "select-only combobox" pattern: keyboard + screen-reader friendly.
export function SelectMenu<T extends string>({ value, options, onChange, label, className }: Props<T>) {
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const [active, setActive] = useState(selectedIndex);
  const rootRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const listId = `${id}-list`;

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const openMenu = () => {
    setActive(selectedIndex);
    setOpen(true);
  };

  const choose = (index: number) => {
    setOpen(false);
    const option = options[index];
    if (option && option.value !== value) onChange(option.value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        e.preventDefault();
        if (!open) return openMenu();
        const step = e.key === 'ArrowDown' ? 1 : -1;
        setActive((i) => Math.min(last, Math.max(0, i + step)));
        break;
      }
      case 'Home':
      case 'End':
        if (!open) return;
        e.preventDefault();
        setActive(e.key === 'Home' ? 0 : last);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (open) choose(active);
        else openMenu();
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          setOpen(false);
        }
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={cn(
          'flex h-11 w-full cursor-pointer items-center gap-2 rounded-full border bg-white pl-4 pr-3 text-sm font-medium text-stone-800 transition-all',
          'hover:border-stone-400 focus:outline-none focus-visible:border-brand-600 focus-visible:ring-4 focus-visible:ring-brand-500/15',
          open ? 'border-brand-600 ring-4 ring-brand-500/15' : 'border-stone-300',
        )}
      >
        <ArrowUpDown className="size-4 shrink-0 text-stone-400" aria-hidden />
        <span className="flex-1 truncate text-left">{options[selectedIndex]?.label}</span>
        <ChevronDown
          className={cn('size-4 shrink-0 text-stone-500 transition-transform duration-200', open && 'rotate-180')}
          aria-hidden
        />
      </button>

      <ul
        id={listId}
        role="listbox"
        aria-label={label}
        className={cn(
          'absolute right-0 z-30 mt-2 w-full min-w-56 origin-top-right rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl shadow-stone-900/10 transition duration-150',
          open ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0',
        )}
      >
        {options.map((option, index) => {
          const selected = option.value === value;
          return (
            <li
              key={option.value}
              id={`${id}-opt-${index}`}
              role="option"
              aria-selected={selected}
              onPointerEnter={() => setActive(index)}
              onPointerDown={(e) => e.preventDefault()} // keep focus on the button
              onClick={() => choose(index)}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                index === active && 'bg-stone-100',
                selected ? 'font-semibold text-brand-700' : 'text-stone-700',
              )}
            >
              {option.label}
              {selected && <Check className="size-4 shrink-0" aria-hidden />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

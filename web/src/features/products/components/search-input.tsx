"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

type Props = {
  value?: string;
  onSearch: (value: string | undefined) => void;
  placeholder?: string;
};

export function SearchInput({
  value = "",
  onSearch,
  placeholder = "Search products…",
}: Props) {
  const [text, setText] = useState(value);
  const lastSent = useRef(value);

  // URL changed from outside (e.g. "Clear all", back button) → sync the input
  useEffect(() => {
    if (value !== lastSent.current) {
      lastSent.current = value;
      setText(value);
    }
  }, [value]);

  // Debounce: update the URL (and fetch) only 350ms after typing stops, not on every keystroke
  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed === lastSent.current) return;
    const timer = setTimeout(() => {
      lastSent.current = trimmed;
      onSearch(trimmed || undefined);
    }, 350);
    return () => clearTimeout(timer);
  }, [text, onSearch]);

  return (
    <div className="relative flex-1">
      <Search
        aria-hidden
        className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone-400"
      />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-11 w-full rounded-full border border-stone-300 bg-white pl-11 pr-10 text-sm placeholder:text-stone-400 transition focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          onClick={() => setText("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

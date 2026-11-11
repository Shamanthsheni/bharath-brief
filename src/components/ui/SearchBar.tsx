'use client';

import { Search, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search problems...',
  className,
}: SearchBarProps) {
  const [prevValue, setPrevValue] = useState(value);
  const [localValue, setLocalValue] = useState(value);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // React pattern: adjust state during render when prop changes, avoiding effect cascade
  if (value !== prevValue) {
    setPrevValue(value);
    setLocalValue(value);
  }

  const handleChange = (newValue: string) => {
    setLocalValue(newValue);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => onChange(newValue), 300);
  };

  return (
    <div className={cn('relative w-full', className)}>
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777D83] pointer-events-none" />
      <input
        type="text"
        value={localValue}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-[#E8E2D8] bg-white pl-10 pr-9 py-2 text-sm text-[#20252B] placeholder:text-[#777D83]/70 focus:border-[#31577D] focus:outline-none focus:ring-0 outline-none transition-colors shadow-2xs"
        style={{
          fontFamily: 'var(--font-manrope), sans-serif',
          outline: 'none',
        }}
      />
      {localValue && (
        <button
          onClick={() => handleChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777D83] hover:text-[#20252B] p-0.5 rounded-full transition-colors focus:outline-none"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

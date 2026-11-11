'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

interface ShareButtonProps {
  title?: string;
  className?: string;
}

export function ShareButton({ title, className = '' }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof window !== 'undefined') {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      // fallback
    }
  };

  return (
    <button
      onClick={handleCopy}
      type="button"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono font-medium text-[#20252B] hover:border-[#31577D]/50 hover:bg-[#FAF8F5] transition-all cursor-pointer shadow-2xs ${className}`}
      title={title || 'Copy link to clipboard'}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#426B55]" />
          <span className="text-[#426B55]">Copied Link!</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5 text-[#777D83]" />
          <span>Share Dossier</span>
        </>
      )}
    </button>
  );
}

'use client';

import { useState, useEffect, useRef } from 'react';
import {
  X,
  Check,
  Copy,
  Share2,
  Mail,
  Send
} from 'lucide-react';

interface ShareModalProps {
  title: string;
  problemStatement?: string;
  className?: string;
}

export function ShareButton({ title, className = '' }: ShareModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  const handleOpen = () => {
    if (typeof window !== 'undefined') {
      setUrl(window.location.href);
    }
    setIsOpen(true);
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const shareText = `Explore "${title}" on Bharat Brief — India's Open Problem Intelligence:`;

  const handleCopy = async () => {
    try {
      if (typeof window !== 'undefined' && url) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      }
    } catch {
      // fallback
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: shareText,
          url,
        });
      } catch {
        // user cancelled or share failed
      }
    }
  };

  const shareApps = [
    {
      name: 'WhatsApp',
      icon: (
        <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
        </svg>
      ),
      bg: 'bg-[#25D366] hover:bg-[#20bd5a]',
      href: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + url)}`,
    },
    {
      name: 'X (Twitter)',
      icon: (
        <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
      bg: 'bg-[#000000] hover:bg-[#1a1a1a]',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`,
    },
    {
      name: 'LinkedIn',
      icon: (
        <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
        </svg>
      ),
      bg: 'bg-[#0A66C2] hover:bg-[#095196]',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
    {
      name: 'Telegram',
      icon: (
        <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
        </svg>
      ),
      bg: 'bg-[#229ED9] hover:bg-[#1e8ec3]',
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`,
    },
    {
      name: 'Email',
      icon: <Mail className="w-4 h-4 text-white" />,
      bg: 'bg-[#31577D] hover:bg-[#264461]',
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareText + '\n\n' + url)}`,
    },
  ];

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={handleOpen}
        type="button"
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs font-medium text-[#20252B] hover:border-[#31577D]/50 hover:bg-[#FAF8F5] transition-all cursor-pointer shadow-2xs font-['Poppins',sans-serif] ${className}`}
        title="Share problem brief"
      >
        <Share2 className="h-3.5 w-3.5 text-[#31577D]" />
        <span>Share</span>
      </button>

      {/* Pop-up Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div
            ref={modalRef}
            className="w-full max-w-md rounded-2xl border border-[#E8E2D8] bg-white p-6 shadow-2xl relative font-['Poppins',sans-serif] animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E8E2D8]/80 mb-5">
              <div>
                <h3 className="text-base font-semibold text-[#20252B]">
                  Share Problem Brief
                </h3>
                <p className="text-xs text-[#777D83] mt-1 line-clamp-1">
                  {title}
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                type="button"
                className="p-1.5 rounded-lg text-[#777D83] hover:text-[#20252B] hover:bg-[#FAF8F5] transition-colors"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Social Share Apps Grid */}
            <div className="mb-6">
              <label className="block text-xs font-medium text-[#777D83] mb-3">
                Send directly via:
              </label>
              <div className="grid grid-cols-5 gap-3">
                {shareApps.map((app) => (
                  <a
                    key={app.name}
                    href={app.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1.5 group cursor-pointer"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-xs transition-transform duration-200 group-hover:scale-105 ${app.bg}`}
                    >
                      {app.icon}
                    </div>
                    <span className="text-[11px] font-normal text-[#777D83] group-hover:text-[#20252B] transition-colors truncate max-w-full">
                      {app.name}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Copy Link Input Bar */}
            <div>
              <label className="block text-xs font-medium text-[#777D83] mb-2">
                Or copy brief link:
              </label>
              <div className="flex items-center gap-2 p-1.5 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] focus-within:border-[#31577D]/50 transition-colors">
                <input
                  type="text"
                  readOnly
                  value={url}
                  className="flex-1 bg-transparent px-2.5 text-xs text-[#20252B] outline-none select-all font-mono truncate"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 cursor-pointer ${
                    copied
                      ? 'bg-[#426B55] text-white'
                      : 'bg-[#31577D] text-white hover:bg-[#264461]'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Native Mobile Share Option */}
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <div className="mt-4 pt-3 border-t border-[#E8E2D8]/70">
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-[#31577D] hover:text-[#20252B] hover:bg-[#FAF8F5] rounded-lg transition-colors cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>More sharing options</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Sector, SectorConfig, SourceType } from './types';

/* ──────────────────────────────────────────────────────────
   Utility functions
   ────────────────────────────────────────────────────────── */

/** Merge Tailwind classes intelligently */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format TAM value in Indian notation (Crore/Lakh) */
export function formatTAM(rupees: number | null | undefined): string {
  if (!rupees) return '—';
  if (rupees >= 1_00_00_000) {
    const crore = rupees / 1_00_00_000;
    return `₹${crore >= 10 ? Math.round(crore) : crore.toFixed(1)} Cr`;
  }
  if (rupees >= 1_00_000) {
    const lakh = rupees / 1_00_000;
    return `₹${lakh >= 10 ? Math.round(lakh) : lakh.toFixed(1)} L`;
  }
  return `₹${rupees.toLocaleString('en-IN')}`;
}

/** Format large counts in Indian notation */
export function formatCount(n: number | null | undefined): string {
  if (!n) return '—';
  if (n >= 1_00_00_000) {
    const crore = n / 1_00_00_000;
    return `${crore >= 10 ? Math.round(crore) : crore.toFixed(1)} Cr`;
  }
  if (n >= 1_00_000) {
    const lakh = n / 1_00_000;
    return `${lakh >= 10 ? Math.round(lakh) : lakh.toFixed(1)} L`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(1)}K`;
  }
  return n.toLocaleString('en-IN');
}

/** Create URL-safe slug */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 60)
    .replace(/-+$/, '');
}

/** Relative time string */
export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Format rank score for display */
export function formatRankScore(score: number | null | undefined): string {
  if (score == null) return '—';
  return score.toFixed(1);
}

/**
 * Brand-aligned urgency colors:
 * - 1-5: Slate Blue (#31577D)
 * - 6-8: Muted Saffron (#C68B45)
 * - 9-10: Soft Muted Red (#B91C1C)
 */
export function getUrgencyColor(score: number): string {
  if (score <= 5) return '#31577D';
  if (score <= 8) return '#C68B45';
  return '#B91C1C';
}

export function getUrgencyBg(score: number): string {
  if (score <= 5) return 'rgba(49, 87, 125, 0.08)';
  if (score <= 8) return 'rgba(198, 139, 69, 0.1)';
  return 'rgba(185, 28, 28, 0.08)';
}

export function getUrgencyLabel(score: number): string {
  if (score <= 3) return 'Low';
  if (score <= 5) return 'Moderate';
  if (score <= 7) return 'High';
  if (score <= 9) return 'Critical';
  return 'Emergency';
}

/** Sector configuration map — v5 with legal + cyber */
export const SECTOR_CONFIG: Record<Sector, SectorConfig> = {
  health:    { label: 'Health',       emoji: '🏥', color: 'var(--health)',    bg: 'var(--health-bg)' },
  agri:      { label: 'Agri',         emoji: '🌾', color: 'var(--agri)',      bg: 'var(--agri-bg)' },
  finance:   { label: 'Finance',      emoji: '💰', color: 'var(--finance)',   bg: 'var(--finance-bg)' },
  education: { label: 'Education',    emoji: '🎓', color: 'var(--education)', bg: 'var(--education-bg)' },
  infra:     { label: 'Infra',        emoji: '🏗️', color: 'var(--infra)',     bg: 'var(--infra-bg)' },
  msme:      { label: 'MSME',         emoji: '🏭', color: 'var(--msme)',      bg: 'var(--msme-bg)' },
  climate:   { label: 'Climate',      emoji: '🌿', color: 'var(--climate)',   bg: 'var(--climate-bg)' },
  women:     { label: 'Women',        emoji: '👩', color: 'var(--women)',     bg: 'var(--women-bg)' },
  transport: { label: 'Transport',    emoji: '🚌', color: 'var(--transport)', bg: 'var(--transport-bg)' },
  water:     { label: 'Water',        emoji: '💧', color: 'var(--water)',     bg: 'var(--water-bg)' },
  legal:     { label: 'Legal',        emoji: '⚖️', color: 'var(--infra)',     bg: 'var(--infra-bg)' },
  cyber:     { label: 'Cyber',        emoji: '🔒', color: 'var(--finance)',   bg: 'var(--finance-bg)' },
};

/** Source type display names */
export const SOURCE_LABELS: Record<SourceType, string> = {
  google_news: 'Google News',
  gdelt: 'GDELT',
  reddit_public: 'Reddit',
  govt_portal: 'Government',
  rss_feed: 'News',
  quora: 'Quora',
};

/** Source type icons (emoji) */
export const SOURCE_ICONS: Record<SourceType, string> = {
  google_news: '📰',
  gdelt: '🌐',
  reddit_public: '💬',
  govt_portal: '🏛️',
  rss_feed: '📡',
  quora: '❓',
};

/** Indian states list */
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Chandigarh', 'Puducherry', 'Ladakh',
  'Jammu and Kashmir', 'Andaman and Nicobar Islands',
  'Dadra and Nagar Haveli', 'Lakshadweep',
] as const;

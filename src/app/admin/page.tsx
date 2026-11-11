'use client';

import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Brief, Sector } from '@/lib/types';
import { SECTOR_CONFIG, formatTAM } from '@/lib/utils';
import {
  Check,
  X,
  ExternalLink,
  LogIn,
  RefreshCw,
  Eye,
  EyeOff,
  LogOut,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle,
  Search,
  SlidersHorizontal,
  TrendingUp,
  FileText,
  Layers,
  MapPin,
  HeartPulse,
  Sprout,
  Coins,
  GraduationCap,
  Building2,
  Factory,
  CloudSun,
  Users,
  Truck,
  Droplets,
  Scale,
} from 'lucide-react';

interface RecentItem {
  id: string;
  title: string;
  sector: string;
  status: 'published' | 'archived';
  published_at?: string;
  updated_at: string;
}

const SECTOR_ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  health: HeartPulse,
  agri: Sprout,
  finance: Coins,
  education: GraduationCap,
  infra: Building2,
  msme: Factory,
  climate: CloudSun,
  women: Users,
  transport: Truck,
  water: Droplets,
  legal: Scale,
  cyber: ShieldCheck,
};

export default function AdminPage() {
  const pathname = usePathname();
  const [authenticated, setAuthenticated] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return Boolean(sessionStorage.getItem('bb_admin'));
    }
    return false;
  });
  const [password, setPassword] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('bb_admin') || '';
    }
    return '';
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [drafts, setDrafts] = useState<Brief[]>([]);
  const [stats, setStats] = useState({
    drafts: 0,
    publishedToday: 0,
    published: 0,
    totalPublished: 0,
    totalSignals: 0,
    bySector: {} as Record<string, number>,
  });
  const [recentActivity, setRecentActivity] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [publishingGroups, setPublishingGroups] = useState<Record<string, boolean>>({});
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('all');

  // Preview & Confirm Modal states
  const [previewBrief, setPreviewBrief] = useState<Brief | null>(null);
  const [confirmPublishBrief, setConfirmPublishBrief] = useState<Brief | null>(null);
  const [confirmRejectBrief, setConfirmRejectBrief] = useState<Brief | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const getPassword = useCallback(() => {
    return sessionStorage.getItem('bb_admin') || password;
  }, [password]);

  const fetchDrafts = useCallback(async (pw?: string) => {
    setLoading(true);
    try {
      const adminPw = pw || getPassword();
      const draftRes = await fetch(`/api/admin/drafts?page=1&limit=25`, {
        headers: { Authorization: `Bearer ${adminPw}` },
      });

      if (draftRes.status === 401) {
        setLoginError('Invalid administrative key. Access denied.');
        setAuthenticated(false);
        sessionStorage.removeItem('bb_admin');
        return;
      }

      if (draftRes.ok) {
        const data = await draftRes.json();
        setDrafts(data.briefs || []);
        setPage(1);
        setHasMore(data.pagination?.hasMore ?? false);
        if (data.stats) {
          setStats({
            drafts: data.stats.drafts ?? 0,
            publishedToday: data.stats.publishedToday ?? data.stats.published ?? 0,
            published: data.stats.published ?? 0,
            totalPublished: data.stats.totalPublished ?? (data.stats.published || 0),
            totalSignals: data.stats.totalSignals ?? 0,
            bySector: data.stats.bySector ?? {},
          });
        }
        if (data.recentActivity) {
          setRecentActivity(data.recentActivity);
        }
        setLastRefreshed(new Date());
        setLoginError(null);
      } else {
        setLoginError('Could not retrieve editorial drafts. Please check server status.');
      }
    } catch (err) {
      console.error('Failed to fetch drafts:', err);
      setLoginError('Network error connecting to administrative endpoint.');
    } finally {
      setLoading(false);
      setIsLoggingIn(false);
    }
  }, [getPassword]);

  // Load next page for infinite scrolling
  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await fetch(`/api/admin/drafts?page=${nextPage}&limit=25`, {
        headers: { Authorization: `Bearer ${getPassword()}` },
      });

      if (res.ok) {
        const data = await res.json();
        const incoming = data.briefs || [];
        setDrafts((prev) => {
          const seen = new Set(prev.map((b) => b.id));
          const newItems = incoming.filter((b: Brief) => !seen.has(b.id));
          return [...prev, ...newItems];
        });
        setPage(nextPage);
        setHasMore(data.pagination?.hasMore ?? false);
      }
    } catch (err) {
      console.error('Failed to load more drafts:', err);
    } finally {
      setLoadingMore(false);
    }
  }, [loading, loadingMore, hasMore, page, getPassword]);

  // Initial load on mount or authentication change without synchronous setState warning
  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;

    async function loadInitial() {
      try {
        const adminPw = sessionStorage.getItem('bb_admin') || password;
        if (!adminPw) return;
        const draftRes = await fetch(`/api/admin/drafts?page=1&limit=25`, {
          headers: { Authorization: `Bearer ${adminPw}` },
        });

        if (cancelled) return;

        if (draftRes.status === 401) {
          setLoginError('Invalid administrative key. Access denied.');
          setAuthenticated(false);
          sessionStorage.removeItem('bb_admin');
          return;
        }

        if (draftRes.ok) {
          const data = await draftRes.json();
          if (cancelled) return;
          setDrafts(data.briefs || []);
          setPage(1);
          setHasMore(data.pagination?.hasMore ?? false);
          if (data.stats) {
            setStats({
              drafts: data.stats.drafts ?? 0,
              publishedToday: data.stats.publishedToday ?? data.stats.published ?? 0,
              published: data.stats.published ?? 0,
              totalPublished: data.stats.totalPublished ?? (data.stats.published || 0),
              totalSignals: data.stats.totalSignals ?? 0,
              bySector: data.stats.bySector ?? {},
            });
          }
          if (data.recentActivity) {
            setRecentActivity(data.recentActivity);
          }
          setLastRefreshed(new Date());
        }
      } catch (err) {
        console.error('Initial admin fetch error:', err);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, [authenticated, password]);

  // IntersectionObserver for infinite scrolling
  useEffect(() => {
    if (!authenticated || loading || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingMore && hasMore) {
          loadMore();
        }
      },
      { threshold: 0.1, rootMargin: '300px' }
    );

    const currentTarget = loadMoreRef.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [authenticated, loading, loadingMore, hasMore, loadMore]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setLoginError('Please enter the administrative key.');
      return;
    }
    setLoginError(null);
    setIsLoggingIn(true);
    sessionStorage.setItem('bb_admin', password);
    setAuthenticated(true);
    await fetchDrafts(password);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('bb_admin');
    setAuthenticated(false);
    setPassword('');
    setDrafts([]);
    setLoginError(null);
  };

  // Publish action
  const handlePublish = async (brief: Brief) => {
    setActionLoading(brief.id);
    try {
      const res = await fetch('/api/admin/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getPassword()}`,
        },
        body: JSON.stringify({ id: brief.id }),
      });
      if (res.ok) {
        setDrafts((prev) => prev.filter((d) => d.id !== brief.id));
        setStats((s) => ({
          ...s,
          drafts: Math.max(0, s.drafts - 1),
          publishedToday: s.publishedToday + 1,
          totalPublished: s.totalPublished + 1,
        }));
        setRecentActivity((prev) => [
          {
            id: brief.id,
            title: brief.title,
            sector: brief.sector,
            status: 'published',
            published_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          ...prev.slice(0, 5),
        ]);
        setConfirmPublishBrief(null);
        if (previewBrief?.id === brief.id) setPreviewBrief(null);
      }
    } catch (err) {
      console.error('Publish error:', err);
    } finally {
      setActionLoading(null);
    }
  };

  // Reject action
  const handleReject = async (brief: Brief) => {
    setActionLoading(brief.id);
    try {
      const res = await fetch('/api/admin/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getPassword()}`,
        },
        body: JSON.stringify({ id: brief.id, reason: rejectReason }),
      });
      if (res.ok) {
        setDrafts((prev) => prev.filter((d) => d.id !== brief.id));
        setStats((s) => ({ ...s, drafts: Math.max(0, s.drafts - 1) }));
        setRecentActivity((prev) => [
          {
            id: brief.id,
            title: brief.title,
            sector: brief.sector,
            status: 'archived',
            updated_at: new Date().toISOString(),
          },
          ...prev.slice(0, 5),
        ]);
        setConfirmRejectBrief(null);
        setRejectReason('');
        if (previewBrief?.id === brief.id) setPreviewBrief(null);
      }
    } catch (err) {
      console.error('Reject error:', err);
    } finally {
      setActionLoading(null);
    }
  };

  // Publish all drafts in a specific date group
  const handlePublishAll = async (dateStr: string, briefsToPublish: Brief[]) => {
    setPublishingGroups((prev) => ({ ...prev, [dateStr]: true }));
    try {
      const results = await Promise.all(
        briefsToPublish.map(async (brief) => {
          try {
            const res = await fetch('/api/admin/publish', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${getPassword()}`,
              },
              body: JSON.stringify({ id: brief.id }),
            });
            return { id: brief.id, ok: res.ok, brief };
          } catch (err) {
            console.error(`Failed to publish brief ${brief.id}:`, err);
            return { id: brief.id, ok: false, brief };
          }
        })
      );

      const successful = results.filter((r) => r.ok);
      const successfulIds = successful.map((r) => r.id);

      if (successfulIds.length > 0) {
        setDrafts((prev) => prev.filter((d) => !successfulIds.includes(d.id)));
        setStats((s) => ({
          ...s,
          drafts: Math.max(0, s.drafts - successfulIds.length),
          publishedToday: s.publishedToday + successfulIds.length,
          totalPublished: s.totalPublished + successfulIds.length,
        }));
        const newRecent: RecentItem[] = successful.map((s) => ({
          id: s.brief.id,
          title: s.brief.title,
          sector: s.brief.sector,
          status: 'published' as const,
          published_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));
        setRecentActivity((prev) => [...newRecent, ...prev].slice(0, 6));
      }
    } catch (err) {
      console.error('Publish all error:', err);
    } finally {
      setPublishingGroups((prev) => ({ ...prev, [dateStr]: false }));
    }
  };

  // Filter & sort drafts
  const filteredDrafts = useMemo(() => {
    return drafts.filter((b) => {
      const matchesSearch =
        !searchQuery.trim() ||
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.problem_statement.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.state.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSector = selectedSector === 'all' || b.sector === selectedSector;
      return matchesSearch && matchesSector;
    });
  }, [drafts, searchQuery, selectedSector]);

  const sortedDrafts = useMemo(() => {
    return [...filteredDrafts].sort((a, b) => {
      const dateA = a.created_at ? a.created_at.split('T')[0] : '';
      const dateB = b.created_at ? b.created_at.split('T')[0] : '';

      if (dateA !== dateB) {
        return dateB.localeCompare(dateA); // Date descending
      }

      // Within each date group, sort by rank_score descending
      const rankA = a.rank_score ?? 0;
      const rankB = b.rank_score ?? 0;
      return rankB - rankA;
    });
  }, [filteredDrafts]);

  const groupedDrafts = useMemo(() => {
    const groups: { dateStr: string; displayDate: string; briefs: Brief[] }[] = [];
    sortedDrafts.forEach((brief) => {
      const dateKey = brief.created_at ? brief.created_at.split('T')[0] : 'unknown';
      let displayDate = 'Unknown Date';
      if (dateKey !== 'unknown') {
        try {
          const dateObj = new Date(brief.created_at);
          displayDate = dateObj.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC',
          });
        } catch {
          displayDate = 'Unknown Date';
        }
      }

      let group = groups.find((g) => g.dateStr === dateKey);
      if (!group) {
        group = { dateStr: dateKey, displayDate, briefs: [] };
        groups.push(group);
      }
      group.briefs.push(brief);
    });
    return groups;
  }, [sortedDrafts]);

  // Keyboard shortcuts (synced to the first visible card in sortedDrafts)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!authenticated || sortedDrafts.length === 0) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (previewBrief || confirmPublishBrief || confirmRejectBrief) {
        if (e.key === 'Escape') {
          setPreviewBrief(null);
          setConfirmPublishBrief(null);
          setConfirmRejectBrief(null);
        }
        return;
      }
      if (e.key === 'p' || e.key === 'P') {
        setConfirmPublishBrief(sortedDrafts[0]);
      }
      if (e.key === 'r' || e.key === 'R') {
        setConfirmRejectBrief(sortedDrafts[0]);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [authenticated, sortedDrafts, previewBrief, confirmPublishBrief, confirmRejectBrief]);

  // ──────────────────────────────────────────────────────────
  // LOGIN SCREEN
  // ──────────────────────────────────────────────────────────
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-between text-[#20252B]">
        {/* Simple Top Navigation Header */}
        <header className="border-b border-[#E8E2D8] bg-[#FAF8F5]/80 backdrop-blur-md px-6 py-4">
          <div className="mx-auto max-w-6xl flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="font-serif text-xl tracking-tight text-[#20252B] group-hover:text-[#31577D] transition-colors">
                Bharat Brief
              </span>
              <span className="text-[#D8C6AC] font-light">/</span>
              <span className="font-mono text-xs text-[#777D83] tracking-widest uppercase">
                Operations
              </span>
            </Link>
            <Link
              href="/"
              className="text-xs text-[#777D83] hover:text-[#20252B] transition-colors flex items-center gap-1 font-mono"
            >
              ← Back to public platform
            </Link>
          </div>
        </header>

        {/* Centered Login Card */}
        <div className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="w-full max-w-[410px]">
            {/* Identity Box */}
            <div className="bg-white border border-[#E8E2D8] rounded-xl p-8 shadow-[0_2px_16px_rgba(32,37,43,0.04)]">
              {/* Mono Brand Badge */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E8E2D8]/80">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#31577D] font-medium bg-[#31577D]/8 px-2.5 py-1 rounded">
                  BHARAT BRIEF / ADMINISTRATION
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#777D83]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#426B55]" />
                  Secure
                </span>
              </div>

              {/* Title & Description */}
              <div className="mb-6">
                <h1 className="font-serif text-2xl font-medium tracking-tight text-[#20252B]">
                  Admin Dashboard
                </h1>
                <p className="text-xs text-[#777D83] mt-2 leading-relaxed">
                  Sign in to manage research briefs and review incoming intelligence.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleLogin} className="space-y-4">
                {loginError && (
                  <div className="p-3 bg-[#E06D53]/10 border border-[#E06D53]/30 rounded-lg text-xs text-[#E06D53] flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{loginError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#777D83] mb-1.5 font-medium">
                    Administrative Key
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter administrative password..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E2D8] bg-[#FAF8F5]/50 text-sm text-[#20252B] placeholder:text-[#777D83]/60 focus:bg-white focus:border-[#31577D] focus:ring-1 focus:ring-[#31577D] outline-none transition-all pr-10 font-mono"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777D83] hover:text-[#20252B] transition-colors p-1"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full bg-[#31577D] hover:bg-[#254463] text-white py-2.5 rounded-lg font-medium text-sm transition-all shadow-none flex items-center justify-center gap-2"
                >
                  {isLoggingIn ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" /> Verifying Credentials...
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" /> Sign In to Dashboard
                    </>
                  )}
                </Button>
              </form>

              {/* Security Footnote */}
              <div className="mt-6 pt-5 border-t border-[#E8E2D8] flex items-center justify-between text-[11px] font-mono text-[#777D83]/80">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#31577D]" /> Session protected
                </span>
                <span>v5.0 Intelligence Ops</span>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Footer */}
        <div className="py-4 border-t border-[#E8E2D8] text-center text-xs text-[#777D83] font-mono">
          © {new Date().getFullYear()} Bharat Brief · Internal Administration Only
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────
  // AUTHENTICATED ADMIN DASHBOARD
  // ──────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#20252B]">
      {/* 1. Dedicated Admin Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E8E2D8] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Left Brand Identifier */}
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/admin" className="flex items-center gap-2 group">
              <span className="font-serif text-xl tracking-tight text-[#20252B] font-medium group-hover:text-[#31577D] transition-colors">
                Bharat Brief
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest bg-[#31577D]/10 text-[#31577D] font-semibold px-2 py-0.5 rounded border border-[#31577D]/20">
                ADMIN
              </span>
            </Link>

            {/* Navigation Tabs */}
            <nav className="flex items-center gap-1 font-mono text-xs">
              <Link
                href="/admin"
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  pathname === '/admin'
                    ? 'bg-[#31577D]/10 text-[#31577D] font-medium'
                    : 'text-[#777D83] hover:text-[#20252B]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Drafts</span>
                {drafts.length > 0 && (
                  <span className="bg-[#31577D] text-white text-[10px] px-1.5 py-0.2 rounded-full font-sans">
                    {drafts.length}
                  </span>
                )}
              </Link>

              <Link
                href="/admin/publishes"
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  pathname?.startsWith('/admin/publish')
                    ? 'bg-[#31577D]/10 text-[#31577D] font-medium'
                    : 'text-[#777D83] hover:text-[#20252B]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Publishes</span>
              </Link>
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/"
              target="_blank"
              className="text-xs text-[#777D83] hover:text-[#20252B] transition-colors hidden md:inline-flex items-center gap-1 font-mono"
            >
              <span>Public Platform</span>
              <ExternalLink className="h-3 w-3" />
            </Link>

            <div className="h-4 w-[1px] bg-[#E8E2D8] hidden md:block" />

            <button
              onClick={() => fetchDrafts()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono text-[#20252B] hover:bg-[#F5F0E7] transition-colors disabled:opacity-50"
              title="Refresh queue and stats"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#31577D] ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono text-[#777D83] hover:text-[#E06D53] hover:border-[#E06D53]/30 transition-colors"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* 2. Dashboard Header */}
        <div className="mb-8 pb-6 border-b border-[#E8E2D8]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#20252B]">
                Content Intelligence Dashboard
              </h1>
              <p className="text-sm text-[#777D83] mt-2 max-w-2xl leading-relaxed">
                Review automated intelligence drafts, inspect corroborating evidence, and approve publication to India&apos;s open problem registry.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-[#777D83] shrink-0 self-start sm:self-end">
              <Clock className="h-3.5 w-3.5 text-[#31577D]" />
              <span>
                Updated {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {/* 3. Four Overview Statistics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {/* Drafts Waiting */}
            <div className="p-5 rounded-xl border border-[#E8E2D8] bg-white transition-all hover:border-[#31577D]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#777D83]">
                  Drafts Waiting
                </span>
                <FileText className="h-3.5 w-3.5 text-[#31577D]" />
              </div>
              <div className="font-serif text-3xl font-medium text-[#20252B]">
                {drafts.length}
              </div>
              <div className="text-[11px] font-mono text-[#777D83] mt-1">
                Awaiting editorial review
              </div>
            </div>

            {/* Published Today */}
            <div className="p-5 rounded-xl border border-[#E8E2D8] bg-white transition-all hover:border-[#31577D]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#777D83]">
                  Published Today
                </span>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#31577D]" />
              </div>
              <div className="font-serif text-3xl font-medium text-[#20252B]">
                {stats.publishedToday}
              </div>
              <div className="text-[11px] font-mono text-[#777D83] mt-1">
                Approved in last 24h
              </div>
            </div>

            {/* Total Published */}
            <div className="p-5 rounded-xl border border-[#E8E2D8] bg-white transition-all hover:border-[#31577D]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#777D83]">
                  Total Published
                </span>
                <Layers className="h-3.5 w-3.5 text-[#31577D]" />
              </div>
              <div className="font-serif text-3xl font-medium text-[#20252B]">
                {stats.totalPublished}
              </div>
              <div className="text-[11px] font-mono text-[#777D83] mt-1">
                Active on public platform
              </div>
            </div>

            {/* Total Signals Processed */}
            <div className="p-5 rounded-xl border border-[#E8E2D8] bg-white transition-all hover:border-[#31577D]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#777D83]">
                  Signals Ingested
                </span>
                <TrendingUp className="h-3.5 w-3.5 text-[#31577D]" />
              </div>
              <div className="font-serif text-3xl font-medium text-[#20252B]">
                {stats.totalSignals.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono text-[#777D83] mt-1">
                News, govt &amp; community data
              </div>
            </div>
          </div>
        </div>

        {/* 4. Two-Column Workspace (70% Review Queue, 30% Supporting Sidebar) */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* Main Review Queue (~70%) */}
          <div className="lg:w-[70%] space-y-6">
            {/* Filter & Search Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-xl font-medium text-[#20252B]">
                  Draft Review Queue
                </h2>
                <span className="font-mono text-xs bg-[#31577D]/10 text-[#31577D] font-semibold px-2.5 py-0.5 rounded-full">
                  {drafts.length} {stats.drafts > drafts.length ? `loaded of ${stats.drafts}` : 'drafts'}
                </span>
              </div>

              {/* Search & Sector Filter */}
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-[#777D83] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search drafts..."
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs text-[#20252B] placeholder:text-[#777D83] focus:border-[#31577D] outline-none font-sans w-40 sm:w-52"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#777D83] hover:text-[#20252B]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <select
                  value={selectedSector}
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs text-[#20252B] focus:border-[#31577D] outline-none font-mono"
                >
                  <option value="all">All Sectors</option>
                  {Object.keys(stats.bySector || {}).map((s) => (
                    <option key={s} value={s}>
                      {SECTOR_CONFIG[s as Sector]?.label || s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Empty State */}
            {drafts.length === 0 && !loading && (
              <div className="rounded-xl border border-[#E8E2D8] bg-white p-12 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#426B55]/10 text-[#426B55] mb-4">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#20252B]">All caught up.</h3>
                <p className="text-xs text-[#777D83] max-w-md mx-auto mt-2 leading-relaxed">
                  No drafts waiting for editorial review. The automated pipeline continuously aggregates new signals from news portals, PIB, and municipal repositories.
                </p>
                <button
                  onClick={() => fetchDrafts()}
                  className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E8E2D8] text-xs font-mono text-[#20252B] hover:bg-[#FAF8F5] transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#31577D]" /> Check For New Signals
                </button>
              </div>
            )}

            {/* No filter matches */}
            {drafts.length > 0 && filteredDrafts.length === 0 && !loading && (
              <div className="rounded-xl border border-[#E8E2D8] bg-white p-8 text-center text-xs text-[#777D83]">
                No drafts matched &ldquo;{searchQuery}&rdquo; in sector &ldquo;{selectedSector}&rdquo;.
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSector('all');
                  }}
                  className="block mx-auto mt-2 text-[#31577D] underline font-mono"
                >
                  Reset filters
                </button>
              </div>
            )}

            {/* Loading Skeletons */}
            {loading && (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="rounded-xl border border-[#E8E2D8] bg-white p-6 animate-pulse space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-5 w-24 bg-[#E8E2D8]/60 rounded" />
                      <div className="h-4 w-32 bg-[#E8E2D8]/40 rounded" />
                    </div>
                    <div className="h-6 w-4/5 bg-[#E8E2D8]/70 rounded" />
                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <div key={s} className="h-10 bg-[#FAF8F5] rounded border border-[#E8E2D8]" />
                      ))}
                    </div>
                    <div className="h-12 bg-[#E8E2D8]/30 rounded" />
                  </div>
                ))}
              </div>
            )}

            {/* Grouped Drafts by Date */}
            {!loading &&
              groupedDrafts.map((group) => (
                <div key={group.dateStr} className="space-y-4">
                  {/* Sticky Date Group Header */}
                  <div className="sticky top-16 z-10 bg-[#FAF8F5]/95 backdrop-blur-md py-3 border-b border-[#E8E2D8] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-base font-medium text-[#20252B]">
                        {group.displayDate}
                      </span>
                      <span className="font-mono text-[11px] text-[#777D83] bg-[#E8E2D8]/50 px-2 py-0.5 rounded-full">
                        {group.briefs.length} {group.briefs.length === 1 ? 'brief' : 'briefs'}
                      </span>
                    </div>

                    <button
                      onClick={() => handlePublishAll(group.dateStr, group.briefs)}
                      disabled={publishingGroups[group.dateStr]}
                      className="px-3 py-1.5 rounded-lg border border-[#426B55]/30 bg-[#426B55]/10 text-[#426B55] hover:bg-[#426B55] hover:text-white transition-colors text-xs font-mono font-medium flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {publishingGroups[group.dateStr] ? (
                        <>
                          <RefreshCw className="h-3 w-3 animate-spin" /> Publishing...
                        </>
                      ) : (
                        <>
                          <Check className="h-3 w-3" /> Publish All ({group.briefs.length})
                        </>
                      )}
                    </button>
                  </div>

                  {/* Draft Brief Cards */}
                  <div className="space-y-4">
                    {group.briefs.map((brief) => {
                      return (
                        <div
                          key={brief.id}
                          className="rounded-xl border border-[#E8E2D8] bg-white p-6 transition-all hover:border-[#D8C6AC] hover:shadow-[0_4px_20px_rgba(32,37,43,0.03)]"
                        >
                          {/* Card Meta Row */}
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <Badge sector={brief.sector as Sector} size="sm" />

                            <span className="text-xs text-[#777D83] font-mono inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-[#777D83] shrink-0" />
                              <span>{brief.district ? `${brief.district}, ` : ''}{brief.state}</span>
                            </span>

                            {(brief.fused_source_count ?? 1) > 1 && (
                              <span className="font-mono text-[10px] text-[#31577D] bg-[#31577D]/10 px-2 py-0.5 rounded border border-[#31577D]/20">
                                {brief.fused_source_count} sources fused
                              </span>
                            )}

                            {brief.rank_score != null && (
                              <span className="ml-auto font-mono text-[11px] text-[#777D83]">
                                Priority Rank:{' '}
                                <strong className="text-[#31577D] font-semibold">
                                  {brief.rank_score.toFixed(1)}
                                </strong>
                              </span>
                            )}
                          </div>

                          {/* Problem Title */}
                          <h3 className="font-sans text-lg sm:text-xl font-medium text-[#20252B] mb-3 leading-snug tracking-tight">
                            {brief.title}
                          </h3>

                          {/* 5 Intelligence Scores Row */}
                          <div className="grid grid-cols-5 gap-2 mb-4 p-3 rounded-lg bg-[#FAF8F5] border border-[#E8E2D8]">
                            {[
                              { label: 'Urgency', val: `${brief.urgency_score}/10` },
                              { label: 'Confidence', val: `${brief.confidence_score}%` },
                              { label: 'Novelty', val: brief.novelty_score ? `${brief.novelty_score}/10` : '—' },
                              { label: 'Signals', val: brief.signal_count || 1 },
                              { label: 'Sol Gap', val: brief.solution_gap_score ? `${brief.solution_gap_score}/10` : '—' },
                            ].map((metric) => (
                              <div key={metric.label} className="text-center">
                                <div className="font-serif text-sm sm:text-base font-semibold text-[#20252B]">
                                  {metric.val}
                                </div>
                                <div className="text-[9px] font-mono uppercase tracking-wider text-[#777D83] mt-0.5">
                                  {metric.label}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Problem Statement Excerpt */}
                          <p className="text-xs sm:text-sm text-[#3A4048] mb-4 leading-relaxed line-clamp-3">
                            {brief.problem_statement}
                          </p>

                          {/* Market Opportunity / TAM (if present) */}
                          {brief.tam_formula && (
                            <div className="mb-4 p-2.5 rounded bg-[#FAF8F5] border border-[#E8E2D8] flex items-center justify-between text-xs font-mono">
                              <span className="text-[#777D83] truncate mr-2">
                                <strong className="text-[#20252B]">TAM Est:</strong> {brief.tam_formula}
                              </span>
                              {brief.tam_value != null && (
                                <span className="text-[#426B55] font-semibold shrink-0">
                                  {formatTAM(brief.tam_value)}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Bottom Action Bar */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E8E2D8]">
                            {/* Source Link */}
                            {brief.source_url ? (
                              <a
                                href={brief.source_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#31577D] hover:underline"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>{brief.source_name || 'Original Source'}</span>
                              </a>
                            ) : (
                              <span className="text-xs font-mono text-[#777D83]">
                                Source: Verified Dossier
                              </span>
                            )}

                            {/* Review Actions */}
                            <div className="flex items-center gap-2">
                              {/* Preview Button */}
                              <button
                                onClick={() => setPreviewBrief(brief)}
                                className="px-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono text-[#20252B] hover:bg-[#FAF8F5] transition-colors flex items-center gap-1.5"
                              >
                                <Eye className="h-3 w-3 text-[#777D83]" />
                                <span>Preview</span>
                              </button>

                              {/* Reject Button */}
                              <button
                                onClick={() => setConfirmRejectBrief(brief)}
                                disabled={actionLoading === brief.id}
                                className="px-3 py-1.5 rounded-lg border border-[#E06D53]/30 bg-[#E06D53]/8 text-[#E06D53] hover:bg-[#E06D53] hover:text-white transition-colors text-xs font-mono flex items-center gap-1.5 disabled:opacity-50"
                              >
                                <X className="h-3 w-3" />
                                <span>Reject</span>
                              </button>

                              {/* Publish Button */}
                              <button
                                onClick={() => setConfirmPublishBrief(brief)}
                                disabled={actionLoading === brief.id}
                                className="px-3.5 py-1.5 rounded-lg bg-[#426B55] text-white hover:bg-[#345543] transition-colors text-xs font-mono font-medium flex items-center gap-1.5 disabled:opacity-50"
                              >
                                <Check className="h-3 w-3" />
                                <span>Publish</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

            {/* Infinite Scrolling Sentinel & Status */}
            {!loading && drafts.length > 0 && (
              <div ref={loadMoreRef} className="py-6 text-center">
                {loadingMore && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E8E2D8] text-xs font-mono text-[#31577D] shadow-sm">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>Loading more drafts ({drafts.length} of {stats.drafts})...</span>
                  </div>
                )}
                {!hasMore && (
                  <div className="text-xs font-mono text-[#777D83] py-2">
                    All {stats.drafts} drafts loaded
                  </div>
                )}
                {hasMore && !loadingMore && (
                  <button
                    onClick={() => loadMore()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono text-[#777D83] hover:text-[#20252B] hover:bg-[#FAF8F5] transition-colors"
                  >
                    <span>Load more drafts ({drafts.length} of {stats.drafts})</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Supporting Sidebar (~30%) */}
          <div className="lg:w-[30%] space-y-6">
            <div className="sticky top-20 space-y-6">
              {/* Card 1: Briefs by Sector */}
              <div className="rounded-xl border border-[#E8E2D8] bg-white p-5">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8E2D8]">
                  <h3 className="font-serif text-sm font-medium text-[#20252B]">
                    Pending by Sector
                  </h3>
                  <span className="font-mono text-[11px] text-[#777D83]">
                    {Object.values(stats.bySector || {}).reduce((a, b) => a + b, 0)} Drafts
                  </span>
                </div>

                <div className="space-y-3">
                  {Object.entries(stats.bySector || {})
                    .sort(([, a], [, b]) => b - a)
                    .map(([sector, count]) => {
                      const config = SECTOR_CONFIG[sector as Sector];
                      const maxCount = Math.max(...Object.values(stats.bySector || {}), 1);
                      if (!config) return null;
                      const SectorIcon = SECTOR_ICONS[sector] || Layers;
                      return (
                        <div key={sector}>
                          <div className="flex items-center justify-between text-xs mb-1 font-mono">
                            <span className="flex items-center gap-1.5 text-[#20252B]">
                              <SectorIcon className="h-3.5 w-3.5 shrink-0 text-[#31577D]" />
                              <span className="font-sans text-[12px]">{config.label}</span>
                            </span>
                            <span className="text-[#777D83] font-semibold">{count}</span>
                          </div>
                          <div className="h-1.5 bg-[#FAF8F5] border border-[#E8E2D8]/60 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500 bg-[#31577D]"
                              style={{
                                width: `${(count / maxCount) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}

                  {Object.keys(stats.bySector || {}).length === 0 && (
                    <p className="text-xs text-[#777D83] text-center py-2">
                      No active sector backlog
                    </p>
                  )}
                </div>
              </div>

              {/* Card 2: Recent Activity Feed */}
              <div className="rounded-xl border border-[#E8E2D8] bg-white p-5">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8E2D8]">
                  <h3 className="font-serif text-sm font-medium text-[#20252B]">
                    Recent Activity
                  </h3>
                  <span className="font-mono text-[10px] uppercase text-[#777D83]">Audit Trail</span>
                </div>

                <div className="space-y-3">
                  {recentActivity.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="text-xs pb-3 border-b border-[#E8E2D8]/60 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            item.status === 'published'
                              ? 'bg-[#426B55]/10 text-[#426B55]'
                              : 'bg-[#777D83]/10 text-[#777D83]'
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="font-mono text-[10px] text-[#777D83]">
                          {item.published_at || item.updated_at
                            ? new Date(item.published_at || item.updated_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : ''}
                        </span>
                      </div>
                      <p className="text-[#20252B] line-clamp-1 font-medium font-sans">
                        {item.title}
                      </p>
                    </div>
                  ))}

                  {recentActivity.length === 0 && (
                    <p className="text-xs text-[#777D83] text-center py-2">
                      No recent actions recorded
                    </p>
                  )}
                </div>
              </div>

              {/* Card 3: Keyboard Shortcuts */}
              <div className="rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] p-4 text-xs font-mono text-[#777D83]">
                <div className="text-[#20252B] font-semibold mb-2 flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#31577D]" />
                  <span>Keyboard Shortcuts</span>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span>Publish top draft:</span>
                    <kbd className="px-1.5 py-0.5 bg-white border border-[#E8E2D8] rounded text-[#20252B]">
                      P
                    </kbd>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Reject top draft:</span>
                    <kbd className="px-1.5 py-0.5 bg-white border border-[#E8E2D8] rounded text-[#20252B]">
                      R
                    </kbd>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Dismiss dialog:</span>
                    <kbd className="px-1.5 py-0.5 bg-white border border-[#E8E2D8] rounded text-[#20252B]">
                      Esc
                    </kbd>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ──────────────────────────────────────────────────────────
          PREVIEW MODAL
          ────────────────────────────────────────────────────────── */}
      {previewBrief && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20252B]/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border border-[#E8E2D8] rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#E8E2D8] flex items-center justify-between bg-[#FAF8F5]">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[#31577D]">
                  Brief Intelligence Preview
                </span>
                <span className="text-[#D8C6AC]">·</span>
                <Badge sector={previewBrief.sector as Sector} size="sm" />
              </div>
              <button
                onClick={() => setPreviewBrief(null)}
                className="p-1 rounded text-[#777D83] hover:text-[#20252B] hover:bg-[#E8E2D8]/50 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 text-[#20252B]">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-[#777D83] mb-2">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#777D83] shrink-0" />
                    <span>{previewBrief.state}</span>
                  </span>
                  <span>·</span>
                  <span>Urgency: {previewBrief.urgency_score}/10</span>
                  <span>·</span>
                  <span>Confidence: {previewBrief.confidence_score}%</span>
                </div>
                <h2 className="font-serif text-2xl font-medium text-[#20252B] leading-tight">
                  {previewBrief.title}
                </h2>
              </div>

              {/* Problem statement */}
              <div>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#777D83] mb-2 font-medium">
                  Problem Statement
                </h4>
                <p className="text-sm text-[#3A4048] leading-relaxed">
                  {previewBrief.problem_statement}
                </p>
              </div>

              {/* Affected Who & Reach */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-[#FAF8F5] border border-[#E8E2D8]">
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#777D83] mb-1 font-medium">
                    Affected Demographic
                  </h4>
                  <p className="text-xs text-[#20252B]">{previewBrief.affected_who}</p>
                </div>
                {previewBrief.affected_count && (
                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#777D83] mb-1 font-medium">
                      Estimated Population Reach
                    </h4>
                    <p className="text-xs font-mono text-[#20252B] font-semibold">
                      {previewBrief.affected_count.toLocaleString()} people
                    </p>
                  </div>
                )}
              </div>

              {/* Existing Attempts */}
              {previewBrief.existing_attempts && (
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#777D83] mb-2 font-medium">
                    Existing Attempts &amp; Solution Gaps
                  </h4>
                  <p className="text-xs text-[#3A4048] leading-relaxed">
                    {previewBrief.existing_attempts}
                  </p>
                  {previewBrief.why_existing_fail && (
                    <p className="text-xs text-[#E06D53] mt-2 font-mono">
                      Failure point: {previewBrief.why_existing_fail}
                    </p>
                  )}
                </div>
              )}

              {/* TAM */}
              {previewBrief.tam_formula && (
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#777D83] mb-2 font-medium">
                    Addressable Opportunity
                  </h4>
                  <div className="p-3 rounded bg-[#FAF8F5] border border-[#E8E2D8] font-mono text-xs text-[#20252B]">
                    {previewBrief.tam_formula}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[#E8E2D8] bg-[#FAF8F5] flex items-center justify-between">
              <button
                onClick={() => setPreviewBrief(null)}
                className="px-4 py-2 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono text-[#20252B] hover:bg-[#FAF8F5]"
              >
                Close Preview
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const b = previewBrief;
                    setPreviewBrief(null);
                    setConfirmRejectBrief(b);
                  }}
                  className="px-4 py-2 rounded-lg border border-[#E06D53]/30 bg-[#E06D53]/10 text-[#E06D53] hover:bg-[#E06D53] hover:text-white transition-colors text-xs font-mono"
                >
                  Reject Brief
                </button>
                <button
                  onClick={() => {
                    const b = previewBrief;
                    setPreviewBrief(null);
                    setConfirmPublishBrief(b);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#426B55] text-white hover:bg-[#345543] transition-colors text-xs font-mono font-medium flex items-center gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" /> Publish to Public
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────
          CONFIRM PUBLISH MODAL
          ────────────────────────────────────────────────────────── */}
      {confirmPublishBrief && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20252B]/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border border-[#E8E2D8] rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#426B55] font-serif text-lg font-medium">
              <CheckCircle2 className="h-5 w-5" />
              <span>Confirm Publication</span>
            </div>
            <p className="text-xs text-[#777D83] leading-relaxed">
              You are about to publish this research dossier to the public Bharat Brief platform. It will be indexed immediately in the discovery registry.
            </p>
            <div className="p-3 bg-[#FAF8F5] border border-[#E8E2D8] rounded-lg text-xs font-medium text-[#20252B]">
              {confirmPublishBrief.title}
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmPublishBrief(null)}
                className="px-3.5 py-1.5 rounded-lg border border-[#E8E2D8] text-xs font-mono text-[#777D83] hover:text-[#20252B]"
              >
                Cancel
              </button>
              <button
                onClick={() => handlePublish(confirmPublishBrief)}
                disabled={actionLoading === confirmPublishBrief.id}
                className="px-4 py-1.5 rounded-lg bg-[#426B55] text-white hover:bg-[#345543] text-xs font-mono font-medium flex items-center gap-1.5"
              >
                {actionLoading === confirmPublishBrief.id ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                <span>Confirm &amp; Publish</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────
          CONFIRM REJECT MODAL
          ────────────────────────────────────────────────────────── */}
      {confirmRejectBrief && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20252B]/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border border-[#E8E2D8] rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#E06D53] font-serif text-lg font-medium">
              <AlertCircle className="h-5 w-5" />
              <span>Reject &amp; Archive Brief</span>
            </div>
            <p className="text-xs text-[#777D83] leading-relaxed">
              This draft will be removed from the review queue and archived. It will not appear on the public platform.
            </p>
            <div className="p-3 bg-[#FAF8F5] border border-[#E8E2D8] rounded-lg text-xs font-medium text-[#20252B]">
              {confirmRejectBrief.title}
            </div>
            <div>
              <label className="block text-[11px] font-mono text-[#777D83] uppercase mb-1">
                Optional Editorial Note
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Reason for archival / rejection..."
                rows={2}
                className="w-full px-3 py-2 text-xs border border-[#E8E2D8] rounded-lg bg-[#FAF8F5] focus:bg-white focus:border-[#E06D53] outline-none font-sans"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setConfirmRejectBrief(null);
                  setRejectReason('');
                }}
                className="px-3.5 py-1.5 rounded-lg border border-[#E8E2D8] text-xs font-mono text-[#777D83] hover:text-[#20252B]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(confirmRejectBrief)}
                disabled={actionLoading === confirmRejectBrief.id}
                className="px-4 py-1.5 rounded-lg bg-[#E06D53] text-white hover:bg-[#c9583f] text-xs font-mono font-medium flex items-center gap-1.5"
              >
                {actionLoading === confirmRejectBrief.id ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <X className="h-3.5 w-3.5" />
                )}
                <span>Archive Brief</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

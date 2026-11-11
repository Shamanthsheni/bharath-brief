'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Brief, Sector } from '@/lib/types';
import { SECTOR_CONFIG, formatTAM, timeAgo } from '@/lib/utils';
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
  Edit3,
  RotateCcw,
  Globe,
} from 'lucide-react';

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

export default function PublishesPage() {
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

  const [publishedBriefs, setPublishedBriefs] = useState<Brief[]>([]);
  const [stats, setStats] = useState({
    totalPublished: 0,
    totalSignals: 0,
    highUrgencyCount: 0,
    bySector: {} as Record<string, number>,
  });
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'urgency' | 'rank' | 'signals' | 'title'>('newest');

  // Modals
  const [previewBrief, setPreviewBrief] = useState<Brief | null>(null);
  const [editBrief, setEditBrief] = useState<Brief | null>(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    problem_statement: '',
    affected_who: '',
    urgency_score: 5,
    tam_formula: '',
    tam_value: '' as string | number,
    sector: 'health' as Sector,
  });
  const [unpublishBrief, setUnpublishBrief] = useState<Brief | null>(null);
  const [unpublishTarget, setUnpublishTarget] = useState<'draft' | 'archived'>('draft');

  const getPassword = useCallback(() => {
    return sessionStorage.getItem('bb_admin') || password;
  }, [password]);

  const fetchPublished = useCallback(async (pw?: string) => {
    setLoading(true);
    try {
      const adminPw = pw || getPassword();
      const res = await fetch(`/api/admin/published`, {
        headers: { Authorization: `Bearer ${adminPw}` },
      });

      if (res.status === 401) {
        setLoginError('Invalid administrative key. Access denied.');
        setAuthenticated(false);
        sessionStorage.removeItem('bb_admin');
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setPublishedBriefs(data.briefs || []);
        if (data.stats) {
          setStats(data.stats);
        }
        setLastRefreshed(new Date());
        setLoginError(null);
      } else {
        setLoginError('Could not retrieve published problems. Please check server status.');
      }
    } catch (err) {
      console.error('Failed to fetch published briefs:', err);
      setLoginError('Network error connecting to administrative endpoint.');
    } finally {
      setLoading(false);
      setIsLoggingIn(false);
    }
  }, [getPassword]);

  // Initial load
  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;

    async function loadInitial() {
      try {
        const adminPw = sessionStorage.getItem('bb_admin') || password;
        if (!adminPw) return;
        const res = await fetch(`/api/admin/published`, {
          headers: { Authorization: `Bearer ${adminPw}` },
        });

        if (cancelled) return;

        if (res.status === 401) {
          setLoginError('Invalid administrative key. Access denied.');
          setAuthenticated(false);
          sessionStorage.removeItem('bb_admin');
          return;
        }

        if (res.ok) {
          const data = await res.json();
          if (cancelled) return;
          setPublishedBriefs(data.briefs || []);
          if (data.stats) {
            setStats(data.stats);
          }
          setLastRefreshed(new Date());
        }
      } catch (err) {
        console.error('Initial fetch published error:', err);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, [authenticated, password]);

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
    await fetchPublished(password);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('bb_admin');
    setAuthenticated(false);
    setPassword('');
    setPublishedBriefs([]);
    setLoginError(null);
  };

  // Open edit modal
  const handleOpenEdit = (brief: Brief) => {
    setEditBrief(brief);
    setEditFormData({
      title: brief.title,
      problem_statement: brief.problem_statement,
      affected_who: brief.affected_who,
      urgency_score: brief.urgency_score,
      tam_formula: brief.tam_formula || '',
      tam_value: brief.tam_value != null ? brief.tam_value : '',
      sector: brief.sector,
    });
  };

  // Save edits
  const handleSaveEdit = async () => {
    if (!editBrief) return;
    setActionLoading(editBrief.id);
    try {
      const res = await fetch(`/api/admin/published`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getPassword()}`,
        },
        body: JSON.stringify({
          id: editBrief.id,
          edits: {
            title: editFormData.title,
            problem_statement: editFormData.problem_statement,
            affected_who: editFormData.affected_who,
            urgency_score: Number(editFormData.urgency_score),
            tam_formula: editFormData.tam_formula || null,
            tam_value: editFormData.tam_value ? Number(editFormData.tam_value) : null,
            sector: editFormData.sector,
          },
        }),
      });

      if (res.ok) {
        const { brief: updated } = await res.json();
        setPublishedBriefs((prev) =>
          prev.map((b) => (b.id === updated.id ? { ...b, ...updated } : b))
        );
        setEditBrief(null);
      }
    } catch (err) {
      console.error('Failed to save edit:', err);
    } finally {
      setActionLoading(null);
    }
  };

  // Unpublish action
  const handleUnpublish = async () => {
    if (!unpublishBrief) return;
    setActionLoading(unpublishBrief.id);
    try {
      const res = await fetch(`/api/admin/unpublish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getPassword()}`,
        },
        body: JSON.stringify({
          id: unpublishBrief.id,
          targetStatus: unpublishTarget,
        }),
      });

      if (res.ok) {
        setPublishedBriefs((prev) => prev.filter((b) => b.id !== unpublishBrief.id));
        setStats((s) => ({
          ...s,
          totalPublished: Math.max(0, s.totalPublished - 1),
          highUrgencyCount:
            (unpublishBrief.urgency_score || 0) >= 8
              ? Math.max(0, s.highUrgencyCount - 1)
              : s.highUrgencyCount,
        }));
        setUnpublishBrief(null);
      }
    } catch (err) {
      console.error('Failed to unpublish brief:', err);
    } finally {
      setActionLoading(null);
    }
  };

  // Filtered & sorted briefs
  const filteredBriefs = useMemo(() => {
    return publishedBriefs.filter((b) => {
      const matchesSearch =
        !searchQuery.trim() ||
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.problem_statement.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.slug.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSector = selectedSector === 'all' || b.sector === selectedSector;

      let matchesUrgency = true;
      if (urgencyFilter === 'critical') matchesUrgency = (b.urgency_score || 0) >= 8;
      else if (urgencyFilter === 'moderate') matchesUrgency = (b.urgency_score || 0) >= 5 && (b.urgency_score || 0) < 8;
      else if (urgencyFilter === 'low') matchesUrgency = (b.urgency_score || 0) < 5;

      return matchesSearch && matchesSector && matchesUrgency;
    });
  }, [publishedBriefs, searchQuery, selectedSector, urgencyFilter]);

  const sortedBriefs = useMemo(() => {
    return [...filteredBriefs].sort((a, b) => {
      if (sortBy === 'urgency') {
        return (b.urgency_score || 0) - (a.urgency_score || 0);
      }
      if (sortBy === 'rank') {
        return (b.rank_score || 0) - (a.rank_score || 0);
      }
      if (sortBy === 'signals') {
        return (b.signal_count || 1) - (a.signal_count || 1);
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      // default: newest published first
      const dateA = a.published_at || a.created_at || '';
      const dateB = b.published_at || b.created_at || '';
      return dateB.localeCompare(dateA);
    });
  }, [filteredBriefs, sortBy]);

  // Sector breakdown count
  const sectorCount = useMemo(() => {
    return Object.keys(stats.bySector || {}).length;
  }, [stats.bySector]);

  // ──────────────────────────────────────────────────────────
  // LOGIN SCREEN
  // ──────────────────────────────────────────────────────────
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-between text-[#20252B]">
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

        <div className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="w-full max-w-[410px]">
            <div className="bg-white border border-[#E8E2D8] rounded-xl p-8 shadow-[0_2px_16px_rgba(32,37,43,0.04)]">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E8E2D8]/80">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#31577D] font-medium bg-[#31577D]/8 px-2.5 py-1 rounded">
                  BHARAT BRIEF / ADMINISTRATION
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#777D83]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#426B55]" />
                  Secure
                </span>
              </div>

              <div className="mb-6">
                <h1 className="font-serif text-2xl font-medium tracking-tight text-[#20252B]">
                  Admin Dashboard
                </h1>
                <p className="text-xs text-[#777D83] mt-2 leading-relaxed">
                  Sign in to manage research briefs and review incoming intelligence.
                </p>
              </div>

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

              <div className="mt-6 pt-5 border-t border-[#E8E2D8] flex items-center justify-between text-[11px] font-mono text-[#777D83]/80">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#31577D]" /> Session protected
                </span>
                <span>v5.0 Intelligence Ops</span>
              </div>
            </div>
          </div>
        </div>

        <div className="py-4 border-t border-[#E8E2D8] text-center text-xs text-[#777D83] font-mono">
          © {new Date().getFullYear()} Bharat Brief · Internal Administration Only
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────
  // AUTHENTICATED PUBLISHES DASHBOARD
  // ──────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#20252B]">
      {/* 1. Dedicated Admin Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E8E2D8] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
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
                {publishedBriefs.length > 0 && (
                  <span className="bg-[#31577D] text-white text-[10px] px-1.5 py-0.2 rounded-full font-sans">
                    {publishedBriefs.length}
                  </span>
                )}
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
              onClick={() => fetchPublished()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono text-[#20252B] hover:bg-[#F5F0E7] transition-colors disabled:opacity-50"
              title="Refresh published list"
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
        {/* Header Section */}
        <div className="mb-8 pb-6 border-b border-[#E8E2D8]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#20252B]">
                Published Problems Registry
              </h1>
              <p className="text-sm text-[#777D83] mt-2 max-w-2xl leading-relaxed">
                Manage all live problems active on Bharat Brief. Edit problem dossiers, inspect source links, or unpublish entries from discovery.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-[#777D83] shrink-0 self-start sm:self-end">
              <Clock className="h-3.5 w-3.5 text-[#31577D]" />
              <span>
                Updated {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {/* 4 Statistics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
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
                Active in open registry
              </div>
            </div>

            {/* Critical Urgency */}
            <div className="p-5 rounded-xl border border-[#E8E2D8] bg-white transition-all hover:border-[#31577D]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#777D83]">
                  Critical Urgency
                </span>
                <AlertCircle className="h-3.5 w-3.5 text-[#31577D]" />
              </div>
              <div className="font-serif text-3xl font-medium text-[#20252B]">
                {stats.highUrgencyCount}
              </div>
              <div className="text-[11px] font-mono text-[#777D83] mt-1">
                Urgency score &ge; 8 / 10
              </div>
            </div>

            {/* Corroborated Signals */}
            <div className="p-5 rounded-xl border border-[#E8E2D8] bg-white transition-all hover:border-[#31577D]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#777D83]">
                  Signals Corroborated
                </span>
                <TrendingUp className="h-3.5 w-3.5 text-[#31577D]" />
              </div>
              <div className="font-serif text-3xl font-medium text-[#20252B]">
                {stats.totalSignals.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono text-[#777D83] mt-1">
                Across published briefs
              </div>
            </div>

            {/* Sectors Covered */}
            <div className="p-5 rounded-xl border border-[#E8E2D8] bg-white transition-all hover:border-[#31577D]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#777D83]">
                  Sectors Covered
                </span>
                <Globe className="h-3.5 w-3.5 text-[#31577D]" />
              </div>
              <div className="font-serif text-3xl font-medium text-[#20252B]">
                {sectorCount} / 12
              </div>
              <div className="text-[11px] font-mono text-[#777D83] mt-1">
                Active problem sectors
              </div>
            </div>
          </div>
        </div>

        {/* 2. Controls & List Section */}
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-xl border border-[#E8E2D8] bg-white">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="h-3.5 w-3.5 text-[#777D83] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search published problems, states, keywords..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#E8E2D8] bg-[#FAF8F5]/50 text-xs text-[#20252B] placeholder:text-[#777D83] focus:bg-white focus:border-[#31577D] outline-none font-sans"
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

            {/* Dropdown Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Sector Filter */}
              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#E8E2D8] bg-[#FAF8F5]/50 text-xs text-[#20252B] focus:border-[#31577D] outline-none font-mono"
              >
                <option value="all">All Sectors ({publishedBriefs.length})</option>
                {Object.entries(stats.bySector || {}).map(([sec, count]) => (
                  <option key={sec} value={sec}>
                    {SECTOR_CONFIG[sec as Sector]?.label || sec} ({count})
                  </option>
                ))}
              </select>

              {/* Urgency Filter */}
              <select
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#E8E2D8] bg-[#FAF8F5]/50 text-xs text-[#20252B] focus:border-[#31577D] outline-none font-mono"
              >
                <option value="all">All Urgencies</option>
                <option value="critical">Critical (&ge; 8)</option>
                <option value="moderate">Moderate (5 - 7)</option>
                <option value="low">Low (&lt; 5)</option>
              </select>

              {/* Sort By */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3 py-2 rounded-lg border border-[#E8E2D8] bg-[#FAF8F5]/50 text-xs text-[#20252B] focus:border-[#31577D] outline-none font-mono"
              >
                <option value="newest">Recently Published</option>
                <option value="urgency">Highest Urgency</option>
                <option value="rank">Highest Rank</option>
                <option value="signals">Most Corroborated Signals</option>
                <option value="title">Title A - Z</option>
              </select>
            </div>
          </div>

          {/* Results Summary Counter */}
          <div className="flex items-center justify-between text-xs font-mono text-[#777D83] px-1">
            <span>
              Showing <strong className="text-[#20252B]">{sortedBriefs.length}</strong> of{' '}
              {publishedBriefs.length} published problems
            </span>
            {(searchQuery || selectedSector !== 'all' || urgencyFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSector('all');
                  setUrgencyFilter('all');
                }}
                className="text-[#31577D] underline hover:text-[#254463]"
              >
                Reset active filters
              </button>
            )}
          </div>

          {/* Loading Skeletons */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-6 rounded-xl border border-[#E8E2D8] bg-white animate-pulse space-y-3">
                  <div className="h-5 w-32 bg-[#E8E2D8]/60 rounded" />
                  <div className="h-6 w-3/4 bg-[#E8E2D8]/70 rounded" />
                  <div className="h-10 w-full bg-[#FAF8F5] rounded border border-[#E8E2D8]" />
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && sortedBriefs.length === 0 && (
            <div className="rounded-xl border border-[#E8E2D8] bg-white p-12 text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#31577D]/10 text-[#31577D] mb-4">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-lg font-medium text-[#20252B]">
                {publishedBriefs.length === 0
                  ? 'No published problems yet.'
                  : 'No matching problems found.'}
              </h3>
              <p className="text-xs text-[#777D83] max-w-md mx-auto mt-2 leading-relaxed">
                {publishedBriefs.length === 0
                  ? 'Problems approved from the draft queue will appear here where you can inspect, edit, or unpublish them.'
                  : 'Try adjusting your search keywords, sector selection, or urgency filter.'}
              </p>
              {publishedBriefs.length === 0 ? (
                <Link
                  href="/admin"
                  className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#31577D] text-white text-xs font-mono"
                >
                  Go to Draft Queue
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSector('all');
                    setUrgencyFilter('all');
                  }}
                  className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E8E2D8] text-xs font-mono text-[#20252B]"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          )}

          {/* Published Problems Cards List */}
          {!loading && (
            <div className="space-y-4">
              {sortedBriefs.map((brief) => {
                const SectorIcon = SECTOR_ICONS[brief.sector] || Layers;
                return (
                  <div
                    key={brief.id}
                    className="rounded-xl border border-[#E8E2D8] bg-white p-6 transition-all hover:border-[#D8C6AC] hover:shadow-[0_4px_20px_rgba(32,37,43,0.03)]"
                  >
                    {/* Meta Row */}
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#31577D]/20 bg-[#31577D]/5 text-xs text-[#31577D] font-medium">
                        <SectorIcon className="h-3 w-3 text-[#31577D]" />
                        <span>{SECTOR_CONFIG[brief.sector as Sector]?.label || brief.sector}</span>
                      </div>

                      <span className="text-xs text-[#777D83] font-mono inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#777D83] shrink-0" />
                        <span>{brief.district ? `${brief.district}, ` : ''}{brief.state}</span>
                      </span>

                      <span className="text-[#D8C6AC]">·</span>

                      <span className="text-xs text-[#777D83] font-mono">
                        Published {brief.published_at ? timeAgo(brief.published_at) : 'recently'}
                      </span>

                      {(brief.signal_count ?? 1) > 1 && (
                        <span className="font-mono text-[10px] text-[#31577D] bg-[#31577D]/10 px-2 py-0.5 rounded border border-[#31577D]/20">
                          {brief.signal_count} signals corroborated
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

                    {/* Addressable Opportunity / TAM */}
                    {brief.tam_formula && (
                      <div className="mb-4 p-2.5 rounded bg-[#FAF8F5] border border-[#E8E2D8] flex items-center justify-between text-xs font-mono">
                        <span className="text-[#777D83] truncate mr-2">
                          <strong className="text-[#20252B]">TAM Est:</strong> {brief.tam_formula}
                        </span>
                        {brief.tam_value != null && (
                          <span className="text-[#31577D] font-semibold shrink-0">
                            {formatTAM(brief.tam_value)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Bottom Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E8E2D8]">
                      {/* Slug / Public URL */}
                      <span className="text-xs font-mono text-[#777D83] truncate max-w-xs sm:max-w-md">
                        /briefs/{brief.slug}
                      </span>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2">
                        {/* Live Link */}
                        <Link
                          href={`/briefs/${brief.slug}`}
                          target="_blank"
                          className="px-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono text-[#31577D] hover:bg-[#FAF8F5] transition-colors flex items-center gap-1.5"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>View Live</span>
                        </Link>

                        {/* Preview Brief */}
                        <button
                          onClick={() => setPreviewBrief(brief)}
                          className="px-3 py-1.5 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono text-[#20252B] hover:bg-[#FAF8F5] transition-colors flex items-center gap-1.5"
                        >
                          <Eye className="h-3 w-3 text-[#777D83]" />
                          <span>Preview</span>
                        </button>

                        {/* Edit Problem */}
                        <button
                          onClick={() => handleOpenEdit(brief)}
                          className="px-3 py-1.5 rounded-lg border border-[#31577D]/30 bg-[#31577D]/8 text-[#31577D] hover:bg-[#31577D] hover:text-white transition-colors text-xs font-mono flex items-center gap-1.5"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>

                        {/* Unpublish */}
                        <button
                          onClick={() => setUnpublishBrief(brief)}
                          className="px-3 py-1.5 rounded-lg border border-[#E06D53]/30 bg-[#E06D53]/8 text-[#E06D53] hover:bg-[#E06D53] hover:text-white transition-colors text-xs font-mono flex items-center gap-1.5"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Unpublish</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ──────────────────────────────────────────────────────────
          EDIT MODAL
          ────────────────────────────────────────────────────────── */}
      {editBrief && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20252B]/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border border-[#E8E2D8] rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#E8E2D8] flex items-center justify-between bg-[#FAF8F5]">
              <div className="flex items-center gap-2">
                <Edit3 className="h-4 w-4 text-[#31577D]" />
                <span className="font-serif text-base font-medium text-[#20252B]">
                  Edit Published Problem
                </span>
              </div>
              <button
                onClick={() => setEditBrief(null)}
                className="p-1 rounded text-[#777D83] hover:text-[#20252B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form Body */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              <div>
                <label className="block font-mono uppercase tracking-wider text-[#777D83] mb-1 font-medium">
                  Problem Title
                </label>
                <input
                  type="text"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E8E2D8] text-sm text-[#20252B] focus:border-[#31577D] outline-none"
                />
              </div>

              <div>
                <label className="block font-mono uppercase tracking-wider text-[#777D83] mb-1 font-medium">
                  Problem Statement
                </label>
                <textarea
                  value={editFormData.problem_statement}
                  onChange={(e) => setEditFormData({ ...editFormData, problem_statement: e.target.value })}
                  rows={5}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E8E2D8] text-xs text-[#20252B] focus:border-[#31577D] outline-none leading-relaxed font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono uppercase tracking-wider text-[#777D83] mb-1 font-medium">
                    Sector
                  </label>
                  <select
                    value={editFormData.sector}
                    onChange={(e) => setEditFormData({ ...editFormData, sector: e.target.value as Sector })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E2D8] text-xs text-[#20252B] focus:border-[#31577D] outline-none font-mono"
                  >
                    {Object.entries(SECTOR_CONFIG).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono uppercase tracking-wider text-[#777D83] mb-1 font-medium">
                    Urgency Score (1 - 10)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={editFormData.urgency_score}
                    onChange={(e) => setEditFormData({ ...editFormData, urgency_score: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E2D8] text-xs text-[#20252B] focus:border-[#31577D] outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono uppercase tracking-wider text-[#777D83] mb-1 font-medium">
                  Affected Demographic / Beneficiaries
                </label>
                <input
                  type="text"
                  value={editFormData.affected_who}
                  onChange={(e) => setEditFormData({ ...editFormData, affected_who: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E8E2D8] text-xs text-[#20252B] focus:border-[#31577D] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono uppercase tracking-wider text-[#777D83] mb-1 font-medium">
                    TAM Formula
                  </label>
                  <input
                    type="text"
                    value={editFormData.tam_formula}
                    onChange={(e) => setEditFormData({ ...editFormData, tam_formula: e.target.value })}
                    placeholder="e.g. 1.2M clinics × ₹15,000/yr"
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E2D8] text-xs text-[#20252B] focus:border-[#31577D] outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-mono uppercase tracking-wider text-[#777D83] mb-1 font-medium">
                    TAM Value in Rupees (Optional)
                  </label>
                  <input
                    type="number"
                    value={editFormData.tam_value}
                    onChange={(e) => setEditFormData({ ...editFormData, tam_value: e.target.value })}
                    placeholder="e.g. 1800000000"
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E2D8] text-xs text-[#20252B] focus:border-[#31577D] outline-none font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#E8E2D8] bg-[#FAF8F5] flex items-center justify-end gap-2">
              <button
                onClick={() => setEditBrief(null)}
                className="px-4 py-2 rounded-lg border border-[#E8E2D8] text-xs font-mono text-[#777D83] hover:text-[#20252B]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={actionLoading === editBrief.id}
                className="px-4 py-2 rounded-lg bg-[#31577D] text-white hover:bg-[#254463] text-xs font-mono font-medium flex items-center gap-1.5 disabled:opacity-50"
              >
                {actionLoading === editBrief.id ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────
          UNPUBLISH MODAL
          ────────────────────────────────────────────────────────── */}
      {unpublishBrief && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20252B]/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border border-[#E8E2D8] rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#E06D53] font-serif text-lg font-medium">
              <RotateCcw className="h-5 w-5" />
              <span>Unpublish Problem Brief</span>
            </div>
            <p className="text-xs text-[#777D83] leading-relaxed">
              This will remove the problem brief from public discovery and API listings. Choose the destination state for this record:
            </p>

            <div className="p-3 bg-[#FAF8F5] border border-[#E8E2D8] rounded-lg text-xs font-medium text-[#20252B]">
              {unpublishBrief.title}
            </div>

            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2 p-2.5 rounded-lg border border-[#E8E2D8] cursor-pointer hover:bg-[#FAF8F5]">
                <input
                  type="radio"
                  name="unpublishTarget"
                  checked={unpublishTarget === 'draft'}
                  onChange={() => setUnpublishTarget('draft')}
                  className="text-[#31577D]"
                />
                <div>
                  <div className="font-medium text-[#20252B]">Return to Draft Queue</div>
                  <div className="text-[11px] text-[#777D83]">Available for editorial re-review and re-publishing</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-lg border border-[#E8E2D8] cursor-pointer hover:bg-[#FAF8F5]">
                <input
                  type="radio"
                  name="unpublishTarget"
                  checked={unpublishTarget === 'archived'}
                  onChange={() => setUnpublishTarget('archived')}
                  className="text-[#31577D]"
                />
                <div>
                  <div className="font-medium text-[#20252B]">Archive Record</div>
                  <div className="text-[11px] text-[#777D83]">Deactivated and stored in operational archive</div>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setUnpublishBrief(null)}
                className="px-3.5 py-1.5 rounded-lg border border-[#E8E2D8] text-xs font-mono text-[#777D83] hover:text-[#20252B]"
              >
                Cancel
              </button>
              <button
                onClick={handleUnpublish}
                disabled={actionLoading === unpublishBrief.id}
                className="px-4 py-1.5 rounded-lg bg-[#E06D53] text-white hover:bg-[#c9583f] text-xs font-mono font-medium flex items-center gap-1.5"
              >
                {actionLoading === unpublishBrief.id ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" />
                )}
                <span>Confirm Unpublish</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────
          PREVIEW MODAL
          ────────────────────────────────────────────────────────── */}
      {previewBrief && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20252B]/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border border-[#E8E2D8] rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8E2D8] flex items-center justify-between bg-[#FAF8F5]">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[#31577D]">
                  Published Intelligence Dossier
                </span>
                <span className="text-[#D8C6AC]">·</span>
                <Badge sector={previewBrief.sector as Sector} size="sm" />
              </div>
              <button
                onClick={() => setPreviewBrief(null)}
                className="p-1 rounded text-[#777D83] hover:text-[#20252B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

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

              <div>
                <h4 className="font-mono text-xs uppercase tracking-wider text-[#777D83] mb-2 font-medium">
                  Problem Statement
                </h4>
                <p className="text-sm text-[#3A4048] leading-relaxed">
                  {previewBrief.problem_statement}
                </p>
              </div>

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

            <div className="px-6 py-4 border-t border-[#E8E2D8] bg-[#FAF8F5] flex items-center justify-between">
              <button
                onClick={() => setPreviewBrief(null)}
                className="px-4 py-2 rounded-lg border border-[#E8E2D8] bg-white text-xs font-mono text-[#20252B] hover:bg-[#FAF8F5]"
              >
                Close Preview
              </button>

              <div className="flex items-center gap-2">
                <Link
                  href={`/briefs/${previewBrief.slug}`}
                  target="_blank"
                  className="px-4 py-2 rounded-lg bg-[#31577D] text-white hover:bg-[#254463] text-xs font-mono font-medium flex items-center gap-1.5"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> View Live Problem
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

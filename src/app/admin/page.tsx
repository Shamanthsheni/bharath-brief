'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { UrgencyMeter } from '@/components/ui/UrgencyMeter';
import type { Brief, Sector } from '@/lib/types';
import { SECTOR_CONFIG } from '@/lib/utils';
import { Check, X, ExternalLink, LogIn, RefreshCw } from 'lucide-react';

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [drafts, setDrafts] = useState<Brief[]>([]);
  const [stats, setStats] = useState({ drafts: 0, published: 0, bySector: {} as Record<string, number> });
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [publishingGroups, setPublishingGroups] = useState<Record<string, boolean>>({});

  // Check sessionStorage on mount
  useEffect(() => {
    const saved = sessionStorage.getItem('bb_admin');
    if (saved) setAuthenticated(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    sessionStorage.setItem('bb_admin', password);
    setAuthenticated(true);
    fetchDrafts(password);
  };

  const getPassword = () => sessionStorage.getItem('bb_admin') || password;

  const fetchDrafts = useCallback(async (pw?: string) => {
    setLoading(true);
    try {
      const adminPw = pw || getPassword();
      const draftRes = await fetch(`/api/admin/drafts`, {
        headers: { 'Authorization': `Bearer ${adminPw}` },
      });
      if (draftRes.ok) {
        const data = await draftRes.json();
        setDrafts(data.briefs || []);
        setStats(data.stats || stats);
      }
    } catch (err) {
      console.error('Failed to fetch drafts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) fetchDrafts();
  }, [authenticated, fetchDrafts]);

  const handlePublish = async (brief: Brief) => {
    setActionLoading(brief.id);
    try {
      const res = await fetch('/api/admin/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getPassword()}`,
        },
        body: JSON.stringify({ id: brief.id }),
      });
      if (res.ok) {
        setDrafts((prev) => prev.filter((d) => d.id !== brief.id));
        setStats((s) => ({ ...s, drafts: s.drafts - 1, published: s.published + 1 }));
      }
    } catch (err) {
      console.error('Publish error:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (brief: Brief) => {
    setActionLoading(brief.id);
    try {
      const res = await fetch('/api/admin/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getPassword()}`,
        },
        body: JSON.stringify({ id: brief.id }),
      });
      if (res.ok) {
        setDrafts((prev) => prev.filter((d) => d.id !== brief.id));
        setStats((s) => ({ ...s, drafts: s.drafts - 1 }));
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
                'Authorization': `Bearer ${getPassword()}`,
              },
              body: JSON.stringify({ id: brief.id }),
            });
            return { id: brief.id, ok: res.ok };
          } catch (err) {
            console.error(`Failed to publish brief ${brief.id}:`, err);
            return { id: brief.id, ok: false };
          }
        })
      );

      const successfulIds = results.filter((r) => r.ok).map((r) => r.id);

      if (successfulIds.length > 0) {
        setDrafts((prev) => prev.filter((d) => !successfulIds.includes(d.id)));
        setStats((s) => ({
          ...s,
          drafts: s.drafts - successfulIds.length,
          published: s.published + successfulIds.length,
        }));
      }
    } catch (err) {
      console.error('Publish all error:', err);
    } finally {
      setPublishingGroups((prev) => ({ ...prev, [dateStr]: false }));
    }
  };

  // Sort and group briefs
  const sortedDrafts = useMemo(() => {
    return [...drafts].sort((a, b) => {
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
  }, [drafts]);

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
      if (e.key === 'p' || e.key === 'P') handlePublish(sortedDrafts[0]);
      if (e.key === 'r' || e.key === 'R') handleReject(sortedDrafts[0]);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [authenticated, sortedDrafts]);

  // Login form
  if (!authenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <form onSubmit={handleLogin} className="w-full max-w-sm p-8 rounded-2xl border border-border bg-surface shadow-lg">
          <div className="text-center mb-6">
            <div className="h-12 w-12 rounded-xl mx-auto mb-3 flex items-center justify-center text-white font-bold"
              style={{ background: 'linear-gradient(135deg, var(--brand), var(--accent))' }}>
              BB
            </div>
            <h1 className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>Admin Dashboard</h1>
            <p className="text-sm text-ink-500 mt-1">Enter password to continue</p>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-4 py-3 rounded-lg border border-border text-sm focus:border-brand focus:ring-2 focus:ring-brand/20 outline-none mb-4"
            autoFocus
          />
          <Button type="submit" className="w-full">
            <LogIn className="h-4 w-4" /> Sign In
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
          Admin Dashboard
        </h1>
        <Button variant="ghost" size="sm" onClick={() => fetchDrafts()}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left: Draft Queue (60%) */}
        <div className="lg:w-[60%] space-y-8">
          <h2 className="text-sm font-semibold text-ink-500 uppercase tracking-wider">
            Draft Queue ({drafts.length})
          </h2>

          {drafts.length === 0 && !loading && (
            <div className="text-center py-16 text-ink-500">
              <p className="text-4xl mb-3">✅</p>
              <p className="font-medium">All caught up!</p>
              <p className="text-sm">No drafts waiting for review.</p>
            </div>
          )}

          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-border p-6 animate-pulse">
                  <div className="skeleton h-5 w-3/4 mb-3 rounded" />
                  <div className="skeleton h-4 w-full mb-2 rounded" />
                  <div className="skeleton h-4 w-2/3 rounded" />
                </div>
              ))}
            </div>
          )}

          {!loading && groupedDrafts.map((group) => (
            <div key={group.dateStr} className="space-y-4">
              {/* Sticky Date Section Header */}
              <div className="sticky top-16 z-10 bg-background/95 backdrop-blur-md py-3 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-4 flex-grow mr-4">
                  <span className="text-base font-bold text-ink-900 whitespace-nowrap">
                    {group.displayDate}
                  </span>
                  <div className="h-[1px] bg-border flex-grow" />
                  <span className="text-xs text-ink-500 font-semibold whitespace-nowrap bg-ink-100 px-2 py-0.5 rounded-full">
                    {group.briefs.length} drafts
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handlePublishAll(group.dateStr, group.briefs)}
                  loading={publishingGroups[group.dateStr]}
                  className="border-agri text-agri hover:bg-agri hover:text-white transition-colors py-1 px-3 text-xs h-8"
                >
                  Publish All
                </Button>
              </div>

              {/* Brief Cards for this group */}
              <div className="space-y-4">
                {group.briefs.map((brief) => {
                  const sectorConfig = SECTOR_CONFIG[brief.sector as Sector];
                  return (
                    <div key={brief.id} className="rounded-xl border border-border bg-surface p-6 hover:shadow-md transition-shadow">
                      {/* Header */}
                      <div className="flex items-center gap-2 mb-3">
                        <Badge sector={brief.sector as Sector} size="sm" />
                        <span className="text-xs text-ink-500">{brief.state}</span>
                        {(brief.fused_source_count ?? 1) > 1 && (
                          <span className="text-xs font-bold px-1.5 py-0.5 rounded-full bg-brand-light text-brand">
                            {brief.fused_source_count} sources
                          </span>
                        )}
                        <span className="ml-auto text-xs font-bold"
                          style={{ color: 'var(--brand)' }}>
                          Rank: {brief.rank_score?.toFixed(1) ?? '—'}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-lg font-bold mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                        {brief.title}
                      </h3>

                      {/* 5 Intelligence Scores */}
                      <div className="grid grid-cols-5 gap-1.5 mb-3 p-2 rounded-lg bg-surface-2">
                        {[
                          { label: 'Urgency', val: brief.urgency_score, color: 'var(--urgency-high)' },
                          { label: 'Confidence', val: brief.confidence_score, color: 'var(--brand)' },
                          { label: 'Novelty', val: brief.novelty_score, color: 'var(--accent)' },
                          { label: 'Signals', val: brief.signal_count, color: 'var(--agri)' },
                          { label: 'Gap', val: brief.solution_gap_score, color: 'var(--finance)' },
                        ].map((s) => (
                          <div key={s.label} className="text-center">
                            <div className="text-sm font-bold" style={{ color: s.color }}>{s.val ?? '—'}</div>
                            <div className="text-[9px] text-ink-400 uppercase tracking-wider">{s.label}</div>
                          </div>
                        ))}
                      </div>

                      {/* Problem statement */}
                      <p className="text-sm text-ink-500 mb-3 leading-relaxed">
                        {brief.problem_statement}
                      </p>

                      {/* TAM */}
                      {brief.tam_formula && (
                        <p className="text-xs text-ink-400 mb-3 p-2 bg-surface-2 rounded" style={{ fontFamily: 'var(--font-mono)' }}>
                          {brief.tam_formula}
                        </p>
                      )}

                      {/* Source link */}
                      {brief.source_url && (
                        <a href={brief.source_url} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-brand hover:underline mb-4">
                          <ExternalLink className="h-3 w-3" /> View source
                        </a>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-3 pt-4 border-t border-border">
                        <Button
                          size="sm"
                          onClick={() => handlePublish(brief)}
                          loading={actionLoading === brief.id}
                          className="bg-agri hover:bg-agri/90 text-white"
                        >
                          <Check className="h-3.5 w-3.5" /> Publish
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleReject(brief)}
                          loading={actionLoading === brief.id}
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </Button>
                        <span className="text-[10px] text-ink-400 ml-auto">
                          Press P to publish · R to reject
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Stats (40%) */}
        <div className="lg:w-[40%]">
          <div className="sticky top-20 space-y-6">
            {/* Summary stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-border bg-surface p-4 text-center">
                <p className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--brand)' }}>
                  {drafts.length}
                </p>
                <p className="text-xs text-ink-500 mt-1">Drafts waiting</p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-4 text-center">
                <p className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--agri)' }}>
                  {stats.published}
                </p>
                <p className="text-xs text-ink-500 mt-1">Published today</p>
              </div>
            </div>

            {/* Sector bar chart */}
            <div className="rounded-xl border border-border bg-surface p-5">
              <h3 className="text-sm font-semibold text-ink-900 mb-4">Briefs by Sector</h3>
              <div className="space-y-3">
                {Object.entries(stats.bySector || {}).sort(([, a], [, b]) => b - a).slice(0, 8).map(([sector, count]) => {
                  const config = SECTOR_CONFIG[sector as Sector];
                  const maxCount = Math.max(...Object.values(stats.bySector || {}), 1);
                  if (!config) return null;
                  return (
                    <div key={sector}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="flex items-center gap-1">
                          <span>{config.emoji}</span>
                          <span className="text-ink-700">{config.label}</span>
                        </span>
                        <span className="font-bold text-ink-900">{count}</span>
                      </div>
                      <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${(count / maxCount) * 100}%`, backgroundColor: config.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick info */}
            <div className="rounded-xl border border-border bg-surface p-5 text-sm text-ink-500 space-y-2">
              <p className="font-semibold text-ink-900">Keyboard Shortcuts</p>
              <p><kbd className="px-1.5 py-0.5 bg-ink-100 rounded text-xs font-mono">P</kbd> Publish first draft</p>
              <p><kbd className="px-1.5 py-0.5 bg-ink-100 rounded text-xs font-mono">R</kbd> Reject first draft</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

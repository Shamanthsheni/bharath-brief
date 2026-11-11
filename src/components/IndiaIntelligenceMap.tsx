'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  INDIA_OUTLINE_PATH,
  TOPOGRAPHIC_CONTOURS,
  PARALLELS,
  MERIDIANS,
  INTELLIGENCE_ARCS,
  PROBLEM_HOTSPOTS,
  SECTOR_META,
  Hotspot,
} from '@/lib/mapData';
import { ArrowUpRight, Radio, Layers, Compass } from 'lucide-react';

interface IndiaIntelligenceMapProps {
  totalBriefs?: number;
  totalStates?: number;
}

export function IndiaIntelligenceMap({ totalBriefs = 28, totalStates = 28 }: IndiaIntelligenceMapProps) {
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(PROBLEM_HOTSPOTS[0]);
  const [activeSector, setActiveSector] = useState<string>('all');
  const [hoveredHotspot, setHoveredHotspot] = useState<Hotspot | null>(null);

  const displayHotspot = hoveredHotspot || selectedHotspot;

  const filteredHotspots =
    activeSector === 'all'
      ? PROBLEM_HOTSPOTS
      : PROBLEM_HOTSPOTS.filter((h) => h.sector === activeSector);

  const activeHotspotIds = new Set(filteredHotspots.map((h) => h.id));

  return (
    <div className="relative w-full max-w-6xl mx-auto mt-6 sm:mt-10 select-none">
      {/* Editorial Control Ribbon / Telemetry Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-6 py-2.5 mb-3 border-b border-white/10 text-[11px] sm:text-xs text-slate-300 font-mono tracking-wide">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <Radio className="h-3 w-3" />
            LIVE PROBLEM CARTOGRAPHY
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline text-slate-300">
            COORDINATE GRID: 08°N–37°N · 68°E–97°E
          </span>
        </div>

        {/* Sector Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => setActiveSector('all')}
            className={`px-2.5 py-1 text-[11px] font-sans rounded transition-colors ${
              activeSector === 'all'
                ? 'bg-slate-900 text-white border border-slate-700'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            All Sectors
          </button>
          {['climate', 'agri', 'health', 'water', 'msme'].map((sectorKey) => {
            const meta = SECTOR_META[sectorKey];
            if (!meta) return null;
            const isActive = activeSector === sectorKey;
            return (
              <button
                key={sectorKey}
                onClick={() => setActiveSector(sectorKey)}
                className={`px-2.5 py-1 text-[11px] font-sans rounded transition-colors flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-slate-900 text-white border border-slate-700'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                {meta.label.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Cartographic Stage */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-b from-slate-950/40 via-slate-900/30 to-stone-100/10 p-2 sm:p-6 backdrop-blur-[2px]">
        {/* Subtle Map Ambient Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Floating Telemetry Coordinates (Left & Right Corners) */}
        <div className="hidden lg:flex flex-col gap-1 absolute top-8 left-8 text-[11px] font-mono text-slate-300/80 pointer-events-none">
          <div className="flex items-center gap-1.5 text-slate-200">
            <Compass className="h-3.5 w-3.5 text-slate-400" />
            <span>GEO-REF: BHARAT-INTELLIGENCE-01</span>
          </div>
          <div>DATUM: WGS84 / MERCATOR CONFORMAL</div>
          <div>MONITORED REGIONS: {totalStates} STATES &amp; UTs</div>
          <div>ACTIVE SIGNALS: {totalBriefs || 48} VERIFIED</div>
        </div>

        <div className="hidden lg:flex flex-col gap-1 absolute top-8 right-8 text-right text-[11px] font-mono text-slate-300/80 pointer-events-none">
          <div className="flex items-center justify-end gap-1.5 text-slate-200">
            <Layers className="h-3.5 w-3.5 text-slate-400" />
            <span>TOPO ELEVATION CONTOURS</span>
          </div>
          <div>HIMALAYAN ARC: 4,500m</div>
          <div>CENTRAL PLATEAU: 600m–1,200m</div>
          <div>ALLUVIAL DEPRESSION: 200m</div>
        </div>

        {/* SVG Visualization */}
        <div className="relative w-full aspect-[840/840] max-h-[740px] mx-auto flex items-center justify-center">
          <svg
            viewBox="0 0 840 850"
            className="w-full h-full max-h-[740px] drop-shadow-sm"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              {/* Atmospheric Stroke Gradient matching the hero background */}
              <linearGradient id="atmosphericStroke" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.85" />
                <stop offset="35%" stopColor="#CBD5E1" stopOpacity="0.7" />
                <stop offset="70%" stopColor="#475569" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#1E293B" stopOpacity="0.8" />
              </linearGradient>

              {/* Atmospheric Fill Gradient */}
              <linearGradient id="atmosphericLandFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E293B" stopOpacity="0.35" />
                <stop offset="40%" stopColor="#334155" stopOpacity="0.25" />
                <stop offset="75%" stopColor="#64748B" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.15" />
              </linearGradient>

              {/* Contour Stroke Gradient */}
              <linearGradient id="contourStroke" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.4" />
                <stop offset="50%" stopColor="#94A3B8" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#475569" stopOpacity="0.35" />
              </linearGradient>

              {/* Grid Lines Gradient */}
              <linearGradient id="gridStroke" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#64748B" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#334155" stopOpacity="0.15" />
              </linearGradient>

              {/* Arc Pulse Glow Filter */}
              <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* 1. Coordinate Parallels (Latitudes) */}
            <g className="grid-parallels" stroke="url(#gridStroke)" strokeWidth="0.8" strokeDasharray="3 4">
              {PARALLELS.map((p) => (
                <g key={`lat-${p.deg}`}>
                  <path d={p.d} />
                  <text
                    x="50"
                    y={p.labelPos[1] + 3}
                    fill="#94A3B8"
                    fontSize="9"
                    fontFamily="monospace"
                    opacity="0.6"
                    textAnchor="end"
                  >
                    {p.deg}°N
                  </text>
                  <text
                    x="790"
                    y={p.labelPos[1] + 3}
                    fill="#94A3B8"
                    fontSize="9"
                    fontFamily="monospace"
                    opacity="0.6"
                    textAnchor="start"
                  >
                    {p.deg}°N
                  </text>
                </g>
              ))}
            </g>

            {/* 2. Coordinate Meridians (Longitudes) */}
            <g className="grid-meridians" stroke="url(#gridStroke)" strokeWidth="0.8" strokeDasharray="3 4">
              {MERIDIANS.map((m) => (
                <g key={`lon-${m.deg}`}>
                  <path d={m.d} />
                  <text
                    x={m.labelPos[0]}
                    y="795"
                    fill="#94A3B8"
                    fontSize="9"
                    fontFamily="monospace"
                    opacity="0.6"
                    textAnchor="middle"
                  >
                    {m.deg}°E
                  </text>
                </g>
              ))}
            </g>

            {/* 3. Tropic of Cancer Highlight (24°N) */}
            <g opacity="0.45">
              <line
                x1="60"
                y1="403.7"
                x2="780"
                y2="403.7"
                stroke="#FF6B35"
                strokeWidth="0.75"
                strokeDasharray="6 6"
              />
              <text
                x="420"
                y="398"
                fill="#FF6B35"
                fontSize="8.5"
                fontFamily="monospace"
                textAnchor="middle"
                letterSpacing="2"
              >
                TROPIC OF CANCER · 23° 26&apos; N
              </text>
            </g>

            {/* 4. Topographic Contour Patterns */}
            <g className="topographic-contours" fill="none" stroke="url(#contourStroke)">
              {TOPOGRAPHIC_CONTOURS.map((tc) => (
                <path
                  key={tc.id}
                  d={tc.d}
                  strokeWidth="1.1"
                  strokeDasharray={tc.id.includes('escarpment') ? '4 3' : undefined}
                />
              ))}
            </g>

            {/* 5. India Official Silhouette (Landmass & Coast) */}
            <path
              d={INDIA_OUTLINE_PATH}
              fill="url(#atmosphericLandFill)"
              stroke="url(#atmosphericStroke)"
              strokeWidth="1.6"
              strokeLinejoin="round"
              className="transition-colors duration-500"
            />

            {/* Delicate Inner Highlight Stroke */}
            <path
              d={INDIA_OUTLINE_PATH}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="0.6"
              strokeOpacity="0.25"
              strokeLinejoin="round"
            />

            {/* 6. Inter-Regional Intelligence Arcs */}
            <g className="intelligence-arcs" fill="none">
              {INTELLIGENCE_ARCS.map((arc, idx) => {
                const isRelevant =
                  activeSector === 'all' ||
                  filteredHotspots.some((h) => h.id === arc.from || h.id === arc.to);

                return (
                  <g key={`arc-${idx}`} opacity={isRelevant ? 0.75 : 0.15} className="transition-opacity duration-300">
                    {/* Base Arc Path */}
                    <path
                      d={arc.d}
                      stroke="#94A3B8"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />

                    {/* Animated Traveling Pulse Signal */}
                    <path
                      d={arc.d}
                      stroke="#38BDF8"
                      strokeWidth="1.5"
                      strokeDasharray="12 120"
                      strokeLinecap="round"
                      className="arc-signal-pulse"
                      style={{
                        animationDuration: `${4 + (idx % 3)}s`,
                        animationDelay: `${idx * 0.4}s`,
                      }}
                    />
                  </g>
                );
              })}
            </g>

            {/* 7. Problem Hotspot Nodes */}
            <g className="hotspot-nodes">
              {PROBLEM_HOTSPOTS.map((h) => {
                const meta = SECTOR_META[h.sector] || { color: '#FF6B35' };
                const isSelected = selectedHotspot?.id === h.id;
                const isHovered = hoveredHotspot?.id === h.id;
                const isActiveSector = activeHotspotIds.has(h.id);
                const opacity = isActiveSector ? 1 : 0.2;

                return (
                  <g
                    key={h.id}
                    className="cursor-pointer transition-all duration-300"
                    opacity={opacity}
                    onClick={() => setSelectedHotspot(h)}
                    onMouseEnter={() => setHoveredHotspot(h)}
                    onMouseLeave={() => setHoveredHotspot(null)}
                  >
                    {/* Gentle Expanding Ripple Ring */}
                    {isActiveSector && (
                      <circle
                        cx={h.x}
                        cy={h.y}
                        r="9"
                        fill="none"
                        stroke={meta.color}
                        strokeWidth="1"
                        opacity={isSelected || isHovered ? 0.8 : 0.35}
                        className="animate-ping"
                        style={{
                          transformOrigin: `${h.x}px ${h.y}px`,
                          animationDuration: '3s',
                        }}
                      />
                    )}

                    {/* Target Ring */}
                    <circle
                      cx={h.x}
                      cy={h.y}
                      r={isSelected || isHovered ? 7.5 : 5}
                      fill="none"
                      stroke={meta.color}
                      strokeWidth="1.2"
                      opacity={isSelected || isHovered ? 1 : 0.6}
                      className="transition-all duration-200"
                    />

                    {/* Solid Central Data Point */}
                    <circle
                      cx={h.x}
                      cy={h.y}
                      r={isSelected || isHovered ? 3.5 : 2.5}
                      fill={meta.color}
                      filter="url(#nodeGlow)"
                    />

                    {/* Monospace Regional Code Label */}
                    <text
                      x={h.x + 9}
                      y={h.y + 3.5}
                      fill={isSelected || isHovered ? '#FFFFFF' : '#CBD5E1'}
                      fontSize="9.5"
                      fontFamily="var(--font-mono, monospace)"
                      fontWeight={isSelected || isHovered ? '600' : '400'}
                      opacity={isSelected || isHovered ? 1 : 0.75}
                      className="pointer-events-none select-none transition-all duration-150"
                    >
                      {h.state.slice(0, 3).toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Interactive Problem Intelligence Inspection Tray */}
        {displayHotspot && (
          <div className="mt-2 sm:mt-4 p-4 sm:p-5 rounded-xl border border-white/10 bg-slate-950/80 backdrop-blur-md shadow-xl transition-all duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-medium uppercase tracking-wider"
                    style={{
                      backgroundColor: SECTOR_META[displayHotspot.sector]?.bg || 'rgba(255,255,255,0.1)',
                      color: SECTOR_META[displayHotspot.sector]?.color || '#FFFFFF',
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: SECTOR_META[displayHotspot.sector]?.color }}
                    />
                    {SECTOR_META[displayHotspot.sector]?.label || displayHotspot.sector}
                  </span>

                  <span className="text-xs font-mono text-slate-300">
                    {displayHotspot.name} · {displayHotspot.state}
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">
                    Urgency Score: {displayHotspot.urgency}/100
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-medium text-white tracking-tight">
                  {displayHotspot.title}
                </h3>

                <p className="text-xs text-slate-300 font-mono">
                  Sources: {displayHotspot.sources} · Verified Platform Telemetry
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <Link
                  href={`/briefs?sector=${displayHotspot.sector}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-white text-slate-900 rounded hover:bg-slate-100 transition-colors"
                >
                  Explore Briefs
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Understated Supporting Information Row (Platform Verified Telemetry) */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 px-2 sm:px-0">
        <div className="p-4 rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">
            Sectors Monitored
          </div>
          <div className="text-xl sm:text-2xl font-light text-white tracking-tight">
            10 Key Sectors
          </div>
          <p className="text-[11px] text-slate-300 mt-1 font-sans leading-tight">
            Agriculture, Health, Water, Climate, MSME, Infra, and Civic Systems.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">
            Discovery Cadence
          </div>
          <div className="text-xl sm:text-2xl font-light text-white tracking-tight">
            Daily Intelligence
          </div>
          <p className="text-[11px] text-slate-300 mt-1 font-sans leading-tight">
            Continuous ingestion of regional news signals and public datasets.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">
            Source Integrity
          </div>
          <div className="text-xl sm:text-2xl font-light text-white tracking-tight">
            News &amp; Public Data
          </div>
          <p className="text-[11px] text-slate-300 mt-1 font-sans leading-tight">
            GDELT Project, Government Gazettes, Lok Sabha Q&amp;As, and PIB releases.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">
            Structured Quality
          </div>
          <div className="text-xl sm:text-2xl font-light text-white tracking-tight">
            Research-Backed
          </div>
          <p className="text-[11px] text-slate-300 mt-1 font-sans leading-tight">
            Quantified root causes, market sizing, existing workarounds, and validation steps.
          </p>
        </div>
      </div>
    </div>
  );
}

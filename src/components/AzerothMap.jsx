import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Maximize2,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Flame,
  MapPin,
  Images,
  Sparkles,
} from 'lucide-react';

const VIEW_PRESETS = {
  full: { label: 'Full Azeroth', box: [0, 0, 1200, 740] },
  ek: { label: 'Eastern Kingdoms', box: [680, 90, 440, 635] },
  kalimdor: { label: 'Kalimdor', box: [85, 70, 425, 625] },
  southEK: { label: 'Riverlands & STV', box: [765, 485, 295, 230] },
  southKal: { label: "Tanaris & Un'Goro", box: [130, 430, 315, 235] },
};

const ZONE_LABELS = [
  // Kalimdor
  { name: 'Felwood', x: 282, y: 214, continent: 'kal' },
  { name: 'Azshara', x: 388, y: 256, continent: 'kal' },
  { name: 'Ashenvale', x: 266, y: 318, continent: 'kal' },
  { name: 'The Barrens', x: 306, y: 394, continent: 'kal', muted: true },
  { name: 'Dustwallow', x: 326, y: 458, continent: 'kal', muted: true },
  { name: 'Theramore', x: 406, y: 486, continent: 'kal' },
  { name: 'Feralas', x: 212, y: 534, continent: 'kal' },
  { name: "Un'Goro", x: 256, y: 568, continent: 'kal' },
  { name: 'Tanaris', x: 356, y: 626, continent: 'kal' },
  // Eastern Kingdoms
  { name: 'W. Plaguelands', x: 892, y: 180, continent: 'ek' },
  { name: 'Alterac', x: 892, y: 230, continent: 'ek' },
  { name: 'Dalaran', x: 824, y: 282, continent: 'ek' },
  { name: 'Hinterlands', x: 984, y: 266, continent: 'ek' },
  { name: 'Arathi Highlands', x: 938, y: 348, continent: 'ek' },
  { name: 'Wetlands', x: 888, y: 374, continent: 'ek' },
  { name: 'Gnomeregan', x: 800, y: 446, continent: 'ek' },
  { name: 'Stormwind', x: 786, y: 526, continent: 'ek' },
  { name: 'Riverlands', x: 1004, y: 536, continent: 'ek', highlight: true },
  { name: 'Duskwood', x: 866, y: 602, continent: 'ek' },
  { name: 'Swamp of Sorrows', x: 960, y: 624, continent: 'ek' },
  { name: 'Stranglethorn Vale', x: 858, y: 696, continent: 'ek' },
];

function buildLegPath(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  const isSeaCrossing = dist > 260;
  // Curve sea crossings gracefully upward/inward, overland legs slightly curved
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const lift = isSeaCrossing ? -Math.min(95, dist * 0.16) : Math.min(22, dist * 0.18);
  const nx = -dy / (dist || 1);
  const ny = dx / (dist || 1);
  const cx = isSeaCrossing ? mx : mx + nx * lift * 0.45;
  const cy = isSeaCrossing ? my + lift : my + ny * lift * 0.45;
  return {
    d: `M ${a.x} ${a.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`,
    isSeaCrossing,
  };
}

export default function AzerothMap({
  camps,
  activeCampId,
  onSelectCamp,
  onOpenLightbox,
}) {
  const [preset, setPreset] = useState('full');
  const [hoveredId, setHoveredId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAllLegs, setShowAllLegs] = useState(true);

  const activeIndex = useMemo(
    () => Math.max(0, camps.findIndex((c) => c.id === activeCampId)),
    [camps, activeCampId]
  );
  const activeCamp = camps[activeIndex] || camps[0];
  const hoveredCamp = useMemo(
    () => camps.find((c) => c.id === hoveredId) || null,
    [camps, hoveredId]
  );

  // Journey playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      const nextIdx = activeIndex + 1;
      if (nextIdx >= camps.length) {
        setIsPlaying(false);
      } else {
        onSelectCamp(camps[nextIdx].id);
      }
    }, 1800);
    return () => clearInterval(timer);
  }, [isPlaying, activeIndex, camps, onSelectCamp]);

  // Smoothly center viewBox when in focused view? Keep preset responsive and crisp.
  const viewBoxStr = VIEW_PRESETS[preset].box.join(' ');
  const isZoomed = preset !== 'full';

  const legs = useMemo(() => {
    const arr = [];
    for (let i = 0; i < camps.length - 1; i++) {
      const a = camps[i];
      const b = camps[i + 1];
      arr.push({
        key: `${a.id}-${b.id}`,
        fromId: a.id,
        toId: b.id,
        index: i,
        ...buildLegPath(a.coords, b.coords),
      });
    }
    return arr;
  }, [camps]);

  const handleStep = (delta) => {
    setIsPlaying(false);
    const next = Math.min(camps.length - 1, Math.max(0, activeIndex + delta));
    onSelectCamp(camps[next].id);
  };

  const handlePlayToggle = () => {
    if (!isPlaying && activeIndex >= camps.length - 1) {
      onSelectCamp(camps[0].id);
    }
    setIsPlaying((p) => !p);
  };

  return (
    <section id="map-section" className="map-section">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">
            <Compass size={15} /> Interactive Expedition Cartography
          </span>
          <h2 className="section-title">The Azeroth Campfire Trail</h2>
          <p className="section-subtitle">
            Every glowing ember marks a camp from Duskwood to Azshara. Click any pin, zoom into a
            region, or press <strong>Play Trail</strong> to relive the 19-day trek across two continents.
          </p>
        </div>

        <div className="map-preset-pills" role="group" aria-label="Map zoom presets">
          {Object.entries(VIEW_PRESETS).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              className={`pill-btn ${preset === key ? 'active' : ''}`}
              onClick={() => setPreset(key)}
            >
              {cfg.label}
            </button>
          ))}
        </div>
      </div>

      <div className="map-layout">
        {/* SVG MAP STAGE */}
        <div className="map-frame">
          <div className="map-corner map-corner-tl" />
          <div className="map-corner map-corner-tr" />
          <div className="map-corner map-corner-bl" />
          <div className="map-corner map-corner-br" />

          <svg
            className="azeroth-svg"
            viewBox={viewBoxStr}
            role="img"
            aria-label="Interactive map of Classic Azeroth showing all 31 campfire locations"
          >
            <defs>
              {/* Deep ancient sea gradient */}
              <radialGradient id="oceanGrad" cx="50%" cy="48%" r="65%">
                <stop offset="0%" stopColor="#17243b" />
                <stop offset="55%" stopColor="#0f1829" />
                <stop offset="100%" stopColor="#080d18" />
              </radialGradient>

              {/* Landmass parchment-stone gradient */}
              <linearGradient id="kalimdorLand" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2c352f" />
                <stop offset="45%" stopColor="#353129" />
                <stop offset="78%" stopColor="#413626" />
                <stop offset="100%" stopColor="#4b3a24" />
              </linearGradient>

              <linearGradient id="ekLand" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#36322b" />
                <stop offset="45%" stopColor="#2f352e" />
                <stop offset="75%" stopColor="#3e3226" />
                <stop offset="100%" stopColor="#243a2e" />
              </linearGradient>

              {/* Subtle biome washes */}
              <radialGradient id="desertGlow">
                <stop offset="0%" stopColor="#c9954c" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#c9954c" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="jungleGlow">
                <stop offset="0%" stopColor="#2ea06b" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#2ea06b" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="autumnGlow">
                <stop offset="0%" stopColor="#d97736" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#d97736" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="shadowGlow">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="snowGlow">
                <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0" />
              </radialGradient>

              {/* Maelstrom swirl */}
              <radialGradient id="maelstromGrad">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55" />
                <stop offset="45%" stopColor="#6366f1" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0f1829" stopOpacity="0" />
              </radialGradient>

              {/* Glow filters */}
              <filter id="landShadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="4" stdDeviation="7" floodColor="#04070e" floodOpacity="0.85" />
              </filter>

              <filter id="emberGlow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="activeGlow" x="-120%" y="-120%" width="340%" height="340%">
                <feGaussianBlur stdDeviation="7" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Land coastline pattern */}
              <pattern id="seaGrid" width="80" height="80" patternUnits="userSpaceOnUse">
                <path
                  d="M 80 0 L 0 0 0 80"
                  fill="none"
                  stroke="rgba(212, 175, 106, 0.045)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            {/* Ocean backdrop */}
            <rect x="0" y="0" width="1200" height="740" fill="url(#oceanGrad)" />
            <rect x="0" y="0" width="1200" height="740" fill="url(#seaGrid)" />

            {/* Decorative rhumb lines from the Maelstrom */}
            <g className="rhumb-lines" stroke="rgba(212, 175, 106, 0.075)" strokeWidth="0.9">
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1="595"
                    y1="365"
                    x2={595 + Math.cos(rad) * 700}
                    y2={365 + Math.sin(rad) * 700}
                  />
                );
              })}
              <circle cx="595" cy="365" r="145" fill="none" strokeDasharray="4 6" />
              <circle cx="595" cy="365" r="290" fill="none" strokeDasharray="2 8" />
            </g>

            {/* The Maelstrom */}
            <g className="maelstrom" transform="translate(595, 365)">
              <circle r="68" fill="url(#maelstromGrad)" />
              <g className="maelstrom-spin">
                <path
                  d="M 0,-40 A 40,40 0 0,1 38,12 M 28,24 A 34,34 0 0,1 -32,8 M -24,-22 A 26,26 0 0,1 18,-18"
                  fill="none"
                  stroke="rgba(147, 197, 253, 0.35)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M 14,-22 A 22,22 0 0,1 -16,18 M -12,12 A 14,14 0 0,1 12,-8"
                  fill="none"
                  stroke="rgba(196, 181, 253, 0.45)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </g>
              <circle r="4.5" fill="#93c5fd" opacity="0.6" />
              <text y="60" textAnchor="middle" className="sea-label">
                THE MAELSTROM
              </text>
            </g>

            {/* ==================== KALIMDOR ==================== */}
            <g filter="url(#landShadow)">
              {/* Teldrassil Island */}
              <path
                d="M 178,108 C 188,92 216,90 226,106 C 232,120 218,136 196,136 C 176,134 168,122 178,108 Z"
                fill="#29382f"
                stroke="#b8985a"
                strokeWidth="1.3"
                strokeOpacity="0.65"
              />
              {/* Main Kalimdor Landmass */}
              <path
                d="
                  M 244,148
                  C 278,132 332,124 368,144
                  C 394,160 402,192 384,218
                  C 368,236 392,248 408,266
                  C 412,282 382,282 366,294
                  C 356,304 378,324 388,354
                  C 392,380 374,404 364,424
                  C 356,442 366,466 356,488
                  C 344,508 326,522 332,544
                  C 340,564 368,582 364,614
                  C 360,642 330,664 292,658
                  C 264,654 248,638 228,644
                  C 198,654 168,638 164,606
                  C 162,580 182,556 174,524
                  C 166,492 152,464 162,424
                  C 172,390 194,376 190,342
                  C 186,310 198,274 206,238
                  C 214,200 222,162 244,148 Z
                "
                fill="url(#kalimdorLand)"
                stroke="#c7a563"
                strokeWidth="1.7"
                strokeOpacity="0.72"
              />
              {/* Theramore Isle */}
              <path
                d="M 368,472 C 378,464 394,472 396,486 C 396,498 380,504 370,496 C 362,490 362,478 368,472 Z"
                fill="#353d34"
                stroke="#c7a563"
                strokeWidth="1.3"
                strokeOpacity="0.7"
              />
              {/* Sardor Isle (Feathermoon Stronghold) */}
              <path
                d="M 150,510 C 156,502 168,504 170,516 C 170,526 158,530 150,524 C 145,520 146,514 150,510 Z"
                fill="#2e3b31"
                stroke="#c7a563"
                strokeWidth="1.2"
                strokeOpacity="0.7"
              />
            </g>

            {/* Kalimdor Biome Washes */}
            <g pointerEvents="none">
              <circle cx="332" cy="602" r="56" fill="url(#desertGlow)" />
              <circle cx="262" cy="588" r="42" fill="url(#jungleGlow)" />
              <circle cx="218" cy="512" r="48" fill="url(#jungleGlow)" />
              <circle cx="372" cy="270" r="38" fill="url(#autumnGlow)" />
              <circle cx="282" cy="230" r="42" fill="url(#shadowGlow)" />
              <circle cx="348" cy="166" r="38" fill="url(#snowGlow)" />
            </g>

            {/* ==================== EASTERN KINGDOMS ==================== */}
            <g filter="url(#landShadow)">
              <path
                d="
                  M 822,158
                  C 856,144 904,148 936,126
                  C 958,108 986,104 998,128
                  C 1006,152 1018,186 1014,224
                  C 1010,256 1014,292 996,318
                  C 978,342 970,368 978,402
                  C 984,432 994,468 994,504
                  C 996,536 1006,562 986,586
                  C 966,608 958,638 946,662
                  C 932,678 906,662 894,656
                  C 884,672 872,698 852,698
                  C 832,696 822,668 820,636
                  C 818,608 796,594 794,568
                  C 792,542 810,520 822,502
                  C 832,486 814,464 812,438
                  C 810,414 832,396 842,374
                  C 850,356 828,336 814,312
                  C 798,284 786,256 792,222
                  C 796,194 804,168 822,158 Z
                "
                fill="url(#ekLand)"
                stroke="#c7a563"
                strokeWidth="1.7"
                strokeOpacity="0.72"
              />
            </g>

            {/* Eastern Kingdoms Biome Washes */}
            <g pointerEvents="none">
              <circle cx="856" cy="652" r="56" fill="url(#jungleGlow)" />
              <circle cx="964" cy="548" r="46" fill="url(#autumnGlow)" />
              <circle cx="866" cy="586" r="36" fill="url(#shadowGlow)" />
              <circle cx="856" cy="444" r="42" fill="url(#snowGlow)" />
              <circle cx="886" cy="244" r="34" fill="url(#snowGlow)" />
              <circle cx="905" cy="196" r="46" fill="url(#autumnGlow)" />
              <circle cx="964" cy="276" r="38" fill="url(#jungleGlow)" />
            </g>

            {/* Subtle mountain silhouettes for classic fantasy flavor */}
            <g
              className="map-mountains"
              fill="none"
              stroke="rgba(222, 198, 148, 0.22)"
              strokeWidth="1.2"
              strokeLinejoin="round"
            >
              {/* Alterac / Dun Morogh / Stonetalon ridges */}
              <path d="M 868,252 L 876,240 L 884,252 M 880,254 L 890,238 L 900,254" />
              <path d="M 848,438 L 858,424 L 868,438 M 862,442 L 872,428 L 882,442" />
              <path d="M 210,348 L 220,334 L 230,348 M 224,352 L 234,338 L 244,352" />
              <path d="M 326,184 L 336,168 L 346,184 M 342,188 L 352,172 L 362,188" />
            </g>

            {/* Classic Sea Lane: Menethil <-> Theramore */}
            <path
              d="M 844,384 Q 610,418 394,484"
              fill="none"
              stroke="rgba(147, 197, 253, 0.2)"
              strokeWidth="1.3"
              strokeDasharray="5 7"
            />

            {/* Continent Titles */}
            <text x="274" y="102" textAnchor="middle" className="continent-label">
              KALIMDOR
            </text>
            <text x="908" y="96" textAnchor="middle" className="continent-label">
              EASTERN KINGDOMS
            </text>
            <text x="595" y="146" textAnchor="middle" className="sea-label-lg">
              THE GREAT SEA
            </text>

            {/* Zone Labels */}
            <g pointerEvents="none">
              {ZONE_LABELS.map((z) => (
                <text
                  key={z.name}
                  x={z.x}
                  y={z.y}
                  textAnchor="middle"
                  className={`zone-label ${z.muted ? 'muted' : ''} ${z.highlight ? 'highlight' : ''}`}
                >
                  {z.name}
                </text>
              ))}
            </g>

            {/* ==================== JOURNEY TRAIL LEGS ==================== */}
            <g className="journey-legs">
              {legs.map((leg) => {
                const isCompleted = leg.index < activeIndex;
                const isCurrentLeg = leg.index === activeIndex - 1;
                if (!showAllLegs && !isCompleted) return null;

                return (
                  <path
                    key={leg.key}
                    d={leg.d}
                    fill="none"
                    className={`trail-leg ${isCompleted ? 'completed' : 'upcoming'} ${
                      isCurrentLeg ? 'current-leg' : ''
                    } ${leg.isSeaCrossing ? 'sea-leg' : 'land-leg'}`}
                    strokeWidth={isCurrentLeg ? (isZoomed ? 2.4 : 3.2) : isCompleted ? (isZoomed ? 1.6 : 2.1) : 1.1}
                  />
                );
              })}
            </g>

            {/* ==================== CAMPFIRE PINS ==================== */}
            <g className="camp-pins">
              {camps.map((camp, idx) => {
                const isActive = camp.id === activeCamp.id;
                const isHovered = camp.id === hoveredId;
                const isVisited = idx <= activeIndex;
                const isFinale = camp.id === 31;
                const isStart = camp.id === 1;
                const pinScale = isZoomed ? 0.72 : 1;

                return (
                  <g
                    key={camp.id}
                    transform={`translate(${camp.coords.x}, ${camp.coords.y}) scale(${pinScale})`}
                    className={`camp-pin ${isActive ? 'active' : ''} ${
                      isVisited ? 'visited' : ''
                    } ${isFinale ? 'finale' : ''} ${isStart ? 'start' : ''}`}
                    onClick={() => {
                      setIsPlaying(false);
                      onSelectCamp(camp.id);
                    }}
                    onMouseEnter={() => setHoveredId(camp.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Camp ${camp.id}: ${camp.location} — ${camp.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setIsPlaying(false);
                        onSelectCamp(camp.id);
                      }
                    }}
                  >
                    {/* Pulse ring for active / start / finale */}
                    {(isActive || isHovered) && (
                      <circle
                        r={isActive ? 22 : 16}
                        className="pin-pulse"
                        fill="none"
                        stroke={isFinale ? '#fbbf24' : '#c084fc'}
                        strokeWidth="2"
                      />
                    )}

                    {/* Outer campfire glow */}
                    <circle
                      r={isActive ? 13 : isFinale ? 11.5 : 9}
                      fill={
                        isActive
                          ? '#a855f7'
                          : isFinale
                          ? '#f59e0b'
                          : isVisited
                          ? '#8b5cf6'
                          : '#475569'
                      }
                      fillOpacity={isActive ? 0.45 : 0.25}
                      filter={isActive ? 'url(#activeGlow)' : 'url(#emberGlow)'}
                    />

                    {/* Pin badge circle */}
                    <circle
                      r={isActive ? 10.5 : isFinale ? 9.5 : 7.8}
                      fill={
                        isActive
                          ? '#1e1033'
                          : isFinale
                          ? '#3b2106'
                          : isVisited
                          ? '#19132b'
                          : '#111827'
                      }
                      stroke={
                        isActive
                          ? '#fde68a'
                          : isFinale
                          ? '#fbbf24'
                          : isVisited
                          ? '#c084fc'
                          : '#94a3b8'
                      }
                      strokeWidth={isActive ? 2.4 : 1.6}
                    />

                    {/* Camp number */}
                    <text
                      y="3.2"
                      textAnchor="middle"
                      className={`pin-number ${isActive ? 'active' : ''}`}
                    >
                      {camp.id}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Compass Rose (bottom center) */}
            <g transform="translate(595, 650)" opacity="0.55" pointerEvents="none">
              <circle r="32" fill="none" stroke="#c7a563" strokeWidth="1" />
              <circle r="26" fill="none" stroke="#c7a563" strokeWidth="0.6" strokeDasharray="2 3" />
              <polygon points="0,-30 5,-6 0,-11 -5,-6" fill="#e8c982" />
              <polygon points="0,30 5,6 0,11 -5,6" fill="#9c7e45" />
              <polygon points="-30,0 -6,-5 -11,0 -6,5" fill="#9c7e45" />
              <polygon points="30,0 6,-5 11,0 6,5" fill="#9c7e45" />
              <text y="-36" textAnchor="middle" className="compass-letter">
                N
              </text>
            </g>
          </svg>

          {/* Floating Hover Tooltip */}
          {hoveredCamp && hoveredCamp.id !== activeCamp.id && (
            <div className="map-hover-chip">
              <img
                src={`./camps/thumb/${hoveredCamp.images[0].key}.webp`}
                alt={hoveredCamp.location}
              />
              <div>
                <span className="hover-chip-id">
                  Camp #{hoveredCamp.id} · {hoveredCamp.location}
                </span>
                <span className="hover-chip-title">{hoveredCamp.title}</span>
              </div>
            </div>
          )}

          {/* Playback & Trail Controls Bar */}
          <div className="map-controls-bar">
            <div className="playback-controls">
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleStep(-1)}
                disabled={activeIndex === 0}
                title="Previous Camp"
              >
                <SkipBack size={16} />
              </button>
              <button
                type="button"
                className="play-trail-btn"
                onClick={handlePlayToggle}
              >
                {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                <span>{isPlaying ? 'Pause Trail' : 'Play Trail'}</span>
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleStep(1)}
                disabled={activeIndex === camps.length - 1}
                title="Next Camp"
              >
                <SkipForward size={16} />
              </button>
            </div>

            <div className="trail-scrubber">
              <span className="scrubber-label">
                Camp <strong>{activeCamp.id}</strong> / {camps.length}
              </span>
              <input
                type="range"
                min={1}
                max={camps.length}
                value={activeCamp.id}
                onChange={(e) => {
                  setIsPlaying(false);
                  onSelectCamp(Number(e.target.value));
                }}
                aria-label="Scrub through camps 1 to 31"
              />
            </div>

            <label className="trail-toggle">
              <input
                type="checkbox"
                checked={showAllLegs}
                onChange={(e) => setShowAllLegs(e.target.checked)}
              />
              <span>Full route</span>
            </label>
          </div>
        </div>

        {/* ACTIVE CAMP SPOTLIGHT SIDEBAR */}
        <aside className="map-spotlight" aria-live="polite">
          <div
            className="spotlight-image-wrap"
            onClick={() => onOpenLightbox(activeCamp.id, 0)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenLightbox(activeCamp.id, 0);
              }
            }}
          >
            <img
              src={`./camps/thumb/${activeCamp.images[0].key}.webp`}
              alt={`Camp ${activeCamp.id} in ${activeCamp.location}`}
              className="spotlight-image"
            />
            <div className="spotlight-image-overlay">
              <span className="expand-pill">
                <Maximize2 size={14} /> View Ultrawide
              </span>
              {activeCamp.images.length > 1 && (
                <span className="multi-shot-pill">
                  <Images size={13} /> {activeCamp.images.length} shots
                </span>
              )}
            </div>
            <div className="spotlight-camp-num">
              <Flame size={14} /> Camp #{activeCamp.id}
            </div>
          </div>

          <div className="spotlight-body">
            <div className="spotlight-meta-row">
              <span className="zone-badge">
                <MapPin size={13} /> {activeCamp.location}
              </span>
              <span className="level-badge">
                <Sparkles size={12} /> Lvl {activeCamp.estLevel}
              </span>
            </div>

            <h3 className="spotlight-title">{activeCamp.title}</h3>
            <p className="spotlight-subtitle">{activeCamp.subtitle}</p>
            <p className="spotlight-note">{activeCamp.note}</p>

            <div className="spotlight-footer">
              <div className="spotlight-date">
                <span>{activeCamp.continent}</span>
                <span>•</span>
                <span>
                  {activeCamp.date} · {activeCamp.time}
                </span>
              </div>

              <div className="spotlight-actions">
                <button
                  type="button"
                  className="btn-primary-gold"
                  onClick={() => onOpenLightbox(activeCamp.id, 0)}
                >
                  <Maximize2 size={15} /> Open Fullscreen
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}


import React, { useMemo, useState } from 'react';
import {
  Flame,
  MapPin,
  Search,
  LayoutGrid,
  GitCommitVertical,
  Images,
  Maximize2,
  Compass,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { CHAPTERS } from '../data/camps';

function CampCard({ camp, isActive, onOpenLightbox, onLocateOnMap, variant = 'grid' }) {
  const [shotIdx, setShotIdx] = useState(0);
  const currentShot = camp.images[shotIdx] || camp.images[0];

  return (
    <article
      className={`camp-card ${variant === 'timeline' ? 'camp-card-timeline' : ''} ${
        isActive ? 'is-active' : ''
      } ${camp.id === 31 ? 'is-finale' : ''}`}
    >
      <div
        className="camp-card-media"
        onClick={() => onOpenLightbox(camp.id, shotIdx)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenLightbox(camp.id, shotIdx);
          }
        }}
      >
        <img
          src={`./camps/thumb/${currentShot.key}.webp`}
          alt={`Camp ${camp.id} — ${camp.location}`}
          loading="lazy"
        />
        <div className="camp-card-media-vignette" />

        <div className="camp-card-top-badges">
          <span className="camp-num-pill">
            <Flame size={13} /> Camp #{camp.id}
          </span>
          <span className="camp-level-pill">
            <Sparkles size={11} /> Lvl {camp.estLevel}
          </span>
        </div>

        <div className="camp-card-hover-cta">
          <Maximize2 size={15} /> Open Fullscreen
        </div>

        {camp.images.length > 1 && (
          <div
            className="shot-switcher"
            onClick={(e) => e.stopPropagation()}
            role="group"
            aria-label="Switch camera angle"
          >
            {camp.images.map((img, i) => (
              <button
                key={img.key}
                type="button"
                className={`shot-dot-btn ${shotIdx === i ? 'active' : ''}`}
                onClick={() => setShotIdx(i)}
              >
                <Images size={11} /> {i === 0 ? 'Shot 1' : 'Alt View'}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="camp-card-body">
        <div className="camp-card-location-row">
          <span className="camp-zone-tag">
            <MapPin size={13} /> {camp.location}
          </span>
          <span className="camp-continent-tag">{camp.continent}</span>
        </div>

        <h3 className="camp-card-title">{camp.title}</h3>
        <p className="camp-card-note">{camp.note}</p>

        <div className="camp-card-footer">
          <span className="camp-date-meta">
            <Calendar size={12} /> {camp.date} · {camp.time}
          </span>
          <button
            type="button"
            className="locate-btn"
            onClick={() => onLocateOnMap(camp.id)}
          >
            <Compass size={13} /> Pin on Map
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CampJournal({
  camps,
  activeCampId,
  onOpenLightbox,
  onLocateOnMap,
}) {
  const [chapter, setChapter] = useState('all');
  const [continent, setContinent] = useState('all');
  const [query, setQuery] = useState('');
  const [layout, setLayout] = useState('grid');

  const filteredCamps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return camps.filter((camp) => {
      if (chapter !== 'all' && camp.chapter !== chapter) return false;
      if (continent !== 'all' && camp.continent !== continent) return false;
      if (q) {
        const hay = `${camp.id} ${camp.location} ${camp.title} ${camp.subtitle} ${camp.note} ${camp.continent}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [camps, chapter, continent, query]);

  return (
    <section id="journal-section" className="journal-section">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">
            <Flame size={15} /> Chronological Scrapbook
          </span>
          <h2 className="section-title">The Campfire Journal</h2>
          <p className="section-subtitle">
            Browse every stop from Camp #1 in Duskwood to Camp #31 in Azshara. Multi-angle camps
            include an inline shot toggle.
          </p>
        </div>

        <div className="layout-toggle" role="group" aria-label="Journal layout mode">
          <button
            type="button"
            className={`pill-btn ${layout === 'grid' ? 'active' : ''}`}
            onClick={() => setLayout('grid')}
          >
            <LayoutGrid size={14} /> Grid
          </button>
          <button
            type="button"
            className={`pill-btn ${layout === 'timeline' ? 'active' : ''}`}
            onClick={() => setLayout('timeline')}
          >
            <GitCommitVertical size={14} /> Timeline
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="journal-toolbar">
        <div className="chapter-pills" role="group" aria-label="Filter by journey act">
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={`pill-btn ${chapter === ch.id ? 'active' : ''}`}
              onClick={() => setChapter(ch.id)}
            >
              {ch.label}
            </button>
          ))}
        </div>

        <div className="journal-toolbar-right">
          <div className="continent-select-group" role="group" aria-label="Filter by continent">
            {['all', 'Eastern Kingdoms', 'Kalimdor'].map((c) => (
              <button
                key={c}
                type="button"
                className={`mini-pill ${continent === c ? 'active' : ''}`}
                onClick={() => setContinent(c)}
              >
                {c === 'all' ? 'Both Continents' : c}
              </button>
            ))}
          </div>

          <div className="search-box">
            <Search size={15} />
            <input
              type="search"
              placeholder="Search zone, boat, bridge..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search camps"
            />
          </div>
        </div>
      </div>

      {/* Result Count */}
      <div className="journal-count-bar">
        <span>
          Showing <strong>{filteredCamps.length}</strong> of {camps.length} camps
        </span>
        {(chapter !== 'all' || continent !== 'all' || query) && (
          <button
            type="button"
            className="reset-filters-btn"
            onClick={() => {
              setChapter('all');
              setContinent('all');
              setQuery('');
            }}
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Cards Grid or Vertical Timeline */}
      {filteredCamps.length === 0 ? (
        <div className="empty-state">
          <Flame size={34} />
          <h3>No campfires match that search</h3>
          <p>Try searching for “Riverlands”, “Stranglethorn”, “Tanaris”, or “boat”.</p>
        </div>
      ) : layout === 'grid' ? (
        <div className="camps-grid">
          {filteredCamps.map((camp) => (
            <CampCard
              key={camp.id}
              camp={camp}
              isActive={camp.id === activeCampId}
              onOpenLightbox={onOpenLightbox}
              onLocateOnMap={onLocateOnMap}
              variant="grid"
            />
          ))}
        </div>
      ) : (
        <div className="camps-timeline">
          <div className="timeline-spine" aria-hidden="true" />
          {filteredCamps.map((camp, idx) => (
            <div
              key={camp.id}
              className={`timeline-row ${idx % 2 === 0 ? 'left' : 'right'}`}
            >
              <div className="timeline-node">
                <span>{camp.id}</span>
              </div>
              <CampCard
                camp={camp}
                isActive={camp.id === activeCampId}
                onOpenLightbox={onOpenLightbox}
                onLocateOnMap={onLocateOnMap}
                variant="timeline"
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}


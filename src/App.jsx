import React, { useEffect, useState } from 'react';
import {
  Flame,
  Compass,
  BookOpen,
  Users,
  Volume2,
  VolumeX,
  Play,
  Sparkles,
  MapPin,
  Tent,
} from 'lucide-react';
import { CAMPS, UNIQUE_ZONES } from './data/camps';
import { campfireAudio } from './utils/campfireAudio';
import EmberCanvas from './components/EmberCanvas';
import AzerothMap from './components/AzerothMap';
import CampJournal from './components/CampJournal';
import PartyRoster from './components/PartyRoster';
import CampLightbox from './components/CampLightbox';

export default function App() {
  const [activeCampId, setActiveCampId] = useState(1);
  const [lightboxState, setLightboxState] = useState(null); // { campId, shotIdx, autoTour }
  const [audioOn, setAudioOn] = useState(false);

  useEffect(() => {
    return () => {
      campfireAudio.stop();
    };
  }, []);

  const toggleAudio = () => {
    const next = campfireAudio.toggle();
    setAudioOn(next);
  };

  const handleOpenLightbox = (campId, shotIdx = 0, autoTour = false) => {
    setActiveCampId(campId);
    setLightboxState({ campId, shotIdx, autoTour });
  };

  const handleLocateOnMap = (campId) => {
    setActiveCampId(campId);
    const el = document.getElementById('map-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const totalShots = CAMPS.reduce((acc, c) => acc + c.images.length, 0);

  return (
    <div className="app-root">
      <EmberCanvas />

      {/* Sticky Navigation */}
      <header className="top-nav">
        <div className="nav-inner">
          <a href="#hero" className="brand-link">
            <span className="brand-flame">
              <Flame size={18} />
            </span>
            <span className="brand-text">
              <strong>The Boys</strong>
              <small>Road to 60 · WoW Forever</small>
            </span>
          </a>

          <nav className="nav-links" aria-label="Main navigation">
            <a href="#map-section">
              <Compass size={15} /> Azeroth Map
            </a>
            <a href="#journal-section">
              <BookOpen size={15} /> Camp Journal
            </a>
            <a href="#boys-section">
              <Users size={15} /> The Boys
            </a>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className={`audio-btn ${audioOn ? 'on' : ''}`}
              onClick={toggleAudio}
              title="Toggle ambient campfire crackle"
            >
              {audioOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>{audioOn ? 'Fire On' : 'Campfire Audio'}</span>
            </button>
            <button
              type="button"
              className="nav-tour-btn"
              onClick={() => handleOpenLightbox(1, 0, true)}
            >
              <Play size={14} /> Watch Tour
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section id="hero" className="hero-section">
        <div className="hero-bg-layer">
          <img
            src="./camps/full/31.webp"
            alt="Final camp in Azshara"
            className="hero-bg-img"
          />
          <div className="hero-scrim" />
        </div>

        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={14} />
            <span>WoW Forever · Nov 12 – Nov 30, 2026</span>
          </div>

          <h1 className="hero-title">
            Journey to <span>60</span>
            <br />
            with the Boys
          </h1>

          <p className="hero-desc">
            From our very first purple campfire under the haunted canopy of Duskwood to lighting a
            bonfire on a pirate ship in the Riverlands and finally dinging 60 beneath the crimson
            trees of Azshara — every camp we pitched along the way.
          </p>
          <p className="hero-motto">Boys get it done.</p>

          <div className="hero-cta-row">
            <a href="#map-section" className="btn-primary-gold btn-lg">
              <Compass size={18} /> Explore Azeroth Map
            </a>
            <button
              type="button"
              className="btn-arcane btn-lg"
              onClick={() => handleOpenLightbox(1, 0, true)}
            >
              <Play size={17} /> Start Campfire Slideshow
            </button>
          </div>

          {/* Journey Progress & Stats Strip */}
          <div className="hero-stats-card">
            <div className="hero-stats-grid">
              <div className="stat-item">
                <Tent size={18} className="stat-icon" />
                <div>
                  <strong>{CAMPS.length}</strong>
                  <span>Camps Pitched</span>
                </div>
              </div>
              <div className="stat-item">
                <MapPin size={18} className="stat-icon" />
                <div>
                  <strong>{UNIQUE_ZONES.length}</strong>
                  <span>Zones Explored</span>
                </div>
              </div>
              <div className="stat-item">
                <Compass size={18} className="stat-icon" />
                <div>
                  <strong>2</strong>
                  <span>Continents</span>
                </div>
              </div>
              <div className="stat-item">
                <Flame size={18} className="stat-icon" />
                <div>
                  <strong>{totalShots}</strong>
                  <span>Ultrawide Shots</span>
                </div>
              </div>
              <div className="stat-item">
                <Sparkles size={18} className="stat-icon" />
                <div>
                  <strong>1 → 60</strong>
                  <span>19-Day Journey</span>
                </div>
              </div>
            </div>

            {/* XP-style Level Bar */}
            <div className="wow-xp-bar-wrap" aria-label="Journey progress 1 to 60 complete">
              <div className="wow-xp-labels">
                <span>Camp #1 · Duskwood</span>
                <span className="xp-center-label">XP 100% · LEVEL 60 ACHIEVED</span>
                <span>Camp #31 · Azshara</span>
              </div>
              <div className="wow-xp-bar">
                <div className="wow-xp-fill" />
                {Array.from({ length: 19 }).map((_, i) => (
                  <span key={i} className="wow-xp-tick" style={{ left: `${(i + 1) * 5}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="main-container">
        <AzerothMap
          camps={CAMPS}
          activeCampId={activeCampId}
          onSelectCamp={setActiveCampId}
          onOpenLightbox={handleOpenLightbox}
        />

        <CampJournal
          camps={CAMPS}
          activeCampId={activeCampId}
          onOpenLightbox={handleOpenLightbox}
          onLocateOnMap={handleLocateOnMap}
        />

        <PartyRoster onOpenLightbox={handleOpenLightbox} />
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Flame size={18} />
            <span>The Boys — WoW Forever Journey to 60</span>
          </div>
          <p className="footer-sub">
            Nypd Blue · Lt Danage · Ly Ithilwen · Eldlast Greyparse
          </p>

          <div className="sponsor-plaque">
            <span className="sponsor-kicker">Proudly Sponsored By</span>
            <strong className="sponsor-name">&lt;Usual Suspects&gt;</strong>
            <span className="sponsor-fineprint">
              Our chaotic leveling guild before we went official and joined{' '}
              <strong>&lt;Never Knows Best&gt;</strong>
            </span>
          </div>
        </div>
      </footer>

      {/* Ultrawide Lightbox Modal */}
      {lightboxState && (
        <CampLightbox
          camps={CAMPS}
          campId={lightboxState.campId}
          initialShotIdx={lightboxState.shotIdx}
          autoStartTour={lightboxState.autoTour}
          onClose={() => setLightboxState(null)}
          onSelectCamp={(nextId) =>
            setLightboxState((prev) =>
              prev ? { ...prev, campId: nextId, shotIdx: 0 } : null
            )
          }
        />
      )}
    </div>
  );
}


import React, { useEffect, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Flame,
  MapPin,
  Calendar,
  Play,
  Pause,
  Images,
  Sparkles,
} from 'lucide-react';

export default function CampLightbox({
  camps,
  campId,
  initialShotIdx = 0,
  autoStartTour = false,
  onClose,
  onSelectCamp,
}) {
  const [shotIdx, setShotIdx] = useState(initialShotIdx);
  const [isTouring, setIsTouring] = useState(autoStartTour);

  const currentIdx = Math.max(0, camps.findIndex((c) => c.id === campId));
  const camp = camps[currentIdx];

  useEffect(() => {
    setShotIdx(initialShotIdx);
  }, [campId, initialShotIdx]);

  useEffect(() => {
    setIsTouring(autoStartTour);
  }, [autoStartTour]);

  // Lock body scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setIsTouring(false);
        if (currentIdx < camps.length - 1) onSelectCamp(camps[currentIdx + 1].id);
      }
      if (e.key === 'ArrowLeft') {
        setIsTouring(false);
        if (currentIdx > 0) onSelectCamp(camps[currentIdx - 1].id);
      }
      if (e.key === ' ') {
        e.preventDefault();
        setIsTouring((t) => !t);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentIdx, camps, onClose, onSelectCamp]);

  // Guided Tour slideshow timer
  useEffect(() => {
    if (!isTouring || !camp) return;
    const timer = window.setTimeout(() => {
      if (shotIdx < camp.images.length - 1) {
        setShotIdx((s) => s + 1);
      } else if (currentIdx < camps.length - 1) {
        onSelectCamp(camps[currentIdx + 1].id);
        setShotIdx(0);
      } else {
        setIsTouring(false);
      }
    }, 4500);
    return () => clearTimeout(timer);
  }, [isTouring, camp, shotIdx, currentIdx, camps, onSelectCamp]);

  if (!camp) return null;
  const activeImage = camp.images[shotIdx] || camp.images[0];

  const goPrev = () => {
    setIsTouring(false);
    if (currentIdx > 0) {
      onSelectCamp(camps[currentIdx - 1].id);
      setShotIdx(0);
    }
  };

  const goNext = () => {
    setIsTouring(false);
    if (currentIdx < camps.length - 1) {
      onSelectCamp(camps[currentIdx + 1].id);
      setShotIdx(0);
    }
  };

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Camp ${camp.id}: ${camp.location}`}
      onClick={onClose}
    >
      <div className="lightbox-shell" onClick={(e) => e.stopPropagation()}>
        {/* Top bar */}
        <div className="lightbox-topbar">
          <div className="lightbox-top-left">
            <span className="camp-num-pill">
              <Flame size={14} /> Camp #{camp.id} / {camps.length}
            </span>
            <span className="zone-badge">
              <MapPin size={13} /> {camp.location}
            </span>
            <span className="level-badge">
              <Sparkles size={12} /> Lvl {camp.estLevel}
            </span>
          </div>

          <div className="lightbox-top-right">
            <button
              type="button"
              className={`tour-toggle-btn ${isTouring ? 'active' : ''}`}
              onClick={() => setIsTouring((t) => !t)}
              title="Toggle Guided Slideshow (Space)"
            >
              {isTouring ? <Pause size={14} /> : <Play size={14} />}
              <span>{isTouring ? 'Pause Tour' : 'Auto Tour'}</span>
            </button>
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={onClose}
              aria-label="Close fullscreen view"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Main Ultrawide Image Stage */}
        <div className="lightbox-stage">
          <button
            type="button"
            className="lightbox-nav prev"
            onClick={goPrev}
            disabled={currentIdx === 0}
            aria-label="Previous camp"
          >
            <ChevronLeft size={26} />
          </button>

          <figure className="lightbox-figure">
            <img
              key={activeImage.key}
              src={`./camps/full/${activeImage.key}.webp`}
              alt={`Camp ${camp.id} in ${camp.location} — ${activeImage.label}`}
              className="lightbox-img"
            />
          </figure>

          <button
            type="button"
            className="lightbox-nav next"
            onClick={goNext}
            disabled={currentIdx === camps.length - 1}
            aria-label="Next camp"
          >
            <ChevronRight size={26} />
          </button>
        </div>

        {/* Bottom Details Bar */}
        <div className="lightbox-footer">
          <div className="lightbox-info">
            <div className="lightbox-title-row">
              <h3>{camp.title}</h3>
              <span className="lightbox-date">
                <Calendar size={13} /> {camp.date} · {camp.time} ({camp.continent})
              </span>
            </div>
            <p className="lightbox-note">{camp.note}</p>
          </div>

          {camp.images.length > 1 && (
            <div className="lightbox-shots">
              <span className="lightbox-shots-label">
                <Images size={13} /> Camera Angles:
              </span>
              {camp.images.map((img, i) => (
                <button
                  key={img.key}
                  type="button"
                  className={`lightbox-shot-btn ${shotIdx === i ? 'active' : ''}`}
                  onClick={() => setShotIdx(i)}
                >
                  {img.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Guided tour progress bar */}
        {isTouring && (
          <div className="tour-progress-track">
            <div key={`${camp.id}-${shotIdx}`} className="tour-progress-fill" />
          </div>
        )}
      </div>
    </div>
  );
}


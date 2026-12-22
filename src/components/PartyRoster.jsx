import React from 'react';
import { Shield, Award, Flame, Anchor, Camera, Trees } from 'lucide-react';
import { PARTY_MEMBERS } from '../data/camps';

const AWARDS = [
  {
    icon: Trees,
    label: 'Most Camped Zone',
    value: 'Stranglethorn Vale',
    detail: '5 separate camps across the jungle (Camps #5, #9, #10, #17, #18)',
    campId: 10,
  },
  {
    icon: Anchor,
    label: 'Boldest Fire Hazard',
    value: 'Pirate Deck Bonfire',
    detail: 'Lit an open purple fire on a wooden boat in Riverlands (Camp #15)',
    campId: 15,
  },
  {
    icon: Flame,
    label: 'Favorite Custom Frontier',
    value: 'Riverlands Expedition',
    detail: '4 camps: dragon skull, under a bridge, on a boat & river wilds',
    campId: 13,
  },
  {
    icon: Camera,
    label: 'Best Photobomber',
    value: 'Goop Poundtown',
    detail: 'Casually crashed the twilight camp North of Dalaran (Camp #6)',
    campId: 6,
  },
];

export default function PartyRoster({ onOpenLightbox }) {
  return (
    <section id="boys-section" className="roster-section">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">
            <Shield size={15} /> The Leveling Squad
          </span>
          <h2 className="section-title">Meet the Boys</h2>
          <p className="section-subtitle">
            Four adventurers, one purple campfire, countless green Zzzs floating over Azeroth.
          </p>
        </div>
      </div>

      <div className="squad-banner">
        <div className="squad-banner-pills">
          <span className="comp-pill tank-pill">2 Tanks</span>
          <span className="comp-plus">+</span>
          <span className="comp-pill healer-pill">2 Healers</span>
          <span className="comp-plus">=</span>
          <span className="comp-pill elite-pill">Zero Queue Times</span>
        </div>
        <p className="squad-banner-text">
          Rolling as <strong>two healers and two tanks</strong> makes us the best f&rsquo;ing group
          in the game — an instant dungeon core, ridiculously valuable for any guild to have, and{' '}
          <em>very</em> desirable. We might troll Discord, get lost, and skin mobs mid-pull,{' '}
          <strong>
            but when it&rsquo;s boss time or someone butt pulls the entire room, we lock in, nut
            up, and the boys always deliver.
          </strong>
        </p>
      </div>

      <div className="roster-grid">
        {PARTY_MEMBERS.map((member) => (
          <article
            key={member.id}
            className="member-card"
            style={{ '--member-accent': member.accent }}
          >
            <div className="member-card-top">
              <div className="member-sigil">
                <span>{member.name.slice(0, 2).toUpperCase()}</span>
              </div>
              <div>
                <h3 className="member-name">{member.name}</h3>
              </div>
            </div>

            <div className="member-role">{member.role}</div>
            <blockquote className="member-quote">{member.quote}</blockquote>
            {member.facts && member.facts.length > 0 && (
              <ul className="member-facts">
                {member.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      {/* Superlatives / Awards Strip */}
      <div className="awards-header">
        <Award size={18} />
        <h3>Expedition Superlatives</h3>
      </div>

      <div className="awards-grid">
        {AWARDS.map((award) => {
          const Icon = award.icon;
          return (
            <button
              key={award.label}
              type="button"
              className="award-card"
              onClick={() => onOpenLightbox(award.campId, 0)}
            >
              <div className="award-icon">
                <Icon size={20} />
              </div>
              <div className="award-content">
                <span className="award-label">{award.label}</span>
                <strong className="award-value">{award.value}</strong>
                <span className="award-detail">{award.detail}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}


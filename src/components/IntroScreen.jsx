import { useState, useEffect, useCallback } from 'react';
import { playAudio, stopNarration } from '../utils/audio';

const JOURNEY_PHASES = [
  { icon: '🔍', label: 'Wonder',   desc: 'A mean mystery!' },
  { icon: '📖', label: 'Story',    desc: 'See mean in real life' },
  { icon: '🧪', label: 'Simulate', desc: 'Explore mean hands-on' },
  { icon: '🎯', label: 'Practice', desc: 'Gamified challenges' },
  { icon: '📓', label: 'Reflect',  desc: 'What did you learn?' },
];

export default function IntroScreen({ onStart }) {
  const [started,       setStarted]       = useState(false);
  const [showJourneyBtn, setShowJourneyBtn] = useState(false);

  /* ── Click "🔊 Start Learning" → play welcome_intro → reveal Begin button after 5 s ── */
  const handleStartAudio = useCallback(() => {
    if (started) return;
    setStarted(true);
    playAudio('welcome_intro');
    setTimeout(() => setShowJourneyBtn(true), 5000);
  }, [started]);

  /* ── Click "🚀 Begin Your Journey!" → stop audio, navigate to Wonder ── */
  const handleStartJourney = useCallback(() => {
    stopNarration();
    onStart();
  }, [onStart]);

  return (
    <div className="intro-screen">
      {/* Curriculum badge */}
      <div className="intro-badge">📊 Statistics · Grade 8 Maths</div>

      {/* Title */}
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Mean</span>{' '}—{' '}
        <span style={{ color: 'var(--coral)' }}>The Power of Averages</span>
      </h1>

      {/* Mascot */}
      <div className="mascot-container">
        <div className="mascot">🤖</div>
        <div className="speech-bubble">
          {!started
            ? "Click 🔊 Start Learning and I'll introduce the module!"
            : showJourneyBtn
            ? "Great! Click Begin Your Journey to start! 🚀"
            : "Welcome! Let me tell you about Mean… 🎙️"}
        </div>
      </div>

      {/* Description */}
      <p className="intro-desc">
        Learn to calculate the <strong style={{ color: 'var(--gold)' }}>mean (average)</strong>,
        find missing values, and discover how mean is used in everyday life!
      </p>

      {/* Journey map */}
      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {JOURNEY_PHASES.map((p, i) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < JOURNEY_PHASES.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* CTA — 3 states: before click | playing (5 s) | ready */}
      {!started ? (
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          onClick={handleStartAudio}
          id="start-learning-btn"
        >
          🔊 Start Learning
        </button>
      ) : showJourneyBtn ? (
        <button
          className="btn btn-green btn-lg intro-start-btn"
          onClick={handleStartJourney}
          id="start-journey-btn"
          style={{ animation: 'bounceIn 0.5s' }}
        >
          🚀 Begin Your Journey!
        </button>
      ) : (
        /* Still playing intro — show disabled Begin button */
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          disabled
          style={{ opacity: 0.6, cursor: 'not-allowed' }}
        >
          🎙️ Listening… (Begin unlocks in a moment)
        </button>
      )}

      {/* Feature cards */}
      <div className="feature-cards">
        <div className="feature-card">
          <div className="feature-card-icon">🎯</div>
          <div className="feature-card-label">80 Challenges</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">📊</div>
          <div className="feature-card-label">Mean &amp; Average</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">✨</div>
          <div className="feature-card-label">Badges &amp; XP</div>
        </div>
      </div>
    </div>
  );
}

import { useState, useCallback } from 'react';
import FloatingNumbers from './components/FloatingNumbers';
import IntroScreen from './components/IntroScreen';
import WonderPhase from './components/WonderPhase';
import StoryPhase from './components/StoryPhase';
import SimulatePhase from './components/SimulatePhase';
import PlayPhase from './components/PlayPhase';
import ReflectPhase from './components/ReflectPhase';
import { setMuted, isAudioMuted } from './utils/audio';

const PHASES = ['intro', 'wonder', 'story', 'simulate', 'play', 'reflect'];
const JOURNEY_ITEMS = [
  { icon: '🔍', label: 'Wonder' },
  { icon: '📖', label: 'Story' },
  { icon: '🧪', label: 'Simulate' },
  { icon: '🎯', label: 'Practice' },
  { icon: '📓', label: 'Reflect' },
];

export default function App() {
  const [phase, setPhase] = useState('intro');
  const [playStats, setPlayStats] = useState(null);
  const [isMutedState, setIsMutedState] = useState(isAudioMuted());

  const toggleMute = useCallback(() => {
    const newState = !isMutedState;
    setIsMutedState(newState);
    setMuted(newState);
  }, [isMutedState]);

  const goHome = useCallback(() => {
    setPhase('intro');
    setPlayStats(null);
  }, []);

  const restart = useCallback(() => {
    setPhase('wonder');
    setPlayStats(null);
  }, []);

  const phaseIndex = PHASES.indexOf(phase);
  const showJourney = phase !== 'intro';

  return (
    <>
      <FloatingNumbers />
      <div className="app-container">

        {/* Global Speaker Button */}
        <button
          onClick={toggleMute}
          title={isMutedState ? 'Unmute audio (click to hear Alice)' : 'Mute audio'}
          style={{
            position: 'fixed', top: 120, right: 20, zIndex: 100,
            background: isMutedState
              ? 'rgba(100,100,120,0.4)'
              : 'linear-gradient(135deg,rgba(124,58,237,0.7),rgba(236,72,153,0.6))',
            border: isMutedState ? '2px solid rgba(255,255,255,0.15)' : '2px solid rgba(255,255,255,0.4)',
            borderRadius: '50%', width: 48, height: 48, fontSize: '1.3rem',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: isMutedState ? 'none' : '0 0 16px rgba(124,58,237,0.5)',
            backdropFilter: 'blur(10px)',
            transition: '0.3s ease',
          }}
          aria-label={isMutedState ? 'Unmute audio' : 'Mute audio'}
        >
          {isMutedState ? '🔇' : '🔊'}
        </button>

        {/* Home Button */}
        {showJourney && (
          <button className="home-btn" onClick={goHome}>
            🏠 Home
          </button>
        )}

        {/* Journey Progress Bar */}
        {showJourney && (
          <div className="journey-bar">
            {JOURNEY_ITEMS.map((item, i) => {
              const stepPhaseIndex = i + 1;
              const isActive = phaseIndex === stepPhaseIndex;
              const isCompleted = phaseIndex > stepPhaseIndex;
              return (
                <div key={i} className="journey-step-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isCompleted ? '✓' : item.icon}</div>
                    <div className="journey-step-label">{item.label}</div>
                  </div>
                  {i < JOURNEY_ITEMS.length - 1 && (
                    <div className={`journey-connector ${phaseIndex > stepPhaseIndex ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {phase === 'intro' && <IntroScreen onStart={() => setPhase('wonder')} />}
        {phase === 'wonder' && <WonderPhase onComplete={() => setPhase('story')} />}
        {phase === 'story' && <StoryPhase onComplete={() => setPhase('simulate')} />}
        {phase === 'simulate' && <SimulatePhase onComplete={() => setPhase('play')} />}
        {phase === 'play' && (
          <PlayPhase onComplete={(stats) => { setPlayStats(stats); setPhase('reflect'); }} />
        )}
        {phase === 'reflect' && (
          <ReflectPhase stats={playStats} onRestart={restart} onGoHome={goHome} />
        )}
      </div>
    </>
  );
}

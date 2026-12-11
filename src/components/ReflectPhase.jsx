import { useState, useEffect, useCallback } from 'react';
import { playAudio, stopNarration } from '../utils/audio';

const REFLECT_QUESTIONS = [
  {
    question: "What is the formula for Mean?",
    options: [
      { emoji: "✅", text: "Mean = Sum ÷ Count",  correct: true  },
      { emoji: "❌", text: "Mean = Count ÷ Sum",  correct: false },
      { emoji: "❌", text: "Mean = Sum − Count",  correct: false },
      { emoji: "❌", text: "Mean = Sum × Count",  correct: false },
    ],
    mascotText: "x̄ = Σx ÷ n is the golden formula! Remember it! 🌟",
    audioKey:   "reflect_q_0",
  },
  {
    question: "If the mean of 4 numbers is 10, what is their total sum?",
    options: [
      { emoji: "❌", text: "10", correct: false },
      { emoji: "❌", text: "14", correct: false },
      { emoji: "✅", text: "40", correct: true  },
      { emoji: "❌", text: "4",  correct: false },
    ],
    mascotText: "Sum = Mean × Count = 10 × 4 = 40! 📊",
    audioKey:   "reflect_q_1",
  },
  {
    question: "Sarah's scores: 70, 80, 90. Her mean score is:",
    options: [
      { emoji: "❌", text: "75", correct: false },
      { emoji: "✅", text: "80", correct: true  },
      { emoji: "❌", text: "85", correct: false },
      { emoji: "❌", text: "70", correct: false },
    ],
    mascotText: "(70+80+90)÷3 = 240÷3 = 80! Great calculation! 🎯",
    audioKey:   "reflect_q_2",
  },
  {
    question: "True or False: Adding a value equal to the mean keeps the mean unchanged.",
    options: [
      { emoji: "✅", text: "True",  correct: true  },
      { emoji: "❌", text: "False", correct: false },
    ],
    mascotText: "Correct! Adding the mean value keeps the balance! ⚖️",
    audioKey:   "reflect_q_3",
  },
  {
    question: "The mean of {5, x, 9} is 8. What is x?",
    options: [
      { emoji: "❌", text: "8",  correct: false },
      { emoji: "✅", text: "10", correct: true  },
      { emoji: "❌", text: "12", correct: false },
      { emoji: "❌", text: "6",  correct: false },
    ],
    mascotText: "Total = 24. 24 − 5 − 9 = 10. Brilliant! 🔍",
    audioKey:   "reflect_q_4",
  },
];

const CONFIDENCE_OPTIONS = [
  { emoji: '😎', label: 'I totally get it! I can explain mean to anyone!', color: '#4CAF50' },
  { emoji: '😊', label: 'I understand most of it. A bit more practice will help!', color: '#2196F3' },
  { emoji: '🤔', label: 'I need to review the formula once more.', color: '#FF9800' },
  { emoji: '😕', label: "I'm still confused. Can we go through it again?", color: '#F44336' },
];

function Confetti({ active }) {
  if (!active) return null;
  const COLORS = ['#ffc107','#4caf50','#e91e63','#2196f3','#9c27b0','#ff5722'];
  return (
    <div className="confetti-container">
      {Array.from({ length: 50 }, (_, i) => (
        <div key={i} className="confetti-piece" style={{
          left: `${Math.random() * 100}%`,
          width:  `${6 + Math.random() * 8}px`,
          height: `${6 + Math.random() * 8}px`,
          background: COLORS[Math.floor(Math.random() * COLORS.length)],
          animationDuration: `${2 + Math.random() * 2}s`,
          animationDelay:    `${Math.random() * 0.5}s`,
        }} />
      ))}
    </div>
  );
}

export default function ReflectPhase({ stats, onRestart, onGoHome }) {
  const [qIndex,       setQIndex]       = useState(0);
  const [answered,     setAnswered]     = useState(false);
  const [selected,     setSelected]     = useState(null);
  const [phase,        setPhase]        = useState('quiz'); // 'quiz' | 'confidence' | 'certificate'
  const [reflectScore, setReflectScore] = useState(0);
  const [confidence,   setConfidence]   = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [mascotHappy,  setMascotHappy]  = useState(false);

  const q = REFLECT_QUESTIONS[qIndex];

  /* ── Play question audio whenever qIndex changes (quiz phase) ── */
  useEffect(() => {
    if (phase === 'quiz') {
      stopNarration();
      playAudio(REFLECT_QUESTIONS[qIndex].audioKey);
    }
  }, [qIndex, phase]);

  /* ── Play reflect_intro when entering confidence phase ── */
  useEffect(() => {
    if (phase === 'confidence') {
      stopNarration();
      playAudio('reflect_intro');
    }
    if (phase === 'certificate') {
      stopNarration();
      playAudio('cert_complete');
    }
  }, [phase]);

  const handleReflectAnswer = useCallback((opt, idx) => {
    if (answered) return;
    setAnswered(true);
    setSelected(idx);

    if (opt.correct) {
      setReflectScore(s => s + 1);
      setMascotHappy(true);
      playAudio('very_good');
    } else {
      setMascotHappy(false);
      playAudio('incorrect');
    }

    setTimeout(() => {
      setAnswered(false); setSelected(null);
      if (qIndex + 1 < REFLECT_QUESTIONS.length) setQIndex(i => i + 1);
      else setPhase('confidence');
    }, 1800);
  }, [answered, qIndex]);

  const handleConfidence = useCallback((idx) => {
    setConfidence(idx);
    setPhase('certificate');
    setTimeout(() => setShowConfetti(true), 400);
  }, []);

  /* ══ QUIZ PHASE ══════════════════════════════════════════════════ */
  if (phase === 'quiz') {
    return (
      <div className="reflect-phase">
        <div className="reflect-header">
          <div className="reflect-label">📓 Reflect — Teach the Mascot!</div>
          <div className="reflect-sublabel">Answer {REFLECT_QUESTIONS.length} questions to complete your learning journey</div>
        </div>
        <div className="reflect-card">
          <div className="reflect-mascot-row">
            <div className={`mascot ${mascotHappy ? 'happy' : 'thinking'}`}>🤖</div>
            <div className="speech-bubble" style={{ maxWidth: 260 }}>
              {answered
                ? (selected !== null && q.options[selected].correct ? q.mascotText : `Correct answer: ${q.options.find(o => o.correct)?.text}`)
                : q.mascotText}
            </div>
          </div>
          <h3 className="reflect-card-title" style={{ marginBottom: 24 }}>{q.question}</h3>
          <div className="reflect-options">
            {q.options.map((opt, i) => (
              <button
                key={i}
                className={`reflect-option ${answered && i === selected ? (opt.correct ? 'correct' : 'wrong') : answered && opt.correct ? 'correct' : ''}`}
                onClick={() => handleReflectAnswer(opt, i)}
                disabled={answered}
              >
                <span className="reflect-option-emoji">{opt.emoji}</span>
                {opt.text}
              </button>
            ))}
          </div>
        </div>
        <div className="reflect-progress">
          {REFLECT_QUESTIONS.map((_, i) => (
            <div key={i} className={`reflect-dot ${i === qIndex ? 'active' : i < qIndex ? 'done' : ''}`} />
          ))}
        </div>
      </div>
    );
  }

  /* ══ CONFIDENCE PHASE ═══════════════════════════════════════════ */
  if (phase === 'confidence') {
    return (
      <div className="reflect-phase">
        <div className="reflect-header">
          <div className="reflect-label">📓 How confident do you feel?</div>
          <div className="reflect-sublabel">Reflect on your learning about Mean</div>
        </div>
        <div className="reflect-card">
          <div className="reflect-mascot-row">
            <div className="mascot happy">🤖</div>
            <div className="speech-bubble">How well do you understand Mean now? 💭</div>
          </div>
          <div className="confidence-grid">
            {CONFIDENCE_OPTIONS.map((opt, i) => (
              <button
                key={i}
                className={`confidence-btn ${confidence === i ? 'selected' : ''}`}
                onClick={() => handleConfidence(i)}
                style={{ '--conf-color': opt.color }}
              >
                <span className="confidence-emoji">{opt.emoji}</span>
                <span className="confidence-label">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ══ CERTIFICATE PHASE ══════════════════════════════════════════ */
  return (
    <div className="reflect-phase">
      <Confetti active={showConfetti} />
      <div className="certificate-card" style={{ animation: 'bounceIn 0.6s ease' }}>
        <div className="cert-badge">🏆</div>
        <h2 className="cert-title">Mean Master Certificate!</h2>
        <p className="cert-subtitle">
          You have completed the Grade 8 Statistics: Mean module!<br />
          You can calculate, compare, and find missing values using Mean.
        </p>
        <div className="cert-stats">
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--gold)' }}>{stats?.xp || 0}</div>
            <div className="cert-stat-label">Total XP</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--green)' }}>{reflectScore}/{REFLECT_QUESTIONS.length}</div>
            <div className="cert-stat-label">Reflect Score</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: '#a78bfa' }}>{stats?.maxStreak || 0}🔥</div>
            <div className="cert-stat-label">Best Streak</div>
          </div>
        </div>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
          <strong style={{ color: 'var(--gold)' }}>{CONFIDENCE_OPTIONS[confidence ?? 0].emoji}</strong>{' '}
          {CONFIDENCE_OPTIONS[confidence ?? 0].label}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-sm" onClick={onGoHome}>🏠 Home</button>
          <button className="btn btn-primary" onClick={onRestart}>🔄 Try Again</button>
        </div>
      </div>
    </div>
  );
}

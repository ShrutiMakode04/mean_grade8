import { useState, useEffect, useCallback } from 'react';
import { playAudio, stopNarration } from '../utils/audio';

const STORY_SLIDES = [
  {
    image: '/images/story_fair_share.png',
    title: "The Pizza Puzzle",
    text: "It was lunch break and John, Mike, and Sarah had 3 pizzas on Table 4. 'How do we share these 3 pizzas equally among ourselves?' John asked. Each pizza had 8 slices — that's 24 slices total for 3 friends! Sarah picked up her pencil: '24 slices ÷ 3 friends = 8 slices each!' But wait — what if each pizza had different sizes? They needed FRACTIONS. And that equal share? That's the MEAN!",
    highlight: '"Mean = Total Sum ÷ Number of Values. It gives everyone an equal share!"',
    mascotText: "Fair sharing is the heart of Mean! 🍕",
  },
  {
    image: '/images/story_sports_score.png',
    title: "Mike's Basketball Report",
    text: "Mike had been tracking his basketball scores all season: 18, 22, 14, 26, and 20 points per game. His coach asked, 'What's your average score, Mike?' Mike pulled out his notebook. He added them all: 18+22+14+26+20 = 100. Then divided by 5 games: 100 ÷ 5 = 20. 'My mean score is 20!' Mike grinned proudly.",
    highlight: '"Add all values together, then divide by how many values there are!"',
    mascotText: "Mean helps compare performances! 🏀",
  },
  {
    image: '/images/story_exam_results.png',
    title: "Sarah's Exam Strategy",
    text: "Sarah had scores of 75, 88, 92, 67, and 83 in five subjects. She needed a mean of at least 80 to get the scholarship. She quickly calculated: 75+88+92+67+83 = 405. Mean = 405 ÷ 5 = 81. 'Yes! I made it!' she cheered. Then she wondered — what if she had scored 78 instead of 92? That's how mean connects all values!",
    highlight: '"Every single value affects the mean — change one, and the mean changes!"',
    mascotText: "Mean reveals your overall performance! 📚",
  },
  {
    image: '/images/story_temperature.png',
    title: "The Temperature Mystery",
    text: "John, Mike and Sarah each recorded the temperature at their homes for a science project. John recorded 28°C, Mike got 32°C, and Sarah measured 24°C — all on the same day! Their teacher asked for 'the temperature that day'. John realised: (28+32+24) ÷ 3 = 84 ÷ 3 = 28°C. The mean temperature best represents all three readings!",
    highlight: '"Mean smooths out individual differences to give the best single representative value!"',
    mascotText: "Mean is the best representative! 🌡️",
  },
  {
    image: '/images/story_mean_everywhere.png',
    title: "Mean is Everywhere!",
    text: "The next week, John, Mike and Sarah started spotting mean everywhere! John saw it in sports — football average points per game: 21, batting average: 0.320, mean lap time. Mike spotted it in the weather — mean daily temperature 72°F, average rainfall. Sarah found it in school grades — report card shows overall average 88%, class mean on a bar chart. Even shopping prices use mean! 'We've used averages our whole lives!' they cheered together.",
    highlight: '"(Σxᵢ ÷ n) = x̄ — Mean is one of the most powerful tools in all of statistics!"',
    mascotText: "You are a Mean Master! 🚀",
  },
];

export default function StoryPhase({ onComplete }) {
  const [slide, setSlide] = useState(0);
  const [anim, setAnim] = useState(false);
  const [textVis, setTextVis] = useState(false);
  const [hlVis, setHlVis] = useState(false);
  const s = STORY_SLIDES[slide];
  const isLast = slide === STORY_SLIDES.length - 1;
  const pct = ((slide + 1) / STORY_SLIDES.length) * 100;

  useEffect(() => {
    setTextVis(false);
    setHlVis(false);
    const t1 = setTimeout(() => setTextVis(true), 100);
    const t2 = setTimeout(() => setHlVis(true), 500);
    playAudio(`story_${slide}`);
    return () => { clearTimeout(t1); clearTimeout(t2); stopNarration(); };
  }, [slide]);

  const goNext = useCallback(() => {
    if (anim) return;
    setAnim(true);
    stopNarration();
    setTimeout(() => { isLast ? onComplete() : setSlide(i => i + 1); setAnim(false); }, 400);
  }, [anim, isLast, onComplete]);

  const goPrev = useCallback(() => {
    if (anim || slide === 0) return;
    setAnim(true);
    stopNarration();
    setTimeout(() => { setSlide(i => i - 1); setAnim(false); }, 400);
  }, [anim, slide]);

  return (
    <div className="story-phase">
      <div className="story-progress">
        <div className="story-progress-bar">
          <div className="story-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="story-progress-label">{slide + 1} / {STORY_SLIDES.length}</span>
      </div>

      <div className={`story-card story-card-flex ${anim ? 'flipping' : ''}`}>
        {/* Left: Image */}
        <div className="story-image-section">
          <img
            src={s.image}
            alt={s.title}
            className="story-image"
            style={{ border: '4px solid rgba(255,255,255,0.12)' }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        </div>

        {/* Right: Text */}
        <div className="story-text-section">
          <h2 className="story-title" style={{ fontSize: '2.4rem', fontWeight: 'bold', margin: '0 0 16px 0' }}>
            {s.title}
          </h2>
          <p
            className={`story-text ${textVis ? 'revealed' : ''}`}
            style={{ fontSize: '1.4rem', fontWeight: 600, lineHeight: '1.7', marginBottom: 0 }}
          >
            {s.text}
          </p>
          <div
            className={`story-highlight ${hlVis ? 'visible' : ''}`}
            style={{ margin: '20px 0', padding: '14px 20px' }}
          >
            <span>✨</span>
            <span className="story-highlight-text" style={{ fontSize: '1.3rem', fontWeight: 'bold' }}>
              {s.highlight}
            </span>
            <span>✨</span>
          </div>
          <div className="story-mascot" style={{ marginTop: 8 }}>
            <div className="mascot" style={{ width: 54, height: 54, fontSize: '1.6rem' }}>🤖</div>
            <div className="speech-bubble" style={{ fontSize: '1rem', padding: '10px 14px', maxWidth: 260 }}>
              {s.mascotText}
            </div>
          </div>
        </div>
      </div>

      <div className="story-nav">
        <button
          className="btn btn-outline btn-sm"
          onClick={goPrev}
          disabled={slide === 0}
          style={{ opacity: slide === 0 ? 0.3 : 1 }}
        >
          ← Back
        </button>
        <div className="story-dots">
          {STORY_SLIDES.map((_, i) => (
            <div key={i} className={`story-dot ${i === slide ? 'active' : i < slide ? 'completed' : ''}`} />
          ))}
        </div>
        <button className={`btn ${isLast ? 'btn-green' : 'btn-primary'} btn-sm`} onClick={goNext}>
          {isLast ? "🚀 Let's Simulate!" : 'Next →'}
        </button>
      </div>
    </div>
  );
}

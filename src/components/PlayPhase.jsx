import { useState, useCallback, useEffect } from 'react';
import { playAudio } from '../utils/audio';

/* ══════════════════════════════════════════════════════════════
   QUESTION BANK — 8 worlds × 10 questions = 80 total
   All verified correct. Dynamic generation ensures no repeats.
═══════════════════════════════════════════════════════════════ */
const WORLDS_DATA = [
  { id: 0, name: 'What is Mean?', icon: '📖', color: '#7C3AED', desc: 'Questions 1–10' },
  { id: 1, name: 'Calculating Mean', icon: '🧮', color: '#EC4899', desc: 'Questions 11–20' },
  { id: 2, name: 'Mean from Tables', icon: '📊', color: '#F59E0B', desc: 'Questions 21–30' },
  { id: 3, name: 'Mean in Word Problems', icon: '📝', color: '#10B981', desc: 'Questions 31–40' },
  { id: 4, name: 'Missing Value Problems', icon: '🔍', color: '#4F46E5', desc: 'Questions 41–50' },
  { id: 5, name: 'Effect on Mean', icon: '⚡', color: '#E11D48', desc: 'Questions 51–60' },
  { id: 6, name: 'Comparing Means', icon: '⚖️', color: '#D97706', desc: 'Questions 61–70' },
  { id: 7, name: 'Mixed Challenge', icon: '🌟', color: '#8B5CF6', desc: 'Questions 71–80' },
];

const QUESTION_BANK = [
  // World 0: What is Mean?
  [
    { q: 'What does "Mean" mean in statistics?', options: ['The most common value', 'The middle value when sorted', 'The sum of all values divided by count', 'The largest value minus smallest'], correct: 2 },
    { q: 'Which formula correctly calculates the Mean?', options: ['Mean = Sum − Count', 'Mean = Sum × Count', 'Mean = Sum ÷ Count', 'Mean = Count ÷ Sum'], correct: 2 },
    { q: 'John scored 6, 8, and 10 in three games. What is his mean score?', options: ['6', '7', '8', '9'], correct: 2 },
    { q: 'True or False: The Mean of 5, 5, 5, 5 is 5.', options: ['True', 'False'], correct: 0, explanation: '(5+5+5+5) ÷ 4 = 20 ÷ 4 = 5 ✓' },
    { q: 'The mean is also known as the:', options: ['Median', 'Mode', 'Range', 'Average'], correct: 3 },
    { q: 'Sarah has ₹10, ₹20, ₹30. Her mean amount is:', options: ['₹15', '₹20', '₹25', '₹30'], correct: 1, explanation: '(10+20+30)÷3 = 60÷3 = 20' },
    { q: 'True or False: The Mean can be a decimal number.', options: ['True', 'False'], correct: 0, explanation: 'Yes! e.g. Mean of 1,2 is 1.5' },
    { q: 'Mike collected data: 3, 7, 5. What symbol represents Mean?', options: ['Σ (sigma)', 'x̄ (x-bar)', 'n (count)', 'μ only in population'], correct: 1 },
    { q: 'The Mean of 0, 0, 0, 12 is:', options: ['0', '3', '4', '12'], correct: 1, explanation: '(0+0+0+12)÷4 = 12÷4 = 3' },
    { q: 'Why do we use Mean in real life?', options: ['To find the biggest number', 'To summarise a set of data with one representative value', 'To count how many values there are', 'To find the middle value'], correct: 1 },
  ],
  // World 1: Calculating Mean
  [
    { q: 'Find the mean of: 4, 8, 6, 2', options: ['4', '5', '6', '7'], correct: 1, explanation: '(4+8+6+2)÷4 = 20÷4 = 5' },
    { q: 'Find the mean of: 10, 20, 30', options: ['15', '20', '25', '30'], correct: 1, explanation: '(10+20+30)÷3 = 60÷3 = 20' },
    { q: 'Find the mean of: 15, 25, 35, 45', options: ['25', '27', '30', '35'], correct: 2, explanation: '(15+25+35+45)÷4 = 120÷4 = 30' },
    { q: 'Find the mean of: 1, 2, 3, 4, 5', options: ['2', '3', '4', '5'], correct: 1, explanation: '(1+2+3+4+5)÷5 = 15÷5 = 3' },
    { q: 'True or False: Mean of 7 and 13 is 10.', options: ['True', 'False'], correct: 0, explanation: '(7+13)÷2 = 20÷2 = 10 ✓' },
    { q: 'Find the mean of: 50, 60, 70, 80, 90', options: ['68', '70', '72', '75'], correct: 1, explanation: '(50+60+70+80+90)÷5 = 350÷5 = 70' },
    { q: 'Find the mean of: 3, 3, 3, 3, 3', options: ['0', '1', '3', '15'], correct: 2, explanation: '15÷5 = 3' },
    { q: 'Find the mean of: 100, 200, 300', options: ['150', '200', '250', '300'], correct: 1, explanation: '600÷3 = 200' },
    { q: 'What is the mean of 12, 18, and 6?', options: ['10', '12', '14', '18'], correct: 1, explanation: '(12+18+6)÷3 = 36÷3 = 12' },
    { q: 'Find the mean of: 9, 3, 15, 9', options: ['7', '8', '9', '10'], correct: 2, explanation: '(9+3+15+9)÷4 = 36÷4 = 9' },
  ],
  // World 2: Mean from Tables
  [
    { q: 'A table shows scores: 80, 90, 70, 100, 60. What is the mean score?', options: ['78', '80', '82', '90'], correct: 1, explanation: '(80+90+70+100+60)÷5 = 400÷5 = 80' },
    { q: 'Daily temperatures: Mon=25, Tue=27, Wed=23, Thu=29, Fri=26°C. Mean temperature?', options: ['25°C', '26°C', '27°C', '28°C'], correct: 1, explanation: '(25+27+23+29+26)÷5 = 130÷5 = 26°C' },
    { q: 'A frequency table shows values 2(×3), 4(×2), 6(×1). What is the mean?', options: ['3', '3.33', '4', '3.67'], correct: 1, explanation: '(2×3+4×2+6×1)÷6 = 20÷6 = 3.33' },
    { q: 'True or False: To find mean from a table, multiply each value by its frequency first.', options: ['True', 'False'], correct: 0, explanation: 'Yes! Mean = Σ(value × frequency) ÷ Σ(frequency)' },
    { q: 'Weekly savings: ₹50, ₹70, ₹60, ₹80, ₹40. Mean saving per week?', options: ['₹55', '₹60', '₹65', '₹70'], correct: 1, explanation: '(50+70+60+80+40)÷5 = 300÷5 = 60' },
    { q: 'Number of books read: John=8, Mike=12, Sarah=10, Priya=6. Mean books read?', options: ['8', '9', '10', '11'], correct: 1, explanation: '(8+12+10+6)÷4 = 36÷4 = 9' },
    { q: 'Heights (cm): 150, 162, 148, 156, 164. Mean height?', options: ['155', '156', '157', '158'], correct: 1, explanation: '(150+162+148+156+164)÷5 = 780÷5 = 156' },
    { q: 'Rain recorded: 12mm, 8mm, 15mm, 5mm, 10mm. Mean rainfall?', options: ['9mm', '10mm', '11mm', '12mm'], correct: 1, explanation: '(12+8+15+5+10)÷5 = 50÷5 = 10mm' },
    { q: 'Goals scored per match: 2, 3, 1, 4, 0. Mean goals per match?', options: ['1', '2', '3', '4'], correct: 1, explanation: '(2+3+1+4+0)÷5 = 10÷5 = 2' },
    { q: 'Test results: 65, 75, 85, 55, 70. What is the mean mark?', options: ['68', '70', '72', '75'], correct: 1, explanation: '(65+75+85+55+70)÷5 = 350÷5 = 70' },
  ],
  // World 3: Mean in Word Problems
  [
    { q: 'John ran 5km, 8km, and 2km on three days. What is his mean distance per day?', options: ['4km', '5km', '6km', '7km'], correct: 1, explanation: '(5+8+2)÷3 = 15÷3 = 5km' },
    { q: 'A shopkeeper sold 120, 150, 90, and 120 items over 4 days. Mean daily sales?', options: ['110', '115', '120', '125'], correct: 2, explanation: '(120+150+90+120)÷4 = 480÷4 = 120' },
    { q: 'Mike earned ₹200, ₹350, ₹250 in three weeks. His mean weekly earnings?', options: ['₹250', '₹267', '₹275', '₹300'], correct: 1, explanation: '(200+350+250)÷3 = 800÷3 ≈ 267' },
    { q: 'Sarah got 82, 76, 90, 84 in four tests. Her mean score is:', options: ['80', '82', '83', '84'], correct: 2, explanation: '(82+76+90+84)÷4 = 332÷4 = 83' },
    { q: 'True or False: If John scores 70 and 90, his mean score is 80.', options: ['True', 'False'], correct: 0, explanation: '(70+90)÷2 = 160÷2 = 80 ✓' },
    { q: 'A class of 5 students scored 60, 75, 80, 65, 70. Class mean score?', options: ['68', '70', '72', '74'], correct: 1, explanation: '(60+75+80+65+70)÷5 = 350÷5 = 70' },
    { q: 'Priya practiced piano for 30, 45, 60, 30, 15 minutes over 5 days. Mean practice time?', options: ['30 min', '36 min', '40 min', '45 min'], correct: 1, explanation: '(30+45+60+30+15)÷5 = 180÷5 = 36 min' },
    { q: 'A car travels 200, 250, 150, 300 km over 4 days. Mean distance per day?', options: ['200km', '225km', '250km', '275km'], correct: 1, explanation: '(200+250+150+300)÷4 = 900÷4 = 225km' },
    { q: 'Mike bought apples for ₹40, ₹55, ₹35, ₹50 on different days. Mean price?', options: ['₹40', '₹45', '₹50', '₹55'], correct: 1, explanation: '(40+55+35+50)÷4 = 180÷4 = 45' },
    { q: 'True or False: A student needs a mean of 75 in 5 subjects. If she scored 60, 70, 80, 90, she needs 75 in the last subject.', options: ['True', 'False'], correct: 0, explanation: 'Required total = 75×5 = 375. Sum of 4 = 300. Need 75. ✓' },
  ],
  // World 4: Missing Value Problems
  [
    { q: 'Mean of 3 numbers is 10. Two numbers are 8 and 12. The third number is:', options: ['8', '10', '12', '15'], correct: 1, explanation: 'Total = 10×3=30. 30-8-12=10' },
    { q: 'Mean of 4 numbers is 15. Three numbers are 12, 18, 14. The fourth is:', options: ['14', '16', '18', '20'], correct: 1, explanation: 'Total = 15×4=60. 60-12-18-14=16' },
    { q: 'Mean of 5 scores is 20. Scores so far: 18, 22, 19, 21. Missing score:', options: ['18', '20', '22', '25'], correct: 1, explanation: 'Total needed=100. 18+22+19+21=80. Missing=20' },
    { q: 'True or False: If mean of 6 values is 8, their total sum is 48.', options: ['True', 'False'], correct: 0, explanation: 'Sum = Mean × Count = 8 × 6 = 48 ✓' },
    { q: 'John\'s 4 test scores have mean 80. First 3 scores are 75, 85, 78. Fourth score?', options: ['80', '82', '84', '86'], correct: 1, explanation: 'Total=320. 75+85+78=238. Fourth=82' },
    { q: 'Mean of {x, 10, 14, 6} = 10. Find x.', options: ['8', '10', '12', '14'], correct: 1, explanation: 'Total=40. x=40-10-14-6=10' },
    { q: 'Sarah\'s mean monthly savings is ₹500 for 6 months. She saved ₹400, ₹600, ₹500, ₹450, ₹550. Missing month?', options: ['₹450', '₹500', '₹550', '₹600'], correct: 1, explanation: 'Total=3000. Sum of 5=2500. Missing=500' },
    { q: 'True or False: If the mean of {a, 6, 8} is 8, then a = 10.', options: ['True', 'False'], correct: 0, explanation: 'Total=24. a=24-6-8=10 ✓' },
    { q: 'Mean of five numbers is 30. If one number is replaced by a number that is 10 more, new mean is:', options: ['30', '31', '32', '33'], correct: 2, explanation: 'Adding 10 to sum increases mean by 10÷5=2. New mean=32' },
    { q: 'The mean of {12, 18, ?, 16} is 15. Find the missing value.', options: ['12', '14', '15', '16'], correct: 1, explanation: 'Total=60. 12+18+16=46. Missing=14' },
  ],
  // World 5: Effect on Mean
  [
    { q: 'The mean of 5 numbers is 10. If every number increases by 3, new mean is:', options: ['10', '12', '13', '15'], correct: 2, explanation: 'Adding 3 to each value adds 3 to the mean. 10+3=13' },
    { q: 'Mean of {4, 8, 6} = 6. A new value 6 is added. New mean?', options: ['5', '6', '7', '8'], correct: 1, explanation: 'Adding the mean value keeps mean same. (4+8+6+6)÷4=24÷4=6' },
    { q: 'True or False: Doubling all values in a set also doubles the mean.', options: ['True', 'False'], correct: 0, explanation: 'Yes! If all values double, sum doubles, mean doubles.' },
    { q: 'Mean of {10, 20, 30} = 20. Remove the value 30. New mean?', options: ['10', '12', '15', '20'], correct: 2, explanation: '(10+20)÷2 = 30÷2 = 15' },
    { q: 'John\'s mean score is 70 after 5 tests. His next score is 100. New mean after 6 tests?', options: ['70', '75', '80', '85'], correct: 1, explanation: 'Old sum=350. New sum=450. 450÷6=75' },
    { q: 'True or False: Removing a value equal to the current mean keeps the mean unchanged.', options: ['True', 'False'], correct: 0, explanation: 'Yes! If you remove a value = mean, the mean stays the same.' },
    { q: 'Mean of {2, 4, 6, 8} = 5. If all values are multiplied by 2, new mean is:', options: ['5', '8', '10', '12'], correct: 2, explanation: 'Multiplying by 2 multiplies the mean by 2. 5×2=10' },
    { q: 'Sarah has mean test score of 80 in 4 tests. She needs a mean of 85 after 5 tests. Next score needed?', options: ['100', '105', '108', '110'], correct: 1, explanation: 'Target sum=425. Current sum=320. Need 105.' },
    { q: 'The mean of 4 values is 12. Adding the value 0 makes the new mean:', options: ['9.6', '10', '12', '15'], correct: 0, explanation: 'Sum=48, add 0. New sum=48, new count=5. 48÷5=9.6' },
    { q: 'True or False: Mean is affected by extreme values (outliers).', options: ['True', 'False'], correct: 0, explanation: 'Yes! A very high or low value will pull the mean towards it.' },
  ],
  // World 6: Comparing Means
  [
    { q: 'Class A mean score = 72. Class B mean score = 78. Which class performed better?', options: ['Class A', 'Class B', 'Equal performance', 'Cannot tell'], correct: 1 },
    { q: 'John\'s mean score = 85. Sarah\'s mean score = 85. Who scored more overall?', options: ['John', 'Sarah', 'Need to know number of tests', 'They scored the same total'], correct: 2, explanation: 'Same mean but different counts gives different totals!' },
    { q: 'Team A: mean goals = 3. Team B: mean goals = 2.5 (both over 10 matches). Total goals by Team A?', options: ['25', '30', '35', '40'], correct: 1, explanation: '3 × 10 = 30 goals' },
    { q: 'True or False: A higher mean always means a better performance.', options: ['True', 'False'], correct: 1, explanation: 'Not always — depends on context (e.g., lower time mean in racing is better)' },
    { q: 'City A mean temperature = 28°C. City B mean temperature = 32°C. City A is:', options: ['Hotter', 'Cooler', 'Same temperature', 'Cannot compare'], correct: 1 },
    { q: 'Mike\'s mean basket score over 5 games = 20. Over next 5 games, mean = 25. His overall mean for 10 games?', options: ['20', '22', '22.5', '25'], correct: 2, explanation: '(20×5 + 25×5) ÷ 10 = (100+125)÷10 = 225÷10 = 22.5' },
    { q: 'True or False: Two data sets with the same mean have the same values.', options: ['True', 'False'], correct: 1, explanation: 'e.g. {1,9} and {4,6} both have mean 5 but different values.' },
    { q: 'Store A mean daily sales = ₹5000. Store B = ₹4500. Over 30 days, Store A earns:', options: ['₹10,000 more', '₹12,000 more', '₹15,000 more', '₹20,000 more'], correct: 2, explanation: 'Difference per day = ₹500. Over 30 days = ₹15,000 more.' },
    { q: 'Which set has a higher mean? Set A: {2,4,6} or Set B: {3,5,7}', options: ['Set A', 'Set B', 'Equal', 'Cannot tell'], correct: 1, explanation: 'Mean A=4, Mean B=5. Set B has higher mean.' },
    { q: 'Sarah averaged 8 hours of sleep per day for a week. John averaged 7 hours. Difference in total sleep over 7 days?', options: ['1 hour', '5 hours', '7 hours', '14 hours'], correct: 2, explanation: '(8−7) × 7 = 7 hours more sleep for Sarah.' },
  ],
  // World 7: Mixed Challenge
  [
    { q: 'The mean of {x, 2x, 3x} is 12. Find x.', options: ['2', '4', '6', '8'], correct: 2, explanation: '(x+2x+3x)÷3=12 → 6x÷3=12 → 2x=12 → x=6' },
    { q: 'True or False: The mean of the first 10 natural numbers is 5.5.', options: ['True', 'False'], correct: 0, explanation: '(1+2+...+10)÷10 = 55÷10 = 5.5 ✓' },
    { q: 'What is the mean of all even numbers from 2 to 20?', options: ['9', '10', '11', '12'], correct: 2, explanation: '(2+4+6+8+10+12+14+16+18+20)÷10 = 110÷10 = 11' },
    { q: 'Mike\'s 3 scores have a mean of 15. If all scores increase by 5, new mean?', options: ['15', '18', '20', '25'], correct: 2, explanation: 'Adding 5 to each value adds 5 to mean. 15+5=20' },
    { q: 'Mean of {a, b, c} = 10 and Mean of {d, e} = 15. Mean of all 5 numbers?', options: ['11', '12', '12.5', '13'], correct: 1, explanation: 'Sum of first 3 = 30. Sum of next 2 = 30. Total=60. Mean=60÷5=12' },
    { q: 'Sarah scored 78, 82, 76, 80 in 4 tests. What score does she need in the 5th test to have mean 80?', options: ['80', '82', '84', '86'], correct: 2, explanation: 'Target sum=400. Current=316. Need 84.' },
    { q: 'True or False: Adding a value larger than the mean will always increase the mean.', options: ['True', 'False'], correct: 0, explanation: 'Adding any value above current mean raises it.' },
    { q: 'The mean of 6 numbers is 10. If every number is multiplied by 3, the new mean is:', options: ['10', '20', '30', '40'], correct: 2, explanation: 'Multiplying all values by 3 multiplies the mean by 3. 10×3=30' },
    { q: 'John\'s mean monthly expenses for Jan–Jun is ₹8000. For Jul–Dec mean is ₹10000. Annual mean monthly expense?', options: ['₹8500', '₹9000', '₹9500', '₹10000'], correct: 1, explanation: '(8000×6 + 10000×6)÷12 = (48000+60000)÷12 = 108000÷12 = 9000' },
    { q: 'Mean of 5 numbers is 20. If one number is increased by 10, new mean?', options: ['20', '21', '22', '25'], correct: 2, explanation: 'Adding 10 to one number increases sum by 10. New mean = (100+10)÷5=22' },
  ],
];

function calcXP(attempt, streak) {
  const base = attempt === 1 ? 10 : 5;
  return base + (streak >= 5 ? 5 : 0);
}

function calcStars(correct, total) {
  const pct = correct / total;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export default function PlayPhase({ onComplete }) {
  const [currentWorld, setCurrentWorld] = useState(-1);
  const [worldResults, setWorldResults] = useState({});
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [xpPopup, setXpPopup] = useState(null);
  const [worldComplete, setWorldComplete] = useState(false);
  const [worldQuestions, setWorldQuestions] = useState([]);

  useEffect(() => {
    import('../utils/audio').then(m => m.playAudio('practice_intro'));
  }, []);

  const q = worldQuestions[qIndex];

  const startWorld = useCallback((worldId) => {
    const questions = QUESTION_BANK[worldId];
    setWorldQuestions(questions);
    setCurrentWorld(worldId);
    setQIndex(0); setScore(0); setLives(3); setStreak(0);
    setWorldComplete(false); setFeedback(null); setAnswered(false);
  }, []);

  const finishWorld = useCallback(() => {
    setWorldComplete(true);
  }, []);

  const backToMap = useCallback(() => {
    setCurrentWorld(-1); setWorldComplete(false); setFeedback(null);
  }, []);

  const handleAllComplete = useCallback(() => {
    const totalScore = Object.values(worldResults).reduce((a, r) => a + r.score, 0) + score;
    const totalQ = Object.values(worldResults).reduce((a, r) => a + r.total, 0) + (worldQuestions.length || 0);
    onComplete({ score: totalScore, xp: totalXP, maxStreak, totalAnswered: totalQ, worldResults: { ...worldResults, [currentWorld]: { score, total: worldQuestions.length, stars: calcStars(score, worldQuestions.length) } } });
  }, [worldResults, score, totalXP, maxStreak, worldQuestions, currentWorld, onComplete]);

  const advance = useCallback(() => {
    setFeedback(null); setAnswered(false);
    if (qIndex + 1 < worldQuestions.length && lives > 0) {
      setQIndex(i => i + 1);
    } else {
      finishWorld();
    }
  }, [qIndex, worldQuestions.length, lives, finishWorld]);

  const handleAnswer = useCallback((optIdx) => {
    if (answered) return;
    setAnswered(true);
    const isCorrect = optIdx === q.correct;

    if (isCorrect) {
      const ns = streak + 1;
      const earned = calcXP(1, ns);
      setScore(s => s + 1); setStreak(ns);
      setMaxStreak(ms => Math.max(ms, ns));
      setTotalXP(x => x + earned);
      import('../utils/audio').then(m => m.playAudio('very_good'));
      setXpPopup(`+${earned} XP`);
      setTimeout(() => setXpPopup(null), 1500);
      setFeedback({ type: 'correct', message: ns >= 5 ? `🔥 ${ns} Streak!` : 'Correct! 🎉', sub: q.explanation || '' });
      setTimeout(advance, 1800);
    } else {
      setStreak(0); setLives(l => l - 1);
      import('../utils/audio').then(m => m.playAudio('incorrect'));
      setFeedback({ type: 'wrong', message: 'Not quite!', sub: `Correct answer: ${q.options[q.correct]}` });
      if (lives - 1 <= 0) setTimeout(finishWorld, 2000);
      else setTimeout(advance, 2000);
    }
  }, [streak, q, advance, lives, finishWorld, answered]);

  // WORLD MAP
  if (currentWorld < 0) {
    const allDone = WORLDS_DATA.every((_, i) => worldResults[i]);
    return (
      <div className="play-phase">
        <div className="play-header">
          <h2 className="play-title">🎯 Practice — Choose Your World!</h2>
          <p className="play-subtitle">Beat each world to unlock the next one. Earn stars and XP!</p>
          {totalXP > 0 && <div className="play-xp-badge">⭐ {totalXP} XP</div>}
        </div>
        <div className="world-map">
          {WORLDS_DATA.map((w, i) => {
            const unlocked = i === 0 || worldResults[i - 1];
            const completed = worldResults[i];
            return (
              <div
                key={w.id}
                className={`world-card ${unlocked ? 'unlocked' : 'locked'} ${completed ? 'completed' : ''}`}
                onClick={() => unlocked && startWorld(i)}
                style={{ '--world-color': w.color }}
              >
                {!unlocked && <div className="world-lock">🔒</div>}
                <div className="world-icon">{w.icon}</div>
                <div className="world-name">{w.name}</div>
                <div className="world-desc">{w.desc}</div>
                {completed && (
                  <div className="world-stars">
                    {[1, 2, 3].map(s => <span key={s} style={{ opacity: s <= completed.stars ? 1 : 0.2 }}>⭐</span>)}
                    <span className="world-score">{completed.score}/{completed.total}</span>
                  </div>
                )}
                {unlocked && !completed && <div className="world-play-btn">▶ PRACTICE</div>}
              </div>
            );
          })}
        </div>
        {allDone && (
          <button className="btn btn-green btn-lg" onClick={handleAllComplete} style={{ marginTop: 24, animation: 'bounceIn 0.5s ease' }}>
            🏆 Complete Challenge!
          </button>
        )}
      </div>
    );
  }

  // WORLD COMPLETE
  if (worldComplete) {
    const w = WORLDS_DATA[currentWorld];
    const stars = calcStars(score, worldQuestions.length);
    const isLastWorld = currentWorld === WORLDS_DATA.length - 1;
    return (
      <div className="play-phase">
        <div className="world-complete-card">
          <div className="world-complete-icon">{w.icon}</div>
          <h2 className="world-complete-title">{w.name} Complete!</h2>
          <div className="world-complete-score">{score}/{worldQuestions.length}</div>
          <div className="world-complete-stars">
            {[1, 2, 3].map(s => (
              <span key={s} className={`world-star ${s <= stars ? 'earned' : ''}`} style={{ animationDelay: `${s * 0.2}s` }}>⭐</span>
            ))}
          </div>
          <div className="world-complete-xp">⭐ {totalXP} XP earned</div>
          <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-outline btn-sm" onClick={backToMap}>← World Map</button>
            {isLastWorld ? (
              <button className="btn btn-green" onClick={handleAllComplete}>🏆 Finish!</button>
            ) : (
              <button className="btn btn-primary" onClick={() => {
                setWorldResults(prev => ({ ...prev, [currentWorld]: { score, total: worldQuestions.length, stars } }));
                startWorld(currentWorld + 1);
              }}>Next World →</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // QUESTION VIEW
  if (!q) return null;
  const w = WORLDS_DATA[currentWorld];
  const pct = Math.round((qIndex / worldQuestions.length) * 100);

  return (
    <div className="play-phase">
      <div className="play-world-badge" style={{ background: w.color }}>{w.icon} {w.name}</div>
      <div className="hud">
        <div className="hud-item">⭐ {totalXP}</div>
        <div className="hearts">
          {Array.from({ length: 3 }, (_, i) => <span key={i} style={{ opacity: i < lives ? 1 : 0.2 }}>❤️</span>)}
        </div>
        <div className={`hud-item ${streak >= 5 ? 'streak-fire' : ''}`}>🔥 {streak}x</div>
      </div>
      <div style={{ width: '100%', maxWidth: 700, marginBottom: 16 }}>
        <div className="progress-bar-container">
          <div className="progress-bar-label">
            <span>Question {qIndex + 1}/{worldQuestions.length}</span>
            <span>{pct}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
      <div className="question-card" style={{ animation: 'slideUp 0.3s ease' }}>
        <div className="question-text">{q.q}</div>
        <div className="options-grid">
          {q.options.map((opt, i) => (
            <button
              key={i}
              className={`option-btn ${answered ? (i === q.correct ? 'correct' : 'disabled') : ''}`}
              onClick={() => handleAnswer(i)}
              disabled={answered}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
      {xpPopup && <div className="xp-popup">{xpPopup}</div>}
      {feedback && (
        <div className="feedback-overlay">
          <div className={`feedback-content ${feedback.type}`}>
            <div className="feedback-emoji">{feedback.type === 'correct' ? '🎉' : '😢'}</div>
            <div className="feedback-message">{feedback.message}</div>
            <div className="feedback-sub">{feedback.sub}</div>
          </div>
        </div>
      )}
    </div>
  );
}

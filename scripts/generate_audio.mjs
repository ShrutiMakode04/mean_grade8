/**
 * ElevenLabs Audio Generator — uses native https module (more reliable than fetch for binary)
 * Voice: Alice (Xb7hH8MSUJpSbSDYk0k2) · Model: eleven_multilingual_v2
 *
 * Run: node scripts/generate_audio.mjs
 */

import https from 'https';
import fs   from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const API_KEY  = 
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL    = 'eleven_multilingual_v2';
const OUT_DIR  = path.join(__dirname, '..', 'public', 'audio');
const DELAY_MS = 2000;
const MAX_RETRIES = 3;

fs.mkdirSync(OUT_DIR, { recursive: true });

// ── All scripts ───────────────────────────────────────────────────────────────
const SCRIPTS = {
  welcome_intro: `Welcome to the Grade 8 Statistics module on Mean! I am Alice, your learning guide.
Mean is one of the most powerful tools in mathematics. It helps us find the fair share, the balance point, and the best single number to represent an entire dataset.
In this module you will go through five exciting phases: a wonder question, an adventure story with John Mike and Sarah, hands-on simulations, an eighty-question practice challenge, and a final reflection.
Let us make Maths amazing! Click Begin Your Journey when you are ready!`,

  wonder: `Here is something to wonder about! John scored 80, 90, and 70 marks in three separate tests. Mike scored exactly 75 in all three tests. Sarah says they both performed equally on average. Is she right? You cannot just compare one score. You need a way to summarise all the numbers into a single fair value. That single value is called the Mean, or average! Can you guess what John's mean score might be before we dive in?`,

  story_0: `It was lunch break and John, Mike, and Sarah had 3 pizzas on Table 4. How do we share these 3 pizzas equally among ourselves? John asked. Each pizza had 8 slices, that is 24 slices total for 3 friends! Sarah picked up her pencil: 24 slices divided by 3 friends equals 8 slices each! But wait, what if each pizza had different sizes? They needed fractions. And that equal share? That is the Mean! Mean equals Total Sum divided by Number of Values. It gives everyone an equal share!`,

  story_1: `Mike had been tracking his basketball scores all season: 18, 22, 14, 26, and 20 points per game. His coach asked: What is your average score, Mike? Mike pulled out his notebook. He added them all: 18 plus 22 plus 14 plus 26 plus 20 equals 100. Then divided by 5 games: 100 divided by 5 equals 20. My mean score is 20! Mike grinned proudly. Add all values together, then divide by how many values there are!`,

  story_2: `Sarah had scores of 75, 88, 92, 67, and 83 in five subjects. She needed a mean of at least 80 to get the scholarship. She quickly calculated: 75 plus 88 plus 92 plus 67 plus 83 equals 405. Mean equals 405 divided by 5 equals 81. Yes! I made it! she cheered. Every single value affects the mean. Change just one number, and the mean changes too!`,

  story_3: `John, Mike and Sarah each recorded the temperature at their homes for a science project. John recorded 28 degrees Celsius, Mike got 32 degrees, and Sarah measured 24 degrees, all on the same day! Their teacher asked: what was the temperature that day? John worked it out: 28 plus 32 plus 24, divided by 3, equals 84 divided by 3, equals 28 degrees Celsius. The mean temperature gives the best single value to represent all three different readings!`,

  story_4: `The next week, John, Mike and Sarah started spotting mean everywhere! John saw it in sports: average points per game, batting average, mean lap time. Mike spotted it in weather forecasts: mean daily temperature, average rainfall. Sarah found it in school report cards: overall average percentage, class mean scores. Even shopping prices use mean! We have used averages our whole lives! they cheered together. The mean formula, sum of all values divided by count, is one of the most powerful tools in all of statistics!`,

  sim_q_0: `Station One: The Live Data Spinner! Spin the wheel to collect random numbers. After each spin, watch the mean update live in the bar chart. Try Free Spin mode first. Then try the Target Challenge: can you get your mean to equal exactly 5? Or try the Speed Round and predict the final mean before all 10 rapid spins are done!`,

  sim_q_1: `Station Two: The Number Line Balance! Drag the coloured circles along the number line. The golden triangle automatically moves to show where the mean is. The mean is literally the balance point of all your data! Try adding and removing weights. Watch how the mean shifts every single time!`,

  sim_q_2: `Station Three: The Water Level Equaliser! Each tank contains a different amount of water. Click inside any tank to change its level. Then press Equalise and watch the water redistribute itself to the exact mean level. This is what mean does in real life. It levels out all the differences fairly!`,

  sim_q_3: `Station Four: The Outlier Explorer! Click on the plot area to add new data points. Drag any point left or right and watch the golden mean line shift in real time. Now add an outlier, a very extreme value, and see how dramatically just one unusual number can pull the entire mean away from the others!`,

  sim_q_4: `Station Five: The Mean Detective! You have five real-world case files to investigate. Each mystery can only be solved by calculating the Mean! Work through the steps: add all values to find the sum, count how many values there are, then divide to find the mean. Reveal the verdict and find out if the claim was true or false. Are you ready to be a Mean Detective?`,

  very_good: `Very good! That is correct! Excellent work!`,

  incorrect: `Oops! That is not quite right. Keep going, you can do it!`,

  practice_intro: `Welcome to the Practice Zone! Eight worlds, eighty questions. Earn XP, build streaks, collect stars. Let us go!`,

  reflect_intro: `Great work! Now let us reflect on what you have learned about Mean. The mascot has five questions for you. Take your time and think carefully about each one!`,

  reflect_q_0: `Reflect Question 1. What is the formula for Mean?`,
  reflect_q_1: `Reflect Question 2. If the mean of 4 numbers is 10, what is their total sum?`,
  reflect_q_2: `Reflect Question 3. Sarah has scores of 70, 80, and 90. What is her mean score?`,
  reflect_q_3: `Reflect Question 4. True or False. Adding a value equal to the mean keeps the mean unchanged.`,
  reflect_q_4: `Reflect Question 5. The mean of 5, x, and 9 is 8. What is the missing value x?`,

  cert_complete: `Congratulations! You are now a certified Mean Master! You have completed the Grade 8 Statistics module on Mean. You can calculate averages, find missing values, compare means, and understand how outliers affect data. Brilliant work! Keep exploring the wonderful world of Mathematics!`,
};

// ── HTTPS-based API call ──────────────────────────────────────────────────────
function callElevenLabs(text) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      text: text.trim(),
      model_id: MODEL,
      voice_settings: { stability: 0.45, similarity_boost: 0.80, style: 0.3, use_speaker_boost: true },
    });

    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${VOICE_ID}`,
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
        'Content-Length': Buffer.byteLength(body),
      },
      timeout: 60000,
    };

    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) {
        let err = '';
        res.on('data', d => err += d);
        res.on('end', () => reject(new Error(`HTTP ${res.statusCode}: ${err.substring(0,200)}`)));
        return;
      }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Request timed out')); });
    req.write(body);
    req.end();
  });
}

// ── Generate one file with retries ───────────────────────────────────────────
async function generateOne(key, text) {
  const outPath = path.join(OUT_DIR, `${key}.mp3`);

  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1000) {
    console.log(`  ⏭  ${key}.mp3 — already exists (${(fs.statSync(outPath).size/1024).toFixed(0)} KB)`);
    return true;
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`  🎙  ${key}.mp3 — attempt ${attempt}/${MAX_RETRIES} …`);
      const buf = await callElevenLabs(text);
      fs.writeFileSync(outPath, buf);
      console.log(`  ✅ ${key}.mp3 saved (${(buf.length/1024).toFixed(1)} KB)`);
      return true;
    } catch (err) {
      console.error(`  ⚠️  ${key} attempt ${attempt} failed: ${err.message}`);
      if (attempt < MAX_RETRIES) {
        const wait = DELAY_MS * attempt;
        console.log(`      Retrying in ${wait}ms …`);
        await new Promise(r => setTimeout(r, wait));
      }
    }
  }
  console.error(`  ❌ ${key}.mp3 — all ${MAX_RETRIES} attempts failed, skipping`);
  return false;
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  const entries = Object.entries(SCRIPTS);
  console.log(`\n🎙  ElevenLabs Audio Generator — Mean Grade 8 Module`);
  console.log(`    Voice: Alice (${VOICE_ID})  |  Model: ${MODEL}`);
  console.log(`    Output: ${OUT_DIR}`);
  console.log(`    Total: ${entries.length} scripts\n`);

  let ok = 0, fail = 0;

  for (let i = 0; i < entries.length; i++) {
    const [key, text] = entries[i];
    const result = await generateOne(key, text);
    result ? ok++ : fail++;
    if (i < entries.length - 1) {
      await new Promise(r => setTimeout(r, DELAY_MS));
    }
  }

  console.log(`\n🏁 Done!  ✅ ${ok} OK   ❌ ${fail} failed`);
  if (fail > 0) console.log(`   Re-run to retry the failed ones (skips already-saved files).`);
  console.log(`   Audio files in: public/audio/\n`);
}

main().catch(err => { console.error(err); process.exit(1); });

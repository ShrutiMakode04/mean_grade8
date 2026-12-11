/**
 * Regenerate ONLY sim_q_0..4 with short one-line station instructions
 */
import https from 'https';
import fs   from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_KEY   = 
const VOICE_ID  = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL     = 'eleven_multilingual_v2';
const OUT_DIR   = path.join(__dirname, '..', 'public', 'audio');

const SHORT_SIM = {
  sim_q_0: "Spin the wheel, collect data, and watch the mean update live!",
  sim_q_1: "Drag the weights and watch the mean balance point move automatically!",
  sim_q_2: "Change the tank levels, then equalise them to reach the mean!",
  sim_q_3: "Add and drag points on the plot — watch the mean shift in real time!",
  sim_q_4: "Calculate the mean to crack each real-world mystery case file!",
};

function callElevenLabs(text) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      text,
      model_id: MODEL,
      voice_settings: { stability: 0.45, similarity_boost: 0.80, style: 0.3, use_speaker_boost: true },
    });
    const opts = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${VOICE_ID}`,
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
        'Content-Length': Buffer.byteLength(body),
      },
      timeout: 30000,
    };
    const req = https.request(opts, res => {
      if (res.statusCode !== 200) {
        let e=''; res.on('data',d=>e+=d); res.on('end',()=>reject(new Error(`HTTP ${res.statusCode}: ${e.slice(0,100)}`)));
        return;
      }
      const chunks=[];
      res.on('data',c=>chunks.push(c));
      res.on('end',()=>resolve(Buffer.concat(chunks)));
    });
    req.on('error',reject);
    req.on('timeout',()=>{req.destroy();reject(new Error('timeout'));});
    req.write(body); req.end();
  });
}

async function main() {
  for (const [key, text] of Object.entries(SHORT_SIM)) {
    console.log(`🎙  ${key}: "${text}"`);
    try {
      const buf = await callElevenLabs(text);
      fs.writeFileSync(path.join(OUT_DIR, `${key}.mp3`), buf);
      console.log(`✅ ${key}.mp3 (${(buf.length/1024).toFixed(1)} KB)\n`);
    } catch (e) {
      console.error(`❌ ${key}: ${e.message}\n`);
    }
    await new Promise(r=>setTimeout(r,1500));
  }
  console.log('Done!');
}
main();

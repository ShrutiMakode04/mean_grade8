/**
 * audio.js — ElevenLabs pre-generated audio utility
 * All MP3 files are pre-generated and served from /public/audio/
 * Falls back silently if a file is missing.
 *
 * Keys used across the module:
 *  welcome_intro, wonder, story_0..4, sim_q_0..4,
 *  very_good, incorrect, practice_intro,
 *  reflect_intro, reflect_q_0..4, cert_complete
 */

let isMuted       = false;
let currentAudio  = null;
let currentKey    = null;

const BASE = '/audio/';

/** Play a named audio track. No-op if muted. Silent fail if file missing. */
export function playAudio(key) {
  currentKey = key;           // always remember, even when muted (for resume on unmute)
  if (isMuted) return;

  // stop whatever is playing
  _stop();

  const audio = new Audio(`${BASE}${key}.mp3`);
  audio.volume = 1;
  currentAudio = audio;
  audio.play().catch(() => { /* file not ready — silent */ });
}

/** Stop current audio immediately. */
export function stopNarration() {
  _stop();
  currentKey = null;
}

/** Mute: pause. Unmute: restart last track from beginning. */
export function setMuted(muted) {
  isMuted = muted;
  if (muted) {
    if (currentAudio) currentAudio.pause();
  } else {
    // replay current page's audio from start
    if (currentKey) {
      _stop();
      const audio = new Audio(`${BASE}${currentKey}.mp3`);
      audio.volume = 1;
      currentAudio = audio;
      audio.play().catch(() => {});
    }
  }
}

export function isAudioMuted() {
  return isMuted;
}

function _stop() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

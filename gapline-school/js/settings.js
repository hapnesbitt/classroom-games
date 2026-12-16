// Settings, presets and the student link. No DOM here, so `node --test` can check them.
// The link keeps everything after '#', which browsers never send to the server: GitHub Pages sees only the page request.

export const DEFAULTS = Object.freeze({
  topic: null,          // a topic id from the pack, or 'own' for the teacher's sentences
  grade: 7,             // 6, 7 or 8
  rounds: 8,            // 5, 8 or 0 (= all that fit the grade)
  seed: 1,              // one seed = one order of sentences and tiles for the whole class
  textSize: 'm',        // 'm', 'l', 'xl'
  dyslexia: false,      // spacing layout, plain sans font, cream background
  contrast: false,      // high contrast
  readAloud: true,      // show the read-aloud button
  autoRead: false,      // read each new sentence when it appears
  decoys: 'normal',     // 'normal', 'few', 'none'
  firstLetter: false,   // first letter placed and locked, free
  wordChoice: false,    // pick from three words instead of spelling
  showKind: true,       // label the thinking type with a reading tip
  hideStars: false,     // no score shown
});

export const GRADES = [6, 7, 8];
export const ROUND_COUNTS = [5, 8, 0];
export const TEXT_SIZES = ['m', 'l', 'xl'];
export const DECOYS = ['normal', 'few', 'none'];

/** Settings a student may change on a shared link: they change how the page looks, not how hard the game is. */
export const STUDENT_FREE = ['textSize', 'dyslexia', 'contrast', 'readAloud', 'autoRead'];
/** Settings that change the game itself: rebuilding the current round is needed when one changes. */
export const TILE_SETTINGS = ['decoys', 'firstLetter', 'wordChoice'];

export const PRESETS = [
  {
    id: 'standard', name: 'Standard', note: 'Normal letters, thinking-type label on.',
    values: { textSize: 'm', dyslexia: false, contrast: false, autoRead: false, decoys: 'normal', firstLetter: false, wordChoice: false, showKind: true, hideStars: false },
  },
  {
    id: 'support', name: 'Extra support', note: 'Large text, sentences read aloud, a few letters, first letter shown.',
    values: { textSize: 'l', readAloud: true, autoRead: true, decoys: 'few', firstLetter: true, wordChoice: false, showKind: true },
  },
  {
    id: 'nospell', name: 'No spelling', note: 'Pick the word from three choices. Tests the thinking, not spelling.',
    values: { textSize: 'l', readAloud: true, autoRead: true, wordChoice: true, firstLetter: false, showKind: true },
  },
  {
    id: 'projector', name: 'Big screen', note: 'Extra-large text for a projector; stars hidden for whole-class play.',
    values: { textSize: 'xl', hideStars: true, autoRead: false },
  },
];

export function applyPreset(settings, presetId) {
  const p = PRESETS.find((x) => x.id === presetId);
  return p ? { ...settings, ...p.values } : { ...settings };
}

/** Which preset the settings match exactly, if any (for highlighting it). */
export function matchingPreset(settings) {
  const p = PRESETS.find((x) => Object.entries(x.values).every(([k, v]) => settings[k] === v));
  return p ? p.id : null;
}

export function newSeed() {
  return 1 + Math.floor(Math.random() * 999999);
}

/** Keeps only known keys with allowed values; anything else falls back to the default. */
export function sanitize(input) {
  const s = { ...DEFAULTS };
  if (!input || typeof input !== 'object') return s;
  if (typeof input.topic === 'string' && /^[a-z0-9-]{1,40}$/.test(input.topic)) s.topic = input.topic;
  if (GRADES.includes(Number(input.grade))) s.grade = Number(input.grade);
  if (ROUND_COUNTS.includes(Number(input.rounds))) s.rounds = Number(input.rounds);
  const seed = Number(input.seed);
  if (Number.isInteger(seed) && seed > 0 && seed < 2 ** 31) s.seed = seed;
  if (TEXT_SIZES.includes(input.textSize)) s.textSize = input.textSize;
  if (DECOYS.includes(input.decoys)) s.decoys = input.decoys;
  for (const k of ['dyslexia', 'contrast', 'readAloud', 'autoRead', 'firstLetter', 'wordChoice', 'showKind', 'hideStars']) {
    if (typeof input[k] === 'boolean') s[k] = input[k];
  }
  return s;
}

// Short flags for the link. A flag is written only when it differs from the default.
const FLAGS = {
  dyslexia: 'dys', contrast: 'hc', autoRead: 'auto', firstLetter: 'first', wordChoice: 'pick', hideStars: 'nostars',
};
const OFF_FLAGS = { readAloud: 'noread', showKind: 'nokind' };

/** Settings → the query part of a student link, e.g. "t=ecosystems&g=7&n=8&s=4182&sz=l&d=few&o=auto,first". */
export function encodeSettings(settings) {
  const s = sanitize(settings);
  const q = new URLSearchParams();
  if (s.topic) q.set('t', s.topic);
  q.set('g', String(s.grade));
  q.set('n', String(s.rounds));
  q.set('s', String(s.seed));
  if (s.textSize !== 'm') q.set('sz', s.textSize);
  if (s.decoys !== 'normal') q.set('d', s.decoys);
  const flags = [];
  for (const [k, f] of Object.entries(FLAGS)) if (s[k]) flags.push(f);
  for (const [k, f] of Object.entries(OFF_FLAGS)) if (!s[k]) flags.push(f);
  if (flags.length) q.set('o', flags.join(','));
  return q.toString();
}

export function decodeSettings(query) {
  const q = new URLSearchParams(query);
  const flags = new Set((q.get('o') || '').split(',').filter(Boolean));
  const raw = {
    topic: q.get('t'),
    grade: q.get('g'),
    rounds: q.get('n'),
    seed: q.get('s'),
    textSize: q.get('sz') || 'm',
    decoys: q.get('d') || 'normal',
  };
  for (const [k, f] of Object.entries(FLAGS)) raw[k] = flags.has(f);
  for (const [k, f] of Object.entries(OFF_FLAGS)) raw[k] = !flags.has(f);
  return sanitize(raw);
}

// The teacher's own sentences ride in the link as base64url text, compressed when the browser can.

function toBase64Url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text) {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(bytes, stream) {
  const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

export const MAX_LINK_TEXT = 8000;

/** Lines of text → "z.<base64url>" (deflate) or "p.<base64url>" (plain, for browsers without CompressionStream). */ // old-ipad-ok
export async function encodeOwnText(text) {
  const bytes = new TextEncoder().encode(String(text).slice(0, MAX_LINK_TEXT));
  if (typeof CompressionStream === 'function') { // old-ipad-ok
    return 'z.' + toBase64Url(await pipe(bytes, new CompressionStream('deflate-raw'))); // old-ipad-ok
  }
  return 'p.' + toBase64Url(bytes);
}

/** The reverse of encodeOwnText. Returns null for anything that does not decode. */
export async function decodeOwnText(code) {
  try {
    if (typeof code !== 'string' || code.length > MAX_LINK_TEXT * 2) return null;
    const [kind, body] = [code.slice(0, 2), code.slice(2)];
    let bytes = fromBase64Url(body);
    if (kind === 'z.') {
      if (typeof DecompressionStream !== 'function') return null; // old-ipad-ok
      bytes = await pipe(bytes, new DecompressionStream('deflate-raw')); // old-ipad-ok
    } else if (kind !== 'p.') {
      return null;
    }
    if (bytes.length > MAX_LINK_TEXT * 4) return null;
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

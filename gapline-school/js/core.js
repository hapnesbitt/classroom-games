// Gapline School: the game rules. No DOM here, so `node --test` can check them.
// Same rules as the iPhone Gapline (Gapline/GameCore.swift): rebuild the hidden word from letter tiles;
// a hint or a wrong guess costs a star; a solved round keeps at least one star; giving up scores zero.

export const MIN_LETTERS = 3;
export const MAX_LETTERS = 12;
export const MAX_STARS = 3;
export const KINDS = ['compare', 'contrast', 'cause', 'evidence'];

/** Which content levels each grade uses. Grade 6: levels 1–2, grade 7: all, grade 8: levels 2–3. */
export const GRADE_LEVELS = { 6: [1, 2], 7: [1, 2, 3], 8: [2, 3] };

/** Small seeded random number generator (mulberry32): one seed gives one order for the whole class. */
export function makeRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Mixes a seed with a number, so each round gets its own repeatable tiles. */
export function subSeed(seed, n) {
  return (Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) + Math.imul(n + 1, 0xc2b2ae35)) >>> 0;
}

export const isPlainWord = (w) => typeof w === 'string' && /^[A-Za-z]+$/.test(w);

/**
 * Splits a sentence with one [bracketed] word into its parts.
 * Returns {before, answer, after} or {error}.
 */
export function parseMarked(text) {
  const s = String(text != null ? text : '').trim();
  const open = s.split('[').length - 1;
  const close = s.split(']').length - 1;
  if (open === 0 && close === 0) return { error: 'no [bracketed] word' };
  if (open !== 1 || close !== 1) return { error: 'use one pair of [brackets]' };
  const m = s.match(/^(.*)\[\s*([^\]]*?)\s*\](.*)$/);
  if (!m) return { error: 'use one pair of [brackets]' };
  const answer = m[2];
  if (!isPlainWord(answer)) return { error: 'the [word] must be letters only, no spaces' };
  if (answer.length < MIN_LETTERS || answer.length > MAX_LETTERS) {
    return { error: `the [word] must be ${MIN_LETTERS} to ${MAX_LETTERS} letters` };
  }
  return { before: m[1], answer, after: m[3] };
}

/** Common words that make dull gaps (used only when a teacher's line has no brackets). */
export const STOP_WORDS = new Set([
  'about', 'after', 'again', 'against', 'among', 'because', 'before', 'being', 'between', 'could', 'every', 'first',
  'from', 'their', 'there', 'these', 'those', 'three', 'through', 'under', 'until', 'where', 'which', 'while', 'would',
  'still', 'since', 'other', 'should', 'people', 'said', 'over', 'into', 'with', 'what', 'when', 'will', 'your', 'they',
  'them', 'then', 'than', 'that', 'this', 'were', 'have', 'does', 'also', 'each', 'many', 'some', 'more', 'most', 'very',
  'just', 'only', 'such', 'both', 'like', 'make', 'made', 'used', 'using', 'called', 'something', 'another', 'around',
  'however', 'therefore', 'although', 'during', 'without', 'within',
]);

/**
 * For a line without brackets: hides the longest plain word that is not a common word. Capitalized words (names,
 * like "Mississippi") rank lower, as in the iPhone game: a name is trivia, not reasoning.
 * Returns the line with that word in brackets, or null if no word qualifies.
 */
export function autoMark(text) {
  const s = String(text != null ? text : '').trim();
  let best = null;
  const words = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
  let m;
  while ((m = words.exec(s))) {
    const w = m[0];
    if (!isPlainWord(w) || w.length < 4 || w.length > MAX_LETTERS || STOP_WORDS.has(w.toLowerCase())) continue;
    const score = w.length - (/^[A-Z]/.test(w) ? 8 : 0);
    if (!best || score > best.score) best = { w, i: m.index, score };
  }
  if (!best) return null;
  return s.slice(0, best.i) + '[' + best.w + ']' + s.slice(best.i + best.w.length);
}

export const MAX_OWN_LINES = 30;
export const MAX_LINE_LENGTH = 220;

/**
 * Reads a teacher's pasted sentences, one per line. Lines may mark the word with [brackets]; lines without
 * brackets get the longest uncommon word hidden. Returns {items, errors}; errors carry 1-based line numbers.
 */
export function parseTeacherText(text) {
  const items = [];
  const errors = [];
  const seen = new Set();
  const lines = String(text != null ? text : '').split(/\r?\n/);
  lines.forEach((raw, i) => {
    const line = raw.replace(/\s+/g, ' ').trim();
    if (!line) return;
    const n = i + 1;
    if (items.length >= MAX_OWN_LINES) {
      errors.push({ line: n, message: `only the first ${MAX_OWN_LINES} sentences are used` });
      return;
    }
    if (line.length > MAX_LINE_LENGTH) {
      errors.push({ line: n, message: `longer than ${MAX_LINE_LENGTH} characters` });
      return;
    }
    const hasBrackets = line.includes('[') || line.includes(']');
    const marked = hasBrackets ? line : autoMark(line);
    if (!marked) {
      errors.push({ line: n, message: 'no word of 4 or more letters to hide' });
      return;
    }
    const p = parseMarked(marked);
    if (p.error) {
      errors.push({ line: n, message: p.error });
      return;
    }
    const key = p.answer.toLowerCase();
    if (seen.has(key)) {
      errors.push({ line: n, message: `"${p.answer}" is already hidden in another sentence` });
      return;
    }
    seen.add(key);
    items.push({ s: marked, kind: null, level: 2, clue: null, why: null, auto: !hasBrackets });
  });
  return { items, errors };
}

/** Content items a grade uses. Teacher items (no level filter wanted) pass `null` as grade. */
export function itemsForGrade(items, grade) {
  const levels = GRADE_LEVELS[grade];
  if (!levels) return items.slice();
  return items.filter((it) => levels.includes(it.level));
}

/**
 * Picks and orders the rounds. Same items, grade, count and seed give the same rounds on every laptop.
 * Each puzzle keeps its content fields plus before/answer/after and the pool of other answers (for word choices).
 */
export function buildPuzzles(items, { grade = null, count = 8, seed = 1 } = {}) {
  const usable = (grade ? itemsForGrade(items, grade) : items.slice())
    .map((it) => ({ it, p: parseMarked(it.s) }))
    .filter((x) => !x.p.error);
  const allAnswers = [...new Set(usable.map((x) => x.p.answer.toLowerCase()))];
  const ordered = shuffle(usable, makeRandom(seed));
  const n = Math.max(1, Math.min(count || ordered.length, ordered.length));
  return ordered.slice(0, n).map(({ it, p }, index) => ({
    index,
    before: p.before,
    answer: p.answer,
    after: p.after,
    kind: it.kind != null ? it.kind : null,
    level: it.level != null ? it.level : null,
    clue: it.clue != null ? it.clue : null,
    why: it.why != null ? it.why : null,
    others: allAnswers.filter((a) => a !== p.answer.toLowerCase()),
  }));
}

const DECOY_POOL = 'EEETTAAOOIINNSSRRHHLLDCUMPGBYWFKV';

/**
 * Letter tiles for an answer. decoys: 'normal' (at least 12 tiles, 3 or more decoys), 'few' (2 decoys, none of them a
 * letter in the answer, so no tile looks like a right letter twice), 'none' (only the answer's letters).
 */
export function makeTiles(answer, decoys, rand) {
  const letters = answer.toUpperCase().split('');
  const tiles = letters.slice();
  if (decoys === 'few') {
    const pool = [...new Set(DECOY_POOL.split(''))].filter((c) => !letters.includes(c));
    for (const c of shuffle(pool, rand).slice(0, 2)) tiles.push(c);
  } else if (decoys !== 'none') {
    const total = Math.max(12, letters.length + 3);
    while (tiles.length < total) tiles.push(DECOY_POOL[Math.floor(rand() * DECOY_POOL.length)]);
  }
  let out = shuffle(tiles, rand);
  // Never deal the answer already in order: that is no puzzle.
  if (decoys === 'none' && out.join('') === letters.join('') && new Set(letters).size > 1) {
    out = out.slice(1).concat(out[0]);
  }
  return out;
}

/** Three words to pick from: the answer and two other answers from the same set, in a fixed random order. */
export function makeChoices(answer, others, rand, size = 3) {
  const lower = answer.toLowerCase();
  const pool = shuffle([...new Set(others.map((w) => w.toLowerCase()))].filter((w) => w !== lower), rand);
  if (pool.length < size - 1) return null;
  return shuffle([lower, ...pool.slice(0, size - 1)], rand);
}

/**
 * Play state for one round. Options: decoys ('normal'|'few'|'none'), firstLetter (bool), wordChoice (bool), seed.
 * The first-letter support is free and locked; hints and misses cost stars.
 */
export class Round {
  constructor(puzzle, { decoys = 'normal', firstLetter = false, wordChoice = false, seed = 1 } = {}) {
    this.puzzle = puzzle;
    const rand = makeRandom(subSeed(seed, puzzle.index != null ? puzzle.index : 0));
    this.tiles = makeTiles(puzzle.answer, decoys, rand);
    this.choices = wordChoice ? makeChoices(puzzle.answer, puzzle.others != null ? puzzle.others : [], rand) : null;
    this.placed = [];
    this.locked = 0;
    this.hintsUsed = 0;
    this.misses = 0;
    this.clueShown = false;
    this.eliminated = [];
    this.outcome = 'playing';
    if (firstLetter && !this.choices) {
      const first = this.target[0];
      const i = this.tiles.findIndex((c) => c === first);
      if (i >= 0) {
        this.placed.push(i);
        this.locked = 1;
      }
    }
  }

  get target() { return this.puzzle.answer.toUpperCase().split(''); }
  get guess() { return this.placed.map((i) => this.tiles[i]); }
  get isFull() { return this.placed.length === this.puzzle.answer.length; }
  get playing() { return this.outcome === 'playing'; }
  isUsed(tile) { return this.placed.includes(tile); }

  /** 3 minus one per hint or miss; at least 1 when solved; 0 after giving up. */
  get stars() {
    if (this.outcome === 'gaveUp') return 0;
    return Math.max(1, MAX_STARS - this.hintsUsed - this.misses);
  }

  place(tile) {
    if (!this.playing || this.isFull || this.isUsed(tile) || tile < 0 || tile >= this.tiles.length) return false;
    this.placed.push(tile);
    return true;
  }

  /** Places the first unused tile showing this letter (for typing on a keyboard). */
  placeLetter(ch) {
    const c = String(ch).toUpperCase();
    const i = this.tiles.findIndex((t, k) => t === c && !this.isUsed(k));
    return i >= 0 ? this.place(i) : false;
  }

  removeLast() {
    if (!this.playing || this.placed.length <= this.locked) return false;
    this.placed.pop();
    return true;
  }

  /** Taking out a letter also takes out every letter after it. */
  removeFrom(slot) {
    if (!this.playing || slot < this.locked || slot >= this.placed.length) return false;
    this.placed.splice(slot);
    return true;
  }

  clear() {
    if (this.playing) this.placed.splice(this.locked);
  }

  /** Checks a full guess: 'right', 'wrong' (counts a miss, clears the free slots) or null when it cannot check. */
  submit() {
    if (!this.playing || !this.isFull) return null;
    if (this.guess.join('') === this.target.join('')) {
      this.outcome = 'solved';
      return 'right';
    }
    this.misses += 1;
    this.placed.splice(this.locked);
    return 'wrong';
  }

  /** Word-choice mode: picking a word. A wrong pick counts a miss and is crossed out. */
  choose(word) {
    if (!this.playing || !this.choices) return null;
    const w = String(word).toLowerCase();
    if (!this.choices.includes(w) || this.eliminated.includes(w)) return null;
    if (w === this.puzzle.answer.toLowerCase()) {
      this.outcome = 'solved';
      return 'right';
    }
    this.misses += 1;
    this.eliminated.push(w);
    return 'wrong';
  }

  /** Hint: shows the clue. Costs one star, once. Nothing happens if the sentence has no clue. */
  showClue() {
    if (!this.playing || this.clueShown || !this.puzzle.clue) return false;
    this.clueShown = true;
    this.hintsUsed += 1;
    return true;
  }

  /** Hint: keeps the right start of the guess, then places the next right letter. Costs one star. */
  revealNextLetter() {
    if (!this.playing || this.choices) return false;
    const target = this.target;
    let keep = 0;
    while (keep < this.placed.length && this.guess[keep] === target[keep]) keep++;
    keep = Math.max(keep, this.locked);
    if (keep >= target.length) return false;
    this.placed.splice(keep);
    const i = this.tiles.findIndex((t, k) => t === target[keep] && !this.isUsed(k));
    if (i < 0) return false;
    this.placed.push(i);
    this.hintsUsed += 1;
    return true;
  }

  giveUp() {
    if (this.playing) this.outcome = 'gaveUp';
  }

  /** Re-deals the tiles after a support changes, keeping hints and misses (no penalty for the change). */
  rebuild(options) {
    const next = new Round(this.puzzle, options);
    next.hintsUsed = this.hintsUsed;
    next.misses = this.misses;
    next.clueShown = this.clueShown;
    next.outcome = this.outcome;
    return next;
  }
}

/** The sentence as read aloud: the gap is said as "blank" until the round is over. */
export function spokenSentence(puzzle, solved) {
  const middle = solved ? puzzle.answer : ' blank ';
  return (puzzle.before + middle + puzzle.after).replace(/\s+/g, ' ').trim();
}

export function fullSentence(puzzle) {
  return (puzzle.before + puzzle.answer + puzzle.after).replace(/\s+/g, ' ').trim();
}

/** Flesch–Kincaid grade of plain text (the measure Arc's Classwork uses), with a simple syllable count. */
export function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function fleschKincaid(sentences) {
  const words = sentences.flatMap((s) => s.match(/[A-Za-z][A-Za-z'’-]*/g) || []);
  if (!words.length) return 0;
  const syl = words.reduce((a, w) => a + syllables(w), 0);
  return 0.39 * (words.length / sentences.length) + 11.8 * (syl / words.length) - 15.59;
}

// Gapline School: the screens. Rules live in core.js, settings and links in settings.js.
// Nothing here sends data anywhere: the only request is for content/pack.json on this same site.

import { buildPuzzles, itemsForGrade, parseTeacherText, Round, spokenSentence, fullSentence, MAX_STARS } from './core.js';
import {
  DEFAULTS, PRESETS, STUDENT_FREE, TILE_SETTINGS, sanitize, encodeSettings, decodeSettings, applyPreset, matchingPreset,
  newSeed, encodeOwnText, decodeOwnText,
} from './settings.js';
import { speak, stopSpeaking, speechAvailable, voiceStatus, onVoicesReady } from './speech.js';

const KEY_TEACHER = 'gapline-school.settings';
const KEY_OWN = 'gapline-school.own-sentences';
const KEY_STUDENT = 'gapline-school.my-display';
const KEY_TAB_TEACHER = 'gapline-school.teacher-tab';
const LONG_LINK = 2000;

const KIND_INFO = {
  compare: { label: 'Compare', tip: 'How are two things alike? Look for words like both, like, alike and also.' },
  contrast: { label: 'Contrast', tip: 'How are two things different? Look for words like unlike, but, while and however.' },
  cause: { label: 'Cause and effect', tip: 'What made it happen, or what happened because of it? Look for because, so, when and as a result.' },
  evidence: { label: 'Evidence', tip: 'What does the proof show? Look for shows, suggests, is evidence that and which means.' },
};

const S = {
  pack: null,
  topics: new Map(),
  settings: { ...DEFAULTS },
  student: false,
  ownText: '',
  ownItems: [],
  ownErrors: [],
  view: 'setup',
  topicTitle: '',
  puzzles: [],
  rounds: [],
  current: 0,
  feedback: null,
  confirmGiveUp: false,
  linkText: '',
  linkStatus: '',
  error: null,
  guideOpen: true,
};

const app = document.getElementById('app');

// ---------- small helpers ----------

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'focus') el.dataset.focus = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

const store = {
  get(key, area = localStorage) {
    try { return JSON.parse(area.getItem(key)); } catch { return null; }
  },
  set(key, value, area = localStorage) {
    try { area.setItem(key, JSON.stringify(value)); } catch { /* private mode or full: the game still works */ }
  },
};
const session = (() => { try { return sessionStorage; } catch { return null; } })();

const stars = (n) => '★'.repeat(n) + '☆'.repeat(Math.max(0, MAX_STARS - n));

function applyDisplay() {
  const root = document.documentElement;
  root.classList.remove('size-m', 'size-l', 'size-xl');
  root.classList.add(`size-${S.settings.textSize}`);
  root.classList.toggle('dyslexia', S.settings.dyslexia);
  root.classList.toggle('contrast', S.settings.contrast);
}

function topicTitle(id) {
  if (id === 'own') return 'Your own sentences';
  const topic = S.topics.get(id);
  return topic && topic.title != null ? topic.title : 'Unknown topic';
}

function roundOptions() {
  const { decoys, firstLetter, wordChoice, seed } = S.settings;
  return { decoys, firstLetter, wordChoice, seed };
}

/** Re-renders the current view and puts keyboard focus back where it was. */
function render() {
  const active = document.activeElement;
  const focusKey = active && active.dataset ? active.dataset.focus : undefined;
  app.replaceChildren();
  if (S.error) app.append(viewError());
  else if (S.view === 'play') app.append(viewPlay());
  else if (S.view === 'results') app.append(viewResults());
  else app.append(viewSetup());
  if (focusKey) {
    const same = app.querySelector(`[data-focus="${CSS.escape(focusKey)}"]:not(:disabled)`);
    const fallback = focusKey.startsWith('tile-') ? app.querySelector('.tile:not(:disabled)')
      : focusKey.startsWith('choice-') ? app.querySelector('.choice:not(:disabled)') : null;
    const target = same || fallback || app.querySelector('[data-focus="default"]');
    if (target) target.focus({ preventScroll: true });
  }
}

// ---------- settings changes ----------

function saveSettings(changedKeys) {
  if (S.student) {
    const mine = store.get(KEY_STUDENT) || {};
    for (const k of changedKeys) if (STUDENT_FREE.includes(k)) mine[k] = S.settings[k];
    store.set(KEY_STUDENT, mine);
  } else {
    store.set(KEY_TEACHER, S.settings);
  }
}

function change(values) {
  const keys = Object.keys(values).filter((k) => !S.student || STUDENT_FREE.includes(k));
  if (!keys.length) return;
  const before = S.settings;
  S.settings = sanitize({ ...S.settings, ...Object.fromEntries(keys.map((k) => [k, values[k]])) });
  saveSettings(keys);
  applyDisplay();
  if (S.view === 'play') {
    const round = S.rounds[S.current];
    if (round && round.playing && TILE_SETTINGS.some((k) => before[k] !== S.settings[k])) {
      S.rounds[S.current] = round.rebuild(roundOptions());
      S.feedback = null;
    }
    if (!S.student) updatePlayHash();
  }
  render();
  refreshSupportsDialog();
}

// ---------- links ----------

async function linkQuery(settings) {
  let q = encodeSettings(settings);
  if (settings.topic === 'own') q += '&c=' + (await encodeOwnText(S.ownItems.map((i) => i.s).join('\n')));
  return q;
}

async function studentLink() {
  const base = location.href.split('#')[0];
  return `${base}#play?${await linkQuery(S.settings)}`;
}

async function updatePlayHash() {
  const q = await linkQuery(S.settings);
  history.replaceState(null, '', `#play?${q}`);
}

async function copyLink() {
  S.linkText = await studentLink();
  S.linkStatus = '';
  try {
    await navigator.clipboard.writeText(S.linkText); // old-ipad-ok: inside try, falls back below
    S.linkStatus = 'Copied. Paste it into your class page, an email or the board.';
  } catch {
    S.linkStatus = 'Select the link below and copy it.';
  }
  if (S.linkText.length > LONG_LINK) {
    S.linkStatus += ' This link is long; some class pages shorten or cut long links, so test it once.';
  }
  render();
  const shareInput = app.querySelector('.share input');
  if (shareInput) shareInput.select();
}

// ---------- routing ----------

async function route() {
  stopSpeaking();
  S.error = null;
  const hash = location.hash.slice(1);
  if (!hash.startsWith('play?')) {
    S.student = false;
    S.settings = sanitize({ ...DEFAULTS, ...(store.get(KEY_TEACHER) || {}) });
    if (S.settings.seed === DEFAULTS.seed) S.settings.seed = newSeed();
    const parsed = parseTeacherText(S.ownText);
    S.ownItems = parsed.items;
    S.ownErrors = parsed.errors;
    S.view = 'setup';
    applyDisplay();
    render();
    return;
  }
  const query = hash.slice(5);
  const fromLink = decodeSettings(query);
  S.student = !session || session.getItem(KEY_TAB_TEACHER) !== '1';
  if (S.student) {
    const mine = store.get(KEY_STUDENT) || {};
    for (const k of STUDENT_FREE) if (k in mine) fromLink[k] = mine[k];
  }
  S.settings = sanitize(fromLink);
  applyDisplay();

  let items;
  if (S.settings.topic === 'own') {
    const text = await decodeOwnText(new URLSearchParams(query).get('c') || '');
    const parsed = text == null ? { items: [] } : parseTeacherText(text);
    items = parsed.items;
    S.ownItems = items;
  } else {
    const topic = S.topics.get(S.settings.topic);
    items = topic ? topic.items : undefined;
  }
  if (!items || !items.length) {
    S.error = 'This link does not hold a topic this game knows. Ask your teacher for a new link.';
    render();
    return;
  }
  const grade = S.settings.topic === 'own' ? null : S.settings.grade;
  S.puzzles = buildPuzzles(items, { grade, count: S.settings.rounds, seed: S.settings.seed });
  S.rounds = [];
  S.current = 0;
  S.topicTitle = topicTitle(S.settings.topic);
  enterRound(0);
}

function enterRound(i) {
  S.current = i;
  S.feedback = null;
  S.confirmGiveUp = false;
  if (i >= S.puzzles.length) {
    S.view = 'results';
    stopSpeaking();
    render();
    const h1 = app.querySelector('h1');
    if (h1) h1.focus();
    return;
  }
  S.rounds[i] = S.rounds[i] || new Round(S.puzzles[i], roundOptions());
  S.view = 'play';
  render();
  const first = app.querySelector('.tile:not(:disabled), .choice:not(:disabled)');
  if (first) first.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (S.settings.readAloud && S.settings.autoRead) speak(spokenSentence(S.puzzles[i], false));
}

async function playHere() {
  if (session) session.setItem(KEY_TAB_TEACHER, '1');
  location.hash = `#play?${await linkQuery(S.settings)}`;
}

// ---------- setup view ----------

function viewSetup() {
  const s = S.settings;
  const own = s.topic === 'own';
  const topic = S.topics.get(s.topic);
  const ready = own ? S.ownItems.length > 0 : !!topic;
  const fit = topic ? itemsForGrade(topic.items, s.grade).length : S.ownItems.length;

  return h('div', { class: 'setup' },
    h('header', { class: 'brand' },
      h('img', { src: 'icon.svg', alt: '' }),
      h('div', null,
        h('h1', { tabindex: '-1' }, 'Gapline School'),
        h('p', null, 'Rebuild the missing word. The sentence holds the reasons.'))),

    h('details', { class: 'card guide', open: S.guideOpen, ontoggle: (e) => { S.guideOpen = e.target.open; } },
      h('summary', null, 'New here, or covering a class? Start in three steps'),
      h('ol', null,
        h('li', null, h('strong', null, 'Pick a topic'), ' that fits what the class is studying.'),
        h('li', null, h('strong', null, 'Pick the grade and supports.'), ' Not sure about the class? Choose ', h('em', null, 'Extra support'), ': it helps everyone and singles out no one.'),
        h('li', null, h('strong', null, 'Play here'), ' to show it on the projector and solve together, or ', h('strong', null, 'Copy student link'), ' and post it where students find class links. Everyone gets the same sentences in the same order.')),
      h('p', { class: 'muted small' }, 'After each sentence, ask: "Which words in the sentence pointed to the answer?" That question is the lesson.')),

    h('section', { class: 'card', 'aria-labelledby': 'step1' },
      h('h2', { class: 'step-title', id: 'step1' }, h('span', { class: 'step-num' }, '1'), 'Topic'),
      h('div', { class: 'topics', role: 'radiogroup', 'aria-labelledby': 'step1' },
        [...S.topics.values()].map((t) => topicButton(t.id, t.subject, t.title, t.blurb)),
        topicButton('own', 'Your text', 'Your own sentences', 'Paste sentences from your lesson. Put the word to hide in [brackets].')),
      own ? ownEditor() : null),

    h('section', { class: 'card', 'aria-labelledby': 'step2' },
      h('h2', { class: 'step-title', id: 'step2' }, h('span', { class: 'step-num' }, '2'), 'Grade and length'),
      h('div', { class: 'row' },
        own ? null : seg('Grade', 'grade', [[6, 'Grade 6'], [7, 'Grade 7'], [8, 'Grade 8']]),
        seg('Sentences', 'rounds', [[5, '5'], [8, '8'], [0, 'All']])),
      h('p', { class: 'muted small', id: 'fit-note' }, own
        ? `${S.ownItems.length} of your sentences are ready.`
        : topic ? `${fit} sentences in this topic fit grade ${s.grade}.` : 'Pick a topic first.')),

    h('section', { class: 'card', 'aria-labelledby': 'step3' },
      h('h2', { class: 'step-title', id: 'step3' }, h('span', { class: 'step-num' }, '3'), 'Supports'),
      h('p', { class: 'muted small' }, 'Start from a set, then change anything. You can change supports during play too, with the Supports button.'),
      h('div', { class: 'presets' },
        PRESETS.map((p) => h('button', {
          class: 'preset', type: 'button', 'aria-pressed': matchingPreset(s) === p.id ? 'true' : 'false', focus: `preset-${p.id}`,
          onclick: () => change(applyPreset(S.settings, p.id)),
        }, h('strong', null, p.name), h('span', null, p.note)))),
      supportsControls({ locked: false })),

    h('section', { class: 'card share', 'aria-labelledby': 'step4' },
      h('h2', { class: 'visually-hidden', id: 'step4' }, 'Start'),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', type: 'button', disabled: !ready, focus: 'play-here', onclick: playHere }, 'Play here'),
        h('button', { class: 'btn', type: 'button', disabled: !ready, focus: 'copy-link', onclick: copyLink }, 'Copy student link')),
      ready ? null : h('p', { class: 'muted small' }, own ? 'Add at least one sentence to start.' : 'Pick a topic to start.'),
      h('p', { class: 'status', role: 'status' }, S.linkStatus),
      S.linkText ? h('label', null, h('span', { class: 'visually-hidden' }, 'Student link'),
        h('input', { type: 'text', readonly: true, value: S.linkText, onfocus: (e) => e.target.select() })) : null,
      h('p', { class: 'muted small' }, 'The link holds the topic, the order of sentences and the supports. Students can make text bigger or turn on read-aloud for themselves; the supports that change difficulty stay as you set them.')),

    h('footer', { class: 'site' },
      h('p', null, 'No accounts, no ads, no tracking. Nothing a student types or does leaves this browser.'),
      h('p', null, 'Gapline School · original sentences for middle school · free to use')));
}

function topicButton(id, subject, title, blurb) {
  const on = S.settings.topic === id;
  return h('button', {
    class: 'topic', type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', focus: `topic-${id}`,
    onclick: () => { S.linkText = ''; S.linkStatus = ''; change({ topic: id, seed: newSeed() }); },
  }, h('span', { class: 'subject' }, subject), h('span', { class: 'title' }, title), h('span', { class: 'blurb' }, blurb));
}

function ownEditor() {
  const status = h('div', { 'aria-live': 'polite' });
  const showStatus = () => {
    status.replaceChildren(
      S.ownItems.length ? h('p', { class: 'ok-note' }, `${S.ownItems.length} sentence${S.ownItems.length === 1 ? '' : 's'} ready.`) : null,
      S.ownItems.some((i) => i.auto) ? h('p', { class: 'muted small' }, 'Lines without [brackets] hide their longest uncommon word.') : null,
      S.ownErrors.length ? h('ul', { class: 'errors' }, S.ownErrors.map((e) => h('li', null, `Line ${e.line}: ${e.message}`))) : null,
    );
  };
  showStatus();
  const area = h('textarea', {
    id: 'own-text', spellcheck: 'true', focus: 'own-text',
    placeholder: 'Unlike frogs, lizards have dry [scales] on their skin.\nSeeds sprouted only in the pots that got water, which is evidence that seeds need [moisture] to grow.',
    oninput: (e) => {
      S.ownText = e.target.value;
      store.set(KEY_OWN, S.ownText);
      const parsed = parseTeacherText(S.ownText);
      S.ownItems = parsed.items;
      S.ownErrors = parsed.errors;
      S.linkText = '';
      showStatus();
      for (const b of app.querySelectorAll('[data-focus="play-here"], [data-focus="copy-link"]')) b.disabled = !S.ownItems.length;
      const note = app.querySelector('#fit-note');
      if (note) note.textContent = `${S.ownItems.length} of your sentences are ready.`;
    },
  });
  area.value = S.ownText;
  return h('div', { class: 'own' },
    h('h3', null, h('label', { for: 'own-text' }, 'Your sentences, one per line')),
    h('p', { class: 'muted small' }, 'Put the word to hide in [square brackets]: letters only, 3 to 12 of them. Up to 30 sentences. They stay in this browser and inside the student link; they are never sent to a server.'),
    area, status);
}

function seg(legend, key, options, { disabled = false } = {}) {
  const name = `seg-${key}`;
  return h('fieldset', { class: 'seg' },
    h('legend', null, legend),
    options.map(([value, label]) => {
      const id = `${name}-${value}`;
      return [
        h('input', {
          type: 'radio', name, id, value: String(value), checked: S.settings[key] === value, disabled, focus: id,
          onchange: () => change({ [key]: value }),
        }),
        h('label', { for: id }, label),
      ];
    }));
}

function toggle(key, label, hint, { locked = false, disabled = false } = {}) {
  return h('label', { class: `switch${locked ? ' locked' : ''}` },
    h('input', {
      type: 'checkbox', checked: !!S.settings[key], disabled: locked || disabled, focus: `sw-${key}`,
      onchange: (e) => change({ [key]: e.target.checked }),
    }),
    h('span', null, h('span', { class: 'label' }, label), h('span', { class: 'hint' }, hint)));
}

function voiceNote() {
  if (!S.settings.readAloud) return null;
  const v = voiceStatus();
  if (v === 'local') return null;
  const text = v === 'none'
    ? 'Read aloud: this browser has no English voice, so the button will stay silent.'
    : "Read aloud: this browser's English voice is an online service, so read-aloud sentences go to the browser maker's voice server. Turn read-aloud off if that is not allowed at your school.";
  return h('p', { class: 'lock-note' }, text);
}

function supportsControls({ locked }) {
  const lock = { locked };
  const pick = S.settings.wordChoice;
  return h('div', { class: 'supports' },
    h('div', { class: 'row' },
      seg('Text size', 'textSize', [['m', 'Normal'], ['l', 'Large'], ['xl', 'Extra large']]),
      seg('Letters to choose from', 'decoys', [['normal', 'Normal'], ['few', 'A few'], ['none', 'Only the word']], { disabled: locked || pick })),
    h('div', { class: 'switches' },
      toggle('dyslexia', 'Dyslexia layout', 'Plain font, wider spacing, cream background.'),
      toggle('contrast', 'High contrast', 'Black on white with thick borders.'),
      toggle('readAloud', 'Read-aloud button', 'Reads the sentence; the gap is read as "blank".', { disabled: !speechAvailable() }),
      toggle('autoRead', 'Read each new sentence', 'Reads every sentence as it appears.', { disabled: !speechAvailable() || !S.settings.readAloud }),
      toggle('firstLetter', 'First letter shown', 'The first letter is placed for free.', { locked, disabled: pick }),
      toggle('wordChoice', 'Pick the word', 'Three word choices instead of spelling. Tests the thinking, not spelling.', lock),
      toggle('showKind', 'Thinking type', 'Labels each sentence (compare, contrast, cause and effect, evidence) with a reading tip.', lock),
      toggle('hideStars', 'Hide stars', 'No score at all. Good for whole-class play.', lock)),
    locked ? h('p', { class: 'lock-note' }, 'Your teacher set the letters, first letter, word choices, thinking type and stars. You can change the size, layout, contrast and reading.') : null,
    voiceNote());
}

// ---------- supports dialog (during play) ----------

let dialog = null;

function refreshSupportsDialog() {
  if (!dialog || !dialog.open) return;
  dialog.querySelector('.body').replaceChildren(supportsControls({ locked: S.student }));
}

function openSupports() {
  if (!dialog) {
    dialog = h('dialog', { 'aria-labelledby': 'supports-title' },
      h('div', { class: 'head' },
        h('h2', { id: 'supports-title' }, 'Supports'),
        h('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, 'Done')),
      h('div', { class: 'body' }));
    dialog.addEventListener('close', () => { const b = app.querySelector('[data-focus="supports"]'); if (b) b.focus(); });
    document.body.append(dialog);
  }
  dialog.querySelector('.body').replaceChildren(supportsControls({ locked: S.student }));
  dialog.showModal();
}

// ---------- play view ----------

function scoreSoFar() {
  return S.rounds.slice(0, S.current + 1).reduce((sum, r, i) => sum + (r && (!r.playing || i < S.current) ? r.stars : 0), 0);
}

function viewPlay() {
  const round = S.rounds[S.current];
  const p = round.puzzle;
  const n = S.puzzles.length;
  const kind = S.settings.showKind ? KIND_INFO[p.kind] : null;

  return h('div', { class: 'play' },
    h('div', { class: 'topbar' },
      S.student ? null : h('button', { class: 'btn quiet', type: 'button', onclick: () => { location.hash = '#setup'; } }, '← Setup'),
      h('div', { class: 'where' }, h('strong', null, S.topicTitle), h('span', null, `Sentence ${S.current + 1} of ${n}`)),
      S.settings.hideStars ? null : h('span', { class: 'score', 'aria-label': `${scoreSoFar()} stars so far` }, h('span', { class: 'star' }, '★ '), scoreSoFar()),
      h('button', { class: 'btn', type: 'button', focus: 'supports', onclick: openSupports }, 'Supports')),
    h('div', { class: 'progress', 'aria-hidden': 'true' },
      S.puzzles.map((_, i) => h('span', { class: i < S.current ? 'done' : i === S.current ? 'now' : '' }))),

    h('section', { class: 'card', 'aria-label': 'Sentence' },
      kind ? [h('span', { class: 'kind' }, kind.label), h('p', { class: 'tip' }, kind.tip)] : null,
      sentenceLine(round),
      S.settings.readAloud && speechAvailable()
        ? h('div', { class: 'row' }, h('button', {
          class: 'btn', type: 'button', focus: 'read',
          onclick: () => speak(round.playing ? spokenSentence(p, false) : `${fullSentence(p)} ${p.why != null ? p.why : ''}`),
        }, '🔊 Read aloud'))
        : null,
      round.clueShown ? h('p', { class: 'clue' }, h('strong', null, 'Clue: '), p.clue) : null),

    round.playing ? playControls(round) : solvedPanel(round),
    S.student ? h('p', { class: 'muted small' }, h('a', { href: '#setup', onclick: () => { if (session) session.setItem(KEY_TAB_TEACHER, '1'); } }, 'Teacher setup')) : null);
}

function sentenceLine(round) {
  const p = round.puzzle;
  let middle;
  if (round.playing) {
    const guess = round.guess;
    middle = h('span', {
      class: 'slots', role: 'group', 'aria-label': `Missing word, ${p.answer.length} letters${guess.length ? `: ${guess.join(' ')}` : ''}`,
    }, Array.from({ length: p.answer.length }, (_, i) => {
      const letter = guess[i] != null ? guess[i] : '';
      const locked = i < round.locked;
      return h('button', {
        class: `slot${locked ? ' locked' : ''}`, type: 'button', tabindex: letter && !locked ? '0' : '-1',
        'aria-label': letter ? `Letter ${i + 1}: ${letter}${locked ? ', given' : ', tap to take it out'}` : `Letter ${i + 1}: empty`,
        onclick: () => { if (round.removeFrom(i)) { S.feedback = null; render(); } },
      }, letter);
    }));
    middle.style.setProperty('--n', String(p.answer.length));
  } else {
    middle = h('span', { class: 'gap-word' }, p.answer);
  }
  // Keep punctuation right after the gap on the same line as the gap (no lone comma on the next line).
  const [, glued, rest] = p.after.match(/^([^\s]*)([\s\S]*)$/);
  return h('p', { class: 'sentence', 'aria-live': 'polite' }, p.before, h('span', { class: 'nowrap' }, middle, glued), rest);
}

function playControls(round) {
  const p = round.puzzle;
  const cost = () => (S.settings.hideStars ? null : h('span', { class: 'cost' }, '(costs a star)'));
  const fb = S.feedback;
  const body = [];
  if (round.choices) {
    body.push(h('div', { class: 'choices', role: 'group', 'aria-label': 'Pick the missing word' },
      round.choices.map((w, i) => h('button', {
        class: 'choice', type: 'button', disabled: round.eliminated.includes(w), focus: `choice-${i}`,
        onclick: () => pickWord(w),
      }, h('span', { class: 'key', 'aria-hidden': 'true' }, `${i + 1}`), w))));
  } else {
    body.push(h('div', { class: 'tiles', role: 'group', 'aria-label': 'Letter tiles' },
      round.tiles.map((c, i) => h('button', {
        class: 'tile', type: 'button', disabled: round.isUsed(i), focus: `tile-${i}`, 'aria-label': `Letter ${c}`,
        onclick: () => { if (round.place(i)) { S.feedback = null; render(); } },
      }, c))));
  }
  body.push(h('p', { class: `feedback ${fb && fb.cls != null ? fb.cls : ''}`, role: 'status' }, fb && fb.text != null ? fb.text : ''));
  if (!round.choices) {
    body.push(h('div', { class: 'row center' },
      h('button', { class: 'btn', type: 'button', focus: 'undo', disabled: round.placed.length <= round.locked, onclick: () => { round.removeLast(); render(); } }, '⌫ Undo'),
      h('button', { class: 'btn', type: 'button', focus: 'clear', disabled: round.placed.length <= round.locked, onclick: () => { round.clear(); render(); } }, 'Clear'),
      h('button', { class: 'btn primary', type: 'button', focus: 'check', disabled: !round.isFull, onclick: check }, 'Check')));
  }
  body.push(h('div', { class: 'hints row center' },
    p.clue ? h('button', { class: 'btn hint-btn', type: 'button', focus: 'clue', disabled: round.clueShown, onclick: () => { round.showClue(); render(); } }, h('span', null, 'Show a clue'), cost()) : null,
    round.choices ? null : h('button', { class: 'btn hint-btn', type: 'button', focus: 'next-letter', onclick: () => { if (round.revealNextLetter()) { S.feedback = null; render(); } } }, h('span', null, 'Next letter'), cost()),
    h('button', { class: 'btn quiet', type: 'button', focus: 'give-up', onclick: giveUp }, S.confirmGiveUp ? 'Sure? Show the word' : 'Show the word')));
  return h('section', { class: 'card', 'aria-label': 'Answer' }, body);
}

function shake() {
  const el = app.querySelector('.slots, .choices');
  if (el) el.classList.add('shake');
}

function check() {
  const round = S.rounds[S.current];
  const tried = round.guess.join('');
  const result = round.submit();
  if (result === 'wrong') {
    S.feedback = { cls: 'bad', text: `Not quite: ${tried} is not it. Read the sentence again and try once more.` };
    render();
    shake();
  } else if (result === 'right') {
    solvedNow();
  }
}

function pickWord(w) {
  const round = S.rounds[S.current];
  const result = round.choose(w);
  if (result === 'wrong') {
    S.feedback = { cls: 'bad', text: `Not "${w}". Which word fits the reasoning?` };
    render();
    shake();
  } else if (result === 'right') {
    solvedNow();
  }
}

function giveUp() {
  if (!S.confirmGiveUp) {
    S.confirmGiveUp = true;
    render();
    return;
  }
  S.rounds[S.current].giveUp();
  solvedNow();
}

function solvedNow() {
  const round = S.rounds[S.current];
  S.feedback = null;
  render();
  const next = app.querySelector('[data-focus="next"]');
  if (next) next.focus(); // scrolls the answer and the Next button into view on phones
  const solved = app.querySelector('.solved');
  if (solved) solved.classList.add('pop');
  if (S.settings.readAloud && S.settings.autoRead) {
    speak(`${round.outcome === 'solved' ? 'Right. ' : 'The word is ' + round.puzzle.answer + '. '}${fullSentence(round.puzzle)}`);
  }
}

function solvedPanel(round) {
  const p = round.puzzle;
  const won = round.outcome === 'solved';
  const last = S.current + 1 >= S.puzzles.length;
  return h('section', { class: `card solved${won ? '' : ' gaveup'}`, 'aria-live': 'polite' },
    h('h2', null, won
      ? (S.settings.hideStars ? 'Right!' : `Right! ${stars(round.stars)}`)
      : `The word is "${p.answer}".`),
    h('p', { class: 'why' }, h('strong', null, 'Why it fits'),
      p.why != null ? p.why : 'Which words in the sentence point to this answer? Talk it over with a partner.'),
    h('div', { class: 'row end' },
      h('button', { class: 'btn primary', type: 'button', focus: 'next', onclick: () => enterRound(S.current + 1) },
        last ? 'See the results' : 'Next sentence →')));
}

// ---------- results view ----------

function viewResults() {
  const total = S.rounds.reduce((sum, r) => sum + (r ? r.stars : 0), 0);
  const max = S.puzzles.length * MAX_STARS;
  return h('div', { class: 'results' },
    h('div', { class: 'card' },
      h('h1', { tabindex: '-1' }, 'Set complete'),
      h('p', { class: 'muted' }, S.topicTitle),
      S.settings.hideStars ? null : h('p', { class: 'big-score' }, h('span', { class: 'star' }, '★ '), `${total} of ${max}`),
      h('div', { class: 'row' },
        h('button', {
          class: 'btn primary', type: 'button', focus: 'default',
          onclick: () => { S.settings = { ...S.settings, seed: newSeed() }; restartWithSettings(); },
        }, 'Play again in a new order'),
        S.student ? null : h('button', { class: 'btn', type: 'button', onclick: () => { location.hash = '#setup'; } }, 'Change setup'))),
    h('div', { class: 'card' },
      h('h2', null, 'Talk about it'),
      h('p', null, 'Pick one sentence. Which words pointed to the answer? Was it comparing, contrasting, cause and effect, or evidence?'),
      h('ol', null, S.puzzles.map((p, i) => {
        const r = S.rounds[i];
        return h('li', null,
          h('p', null, p.before, h('strong', null, p.answer), p.after,
            S.settings.hideStars || !r ? null : h('span', { class: 'stars muted' }, '  ', stars(r.stars))),
          p.why ? h('p', { class: 'muted small' }, p.why) : null);
      }))));
}

function restartWithSettings() {
  const grade = S.settings.topic === 'own' ? null : S.settings.grade;
  const items = S.settings.topic === 'own' ? S.ownItems : S.topics.get(S.settings.topic).items;
  S.puzzles = buildPuzzles(items, { grade, count: S.settings.rounds, seed: S.settings.seed });
  S.rounds = [];
  if (!S.student) updatePlayHash();
  enterRound(0);
}

function viewError() {
  return h('div', { class: 'card' },
    h('h1', null, 'Something is missing'),
    h('p', null, S.error),
    h('p', null, h('a', { href: '#setup' }, 'Open the teacher setup')));
}

// ---------- keyboard ----------

document.addEventListener('keydown', (e) => {
  if (S.view !== 'play' || (dialog && dialog.open) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const round = S.rounds[S.current];
  if (!round) return;
  if (!round.playing) {
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); enterRound(S.current + 1); }
    return;
  }
  if (round.choices) {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < round.choices.length) { e.preventDefault(); pickWord(round.choices[i]); }
    return;
  }
  if (/^[a-z]$/i.test(e.key)) {
    if (round.placeLetter(e.key)) { S.feedback = null; render(); }
    e.preventDefault();
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    round.removeLast();
    render();
  } else if (e.key === 'Enter' && round.isFull) {
    e.preventDefault(); // even with a tile focused: a full word is checked, as the Check button would
    check();
  }
});

// ---------- start ----------

async function start() {
  try {
    const res = await fetch('content/pack.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(String(res.status));
    S.pack = await res.json();
  } catch {
    app.replaceChildren(h('div', { class: 'card' },
      h('h1', null, 'The sentences did not load'),
      h('p', null, 'Check the connection and reload the page. If you opened the file straight from a folder, open it through a web address instead (see the README).')));
    return;
  }
  for (const t of S.pack.topics) S.topics.set(t.id, t);
  S.ownText = store.get(KEY_OWN) || '';
  S.guideOpen = !store.get(KEY_TEACHER);
  const parsed = parseTeacherText(S.ownText);
  S.ownItems = parsed.items;
  S.ownErrors = parsed.errors;
  window.addEventListener('hashchange', route);
  onVoicesReady(() => { refreshSupportsDialog(); if (S.view === 'setup') render(); });
  await route();
}

start();

# Guide for contributors

Static files only, served by GitHub Pages from the `main` branch: whatever is merged to `main` is live. To try a change, serve the
folder (`python3 -m http.server`) and open it in a browser.

## Rules every game keeps

- No sign-in, no ads, no analytics, no third-party requests. Each page has a Content Security Policy that allows only its own files.
- No real student's name or details in a game, an issue or a pull request.
- A native speaker approves a translation before it is called finished (`I18N.md`).

## Before you commit

**Works offline:** `offline.js` registers `sw.js`, which keeps every file on the device after the first visit. After adding or
changing any file, run `python3 tools/build_sw.py` (new cache name, so devices update on their next visit).

**Old iPads (iOS 12 / Safari 12, e.g. a first-generation iPad Air):** every page loads `compat.js` first (it fills in
`replaceChildren`, `Object.fromEntries`, `<dialog>`, pointer events from touch, and flexbox gap, only where the browser
lacks them). Before committing, run `python3 tools/check_old_ipad.py`: it parses every script as ES2019 (no `?.`, `??`,
`1_000`) and flags features Safari 12 does not have. New pages need `<script src="../compat.js"></script>` before their own scripts.

## Notes on some of the games

- **Planet line-up** (`planet-line-up/`): put the planets in order from the Sun. Calm and untimed, made for a center-based
  autism program; three levels. (A native iPhone version exists separately.)
- **Gapline School** (`gapline-school/`): rebuild the missing word in reasoning sentences; 120 hand-written sentences on 10
  topics, grades 6–8, with supports. Source of truth for this game: the Gapline School project (copied here as released).
- **Trade a ten** (`trade-a-ten/`): subtraction with regrouping, taught concrete → pictures → digits (blocks, then
  pictures, then tens/ones columns); errorless choices, prompts that fade, no timer or sound. For learners who can do 18 − 7 but not 17 − 8.
- **Show me where** (`show-me-where/`): CMAS-style two-part reading questions (Part A answer, Part B tap the proof sentence;
  Step 4 is “choose two”), literal to inference, errorless, help that fades, no timer or sound. Grades 3–5 reading standard 2.
- **Timeline line-up** (`timeline-line-up/`): put 3, 5 or 8 events in order (U.S. history, inventions, space, Colorado);
  tap the earliest and it joins the line with its year. Errorless, hint button, no timer or sound. Decks in `decks.js`.

- **Sign Match** (`sign-match/`): functional reading of 16 community signs (drawn as SVG in `signs.js`); sign → word with 2
  or 3 choices, then word → sign. Errorless, optional read-aloud (device voice), large switch-friendly buttons.
- **Calm corner** now has five activities, including **rainbow breathing** (`calm-corner/rainbow.js`): a dot glides along the
  rainbow (in going right, out coming back) and a finger on the rainbow takes over the pace.

- **Concept pairs** (`concept-pairs/`): basic concepts (amount, where, what it's like, when) as two SVG pictures that differ
  only in the concept (`scenes.js`); errorless, optional read-aloud. Designed to sit alongside a student's own AAC device, never
  to copy its layout.

- **Shelf Order** (`shelf-order/`): Dewey call-number order in three steps (whole numbers, decimals compared digit by
  digit, author letters); errorless with one-line reasons and a hint.

- **Climb** (`climb/`): original adaptive math practice in the style of NWEA MAP Growth (not affiliated): 12 steps of
  grade 3–5 skills, right = up a step, wrong = down; multiple choice, choose-all, put-in-order, type-a-number. Generators
  checked on 60,000 questions.

- **Two-part math** (`cmas-math/`): original practice in the style of CMAS math (not affiliated with CDE), grades 3–5:
  typed answers (equivalent forms accepted), select two / select all, two-part A→B items, equation-for-a-story; 38
  generators checked on 76,000 questions.

- **Trace a letter** (`trace-letters/`): finger tracing of A–Z, a–z and 0–9 on handwriting lines, kindergarten stroke
  order with start dots and arrows; ink advances only forward along the stroke within a tolerance (Easy/Medium), "Show me"
  models the letter. Every glyph machine-traced in tests.

- **Handout** (`handout/`): a teacher pastes a passage and shares a link or QR code that holds the whole practice. `rules.js` picks
  the sentences and words (the same rules as the Handout iPad app), `link.js` packs them, `qr.js` draws the code. Link content is
  untrusted: text only, with size limits. **`words.js` and the link format are frozen**, because shared links depend on them; a change
  needs a new link version. After any change run `node tools/handout-test/test.js` and `node tools/handout-test/compare.js`.

## Spanish

Primer and Primer Practice have Spanish, chosen with the Español / English button on either page (kept on the device;
`?lang=es` in a link sets it too). `lang.js` holds the switch: static text carries `data-es`, scripts call `L(en, es)`.
Primer's pages in Spanish are `primer/topics.es.js` (checked against `topics.js` by `node tools/check_primer_lang.js es`),
read by the Kokoro voice ef_dora (`tools/record_primer_voice.py es`, clips in `primer/voice/es/`). Practice in Spanish has
Palabras frecuentes (`primer/practice/palabras.js`) and Coins; Reading and Math are English-only for now. The Spanish
was written with AI help and still needs review by a Spanish-speaking teacher.

More languages: `languages.js` lists them, `node tools/i18n_status.js` shows what each has, and `I18N.md` is the plan.

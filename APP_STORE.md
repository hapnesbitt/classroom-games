# App Store plan: "Classroom Games" (iPhone + iPad)

Written 2026-12-16. For whoever builds the Swift app on the Mac (a local Claude Code session) once Ross's Apple
Developer account is active. The web site stays the source of truth for content; the app is one bundle of all games.

## Shape of the app (why one app, not many)
- ONE app containing every game, offline from first launch. Apple rejects many near-identical small apps from one
  developer as spam (App Review Guideline 4.3) and thin apps as minimum functionality (4.2). One app = one review,
  one update, one install for teachers.
- Two ways to build it (decide on the Mac):
  1. **Native SwiftUI screens** per game (best review odds, best feel; most work). Start with the games that already
     have Swift versions (Planet line-up, Calm corner, Gapline) and add one at a time.
  2. **Bundled web games in WKWebView**, all files inside the app (no network), with a native SwiftUI home screen,
     settings and grown-up gate. Faster; acceptable to review when it is clearly an app (native navigation, works
     offline, no website chrome). Do NOT just wrap the live URL.
  A mix is fine: native home + native versions of the most-used games + bundled web for the rest.
- Kids category requirements (App Review 1.3): no third-party ads or analytics, no tracking, no data sent anywhere,
  links out of the app (GitHub, arc-codex.com) and any purchases behind a grown-up gate. We have no purchases.
- iOS 12 support exists on the web (compat.js); the native app can target a modern iOS minimum.

## App Store Connect fields
- **Name:** Classroom Games: Calm Practice  (30 chars max; check availability; fallback "Calm Classroom Games")
- **Subtitle:** Errorless learning games, K–5  (30 max)
- **Category:** Education; also Kids category, age band "Ages 6–8" (consider "Ages 5 and Under" only if the
  youngest games lead). Kids category can't be removed later without a new app, so decide deliberately.
- **Price:** Free. No in-app purchases.
- **Privacy policy URL:** https://hapnesbitt.github.io/classroom-games/privacy.html
- **Support URL:** https://hapnesbitt.github.io/classroom-games/support.html
- **Marketing URL:** https://hapnesbitt.github.io/classroom-games/
- **App Privacy ("nutrition label"):** Data Not Collected.
- **Age rating questionnaire:** every item "None"; no unrestricted web access (links out are gated) → 4+.
- **Keywords** (100 chars): `special education,autism,errorless,math,reading,sight words,money,tracing,calm,AAC,CMAS,MAP`
  (do not use other companies' trademarks beyond descriptive test names; if review objects to CMAS/MAP, drop them)
- **Promotional text** (170): Calm, free practice for real classrooms: tracing, heart words, coins, number sense,
  habitats, timelines and test-style math. No ads, no accounts, nothing collected.
- **Description:**

  Classroom Games is a free set of calm learning games made with and for real elementary and special-education
  classrooms. Nothing is timed and nothing is scored: a wrong choice quietly fades away so students practise the right
  answer (errorless learning). Big buttons work with touch, a keyboard or iOS Switch Control, and read-aloud uses the
  device's own voice when you turn it on.

  Inside: Trace a letter (A–Z, a–z, 0–9 with stroke order), Heart Words, Sign Match (community signs), Concept pairs,
  Number Gator (more/less, > < =, doubles), Coin Count, Trade a ten, Climb (adaptive math practice), Two-part math,
  Show me where (reading proof), Timeline line-up, Shelf Order (Dewey order), Who lives here? (habitats), Winter I Spy,
  Planet line-up, Gapline School, and a Calm corner with breathing and grounding.

  No ads. No accounts. No tracking. Nothing is collected, from anyone. Works offline.

  Practice is original and not affiliated with NWEA, CDE or any test publisher.

- **What's New (1.0):** First release.
- **Review notes:** No login needed. All content is offline and bundled. Links out of the app are behind a grown-up
  gate (hold-to-open + simple arithmetic). No data collection of any kind.

## Screenshots needed
- iPhone 6.9" (1320×2868) and iPad 13" (2064×2752), 3–10 each. Suggested set: home grid, Trace a letter mid-trace,
  Heart Words (Learn it), Number Gator (gator mouth), Coin Count store, Calm corner rainbow, Climb ladder.
- Never show real student names or faces.

## Before submitting
- App icon 1024×1024 (no transparency). icons/ has the web icons as a starting point.
- Test on the iPad and iPhone over the cable; VoiceOver pass on the home screen and two games.
- TestFlight internal build first; then submit.

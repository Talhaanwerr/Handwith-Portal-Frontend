# Letter Hunt — developer notes

> Folder: `src/playlab/games/letter-hunt/` · Root: `LetterHuntGame.tsx` (`export function LetterHuntGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A letter-recognition hunt with Penny, a pencil character. The child works through the alphabet one
letter at a time, either BIG letters (ABC) or little letters (abc).

- **Home:** title, Penny, an ABC / abc switch (hidden in a lesson), a progress bar ("n / 26 letters
  found"), a grid of all 26 letters (finished ones filled plum), and `StartOptions` (Continue · X /
  Start from A, or "See my stars!" once all 26 are done). Tapping a letter starts there.
- **Mode picker:** Free ("Find the letter once") or 5 Star ("Find all five"), asked every time the
  child comes in from home.
- **The hunt, per letter:** Penny points at a notebook, the narrator says the letter name, its sound
  and "Can you find A?". Then a board of up to **20** scattered letter cards appears over a faint
  "alphabet soup" background. **5** cards are the target letter, drawn in six different card styles,
  five size tiers and tilts; the rest are decoys from five other letters that do not look like the
  target (`CONFUSABLE`). Tapping a target marks it found (green border, star badge, sparkle, the
  letter name is said). Tapping a decoy shakes it and plays the wrong sound; nothing is counted.
- **One cycle** = all five targets found; a big star bursts in the centre and flies into the star row.
  Free = **1** cycle per letter; 5 Star = **5** cycles (`STAR_TOTAL`), each on a freshly scattered board.
- **Letter done:** "The Glass" celebration (a magnifying glass sweeps in, the letter zooms to fill the
  screen and pops into little letters, Penny and the cheer), then the next letter of the run, either
  by the Next button or by itself after 5.8 s.
- **End of the run:** `GameEnd` over the park: confetti and falling stars, the cheer
  `cheer-amazing`, nothing to press. The Library's report (Home, Replay, Next lesson) opens over
  it. A case with all 26 letters done is reset so Replay starts fresh; a run that ended with
  letters still to do keeps them.

There are no levels or difficulty settings beyond the case (2) and the mode (2). A run is the
letters from the start point to Z (or only the unfinished ones for Continue).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                              |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | id `letter-hunt`, title "Letter Hunt", `category: "literacy"`. Because it is split, `GAMES` marks the whole-game card hidden and adds the two lesson cards (`games.ts:1208-1226`) |
| `src/constants/gameLessons.ts`                           | `letter-hunt-upper` ("Letter Hunt ABC", key `upper`) and `letter-hunt-lower` ("Letter Hunt abc", key `lower`); the key sets the case                                              |
| `src/constants/shelfTitles.ts`                           | both lessons in "Letter Hide & Seek" (`range("letter-hunt", ["upper", "lower"])`)                                                                                                 |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"letter-hunt"` → `import("@games/letter-hunt/LetterHuntGame")` → `LetterHuntGame`; lesson ids resolve to it through `GAME_LESSON_BY_ID`                                          |
| `src/playlab/shared/constants/howToPlay.ts`              | `"letter-hunt"`: `default` lines plus `modules.free` and `modules["five-star"]`; in `GATED_GAMES` and in `LESSON_HOME_GAMES`                                                      |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"letter-hunt": LetterHuntIcon`; the lessons borrow it through the `GAME_LESSONS` mapping (`GameSceneIcons.tsx:321`)                                                              |
| `src/playlab/playlab.css`                                | `@import "./games/letter-hunt/styles/letter-hunt.css";`                                                                                                                           |
| `public/audio/…`                                         | `letters/` (`letter-*`), `phonics/` (`phonics-*`), `hunt/find-a.mp3` … `find-z.mp3` (26 files, also used by dino-dig), `encouragement/` (cheers)                                  |
| `public/games/letter-hunt/`                              | none (all art is SVG in code)                                                                                                                                                     |

How to Play: in the whole game the card opens from the mode picker (`gate(start, mode)`, so the
`free` / `five-star` lines show). In a lesson the card opens from the home's Play / letter tap
(`gate(() => setScreen("mode-select"))`, default lines), and the mode picker then starts at once.

## 3. File map

- `LetterHuntGame.tsx` — root: screen router (`AnimatePresence`, cross-fade), `useGameSession`, lesson case.
- `store/huntStore.ts` (162 lines) — zustand store, persisted progress per case, run queue, `completedFor`.
- `components/HuntScreens.tsx` (269 lines) — `HuntSplash` (2.1 s auto) and `HuntHome`; also exports `LETTERS`.
- `components/HuntModeSelect.tsx` — Free / 5 Star picker on the shared `ModeSelect`, with Back and Back to Games pills.
- `components/HuntLevel.tsx` (801 lines, the biggest) — board generation, intro choreography, tapping, star flight, the win overlay.
- `components/HuntLetterField.tsx` — the faint background letters (seeded mulberry32 PRNG, ~65 glyphs).
- `components/HuntWin.tsx` (232 lines) — "The Glass" celebration timeline and the Next button.
- `components/HuntWinArt.tsx` — `MagnifyingGlass` SVG.
- `components/HuntComplete.tsx` — the end-of-alphabet finale: the shared `GameEnd`; it resets that case when all 26 are done.
- `components/PennyArt.tsx` — `PencilPal` (Penny, optional pointing arm) and `Notebook`.
- `components/LetterHuntIcon.tsx` — Library card scene (`IconParts` + Penny).
- `styles/letter-hunt.css` (330 lines) — everything `hunt-`.

No `NEW-CLIPS.json` or `HOW-TO-PLAY.json` in this folder.

## 4. Architecture

### 4.1 Screen flow

`HuntScreen` = `"splash" | "home" | "mode-select" | "level" | "complete"` (`huntStore.ts:17`).

```
splash ──(2.1 s or tap)──> home ──(Start / Continue / tile)──> [How to Play in a lesson] ──> mode-select
   mode-select ──Free / 5 Star──> [How to Play in the whole game] ──> level
   level ──letter done──> next letter (same screen, new target)  …  run exhausted ──> complete
   level ──Home pill──> home          mode-select ──Back──> home
   home ──"See my stars!"──> complete   (no buttons; the Library's report opens over it)
   home / mode-select ──Back to Games──> PORTAL_ROUTE
```

- Changed only through the store's `setScreen`.
- History buckets (`toBucket`, `LetterHuntGame.tsx:33`): `level` and `complete` → `"play"`; splash,
  home, mode-select → `"menu"`. `handlePop`: `"menu"` → home; `"play"` → `level` if a `run` exists,
  else home (a reload loses the run, which is session-only).
- `onEnter`: in a lesson `setCase(lesson)`; always `setScreen("splash")`.
- Every exit goes through `router.replace(PORTAL_ROUTE)`; the level's own pill is "Home" (to home), and
  the level has no Back to Games pill.

### 4.2 State

`store/huntStore.ts`, `useHuntStore` (zustand + `persist`).

- `screen` — current screen (not persisted).
- `letterCase` — `"upper" | "lower"`.
- `mode` — `"free" | "five-star" | null` (`PlayMode` from `@shared/types/game`); session-only, set on the picker.
- `run` — `LetterRun { queue, index }` from `@shared/utils/progression`; session-only.
- `currentIndex` — 0–25, the letter being played (index into `LETTERS`).
- `completed` / `completedLower` — canonical uppercase letters finished, one list per case
  (`completed` kept its old name so old saves carry over as the uppercase list).
- Actions: `setScreen`, `setCase`, `setMode`, `beginRun(startAt, intent)` (`buildRun` with that
  case's completed list; "fresh" keeps every letter, "continue" skips finished ones), `jumpTo(letter)`
  (`jumpRunTo` on the current run, or a fresh run from that letter), `advance()` (returns false when
  the run is used up), `markCompleted(letter)` (into the current case's list), `resetProgress(case?)`
  (empties that case's list; `HuntComplete` calls it as the finale opens, for a full board only).
- Helper `completedFor(state, case)` (`huntStore.ts:157`).
- `persist` name `letter-hunt-progress`, no version. `partialize`: `currentIndex`, `completed`,
  `completedLower`, `letterCase`. `merge` (`huntStore.ts:136`): `wholeNumber(currentIndex, 0, 25, 0)`,
  `savedLetters()` (strings, A–Z only, deduplicated) for both lists, `oneOf(letterCase)`.

Local state that matters (`HuntLevel`): `phase` (`"intro" | "find" | "done"`), `introStep` (0 settle,
1 letter shown, 2 caption), `sessionKey` (reset guard), `cards: Card[]`, `cycles`, `starFlight`
(`{dx, dy}` or null), `shakeId`; refs `builtRef` (round + layout the board was built for),
`starRowRef`; measured sizes `playSize` (board area) and `dims` (root, for confetti).

### 4.3 Data model

The alphabet is the content: `LETTERS` (A–Z, `HuntScreens.tsx:17`; a private copy in `huntStore.ts:66`).
The board is generated per letter in `HuntLevel.tsx`:

- `Card` — `id`, `letter`, `isTarget`, `found`, `style` (one of `CARD_STYLES`, 6 looks), `x`/`y`
  (px centre in the measured area), `size` (px box), `rotate`, `fontSize`.
- `SLOTS` — 20 hand-placed `[x%, y%]` positions; `SPREAD_SLOTS` walks them with stride 7 so any
  prefix covers the whole board (used for re-seating). `CARD_TOTAL = SLOTS.length` (20).
- `FONT_TIERS` (5 fractions of the area's short side), `FONT_MIN` 18, `FONT_MAX` 104, `CARD_PAD` 16,
  `CARD_MIN` 52 → `cardPx(tier, area)`.
- `TARGET_TOTAL` 5, `STAR_TOTAL` 5, `MIN_CARDS` 8, `STAR_FLIGHT_MS` 850, `ROTATIONS` (20 fixed tilts).
- `CONFUSABLE` — look-alike letters never used as decoys for a target (B/D/P/R, O/Q/C/G, I/L/J,
  M/N/W/V/U, E/F).
- `buildCards(target, area)` (`HuntLevel.tsx:210`): shuffles 5 decoy identities from the non-confusable
  pool, styles, slots and tiers; solves positions first with `scatter()` (`@shared/utils/scatter`),
  stepping all tiers down until at least 8 cards fit (the last try asks for the grid fallback); then
  deals 5 targets (fewer only if fewer than 5 cards could be seated, which the fallback prevents)
  and decoys onto the seated slots.
- `reseatCards(cards, area)` (`HuntLevel.tsx:272`): same cards, new geometry; keeps the old layout if
  they cannot all fit.
- The answer is the target letter itself; nothing is stored twice. There is no self-check function.
- `HuntLetterField` builds its glyphs from a seed (`currentIndex * 31 + (lower ? 7 : 0)`) with a
  local mulberry32 PRNG, so it is stable across re-renders.

### 4.4 Component tree

```
LetterHuntGame
└─ GameStage > AnimatePresence (no mode)
   ├─ HuntSplash                       → PencilPal, HomeEnvironment, drifting glyphs
   ├─ HuntHome {onExitPortal}          → NavPillButton (Back to Games), case switch, ProgressBar,
   │                                     26 tile buttons, StartOptions
   ├─ HuntModeSelect {onExitPortal}    → ModeSelect (shared), NavPillButton Back + Back to Games
   ├─ HuntLevel                        (reads the store directly; no props)
   │  ├─ HomeEnvironment creatures={false}, HuntLetterField {seed}
   │  ├─ top bar: NavPillButton "Home", "Find X" pill, StarRow {earned, total}
   │  ├─ play area (measured): AnimatePresence
   │  │    ├─ intro: PencilPal pointing + Notebook > big letter + caption
   │  │    └─ find: motion.button.hunt-card ×N (HypnoRings, halo, glyph, MiniBurst + star when found)
   │  ├─ star flight (AnimatePresence)
   │  └─ CelebrationOverlay > HuntWin {shown, cheerId, subtitle, nextLabel, nextAriaLabel, onNext, onDone}
   │                                   → MagnifyingGlass, Ripple, Burst, PencilPal
   └─ HuntComplete                     → GameEnd (world TotWorld "park", cheer-amazing)
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `NavPillButton`.
- `useGameLesson` (case from the lesson key) and `useHowToPlay().gate` (`HowToPlayGate`).
- `@shared/utils/progression` — `buildRun`, `jumpRunTo`, `advanceRun`, `continueLetter` (the Continue
  label and the Continue run come from the same calculation).
- `@shared/utils/persisted` — `asRecord`, `wholeNumber`, `oneOf` in the store's `merge`.
- `@shared/utils/scatter` (collision-free placement), `@shared/utils/random` `shuffle`,
  `useElementSize`, `useScheduler`, `cssVars`.
- UI: `StartOptions`, `ProgressBar`, `StarRow`, `ModeSelect` (shared with Letter Tracing),
  `GameEnd`, `TotWorld`, `CelebrationOverlay`, `Burst`, `Ripple`, `CELEBRATION_COLORS`,
  `HomeEnvironment`.
- Audio: `playClip`, `playSequence`, `preloadClips`, `clipText`, `stopVoice`, `cheerFor`; SFX
  `playCorrectSound`, `playIncorrectSound`, `playClickSound`, `playStarPop`, `playFanfare`.
- Not used: `useIdleHand` / `TeachingHand` (this game has no hint hand), `useDragDrop`.

## 5. Round lifecycle

A "round" is one letter. All in `components/HuntLevel.tsx` unless named.

1. **Entry.** Home calls `beginRun` / `jumpTo` (sets `run`, `currentIndex`), then mode-select sets
   `mode` and `screen: "level"`. `target = LETTERS[currentIndex]` (uppercase canonical, used for
   audio and keys); `shown` is lowercased for the abc case. `cyclesTarget` = 1 for Free, else 5.
2. **Reset on a new letter.** `roundKey = "${target}-${letterCase}"`. When it differs from
   `sessionKey`, state is reset during render (lines 361-367): phase `intro`, `introStep` 0, no cards,
   `cycles` 0.
3. **Board build (effect, lines 385-399).** Runs when the play area has a size (`layoutKey`, the size
   rounded to 40 px). First time for a letter, or any time before something is found: `buildCards`.
   After something is found, a resize only re-seats (`reseatCards`) so finds are not lost. (The first
   board is built against `useElementSize`'s 360 × 640 seed and rebuilt when the real size arrives.)
4. **Intro (effect, lines 410-431, keyed on `target`).** `preloadClips` for `letter-x`, `phonics-x`,
   `hunt-find-x` and the cheer; `playSequence([letter-x, phonics-x, hunt-find-x], 220 ms)`: the big
   letter pops on the first clip (`introStep` 1), the caption (`clipText("hunt-find-x")`) on the third
   (`introStep` 2). When the sequence ends, after 300 ms `phase = "find"`. Cleanup cancels and
   `stopVoice()`.
5. **Find (`tapCard`, lines 433-487).** Ignored unless `phase === "find"` and the card is not found.
   - Target: `playCorrectSound`, say `letter-x`, mark found. Fewer than 5 found → stop there.
   - Fifth target: `playStarPop`; measure the board centre and the star row and set `starFlight`
     (a transform-only flight). After `STAR_FLIGHT_MS` (850 ms, via `useScheduler`): clear the flight,
     `cycles + 1`; if that reaches `cyclesTarget`, `phase = "done"` and `markCompleted(target)`;
     otherwise a new `buildCards` board for the same letter.
   - Decoy: `playIncorrectSound`, `shakeId` for 500 ms (x keyframe shake). No miss is counted and the
     card stays tappable.
6. **Star row.** Free shows `foundCount` of 5; 5 Star shows `cycles` of 5.
7. **Win (`phase === "done"`).** `CelebrationOverlay` (tint `hunt-done-tint`, confetti sized to `dims`)
   with `HuntWin`. HuntWin's timeline (`HuntWin.tsx:15-25`): glass lands at 1.3 s (`playStarPop`),
   zoom from 1.7 s, pop at 2.75 s (`playFanfare`), praise at 3.2 s (Penny, `clipText(cheerId)`,
   `playClip(cheerId)`, Next button appears), auto `onDone` at 5.8 s (`DONE_MS`).
8. **Next letter.** `goNext` (button: click sound) and `finishRound` (timer) both call `stopVoice()`
   and `advance()`. `advance` moves `run.index` and `currentIndex`; the new `target` resets the level
   (step 2). When the run is used up, `setScreen("complete")`.
9. **Saved:** `markCompleted` adds the letter to the case's list (persisted). `run` and `mode` are not saved.
10. **Leaving.** The Home pill calls `stopVoice()` and `setScreen("home")` (a forward push, not
    `router.back()`). All delays use `useScheduler`, so they die with the screen.

## 6. Lessons (split games only)

- Keys: `upper`, `lower` (`GAME_LESSONS` → `letter-hunt-upper`, `letter-hunt-lower`).
- `LetterHuntGame` reads `useGameLesson()`; a valid key calls `setCase(lesson)` in `onEnter`, so the
  lesson still opens on the splash, then a home limited to that case: the ABC / abc switch is hidden
  (`HuntHome`, `inLesson ? "hidden" : "flex"`). The case is also written to the persisted
  `letterCase`, so the whole game later opens on the case of the last lesson played.
- How to Play: `letter-hunt` is in `LESSON_HOME_GAMES`, so GamePlayer does not show the card before
  mounting; `HuntHome.enterLevel` gates it (`gate(() => setScreen("mode-select"))`) and
  `HuntModeSelect` then starts without a second card.
- Back in a lesson works as in the whole game: Home / Back go to the lesson's home; Back to Games
  leaves. `useGameSession` restarts a lesson on reload instead of rebuilding a stale screen.

## 7. Audio

All ids are in `src/playlab/shared/audio/manifest.json`.

- `letter-a` … `letter-z` → `public/audio/letters/` (letter names: intro and every target tap).
- `phonics-a` … `phonics-z` → `public/audio/phonics/` (letter sounds: intro only).
- `hunt-find-a` … `hunt-find-z` → `public/audio/hunt/find-*.mp3` ("Can you find A?"; the caption is
  `clipText` of the same id). Also used by `dino-dig`.
- Cheer: `cheerFor(target)` (deterministic per letter), spoken by `HuntWin` at 3.2 s and shown as the
  heading. Finale: `cheer-amazing` (`HuntComplete`, through `GameEnd`).
- SFX (`src/playlab/shared/audio/sfx.ts`): `playClickSound`, `playCorrectSound`, `playIncorrectSound`,
  `playStarPop`, `playFanfare`. Music: the shared session music (`useGameSession`).
- Hard-coded screen text not from clips: the subtitles in `HuntWin` ("You found every A!"), the home
  text. No unrecorded clips are listed for this game.

## 8. Styling and layout

- File `styles/letter-hunt.css`, prefix `hunt-` (no other game's CSS uses `.hunt-`; `hunt-find-*`
  elsewhere are clip ids, not classes). Many layout classes are Tailwind utilities and shared
  `pl-*` helpers (`pl-at`, `pl-tint`, `pl-glyph`, `pl-symbol-grid`, `pl-exit-pill`, `pl-overlay-blur`)
  fed by `cssVars` (`--pl-x`, `--pl-y`, `--pl-size`, `--pl-bg`, `--pl-border`, `--pl-radius`, …).
- Units: mostly `clamp(px, vmin, px)` for fixed illustrations (Penny, notebook, glass, headings).
  Board cards are sized in px from the MEASURED play area (`FONT_TIERS × min(w, h)`), not in CSS units.
- One breakpoint: `@media (orientation: landscape) and (max-height: 560px)` shrinks the notebook,
  Penny, headings and the flying star for a sideways phone. Portrait has no special rules; the home
  scrolls (`overflow-y-auto`, `m-auto` column).
- Layers: background field z-0; top bar and play area z-10; flying star z-30; `CelebrationOverlay` z-30;
  inside `HuntWin`: letter 1, glass 2, pop centre 4, praise 7.
- Notable rules: `.hunt-win-letter` is centred with the CSS `translate` property so Framer's scale
  transform does not overwrite it; `.hunt-glass` is centred on its lens (`margin` at 43% of its box);
  `.hunt-field-glyph` uses a static transform (no animation); `.hunt-flying-star` has a
  `filter: drop-shadow` while it moves (see section 11).

## 9. How to extend

- **Change the board's difficulty:** `CARD_TOTAL` follows `SLOTS` (add or remove slots there),
  `TARGET_TOTAL` (targets per board), decoy identity count (`decoyPool.slice(0, 5)` in `buildCards`),
  `FONT_TIERS` / `FONT_MIN` / `FONT_MAX` / `CARD_MIN`, `CONFUSABLE` (which letters never appear as
  decoys). Keep `MIN_CARDS >= TARGET_TOTAL + something`, or a board could seat fewer targets than
  a cycle needs.
- **Change cycles per mode:** `cyclesTarget` (`HuntLevel.tsx:327`) and `STAR_TOTAL`; also the
  `HuntModeSelect` sub-labels, the `HuntWin` subtitle and the How to Play `modules` lines.
- **Timings:** intro gap 220 ms + 300 ms before the board; `STAR_FLIGHT_MS` 850; shake 500 ms; the
  `HuntWin` constants `LOCK_S`, `ZOOM_S`, `POP_S`, `PRAISE_S`, `DONE_MS`; splash 2.1 s.
- **A voice line:** add the id to `manifest.json` with its MP3 under `public/audio/`; use `clipText`
  for any caption of it.
- **A new lesson split:** add `[key, title]` to the `letter-hunt` entry in `src/constants/gameLessons.ts`,
  handle the key in `LetterHuntGame` (today only `upper` / `lower` are accepted), and add the id to
  the shelf in `src/constants/shelfTitles.ts`.
- **Add a third case or a letter subset:** the store keys progress by case (`completed` /
  `completedLower`, `completedFor`, `markCompleted`, `resetProgress`, `merge`); every one of those,
  `HuntHome`'s switch and `shown` in `HuntLevel` must change together.
- Keep in sync: `howToPlay.ts` lines ↔ mode names; `LETTERS` copies (`HuntScreens.tsx:17`,
  `huntStore.ts:66`); the `hunt-find-*` clips ↔ the caption.

## 10. Gotchas

- `run` and `mode` are deliberately not persisted; after a reload on the level, history `"play"` lands
  on home because `run` is null.
- The mode is asked on every entry from home (comment in `HuntHome.enterLevel`); only Next within a run
  keeps it.
- `currentIndex` is one number for both cases, while progress is per case.
- The first board is built against the 360 × 640 seed size and replaced when the real size arrives;
  the "rebuild until something is found, then only re-seat" rule in the build effect exists for this.
- Card positions are px centres from `scatter()`; the old `clamp(…%)` positioning stacked cards on
  short screens. Do not go back to percentages on the cards.
- The flying star animates transforms only from a zero-size point; earlier `left`/`top` animation
  drifted.
- `HuntLetterField` must stay deterministic (seeded PRNG): the level re-renders on every tap.
- Screens cross-fade (no `mode="wait"`); the intro's exit has `pointerEvents: "none"`, but the
  `CelebrationOverlay`'s exit does not (see section 11).
- `LETTERS` is exported from a component file (`HuntScreens.tsx`) and imported by `HuntLevel` and
  `HuntLetterField`; the store keeps its own copy on purpose so it does not import React code.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `huntStore.ts:16 HuntCase`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/PennyArt.tsx:13` — `PencilPal`'s `w` prop is never passed (all five uses take the
  default `"100%"`). Drop the prop.
- Stale comments: `components/HuntLevel.tsx:84-85` (an orphaned "Ten hand-placed slots" doc block
  above the real one; `SLOTS` has 20), `HuntLevel.tsx:632` ("six cards"), `HuntLetterField.tsx:84`
  ("five targets among five decoys"; the board is up to 20 cards), `LetterHuntGame.tsx:17-30`
  (a doc block left above another one and not attached to anything).

### Duplication

- `store/huntStore.ts:69-74` `savedLetters()` and the per-case alphabet run store (`beginRun`,
  `jumpTo`, `advance`, `markCompleted`, upper/lower lists) are copied in
  `src/playlab/games/jungle-spy/store/jungleStore.ts:58`, `src/playlab/games/space-letters/store/spaceStore.ts:23`
  and `src/playlab/games/ocean-hunt/store/huntStore.ts:10`. Move `savedLetters` into
  `@shared/utils/persisted` and consider a `createAlphabetRunStore(key)` factory next to
  `@shared/utils/progression`.
- The A–Z array is written twice in this folder (`HuntScreens.tsx:17`, `huntStore.ts:66`) and in a
  dozen other games; a shared `@shared/constants/alphabet` would serve them all.
- `components/HuntComplete.tsx` is the same thin `GameEnd` wrapper as `ocean-hunt`'s
  `HuntComplete.tsx`, `jungle-spy`'s `JungleComplete.tsx` and others; acceptable since the finale itself
  is shared.

### Oversized / mixed responsibilities

- `components/HuntLevel.tsx` (801 lines): pure board generation (`CONFUSABLE`, `CARD_STYLES`, `SLOTS`,
  tiers, `buildCards`, `reseatCards`, lines 28-287), two presentational helpers (`HypnoRings`,
  `MiniBurst`), and a ~490-line `HuntLevel` (lines 314-801) that mixes intro audio choreography,
  board (re)build effects, tap rules, star-flight measurement and all the markup. Split into
  `constants/board.ts` (pure, testable), a memoised `HuntCard` component, a `useHuntIntro(target)`
  hook and a `StarFlight` component.

### Security

None found. Client-only. The persisted `letter-hunt-progress` is checked in `merge`
(`wholeNumber`, `savedLetters`, `oneOf`). No `innerHTML`, `eval`, URL values, `postMessage` or fetches.

### Other issues noticed

- `components/HuntWin.tsx:88` and `HuntWin.tsx:213`, with `components/HuntLevel.tsx:490-502` — both the
  Next button and the 5.8 s timer call `finishRound` → `advance()`. After the first call the level resets
  and the `CelebrationOverlay` fades out under `AnimatePresence`, but `HuntWin` stays mounted (and
  tappable, its timer still pending) during that exit, so a quick second tap on Next, or Next tapped
  just before 5.8 s, advances again and skips a letter. Not reproduced in a browser; found by reading.
  Guard `finishRound` with a once-per-letter ref and give the overlay's exit `pointerEvents: "none"`.
- `components/HuntLevel.tsx:648-722` — every tap re-renders all ~20 un-memoised `motion.button` cards
  (a correct tap via `setCards`, a wrong tap twice via `setShakeId`), each with an endlessly rotating
  `HypnoRings` `motion.svg`. GAME_DEV's lag rule asks for memoised tiles and `el.animate` shakes.
  Make a memoised `HuntCard` that takes an id and a stable handler, and run the shake with `el.animate`.
- `styles/letter-hunt.css:75` — `.hunt-flying-star` has `filter: drop-shadow(...)` while it flies; GAME_DEV
  says no `filter` on moving things. Use a `text-shadow` or a static glow element.
- `components/HuntScreens.tsx:127` — `hasProgress` uses `currentIndex`, which is shared by both cases, so
  switching to a case with nothing done can still show "Continue · A". Base it on that case's list only.
- `store/huntStore.ts:97-106` — `run` is one session-wide value, not per case, and `setCase` does not
  clear it; after playing ABC, switching to abc and tapping a tile jumps inside the ABC run (built from
  the uppercase completion list). Clear `run` in `setCase`.
- `components/HuntLevel.tsx:480-484` — a wrong (decoy) tap only shakes; the card is not crossed out and
  can be tapped again (GAME_DEV "wrong answers" rule). Low impact because nothing is scored on misses.

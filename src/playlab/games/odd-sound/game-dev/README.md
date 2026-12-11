# Odd Sound Out — developer notes

> Folder: `src/playlab/games/odd-sound/` · Root: `OddSoundGame.tsx` (`export function OddSoundGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the show kit — kit doc: [`../../../shared/kits/show/game-dev/README.md`](../../../shared/kits/show/game-dev/README.md).

## 1. What the child does

"Level 3 Phonics", the hardest of the three shows on Phonics Game Show's stage (same studio,
lit sign, host, title screen and finish card).

- Title screen: "Odd Sound Out" / "Level 3 Phonics", the first round's first three pictures as
  the showcase (ball `b`, cat `c`, bus `b`), "Tap Play to start.".
- A round: four picture cards under the lit sign; the sign shows the letter three of them
  start with. The four pictures are named one by one (each card lifts and turns gold while its
  word is said), then "Which one starts with a different sound?". Taps only count once all of
  that has been heard.
- Right (the odd one): the card goes green, every card shows its first letter on a tag (three
  orange, the odd one green), and the odd word, its first sound and a cheer are said
  ("cat … c … <cheer>"). Then the next round.
- Wrong: that card goes red with a ✕ and shakes; its word and its first sound are said
  ("ball … b"), then "Try again!". A wrong card cannot be tapped again.
- Tapping the letter on the sign (after the ask, before solving) names the four words again.
- Left alone after the ask: the teaching hand taps the odd card (at once the first time in the
  game, then after 10 s without a touch).
- After round 10: the finish card ("N of 10 right first time", 1–3 stars).

One run of **10 rounds** (`ROUNDS` in `constants/rounds.ts`), four pictures each, single first
sounds only (no blends or digraphs). Stars (`starsFor`): 9+ right first time → 3,
6+ → 2, else 1.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                           |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "odd-sound"`, title "Odd Sound Out", `category: "literacy"`, glyph 👂, shown (line 215)                                                                                                                   |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                                                      |
| `src/constants/shelfTitles.ts`                           | "Sounds & Phonics" (literacy), line 43                                                                                                                                                                         |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"odd-sound"` → `@games/odd-sound/OddSoundGame` → `OddSoundGame` (lines 94-95)                                                                                                                                 |
| `src/playlab/shared/constants/howToPlay.ts`              | line 542: "Listen carefully to the names of all four pictures." / "Then tap the one that starts with a different sound."; in `GATED_GAMES` (line 945); not in `LESSON_HOME_GAMES`                              |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"odd-sound": OddSoundIcon` (import line 30, map line 199)                                                                                                                                                     |
| `src/playlab/playlab.css`                                | `@import "./games/odd-sound/styles/odd-sound.css";` (line 50), after the kit's `show.css` (line 48)                                                                                                            |
| `public/games/…`                                         | `public/games/fluent3d/`, `public/games/jungle-spy/animals/`, `public/games/word-photos/` (via `ShowPicture`; the icon uses `fluent3d/soccer_ball.png`, `bus.png`, `bed.png` and `jungle-spy/animals/cat.jpg`) |
| `public/audio/…`                                         | `instructions/odd-sound.mp3`, `instructions/try-again.mp3`, `phonics/<letter>.mp3`, the word clips and cheers, plus the kit's clips                                                                            |

## 3. File map

- `OddSoundGame.tsx` — root: makes the store (`createShowStore("odd-sound-progress", TOTAL_ROUNDS)`), screen router, `useGameSession`, splash / round / done.
- `constants/rounds.ts` — `Round`, `ROUNDS` (10), `TOTAL_ROUNDS`, `oddOf`, `starsFor`, `checkRounds(has)`.
- `components/OddRound.tsx` (241 lines) — one round: name the four, ask, picks, re-hear, hand.
- `components/OddSoundIcon.tsx` — the Library card picture (inline SVG + four photo cards).
- `styles/odd-sound.css` (183 lines) — the round only (`odd-`): sign letter, four cards, red ✕, letter tags.

No `NEW-CLIPS.json` / `HOW-TO-PLAY.json`.

## 4. Architecture

### 4.1 Screen flow

Same as the kit's: `splash ──Play (gate)──> play (index 0..9) ──> done`, Back pill → splash,
Play again → `start()`.

- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop,
onEnter: () => setScreen("splash"), silentScreen: "splash" })`; buckets `"menu"` (splash) and
  `"play"` (play, done); `handlePop("play")` → `done` if `index >= 10`, else `play`.
- `AnimatePresence` without `mode`, `SCREEN_TRANSITION` on each screen.

### 4.2 State

Store: `useOddSoundStore = createShowStore("odd-sound-progress", TOTAL_ROUNDS)`
(`OddSoundGame.tsx:18`). Fields `screen`, `index`, `firstTry`, `best`; actions `setScreen`,
`start`, `solved(first)`. Persist key `odd-sound-progress`, no version, `partialize` →
`{ best }`, `merge` validates `best` as a whole number 0–10 (kit doc 4.2).

Local state in `OddRound` (mounted for the whole run; per-round values are keyed by `index`):

- `speaking: number | null` — index of the card being named (`.odd-card--named`).
- `readyFor: number | null` — round whose names and ask have been heard → `ready`.
- `chosen: string | null`, `wrong: string[]` — the solved card, the red cards.
- `line: { index, text } | null` — the bar's text (the four names by default, then the ask or the pick's line).
- `missed` (ref) — a wrong tap this round; `hearCancel` (ref) — cancel of the last re-hear run.
- `screenRef`, `oddRef` for the hand.

### 4.3 Data model

`constants/rounds.ts`:

- `Round { letter: string; pictures: readonly string[] }` — `letter` is the sound three pictures
  share; `pictures` is the four in the order they sit and are named.
- `ROUNDS`: 10 rounds — b, c, p, m, s, t, h, l, n, j. The odd picture sits in places 1-4 across
  the run (for example `["ball", "cat", "bus", "bed"]`, odd `cat` in place 2).
- `oddOf(r)` — the only picture whose first letter is not `r.letter` (derived from spelling, so a
  word must start with its sound's letter).
- `starsFor(firstTry)` — 3 if `>= TOTAL_ROUNDS - 1` (9), 2 if `>= ceil(TOTAL_ROUNDS * 0.6)` (6), else 1.
- `checkRounds(has)` (`rounds.ts:55`) — four pictures, exactly one odd, no repeats, every
  picture recorded (`wordClip`), `phonics-<letter>` in the manifest, and the odd picture visiting
  all four places. It does not check `instr-odd-sound` or the odd picture's own first sound.
  No code calls it: run it by hand after editing `ROUNDS` and expect `[]`.
- Showcase = `ROUNDS[0].pictures.slice(0, 3)` with their first letters; finish rain = the first two
  pictures of rounds 1-3 (`OddSoundGame.tsx:21-22`).

### 4.4 Component tree

```
OddSoundGame
└─ GameStage > div.pgs-root.odd-root > AnimatePresence
   ├─ ShowSplash (title "Odd Sound Out", level "Level 3 Phonics", showcase, best, total 10, gate(start))
   ├─ FirstPlayHand (pass-through) > OddRound (index, onSolved, onBack, onExitPortal)
   │  └─ div.pgs-screen.odd-screen
   │     ├─ ShowStage · NavPillButton "Back" · button.pgs-leave "Back to Games"
   │     ├─ ShowGuideBar (index, total, solved, text)
   │     ├─ motion.div.odd-board (key = index)
   │     │  ├─ LitSign.odd-sign > button.odd-hear (the letter; tap = name the four again)
   │     │  └─ ul.odd-pictures > li > button.odd-card[--named|--right|--wrong]
   │     │                      (ShowPicture, span.odd-tag[--odd] once solved)
   │     └─ ShowHand (show = idle, resetKey = handKey, root, target = oddRef)
   └─ ShowDone (rain, firstTry, total, stars, onAgain = start)
```

### 4.5 Shared code used

- Show kit: `createShowStore`, `ShowSplash`, `ShowDone`, `ShowStage`, `LitSign`, `ShowPicture`,
  `ShowGuideBar`, `ShowHand`, `lineText`, and the kit's `pgs-` CSS.
- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useHowToPlay().gate`.
- `useIdleHand` (hand), `FirstPlayHand` (pass-through).
- `playSequenceChecked` — names the four with a per-clip callback (lifts each card);
  `useAfterVoice().thenAfter` — right line → `onSolved`; `playSequence` for wrong taps.
- `wordClip`, `cheerFor`, `clipText`, `stopVoice`; SFX click / correct / incorrect; `NavPillButton`.

## 5. Round lifecycle

`OddRound.tsx`:

1. **Name the four** (effect, lines 104-113): after 500 ms, `nameAll([ASK], () =>
setReadyFor(index))`. `nameAll` (lines 68-90) plays the four word clips and then `ASK`
   (`"instr-odd-sound"`) with `NAME_GAP_MS = 550` between them through `playSequenceChecked`;
   its callback sets `speaking` to the card being named and switches the bar to the ask when the
   ask starts. It returns a cancel (an `alive` flag) used when the round changes.
2. **Ready**: when the sequence ends, the bar shows the ask and `ready` is true.
3. **Hand**: `handKey = "${index}-${wrong.length}"`; `idle = useIdleHand(ready && !solved &&
speaking === null, handKey)`; `ShowHand` taps the odd card. No glow in this game.
4. **Re-hear**: tapping `.odd-hear` (only when `ready && !solved`) cancels the previous re-hear
   (`hearCancel`) and runs `nameAll([], …)`.
5. **Pick** — `pick(picture)` (lines 115-145), ignored until `ready`, after solving, or on a red card.
   - Wrong: `missed = true`, add to `wrong`, `playIncorrectSound()`, `playSequence([word,
"phonics-<first letter>", "instr-try-again"], 300)`, bar line set.
   - Right: `chosen`, `playCorrectSound()`, letter tags appear, `thenAfter([word,
"phonics-<first letter>", cheerFor(index + 11)], …, 400)` → reset `chosen`/`wrong`/`missed`,
     `onSolved(firstTap)`.
6. The store's `solved` moves to the next round (the board is keyed by `index`) or opens `done`
   after round 10 and saves `best`.
7. Back pill → `stopVoice()` + `setScreen("splash")`.

## 6. Lessons (split games only)

Not applicable — the game is not split and does not read `useGameLesson()`.

## 7. Audio

All ids are in `src/playlab/shared/audio/manifest.json` and recorded:

- `instr-odd-sound` — "Which one starts with a different sound?" (`public/audio/instructions/odd-sound.mp3`, manifest line 8095).
- `phonics-<letter>` — first sounds (all 26 are in the manifest).
- `instr-try-again`; word clips from `wordClip(picture)`; cheers `cheerFor(index + 11)`.
- Kit: `instr-tap-play`, `brick-sound-all`.
- Bar text from `clipText` / `lineText` (the four names fall back to the raw word if a clip has no text).
- SFX: click, correct, incorrect. Music from `useGameSession`.
- Unrecorded clips: none.

## 8. Styling and layout

- `styles/odd-sound.css`, prefix `odd-` (grepped: unique to this game). The root is also
  `.pgs-root`, so everything outside the round is the kit's (`pgs` container units). `.odd-root`
  itself has no rules.
- `.odd-board` (z-index 2) column: sign above, a 4-column grid of cards below.
  `.odd-card` `min(27cqh, 17cqw)` square, colours via `--odd-rim` / `--odd-lip`;
  `--named` lifts (`translate`) and turns gold; `--right` green; `--wrong` red with a `::after`
  ✕ badge and `odd-shake` (translate keyframes). `.odd-tag` letter tags hang under each card.
- Sideways phone (`@container pgs (max-height: 520px) and (min-aspect-ratio: 3 / 2)`): sign beside
  the cards, still 4 columns, cards `min(30cqh, 15cqw)`. Upright (`orientation: portrait`):
  a 2×2 grid with a bigger row gap for the tags, cards `min(38cqw, 23cqh)`.

## 9. How to extend

- **Add or change a round**: edit `ROUNDS` in `constants/rounds.ts`. Four pictures, exactly one
  whose spelling does not start with `letter`; use single first sounds whose letter matches the
  sound (`oddOf` and the said sound both use `picture[0]`, so "knot" or "city" would break the
  lesson); every picture needs a `wordClip` and a picture for `ShowPicture`. Move the odd one
  between places. Then run `checkRounds(has)` by hand (nothing calls it today) and expect `[]`.
- **Three or five pictures**: `checkRounds` requires 4, and the CSS grid is 4 columns (2×2 upright);
  change both.
- **Timings**: `NAME_GAP_MS` (550), the 500 ms start delay, the 300 ms / 400 ms gaps in `pick`.
- **Stars**: `starsFor` in `rounds.ts`.
- **Keep in sync**: `ROUNDS` ↔ `checkRounds` ↔ manifest ↔ `howToPlay.ts` ↔ showcase/rain
  slices ↔ `OddSoundIcon` (ball, cat, bus, bed).

## 10. Gotchas

- The odd picture is found by spelling (`p[0] !== r.letter`), not by sound. A word whose first
  letter is not its first sound would be marked wrong silently.
- The sign's letter is shown from the start on purpose (a comment in `OddRound.tsx` says the user
  wants the main letter on show, never a blank).
- `nameAll` returns a cancel; the re-hear keeps the last one in `hearCancel` and the round-change
  effect clears it, so an old run cannot move cards on the next round.
- Back to Games plays the click sound twice (see 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/odd-sound/constants/rounds.ts:55` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:18 Round`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/odd-sound/components/OddRound.tsx:170-182` · `src/playlab/games/phonics-show/components/QuestionScreen.tsx:141-153` · `src/playlab/games/sound-show/components/RoundScreen.tsx:145-157`
- 10 lines, 3 copies: `src/playlab/games/odd-sound/OddSoundGame.tsx:91-103` · `src/playlab/games/phonics-show/PhonicsShowGame.tsx:91-103` · `src/playlab/games/sound-show/SoundShowGame.tsx:92-104`
- 13 lines, 2 copies: `src/playlab/games/odd-sound/OddSoundGame.tsx:45-62,56-68,76-88,92-104` · `src/playlab/games/sound-show/SoundShowGame.tsx:46-63,57-69,77-89,93-105`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/odd-sound/OddSoundGame.tsx:88` — `<FirstPlayHand on={index === 0}>` is a
  pass-through that ignores `on` (`src/playlab/shared/hooks/useIdleHand.ts:42-44`). Remove it. Low.
- `src/playlab/games/odd-sound/OddSoundGame.tsx:24` — orphaned doc comment ("Screens cross-fade …")
  with no code under it. Low.
- `src/playlab/games/odd-sound/components/OddRound.tsx:43-45` — the comment says the hand comes
  after "7 s, or a moment on the run's first round — see FirstPlayHand"; the real wait is
  `IDLE_HAND_MS` (10 s) with an instant first hint, and `FirstPlayHand` does nothing. Update the
  comment. Low.
- `src/playlab/games/odd-sound/styles/odd-sound.css:146` — the sideways header says "a two-by-two
  grid" but the rule under it sets 4 columns (line 158). Fix the comment. Low.
- `src/playlab/games/odd-sound/constants/rounds.ts:55` — `checkRounds` has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test. It also
  skips `instr-odd-sound` and the odd picture's own `phonics-<letter>`; add both. Low.

### Duplication

- `src/playlab/games/odd-sound/OddSoundGame.tsx:40-115` — the same root as phonics-show and
  sound-show; a kit `ShowShell` would hold it once (see the kit doc). Medium.
- `src/playlab/games/odd-sound/components/OddRound.tsx:157-183` — the round chrome (Back pill,
  `pgs-leave`, guide bar) copied from the other two show games. Low.
- `src/playlab/games/odd-sound/OddSoundGame.tsx:61-64` — `exitPortal` re-implements
  `useLeaveGame()` plus a second click sound. Low.

### Oversized / mixed responsibilities

None found (the round component is about 190 lines; the voice chain is already in `nameAll`).

### Security

None found (client-only; the saved `best` is validated in the kit store's `merge`).

### Other issues noticed

- `src/playlab/games/odd-sound/OddSoundGame.tsx:61-64` with `components/OddRound.tsx:173-176` and
  `src/playlab/shared/kits/show/components/ShowScreens.tsx:55-58` — Back to Games plays
  `playClickSound()` twice. Low.

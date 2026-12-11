# Sound Show — developer notes

> Folder: `src/playlab/games/sound-show/` · Root: `SoundShowGame.tsx` (`export function SoundShowGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the show kit — kit doc: [`../../../shared/kits/show/game-dev/README.md`](../../../shared/kits/show/game-dev/README.md).

## 1. What the child does

"Level 1 Phonics", the toddlers' show on Phonics Game Show's stage (same studio, lit sign,
host, title screen and finish card).

- Title screen: "Sound Show" / "Level 1 Phonics", three showcase cards (sun `s`, mouse `m`,
  bus `b`), "Tap Play to start.".
- A round has two steps:
  - **Teach**: one big lowercase letter on the lit sign, pulsing, while its sound is said twice
    with a pause ("sss … sss"). Nothing else is on the stage.
  - **Ask**: two or three picture cards rise below and "Find something that starts with sss!"
    is said. Taps only count once the whole ask has been heard.
- Right picture: green card with a tick, "s … sun … <cheer>", then the next letter.
- Wrong picture: its own name is said and it dims (grey, a small nudge, no red, no ✕), then
  "Try again!", and the right picture starts to glow. A dimmed card cannot be tapped again.
- Left alone: the teaching hand taps the right picture (at once the first time in the game,
  then after 10 s without a touch) and the right card glows; after a full 10 s still the ask is
  said again (`AskAgain`). Tapping the letter says its sound again at any time.
- After round 10: the finish card ("You know your first sounds!", "N of 10 right first time",
  1–3 stars).

One run of **10 rounds** (`ROUNDS` in `constants/rounds.ts`): rounds 1–5 offer 2 pictures,
rounds 6–10 offer 3. Letters in order: s, m, b, d, c, h, f, l, n, p. Stars (`starsFor`):
8+ right first time → 3, 5+ → 2, else 1.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "sound-show"`, title "Sound Show", `category: "literacy"`, glyph 🔤, shown (line 206)                                                                                               |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                                |
| `src/constants/shelfTitles.ts`                           | "Sounds & Phonics" (literacy), line 43                                                                                                                                                   |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"sound-show"` → `@games/sound-show/SoundShowGame` → `SoundShowGame` (line 91)                                                                                                           |
| `src/playlab/shared/constants/howToPlay.ts`              | line 690: "Listen to the letter sound on the big sign." / "Then tap the picture that starts with that sound."; in `GATED_GAMES` (line 973); not in `LESSON_HOME_GAMES`                   |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"sound-show": SoundShowIcon` (import line 29, map line 198)                                                                                                                             |
| `src/playlab/playlab.css`                                | `@import "./games/sound-show/styles/sound-show.css";` (line 49), right after the kit's `show.css` (line 48)                                                                              |
| `public/games/…`                                         | `public/games/fluent3d/`, `public/games/jungle-spy/animals/`, `public/games/word-photos/` (via `ShowPicture`)                                                                            |
| `public/audio/…`                                         | `instructions/find-starts-with.mp3`, `instructions/try-again.mp3`, `phonics/<letter>.mp3`, the word clips, cheers, plus the kit's `instructions/tap-play.mp3` and `bricks/sound-all.mp3` |

## 3. File map

- `SoundShowGame.tsx` — root: makes the store (`createShowStore("sound-show-progress", TOTAL_ROUNDS)`), screen router, `useGameSession`, splash / round / done.
- `constants/rounds.ts` — `Round`, `ROUNDS` (10), `TOTAL_ROUNDS`, `answerOf`, `askLines`, `starsFor`, `checkRounds(has)`.
- `components/RoundScreen.tsx` (263 lines) — one round: teach → ask phases, picks, hint glow, the `AskAgain` helper.
- `components/SoundShowIcon.tsx` — the Library card picture (inline SVG + Fluent sun and cup).
- `styles/sound-show.css` (197 lines) — the round only (`snd-`): big letter, picture cards, tick, glow.

No `NEW-CLIPS.json` / `HOW-TO-PLAY.json` (every line was already recorded).

## 4. Architecture

### 4.1 Screen flow

Same as the kit's: `splash ──Play (gate)──> play (index 0..9) ──> done`, Back pill → splash,
Play again → `start()`.

- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop,
onEnter: () => setScreen("splash"), silentScreen: "splash" })`; buckets `"menu"` (splash)
  and `"play"` (play, done); `handlePop("play")` → `done` if `index >= 10`, else `play`.
- `AnimatePresence` without `mode`, `SCREEN_TRANSITION` on each screen.

### 4.2 State

Store: `useSoundShowStore = createShowStore("sound-show-progress", TOTAL_ROUNDS)`
(`SoundShowGame.tsx:18`). Fields `screen`, `index`, `firstTry`, `best`; actions `setScreen`,
`start`, `solved(first)`. Persist key `sound-show-progress`, no version, `partialize` →
`{ best }`, `merge` validates `best` as a whole number 0–10 (kit doc 4.2).

Local state in `RoundScreen` (mounted for the whole run; per-round values are keyed by `index`
so a new round starts clean):

- `askedFor: number | null` — round whose pictures are out → `phase = askedFor === index ? "ask" : "teach"`.
- `readyFor: number | null` — round whose ask has been heard in full → `ready`; taps count from here.
- `chosen: string | null`, `wrong: string[]` — the right card being celebrated, the dimmed cards.
- `line: { index, text } | null` — the bar's text after a pick.
- `missed` (ref) — a wrong tap this round; `screenRef`, `answerRef` for the hand.
- `AskAgain` keeps its own `touches` counter (window `pointerdown`).

### 4.3 Data model

`constants/rounds.ts`:

- `Round { letter: string; pictures: readonly string[] }` — exactly one picture starts with `letter`.
- `ROUNDS`: 10 rounds — s [cup, sun], m [mouse, hat], b [egg, bus], d [dog, juice], c [lion, cat],
  h [nest, hat, fox], f [penguin, sun, fox], l [lion, cup, tie], n [whale, nest, dog],
  p [mouse, egg, penguin]. Wrong pictures are chosen by hand so none starts with the sound;
  the right one moves between places.
- `answerOf(r)` — the picture whose first letter is `r.letter` (derived).
- `askLines(r)` — `["instr-find-starts-with", "phonics-<letter>"]`.
- `starsFor(firstTry)` — 3 if `>= 8`, 2 if `>= 5`, else 1.
- `checkRounds(has)` (`rounds.ts:55`) — exactly one right picture, every picture recorded
  (`wordClip`), the sound and both ask clips in the manifest, and the right picture not always in
  the same place. No code calls it: run it by hand after editing `ROUNDS` and expect `[]`.
- Showcase = the first three rounds' right pictures and letters; finish rain = the first six
  rounds' right pictures (`SoundShowGame.tsx:21-22`).

### 4.4 Component tree

```
SoundShowGame
└─ GameStage > div.pgs-root.snd-root > AnimatePresence
   ├─ ShowSplash (title "Sound Show", level "Level 1 Phonics", showcase, best, total 10, gate(start))
   ├─ FirstPlayHand (pass-through) > RoundScreen (index, onSolved, onBack, onExitPortal)
   │  └─ div.pgs-screen.snd-screen
   │     ├─ ShowStage · NavPillButton "Back" · button.pgs-leave "Back to Games"
   │     ├─ ShowGuideBar (index, total, solved, text)
   │     ├─ AskAgain (armed, resetKey, lines, onAsk)  ← renders nothing
   │     ├─ div.snd-board (key = index)
   │     │  ├─ motion.div > LitSign.snd-sign > button.snd-letter[.snd-letter--teach]
   │     │  └─ (phase "ask") ul.snd-pictures.snd-pictures--N > motion.li > button.snd-card
   │     │                   (ShowPicture, span.snd-tick when right)
   │     └─ ShowHand (show = idle, resetKey = handKey, root, target = answerRef)
   └─ ShowDone (rain, firstTry, total, stars, onAgain = start)
```

### 4.5 Shared code used

- Show kit: `createShowStore`, `ShowSplash`, `ShowDone`, `ShowStage`, `LitSign`, `ShowPicture`,
  `ShowGuideBar`, `ShowHand`, `lineText`, and the kit's `pgs-` CSS.
- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useHowToPlay().gate`.
- `useIdleHand`, `IDLE_HAND_MS` (for `AskAgain`), `FirstPlayHand` (pass-through).
- `useAfterVoice().thenAfter` — chains teach → ask → ready, and the right line → `onSolved`.
- `wordClip`, `cheerFor`, `clipText`, `playClip`, `playSequence`, `stopVoice`; SFX click /
  correct / incorrect; `NavPillButton`.

## 5. Round lifecycle

`RoundScreen.tsx`:

1. **Teach** (effect, lines 77-89): after `TEACH_DELAY_MS = 600`, `thenAfter([sound, sound], …,
TEACH_GAP_MS = 700)` says the letter sound twice; the letter has `.snd-letter--teach` (pulse).
   The bar shows "s … s".
2. **Ask**: when both sounds end, `askedFor = index` (phase `"ask"`, the cards rise, 0.18 s
   apart) and `thenAfter(askLines(round), () => setReadyFor(index), 500)` says "Find something
   that starts with sss". When it has ended, `ready` is true.
3. **Hand and glow**: `handKey = "${index}-${wrong.length}"`; `idle = useIdleHand(ready &&
!chosen, handKey)`; `hint = !chosen && (idle || wrong.length > 0)` glows the right card;
   `ShowHand` taps it.
4. **Ask again**: `AskAgain` (lines 232-263) arms with `ready && !chosen`; after
   `IDLE_HAND_MS` (10 s) with no `pointerdown` anywhere and no new `resetKey`, it puts the ask on
   the bar and `playSequence(askLines, 200)`. It has its own clock so the line is never repeated
   right after it was heard (the hand's first hint is instant).
5. **Pick** — `pick(picture)` (lines 96-126), ignored until `ready`, while `chosen`, or for a
   dimmed card.
   - Wrong: `missed = true`, add to `wrong`, `playIncorrectSound()`, `playSequence([word,
"instr-try-again"], 250)`, bar line set.
   - Right: `chosen`, `playCorrectSound()`, `thenAfter([sound, word, cheerFor(index + 3)], …, 450)`
     → reset `chosen`/`wrong`/`missed`, `onSolved(firstTap)`.
6. The store's `solved` moves to the next round (the board is keyed by `index`, so it remounts
   and the teach step starts again) or opens `done` after round 10 and saves `best`.
7. Back pill → `stopVoice()` + `setScreen("splash")`.

## 6. Lessons (split games only)

Not applicable — the game is not split and does not read `useGameLesson()`.

## 7. Audio

All ids are in `src/playlab/shared/audio/manifest.json` and recorded:

- `phonics-<letter>` — letter sounds (`public/audio/phonics/<letter>.mp3`).
- `instr-find-starts-with` — "Find something that starts with" (`public/audio/instructions/find-starts-with.mp3`).
- `instr-try-again` — "Try again!".
- Word clips from `wordClip(picture)`.
- Cheers `cheerFor(index + 3)`.
- Kit: `instr-tap-play`, `brick-sound-all`.
- Bar text from `clipText` / `lineText`.
- SFX: click, correct, incorrect. Music from `useGameSession`.
- Unrecorded clips: none.

## 8. Styling and layout

- `styles/sound-show.css`, prefix `snd-` (grepped: unique to this file). The root is also
  `.pgs-root`, so the studio, sign, splash, pills, progress keys and finish card are the kit's
  (`pgs` container units). `.snd-root` itself has no rules.
- `.snd-board` (z-index 2) column: sign above, pictures below. `.snd-letter` 26cqh font.
  `.snd-card` white card with a lip; `--right` green + `.snd-tick`; `--wrong` `grayscale(0.8)`
  filter + `snd-nudge`; `--hint` `snd-glow` (infinite). `.snd-letter--teach` pulses with `scale`.
- Overrides use two classes (`.snd-screen.pgs-screen`, `.snd-sign .pgs-sign-screen`) to beat the
  kit's rules.
- Sideways phone (`@container pgs (max-height: 520px) and (min-aspect-ratio: 3 / 2)`): the
  pictures move beside the sign, letter 34cqh, cards 30cqh (min 64px). Upright
  (`orientation: portrait`): smaller letter, cards `min(38cqw, 24cqh)` (two) or
  `min(27cqw, 20cqh)` (three, `.snd-pictures--3`).

## 9. How to extend

- **Add or change a round**: edit `ROUNDS` in `constants/rounds.ts`. Exactly one picture must
  start with `letter`; every picture needs a `wordClip` and a picture (`ShowPicture`); the letter
  needs `phonics-<letter>`. Keep the right picture moving between places. Then run
  `checkRounds(has)` by hand (nothing calls it today) and expect `[]`.
- **Four pictures**: add a `.snd-pictures--4` width rule in `sound-show.css` (only `--3` has one).
- **Timings**: `TEACH_DELAY_MS`, `TEACH_GAP_MS`, the 500 ms and 450 ms gaps in `RoundScreen.tsx`.
  `AskAgain` and the hand use the shared `IDLE_HAND_MS`; do not change it per game.
- **Stars**: `starsFor` in `rounds.ts`.
- **A new voice line**: manifest entry + MP3, text via `clipText`.
- **Keep in sync**: `ROUNDS` ↔ `checkRounds` ↔ manifest ↔ `howToPlay.ts` ↔ showcase/rain
  slices ↔ `SoundShowIcon` (sun + cup).

## 10. Gotchas

- Taps before the ask has ended are ignored on purpose (`ready`), so a toddler tapping early
  never skips the question. A test that taps at once will see nothing happen.
- The glow appears with the hand (`idle`) and after any miss; it is not a separate timer.
- `AskAgain` listens to `pointerdown` on `window` in the capture phase; any touch, even on the
  Back pill, restarts its 10 s.
- Wrong cards use `filter: grayscale(0.8)` with a short `snd-nudge` animation; the filter is on a
  card that moves briefly (against the GAME_DEV "no filter on moving things" rule, low impact).
- Back to Games plays the click sound twice (see 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/sound-show/constants/rounds.ts:55` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:15 Round`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/odd-sound/components/OddRound.tsx:170-182` · `src/playlab/games/phonics-show/components/QuestionScreen.tsx:141-153` · `src/playlab/games/sound-show/components/RoundScreen.tsx:145-157`
- 10 lines, 3 copies: `src/playlab/games/odd-sound/OddSoundGame.tsx:91-103` · `src/playlab/games/phonics-show/PhonicsShowGame.tsx:91-103` · `src/playlab/games/sound-show/SoundShowGame.tsx:92-104`
- 13 lines, 2 copies: `src/playlab/games/odd-sound/OddSoundGame.tsx:45-62,56-68,76-88,92-104` · `src/playlab/games/sound-show/SoundShowGame.tsx:46-63,57-69,77-89,93-105`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/sound-show/SoundShowGame.tsx:89` — `<FirstPlayHand on={index === 0}>` is a
  pass-through that ignores `on` (`src/playlab/shared/hooks/useIdleHand.ts:42-44`). Remove it. Low.
- `src/playlab/games/sound-show/SoundShowGame.tsx:24` — orphaned doc comment ("Screens
  cross-fade …") with no code under it. Low.
- `src/playlab/games/sound-show/constants/rounds.ts:55` — `checkRounds` has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test. Low.

### Duplication

- `src/playlab/games/sound-show/SoundShowGame.tsx:41-116` — the same root as phonics-show and
  odd-sound; a kit `ShowShell` would hold it once (see the kit doc). Medium.
- `src/playlab/games/sound-show/components/RoundScreen.tsx:132-158` — the round chrome (Back pill,
  `pgs-leave`, guide bar) copied from the other two show games. Low.
- `src/playlab/games/sound-show/components/RoundScreen.tsx:232-263` — `AskAgain` re-implements
  `useIdleHand`'s touch-reset clock (window `pointerdown` counter + timeout) only to skip the
  instant first hint. A `useIdleTimer(armed, resetKey, ms)` in `shared/hooks` could serve both.
  Low.
- `src/playlab/games/sound-show/SoundShowGame.tsx:62-65` — `exitPortal` re-implements
  `useLeaveGame()` plus a second click sound. Low.

### Oversized / mixed responsibilities

- `src/playlab/games/sound-show/components/RoundScreen.tsx:52-224` — one 170-line component holds
  the teach/ask voice chain, the pick rules, the bar text and the markup. Acceptable at this size;
  if it grows, move the voice chain into a `useTeachThenAsk(round)` hook. Low.

### Security

None found (client-only; the saved `best` is validated in the kit store's `merge`).

### Other issues noticed

- `src/playlab/games/sound-show/SoundShowGame.tsx:62-65` with `components/RoundScreen.tsx:148-151`
  and `src/playlab/shared/kits/show/components/ShowScreens.tsx:55-58` — Back to Games plays
  `playClickSound()` twice. Low.

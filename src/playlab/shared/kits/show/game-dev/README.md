# Show kit (phonics game-show stage) — developer notes

> Folder: `src/playlab/shared/kits/show/` · Root: none (a kit). Entry points: `components/ShowScreens.tsx` (`ShowSplash`, `ShowDone`), `components/ShowStage.tsx` (`ShowStage`, `LitSign`, `ShowPicture`), `components/ShowGuide.tsx` (`ShowGuideBar`, `ShowHand`, `lineText`), `store/showStore.ts` (`createShowStore`, `useShowStore`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the kit. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

The kit is the "TV game show" studio that three phonics games share. It does not hold any
round logic itself; each game brings its own question/round screen. What the kit gives:

- **The studio** (`ShowStage`): Blend & Seek's calm classroom (`ClassroomScene calm`), Rainbow
  Shapes' bunting along the top, red curtains at both sides and a soft spotlight. Nothing moves.
- **The lit sign** (`LitSign`): a deep-blue screen in a gold frame with bulbs. The title sits on
  it on the splash; during play a game puts its picture or letter on it.
- **The title screen** (`ShowSplash`): the game title and its level ("Level 2 Phonics") on the
  sign, three showcase cards (picture + letter), "Best so far: N / total" once a run has been
  finished, a big Play button, the Back to Games pill, and the host (Key Quest's `Teacher`)
  saying "Tap Play to start." (`instr-tap-play`).
- **The finish screen** (`ShowDone`): an orange stage, finale rain of pictures, a card with
  "You know your first sounds!" (`brick-sound-all`), "N of M right first time", 1–3 stars,
  Play again and Back to Games.
- **The guide bar** (`ShowGuideBar`): the shared `GuideBar` at the top centre, holding one
  small key per question in two rows (done = green, current = pink) and the line being said.
- **The teaching hand** (`ShowHand`): taps the right answer when the round asks for it.
- **The run store** (`createShowStore`): question index, first-tap score, best score saved.

Games built on the kit (grepped `src/playlab/games`, `GamePlayer.tsx`, `GameSceneIcons.tsx`,
`games.ts`; the kit has no `series.tsx` and no series cards):

| Game id        | Title             | Level           | Questions | Round component                                    |
| -------------- | ----------------- | --------------- | --------- | -------------------------------------------------- |
| `phonics-show` | Phonics Game Show | Level 2 Phonics | 15        | `games/phonics-show/components/QuestionScreen.tsx` |
| `sound-show`   | Sound Show        | Level 1 Phonics | 10        | `games/sound-show/components/RoundScreen.tsx`      |
| `odd-sound`    | Odd Sound Out     | Level 3 Phonics | 10        | `games/odd-sound/components/OddRound.tsx`          |

All three sit together on the "Sounds & Phonics" shelf (`src/constants/shelfTitles.ts:43`).
Per-game docs: `src/playlab/games/<id>/game-dev/README.md`.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | no kit card; the three games have their own cards (lines 197, 206, 215)                                                                                                         |
| `src/constants/gameLessons.ts`                           | none of the three is split                                                                                                                                                      |
| `src/constants/shelfTitles.ts`                           | "Sounds & Phonics" (literacy), line 43                                                                                                                                          |
| `src/features/super-admin/library/GamePlayer.tsx`        | each game is loaded by its own root (lines 88–96); the kit is never loaded directly                                                                                             |
| `src/playlab/shared/constants/howToPlay.ts`              | each game has its own steps; all three are in `GATED_GAMES` (the How to Play card opens from `ShowSplash`'s Play via `gate(start)`); none in `LESSON_HOME_GAMES`                |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | each game's own icon (lines 28–30, 197–199)                                                                                                                                     |
| `src/playlab/playlab.css`                                | `@import "./shared/kits/show/styles/show.css";` (line 48), before the two game sheets that build on it (lines 49–50)                                                            |
| `public/games/…`                                         | none of its own; pictures from `public/games/fluent3d/` (`fluentSrc`) and animal photos from `public/games/jungle-spy/animals/` and `public/games/word-photos/` (`animalPhoto`) |
| `public/audio/…`                                         | `instructions/tap-play.mp3`, `bricks/sound-all.mp3`; the games add their own                                                                                                    |

## 3. File map

- `components/ShowStage.tsx` — `ShowStage` (memoised studio backdrop), `LitSign` (the sign frame, children on its screen), `ShowPicture` (a word's photo or Fluent picture as `<img class="pgs-pic">`).
- `components/ShowScreens.tsx` (203 lines) — `ShowSplash` and `ShowDone`, plus the `Showcase` type.
- `components/ShowGuide.tsx` — `lineText(ids)` (bar text from clip ids), `ShowGuideBar` (progress keys + line in the shared `GuideBar`), `ShowHand` (measures a target and mounts `TeachingHand`).
- `store/showStore.ts` — `ShowScreen`, `ShowState`, `createShowStore(name, total)` and `useShowStore` (Phonics Game Show's own store instance, see 11).
- `styles/show.css` (682 lines) — every `pgs-` rule: the studio, sign, splash, host, round chrome, progress keys, Phonics Game Show's question board (`.pgs-board`, `.pgs-option`, `.pgs-tick`), finish card, and three container queries.

There are no `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/` files in the kit.

## 4. Architecture

### 4.1 Screen flow

The kit gives the screens and the store; each game root wires the router itself (the three
roots are near copies, see 11).

```
splash (ShowSplash) ──Play──> How to Play card (gate) ──> start()
   ^                                                         |
   |  Back pill (round)                                      v
   +──────────────── play (game's round screen, index 0..total-1)
                                                             | solved() on the last
                                                             v
                     done (ShowDone) ── Play again ──> start()
```

- `screen` lives in the store (`"splash" | "play" | "done"`).
- Each root calls `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop,
onEnter: () => setScreen("splash"), silentScreen: "splash" })`. Buckets: `"menu"` for the
  splash, `"play"` for play and done. `handlePop("menu")` → splash; `handlePop("play")` →
  `done` if `index >= total`, else `play`.
- Screens cross-fade in `AnimatePresence` (no `mode`) with `SCREEN_TRANSITION`, whose exit sets
  `pointerEvents: "none"` (`src/playlab/shared/constants/transitions.ts:20`).

### 4.2 State

`store/showStore.ts`, `createShowStore(name, total)` (zustand + `persist`):

- `screen: ShowScreen` — `"splash" | "play" | "done"`.
- `index: number` — 0-based question; reaches `total` when the run ends.
- `firstTry: number` — questions answered right at the first tap this run.
- `best: number` — best `firstTry` ever; the only persisted field.
- `setScreen(s)` — set the screen.
- `start()` — `screen: "play", index: 0, firstTry: 0`.
- `solved(first)` — ignored unless `screen === "play"` (a late timer after Back cannot count);
  adds 1 to `firstTry` when `first`; moves `index` on; on the last question sets
  `screen: "done"` and `best = max(best, firstTry)`.

Persist: key = `name` (`phonics-show-progress`, `sound-show-progress`, `odd-sound-progress`),
no `version`, `partialize` → `{ best }`, `merge` → `best: wholeNumber(asRecord(p)?.best, 0, total, 0)`
(`@shared/utils/persisted`), so a stale or broken save becomes 0.

`useShowStore` (`showStore.ts:65`) is a ready-made instance for Phonics Game Show:
`createShowStore("phonics-show-progress", TOTAL_QUESTIONS)`. Sound Show and Odd Sound Out
make their own in their roots.

Local state that matters lives in each game's round component (chosen / wrong / line /
ready); `ShowHand` keeps the measured tap point keyed by `resetKey`.

### 4.3 Data model

The kit has no level data. It only needs, from a game:

- `Showcase[]` — `{ word, letter }` for the three title cards.
- `rain: string[]` — words whose pictures rain on the finish screen.
- `total`, `best`, `firstTry`, `stars` (each game has its own `starsFor(firstTry)`).
- A word is shown by `ShowPicture({ word })`: `animalPhoto(word) ?? fluentSrc(word)`; it
  renders nothing if neither exists.

Phonics Game Show's 15 questions live in `src/playlab/shared/art/phonics-show/questions.ts`
(moved to `shared/` only because `useShowStore` in this kit needs `TOTAL_QUESTIONS`). Sound
Show and Odd Sound Out keep their data in their own `constants/rounds.ts`. Each data file has a
self-check (`checkQuestions(has)` / `checkRounds(has)`) that no code calls: today it must be
run by hand (see the game docs).

### 4.4 Component tree

```
<Game root>  (PhonicsShowGame / SoundShowGame / OddSoundGame)
└─ GameStage
   └─ div.pgs-root [.snd-root | .odd-root]       ← container "pgs"
      └─ AnimatePresence
         ├─ ShowSplash (title, level, showcase, best, total, onStart, onExitPortal)
         │  ├─ ShowStage (ClassroomScene calm, spot, Bunting, curtains)
         │  ├─ NavPillButton "Back to Games" (pinned)
         │  ├─ LitSign.pgs-sign--title > h1 + level
         │  ├─ .pgs-splash-row > .pgs-splash-card × 3 (ShowPicture + letter)
         │  ├─ p.pgs-best (when best > 0) · button.pgs-play
         │  └─ .pgs-host > Teacher (say = clipText("instr-tap-play"))
         ├─ <game round screen> (index, onSolved, onBack, onExitPortal)
         │  └─ div.pgs-screen
         │     ├─ ShowStage · NavPillButton "Back" · button.pgs-leave.pl-exit-pill "Back to Games"
         │     ├─ ShowGuideBar (index, total, solved, text)
         │     ├─ <board: LitSign + answers>
         │     └─ ShowHand (show, resetKey, root, target)
         └─ ShowDone (rain, firstTry, total, stars, onAgain, onExitPortal)
            ├─ ShowStage · FinaleRain (cast = .jf-cast > ShowPicture)
            ├─ NavPillButton "Back to Games"
            └─ .pgs-done-card: title, "N of M right first time", StarRow, Play again, Back to Games
```

### 4.5 Shared code used

- `ClassroomScene` (`@shared/worlds/ClassroomScene`) with `calm`; `Bunting` (`@shared/worlds/SceneDecor`).
- `Teacher` (`@shared/art/Teacher`) as the host on the splash.
- `animalPhoto` (`@shared/art/PictureArt`), `fluentSrc` (`@shared/constants/fluent3d`).
- `FinaleRain`, `useFinaleCheer` from the puzzles kit (`@shared/kits/puzzles/components/Cheer`),
  and its `.jf-cast` class for the rain cast.
- `GuideBar` (`@shared/components/game/GuideBar`), `TeachingHand` (`@shared/components/game/TeachingHand`).
- `NavPillButton`, `StarRow` (`@shared/components/ui/*`).
- `useSayOnEnter` (splash line), `clipText`, `playClickSound`.
- `wholeNumber`, `asRecord` (`@shared/utils/persisted`) in the store's `merge`.
- The games add `useGameSession`, `useHowToPlay().gate`, `useIdleHand`, `useAfterVoice`,
  `wordClip`, `cheerFor`.

## 5. Round lifecycle

The kit does not run rounds. What it guarantees around them:

1. Play on the splash runs `gate(start)`: the How to Play card first, then `start()`.
2. The game's round screen is mounted once for the whole run (`index` changes, the screen is
   not remounted; the board inside is keyed by `index`).
3. When the round screen reports `onSolved(firstTap)`, `solved()` moves `index` on or opens
   `done`. The round screens wait for the whole spoken line (`useAfterVoice().thenAfter`)
   before calling it.
4. `ShowHand` shows only while `show` is true and its measured point belongs to the current
   `resetKey`; it re-measures on `resize`. The games pass `useIdleHand(...)` as `show`, so
   the first hint of a game shows at once and every later one after 10 s without a touch.
5. `ShowDone` says the cheer (`useFinaleCheer("brick-sound-all")`: the line after 400 ms,
   then the celebration sound). Stars come from the game's `starsFor`. `best` was already
   saved by `solved()`.

## 6. Lessons (split games only)

Not applicable. None of the kit's games is split; nothing in the kit reads `useGameLesson()`.
(`useGameSession` still reads it internally.)

## 7. Audio

- `instr-tap-play` — "Tap Play to start." (`public/audio/instructions/tap-play.mp3`), said on
  the splash by `useSayOnEnter` and shown in the host's bubble via `clipText`.
- `brick-sound-all` — "You know your first sounds!" (`public/audio/bricks/sound-all.mp3`),
  the finish line and the finish card title (`clipText`).
- SFX: `playClickSound` on every button; the celebration sound comes from `useFinaleCheer`.
- Music: started by `useGameSession` once the screen is not `splash`.
- The games add their own clips (letter sounds `phonics-*`, word clips, `instr-*`, cheers).
- No unrecorded clips; the kit has no `NEW-CLIPS.json`.

## 8. Styling and layout

- File: `styles/show.css`, prefix `pgs-` (Phonics Game Show). Grepped: only `show.css`,
  `sound-show.css` and `odd-sound.css` use `.pgs-`; the games' own prefixes are `snd-` and `odd-`.
- `.pgs-root` is `position: absolute; inset: 0; container: pgs / size`. Every size is in the
  container's units (`cqh`, `cqw`, `cqmin`), with `max(64px, …)` floors where the pinned pills
  need room at the top.
- Container queries:
  - `@container pgs (max-height: 520px) and (min-aspect-ratio: 3 / 2)` — phone sideways: the
    answers move beside the sign, the host shrinks.
  - `@container pgs (orientation: portrait)` — phone upright: side padding 5cqw, curtains thin,
    the sign ring and title sized from the width, the host hidden.
  - `@container pgs (max-width: 480px)` — the guide bar drops under the pills, so
    `.pgs-screen` padding-top becomes 124px.
- z-index inside a screen: the stage (no z, `pointer-events: none`) → `.pgs-splash-head`,
  `.pgs-splash-row`, `.pgs-best`, `.pgs-play`, `.pgs-board` at 2 → `.pgs-host` at 3 →
  `.pgs-done-card` at 4.
- `.pgs-leave` paints the "Back to Games" button; its place and size come from the shared
  `.pl-exit-pill`. The guide bar's progress overrides the shared marker size with
  `.pgs-root .pl-guidebar .pl-guidebar-progress > .pgs-progress`.
- Animations: `pgs-shake` uses `translate` only. Option keys use `translate` on `:active` and a
  `filter` transition on hover/disabled (static, not moving).
- The sound-show and odd-sound sheets restate selectors with two classes
  (`.snd-screen.pgs-screen`) so they win over the kit's rules.

## 9. How to extend

**Add a new show game on this stage**

1. Make `src/playlab/games/<id>/` with `<Pascal>Game.tsx`, `constants/rounds.ts`,
   `components/<Round>.tsx`, `components/<Pascal>Icon.tsx`, `styles/<id>.css`. Copy
   `games/sound-show/` (cleanest of the three).
2. Root: `const useStore = createShowStore("<id>-progress", TOTAL_ROUNDS);`, the same
   `toBucket` / `handlePop` / `useGameSession` / `exitPortal` block, and the three screens.
   Put `className="pgs-root <prefix>-root"` on the root div so the `pgs` container exists.
3. Round screen: render `<div className="pgs-screen <prefix>-screen" ref={screenRef}>` with
   `ShowStage`, the Back `NavPillButton` (`onBack`), the `pgs-leave pl-exit-pill` button
   (`onExitPortal`), `ShowGuideBar`, your board, and `ShowHand`. Report each question with
   `onSolved(firstTap)` only after the line has been heard (`useAfterVoice().thenAfter`).
   Keep wrong answers crossed out and disabled.
4. Data: derive the answer (`answerOf`), write a `checkRounds(has)` like sound-show's, and run
   it by hand (nothing calls these checks today).
5. CSS: a new, unique prefix (grep `src/playlab` first). Restate kit selectors with two
   classes when overriding. Add the `@import` line to `src/playlab/playlab.css` after line 48.
6. Wire it: `games.ts` card, `GamePlayer.tsx` loader, `howToPlay.ts` steps + `GATED_GAMES`,
   `GameSceneIcons.tsx` icon, `shelfTitles.ts` (the "Sounds & Phonics" shelf).

**Change the shared look** — edit `ShowStage` / `show.css`; it changes all three games. Check
the three screen shapes the container queries cover, plus a 568 × 320 phone.

**Change the finish line** — `ShowDone` says `brick-sound-all` for every game. A per-game line
needs a new prop (clip id) and must keep `clipText` for the title.

**Keep in sync** — `createShowStore`'s `total` ↔ the game's data length ↔ `starsFor` ↔ the
`ShowGuideBar` `total`.

## 10. Gotchas

- The kit's CSS holds Phonics Game Show's question board (`.pgs-board`, `.pgs-picture`,
  `.pgs-options`, `.pgs-option*`, `.pgs-tick`); the other two games do not use those classes.
  Renaming them breaks phonics-show only.
- `solved()` ignores calls when `screen !== "play"`; a round screen that calls it after Back is
  harmless, but a game that changes screens differently must keep that guard.
- `FirstPlayHand` (`@shared/hooks/useIdleHand.ts:42`) is now a pass-through; wrapping a round in
  it does nothing. The instant first hint comes from `useIdleHand` itself.
- `ShowHand` measures in a `requestAnimationFrame` and on `resize` only. If a round moves its
  answer after the hand appeared (e.g. a layout change without a resize), the hand points at
  the old place until the next `resetKey`.
- The splash's Back to Games and every round's `pgs-leave` play `playClickSound()` and then call
  `onExitPortal`, and every game's `exitPortal` plays it again: two clicks (see 11).
- `ShowPicture` returns `null` for a word with neither photo nor Fluent picture, leaving an empty
  card; the games' checks only test the recording, not the picture.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `ShowScreens.tsx:20 Showcase`, `showStore.ts:10 ShowState`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/phonics-show/PhonicsShowGame.tsx:88`, `src/playlab/games/sound-show/SoundShowGame.tsx:89`,
  `src/playlab/games/odd-sound/OddSoundGame.tsx:88` — every game on the kit wraps its round in
  `<FirstPlayHand on={index === 0}>`, which ignores `on` and only returns its children
  (`src/playlab/shared/hooks/useIdleHand.ts:42-44`). Remove the wrapper and the import. Low.
- `src/playlab/shared/kits/show/styles/show.css:1-13` — the header still describes the file as
  Phonics Game Show's ("fifteen pictures on a lit sign"); it is now the kit's sheet for three
  games. Update the comment. Low.

### Duplication

- `src/playlab/games/phonics-show/PhonicsShowGame.tsx:41-115`, `src/playlab/games/sound-show/SoundShowGame.tsx:41-116`,
  `src/playlab/games/odd-sound/OddSoundGame.tsx:40-115` — the three roots are the same
  component: store hook, `toBucket`, `handlePop`, `useGameSession`, `exitPortal` and the three
  `AnimatePresence` screens. They differ only in title, level, showcase, rain, store, `starsFor`
  and round component. Add a `ShowShell` to the kit that takes those as props (the way
  `NgShell` does for the ng kit). Medium (three places to fix every router change).
- `src/playlab/games/phonics-show/components/QuestionScreen.tsx:129-154`,
  `src/playlab/games/sound-show/components/RoundScreen.tsx:132-158`,
  `src/playlab/games/odd-sound/components/OddRound.tsx:157-183` — the round chrome (Back pill,
  `pgs-leave` button, `ShowGuideBar`) is copied in every round screen, as is the
  `missed` ref / `chosen` / `wrong` / `line` bookkeeping. Move the chrome into a kit
  `ShowRoundFrame` component. Low.
- `src/playlab/shared/kits/show/components/ShowGuide.tsx:81-119` — `ShowHand` re-implements the
  single-point hand already in `src/playlab/shared/hooks/useQuietHandPair.ts:13-35`
  (`useQuietHand`: measure in a frame, re-measure on resize). The only extra is the
  `resetKey` match. Use the shared hook and keep the key check in `ShowHand`. Low.

### Oversized / mixed responsibilities

- `src/playlab/shared/kits/show/store/showStore.ts:5,65` — the kit exports Phonics Game Show's
  own store instance (`useShowStore`), so the kit imports that game's data, and the data had
  to move to `src/playlab/shared/art/phonics-show/questions.ts` (no other user). Let
  `PhonicsShowGame` call `createShowStore("phonics-show-progress", TOTAL_QUESTIONS)` like the
  other two, delete `useShowStore`, and move `questions.ts` back into
  `src/playlab/games/phonics-show/constants/`. Low.
- `src/playlab/shared/kits/show/styles/show.css:359-528` — Phonics Game Show's question board
  (`.pgs-board`, `.pgs-picture`, `.pgs-pic*`, `.pgs-tick`, `.pgs-options`, `.pgs-option*`,
  `pgs-shake`) lives in the kit sheet although only `phonics-show` uses it. Note that
  `.pgs-pic` is also used by `ShowPicture`, so keep that rule in the kit and move the rest to a
  `games/phonics-show/styles/phonics-show.css`. Low.

### Security

None found. No HTML injection, URL values, fetches or storage outside zustand `persist`; the
persisted `best` is validated in `merge` (`showStore.ts:56-59`).

### Other issues noticed

- `src/playlab/shared/kits/show/components/ShowScreens.tsx:55-58`, `:159-162`, `:192-195` with
  `src/playlab/games/phonics-show/PhonicsShowGame.tsx:62-65` (same in `SoundShowGame.tsx:62-65`
  and `OddSoundGame.tsx:61-64`) — Back to Games plays the click sound twice: once in the button,
  once in `exitPortal`. The round screens' `pgs-leave` buttons do the same. Make `exitPortal`
  `useLeaveGame()` (`@shared/lesson/GameLesson`, no sound) and keep the click in the buttons.
  Low.

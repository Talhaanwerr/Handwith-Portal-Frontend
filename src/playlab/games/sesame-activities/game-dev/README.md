# Play Street Pals — developer notes

> Folder: `src/playlab/games/sesame-activities/` · Root: `SesameActivitiesGame.tsx` (`export function SesameActivitiesGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The folder id is `sesame-activities`, but the game is **Play Street Pals** with original
characters only (Percy the chick, Ruby, Bo); no licensed names or art are used. Keep it that way.

## 1. What the child does

A home screen on the pals' street (sky, sun, clouds, townhouses) with a title plate and two big
module cards. Each module is one activity played for **6 rounds** (`ROUNDS = 6`) with the same
layout every round; only the content changes.

- **Colour Match** (`colours`) — the park. Percy sits on a branch holding up a ball in his
  speech bubble ("Percy has a red ball. Find the red ball!"); four glossy balls stand on a grassy
  ledge. Tap the ball of the same colour. Right: burst, Percy hops, a cheer word pops up. Wrong:
  "That one is blue." + "Try again!", the ball is crossed out and disabled.
- **Snack Time** (`snack`) — a dining room. Ruby or Bo (taking turns) thinks of a food in a
  thought bubble ("Ruby is hungry! Ruby wants an apple."); four plates sit on the table. Right:
  the food flies into the pal's mouth, "Yum! Thank you!". Wrong: "Not that one. What does Ruby
  want?", the plate is crossed out, disabled and shakes.

A HUD plate at the top shows the prompt (or the cheer once solved) and a six-step progress bar.
After round 6: a star card (3 stars with no wrong taps, 2 with up to 3, else 1), confetti, and
Play again / Choose another / Back to Games. The best stars per module are saved and shown under
each home card.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                       |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "sesame-activities"`, title "Play Street Pals", `category: "cognitive"`. Whole card hidden automatically because the game is split.                                                                                   |
| `src/constants/gameLessons.ts`                           | `sesame-activities-colours` (key `colours`, "Colour Match"), `sesame-activities-snack` (key `snack`, "Street Pals Snacks"). The key is a `ModuleId`.                                                                       |
| `src/constants/shelfTitles.ts`                           | Both lessons on the "Around Town" shelf (world), after car-garage and feed-the-fish.                                                                                                                                       |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"sesame-activities"` → `import("@games/sesame-activities/SesameActivitiesGame")`, export `SesameActivitiesGame`.                                                                                                          |
| `src/playlab/shared/constants/howToPlay.ts`              | `"sesame-activities"` with `default` and `modules.colours` / `modules.snack`. In `GATED_GAMES` and `LESSON_HOME_GAMES`.                                                                                                    |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `SesameActivitiesIcon` from `components/SesameActivitiesIcon.tsx` (Percy, three balls, ringed match, hand).                                                                                                                |
| `src/playlab/playlab.css`                                | `@import "./games/sesame-activities/styles/sesame-activities.css";`                                                                                                                                                        |
| `public/games/<id>/…` , `public/audio/…`                 | No `public/games/sesame-activities/`. Voice in `public/audio/street/`, `public/audio/friends/` (ball colour names), `public/audio/instructions/`, `public/audio/encouragement/`. Food pictures are shared `Picture` icons. |

Outside this folder the game also owns `src/playlab/shared/art/sesame-activities/content.ts`
(its level data) and draws its cast from `src/playlab/shared/art/SesameArt.tsx` (see 4.5).

## 3. File map

- `SesameActivitiesGame.tsx` — root: screen router, `useGameSession`, lesson guard, the pinned Back / Back to Games pills.
- `store/sesameActivitiesStore.ts` — zustand + `persist` store (`useSesameActivitiesStore`); only `best` is saved.
- `components/HomeScreen.tsx` — `HomeScreen` (title + module cards with best stars) and `StreetWorld` (the street backdrop, also used by the finish).
- `components/SceneHud.tsx` — `SceneHud` (prompt plate + progress bar), `CheerPop`, and the `RoundProps` type.
- `components/ColourScene.tsx` — Colour Match: `ColourScene` (park + HUD) and `ColourBoard` (one round, keyed by round).
- `components/SnackScene.tsx` (215 lines) — Snack Time: `SnackScene`, `SnackBoard`, and the `LAND` / `PORT` flight geometry.
- `components/CompleteScreen.tsx` — the star card.
- `components/SesameActivitiesIcon.tsx` — Library card picture.
- `styles/sesame-activities.css` (1,002 lines, the biggest file) — all `sa-` rules.

Related shared files:

- `src/playlab/shared/art/sesame-activities/content.ts` (197 lines) — modules, rounds, colours, clip-id builders, `starsFor`, `checkRounds`.
- `src/playlab/shared/art/SesameArt.tsx` (502 lines) — `BirdArt` (Percy), `RubyArt`, `BoArt`, `GlossyBall`, `CrossMark`, `PerchTreeArt`, `GrassLedgeArt`, `WindowArt`, `PlateArt`, `StreetArt`; also used by birthday-party, number-groups, on-off, `ShopParts` and `NgWorlds`.

No `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/` in this folder.

## 4. Architecture

### 4.1 Screen flow

`SesameScreen = "home" | "play" | "complete"`; `module: ModuleId` says which scene plays.

```
home ──card (gate: How to Play for that module)──> play: rounds 0…5 ──> complete
  │Back to Games (pinned pill)                     │Back pill → home          │Play again → replay → play
  └──> portal                                      │Back to Games → portal    │Choose another → home   (hidden in a lesson)
                                                                              │Back to Games → portal
```

- The play screen is keyed `${moduleId}-play`, so a scene stays mounted for all six rounds; inside it the board (`ColourBoard` / `SnackBoard`) is keyed by `round` and remounts each round, while the HUD stays and cross-fades its text.
- The store's `next()` moves to `complete` after round 6, and ignores calls when the screen is not `play` (a leaving scene's timer).
- Pills live at the root, outside `AnimatePresence`: one pinned `NavPillButton` (`tone="plum"`) that reads "Back to Games" on home and "Back" elsewhere (→ `backHome`: click, `stopVoice`, `goHome`), plus a `.sa-leave.pl-exit-pill` "Back to Games" button top-right during `play` only.
- History (`SesameActivitiesGame.tsx:65-75`): `toBucket` → `"menu"` for home, `"play"` for play and complete. `handlePop("menu")` → `goHome()`; any other bucket → `start(lesson ?? moduleId)` (restarts the module from round 0). `onEnter: goHome`. `silentScreen` is not passed, so it is the default `"splash"` (see 11).

### 4.2 State

`useSesameActivitiesStore`, `persist` name `"sesame-activities-progress"`, no `version`.

| Field / action | Meaning                                                                                 |
| -------------- | --------------------------------------------------------------------------------------- |
| `screen`       | `"home"                                                                                 | "play"                                    | "complete"` (not persisted) |
| `module`       | `"colours"                                                                              | "snack"`(not persisted; default`colours`) |
| `round`        | 0-based round in the module                                                             |
| `misses`       | wrong taps this run                                                                     |
| `lastStars`    | stars of the run that just finished                                                     |
| `best`         | `{ colours, snack }` best stars ever, 0 = not played — the only persisted field         |
| `goHome()`     | `screen: "home"`                                                                        |
| `start(id)`    | new run of `id`: round 0, misses 0, `play`                                              |
| `replay()`     | same module again from round 0                                                          |
| `miss()`       | `misses + 1`                                                                            |
| `next()`       | next round, or after round 6: `complete`, `lastStars = starsFor(misses)`, `best` raised |

`partialize: (s) => ({ best: s.best })`. `merge` reads `best` with `asRecord` and
`wholeNumber(value, 0, 3, 0)` for each id in `MODULE_IDS`, so a bad save falls back to 0.

Local state: `ColourScene` / `SnackScene` keep `cheerRound` (which round is showing its cheer);
`ColourBoard` keeps `wrong: Set<number>` and `solved`; `SnackBoard` keeps `wrong`, `flying`,
`eaten`, `shake`.

### 4.3 Data model

`src/playlab/shared/art/sesame-activities/content.ts`, plain constants (no `Math.random`):

- `ModuleId`, `MODULE_IDS = ["colours", "snack"]`, `MODULES[id] = { title, tag, clip, doneClip }`.
- `ROUNDS = 6`; `starsFor(misses)`: ≤ 0 → 3, ≤ 3 → 2, else 1.
- `SA_COLORS` — 6 colours (`red, blue, yellow, green, purple, orange`), each `{ fill, edge, light }`; `GlossyBall` paints from it.
- `COLOUR_ROUNDS` — 6 rounds `{ target, balls[4] }`, one per colour.
- `SNACK_ROUNDS` — 6 rounds `{ who: "ruby" | "bo", food: PictureId, plates[4] }`, pals alternating.
- Answers derived, never stored: `colourAnswer(r) = balls.indexOf(target)`, `snackAnswer(r) = plates.indexOf(food)`.
- Clip ids derived: `colourClip` → `street-ball-<colour>`, `ballClip` → `friends-is-<colour>`, `snackClip` → `street-snack-<who>-<food>`, `snackWrongClip` → `street-wrong-<who>`, `snackYumClip` → `street-yum-<who>`; fixed `WELCOME_CLIP = "street-welcome"`, `TRY_AGAIN_CLIP = "instr-try-again"`.
- `checkRounds()` (`content.ts:169`) proves: 6 rounds per module, 4 distinct choices, exactly one right answer, no target twice in a row, no pal twice in a row, every colour known, and every derived clip id present in the manifest (`clipText`). **Nothing in the repo calls it**; today it only runs if someone runs it by hand.

### 4.4 Component tree

```
SesameActivitiesGame
└─ GameStage
   └─ .sa-root (size container "sa-root")
      ├─ AnimatePresence (cross-fade, SCREEN_TRANSITION)
      │   ├─ HomeScreen { best, onPick=start, only? }
      │   │   └─ .sa-world--street: StreetWorld, RubyArt/BoArt cast, title plate (BirdArt), cards: CardArt + StarRow
      │   ├─ ColourScene { round, onMiss=miss, onNext=next }
      │   │   └─ .sa-world--park: sun, FloatingClouds, hills, grass, SceneHud, ColourBoard (key=round) { round, cheer, onMiss, onNext, onSolved }
      │   │        └─ .sa-set: PerchTreeArt, BirdArt, bubble GlossyBall, GrassLedgeArt ×2, 4 × ball button (GlossyBall, CrossMark, Burst), CheerPop
      │   ├─ SnackScene { round, onMiss, onNext }
      │   │   └─ .sa-world--dining: tiles floor, SceneHud, SnackBoard (key=round)
      │   │        └─ .sa-set: WindowArt, RubyArt|BoArt, thought bubble (Picture), table, 4 × plate button (PlateArt, Picture, CrossMark), Burst, CheerPop
      │   └─ CompleteScreen { moduleId, stars, onPlayAgain, onChoose?, onExitPortal }   StreetWorld, Confetti, BirdArt, StarRow
      ├─ NavPillButton (pinned, plum)
      └─ .sa-leave Back to Games (play only)
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`, `useHowToPlay().gate` (module id as key).
- `@shared/art/SesameArt` — the whole cast and props (see 3); `@shared/art/PictureArt` `Picture` for food (`apple`, `cupcake`, `cheese`, `juice`, `plum`, `cake`, `meat`, `bowl`).
- `FloatingClouds`, `Burst`, `Confetti`, `StarRow`, `ProgressBar`, `NavPillButton`, shared `.pl-exit-pill`.
- `useSayOnEnter` (welcome line, each round's prompt), `useScheduler` (advance and flight timers), `cssVars`.
- Audio: `playClip`, `sayAfter`, `clipText`, `stopVoice`, `cheerFor`; SFX `playClickSound`, `playCorrectSound`, `playThudSound`, `playStarPop`, `playCelebrationSound`.
- Not used: `useIdleHand` / `TeachingHand` (no hint at all), `useDragDrop` (tap only), `shake()` (Snack uses a CSS class instead).

## 5. Round lifecycle

1. **Module start**: the home card's tap runs `gate(…, id)`; after the How to Play card, `playClip(MODULES[id].clip)` ("Colour Match! Find the ball Percy is holding.") and `start(id)`.
2. **Round opens**: the board mounts (keyed by round) and `useSayOnEnter([prompt])` queues the prompt with `sayAfter` 450 ms later, so it follows the module line. The HUD shows `clipText(prompt)`.
3. **Colour, right ball**: `playClickSound`, `playCorrectSound`, `playClip(cheerFor(round))`, `solved` (ball glows, burst, Percy hops), `onSolved()` → HUD shows the cheer text and the bar fills one step, `schedule(onNext, ADVANCE_MS = 1300)`.
4. **Colour, wrong ball**: `playThudSound`, `playClip(friends-is-<colour>)`, `sayAfter("instr-try-again")`, ball added to `wrong` (crossed, disabled), `onMiss()`.
5. **Snack, right plate**: `playClickSound`, `flying` (CSS transform moves the food to the mouth, 0.6 s); after `FLY_MS = 620`: `playStarPop`, `playCorrectSound`, `playClip(street-yum-<who>)`, `eaten` (empty plate, pal happy, mouth burst), `onSolved()`, `schedule(onNext, ADVANCE_MS = 1500)`.
6. **Snack, wrong plate**: `playThudSound`, `playClip(street-wrong-<who>)`, plate crossed and disabled, `.sa-shake` for 420 ms, `onMiss()`.
7. **Next**: store `next()` bumps `round` (board remounts) or, after round 6, goes to `complete` and saves `best`.
8. **Finish**: `CompleteScreen` plays `playCelebrationSound()`, then `cheerFor(stars + 1)` and, after it, `sayAfter(doneClip)` ("You matched all the balls!" / "All the pals are full!"). A `live` flag stops the second line if the screen is left.

Leaving mid-round: Back → `backHome` (`stopVoice` then home). The scene's scheduled `onNext` may still fire during the exit fade; `next()` ignores it because the screen is no longer `play`.

## 6. Lessons (split games only)

`SesameActivitiesGame.tsx:62-63` accepts `useGameLesson()` only as `"colours"` or `"snack"`.

- The lesson opens on the home screen (`LESSON_HOME_GAMES`), which shows only that module's card (`HomeScreen only={lesson}`); its tap opens the How to Play card for that module, then starts it.
- Back from a round returns to that home; the home's pill is "Back to Games".
- `CompleteScreen` gets no `onChoose` in a lesson, so "Choose another" is hidden.
- A history pop into "play" restarts the lesson's module (`start(lesson ?? moduleId)`).

## 7. Audio

All ids are in `src/playlab/shared/audio/manifest.json` and every file exists:

- `street-welcome` (home), `street-mode-colours`, `street-mode-snack` (card tapped).
- Colour: `street-ball-red|blue|yellow|green|purple|orange` (prompt), `friends-is-<colour>` (wrong ball), `instr-try-again`, praise `cheerFor(round)`.
- Snack: `street-snack-ruby-apple`, `street-snack-bo-cupcake`, `street-snack-ruby-cheese`, `street-snack-bo-juice`, `street-snack-ruby-cake`, `street-snack-bo-plum` (prompts), `street-wrong-ruby|bo`, `street-yum-ruby|bo` (said and shown instead of a cheer).
- Finish: `cheerFor(stars + 1)`, `street-done-colours`, `street-done-snack`.
- Screen text comes from `clipText(id)` (HUD, cheer pop, finish title).
- Music: shared loop from `useGameSession`; because `silentScreen` is not set it is asked for on `home` too.
- Unrecorded clips: none; no `NEW-CLIPS.json`.

## 8. Styling and layout

- File `styles/sesame-activities.css`, prefix `sa-` (only this file defines `.sa-*`, but other code uses the classes — see 10).
- Layout model (comment at the top of the file): `.sa-root` is a size container (`container: sa-root / size`). Each screen is a full-bleed `.sa-world`; the props and tap targets of a module sit on one `.sa-set`, a stage of aspect `--sa-aspect: 2` (landscape) as wide as fits under the HUD: `--sa-w: min(96cqw, (100cqh − --sa-hud − 6px) × aspect, 1180px)`. Everything on the set is placed in % and sized in `--sa-s` (1 % of the set width; ≈ 4.6 px on a 568 × 320 phone). `--sa-floor` puts the backdrop's floor line where the furniture stands. The set is centred with `left: 50%` and a negative margin, not a transform.
- `--sa-hud: clamp(72px, 13cqh, 110px)`; HUD `z-index: 12`.
- Container queries: `@container sa-root (max-width: 720px) and (orientation: landscape)` hides the home cast; `@container sa-root (max-aspect-ratio: 1/1)` (`sesame-activities.css:772` onward) is the upright layout: `--sa-aspect: 0.56`, `--sa-hud: 150px`, a 2 × 2 grid of balls/plates (`.sa-plate--0…3`), bigger pal, HUD under the pills.
- Snack flight: `.sa-plate-food--fly` uses `transform: translate(var(--sa-tx), var(--sa-ty)) scale(.35)` with `transition: transform .6s`; the offsets come from `flight(i)` in `SnackScene.tsx` (`--sa-fx/--sa-fy` landscape, `--sa-pfx/--sa-pfy` upright).
- Z layers: home column / done card 3 < cheer pop 8 < HUD 12; flying food 6; cast 2.
- Keyframes `sa-shake-kf`, `sa-hop-kf`; `@media (prefers-reduced-motion: reduce)` stops the hop and the winning ball's animation.

## 9. How to extend

- **Change or add rounds**: edit `COLOUR_ROUNDS` / `SNACK_ROUNDS` in `shared/art/sesame-activities/content.ts`. Every new prompt needs its derived clip (`street-ball-<colour>`, `street-snack-<who>-<food>`) in the manifest and an MP3. Then run `checkRounds()` by hand — no script or test calls it today — and expect `[]`. If you change the count, change `ROUNDS` (the HUD bar, the store's `next()` and `checkRounds` all read it).
- **A new colour**: add it to `SA_COLORS` (that also feeds `GlossyBall` in other games) and record `street-ball-<c>` and `friends-is-<c>`.
- **A new food**: must be a `PictureId`; record the snack prompt for each pal that asks for it.
- **A new pal**: extend `PalId`, `PAL_NAMES`, add art to `SesameArt.tsx`, render it in `SnackBoard`, record `street-wrong-<pal>` and `street-yum-<pal>`.
- **A third module**: add to `ModuleId`, `MODULE_IDS`, `MODULES`, `CardArt` in `HomeScreen.tsx`, a scene in the root's `play` branch, `NO_STARS` in the store, the lesson guard (`SesameActivitiesGame.tsx:63`), a `gameLessons.ts` line, a shelf id, a How to Play `modules` entry, and the recorded mode/done clips.
- **Plate positions**: change `LAND` / `PORT` in `SnackScene.tsx` _and_ the matching `.sa-plate`, `.sa-plate--0…3`, `.sa-plate-food` and `.sa-mouth-burst` rules (landscape and upright) together.
- **Timings**: `ADVANCE_MS` (both scenes), `FLY_MS` (keep equal to the 0.6 s CSS transition), the 420 ms shake.

## 10. Gotchas

- The level data is not in this folder: it is `src/playlab/shared/art/sesame-activities/content.ts`, because the shared `SesameArt.tsx` imports `SA_COLORS` from it.
- Other games paint with this game's CSS: On & Off's backdrops (`games/on-off/components/OoArt.tsx:47-55`) use `sa-world`, `sa-world--park`, `sa-world--dining`, `sa-sun`, `sa-hills`, `sa-ground*`. A change to those rules here changes On & Off.
- `SnackScene.tsx:33-48` (`LAND`, `PORT`) and the stylesheet describe the same plate geometry twice; the comment says "Must match the stylesheet".
- The scene stays mounted across rounds; only the board is keyed by round. State that must reset each round belongs in the board, not the scene.
- `next()` must keep its `screen !== "play"` guard: a scheduled `onNext` can land after the child pressed Back.
- There is no hint of any kind (no hand, no spoken nudge) in either module.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/art/sesame-activities/content.ts:169` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `content.ts:67 ColourRound`, `content.ts:84 PalId`, `content.ts:88 SnackRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `SesameActivitiesGame.tsx:29-33` — doc comment about cross-fading attached to nothing (the `SCREEN` constant it described is now `SCREEN_TRANSITION`). Delete it.
- `components/ColourScene.tsx:35` (`|| clipText("cheer-great-job")`), `components/SnackScene.tsx:71` (`|| "Yum!"`), `components/CompleteScreen.tsx:61` (`|| "You did it!"`) — fallbacks that cannot run (every id is in the manifest); the last two also type screen text a second time, which GAME_DEV forbids. Drop the fallbacks.
- `src/playlab/shared/art/sesame-activities/content.ts:169` — `checkRounds` has no caller in the repo, so the data is never actually checked; run it from a shared check script or a test. (Keep the function.)

### Duplication

- `src/playlab/shared/art/sesame-activities/content.ts:51-54` — `starsFor` is the same rule as `src/playlab/shared/kits/ng/constants/kit.ts:34` and `games/find-the-mouse/constants/scene.ts:173`. Low.
- `components/CompleteScreen.tsx` — the star card repeats Where Is the Mouse's `FtmComplete.tsx` (confetti, card, stars, three buttons, cheer then done line). Low.
- `components/ColourScene.tsx:61-97` and `components/SnackScene.tsx:91-134` — the same round skeleton (wrong set, tap guard, `onSolved`, `schedule(onNext, …)`, `CheerPop`) and the same `cheerRound` wrapper in both scenes. A small `useChoiceRound(answer)` hook would hold it. Low.
- `src/playlab/shared/art/SesameArt.tsx:259` — a second `CrossMark` with a different drawing beside `@shared/art/CrossMark`; this game uses the SesameArt one. Two components with one name is easy to mix up. Low.

### Oversized / mixed responsibilities

- `styles/sesame-activities.css:24-166` — On & Off depends on these backdrop rules (`sa-world*`, `sa-sun`, `sa-hills`, `sa-ground*`) from another game's stylesheet. Move them (and `StreetWorld`) into a shared world (`src/playlab/shared/worlds/` + a shared stylesheet). Medium.
- `src/playlab/shared/art/sesame-activities/content.ts` — the game's whole level data, clip ids and check live in `shared/art` only because `SesameArt.tsx:3` needs `SA_COLORS`. Move `SA_COLORS` next to `SesameArt` and the rest back into the game folder. Low.
- `components/SnackScene.tsx:33-48` — plate geometry duplicated between TS and CSS (see 10); derive the CSS positions from the same constants through CSS variables, as `--sa-x` already does for landscape. Low.
- `styles/sesame-activities.css` — 1,002 lines; well sectioned (backdrops, HUD, feedback, home, colour, snack, star card, upright). Components themselves are small.

### Security

None found. No `innerHTML`, `eval`, fetches, `window.open`, `postMessage`. The persisted `best` map is validated in `merge` (`sesameActivitiesStore.ts:64-68`).

### Other issues noticed

- `components/SnackScene.tsx:102, 128-129` — the wrong-plate shake is React state plus a 420 ms timer (two extra renders of the board); GAME_DEV asks for `el.animate` / `shake()` (`@shared/utils/shake`), as Where Is the Mouse does. Low.
- `SesameActivitiesGame.tsx:70-75` — no `silentScreen: "home"`, so music is requested on the home screen before the first tap; sibling games with a home screen (on-off, pond-numbers, sort-two-ways, color-shape-friends) pass `"home"`. Check whether that is intended. Low.
- No hint hand or idle nudge in either module (`useIdleHand` unused), unlike most games of this age group. Low.

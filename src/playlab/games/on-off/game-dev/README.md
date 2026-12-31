# On & Off — developer notes

> Folder: `src/playlab/games/on-off/` · Root: `OnOffGame.tsx` (`export function OnOffGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

The game teaches the position words ON and OFF with one drag, repeated.

- **Title screen**: a playroom, the teacher bottom-left saying "Let's play! Put things on, and take
  things off." (`onoff-welcome`), the "On & Off" name plate and ONE big Play card. The card shows two
  miniatures (teddy going ON a bed, teddy coming OFF it) and the best stars (0–3) from earlier runs.
  Pressing Play opens the How to Play card first (the game is in `GATED_GAMES`), then the run starts.
- **A round**: one scene = one piece of furniture (or a tree, or a rug) and one thing, in a world
  backdrop. A black silhouette of the thing shows exactly where it belongs.
  - "on" rounds: the thing waits in a round bubble at the side; its silhouette sits ON the surface.
    Prompt: "Put the teddy ON the bed."
  - "off" rounds: the thing starts sitting on the surface; its silhouette waits on the floor beside
    it. Prompt: "Take the bird OFF the tree."
  - The child drags the thing. Let go inside a box 1.3× the silhouette (`HIT_SCALE`) = right: confetti,
    the thing glides in, the teacher jumps, "The teddy is on the bed!" is said, a star stamps down,
    the round's trail star lights, and the next round follows.
  - Let go anywhere else = the thing glides back home. If the drop was a real attempt (more than 0.6
    of the thing's width away from home) it also thuds, says "Oops! Put it on." / "Oops! Take it off."
    and counts as a miss.
- **The run**: no modules, no levels, no difficulty choice. One fixed run of **8 rounds** over
  **6 scenes** (4 ON, 4 OFF; bed and tree come back the other way round) — see `ORDER` in
  `constants/scenes.ts`.
- **The end**: `GameEnd` over the playroom: light, confetti with the six things raining, the teacher
  cheering, the cheer word then `onoff-done`, nothing to press. The Library's report (Home,
  Replay, Next lesson) opens over it. Stars: `starsFor(misses)` (0 misses = 3, 1–3 = 2, more = 1).
  The best star count is saved.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts`                                 | `id: "on-off"`, title "On & Off", `category: "cognitive"`, glyph 🛏️, route `/play/on-off`; shown (no `hidden`)                                                                                                                                                           |
| `src/constants/gameLessons.ts`                           | not split (no `on-off` entry)                                                                                                                                                                                                                                            |
| `src/constants/shelfTitles.ts`                           | last id of the "Sort Two Ways" section (`category: "thinking"`), after the three `sort-two-ways-*` lessons                                                                                                                                                               |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"on-off"` → `import("@games/on-off/OnOffGame")` → `OnOffGame`                                                                                                                                                                                                           |
| `src/playlab/shared/constants/howToPlay.ts`              | `HOW_TO_PLAY["on-off"]`: two lines (listen for ON/OFF, drag the thing onto its shadow). In `GATED_GAMES` (the Play button calls `gate`); not in `LESSON_HOME_GAMES`                                                                                                      |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"on-off": OnOffIcon` (imported from `@games/on-off/components/OnOffIcon`)                                                                                                                                                                                               |
| `src/playlab/playlab.css`                                | `@import "./games/on-off/styles/on-off.css";`                                                                                                                                                                                                                            |
| `public/games/<id>/…`                                    | no `public/games/on-off/`. Pictures come through `Picture` (`@shared/art/PictureArt`), which serves `public/games/fluent3d/*.png` for every id this game uses; `OnOffIcon` and the preload in `OnOffGame` point at `public/games/blend-read/icons/*.svg` (see 10 and 11) |
| `public/audio/…`                                         | `public/audio/onoff/` — 20 MP3s, one per `onoff-*` clip                                                                                                                                                                                                                  |

## 3. File map

- `OnOffGame.tsx` — root: store hookup, image warm-up, `useGameSession`, the screen router (home → play → complete).
- `store/onOffStore.ts` — zustand store `useOnOffStore` (screen, round, misses, best), persisted as `on-off-progress`, with a validating `merge`.
- `constants/scenes.ts` (**532 lines**) — the data and the layout maths: `SCENES` (6), `ORDER`/`ROUNDS` (8), surface art geometry `SURFACE_ART`, the frame `FRAME`, box helpers (`surfaceBox`, `homeBox`, `targetBox`, `bubbleBox`, `floorDepth`), `HIT_SCALE`, `promptFor`, `roundClips`, `WRONG_CLIP`, `starsFor`, and the self-check `checkScenes()`.
- `components/OoRound.tsx` (**344 lines**) — one round: drag, hit test, glide, burst, cheer, miss, idle hand.
- `components/OoStage.tsx` — the round's frame: backdrop, teacher, speech bubble (ReactNode, so ON/OFF can be big), star trail, Back and Back to Games pills.
- `components/OoArt.tsx` — `Backdrop` (4 worlds) and `SurfaceArt` (6 surfaces), all borrowed art; `boxVars()` turns two `Box`es into the `--oo-*` CSS variables.
- `components/OoHome.tsx` — title screen with the private `Mini` (ON / OFF miniature) and the Play card.
- `components/OoComplete.tsx` — the end: `GameEnd` over the playroom, records the stars.
- `components/OnOffIcon.tsx` — the Library card picture (inline SVG + two Twemoji `<image>`s).
- `styles/on-off.css` (**592 lines**) — all styles, prefix `oo-`.
- No `NEW-CLIPS.json` / `HOW-TO-PLAY.json` (every clip is recorded; How to Play lines live only in `howToPlay.ts`).

## 4. Architecture

This game is **not** built on the NgShell kit (`src/playlab/shared/kits/ng`, documented in
`../../../shared/kits/ng/game-dev/README.md`). It has its own store, router, stage, home and finish
screen that follow the same shape as NgShell's one-module mode (`single` + `roundCount`). From shared
kits it borrows only the puzzles kit's celebration (`PieceBurst` and `RoundCheer` from
`@shared/kits/puzzles/components/Cheer`) and Jigsaw Fun's playroom backdrop
(`Playroom` from `@shared/kits/puzzles/components/JfStage`).

### 4.1 Screen flow

```
home ──Play (gate → start)──▶ play (round 0..7) ──advance() after round 8──▶ complete (GameEnd → the report)
  ▲                              │ Back pill → toHome()
  └──────────────────────────────┘
```

- `OoScreen = "home" | "play" | "complete"` (`store/onOffStore.ts`).
- `OnOffGame` renders one `motion.div.oo-layer` per screen inside `<AnimatePresence>` (no `mode`,
  per GAME_DEV), with `SCREEN_TRANSITION`. Rounds are keyed `round-${round}`, so each round remounts.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: () => toHome(), silentScreen: "home" })`.
  Buckets: `"menu"` (home) and `"play"` (play and complete). `handlePop("play")` goes to `complete`
  if `round >= ROUND_COUNT`, else `play`; anything else goes home. Music starts on any screen but home.
- Play on the title screen is `gate(start)` (`useHowToPlay()` from `@shared/components/ui/HowToPlayGate`).

### 4.2 State

`store/onOffStore.ts`, `useOnOffStore`:

- `screen: OoScreen` — current screen.
- `round: number` — index into `ROUNDS` (0–7; 8 means finished).
- `misses: number` — wrong drops this run (the stars).
- `best: number` — best stars of any finished run, 0 = never finished. The only saved field.
- `setScreen(s)` — used by the history-pop handler.
- `toHome()` — screen home, round 0, misses 0.
- `start()` — fresh run (Play): round 0, misses 0, screen play.
- `advance()` — next round, or `complete` after the last; does nothing unless `screen === "play"` (a
  leaving round's late timer must not move a child who already went home).
- `miss()` — `misses + 1` (no screen guard; only a live round can call it).
- `record(stars)` — `best = max(best, stars)`.

Persist: key `on-off-progress`, no `version`, `partialize: (s) => ({ best: s.best })`. `merge`
runs `savedBest(asRecord(persisted)?.best)`: it accepts the old two-module save `{ on, off }`
(via `numberMap(value, ["on", "off"], 1, 3)`) and the current plain number (via
`wholeNumber(value, 0, 3, 0)`), keeps the larger, and falls back to 0 for anything else.

Local state that matters (all in `OoRound`): `placed` (dropped on target, gliding in or there),
`stamp` (landed; where the round star stamps), `flight` (the current glide: id, offset, scale),
`burst`, `hand` (measured teaching-hand path), `grab` (finger offset, size in hand, pick-up scale).
`flights`, `targets` (an empty `Map` — the drag engine is given no targets; the hit test is the
game's own), `aliveRef` are refs.

### 4.3 Data model

All in `constants/scenes.ts`.

- `Dir = "on" | "off"`; `Orient = "land" | "port"`; `BackdropId = "room" | "playroom" | "dining" | "park"`;
  `SurfaceId = "bed" | "tree" | "box" | "table" | "chair" | "rug"`.
- `SCENES` (6): `bed` (teddy = `toys`, room), `tree` (bird, park), `box` (ball, playroom),
  `table` (cake, dining), `chair` (cat, room), `rug` (dog, playroom). Each `Scene` has
  `surface`, `surfaceName` (spoken word), `thing` (`PictureId`), `thingName` (spoken word),
  `backdrop`, a `Stand` per orientation (`land`, `port`: centre x, feet y, height, floor line — all in
  `u`) and an OFF seat per orientation (`offLand`, `offPort`; all six use the same values).
- `ORDER` (8 pairs) → `ROUNDS` (`{ scene, dir }`), `ROUND_COUNT = ROUNDS.length` (8). Order:
  bed on, tree off, box off, table on, chair off, rug on, tree on, bed off.
- Geometry is derived, never typed twice: `SURFACE_ART[surface]` gives the drawing's aspect, the seat
  point (fractions), the flat-top span and the visible top. `surfaceBox()` places the art box,
  `onSeat()` derives the ON spot from it, `thingAt()` stands a thing on a seat (sinks 4% for picture
  air), `homeBox(scene, dir, o)` / `targetBox(scene, dir, o)` give start and goal boxes per direction.
  `FRAME` holds the thing size, bubble and in-bubble size per orientation.
- Units: horizontal from the stage's centre line, vertical up from a baseline (negative numbers).
  1u = `unitPx(W, H)` (landscape `min(H/100, 0.62W/100)`, portrait `min(W/100, 0.46H/100)`); the baseline
  is lifted by `liftPx()` (half the height beyond the design height `DESIGN_H`: 100u / 217u).
- Text: `promptFor(scene, dir)` → `{ before, word, after }` (typed text, used only when a clip is
  missing and for the bubble layout). Clips: `roundClips(scene, dir)` → `onoff-put|take-<thingName>-<surface>`
  and `onoff-is-on|off-<thingName>-<surface>`; `WRONG_CLIP[dir]`.
- **Self-check**: `checkScenes()` (scenes.ts:442) returns a list of problems or `[]`. It checks
  unique things/surfaces/ids, the order rules (`checkOrder`: balanced mix, opens with ON, at most 2 of
  one word in a row, no scene or world twice running, every scene played, a repeat goes the other way),
  and at 9 screen sizes (`CHECK_SIZES`, 568×320 … 768×1024) that every surface, target, bubble and
  hit box is on the stage, clear of the top chrome (`chromePx`: 68 px landscape, 120 px portrait),
  the teacher and his bubble (`guideRects`), that ON/OFF hit boxes do not overlap, things are ≥ 44 px,
  furniture stands on the floor, and no more than 40% bare wall shows above the scene (`MAX_BARE`).
  The file comment says "the harness runs it", but **nothing in the repo calls it**: today it must be
  run by hand (e.g. from a scratch script or the browser console) after any data or layout change.

### 4.4 Component tree

```
OnOffGame
└─ GameStage
   └─ div.oo-root
      ├─ OoHome { best, onPlay, onExitPortal }
      │   ├─ Backdrop id="room", Teacher, div.oo-says--home ("Let's play!")
      │   ├─ title plate, Play card (Mini dir="on", Mini dir="off", StarRow)
      │   └─ NavPillButton "Back to Games" (pinned)
      ├─ OoRound { round, onDone=advance, onMiss=miss, onHome=toHome, onExitPortal }
      │   └─ OoStage { stageRef, backdrop, floor, round, done, bubbleKey, bubble, label, onHome, onExitPortal }
      │       ├─ Backdrop, Teacher (cheer = done), speech bubble, sr label
      │       ├─ children: SurfaceArt box, bubble (ON rounds), silhouette div, thing motion.button,
      │       │            PieceBurst, RoundCheer, TeachingHand, drag ghost (.pl-drag-ghost)
      │       ├─ star trail (ROUND_COUNT stars)
      │       └─ NavPillButton "Back" (pinned) + button.oo-leave.pl-exit-pill "Back to Games"
      └─ OoComplete { misses, onRecord=record }
          └─ GameEnd { world: Backdrop + Teacher (cheer), cheerId, thenId, stars, cast: 6 things }
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE` — standard root plumbing.
- `useHowToPlay().gate` — the How to Play card on first Play.
- `useDragDrop` (`@shared/hooks/useDragDrop`) — the drag, `slopPx: 0`, no registered targets; the
  ghost (`ghostRef`, `.pl-drag-ghost` from `shared/styles/utilities.css`) moves without renders.
- `useIdleHand` + `TeachingHand` — the hint hand (first hint at once, later ones after
  `IDLE_HAND_MS` = 10 s without a touch).
- `useScheduler` — every round timer (cleared on unmount). `useStopVoiceOnLeave`, `useSayOnEnter`.
- Audio: `playClip`, `clipText`, `voiceIdle` (`@shared/audio/voice`), `cheerFor` (`@shared/audio/cheers`),
  SFX `playPickUpSound`, `playSnapSound`, `playCorrectSound`, `playStarPop`, `playThudSound`, `playClickSound`.
- Puzzles kit celebration: `PieceBurst`, `RoundCheer` (round); its `.jf-cast` class wraps the
  things raining at the end.
- `GameEnd` (`@shared/components/game/GameEnd`) — the finish.
- Art: `Picture` (`@shared/art/PictureArt`), `Teacher` (`@shared/art/Teacher`, Key Quest's teacher),
  `Playroom` (`@shared/worlds/Playroom`, Rainbow Shapes' room), `Rug` (`@shared/worlds/SceneDecor`),
  Jigsaw Fun's `Playroom` (`@shared/kits/puzzles/components/JfStage`), `PerchTreeArt`
  (`@shared/art/SesameArt`), `TableAndChair` (`@shared/art/counting/CountingArt`).
- UI: `NavPillButton` (tone `kitchen`), `StarRow`, `cssVars` (`@shared/styles/cssVars`).
- Persistence helpers `asRecord`, `numberMap`, `wholeNumber` (`@shared/utils/persisted`).

## 5. Round lifecycle

1. **Mount** (`OoRound`, keyed per round). `ROUNDS[round]` gives scene and direction. `useSayOnEnter`
   says the prompt clip if it is in the manifest (`has(id)` = `clipText(id) !== ""`). The bubble shows
   `promptFor` with the word in `em.oo-word--on|off`; the screen-reader label is `clipText(prompt)`.
2. **Idle hand**: `useIdleHand(!placed && dragging === null, round)`. When it fires, an effect measures
   the thing and the silhouette against the stage (`rectIn`) in a rAF and on `resize`, and draws
   `TeachingHand` from one to the other.
3. **Pick up** (`pickUp`, on the thing and on the bubble): records the finger offset scaled to the
   target size (`grab`), then `start(e, 0)`; on success `playPickUpSound()`. The ghost shows the thing
   at target size, shrinking from its bubble size by the `oo-pickup` keyframe.
4. **Drop** (`onDrop`): ignored unless `info.moved`. The let-go centre (finger minus offset) is tested
   against the silhouette's rect grown to `HIT_SCALE`:
   - **Right**: `setPlaced(true)`, `setFlight` (glide from the drop point), `setBurst`, `playSnapSound()`;
     burst cleared after `BURST_MS` (900 ms). At `LAND_MS` (200 ms, the glide) `setStamp` (teacher
     cheers, bubble shows the cheer word, `RoundCheer` mounts), `playCorrectSound()`, and the "placed"
     clip is said (or, if missing, the cheer clip). `playStarPop` at `LAND_MS + STAMP_MS` (350 ms).
     At `ADVANCE_MS` (2600 ms) it waits for `voiceIdle()` and then calls `onDone()` (= `advance`) if
     the round is still mounted (`aliveRef`).
   - **Not on target**: the thing glides back home (scale from hand size to home size). If the drop
     is more than `0.6 × home width` from home: `playThudSound()`, `WRONG_CLIP[dir]`, `onMiss()`.
     There is no limit on tries.
5. **Advance**: `advance()` moves to the next round (new key → new `OoRound`) or, after round 8, to
   `complete`.
6. **End** (`OoComplete`): `stars = starsFor(misses)`, `onRecord(stars)` in an effect (saves `best`),
   then `GameEnd` says `cheerFor(misses)`, plays the celebration sound, says `onoff-done` and tells
   the page the game is over with those stars.
7. **Leaving**: the Back pill calls `toHome()`; Back to Games pushes `PORTAL_ROUTE`. Scheduled timers die
   with the round (`useScheduler`), voice stops (`useStopVoiceOnLeave`), and `advance` ignores a late
   call when not on `play`.

## 6. Lessons (split games only)

Not applicable — On & Off is not split. `OnOffGame` does not read `useGameLesson()`; a lesson key would
be ignored.

## 7. Audio

All 20 clips are in `src/playlab/shared/audio/manifest.json` (from line ~7043) and recorded in
`public/audio/onoff/`:

- `onoff-welcome` — title screen ("Let's play! Put things on, and take things off.").
- 8 prompts: `onoff-put-teddy-bed`, `onoff-take-bird-tree`, `onoff-take-ball-box`, `onoff-put-cake-table`,
  `onoff-take-cat-chair`, `onoff-put-dog-rug`, `onoff-put-bird-tree`, `onoff-take-teddy-bed`.
- 8 "placed" lines: `onoff-is-on-teddy-bed`, `onoff-is-off-bird-tree`, `onoff-is-off-ball-box`,
  `onoff-is-on-cake-table`, `onoff-is-off-cat-chair`, `onoff-is-on-dog-rug`, `onoff-is-on-bird-tree`,
  `onoff-is-off-teddy-bed`.
- `onoff-wrong-on`, `onoff-wrong-off` — miss reactions.
- `onoff-done` — said at the end, after the cheer ("You put things on, and took them off!").

Ids are built by `roundClips()` from `thingName` and `surface` (not the `PictureId`: the teddy is
`toys` as a picture but `teddy` in the clip id). Only the 8 pairings in `ORDER` are recorded; any other
pairing is silent and the bubble falls back to the typed `promptFor` text.

Praise: `cheerFor(round)` per round (shown in the bubble; spoken only if a placed clip is missing) and
`cheerFor(misses)` at the end. SFX listed in 5. Music: `useGameSession` (off on the title screen).
Unrecorded clips: none (no `NEW-CLIPS.json`).

## 8. Styling and layout

- One file, `styles/on-off.css`, prefix `oo-` (only this file uses it).
- **The unit**: `.oo-root { --u: min(1cqh, 0.62cqw); --oo-lift: … }`, container `oo` (`container-type: size`).
  `@media (orientation: portrait)` switches to `--u: min(1cqw, 0.46cqh)` and the 217u design height.
  These must stay equal to `unitPx` / `liftPx` / `DESIGN_H` in `scenes.ts`.
- **Placement**: `.oo-at` turns the eight `--oo-lx/ly/lw/lh` (landscape) and `--oo-px/py/pw/ph`
  (portrait) variables set by `boxVars()` into `left/top/width/height` in `u`.
- **Floors**: `.oo-screen` sets `--oo-floor-l/-p` (defaults 30 / 104; a round sets its scene's own via
  `OoStage`), and `.oo-root` drives each borrowed world's floor knob from it: `--csf-floor-h` (room),
  `.jf-table` height (playroom), `--sa-floor` (dining, park).
- **Table crop**: `.oo-surface--table .cn-table-svg` crops Numbers 1–5's 400×200 table-and-chair to
  the table (x 116–400, y 76–194), matching `SURFACE_ART.table.aspect = 284/118`.
- **Teacher**: `.dc-teacher*` rules restated under `.oo-teacher-slot` (they are global classes).
- **The "turn sideways" tip** (`RotateDevicePrompt`, from `GameStage`) shows on the title screen
  only: `main:has(> .oo-root):not(:has(.oo-home-col)) > .rotate-prompt { display: none }` in the
  portrait block. A round's words are at the very bottom of an upright phone, where the tip
  sits for its seven seconds, so a child who started quickly had the tip over the second line.
- **z-index**: surface 2, bubble 3, silhouette 4, thing 5 (and `.oo-home-col` 5), teacher 6, speech
  bubble 7, trail 10. Pills are pinned by `NavPillButton` / `.pl-exit-pill`.
- **Portrait**: scene on top, bubble lower right, teacher bottom-left with his words beside him;
  the trail drops to `top: 68px`; the Play card's minis stack (side by side again on an upright
  tablet, `@container oo (min-aspect-ratio: 3/5)`).
- **Animation**: silhouette fade (`opacity`), ghost `oo-pickup` (transform), trail `oo-now` bob
  (transform); glides are Framer `x/y/scale` tweens (`GLIDE`, 0.2 s ease-out). The silhouette is the
  picture with `filter: brightness(0)` (static, not moving).

## 9. How to extend

- **Add or change a scene**: edit `SCENES` in `constants/scenes.ts`. The thing must be a `PictureId`.
  A new surface needs a `SurfaceId` member, a `SURFACE_ART` entry measured on the drawing actually
  shown, a `SurfaceArt` case in `components/OoArt.tsx` (or it falls to `Picture`), and CSS if the art
  needs cropping. Then put it in `ORDER`. The preload set, the finish's six raining things and the
  trail length all derive from `SCENES` / `ROUNDS` automatically.
- **Change the run order / length**: edit `ORDER`. `ROUND_COUNT` follows. Keep the `checkOrder` rules
  (balanced, opens with ON, ≤ 2 in a row, no scene or world twice running).
- **Add a voice line**: add the `onoff-*` id to `shared/audio/manifest.json`, record the MP3 into
  `public/audio/onoff/`. Every new `ORDER` pair needs both its prompt and its "placed" clip
  (`roundClips` naming: `<thingName>-<surface>`), otherwise that round is silent.
- **Add a world**: extend `BackdropId`, add a branch in `Backdrop` (`OoArt.tsx`), and set that world's
  floor knob under `.oo-root` in `on-off.css`.
- **Change timings**: `GLIDE_S`, `STAMP_MS`, `BURST_MS`, `ADVANCE_MS` at the top of `OoRound.tsx`;
  hit generosity `HIT_SCALE`; miss threshold `0.6` in `onDrop`; stars in `starsFor`.
- **Change the layout unit or chrome**: keep `unitPx`/`liftPx`/`DESIGN_H` ↔ `.oo-root` (`--u`, `--oo-lift`),
  `guideRects` ↔ `.oo-teacher-slot`/`.oo-says`, `chromePx` ↔ the trail and pills, `FRAME` ↔ what
  the bubble looks like, in step.
- **After any data or layout change run `checkScenes()` by hand** — nothing in the repo runs it — and
  it must return `[]`.
- **Add a lesson split**: there is none today. It would need a `split("on-off", …)` entry in
  `gameLessons.ts`, `OnOffGame` reading `useGameLesson()` and filtering `ROUNDS`, the shelf ids in
  `shelfTitles.ts`, and a look at `checkOrder` (an ON-only lesson breaks its mix rules by design).
- Keep in sync: `SCENES`/`ORDER` ↔ manifest clips ↔ `HOW_TO_PLAY["on-off"]` ↔ `OnOffIcon` (if the
  look changes).

## 10. Gotchas

- **Three copies of the layout maths**: `scenes.ts` (`unitPx`, `liftPx`, `guideRects`, `chromePx`), the
  CSS (`.oo-root`, `.oo-teacher-slot`, `.oo-says`, `.oo-trail`), and the per-box variables. Change one,
  change all, then re-run `checkScenes()`.
- **Orientation is decided twice**: the JS uses the stage (`W >= H`), the CSS uses the viewport
  (`@media (orientation: portrait)`). They agree on the full-screen play page; at an exactly square
  stage they do not (JS says landscape, CSS says portrait).
- **The surface geometry was measured on Twemoji**: the `SURFACE_ART` comments describe Twemoji 36×36
  SVGs for bed, box and chair, but `Picture` now serves the Fluent 3D PNGs (`fluentSrc` in
  `shared/constants/fluent3d.ts` maps `bed`, `box`→`package`, `chair`, and all six things). If an ON
  spot looks off the mattress/lid/seat, re-measure `SURFACE_ART` against the PNGs.
- **Borrowed worlds are styled by other games' CSS**: `.csf-*` (room) lives in
  `games/color-shape-friends/styles/color-shape-friends.css`, `.sa-world*` (dining, park) in
  `games/sesame-activities/styles/sesame-activities.css`, `.cn-table-svg` in
  `games/counting-numbers/styles/counting-numbers.css`, `.jf-*` in the puzzles kit. Renaming or
  removing those breaks On & Off with no compile error.
- The drag engine gets an empty `targets` map on purpose; the hit test is the game's own 1.3× box.
  Do not register the silhouette as a target.
- The thing `motion.button` is re-keyed per glide (`glide-<id>`) so each glide starts from where it was
  let go; the burst uses `burst-<id>` so the two siblings never share a key.
- Comments in `OoRound.tsx` (lines 87 and 186) say the hand comes "after 7 s"; the real rule is
  `useIdleHand`'s: the game's first hint at once, later ones after 10 s.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/on-off/constants/scenes.ts:442` — `checkScenes()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `scenes.ts:45 Orient`, `scenes.ts:60 Pt`, `scenes.ts:119 Scene`, `scenes.ts:210 Round`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkScenes` (`src/playlab/games/on-off/constants/scenes.ts:442`) has no caller in the repo, so
  the data is never actually checked; run it from a shared check script or a test. (Its comment at
  line 37 says "the harness runs it" — that harness is not in the repo.)
- No obsolete flags or commented-out blocks found. `SCENES[*].offLand` / `offPort` are the same
  values in all six scenes (`{ x: 58, y: -9 }` / `{ x: 24, y: -30 }`); they could live in `FRAME`
  until a scene needs its own.

### Duplication

- `starsFor` (`src/playlab/games/on-off/constants/scenes.ts:346`) is an exact copy of `starsFor` in
  `src/playlab/shared/kits/ng/constants/kit.ts` — import it instead.
- The store, root router, title screen and finish re-implement NgShell's one-module mode
  (`createModuleStore` + `NgShell single roundCount={8}` + `NgHome` / `NgComplete`): same screens,
  same `advance` guard, same history buckets, same trail and pill chrome as `NgStage`'s
  `StageTrail` / `StageNav`. The one real difference is the speech bubble, which needs a ReactNode
  (big ON/OFF) where `NgStage` takes a `say` string. Either let `NgStage` accept a ReactNode bubble and
  move On & Off onto the kit, or accept the copy and keep the two in step by hand.
- `OoRound`'s right-answer sequence (burst, `RoundCheer`, `playCorrectSound`, wait for voice, then
  `onDone`) re-implements `useRoundCelebration` in `shared/kits/ng/components/NgKit.tsx`; `rectIn`
  is a near copy of NgKit's `centreIn` / `toRootPoint` (`@shared/utils/pointer`).

### Oversized / mixed responsibilities

- `OoRound` (`src/playlab/games/on-off/components/OoRound.tsx:90`) is one ~255-line component holding
  the drop hit test, the miss rule, five timers, audio and rendering. Split the drag/drop rules into a
  hook (e.g. `useOnOffDrop` returning `placed`, `flight`, `burst`, `stamp`, `pickUp`) and the idle-hand
  measuring into another; the JSX would then be ~80 lines.
- `constants/scenes.ts` (531 lines) mixes data, layout maths and the ~180-line self-check. Move
  `checkScenes` and its helpers (`CHECK_SIZES`, `toPx`, `grow`, `meets`, `guideRects`, `checkOrder`)
  to `constants/checkScenes.ts`.

### Security

None found. Client-only: no `dangerouslySetInnerHTML`, `eval`, fetches, `postMessage` or URL values.
The one persisted value (`on-off-progress` → `best`) is validated in `merge` (`savedBest`,
`store/onOffStore.ts:34`), including the old two-module shape.

### Other issues noticed

- `src/playlab/games/on-off/OnOffGame.tsx:44-51` — the image warm-up loads
  `/games/blend-read/icons/<id>.svg`, but `Picture` renders `/games/fluent3d/<file>.png` for every id
  the game uses (`fluentSrc`), so it downloads ten files nobody sees and does not warm the real ones;
  the first rounds can still open on an empty bubble. Build the URL with the same rule as `Picture`
  (export `iconSrc` from `PictureArt` or use `fluentSrc(id) ?? …`).
- `src/playlab/games/on-off/constants/scenes.ts:85-108` — `SURFACE_ART` seat/span fractions and the
  4% sink in `thingAt` (line 292) were measured on Twemoji SVGs; the shown art is Fluent 3D PNGs.
  `checkScenes` trusts these numbers, so it cannot catch a mismatch. Not verified visually; re-measure
  bed, box and chair against the PNGs.
- `src/playlab/games/on-off/components/OnOffIcon.tsx:9` — the Library card draws the Twemoji bed and
  teddy while the game shows Fluent 3D; the card no longer matches the game's look. Use the Fluent PNGs.
- `src/playlab/games/on-off/components/OoRound.tsx:87` and `:186` — stale "after 7 s" comments (see 10).
- `src/playlab/games/on-off/components/OoHome.tsx:85` — "Let's play!" is typed in the JSX; GAME_DEV
  asks for screen text from `clipText`. Low.

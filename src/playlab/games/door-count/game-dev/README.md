# Key Quest (card: "Count the Doors") — developer notes

> Folder: `src/playlab/games/door-count/` · Root: `DoorCountGame.tsx` (`export function DoorCountGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The Library card is titled "Count the Doors". Inside the game the title sign reads "Key Quest"
(`DoorScreens.tsx:60`, clip `door-home`). The id, route and CSS prefix are `door-count` / `dc-`.

## 1. What the child does

The game is a school corridor that fills the screen. A cartoon teacher (a photo) stands
beside the doors, and a steel vault is set in the wall. On an upright phone or tablet there is
no teacher (he hid behind the doors) and the vault is a small strip of four key lamps in the top
right corner (the safe covered a third of the question and part of door 3).

**Home.** Two open doors stand in the corridor, one for each module, each with a name plate:
"Count" with three apples behind it, and "More & Less" with the MORE/LESS arrows
(`WordArt`). Under each door are a one-line blurb and one key for every corridor already
cleared in that module (a finished module starts with none again). Tapping a door (then the
How to Play card) opens the module.

**A round.** A sign hangs over a row of 3 or 4 open doors. Each door holds a different number
of one thing (apples, books, balls, pencils, stars or flowers). The narrator reads the sign:

- Count: "Find 3 apples". The child taps the door holding that many.
- More & Less: "Which door has MORE apples?" or "Which door has FEWER …?". The child taps that door.

The door itself is the button in both modules. A wrong door rattles with a knock sound, and
the child can tap again straight away (nothing is crossed out). The right door lights up,
the teacher jumps and says a cheer, and a key erupts from the doorway. The key fills the
middle of the screen, turns, and flies into the vault, which opens, clangs shut and lights
one of its four lamps. The next row of doors slides in from the right.

**Corridors.** Four doors make a corridor (`LEVELS_PER_CORRIDOR = 4`). When the fourth key
goes in (except on the module's last door), the four keys dive into a lock, the corridor's
double door swings open with a fanfare, and the next corridor starts.

**The end.** After 12 doors the module ends with `GameEnd` over the school hall: confetti and
falling stars, the cheer `door-hooray`, nothing to press. The Library's report (Home, Replay,
Next lesson) opens over it.

| Module    | Doors                 | Corridors                                                                                |
| --------- | --------------------- | ---------------------------------------------------------------------------------------- |
| `count`   | 12 (`COUNT_LEVELS`)   | 1: 3 doors, counts far apart · 2: 3 doors, neighbouring counts · 3: 4 doors              |
| `compare` | 12 (`COMPARE_LEVELS`) | 1: MORE, winner two clear · 2: FEWER, piles one apart · 3: 4 doors, MORE and FEWER mixed |

## 2. How it is wired into the portal

| Where                                                             | What                                                                                                                                                                                                     |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:124-132`                                  | id `door-count`, title "Count the Doors", `category: "numbers"`. Not hidden in the data, but the `GAMES` builder hides the whole-game card because the game is split; the two lesson cards show instead. |
| `src/constants/gameLessons.ts:147-150`                            | `door-count-count` ("Doors: Count"), `door-count-compare` ("Doors: More & Less"). The key is a `ModuleId`.                                                                                               |
| `src/constants/shelfTitles.ts:95`                                 | "Count It Up" (numbers), after Numbers 1 - 5's lessons, which are hidden                                                                                                                                 |
| `src/features/super-admin/library/GamePlayer.tsx:64-66`           | `"door-count"` → `DoorCountGame`                                                                                                                                                                         |
| `src/playlab/shared/constants/howToPlay.ts:282-297`               | `{ default, modules: { count, compare } }`. In `GATED_GAMES` (line 924) and `LESSON_HOME_GAMES` (line 1076).                                                                                             |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:160, 189` | `"door-count": DoorCountIcon` (`components/DoorCountIcon.tsx`). The lesson ids get the same icon through the `GAME_LESSONS` spread at the bottom of that file.                                           |
| `src/playlab/playlab.css:33`                                      | `@import "./games/door-count/styles/door-count.css";`                                                                                                                                                    |
| `public/…`                                                        | `public/games/asset/teacher.jpg` (via the shared `Teacher`). `public/audio/doors/*.mp3` (28 files, all 28 `door-*` clips). The shared `cheer-*` clips. No `public/games/door-count/`.                    |

## 3. File map

| File                                | Purpose                                                                                                                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DoorCountGame.tsx` (361)           | Root: screen router, the key / vault / corridor celebration chain (`handleCorrect`, `handleKeyArrive`, `interrupt`), the teacher and the vault while playing, and the Back pill |
| `components/DoorLevel.tsx` (269)    | One round: the sign (`QuestionSign`, `Big`), the door row, the narrator, the idle hand and `pick`                                                                               |
| `components/DoorScreens.tsx` (189)  | `DoorHome` (the two module doors), `CorridorClear` (keys into the lock, double door opens)                                                                                      |
| `components/Vault.tsx` (161)        | `Vault` (progress: four lamps) and `FlyingKey` (the three-act key flight, landing on a timer)                                                                                   |
| `components/WordArt.tsx` (41)       | The MORE/LESS picture behind the home's More & Less door                                                                                                                        |
| `components/DoorCountIcon.tsx` (64) | Library card picture, built from `DoorLeaf`, `Item` and `Key`                                                                                                                   |
| `store/doorStore.ts` (69)           | `useDoorStore` (persisted)                                                                                                                                                      |
| `styles/door-count.css` (**998**)   | `dc-*` and `dcicon-*`. It also holds the rules for the shared `Teacher` and `DoorArt` (see 10).                                                                                 |

Data and art in `shared/`:

- `src/playlab/shared/art/door-count/levels.ts` (375): the levels, modules, `answerFor`, paint, corridor maths
- `src/playlab/shared/art/DoorArt.tsx` (418): `Door`, `DoorLeaf`, `Item`, `Key`, `VaultDoor`, `ExitDoor`, `DustMotes`
- `src/playlab/shared/art/Teacher.tsx` (81): the photo teacher

There is no `NEW-CLIPS.json` or `HOW-TO-PLAY.json`.

## 4. Architecture

### 4.1 Screen flow

```
home ──tap a module door (gate → card)──► play: door 0 … 11 ──► final (the end, no buttons)
 ▲                                          │  after doors 3 and 7: CorridorClear overlay (3 s)
 └──────────── Back pill ───────────────────┘
home ── Back pill ──► router.replace(PORTAL_ROUTE)
```

- `DoorScreen = "home" | "play" | "final"` (`doorStore.ts:7`).
- `toBucket` (`DoorCountGame.tsx:35`) maps `home` → `"menu"`; `play` and `final` → `"play"`.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: () => setScreen("home") })`.
  There is no `silentScreen`, so the default `"splash"` never matches and music starts on the home screen.
- `handlePop` (`DoorCountGame.tsx:133`) calls `interrupt()` first. `"menu"` → home. `"play"` →
  that module's `final` if every door is open, otherwise `play`. In a lesson the module is the
  lesson's. (`nextLevel` puts a finished module's progress back to 0, so after the end this is
  `play`.)
- The screens cross-fade in one `AnimatePresence` with `SCREEN_TRANSITION` from
  `@shared/constants/transitions`. Its exit has `pointerEvents: "none"`.
- Inside `play`, a nested `AnimatePresence mode="sync"` slides rounds with `SLIDE` (0.5 s). The
  rounds are keyed `${moduleId}-${levelIndex}`. The teacher, the vault and the flying key stay
  outside the slide, so they do not move with it.
- `playing = screen === "play" && levelIndex < total`. The teacher, the vault and the
  `FlyingKey` render only while `playing`.

### 4.2 State

`store/doorStore.ts` — `useDoorStore`, `persist` name `door-count-progress`, no `version`.

| Field / action   | Meaning                                                                               |
| ---------------- | ------------------------------------------------------------------------------------- |
| `screen`         | `"home" \| "play" \| "final"` (not persisted)                                         |
| `moduleId`       | `"count" \| "compare"`, the module being played or last played                        |
| `progress`       | `{ count, compare }`: 0-based door each module is on. It goes back to 0 at the end.   |
| `setScreen(s)`   | plain setter                                                                          |
| `openModule(id)` | `moduleId = id`, `screen = "play"`. A finished module's progress is reset to 0 first. |
| `nextLevel()`    | `progress[moduleId] + 1`. Reaching `levelCount`: progress 0 and `screen: "final"`.    |

- `partialize`: `{ progress, moduleId }`.
- `merge` (`doorStore.ts:56-67`): `moduleId` via `oneOf(…, MODULE_ORDER, current)`; each
  progress via `wholeNumber(…, 0, levelCount(id), 0)`.
- The whole game and both lessons share this one store. A lesson's progress is the module's
  progress.

Local state in the root:

- `cheer` (the teacher jumps)
- `flight: KeyFlight | null`
- `landed` (key inside, so its lamp shows)
- `vaultOpen`, `flash`, `clearing`
- `genRef`: a generation counter that `interrupt()` bumps
- `canvasRef`, `mouthRef` (the vault mouth the key aims at)

In `DoorLevel`: `solved`, `wrong`, `hand`, `touched`, `doorRefs` (door label → element).

### 4.3 Data model

`src/playlab/shared/art/door-count/levels.ts`:

- `DoorLevel { id, theme: ItemTheme, doors: DoorSpec[], ask: Ask }`. `DoorSpec { label, count }`
  is built by `row(...counts)`, so labels run 1..n. `Ask` is `{ kind: "find", count }` or
  `{ kind: "which", want: "more" | "fewer" }`.
- `COUNT_LEVELS` (12) and `COMPARE_LEVELS` (12). `MODULES` holds `title`, `blurb`, `theme` and
  `levels` for each module. `MODULE_ORDER = ["count", "compare"]`.
- The answer is derived, never stored: `answerFor(level)` returns a door label. For `find` it is
  the door whose `count` matches, or `doors[0].label` if none does. For `which` it is the max or
  min, and the first one wins a tie. `isCorrect(level, label)` compares against it.
- Paint: `paintFor(moduleId, levelIndex, doorIndex)` picks one of 8 `PALETTES` of 5 door
  colours, shifted by 3 for `compare`. `modulePaint` gives the home doors' colours.
- Corridors: `keysBefore(i) = i % 4` and `clearsCorridor(i)` (the 4th door of a corridor).
  `homeTilt(i)` is a deterministic wobble (`unit` hash).
- The narrator clip id is built from the data (`askClip`, `DoorLevel.tsx:37`):
  `door-find-<count>-<theme>` or `door-which-<want>-<theme>`. All 23 distinct ids exist in
  `manifest.json` (find-4-ball is used twice).
- **No self-check function exists in the repo.** Nothing in code checks these things:
  - exactly one door answers a `find`
  - there are no ties on more/fewer
  - each `askClip` id exists in the manifest

  Today any change to the levels must be checked by hand (see 9 and 11).

### 4.4 Component tree

```
DoorCountGame
└─ GameStage
   └─ .dc-root
      ├─ .dc-canvas (container-type: size)  ← canvasRef
      │  └─ .dc-stage (--u)
      │     ├─ AnimatePresence
      │     │  ├─ DoorHome { progress, only: lesson, onOpen }  → Door × 1–2, WordArt, Key, Teacher(cheer=false)
      │     │  ├─ (play) AnimatePresence mode="sync" → DoorLevel { level, moduleId, index, locked: clearing, onCorrect }
      │     │  │     ├─ DustMotes, QuestionSign { level } → Big
      │     │  │     ├─ motion.button.dc-door-slot × doors → Door { count, paint, theme, won, rattle, delay }
      │     │  │     ├─ TeachingHand (idle)
      │     │  │     └─ Confetti (solved)
      │     │  └─ (final) GameEnd { cheerId: "door-hooray" }, over TotWorld scene="hall"
      │     ├─ (playing) Teacher { cheer, say }, Vault { keys, open, flash, mouthRef }, FlyingKey { flight, onArrive }
      │     └─ AnimatePresence → CorridorClear (clearing)
      └─ NavPillButton (pinned, tone "kitchen"; not on final)
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `useScheduler`, `NavPillButton`, `PORTAL_ROUTE`,
  `SCREEN_TRANSITION`, `useHowToPlay().gate` (passes the module id so the card is the module's),
  and `useGameLesson`.
- `useIdleHand` + `TeachingHand` for the hint hand. The position is measured by hand (see 11).
- `@shared/art/DoorArt` and `@shared/art/Teacher` (both styled in this game's CSS), and
  `@shared/art/door-count/levels`.
- `Confetti`, `Ripple` (vault shock, key eruption), `GameEnd` (the end), `cssVars`.
- `registerTarget` and `toRootPoint` from `@shared/utils/pointer`.
- Voice: `playClip`, `sayAfter`, `stopVoice` and `clipText` from `@shared/audio/voice`;
  `cheerFor` from `@shared/audio/cheers`.
- SFX: `playClickSound`, `playKnockSound`, `playDoorOpenSound`, `playCorrectSound`,
  `playStarPop`, `playClinkSound`, `playFanfare`.

## 5. Round lifecycle

1. **Mount.** `DoorLevel` slides in. The doors arrive in turn: `y` 8% → 0, with a delay of
   0.08 + i·0.1 s.
2. **Question.** After `ASK_AFTER_MS = 400` it queues `sayAfter(startClip(moduleId))` on the
   module's first door, then `sayAfter(askClip(level))`. Lines are queued, never cut.
3. **Hint hand.** `useIdleHand(!solved && !locked, `${moduleId}#${index}`)` decides when (at
   once for the game's first hint, then after 10 s with no touch). When idle:
   - the answer door's centre is measured in rAF, again at `DOORS_SETTLED_MS = 800` and on resize
   - `TeachingHand` comes from below-right of the door
   - on the module's first door, before any touch, it also says `door-demo-door` after 450 ms
4. **Tap.** `pick(label)` sets `touched`.
   - Wrong: `playKnockSound`, and `wrong = label` makes the door rattle for `SHAKE_MS = 460`. The
     door stays tappable.
   - Right: `playDoorOpenSound` + `playCorrectSound`, `solved = true`, then
     `onCorrect(centre of the door)`.
5. **Celebration** (`handleCorrect`, root). It captures `gen`, and every timer checks `alive()`.
   - `cheer = true`; `playClip(cheerFor(levelIndex))`. The teacher's bubble shows
     `clipText(cheerFor(levelIndex))`.
   - At `KEY_LINE_MS = 1100`: `sayAfter("door-key")`.
   - If the vault mouth and the canvas exist:
     - `flight = { from, mid = canvas centre, to = vault mouth }`
     - at 260 ms `playStarPop`; at `VAULT_OPEN_MS = 780` `vaultOpen = true`
     - `FlyingKey` lands on a timer, `FLIGHT_MS = 1600`, which calls `handleKeyArrive`: flight
       cleared, `landed`, vault closed, `flash` for `FLASH_MS = 700`, `playClinkSound`

     If they do not exist, the key just counts (`landed = true` + `playStarPop`).
6. **Advance.**
   - If `clearsCorridor(levelIndex)` and it is not the module's last door: at `SOLVED_MS = 3200`
     `clearing = true`, `playFanfare`, `sayAfter("door-corridor-clear")`. At 3200 +
     `CLEAR_MS = 3000` the overlay clears, `nextLevel()` runs, and the vault shows 0 keys again.
   - Otherwise `nextLevel()` runs at 3200 ms.
   - `locked={clearing}` stops taps under the overlay. `solved` already stops them earlier.
7. **End.** `nextLevel` on door 12 sets `final`. `GameEnd` says `door-hooray`. Replay in the
   Library's report remounts the game on the home screen.
8. **Interrupt.** `interrupt()` runs on Back, history pop and opening a module. It
   bumps `genRef`, calls `stopVoice()` and resets every overlay flag, so no stale timer can
   advance a screen the child has left.
9. **Saved.** Only `progress` and `moduleId` are saved, after every door.

## 6. Lessons (split games only)

- `useGameLesson()` → `lesson` is `"count"` or `"compare"` (anything else is ignored).
- The home shows only the lesson's door (`DoorHome only={lesson}`; `.dc-doors[data-n="1"]`).
  Tapping it calls `gate(() => open(id), id)`. The game is in `LESSON_HOME_GAMES`, so the card
  shows here, not before mount.
- `handlePop` sends `"play"` to the lesson's module even if the store's `moduleId` is the other
  one. `useGameSession` makes a lesson always re-enter on home.
- Back from play goes to the lesson's home door (aria "Back to the door"). From home it goes to
  `PORTAL_ROUTE`.
- The lesson uses the same `door-count-progress` store, so playing "Doors: Count" moves the whole
  game's Count progress too.

## 7. Audio

All clips are in `src/playlab/shared/audio/manifest.json`, and the MP3s are in `public/audio/doors/`.

| Clip                                                                           | When                                                         |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `door-home` ("Key Quest")                                                      | `DoorHome` mount (`playClip`)                                |
| `door-start-count` / `door-start-compare`                                      | before the question on a module's first door                 |
| `door-find-<n>-<theme>` (11 ids) / `door-which-<more\|fewer>-<theme>` (12 ids) | the question (`askClip`)                                     |
| `door-demo-door` ("Tap this door!")                                            | with the hand, first door only, until the first touch        |
| `cheer-*` via `cheerFor(levelIndex)`                                           | right answer. The numeric seed rotates through the 5 cheers. |
| `door-key` ("A key!")                                                          | 1.1 s after a right answer                                   |
| `door-corridor-clear`                                                          | the corridor's double door opens                             |
| `door-hooray` ("Hooray!")                                                      | the end (`GameEnd`)                                          |

- Several screen texts are typed instead of read with `clipText`: the sign, the home title, the
  `CorridorClear` aria-label. They match the clip texts today (see 11).
- SFX: `playKnockSound` (wrong door), `playDoorOpenSound` + `playCorrectSound` (right door),
  `playStarPop` (key born), `playClinkSound` (key into the vault), `playFanfare` (corridor
  cleared), `playClickSound` (buttons). Music is the shared session track.
- There is no `NEW-CLIPS.json`; every clip the code names is recorded.

## 8. Styling and layout

- `styles/door-count.css`, prefixes `dc-` (game and shared art) and `dcicon-` (Library card).
  Other games' CSS restates `.dc-teacher*` under their own wrappers (number-safari, pond-numbers,
  on-off, find-the-mouse, sort-two-ways, blend-read, birthday-party, `ng.css`, `show.css`), but
  none defines new `dc-` rules.
- **One design unit.**
  - `.dc-root` > `.dc-canvas` (`container-type: size`) > `.dc-stage`, which declares
    `--u: min(1cqh, 0.5625cqw)` (1% of the height of the largest 16:9 box) and
    `--dc-floor: 74%`.
  - Sizes and horizontal offsets are multiples of `u` measured from the centre, and the corridor
    fills the screen.
  - The vertical budget is in the file header: sign 2–14u, doors 16–74u, floor from 74u.
- **Portrait**: `@container (max-aspect-ratio: 1 / 1)` (`door-count.css:773`).
  - `--u: min(1cqh, 1.5cqw)` and `--dc-floor: 70%`
  - door heights are set by `data-n` (34u / 25u / 20u)
  - no teacher: `.dc-stage .dc-teacher { display: none }`, scoped to this game's stage because
    other games mount the same `Teacher` and class names are global. He is still mounted, so his
    praise is only heard there, not read.
  - the vault is a strip: a steel pill in the top right corner (`right: 16px; top: 12px`, level
    with the Back pill) holding the four lamps in a row; `.dc-vault-door` is not drawn. A key
    still flies in: `.dc-vault-mouth` is the next empty lamp (`Vault` passes `--dc-keys` through
    `cssVars`; a lamp is 4.4u wide and they stand 1.2u apart), and it glows while it waits
- **The Back pill's gutter**: the sign is
  `width: min(calc(100% - 340px), calc(112 * var(--u)))` (line 141), or `100% - 130px` in
  portrait, so it never sits under the pinned pill.
- z-index:

  | z-index | Layer            |
  | ------- | ---------------- |
  | 2       | `.dc-doors`      |
  | 4       | `.dc-sign`       |
  | 5       | `.dc-vault`      |
  | 19      | `.dc-erupt`      |
  | 20      | `.dc-flying-key` |
  | 30      | `.dc-clear`      |

  `.dc-teacher` must have **no** z-index or transform (see 10).

- Animation: one CSS keyframe, `dc-spill` (light from an open door). Everything else is Framer:
  door arrival, sign drop, rattle, key flight, vault door `rotateY`, lock keys.
  There is no `prefers-reduced-motion` rule.
- Focus: `.dc-door-slot--tappable:focus-visible` gives keyboard users a ring (line 681).

## 9. How to extend

- **Add or change a door** in `COUNT_LEVELS` / `COMPARE_LEVELS`
  (`src/playlab/shared/art/door-count/levels.ts`):
  - Use `row(...)` and an existing `ItemTheme`, with counts 1–5. `DoorArt` lays out up to 5
    items, and `.dc-doors[data-n]` has CSS for 3, 4 and 5 doors.
  - Check by hand, because nothing does it for you:
    - one door matches a `find`
    - the max/min is unique for `which`
    - neighbouring levels do not share an answer position
  - Make sure the clip `door-find-<n>-<theme>` / `door-which-<want>-<theme>` exists in
    `manifest.json` and is recorded. Otherwise the question is silent.
- **Keep the module length a multiple of 4.** `keysBefore` and `clearsCorridor` assume corridors
  of `LEVELS_PER_CORRIDOR`. `DoorHome` shows `ceil(levelCount / 4)` keys.
- **Add a theme**: add it to `ItemTheme`, `ITEM_NAMES` and `ITEM_NAME_ONE`; draw it in
  `Item` (`src/playlab/shared/art/DoorArt.tsx`); record its clips.
- **Add a third module**:
  - extend `ModuleId`, `MODULES` and `MODULE_ORDER`
  - add the new key to the store's `progress` default and its `merge`
  - add `startClip` and a `door-start-<id>` clip
  - add a `howToPlay.ts` module entry and a `gameLessons.ts` row
  - check the home layout for 3 doors (`.dc-doors[data-n="3"]`)
- **Change timings**: `SOLVED_MS`, `CLEAR_MS`, `VAULT_OPEN_MS`, `FLASH_MS`, `KEY_LINE_MS`
  (`DoorCountGame.tsx:55-64`). `FLIGHT_MS` (`Vault.tsx:46`) must stay below `SOLVED_MS`. Also
  `SHAKE_MS`, `ASK_AFTER_MS` and `DOORS_SETTLED_MS` (`DoorLevel.tsx:24-33`).
- **Change the teacher**: the photo path is `TEACHER_PHOTO` in `src/playlab/shared/art/Teacher.tsx`.
  Six other games and the `ng` and `show` kits show it, so changing it changes them all.

## 10. Gotchas

- **This stylesheet styles shared art.**
  - `.dc-teacher*` (407-464; hidden upright at 815, under `.dc-stage` only) styles `Teacher`.
    Six other games import
    `Teacher` (blend-read, find-the-mouse, number-safari, on-off, pond-numbers, sort-two-ways),
    and so do the `ng` and `show` kits, each of which many games use.
  - The `DoorArt` rules (`.dc-art` 106, `.dc-mote` 113, `.dc-door*` 246-361, `.dc-leaf*`
    367-394, `.dc-exit*` 619-660, `.dc-shock` 752) style `DoorArt`; number-hunt draws its
    `Item`.

  Renaming or deleting rules here changes those games.

- **The teacher's blend.** `mix-blend-mode: multiply` on `.dc-teacher-photo` works only if
  nothing between the image and the canvas creates a stacking context. That means no z-index,
  transform, opacity or filter on `.dc-teacher` or its parents. Framer animates the `<img>`
  itself (comment at `door-count.css:396-405`).
- **The key lands on a timer** (`FlyingKey`, `Vault.tsx:122-125`), never on
  `onAnimationComplete`. A backgrounded tab would otherwise leave the corridor waiting forever.
- **`genRef` / `interrupt()` is the cancel mechanism.** A new timer in the celebration chain must
  check `alive()`, or it can fire onto the next screen.
- **The key's path mixes two coordinate roots.** `from` comes from `.dc-level` and `to` from
  `.dc-canvas`. They line up only because `.dc-canvas`, `.dc-stage`, `.dc-slide` and `.dc-level`
  are all `inset: 0`. Do not pad or offset one of them.
- **A wrong door is not crossed out.** This is a deliberate exception to the GAME_DEV "wrong
  stays crossed out" rule (comment at `DoorLevel.tsx:69-70`).
- **Two names.** Change the card title in `games.ts` and the in-game "Key Quest" (sign text and
  the `door-home` clip) together, if at all.
- **The Library card picture uses `.dcicon-*` classes.** `GAME_DEV.md:150` says the Library page
  does not load `playlab.css` (see 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `levels.ts:40 ITEM_NAME_ONE`, `levels.ts:59 DoorSpec`, `levels.ts:64 Ask`, `levels.ts:89 COUNT_LEVELS`, `levels.ts:125 COMPARE_LEVELS`, `levels.ts:179 GameModule`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `DoorCountGame.tsx:39-44`: two orphan doc comments sit above `SLIDE`. The first says the
  screens use `PAGE_TRANSITION`, but the code uses `SCREEN_TRANSITION`; the second
  ("Screens cross-fade…") documents nothing. Low; merge them into one accurate comment.
- `components/DoorLevel.tsx:91-98`: an orphan JSDoc ("THE DOOR TEACHES ITSELF… loops until the
  child touches anything") sits on top of the narrator effect's own comment. It describes the old
  hand; the hand is now `useIdleHand`. Low; move it to the hand effect or delete it.

### Duplication

- `components/DoorLevel.tsx:232-246` (`QuestionSign`) builds the question text by hand, and the
  same sentence is the `askClip` clip text. Low. The same goes for `DoorScreens.tsx:60` ("Key
  Quest" = `door-home`) and `DoorScreens.tsx:148` (aria-label = `door-corridor-clear`). GAME_DEV
  says screen text comes from `clipText(id)`. Keep the coloured `Big` word by splitting the clip text around it, or at least
  read the plain strings with `clipText`.
- `components/DoorLevel.tsx:112-140` measures the hand in rAF, re-measures on a settle timeout
  and on resize, and keys it by round. That is what `useHandAt` in
  `src/playlab/shared/hooks/useHandBetween.ts:25` does. Number Pals has the same block
  (`number-match/components/RoundBoard.tsx:172-200`). Low; use `useHandAt`, adding a
  settle re-measure option there if needed.

### Oversized / mixed responsibilities

- `styles/door-count.css` holds the shared `Teacher` and `DoorArt` rules (see 10). Medium:
  six other games, two kits and number-hunt depend on this game's stylesheet for a shared
  component's look. Move those
  rules into a stylesheet beside `src/playlab/shared/art/` and import it from `playlab.css`.
- `DoorCountGame.tsx` (361 lines) holds the screen router plus the celebration state machine
  (`handleCorrect`, 67 lines, six flags). Within limits; if it grows, move the key/vault/corridor
  chain into a `useKeyCelebration` hook.

### Security

None found. One persisted store (`door-count-progress`) is checked in `merge` with `oneOf` and
`wholeNumber`. There is no `innerHTML`, `eval`, URL input, fetch or external link.

### Other issues noticed

- `components/DoorCountIcon.tsx` (whole file), with its styles at `styles/door-count.css:891-995`:
  the Library card picture is laid out by `.dcicon-*` classes that exist only in this game's
  stylesheet. `GAME_DEV.md:150` and the comments in other icons (e.g.
  `src/playlab/games/burj-lift/components/BurjLiftIcon.tsx:8`) say the Library page does not load
  `playlab.css`. So on a cold load of the Library the card may render unstyled; after a game has
  been opened in the same tab the CSS is present. Medium, but not seen in a browser — check it.
  Fix with inline styles, as the newer icons do.
- `src/playlab/shared/art/door-count/levels.ts:221-231`: `answerFor` falls back to `doors[0]`
  when no door holds the `find` count, and silently takes the first door on a more/fewer tie.
  There is no check function in the repo. (The checks described in the project notes were a
  scratch script outside the repo.) Low. Add a `checkLevels()` covering one answer per level, no
  ties and every `askClip` in the manifest; run it from a shared check script or a test.

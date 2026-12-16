# Number Pals (card: "Number Match") — developer notes

> Folder: `src/playlab/games/number-match/` · Root: `NumberMatchGame.tsx` (`export function NumberMatchGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The Library card is titled "Number Match". Inside the game the title reads "Number Pals"
(`MatchScreens.tsx:68`, clip `pals-home`). The id, route and CSS prefix stay `number-match` / `nm-`.

## 1. What the child does

The game is one puzzle, twelve times, under a candy-coloured sky. A row of cards each holds a
different number of the same thing (cupcakes, apples, …), with an empty socket under each card.
The same numbers lie loose in a tray below. The child puts each number under the card it counts:

- by dragging it onto a socket, or
- by tapping the number (it lifts) and then tapping a socket.

A wrong socket refuses the number: it thuds, the narrator says "Try again!", the number shakes
and the socket bumps. Nothing is crossed out. A right number flies into the socket, snaps, and
the narrator says its name ("Three"). The card gets a tick, and the round's things spray out of
the socket.

When every socket is full the friend jumps and cheers. Then the round's **sticker** (a picture
of the thing just counted) bursts up to fill the screen and slaps into the next slot of a
sticker book. Every 4 stickers fill a page, and the page turns with a fanfare. After 12 rounds
"The book is full!" shows all three pages.

One friend stands beside the cards the whole time: a photo, `public/games/asset/ch2.jpg`, drawn
with `mix-blend-mode: multiply` and no frame.

| Page | Rounds                               | Cards                            |
| ---- | ------------------------------------ | -------------------------------- |
| 1    | 4 (cupcakes, apples, balloons, fish) | 3 cards, small far-apart counts  |
| 2    | 4 (ducks, stars, bugs, flowers)      | 3 cards, up to 5, close together |
| 3    | 4 (kites, leaves, boats, bells)      | 4 cards                          |

The home screen is the sticker book's cover. It has 12 slots, the won ones filled in, and the
cover itself is the start button. There is also a "Start" / "Keep going" button, and a
"New book" button once at least one sticker is won.

## 2. How it is wired into the portal

| Where                                                             | What                                                                                                                                                                                                                                                      |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:133-141`                                  | id `number-match`, title "Number Match", `category: "numbers"`, shown                                                                                                                                                                                     |
| `src/constants/gameLessons.ts`                                    | not split                                                                                                                                                                                                                                                 |
| `src/constants/shelfTitles.ts:104`                                | "Number Match-Up" (numbers), after Count & Match and Number Hunt                                                                                                                                                                                          |
| `src/features/super-admin/library/GamePlayer.tsx:67-69`           | `"number-match"` → `NumberMatchGame`                                                                                                                                                                                                                      |
| `src/playlab/shared/constants/howToPlay.ts:474-477`               | one flat two-line entry. In `GATED_GAMES` (line 942), not in `LESSON_HOME_GAMES`.                                                                                                                                                                         |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:161, 190` | `"number-match": NumberMatchIcon` (`components/NumberMatchIcon.tsx`)                                                                                                                                                                                      |
| `src/playlab/playlab.css:35`                                      | `@import "./games/number-match/styles/number-match.css";`                                                                                                                                                                                                 |
| `public/…`                                                        | `public/games/asset/ch2.jpg` (the friend). `public/audio/pals/` (18 MP3s, all 18 `pals-*` clips). `public/audio/numbers/1–5.mp3`, `public/audio/instructions/{watch-carefully,try-again}.mp3`, and the shared `cheer-*`. No `public/games/number-match/`. |

## 3. File map

| File                                  | Purpose                                                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `NumberMatchGame.tsx` (260)           | Root: screen router, the win chain (`handleSolved`: cheer → sticker → page turn → next), `interrupt`, the Back pill |
| `components/RoundBoard.tsx` (**502**) | One round: cards, sockets, tray, drag/tap, flight, answer check, idle hand, question voice                          |
| `components/StickerBook.tsx` (234)    | `BookPage`, `StickerReward` (one sticker into the book), `PageTurn` (a full page turns)                             |
| `components/MatchScreens.tsx` (221)   | `MatchHome` (the book cover) and `MatchFinal` (all pages)                                                           |
| `components/Pal.tsx` (88)             | The photo friend: speech bubble, shadow, jump/breathe. It hides itself if the photo fails to load.                  |
| `components/NumberMatchIcon.tsx` (45) | Library card picture (`nmicon-*`)                                                                                   |
| `store/matchStore.ts` (54)            | `useMatchStore` (persisted)                                                                                         |
| `styles/number-match.css` (**967**)   | `nm-*` and `nmicon-*`, plus the rules for the shared `MatchArt` (see 10)                                            |

Data and art in `shared/`:

- `src/playlab/shared/art/numbers/matchRounds.ts` (190): `ROUNDS`, `Thing`, names, `trayFor`,
  `answerFor`, `pageOf`, `completesPage`, `STICKERS`, `paintFor`
- `src/playlab/shared/art/numbers/MatchArt.tsx` (327): `Card`, `Chip`, `Socket`, `ThingArt`,
  `Sticker`, `Drift`. Count & Match (`number-groups`) uses these too.

There is no `NEW-CLIPS.json` or `HOW-TO-PLAY.json`.

## 4. Architecture

### 4.1 Screen flow

```
home ──cover / Start (gate → card)──► play: round 0 … 11 ──► final ──Play again──► play (new book)
 │  └─ New book (gate) ──► play (done = 0)      │  each win: cheer 1 s → StickerReward
 ▲                                              │  rounds 3, 7: then PageTurn (3 s)
 └──────────────── Back pill ───────────────────┘
home ── Back pill ──► router.replace(PORTAL_ROUTE)
```

- `MatchScreen = "home" | "play" | "final"` (`matchStore.ts:7`).
- `toBucket` maps `home` → `"menu"`; `play` and `final` → `"play"`.
- `useGameSession({ screen, step, onHistoryPop: handlePop, onEnter: () => setScreen("home") })`.
  There is no `silentScreen`, so music starts on the home.
- `handlePop` calls `interrupt()`. `"menu"` → home. `"play"` → `final` if the book is full,
  else `play`.
- Screens cross-fade with `SCREEN_TRANSITION` (exit `pointerEvents: "none"`). Inside `play`,
  rounds slide with `SLIDE` (0.45 s) in an `AnimatePresence mode="sync"`, keyed by `done`. The
  `Drift` sky sits behind every screen, so it never restarts.
- `StickerReward` and `PageTurn` are overlays at z 50, in their own `AnimatePresence`.

### 4.2 State

`store/matchStore.ts` — `useMatchStore`, `persist` name `number-match-progress`, no `version`.

| Field / action | Meaning                                                                           |
| -------------- | --------------------------------------------------------------------------------- |
| `screen`       | `"home" \| "play" \| "final"` (not persisted)                                     |
| `done`         | Rounds won = stickers in the book = the 0-based round being played (12 when full) |
| `setScreen(s)` | plain setter                                                                      |
| `start()`      | `screen: "play"`. A full book restarts at 0.                                      |
| `nextRound()`  | `done + 1`. At 12 it also sets `screen: "final"`.                                 |
| `restart()`    | `done: 0, screen: "play"`                                                         |

- `partialize`: `{ done }`. `merge`: `done: wholeNumber(asRecord(persisted)?.done, 0, TOTAL_ROUNDS, 0)`.

Local state in the root:

- `cheer`, `reward`, `turning`
- `genRef`, bumped by `interrupt()` and on unmount

In `RoundBoard`:

- `placed` (card index → number), `picked`, `drag`, `flight`, `wrong`, `bump`, `hand` (with a
  `key`), `touched`
- refs:
  - `dragRef` (`HeldState` with x/y/tilt, read by the window listeners)
  - motion values `ghostX`, `ghostY`, `tiltTarget` → `ghostTilt` (spring)
  - `chipRefs` (value → element), `socketRefs` (card index → element), `solvedRef`

### 4.3 Data model

`src/playlab/shared/art/numbers/matchRounds.ts`:

- `Round { id, thing: Thing, cards: number[] }`. `ROUNDS` has 12 rows, one per `Thing`, so
  `STICKERS = ROUNDS.map(r => r.thing)`.
- Nothing is stored twice:
  - The answer for socket `i` is `answerFor(round, i) = cards[i]`.
  - The tray is `trayFor(round, index)`: the cards sorted by a deterministic hash (`unit`),
    rotated by one if the result lines up with the card order. It never uses `Math.random`.
  - The sticker is the round's `thing`.
- `ROUNDS_PER_PAGE = 4`. `pageOf(i)` is 1-based, and `completesPage(i)` is true for rounds 3, 7
  and 11.
- `paintFor(index, cardIndex)` picks from 4 palettes of 4 card colours.
- `THING_NAMES` (plural) builds the question clip id `pals-ask-<plural>`. `thingName(thing, n)`
  gives singular/plural for aria labels.
- The `Round` comment says cards are "Always all different". The board relies on that, since
  `chipRefs` and `used` are keyed by value. **No self-check function exists**, so nothing checks
  that, or that counts are 1–5 (`number-<n>` clips and the `.nm-thing[data-at]` layouts stop at
  5), or that `pals-ask-<plural>` exists for each thing. Today this must be checked by hand
  (see 9 and 11).

### 4.4 Component tree

```
NumberMatchGame
└─ GameStage
   └─ .nm-root
      ├─ .nm-canvas (container-type: size)
      │  └─ .nm-stage (--u)
      │     ├─ Drift (sky)
      │     ├─ AnimatePresence
      │     │  ├─ MatchHome { done, onStart, onRestart }  → Sticker / ThingArt × 12, Button, Pal(say="Count with me!")
      │     │  ├─ (play) AnimatePresence mode="sync" → RoundBoard { round, index: done, locked, onSolved }
      │     │  │     ├─ .nm-ask, Card × n, button.nm-socket × n (Socket | Chip big + Ripple + Burst)
      │     │  │     ├─ motion.button.nm-chip × tray (Chip)
      │     │  │     ├─ .nm-ghost (motion values), .nm-flight (Chip big)
      │     │  │     ├─ TeachingHand (idle)
      │     │  │     └─ Confetti (done)
      │     │  └─ MatchFinal { onAgain }  → GodRays, BookPage × 3, Button, Pal(cheer), Confetti, CelebrationMotif
      │     ├─ (playing) Pal { cheer, say }
      │     └─ AnimatePresence → StickerReward { index } | PageTurn { page }
      └─ NavPillButton (pinned, tone "plum")
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `useScheduler`, `useHowToPlay().gate`, `NavPillButton`,
  `PORTAL_ROUTE`, `SCREEN_TRANSITION`.
- `@shared/art/numbers/*` (data and drawings).
- Celebration pieces: `Burst`, `Confetti`, `Ripple`, `GodRays`, `CelebrationMotif`, and `Button`.
- `useIdleHand` + `TeachingHand` for the hint. The position is measured by hand (see 11).
- `findDropTarget`, `registerTarget` and `toRootPoint` from `@shared/utils/pointer`; `cssVars`.
- Voice: `playClip`, `sayAfter`, `stopVoice`, `clipText`; `cheerFor`.
- SFX: `playPickUpSound`, `playSnapSound`, `playThudSound`, `playCorrectSound`, `playFanfare`,
  `playClickSound`.
- **Not used**: `useDragDrop`. The drag is hand-written so it can tilt the ghost (see 11).

## 5. Round lifecycle

1. **Mount.** `RoundBoard` slides in (keyed by `done`). The cards arrive with a delay of
   0.06 + i·0.09 s. After `ASK_AFTER_MS = 350` it calls
   `sayAfter("pals-ask-" + THING_NAMES[thing])`.
2. **Hint hand.** `useIdleHand(!done && !locked && !drag && !flight, handKey)` with
   `handKey = ${index}#${placed count}`. Every number placed restarts the clock. When idle:
   - the hand runs from the chip that belongs to the first empty card to that card's socket
   - it is measured in rAF, again at `BOARD_SETTLED_MS = 900` and on resize
   - it renders only if `hand.key === handKey`, so a stale path is never shown
   - on round 0, before any touch, it says `instr-watch-carefully` at 400 ms
3. **Input.**
   - `startDrag` (pointer down on a chip): `setPointerCapture` inside a try/catch,
     `playPickUpSound`, `drag = { value }`.
   - While a drag is live, window listeners move the ghost through motion values. The ghost
     leans: `tilt = clamp(tilt·0.6 + dx·0.7, ±14°)`.
   - `letGo`: a release under `MOVE_SLOP_PX = 8` px is a tap. Otherwise it calls
     `findDropTarget(socketRefs, …, DROP_SLOP_PX = 44, empty only)` → `offer`.
   - `tapChip` toggles `picked`; `tapSocket(i)` offers `picked`.
4. **`offer(value, card, from)`.** It is ignored during a flight, while `locked`, or once solved.
   It sets `touched`.
   - Wrong: `shakeHead`: `playThudSound`, `playClip("instr-try-again")`, the chip shakes and the
     socket bumps for `SHAKE_MS = 440`.
   - Right: `flight` from the chip (or the drop point) to the socket centre.
5. **Landing.** The landing runs on a timer, `FLIGHT_MS = 420` (never `onAnimationComplete`).
   `land()` plays `playSnapSound` and `playClip("number-<value>")`, then sets `placed[card]`.
   When every socket is full, `finish()` (guarded by `solvedRef`) plays `playCorrectSound` and
   calls `onSolved`.
6. **Win chain** (`handleSolved`, root; every step checks `alive()` against `genRef`).
   - `cheer = true` (the `Pal` jumps; its bubble is `clipText(cheerFor(done))`), and
     `cheerLine = sayAfter(cheerFor(done))`.
   - At `CHEER_MS = 1000`: `cheer = false`, `reward = true`. `StickerReward` says `pals-sticker`.
     The sticker flies for `SLAP_MS = 1100`, then sits in its slot with ripples and confetti.
   - If `completesPage(done)` and it is not the last round:
     - at 1000 + `REWARD_MS = 2700`: `reward = false`, `turning = true`, `playFanfare`.
       `PageTurn` says `pals-page-<n>` and turns the leaf at `TURN_AT_MS = 900`.
     - at + `TURN_MS = 3000`: `turning = false` and `nextRound()`.
   - Otherwise it waits for both `cheerLine` and 3.7 s, then `reward = false` and `nextRound()`.
   - `locked = cheer || reward || turning` blocks the board throughout.
7. **End.** Round 12's `nextRound` sets `final`. `MatchFinal` says `pals-book-full`. "Play again"
   calls `interrupt()` then `restart()`.
8. **Saved.** Only `done` is saved, after each round. Back, history pop, Start, New book and
   Play again all call `interrupt()`: it bumps `genRef`, calls `stopVoice()` and clears the
   overlays.

## 6. Lessons (split games only)

Not applicable — the game is not split, and it does not read `useGameLesson()`.

## 7. Audio

All clips are in `src/playlab/shared/audio/manifest.json` and their MP3s exist.

| Clip                                                                                                                 | When                                                                   |
| -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `pals-home` ("Number Pals")                                                                                          | `MatchHome` mount                                                      |
| `pals-ask-<plural>` (12: cupcakes, apples, balloons, fish, ducks, stars, bugs, flowers, kites, leaves, boats, bells) | the question, 350 ms after a round opens                               |
| `instr-watch-carefully`                                                                                              | with the hand, round 0 only, until the first touch                     |
| `instr-try-again`                                                                                                    | wrong socket                                                           |
| `number-1` … `number-5`                                                                                              | the number landing in its socket                                       |
| `cheer-*` via `cheerFor(done)`                                                                                       | round won (a numeric seed, so it rotates)                              |
| `pals-sticker` ("A sticker!")                                                                                        | `StickerReward` mount                                                  |
| `pals-page-1`, `pals-page-2`                                                                                         | `PageTurn` mount. `pals-page-3` is recorded but never played (see 11). |
| `pals-book-full` ("The book is full!")                                                                               | `MatchFinal` mount                                                     |

- The friend's other bubbles are visual only, with no clip: "Count with me!", "One more!",
  "Nice work!", "Every one!".
- Several headings are typed instead of read with `clipText` (see 11).
- SFX: `playPickUpSound` (lift), `playSnapSound` (landing), `playThudSound` (refused),
  `playCorrectSound` (round won), `playFanfare` (page turn), `playClickSound` (buttons). Music is
  the shared session track.
- There is no `NEW-CLIPS.json`; nothing is waiting to be recorded.

## 8. Styling and layout

- `styles/number-match.css`, prefixes `nm-` and `nmicon-`. No other game defines `nm-` rules.
  `src/playlab/shared/kits/ng/styles/ng.css:575` restyles `.nm-socket-hole` under
  `.ng-ncard-slot` (Count & Match).
- **Design unit.**
  - `.nm-root` > `.nm-canvas` (`container-type: size`) > `.nm-stage`, which declares
    `--u: min(1cqh, 0.5625cqw)`.
  - Everything is a multiple of `u`. Only hairlines use px.
  - The board is a flex column, so the slack is shared top and bottom.
- **Portrait**: `@container (max-aspect-ratio: 1 / 1)` (line 766) switches to
  `--u: min(1cqh, 1.5cqw)`. The cards stay in one row and the friend stands underneath. The
  friend is sized in `cqh`, never `%`.
- `@media (prefers-reduced-motion: reduce)` (line 906) stops the socket bump and hides the
  drifting sky and the cover shine.
- z-index:

  | z-index | Layer                                                    |
  | ------- | -------------------------------------------------------- |
  | 2       | `.nm-tick` on a card; `.nm-reward-fly` inside the reward |
  | 40      | `.nm-ghost`                                              |
  | 41      | `.nm-flight`                                             |
  | 50      | `.nm-reward`, `.nm-turn`                                 |

  `.nm-pal` must have no z-index, filter or transform (see 10).

- Keyframes: `nm-bump` (socket refusal). The rest is Framer. Anything Framer moves is centred
  with margin, never `transform` (file header).
- `.nm-thing[data-at="K-of-N"]` lays out up to 5 things on a card (lines 175-260).

## 9. How to extend

- **Change or add a round** in `ROUNDS` (`src/playlab/shared/art/numbers/matchRounds.ts`).
  - Keep `cards` distinct and 1–5, with 3 or 4 cards (`.nm-board[data-n="4"]` is styled).
  - A new `Thing` needs:
    - an entry in `Thing`, `THING_NAMES` and `THING_NAME_ONE`
    - a drawing in `ThingArt` (`MatchArt.tsx`)
    - a recorded `pals-ask-<plural>` clip in `manifest.json`

  Nothing checks these, so check by hand.

- **Keep the round count a multiple of `ROUNDS_PER_PAGE`.** `MatchFinal` draws
  `ceil(TOTAL_ROUNDS / 4)` full pages, and `PageTurn` assumes a full page. Each new page also
  needs a `pals-page-<n>` clip.
- **Book layout**: `COVER_TILT` (`MatchScreens.tsx:33`) has 12 tilts and `TILTS`
  (`StickerBook.tsx:37`) has 4. Both wrap with `%`, so more rounds still work.
- **Timings**: `CHEER_MS`, `REWARD_MS`, `TURN_MS` (`NumberMatchGame.tsx:42-46`). `SHAKE_MS`,
  `FLIGHT_MS`, `MAX_TILT`, the slops, `ASK_AFTER_MS` and `BOARD_SETTLED_MS`
  (`RoundBoard.tsx:32-52`). `SLAP_MS` and `TURN_AT_MS` (`StickerBook.tsx`).
- **Change the friend**: `PHOTO` in `components/Pal.tsx:26`. Use a drawing on white, because the
  blend needs it.
- **Add lessons** (e.g. one per page): read `useGameLesson()` in the root, filter `ROUNDS`, give
  each lesson its own store key, add the rows to `gameLessons.ts`, and add the game to
  `LESSON_HOME_GAMES`. Today none of this exists.

## 10. Gotchas

- **This stylesheet styles shared art.** The rules for `MatchArt` live here: `.nm-sky` (82),
  `.nm-drift` (89), `.nm-card` (142), `.nm-tick` (164), `.nm-thing` / `.nm-art` (175-260),
  `.nm-socket-hole` (286), `.nm-chip-face` / `.nm-chip-glyph` (327-346), `.nm-sticker*`
  (483-493). Count & Match (`src/playlab/games/number-groups/components/CardsRound.tsx:6`,
  `NgMinis.tsx:5`) draws `Chip`, `Socket` and `ThingArt` and relies on them.
- **The friend's blend.** `mix-blend-mode: multiply` on `.nm-pal-photo` needs no stacking
  context between the image and the canvas. Framer animates the `<img>`, never the wrapper
  (`Pal.tsx:16-18`, CSS lines 441-449).
- **The landing is on a timer** (`RoundBoard.tsx:228-232`). An earlier build froze when Motion
  did not fire `onAnimationComplete`.
- **The drag is followed on `window`** (`RoundBoard.tsx:348-371`), so a finger leaving the board
  cannot strand it, and a refused pointer capture is survivable.
- **Values must be unique per round.** `chipRefs`, the tray keys and `used` are keyed by the
  number's value.
- **`genRef` is the cancel switch** for the win chain. Any new timer in `handleSolved` must check
  `alive()`. The non-page path waits on a Promise with a raw `setTimeout`, which is safe only
  because of that check.
- **The Library card picture uses `.nmicon-*` classes**, which the Library page may not have
  (see 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- None.

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 14 lines, 2 copies: `src/playlab/games/number-match/styles/number-match.css:39-52` · `src/playlab/shared/styles/candy.css:23-36`

<!-- /AUTO:DEAD-CODE -->

- `components/StickerBook.tsx:185, 217`: in `PageTurn`, `last` can never be true. The root
  mounts `PageTurn` only when `completesPage(done) && !lastRound` (`NumberMatchGame.tsx:140`), so
  `page` is 1 or 2. As a result the recorded clip `pals-page-3` is never played. Low; drop `last`,
  or decide that the last page should turn too.
- `NumberMatchGame.tsx:30`: an orphan comment ("Screens cross-fade…") documents nothing.
  `NumberMatchGame.tsx:48-59` still says "NUMBER MATCH… Two friends stand either side of the
  cards", but there is one `Pal`. Low; update the comments.
- Stale comments: `components/StickerBook.tsx:91` quotes `pals-sticker` as "A sticker! One more
  for your book!", and `MatchScreens.tsx:162` quotes `pals-book-full` as "The book is full! Every
  one!". The manifest texts are "A sticker!" and "The book is full!". Low.

### Duplication

- `components/Pal.tsx` (whole file) is the shared `Teacher`
  (`src/playlab/shared/art/Teacher.tsx`) with another photo, alt text and class prefix: the same
  props, the same JUMP/BREATHE/shadow motion and the same hide-on-error. Low; give `Teacher` a
  `photo`/`alt`/`className` (or `variant`) prop and delete `Pal`.
- `components/RoundBoard.tsx:292-371` hand-writes a drag: pointer capture, window listeners,
  tap-vs-drop slop, `findDropTarget`. `useDragDrop` (`src/playlab/shared/hooks/useDragDrop.ts:61`)
  does all of this. Only the ghost's tilt is extra. Low; use the hook, and tilt the ghost from
  its move callback or a CSS variable.
- `components/RoundBoard.tsx:145-152, 211-267` (`centreOf`, `land`, `shakeHead`, `offer`) have
  the same shape as `src/playlab/games/counting-numbers/components/LevelScreen.tsx:128-135,
153-193`, which this game was built from. Low; a shared "number into slot" hook would serve
  both (see `../../counting-numbers/game-dev/README.md`).
- `components/RoundBoard.tsx:172-200`: the hand measuring (rAF, a settle timeout, resize, a
  keyed path) is what `useHandAt` (`src/playlab/shared/hooks/useHandBetween.ts:25`) does. The same
  block is in `door-count/components/DoorLevel.tsx:112-140`. Low; use `useHandAt`.
- Screen text typed instead of `clipText`. Low. GAME_DEV says screen text comes from
  `clipText(id)`.

  | Typed text                              | Clip             |
  | --------------------------------------- | ---------------- |
  | `RoundBoard.tsx:384-386` (the question) | `pals-ask-*`     |
  | `MatchScreens.tsx:68` ("Number Pals")   | `pals-home`      |
  | `MatchScreens.tsx:177`                  | `pals-book-full` |
  | `StickerBook.tsx:126`                   | `pals-sticker`   |
  | `StickerBook.tsx:212`                   | `pals-page-<n>`  |

### Oversized / mixed responsibilities

- `components/RoundBoard.tsx`: the `RoundBoard` function runs from line 103 to 502, about 400
  lines. It holds the question voice, the idle hand, the flight timer, window drag listeners,
  answer rules and all rendering. Low. With `useDragDrop` and `useHandAt` it would shrink by
  about 120 lines. The socket and tray could become memoised components.
- `styles/number-match.css` holds the rules for shared `MatchArt` (see 10). Medium: Count & Match
  depends on this game's stylesheet. Move those rules into a stylesheet beside
  `src/playlab/shared/art/numbers/` and import it from `playlab.css`.

### Security

None found. One persisted store (`number-match-progress`) is checked in `merge` with
`wholeNumber`. The photo path is a constant. There is no `innerHTML`, `eval`, URL input, fetch
or external link.

### Other issues noticed

- `components/NumberMatchIcon.tsx` (whole file), with its styles at
  `styles/number-match.css:916-967`: the Library card picture is laid out by `.nmicon-*` classes
  that exist only in this game's stylesheet. `GAME_DEV.md:150` says the Library page does not load
  `playlab.css`, so on a cold load the card may render unstyled. Medium, but not seen in a
  browser — check it. Fix with inline styles, as the newer icons do.
- `src/playlab/shared/art/numbers/matchRounds.ts:90`: there is no self-check for `ROUNDS`
  (distinct cards, counts 1–5, a `pals-ask-*` clip per thing), against GAME_DEV "Make level data
  check itself". Low. Add a `checkRounds()` and run it from a shared check script or a test.

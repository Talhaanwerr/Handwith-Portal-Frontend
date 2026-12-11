# Space ABC (space-letters) — developer notes

> Folder: `src/playlab/games/space-letters/` · Root: `SpaceLettersGame.tsx` (`export function SpaceLettersGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A letter jigsaw set in space. The child builds each letter from its pieces, and each finished
letter is shown with an object word (A apple, B ball …). The card title is "Space ABC".

1. **Splash** ("Space ABC — Build letters among the stars"). It moves on by itself after 2 s
   (`SPLASH_MS`); a tap skips it.
2. **Case choice** ("Which letters?"): two plates, **UPPERCASE ABC** and **lowercase abc**.
   Each case keeps its own progress and finale.
3. **Letter grid** ("Space ABC"):
   - 26 tiles A–Z (or a–z); a built letter has a star;
   - "Letters built n / 26" with a progress bar;
   - the shared Start options: **Start from A/a**, **Continue · x**, and **See my
     alphabet!** once all 26 are built.

   Tapping a tile starts a round at that letter.

4. **A round** (one letter):
   - A white card holds the letter's outline, with the loose pieces scattered below it.
   - The object (a photo, or the anchor drawing) sits beside the card, or above it on
     screens up to 760 px wide.
   - The narrator says the letter name, then the word ("A", "apple!").
   - Pieces per letter:
     - **Capitals: 3 pieces** (`tsplit`: top, bottom-left, bottom-right). Exceptions are H
       (`split`, three vertical) and I (`stack`, three horizontal bands).
     - **Small letters: 2 pieces** (`duo`, a diagonal cut). The exception is `i` (`duoh`).
   - The child **drags** each piece into its own place. A piece counts only when it is let go
     close to _its own_ spot. Then it settles in, with a snap sound, and a star of the star
     row fills.
   - Otherwise the piece goes back to the tray. A soft "not quite" note plays only if it was
     released near the letter; a release in open space is silent.
   - A ghost hand shows the next piece's move: at once the first time in the session, then
     after 10 s with no touch.
5. **Win.** 450 ms after the last piece, the letter is saved as built and "Great job!" plays,
   then a fanfare. The celebration (`SpaceWin`) runs:
   - the letter glows;
   - its pieces lift and orbit it, then click back (chime);
   - a rocket loops around it, leaving a trail;
   - the letter turns into a star constellation;
   - a galaxy burst follows, with stars, ripples and the celebration sound;
   - at 4.5 s, the object, "Great job!", **Again** and **Next** (or **Finish!** on the run's
     last letter).
6. **Finale** (`AlphabetFinale`): the 26 letters of the case, "You did it!", **Play
   uppercase/lowercase letters again** (which resets that case and goes to the grid), and
   Back to Games.

Rounds per run: 26 from Start from A, or only the unbuilt letters with Continue. There are no
other levels.

## 2. How it is wired into the portal

| Where                                                                             | What                                                                                                           |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                                          | `space-letters`, title "Space ABC", `category: "literacy"`. The whole card is hidden because the game is split |
| `src/constants/gameLessons.ts`                                                    | `space-letters-upper` ("Space ABC Big"), `space-letters-lower` ("Space ABC Small"). The key is the letter case |
| `src/constants/shelfTitles.ts`                                                    | Both are in "Letter Hide & Seek" (literacy), with jungle-spy, letter-hunt and dino-dig                         |
| `src/features/super-admin/library/GamePlayer.tsx`                                 | `"space-letters"` → `SpaceLettersGame`                                                                         |
| `src/playlab/shared/constants/howToPlay.ts`                                       | `HOW_TO_PLAY["space-letters"]`: two lines, no per-module lines. In `GATED_GAMES` and `LESSON_HOME_GAMES`       |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx`                          | `SpaceLettersIcon`: a P tile, a pulled-out piece, a dotted route and the hand on a night sky                   |
| `src/playlab/playlab.css`                                                         | `@import "./games/space-letters/styles/space-letters.css";`                                                    |
| `public/games/space-letters/`                                                     | **does not exist**. The CSS still asks for `space.jpg` from it (see 11)                                        |
| `public/games/letter-tracing/objects/`                                            | object photos (`objectPhotoPath`), shared with letter-tracing                                                  |
| `public/audio/letters/`, `public/audio/words/`, `instructions/`, `encouragement/` | the clips listed in 7                                                                                          |

## 3. File map

- `SpaceLettersGame.tsx` (104 lines): the root, which runs the screen router. It defines `toBucket`, `handlePop`, `useGameSession`, and keys the grid per case and the level per letter + case.
- `store/spaceStore.ts` (140 lines): the zustand + persist store, with `builtFor`, `displayLetter`, and `ALPHA` exported as `SPACE_ALPHA`.
- `components/SpaceScreens.tsx` (354 lines): `SpaceBackdrop` (the gradient wash, `SpaceScene` in wide and tall forms, the optional photo layer and a vignette), `SpaceSplash`, `SpaceModeSelect` (the case plates), `SpaceGrid`.
- `components/SpaceLevel.tsx` (**602 lines**): one round. It handles the glyph fit, piece geometry, the tray scatter, the drag, landing, the hint hand and the celebration overlay.
- `components/SpaceWin.tsx` (274 lines): the timed celebration (orbit, rocket, constellation, burst, then the praise and buttons).
- `components/SpaceWinArt.tsx` (38 lines): the `Rocket` and `Star` SVGs.
- `components/VocabObject.tsx` (46 lines): the object card. It shows the photo first, falls back to `ANCHOR_ART`, and is keyed per letter.
- `components/SpaceComplete.tsx` (49 lines): a wrapper around `AlphabetFinale`.
- `components/SpaceLettersIcon.tsx` (56 lines): the Library card picture.
- `styles/space-letters.css` (**622 lines**): the `spl-` rules (screens) and the `sap-` rules (puzzle and win).

There are no `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `constants/` files. The letter data comes
from shared code (4.3).

## 4. Architecture

### 4.1 Screen flow

```
splash ──2 s / tap──▶ mode ──plate──▶ grid ──tile / Start / Continue (gate)──▶ level ⟲ (Next) ──▶ complete
  │                    │  ▲            │  ▲                                     │                  │
  └─ Back to Games ────┴──┼─(portal)   │  └──────────── "Letters" pill ───────┘   Play again ──▶ grid
                          └── Back ────┘                                           Back to Games ──▶ portal
```

- The store's `screen` is one of `"splash" | "mode" | "grid" | "level" | "complete"`.
- The root keys the grid as `grid-${letterCase}` and the level as
  `level-${currentLetter}-${letterCase}`, so **every round mounts fresh**.
- `toBucket`: in the whole game, `level` and `complete` are `"play"` and the rest `"menu"`. In
  a lesson, `splash` and `mode` are `"menu"` and the rest `"play"`.
- `handlePop`: `"menu"` → `grid` (a lesson: `mode`). `"play"` → `level` if a `run` exists,
  else `grid`.
- `onEnter`: a lesson runs `setCase(lesson)`, then `setScreen("splash")`.
- Who moves the screen:
  - `SpaceSplash.go` → `mode`;
  - `SpaceModeSelect.pick` → `grid`;
  - `SpaceModeSelect`'s Back → portal, in both the whole game and a lesson;
  - `SpaceGrid` → `level`, or `complete` when all are built, and Back → `mode`;
  - `SpaceLevel`'s "Letters" → `grid`, and `goNext` → the next letter or `complete`;
  - `SpaceComplete.playAgain` → `grid`.

### 4.2 State

`store/spaceStore.ts`: `useSpaceStore = create(persist(...))`.

| Field / action                             | Meaning                                                                                        |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `screen: SpaceScreen`                      | not persisted                                                                                  |
| `letterCase: "upper" \| "lower"`           | persisted                                                                                      |
| `currentLetter: string`                    | the canonical uppercase letter of the round                                                    |
| `run: LetterRun \| null`                   | the session queue (`@shared/utils/progression`). Not persisted; it stays in memory for the tab |
| `built: string[]` / `builtLower: string[]` | letters built, per case, canonical uppercase (persisted)                                       |
| `setScreen`, `setCase`                     | setters. `setCase` keeps `run`                                                                 |
| `beginRun(startAt, intent)`                | `buildRun(ALPHA, startAt, builtForCase, intent)`                                               |
| `jumpTo(letter)`                           | `jumpRunTo(run, letter)`, or a fresh run from that letter when there is no run                 |
| `advance()`                                | moves the run on. Returns `false` when it is exhausted                                         |
| `markBuilt(l)`                             | adds the letter to the current case's list once                                                |
| `resetProgress(c?)`                        | empties one case's list                                                                        |

- Persist key: `"space-letters-progress"`. No `version`.
- `partialize`: `{ built, builtLower, letterCase }`.
- `merge`: `savedLetters()` (unique A–Z only) and `oneOf` for the case.
- Helpers: `builtFor(state, case)`, `displayLetter(letter, case)`, `SPACE_ALPHA`.

Local state in `SpaceLevel`:

- `placed: PieceKey[]`;
- `drag` (`{piece, x, y}`);
- `flying` (`{id, piece, from → to}`);
- `snapReady` (a faint preview of the held piece, drawn in its real place);
- `celebrating`;
- `hint`;
- refs `targetRefs` (empty slots), `looseRefs` (tray pieces), `assemblyRef`, `ghostRef`,
  `movedRef`, and `flightRef`/`landedRef` (a flight lands once by id).

`SpaceWin` holds only `praised`, which becomes true at 4.5 s so the buttons do not exist until
then.

### 4.3 Data model

The game has no data file of its own. Everything is worked out from the letter:

- **The letters.** `ALPHA` (A–Z) in the store.
- **How a letter is cut.** `layoutForGlyph(shown)` (`@shared/utils/letterJigsaw`):
  - the `LETTER_LAYOUTS` table: `H: split`, `I: stack`, `i: duoh`;
  - otherwise `tsplit` for capitals and `duo` for small letters.

  `piecesFor(layout)` gives `["top","left","right"]`, or `["top","right"]` for the two-piece
  layouts. The completion check, the star row and the hint all count this list; never
  hard-code 3.

- **Geometry.** `useGlyphFit(shown, layout)` (`@shared/components/game/LetterPuzzle`) measures
  the rendered glyph (`fit`, `glyphBox`, `cuts`, and a hidden `measure` node the level must
  render). `pieceGeometry(glyphBox, layout, cuts)` returns `{box, hit, outline}` per piece:
  `hit` is the drop slot and `box` is the drawn piece, both in % of the letter square.
- **The tray scatter** (`scatter` useMemo, `SpaceLevel.tsx:148-175`). Each piece gets a lane:
  - the lane order comes from `hash01(`${shown}|lane|${p}`)` (an FNV-1a string hash), and a
    deal that lands in the original order is rotated by one so the tray never spells the
    letter;
  - lanes run along the piece's short axis (`stacked` = the first piece is wider than it is
    tall);
  - jitter is `SCATTER_MAIN = 1` % along the lane axis and `SCATTER_CROSS = 3` % across it;
  - tilt is up to ±`SCATTER_TILT = 3`°.

  It is deterministic, with no `Math.random`.

- **Vocabulary** (`@shared/art/spaceVocab`):
  - `getLetterWord(letter)` (from the tracing kit's `phonics.ts`: A apple … X box, Y yo-yo,
    Z zebra);
  - `ANCHOR_ART` (the tracing kit's drawings);
  - `objectPhotoPath(word)` → `/games/letter-tracing/objects/<word>.jpg`;
  - `vocabClipId(letter)` → `word-<l>`.
- **No self-check function.** Whether every glyph cuts into usable pieces is decided at
  runtime by the shared jigsaw code. Check new layouts by hand on all 52 glyphs, because
  nothing in the repo runs a check.

### 4.4 Component tree

```
SpaceLettersGame
└─ GameStage > AnimatePresence
   ├─ SpaceSplash {onExitPortal}      SpaceBackdrop, NavPillButton "Back to Games" (pinned), title
   ├─ SpaceModeSelect {onExitPortal}  SpaceBackdrop, NavPillButton (pinned), .sap-mode-btn ×2 (×1 in a lesson)
   ├─ SpaceGrid      (key: grid-<case>)   SpaceBackdrop, NavPillButton "Back", ProgressBar,
   │                                      .spl-letter-tile ×26, StartOptions
   ├─ SpaceLevel     (key: level-<L>-<case>)
   │    SpaceBackdrop, {measure}, top bar (NavPillButton "Letters", StarRow placed/pieces),
   │    .sap-arena > .sap-stage
   │        .sap-card > .sap-assembly-wrap [LetterAssembly + .sap-slot per empty piece]
   │                  > .sap-pieces > motion.div.sap-loose > LetterPiece  (onPointerDown → startDrag)
   │        VocabObject {letter}
   │    TeachingHand (idle), flight motion.div > LetterPiece, drag ghost > LetterPiece.sap-lifted,
   │    CelebrationOverlay {sparkles:false} > SpaceWin {shown, letter, fit, pieces, boxes, layout,
   │                                                     nextLabel, onAgain, onNext}
   │        CelebrationMotif(sparkle), glow, trail svg, orbiting LetterPieces, Glyph constellation,
   │        Rocket, Ripple, Burst(Star ×36), then [VocabObject, heading, Again, Next|Finish!]
   └─ SpaceComplete {onExitPortal}   AlphabetFinale (backdrop SpaceBackdrop)
SpaceLettersIcon (Library card only)
```

### 4.5 Shared code used

- Shell: `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`,
  `useHowToPlay().gate`.
- Screens: `NavPillButton` (tone `space`, surface `strong`), `ProgressBar`, `StartOptions`,
  `StarRow`, `AlphabetFinale`.
- World: `SpaceScene` (`@shared/worlds/SpaceScene`). Its `spl-scene*` CSS lives in this game
  (see 11).
- Puzzle: `LetterPuzzle` (`LetterAssembly`, `LetterPiece`, `Glyph`, `useGlyphFit`, `piecesFor`)
  and `letterJigsaw` (`layoutForGlyph`, `pieceGeometry`, types). These are shared with Ocean
  ABC.
- Vocabulary: `spaceVocab` (`ANCHOR_ART`, `getLetterWord`, `objectPhotoPath`, `vocabClipId`).
- Celebration: `CelebrationOverlay`, `CelebrationMotif`, `Burst`, `Ripple`.
- Hint: `useIdleHand` and `TeachingHand`.
- Timing and audio lifecycle: `useScheduler` and `useStopVoiceOnLeave`.
- Helpers: `useElementSize`, `toRootPoint`, `registerTarget`, `cssVars`.
- Progress: `@shared/utils/progression` and `@shared/utils/persisted`.
- Audio: `playClip`, `playSequence`, `preloadClips`, `stopVoice` and `clipText` (voice), and
  `playCorrectSound`, `playIncorrectSound`, `playClickSound`, `playFanfare`, `playChime`,
  `playCelebrationSound` (sfx).
- **Not** used: `useDragDrop` (the drag is written by hand), `CaseSelectScreen` (this game has
  its own plates), `cheerFor`.

## 5. Round lifecycle

1. **Mount.** `SpaceLevel` mounts per letter.
   - `shown = displayLetter(currentLetter, case)`, `layout = layoutForGlyph(shown)` and
     `pieces = piecesFor(layout)`.
   - `useGlyphFit` measures the glyph, and `boxes = pieceGeometry(...)` follows the
     measurement.
2. **Voice** (effect, deps `[currentLetter]`). It preloads `letter-x`, `word-x`,
   `cheer-great-job`, `instr-next` and `instr-again`, then after 350 ms calls
   `playSequence(["letter-x", "word-x"], 300)`. The voice stops on leave through
   `useStopVoiceOnLeave`, not in this cleanup.
3. **Hint.** `handKey = letter#placed.length`. `useIdleHand(!celebrating && !drag && !flying,
handKey)` arms the hand. A rAF measures the next unplaced piece (`looseRefs`) and its slot
   (`targetRefs`), and `<TeachingHand>` draws the path.
4. **Drag.**
   - `startDrag` is refused while celebrating, dragging or flying, and for a piece already
     placed. It captures the pointer, plays a click and sets `drag`.
   - `moveDrag` writes `--pl-x/--pl-y` onto `ghostRef`, with no render. It counts the drag as
     moved after 6 px, and sets `snapReady = isNearOwnPlace(...)`, which shows a faint
     preview of the piece in its place.
5. **Drop** (`endDrag`):
   - no movement: a tap, ignored;
   - `isNearOwnPlace(piece)`, meaning the distance from the pointer to that piece's own slot
     centre is ≤ `max(SNAP_MIN_PX 44, assemblyWidth × SNAP_RATIO 0.18)`: start a flight with
     `id = ++flightRef` and `schedule(landFlight(id), FLIGHT_S×1000 + 150)` as a backstop to
     `onAnimationComplete`;
   - otherwise `playIncorrectSound()` only if released within 44 px of the assembly box; the
     piece stays in the tray.
6. **`land(piece)`**, run once per flight id. It plays `playCorrectSound()` and adds the piece
   to `placed`. When `placed.length === pieces.length`, after 450 ms it sets `celebrating`,
   calls `markBuilt(currentLetter)`, then runs `playClip("cheer-great-job").then(playFanfare)`.
7. **`SpaceWin` timeline** (seconds after the overlay opens):

   | Time | Event                                             |
   | ---- | ------------------------------------------------- |
   | 0.9  | orbit starts (`ORBIT_S`)                          |
   | 2.2  | rocket loop for 1.3 s (`ROCKET_S`, `ROCKET_DUR`)  |
   | 2.3  | pieces settle and the chime plays (`RECONNECT_S`) |
   | 3.3  | constellation (`STARS_S`)                         |
   | 4.2  | burst and `playCelebrationSound` (`BURST_S`)      |
   | 4.5  | praise and buttons (`PRAISE_MS`)                  |

   All timers go through `useScheduler`.

8. **Next / Again.**
   - `goNext()` calls `stopVoice()`, `playClip("instr-next")`, then `advance()`; if that
     returns `false`, `setScreen("complete")`. The key change remounts the level.
   - `playAgain()` plays `instr-again`, then `setPlaced([])` and `setCelebrating(false)`. The
     same tray layout comes back, and the letter is not re-announced.
9. **Saved data.** Only `markBuilt` on completion is written.

## 6. Lessons (split games only)

- Keys `"upper"` / `"lower"`. `SpaceLettersGame` narrows `useGameLesson()` to them, and
  `onEnter` sets the case.
- `SpaceModeSelect` in a lesson:
  - it shows only the lesson's plate;
  - its pill reads "Back to Games" and leaves the game;
  - `pick` goes through `gate()`, so the How to Play card shows here (the game is in
    `LESSON_HOME_GAMES`).
- `SpaceGrid` in a lesson: `gate` just starts, and Back goes to `mode` (the lesson's home).
- `toBucket` puts `grid`, `level` and `complete` in `"play"`. `handlePop("menu")` returns to
  `mode`.

## 7. Audio

| Clip id                             | Where                                                                       | File                                                     |
| ----------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------- |
| `letter-a` … `letter-z`             | round start (the letter name)                                               | `/audio/letters/<l>.mp3`                                 |
| `word-a` … `word-z` (`vocabClipId`) | round start, after the letter                                               | `/audio/words/<word>.mp3` (e.g. `apple.mp3`, `yoyo.mp3`) |
| `instr-choose-a-letter`             | grid, 450 ms after mount                                                    | `/audio/instructions/choose-a-letter.mp3`                |
| `cheer-great-job`                   | win (then `playFanfare`). Its text is the praise heading through `clipText` | `/audio/encouragement/great-job.mp3`                     |
| `instr-next`, `instr-again`         | Next / Again                                                                | `/audio/instructions/next.mp3`, `again.mp3`              |
| `cheer-you-did-it`                  | finale                                                                      | `/audio/encouragement/you-did-it.mp3`                    |

- SFX:
  - `playClickSound` (taps, drag start);
  - `playCorrectSound` (each seated piece);
  - `playIncorrectSound` (a near miss at the letter);
  - `playFanfare`;
  - `playChime` (pieces reconnect);
  - `playCelebrationSound` (burst).
- Music is shared, through `useGameSession`. The splash leaves on a timer, so music may only
  start at the first real tap; the comment at `SpaceScreens.tsx:57-64` says this.
- Every clip is recorded. GAME_DEV says object words should come from the `name-*` clips
  (`public/audio/names/`) because the alphabet `words/` files start with a letter sound. This
  game still uses `word-*` (see 11).

## 8. Styling and layout

- `styles/space-letters.css` (622 lines) uses two prefixes:
  - `spl-` for the screens, backdrop and finale;
  - `sap-` for the puzzle stage and the win.

  Neither appears in another stylesheet. The only other mentions are the `--sap-` example in
  `shared/styles/cssVars.ts`, and shared `SpaceScene`, which **uses** `spl-scene`.

- **Size dial** (custom properties on `.spl-screen`):
  - `--sap-letter: max(150px, min(52vw, 35vh, 520px))`;
  - `--sap-piece` = `--sap-letter`;
  - `--sap-object-img: clamp(96px, 0.68 × letter, 260px)`.

  Media queries change it:
  - `max-width: 760px`: `max(130px, min(74vw, 28vh, 460px))`, object 0.42 × letter;
  - landscape with `max-height: 560px`: `max(96px, min(30vw, 28vh, 280px))`.

- **Stage.** `.sap-stage` is one flex layout. It is a row (card, then the object docked at its
  side with a 7° tilt). At `max-width: 760px` it becomes a column with the object first
  (`order: -1`, untilted). `.sap-arena` uses `align-items: safe center` so overflow goes
  downward only.
- **Card.** `.sap-card` is white and `calc(--sap-letter × 1.24)` wide, at most `94vw`. The tray
  `.sap-pieces` is `1.02 ×` the piece height, or `1.25 ×` with `--stack`. Loose pieces are
  placed by `--sap-lx/--sap-ly` and centred by negative margins, because Framer owns their
  transform for the entry spring and the tilt.
- **Backdrop.** `.spl-scene--wide` and `.spl-scene--tall` switch at
  `@media (orientation: portrait)`. `.spl-bg` asks for an optional photo, and `.spl-vignette`
  sits over everything.
- **Puzzle look.** `.spl-screen .pl-lp-*` rules re-colour the shared LetterPuzzle pieces
  (ink, rim, cut, guide, preview).
- **Layers.**
  - Screen: the top bar and arena are `z-10`; `CelebrationOverlay` is `z-30`; the flight and
    the ghost are `z-40`.
  - Inside the card: `.sap-card` is `z-1` and `.sap-object` is `z-2`.
  - Inside the win: glow `0`, letter `1`, assembly `2`, constellation `3`, rocket `4`,
    praise `5`.
- **Motion.** There are no CSS keyframes; all motion is Framer. `.sap-win-piece` deliberately
  has no filter (comment at ~505), because it orbits.

## 9. How to extend

- **Change how a letter is cut.** Edit `LETTER_LAYOUTS` / `EQUAL_THIRDS` in
  `src/playlab/shared/utils/letterJigsaw.ts`. That also changes Ocean ABC. The level follows
  `piecesFor(layout)` automatically: stars, completion and the hint.
- **Change the tray.** Use `SCATTER_MAIN`, `SCATTER_CROSS` and `SCATTER_TILT`, the
  `.sap-pieces` heights and the `--sap-*` dial. Check the 568 × 320 phone and a 320 px-wide
  phone; the CSS comments record the budgets (card ≈ 2.2 letters tall).
- **Change the drop tolerance.** Use `SNAP_RATIO` / `SNAP_MIN_PX`. Keep the test per piece
  ("its own place"). The comment at 36-49 explains why a nearest-empty-slot test felt like
  the game placing pieces by itself.
- **Change the celebration.** Use the constants at the top of `SpaceWin.tsx` (`ORBIT_S`,
  `RECONNECT_S`, `ROCKET_S`, `ROCKET_DUR`, `STARS_S`, `BURST_S`, `PRAISE_MS`, `ROCKET_R`,
  `ORBIT_R`). The sounds are scheduled from the same numbers.
- **Change a word or a picture.** The word list is `getLetterWord` in
  `src/playlab/shared/kits/tracing/constants/phonics.ts`, which is shared with letter-tracing.
  Photos go in `public/games/letter-tracing/objects/<word with dashes>.jpg`. Clips are the
  `word-<l>` manifest entries. All three must agree.
- **Add a voice line.** Add a manifest entry and mp3, add it to the round's `preloadClips`
  and `playSequence`, and take any text from `clipText`.
- **Add a lesson split.** Update `gameLessons.ts` and `shelfTitles.ts`, widen the `lesson`
  narrowing in `SpaceLettersGame`, and filter in `SpaceModeSelect`.
- **Keep in sync**: the How to Play lines ("Drag the pieces one by one…"), `SpaceLettersIcon`,
  and the shared jigsaw (Ocean ABC). There is no data self-check; anything you change must be
  checked by hand.

## 10. Gotchas

- **Render `{measure}`.** `useGlyphFit` returns a hidden measuring element that must stay in
  the tree, or `fit` and `glyphBox` never resolve.
- **Small letters are two pieces, not three.** Several comments in `SpaceLevel.tsx` still say
  "three" (see 11). Count `pieces`, never 3.
- **Every round remounts.** A replay of the same letter (Again) does not remount, so it resets
  `placed` and `celebrating` by hand.
- **A flight lands exactly once.** `landFlight` compares the flight id with `landedRef`,
  because both the animation's end and the backstop timer call it.
- **Ghost and flight are root-relative** (`toRootPoint`), never `position: fixed`.
- **A Framer transform overwrites CSS rotate.** The tray tilt therefore rides in `animate`
  (comment at 479-481), and the stacked object card sets `transform: none` in CSS. That only
  works because that element is not animated.
- **Shared code depends on this game's CSS.** `SpaceScene`'s classes (`spl-scene*`) live in
  this stylesheet, and Rocket Countdown (through `shared/worlds/RocketParts.tsx`) relies on
  them. Do not rename them.
- **The splash's skip handler** (`onPointerDown={go}`) also covers the "Back to Games" pill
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

- 10 lines, 3 copies: `src/playlab/games/jungle-spy/components/JungleComplete.tsx:24-39` · `src/playlab/games/ocean-abc/components/OceanComplete.tsx:23-35` · `src/playlab/games/space-letters/components/SpaceComplete.tsx:22-34`
- 10 lines, 3 copies: `src/playlab/games/jungle-spy/JungleSpyGame.tsx:53-67` · `src/playlab/games/ocean-hunt/OceanHuntGame.tsx:55-67` · `src/playlab/games/space-letters/SpaceLettersGame.tsx:55-67`
- 10 lines, 3 copies: `src/playlab/games/ocean-abc/components/OceanScreens.tsx:73-86` · `src/playlab/games/ocean-hunt/components/HuntScreens.tsx:70-83` · `src/playlab/games/space-letters/components/SpaceScreens.tsx:92-105`
- 11 lines, 2 copies: `src/playlab/games/ocean-abc/components/BuildStage.tsx:89-103` · `src/playlab/games/space-letters/components/SpaceLevel.tsx:219-233`
- 11 lines, 2 copies: `src/playlab/games/ocean-abc/components/OceanScreens.tsx:429-444` · `src/playlab/games/space-letters/components/SpaceScreens.tsx:307-322`
- 11 lines, 2 copies: `src/playlab/games/pirate-match/components/MatchLevel.tsx:182-193` · `src/playlab/games/space-letters/components/SpaceLevel.tsx:249-260`

<!-- /AUTO:DEAD-CODE -->

- `SpaceLettersGame.tsx:20`: a doc comment attached to nothing (left over from an old
  `SCREEN` constant). Delete it.
- Stale comments that mislead about the piece count:
  - `components/SpaceLevel.tsx:100-111` ("THREE-PIECE LETTER ASSEMBLY", "the three jigsaw
    pieces");
  - `121-122` ("Small letters are cut as three stacked bands");
  - `133-134` ("All three are equal thirds").

  Small letters use `duo`, which is two pieces (`shared/utils/letterJigsaw.ts:94, 128-131`).
  Fix the comments.

- `src/playlab/shared/art/spaceVocab.ts:1-11` says the game "cross-imports FROM
  letter-tracing". The source is now the tracing kit in `shared/kits/tracing`. Update it.
- `styles/space-letters.css:46-54`: the `.spl-bg` layer points at
  `/games/space-letters/space.jpg`, but `public/games/space-letters/` does not exist. The
  layer does nothing except trigger a 404 request. Remove it until a photo is added.

### Duplication

- `components/SpaceLevel.tsx:219-376`: a hand-written drag engine (`toRoot`,
  `startDrag`/`moveDrag`/`endDrag`, `movedRef`, the CSS-variable ghost, the flight with an
  id-guarded backstop). It is a near-copy of `ocean-hunt/components/HuntLevel.tsx:150-297`
  and `pirate-match/components/MatchLevel.tsx:206-303`. Move to the shared `useDragDrop`.
- `store/spaceStore.ts:23-140` is the per-case alphabet run store copied across six games
  (see jungle-spy's doc). Make one shared factory.
- `components/SpaceScreens.tsx:123-210`: `SpaceModeSelect` is a private case picker. The
  shared `CaseSelectScreen` (`shared/components/game/CaseSelectScreen.tsx:29-35`) names
  Space ABC as a copy to migrate. Use `CaseSelectScreen` / `ChoiceScreen` with a `.spl-screen`
  skin, as ocean-hunt does.
- `components/SpaceScreens.tsx:213-354`: `SpaceGrid` has the same shape as jungle-spy's
  `JungleGrid`: A–Z tiles, a "n / 26" ProgressBar, StartOptions and `instr-choose-a-letter`.
  A shared alphabet-shelf component would serve both.
- `components/SpaceLevel.tsx:61-68`: `hash01` is a private FNV-1a string hash.
  `@shared/utils/hash` has only the numeric `unit(n)`. Add a string variant there and import
  it.
- `components/SpaceComplete.tsx:8-9`: the `UPPER`/`LOWER` arrays are repeated in all six
  `AlphabetFinale` wrappers. Derive them from `SPACE_ALPHA`, or let `AlphabetFinale` take the
  case.

### Oversized / mixed responsibilities

- **`components/SpaceLevel.tsx:112-602`.** One ~490-line component holds the glyph fit, the
  tray scatter maths, the voice, the hint measuring, the drag state machine, landing, and the
  overlay. Split points:
  - the tray scatter (148-175) → a pure `trayLayout(shown, pieces, stacked)` in a game
    constants file;
  - the drag → `useDragDrop`;
  - the tray JSX (458-503) → `<PieceTray>`;
  - the hint effect (241-262) → a small hook.
- **Mixed responsibility.** The shared `src/playlab/shared/worlds/SpaceScene.tsx:115`
  renders `spl-scene` / `spl-scene--wide` / `spl-scene--tall`, whose rules exist only in
  `styles/space-letters.css:24-45`. Rocket Countdown uses `SpaceScene` through `RocketParts`,
  and `rocket-countdown.css:8` says it relies on this game's CSS. Move these rules into a
  shared space stylesheet.
- `components/SpaceLevel.tsx:113`: `useSpaceStore()` subscribes to the whole store. Use
  selectors.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, eval, fetch, `window.open`,
`postMessage` or URL values. The persisted `space-letters-progress` entry is checked in
`merge`.

### Other issues noticed

- `src/playlab/shared/art/spaceVocab.ts:28`: Y's word is `yo-yo`, so the code asks for
  `/games/letter-tracing/objects/yo-yo.jpg`, but the file is `yoyo.jpg`. Every Y round
  requests a missing file and shows the drawing instead (letter-tracing builds the same
  path). Rename the file or map the name. This is also reported under pirate-match.
- `src/playlab/shared/art/spaceVocab.ts:33-35`: `vocabClipId` plays `word-<l>`
  (`/audio/words/*.mp3`). GAME_DEV says object words must come from the `name-*` clips,
  because the alphabet `words/` files start with a letter sound, and `name-apple`,
  `name-ball` etc. exist in the manifest. Not checked by ear. Map each letter's word to its
  `name-*` id.
- `components/SpaceScreens.tsx:83`: the splash's `onPointerDown={go}` also fires when the
  child presses the "Back to Games" pill inside it. The screen switches to `mode`, and the
  exit sets `pointerEvents: none`, before the pill's `click`. Whether the click still lands
  has not been checked in a browser. Stop propagation in the pill, or put the skip handler on
  a background layer.
- `store/spaceStore.ts:68, 77-88`: `setCase` keeps `run`, and `jumpTo` reuses it. After
  switching case (or re-entering the game in the same tab), a tapped tile continues a queue
  built for the other case. Clear `run` in `setCase`. jungle-spy has the same bug.
- `components/SpaceLevel.tsx:551-573`: the drag ghost moves by `left/top` (`.pl-at`) rather
  than by transform. That costs a layout per pointer move; `useDragDrop` fixes it.
- `styles/space-letters.css:369-374`: every `.pl-lp-piece` has a `drop-shadow` filter, and
  the drag ghost (`.sap-lifted`) stacks two more. The moving rocket (`.sap-win-rocket`,
  ~567) has one as well. GAME_DEV's lag rule says moving elements carry no filter. Use a
  static shadow image or a box-shadow on a non-moving parent, as `.sap-win-piece` (~505)
  already does.

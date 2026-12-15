# Magic Hat Swap — developer notes

> Folder: `src/playlab/games/magic-hat/` · Root: `MagicHatGame.tsx` (`export function MagicHatGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

A rhyme game about changing the FIRST sound of a word. The world is a wizard's tower room
(purple stone wall, round night window, candles, potions, a star rug).

- A word card on an easel shows a picture and a word (`cat`), its first letter in pink.
- Beside it, the upturned magic hat with a "wish" bubble above it showing the picture of the
  word to make. The game says the card's word, then "Can you make … hat?".
- Two or three wooden letter blocks wait below. Picking a block up says its letter SOUND
  (`phonics-<letter>`). The child drags the right block into the hat.
- Right block: sparkle burst at the hat, the card's first letter flips (`c` → `h`), the
  picture changes, the new word is said. If the round has another swap, the next wish follows
  ("Can you make … rat?").
- Wrong block: it slides back home, "Try again!", the hat shakes, the wrong block is crossed out
  (cannot be dragged again) and the right block glows. The miss is counted.
- When the family is complete the card shows every word in a row and says them, then
  "They all rhyme!"; the round's celebration follows.

One module (`swap`), one run of **6 rounds** (`HAT_ROUNDS`), one word family per round,
9 swaps in total (rounds 1–3 have two swaps each, rounds 4–6 one each). After round 3 a
break card asks Continue or Back (`breakEvery={3}`). The star card gives 1–3 stars from the
run's misses.

| Round | Start → swaps   | Blocks per swap   |
| ----- | --------------- | ----------------- |
| 1     | cat → hat → rat | `h s` · `m r`     |
| 2     | van → can → fan | `d c` · `f l`     |
| 3     | hen → pen → ten | `s p b` · `t m d` |
| 4     | bug → mug       | `k f m`           |
| 5     | cap → map       | `m s l`           |
| 6     | pin → bin       | `k b g`           |

## 2. How it is wired into the portal

| Where                                                      | What                                                                                                                                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts`                                   | `id: "magic-hat"`, title "Magic Hat Swap", `category: "literacy"`, glyph 🎩, shown (no `hidden`)                                                                                                             |
| `src/constants/gameLessons.ts`                             | not split                                                                                                                                                                                                    |
| `src/constants/shelfTitles.ts`                             | "Rhyme Time" section (literacy), line 70                                                                                                                                                                     |
| `src/features/super-admin/library/ContentLibraryAdmin.tsx` | listed under "Rhyme Games" (line 571)                                                                                                                                                                        |
| `src/features/super-admin/library/GamePlayer.tsx`          | `"magic-hat"` → `@games/magic-hat/MagicHatGame` → `MagicHatGame` (line 142)                                                                                                                                  |
| `src/playlab/shared/constants/howToPlay.ts`                | one list for the whole game (line 413): "Listen to the word the hat wants." / "Drag the right letter into the hat."; in `GATED_GAMES` (the card opens from NgHome's Play button); not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx`   | `"magic-hat": MagicHatIcon` (from `components/MagicHatIcon.tsx`)                                                                                                                                             |
| `src/playlab/playlab.css`                                  | `@import "./games/magic-hat/styles/magic-hat.css";` (line 70)                                                                                                                                                |
| `public/games/…`                                           | no own folder; pictures from `public/games/fluent3d/` (via `wordSrc`) and animal photos from `public/games/jungle-spy/animals/` and `public/games/word-photos/` (via `RhymePic` → `animalPhoto`)             |
| `public/audio/…`                                           | `public/audio/magic-hat/` (5 clips), `public/audio/phonics/` (letter sounds), the shared word clips, `public/audio/instructions/`                                                                            |

## 3. File map

- `MagicHatGame.tsx` — root: makes the store (`createModuleStore("magic-hat-progress", MODULE_IDS, HAT_ROUNDS)`) and renders `NgShell` (guided, single, 6 rounds, a break every 3) inside the `.apa-game` wrapper.
- `constants/rounds.ts` — module info, voice ids, `HAT_ROUNDS`, the six `ROUNDS`, the helpers `wordAt` / `familyOf` / `answerOf` / `soundOf`, and the self-check `checkRounds()`.
- `components/SwapRound.tsx` (403 lines) — the one round component: card, wish, hat, blocks, drag, voice and celebration.
- `components/HatArt.tsx` — the upturned top hat SVG (memoised), used by the round and the mini.
- `components/MhtWorld.tsx` — the tower-room backdrop SVG (memoised, static).
- `components/MhtMini.tsx` — `ModuleMini`: the cat card and an `h` block over the hat, for the title card and the star card.
- `components/MagicHatIcon.tsx` — the Library card picture (inline SVG + the Fluent `hat` image).
- `styles/magic-hat.css` — all game CSS, prefix `mht-`.
- `HOW-TO-PLAY.json` — note for people: `{ "default": [two lines] }`, the same two lines as `howToPlay.ts`. Nothing reads it.
- `NEW-CLIPS.json` — recording note for the 5 `mht-*` clips. Nothing reads it.

## 4. Architecture

### 4.1 Screen flow

All screens belong to the kit's `NgShell` (see the kit doc). Magic Hat only supplies data,
the world, the mini and one round component.

```
home (NgHome, single: title + one Play card)
  └─ Play → How to Play card (GATED_GAMES) → start("swap")
play  round 0 → 1 → 2 → [NgCheckpoint break: Continue / Back] → 3 → 4 → 5
complete (NgComplete: stars, Play again; no "Pick another" because single)
```

- The store's `screen` (`"home" | "play" | "complete"`) drives it; `advance()` moves to
  `complete` after round 6.
- `useGameSession` is called inside `NgShell` with `step` = `"menu"` for home and `"play"`
  otherwise, `onHistoryPop` → `handlePop` (back to play or complete if a run is live, else
  home), `onEnter` → `toHome()`, `silentScreen: "home"`.
- The break card is NgShell local state (`paused`), set by `roundDone` when
  `next % breakEvery === 0` and `next < roundCount` — i.e. once, after round 3.

### 4.2 State

Store: `createModuleStore` in `src/playlab/shared/kits/ng/store/createModuleStore.ts`,
instantiated at `MagicHatGame.tsx:18` as `useMagicHatStore`.

- `screen`, `module` (`"swap" | null`), `round` (0–6), `misses`, `best` (`{ swap?: 1|2|3 }`).
- Actions: `setScreen`, `toHome`, `start`, `advance` (ignored unless `screen === "play"`),
  `miss`, `restart`, `record(module, stars)`.
- `persist` key `magic-hat-progress`; no `version`; `partialize` keeps only `best`; `merge`
  validates with `numberMap(asRecord(persisted)?.best, ["swap"], 1, 3)`.

Local state in `SwapRound` (per round; the round is remounted for every round):

- `step` — swaps made so far; the card's word is `wordAt(r, step)`.
- `busy` — between a right drop and the next wish being said.
- `family` — every swap made; the card shows the whole family.
- `hint` — a wrong block was dropped for this swap (right block glows, line becomes "Try again!").
- `spent` — indices of this swap's wrong blocks (crossed out); cleared on each new swap.
- `shake` — counter; each wrong drop re-keys `.mht-hat-body` so the shake replays.
- `dropped` — the step whose right block went into the hat (kept hidden until the next blocks mount).
- `ready` — the step whose wish has been said; the idle hand waits for `ready === step`.
- Refs: `stageRef`, `cardRef`, `hatRef`, `tileRefs`, `targets` (the drop map, one key `"hat"`), `alive`.

### 4.3 Data model

`constants/rounds.ts`:

- `Swap { to: Word; tiles: readonly string[] }` — the wished-for word and the blocks left to right.
- `HatRound { start: Word; swaps: readonly Swap[] }`.
- `ROUNDS: readonly HatRound[]` — 6 rounds (table in section 1).
- `Word` and `WORDS` come from `src/playlab/shared/art/rhyme/words.ts` (the shared rhyme word
  list with each word's rime). Every word there has a Fluent picture (`wordSrc`) and a
  recorded clip (`clipFor` → `src/playlab/shared/audio/wordClips.ts`).
- Derived, never stored twice: `wordAt(r, step)` (card word after `step` swaps),
  `familyOf(r)` (start + every `to`), `answerOf(s)` = `s.tiles.indexOf(s.to[0])` (the right
  block), `soundOf(letter)` = `phonics-<letter>`.
- `checkRounds()` (`rounds.ts:102`) checks: `checkWords()` passes; `ROUNDS.length === HAT_ROUNDS`
  and ≥ the kit's 4; no word twice in a family; every swap is to a word in `WORDS` that rhymes
  with the previous card word, changes only the first letter and keeps the length; blocks are
  distinct single lowercase letters with exactly one right block and never the card's own first
  letter; the right block sits in at least 3 different positions across the game.
  **Nothing calls `checkRounds()`** — the data is not checked at build or run time. Today you
  must run it by hand (e.g. temporarily from a test or a scratch script) after editing `ROUNDS`.

### 4.4 Component tree

```
MagicHatGame
└─ div.apa-game
   └─ NgShell (title "Magic Hat Swap", guided, single, roundCount 6, breakEvery 3,
              voice VOICE, store, modules MODULES, rounds { swap: SwapRound },
              Mini ModuleMini, world <MhtWorld/>)
      ├─ NgHome / NgCheckpoint / NgComplete (kit)   ← world + ModuleMini
      └─ SwapRound (RoundProps: round, title, onDone, onMiss, onHome, onExitPortal)
         └─ NgStage (playClass "mht-play [mht-play--family]", world <MhtWorld/>, say, overlay)
            ├─ overlay: celebration layer · drag ghost (.pl-drag-ghost > .ng-carried.mht-carried > Block) · TeachingHand
            └─ div.mht-board
               ├─ div.mht-top
               │  ├─ div.mht-easel > div.mht-card (tap: say word / family) > RhymePic + Spelling | family row
               │  └─ div.mht-hat-col > button.mht-wish (RhymePic of the target) + div.mht-hat > HatArt
               └─ div.mht-tiles > Tile × 2–3 (memo; index, letter, away, hint, spent, onPick, register) > Block
```

`Spelling` (memo) draws the word with an animated first letter; `Block` (memo) is one wooden block face.

### 4.5 Shared code used

- NgShell kit (`src/playlab/shared/kits/ng`): `NgShell`, `createModuleStore`, `RoundProps`,
  `NgStage` (frame, guide bar, Back / Back to Games pills), `useRoundCelebration` (`burst`,
  `finish`, `say`, `overlay`, `isSolved`), `ModuleInfo` / `GameVoice` / `ROUND_COUNT` /
  `roundChecker` / `distinct` from `constants/kit.ts`.
- `.apa-game` wrapper (`src/playlab/shared/kits/ng/styles/sum-parts.css:12`): hides the
  teacher slot (`.ng-teacher-slot { display: none }`); the spoken line shows in the guided
  layout's top `GuideBar` instead.
- `useDragDrop` (`slopPx: 30`) — drag with a CSS-variable ghost, `info.moved` separates taps from drops.
- `slideBack` (`@shared/utils/slideBack`) — the Web-Animations slide home for a missed drop.
- `useIdleHand` + `useHandPath` + `TeachingHand` — the idle hand from the right block to the hat.
- `useScheduler` — cancellable timeouts.
- `RhymePic` (`@shared/art/rhyme/RhymePic`) and `words.ts` (`clipFor`, `wordSrc`, `WORDS`, `rhymes`, `checkWords`).
- `@shared/audio/voice` (`playClip`, `sayAfter`, `playSequenceChecked`, `stopVoice`, `clipText`),
  `@shared/audio/sfx` (`playIncorrectSound`, `playPickUpSound`, `playStarPop`).

## 5. Round lifecycle

1. **Mount.** NgShell mounts `SwapRound` keyed `swap-<round>`. `useRoundCelebration` is set
   up with `cheerSeed: round + 7` and the round's family pictures as the confetti `cast`.
2. **Opening** (effect on `round`, after 450 ms): on round 0 `setReady(0)` at once, so the
   game's first hint (the hand) shows immediately and silently while the words are said. Then
   `sayAfter(start word)`, `sayAfter("mht-make")`, `sayAfter(target word)`; when the last
   resolves, `setReady(0)`. `sayAfter` resolves even when a stop empties the queue, so this
   never hangs.
3. **Idle hand.** `useIdleHand(ready === step && live && !solved && dragging === null,
\`${step}-${hint}\`)`; `useHandPath(idle, stageRef, right block, hat, round > 0)` — silent on
   round 0, says "Watch carefully!" once per round after that.
4. **Pick up** (`pick`): refused if solved, not `live`, or the block is spent. Otherwise
   `start(e, i)` from `useDragDrop`; on success `stopVoice()` (a move cuts the opening),
   `playPickUpSound()` and the letter sound `phonics-<letter>`.
5. **Drop** (`onDrop`): a tap (`!info.moved`) does nothing. Off the hat, after the win, while
   not `live`, or a spent block → `slideBack`, no miss.
   - **Right** (`i === answer`) → `right()`: `busy`, `dropped = step`, `playStarPop()`,
     `burst(hat)`; after 380 ms `setStep(next)`, clear `spent`, `burst(card)`, say the made word.
     Then either (last swap) `setFamily(true)`, say the whole family + "They all rhyme!"
     (220 ms gaps) and `finish(card)`; or after 300 ms clear `busy`, say "Can you make" + the
     next target and `setReady(next)`.
   - **Wrong** → `playIncorrectSound()`, "Try again!" (`instr-try-again`), `slideBack`,
     `hint = true`, `shake + 1`, add to `spent`, `onMiss()` (the store's `miss`).
6. **Win.** `finish(card)` (kit): the star stamps on the card, the cheer (`cheerFor(round + 7)`)
   is said after 350 ms; `onDone()` (→ `advance`) fires only when both the 2.8 s animation and
   the cheer have finished.
7. **Taps any time:** the card says its word (or the family again); the wish bubble says the
   target word.
8. **Run end.** After round 6 the store moves to `complete`; `NgComplete` computes
   `starsFor(misses)` (0 misses 3 stars, ≤ 3 two, else one), calls `record("swap", stars)`
   (saved as best) and says the cheer + `mht-done`.

## 6. Lessons (split games only)

Not applicable — Magic Hat is not split. (NgShell would read `useGameLesson()` and treat a
lesson key equal to a module id as a one-module game; see the kit doc.)

## 7. Audio

Game clips (all recorded; files in `public/audio/magic-hat/`, entries in
`src/playlab/shared/audio/manifest.json`):

| id              | text                                                          | used by                             |
| --------------- | ------------------------------------------------------------- | ----------------------------------- |
| `mht-welcome`   | "Welcome to Magic Hat Swap!"                                  | `VOICE.welcome` → NgHome            |
| `mht-mode-swap` | "Magic Hat Swap! Put a letter in the hat to make a new word." | `MODULES[0].clip` → NgHome (single) |
| `mht-make`      | "Can you make"                                                | `MAKE`, before every target word    |
| `mht-all-rhyme` | "They all rhyme!"                                             | `ALL_RHYME`, end of each round      |
| `mht-done`      | "What a magic wizard you are!"                                | `VOICE.done` → NgComplete           |

Shared clips: word clips through `clipFor(word)` (`src/playlab/shared/audio/wordClips.ts`,
e.g. `name-cat`, `word-rat`, `word-can`); letter sounds `phonics-<letter>` (`soundOf`,
`public/audio/phonics/`; all 13 letters used exist); `instr-try-again`; NgHome's
`instr-tap-play`; the cheer from `cheerFor(...)`. Screen text is built with `clipText(...)`,
never typed twice. SFX: `playPickUpSound`, `playStarPop`, `playIncorrectSound`, and the kit's
`playCorrectSound`. Music comes from `useGameSession` in NgShell.

Unrecorded clips: none (every id in `NEW-CLIPS.json` has its MP3).

## 8. Styling and layout

- `styles/magic-hat.css`, prefix `mht-` (grep confirms no other folder uses it).
- Sized in the kit's `ng` container units (`.ng-root` is `container-type: size; container-name: ng`,
  so 1cqh = 1% of the stage height). Three size variables on `.mht-play`:
  `--mht-card: min(44cqh, 30cqw)`, `--mht-hat: min(34cqh, 24cqw)`,
  `--mht-tile: max(64px, min(20cqh, 13cqw))` (blocks never below 64 px).
- Layout: card and hat side by side (`.mht-top`), blocks in a row below (`.mht-tiles`).
- `@container ng (max-height: 520px)` (sideways phone): smaller card/hat/tiles, tighter gap.
- `@container ng (orientation: portrait)`: card above, wish beside the hat (`.mht-hat-col` becomes a row),
  bigger blocks; `.apa-game .mht-play .ng-main { bottom: 5cqh }`.
- The home-card mini (`.mht-mini`) is sized in its own container's `cqh`.
- Layers: `.mht-card` has `z-index: 1`; the drag ghost, bursts and hand are in NgStage's overlay above the board.
- Animations: `mht-poof` (hat squash on a right drop, transform), `mht-shake` (rotate),
  `mht-hint` (pulsing `outline` on the right block), framer springs with two keyframes for the
  card picture, wish, family row and the first-letter flip (`rotateX`), block entrance springs.
- Pictures: `RhymePic` renders `img.ryn-pic-img`, whose rules live in
  `src/playlab/games/rhyme-or-not/styles/rhyme-or-not.css:10` (see Gotchas).

## 9. How to extend

- **Add a round / word family.** Append a `HatRound` to `ROUNDS` in `constants/rounds.ts` and
  set `HAT_ROUNDS` to the new length (the store, `NgShell roundCount` and the star trail all
  read it). Every word must be a key of `WORDS` in `src/playlab/shared/art/rhyme/words.ts`
  (picture + recording). Each `to` must differ from the previous word only in its first letter;
  include exactly one block equal to `to[0]` and never the current first letter. Then run
  `checkRounds()` by hand — nothing runs it for you. With `breakEvery={3}` in
  `MagicHatGame.tsx`, 7–9 rounds add a second break.
- **Add a word** the list does not have: it must be added to the shared `WORDS` (with a
  Fluent picture in `src/playlab/shared/constants/fluent3d.ts` and a clip in
  `src/playlab/shared/audio/wordClips.ts`). That list is shared by all the rhyme games.
- **More than 3 blocks.** `INK` in `SwapRound.tsx` has 3 colours (they repeat), and the
  portrait layout fits about 3 blocks of `--mht-tile` across; adjust both.
- **Add a module.** Extend `ModuleId`, `MODULE_IDS`, `MODULES` (needs an `mht-mode-<id>` clip),
  the `ROUNDS` map in `MagicHatGame.tsx`, and give the module its own round data; drop
  `single` (it only applies with one module). Update `ModuleMini` (it ignores `id` today),
  `howToPlay.ts` (per-module lists) and `HOW-TO-PLAY.json`.
- **Add a voice line.** Add the id to `manifest.json`, the MP3 to `public/audio/magic-hat/`, a
  note to `NEW-CLIPS.json`; use it via a constant in `rounds.ts` and `clipText` for screen text.
- **Change timings.** In `SwapRound.tsx`: opening delay 450 ms, right-drop flip 380 ms, next
  wish after 300 ms, family gap 220 ms, drag slop 30 px. Celebration timings are the kit's
  (`ROUND_MS` 2800 in `NgKit.tsx`).
- **Split into lessons.** Add `...split("magic-hat", [["swap", "<title>"]])` to
  `src/constants/gameLessons.ts`, swap the shelf id for `range("magic-hat", ["swap"])` in
  `shelfTitles.ts`; NgShell handles the lesson key itself (no `LESSON_HOME_GAMES` entry needed).
- Keep in sync: `ROUNDS` ↔ `HAT_ROUNDS` ↔ `checkRounds` ↔ word list/clips ↔ `howToPlay.ts` /
  `HOW-TO-PLAY.json` ↔ `MagicHatIcon` / `ModuleMini` (both show cat/hat and an `h` block).

## 10. Gotchas

- The pictures' CSS (`.ryn-pic-img`) is in another game's stylesheet
  (`src/playlab/games/rhyme-or-not/styles/rhyme-or-not.css:10`). If that file or its import
  in `playlab.css` goes, every picture here loses its sizing.
- `.apa-game` (a leftover name from the deleted Apple Basket) is what hides the teacher; the
  line is shown only in the guide bar. Removing the wrapper brings the teacher back.
- The first round's hand appears at once and silently while the opening is still talking
  (`setReady(0)` before the lines; `useHandPath(..., round > 0)`). Do not "fix" this — it is
  GAME_DEV's first-hint rule.
- Blocks are keyed `${step}-${letter}`, so each swap remounts its blocks (fresh entrance, no
  stale `is-away`). The right block stays hidden via `dropped === step` until then.
- A wrong block is disabled by CSS (`.mht-tile.is-wrong { pointer-events: none }`) and by the
  `spent` checks in `pick` / `onDrop`; keep both.
- Framer springs here use two keyframes only (initial → animate). A three-keyframe spring throws.
- `checkRounds()` is never called anywhere; a broken edit to `ROUNDS` shows up only in play.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/magic-hat/constants/rounds.ts:102` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:50 Swap`, `rounds.ts:57 HatRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`src/playlab/games/magic-hat/constants/rounds.ts:102`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.
- Stale comment `src/playlab/games/magic-hat/constants/rounds.ts:10`: the words are no longer
  in `rhyme-or-not/constants/words` but in `src/playlab/shared/art/rhyme/words.ts`. Fix the path.
- No obsolete flags, unreachable branches or commented-out code found.

### Duplication

- `src/playlab/games/magic-hat/components/SwapRound.tsx:93` — the `alive` ref + effect is the
  same pattern as `finish-song/components/SongRound.tsx:77` and `useAlive()` in
  `src/playlab/shared/kits/shape-lesson/components/lessonKit.ts:111`. Move `useAlive` to
  `src/playlab/shared/hooks/` and use it in both rounds.
- `SwapRound.tsx:30` — `const TRY = "instr-try-again"` is redefined here (and in 40+ other
  files). A shared constant would do; low priority.
- `MagicHatGame.tsx` is the same NgShell set-up as `finish-song/FinishSongGame.tsx` (guided,
  single, 6 rounds, `breakEvery={3}`, `.apa-game`). That is the kit's intended use, not worth extracting.

### Oversized / mixed responsibilities

- `src/playlab/games/magic-hat/components/SwapRound.tsx:45-335` — `SwapRound` is about 290
  lines: opening voice, swap sequencing (`right`), drag handling, idle hand, line text and the
  whole board JSX. Split the voice/sequence logic into a `useSwapRound(round)` hook (step,
  busy, family, spent, `right`, opening effect) and the board into a `SwapBoard` component.

### Security

None found: no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, fetches, URL input or
`window.open`. The only persisted state is the kit store's `best`, validated by its `merge`
(`numberMap`, ids and 1–3).

### Other issues noticed

- `src/playlab/games/magic-hat/components/SwapRound.tsx` (pictures) — depends on
  `.ryn-pic-img` defined in `src/playlab/games/rhyme-or-not/styles/rhyme-or-not.css:10`, a
  game's CSS for a shared component (`RhymePic`). Move those rules next to `RhymePic` (a shared
  stylesheet imported from `playlab.css`).
- `src/playlab/games/magic-hat/styles/magic-hat.css:264-277` — the hint pulse animates
  `outline` / `outline-offset`, which repaints every frame; GAME_DEV asks for transform/opacity
  only. Use a pseudo-element ring animated with `opacity`/`transform`.
- `src/playlab/games/magic-hat/components/SwapRound.tsx:243-253` — the card is a `div` with
  `role="button"` and `onClick` but no `tabIndex`/key handler, so it is not keyboard reachable
  (the blocks are drag-only too). Low impact for a touch game; use a `<button>` for the card.

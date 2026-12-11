# Finish My Song — developer notes

> Folder: `src/playlab/games/finish-song/` · Root: `FinishSongGame.tsx` (`export function FinishSongGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

A rhyme-hearing game for three- to five-year-olds. The world is a golden evening meadow with
a low sun, violet hills and two trees framing the top.

- A robin on a branch sings a two-line song with its last word missing
  ("I saw a cat, wearing a…"). A music-note bubble bobs while it sings.
- Three eggs in the nest below crack open and each picture is named
  (hat, sun, fish). Then the bird asks "Which one finishes my song?".
- The child taps an egg:
  - **Right:** sparkle burst, the bird hops and sings the whole line ("…wearing a hat!"),
    then the round's celebration.
  - **Wrong:** the egg wobbles, its word is said, then "Try again!"; the egg is crossed out
    (cannot be tapped again) and the right egg glows. The miss is counted.
- Tapping the bird or the notes sings the song again. If nothing is tapped for 7 s while
  choosing, the bird sings it again by herself.
- A tap on an open egg while the eggs are still being named counts as a real move: the
  naming stops and the remaining eggs open.

One module (`sing`), one run of **6 rounds** (`SONG_ROUNDS`), one song per round. After round 3
a break card asks Continue or Back (`breakEvery={3}`). The star card gives 1–3 stars from the
run's misses.

| Round | Song (clip text)                       | Rhymes with | Answer | Eggs (left → right) |
| ----- | -------------------------------------- | ----------- | ------ | ------------------- |
| 1     | "I saw a cat, wearing a…"              | cat         | hat    | hat, sun, fish      |
| 2     | "Look at the moon! I eat with a…"      | moon        | spoon  | ball, spoon, duck   |
| 3     | "A little green frog sat on a…"        | frog        | log    | bus, cake, log      |
| 4     | "Twinkle, little star, high above my…" | star        | car    | shoe, car, apple    |
| 5     | "My little red hen has a big blue…"    | hen         | pen    | bear, cow, pen      |
| 6     | "A tiny grey mouse lives in a…"        | mouse       | house  | house, tree, bug    |

## 2. How it is wired into the portal

| Where                                                      | What                                                                                                                                                                                |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                   | `id: "finish-song"`, title "Finish My Song", `category: "literacy"`, glyph 🐦, shown (no `hidden`)                                                                                  |
| `src/constants/gameLessons.ts`                             | not split                                                                                                                                                                           |
| `src/constants/shelfTitles.ts`                             | "Rhyme Time" section (literacy), line 70                                                                                                                                            |
| `src/features/super-admin/library/ContentLibraryAdmin.tsx` | listed under "Rhyme Games" (line 570)                                                                                                                                               |
| `src/features/super-admin/library/GamePlayer.tsx`          | `"finish-song"` → `@games/finish-song/FinishSongGame` → `FinishSongGame` (line 139)                                                                                                 |
| `src/playlab/shared/constants/howToPlay.ts`                | one list (line 338): "Listen to the bird's song." / "Tap the egg that finishes the rhyme."; in `GATED_GAMES` (the card opens from NgHome's Play button); not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx`   | `"finish-song": FinishSongIcon` (from `components/FinishSongIcon.tsx`)                                                                                                              |
| `src/playlab/playlab.css`                                  | `@import "./games/finish-song/styles/finish-song.css";` (line 69)                                                                                                                   |
| `public/games/…`                                           | no own folder; pictures from `public/games/fluent3d/` and animal photos from `public/games/jungle-spy/animals/` and `public/games/word-photos/` (via `RhymePic`)                    |
| `public/audio/…`                                           | `public/audio/finish-song/` (10 clips), the shared word clips, `public/audio/instructions/`                                                                                         |

## 3. File map

- `FinishSongGame.tsx` — root: makes the store (`createModuleStore("finish-song-progress", MODULE_IDS, SONG_ROUNDS)`) and renders `NgShell` (guided, single, 6 rounds, a break every 3) inside `.apa-game`.
- `constants/rounds.ts` — module info, voice ids, `ASK`, `SONG_ROUNDS`, the six songs (`ROUNDS`) and the self-check `checkRounds()`.
- `components/SongRound.tsx` (475 lines) — the round: phase machine, opening voice chain, egg taps, re-sing timer, idle hand; plus the memoised art pieces `Egg`, `Notes`, `NestBack`, `NestFront`.
- `components/Bird.tsx` — the robin SVG (memoised); `singing` opens the beak.
- `components/FmsWorld.tsx` — the meadow backdrop SVG (memoised, static).
- `components/FmsMini.tsx` — `ModuleMini`: the singing bird beside a hat in an egg, for the title and star cards.
- `components/FinishSongIcon.tsx` — the Library card picture (inline SVG + the Fluent hat PNG).
- `styles/finish-song.css` — all game CSS, prefix `fms-`.
- `HOW-TO-PLAY.json` — note for people: `{ "default": [two lines] }`, identical to `howToPlay.ts`. Nothing reads it.
- `NEW-CLIPS.json` — recording note for the 10 `fms-*` clips. Nothing reads it.

## 4. Architecture

### 4.1 Screen flow

All screens are the kit's `NgShell`; this game supplies data, world, mini and one round.

```
home (NgHome, single: title + one Play card)
  └─ Play → How to Play card (GATED_GAMES) → start("sing")
play  round 0 → 1 → 2 → [NgCheckpoint break: Continue / Back] → 3 → 4 → 5
complete (NgComplete: stars, Play again; no "Pick another")
```

`useGameSession` runs inside NgShell: `step` `"menu"` (home) / `"play"`, `onHistoryPop` →
`handlePop`, `onEnter` → `toHome()`, `silentScreen: "home"`. The break card is NgShell's local
`paused` state, raised once after round 3.

Inside a round, `SongRound` has its own phase machine:

```
sing ──(song clip ends)──▶ hatch ──(all eggs named + "Which one…?")──▶ pick ──(right egg)──▶ right ──▶ finish()
                             └──(tap an open egg)──────────────────────▶ pick (cut)
```

### 4.2 State

Store: `createModuleStore` (`src/playlab/shared/kits/ng/store/createModuleStore.ts`),
instantiated at `FinishSongGame.tsx:18` as `useFinishSongStore`.

- `screen`, `module` (`"sing" | null`), `round`, `misses`, `best` (`{ sing?: 1|2|3 }`);
  actions `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`, `record`.
- `persist` key `finish-song-progress`; no `version`; `partialize` → `best` only; `merge`
  validates with `numberMap(..., ["sing"], 1, 3)`.

Local state in `SongRound` (remounted every round):

- `phase` — `"sing" | "hatch" | "pick" | "right"`.
- `hatched` — how many eggs are open (left to right).
- `wrong` — a wrong egg was tapped this round (right egg glows from then on; also the idle-hand reset key).
- `missed` — indices of wrong eggs (crossed out, disabled).
- `hops` — bumps the bird's hop (the bird button is keyed by it).
- `singing` — beak open, bird sway, notes bob; also blocks `hearSong`.
- `line` — the guide-bar text.
- `pokes` — taps while choosing; each restarts the 7 s re-sing wait.
- Refs: `stageRef`, `nestRef` (stamp target), `eggRefs`, `alive`, `cut` (a tap cut the naming short).

### 4.3 Data model

`constants/rounds.ts`:

- `Song { clip: string; partner: Word; answer: Word; eggs: readonly [Word, Word, Word] }`.
- `ROUNDS: readonly Song[]` — 6 songs (table in section 1). The song text lives only in the
  manifest (`fms-song-N`); the comment above each entry repeats it for readers.
- `Word` / `WORDS` / `rhymes` / `checkWords` from `src/playlab/shared/art/rhyme/words.ts`.
  Every word has a picture and a recording; `clipFor(word)` gives the clip id.
- The right egg is derived (`eggs.indexOf(answer)` in `SongRound.tsx:226`), never stored.
- `partner` is not spoken on its own: it is only checked (rhymes with `answer`) and drawn in the
  celebration's confetti `cast`.
- `checkRounds()` (`rounds.ts:72`) checks: `checkWords()`; 6 songs; distinct clips and answers;
  each answer rhymes with its partner and sits in exactly one egg; eggs are distinct; the other
  two eggs rhyme with neither the partner, the answer, nor each other, and are not the partner;
  the answer sits in all 3 egg positions across the game.
  **Nothing calls `checkRounds()`** — the data is never checked automatically. Run it by hand
  after editing `ROUNDS`.

### 4.4 Component tree

```
FinishSongGame
└─ div.apa-game
   └─ NgShell (title "Finish My Song", guided, single, roundCount 6, breakEvery 3,
              voice VOICE, store, modules MODULES, rounds { sing: SongRound },
              Mini ModuleMini, world <FmsWorld/>)
      ├─ NgHome / NgCheckpoint / NgComplete (kit)   ← world + ModuleMini
      └─ SongRound (RoundProps)
         └─ NgStage (playClass "fms-play", world <FmsWorld/>, say, overlay: celebration + TeachingHand)
            └─ div.fms-board[data-phase]
               ├─ div.fms-perch
               │  ├─ span.fms-perch-branch
               │  ├─ motion.button.fms-bird (key = hops, onClick hearSong) > Bird(singing)
               │  └─ button.fms-bubble (onClick hearSong) > Notes
               └─ div.fms-nest (ref nestRef)
                  ├─ span.fms-nest-branch · NestBack
                  ├─ div.fms-eggs > button.fms-egg × 3 (onClick pick(i)) > Egg(word, index, open)
                  └─ NestFront
```

### 4.5 Shared code used

- NgShell kit: `NgShell`, `createModuleStore`, `RoundProps`, `NgStage`, `useRoundCelebration`,
  `ModuleInfo` / `GameVoice` / `roundChecker` / `distinct`.
- `.apa-game` (`src/playlab/shared/kits/ng/styles/sum-parts.css:12`) hides the teacher — "the
  bird is the guide"; the spoken line shows in the guided layout's `GuideBar`.
- `useIdleHand` + `useQuietHand` (from `@shared/hooks/useQuietHandPair`, a silent hand that taps
  one target) + `TeachingHand`.
- `RhymePic` and `words.ts` (`clipFor`, `rhymes`, `checkWords`).
- `wait` (`@shared/utils/wait`) for the opening chain's pauses.
- `@shared/audio/voice` (`sayAfter`, `playClip`, `playSequenceChecked`, `stopVoice`, `clipText`),
  `@shared/audio/sfx` (`playIncorrectSound`, `playStarPop`).
- Egg wobble uses Web Animations (`el.animate`) — no React render per shake.

## 5. Round lifecycle

1. **Mount.** NgShell mounts `SongRound` keyed `sing-<round>`; `useRoundCelebration` with
   `cheerSeed: round + 1` and the partner + answer pictures as confetti.
2. **Opening** (one effect, after 250 ms on round 0, 200 ms otherwise): `setSinging(true)`,
   `sayAfter(song clip)`; when it ends, `singing` off and `phase = "hatch"`.
   - Round 0: all three eggs wobble and open 140 ms apart first (so the hand can show the move
     at once), then each is named (`sayAfter(clipFor(word))` + 180 ms).
   - Later rounds: each egg in turn wobbles, opens after 360 ms and is named.
   - Then `line = "Which one finishes my song?"`, `sayAfter("fms-ask")`, `phase = "pick"`.
     Every step checks `on()` (`live && !cut.current`), so Back or a cutting tap stops the chain;
     `sayAfter` resolves even after a stop, so it never hangs.
3. **Idle hand.** `useIdleHand(phase === "pick" || (round 0 && phase === "hatch" && all eggs open)
&& !solved, wrong)`; `useQuietHand(idle, stageRef, right egg)` — silent, taps the right egg.
4. **Re-sing.** While in `pick`, not solved and not singing, a 7 s timer (`RESING_MS`) calls
   `hearSong()`; any change to `pokes`, `wrong`, `hatched` or `singing` restarts it.
5. **Tap an egg** (`pick(i)`): ignored unless phase is `hatch` or `pick`, the egg is open, not
   missed and the round is not solved. In `hatch`, first `cut.current = true`, `stopVoice()`,
   open every egg, `phase = "pick"`.
   - **Wrong:** `playIncorrectSound()`, big wobble, `wrong = true`, add to `missed`, `pokes + 1`,
     line "Try again!", `onMiss()`, say the egg's word then "Try again!" (150 ms gap).
   - **Right:** `phase = "right"`, singing, hop, line = song text without its "…" + the answer,
     `playStarPop()`, `burst(egg)`, then say `[song clip, answer word]` (80 ms gap); when done,
     singing off, another hop, `finish(nest)`.
6. **Bird / notes tap** (`hearSong`): only in `pick`, not solved, not already singing — sings the
   song clip again.
7. **Win.** The kit's `finish`: star stamp, cheer after 350 ms, `onDone()` (→ `advance`) when both
   the 2.8 s animation and the cheer are over.
8. **Run end.** After round 6 → `NgComplete`: `starsFor(misses)`, `record("sing", stars)`, the
   cheer + `fms-done`.

## 6. Lessons (split games only)

Not applicable — Finish My Song is not split.

## 7. Audio

Game clips (all recorded; `public/audio/finish-song/`, entries in
`src/playlab/shared/audio/manifest.json`):

| id                          | text                                                    | used by                         |
| --------------------------- | ------------------------------------------------------- | ------------------------------- |
| `fms-welcome`               | "Welcome to Finish My Song!"                            | `VOICE.welcome` → NgHome        |
| `fms-mode-sing`             | "Finish My Song! Listen, then tap the egg that rhymes." | `MODULES[0].clip` → NgHome      |
| `fms-ask`                   | "Which one finishes my song?"                           | `ASK`, after the eggs are named |
| `fms-song-1` … `fms-song-6` | the six songs (section 1)                               | `ROUNDS[i].clip`                |
| `fms-done`                  | "You finished every song!"                              | `VOICE.done` → NgComplete       |

Shared clips: egg words through `clipFor(word)` (`src/playlab/shared/audio/wordClips.ts`);
`instr-try-again`; NgHome's `instr-tap-play`; cheers from `cheerFor(...)` via the kit. The
whole-line text is `lineOf(clip)` (the clip's `clipText` with the trailing "…" stripped) plus
`clipText(clipFor(answer))`, so the song's manifest text must end in "…". SFX:
`playIncorrectSound`, `playStarPop`, the kit's `playCorrectSound`. Music via NgShell's
`useGameSession`.

Unrecorded clips: none (all 10 ids in `NEW-CLIPS.json` have MP3s).

## 8. Styling and layout

- `styles/finish-song.css`, prefix `fms-` (unique — no other folder uses it).
- Sized in the kit's `ng` container units from two variables on `.fms-play`:
  `--fms-egg: min(27cqh, 17cqw)` and `--fms-bird: min(29cqh, 21cqw)`.
- Layout: bird + bubble on a branch (`.fms-perch`) above the nest (`.fms-nest`). The two
  branches run off the left edge (`left: -100cqw`) to the world's tree trunks.
- `@container ng (max-height: 520px)`: smaller egg/bird, tighter gap.
- `@container ng (orientation: portrait)`: bigger eggs, bird above, larger gap;
  `.apa-game .fms-play .ng-main { bottom: 4cqh }`.
- Nest layers: branch `z-index 0`, `NestBack` 1, `.fms-eggs` 2, `NestFront` 3 (covers the eggs'
  bottoms). In the perch: branch 0, bird and bubble 1.
- Animations: `fms-sway` (bird rotate while singing), `fms-bob` (notes, staggered), `fms-hint`
  (opacity pulse of the right egg's glow), framer: the shell top flying off (tween), the
  picture popping up (two-keyframe spring), the bird's hop (five-keyframe tween — not a spring).
- Bird button keeps `min-width: 44px`; eggs are real `<button>`s, `disabled` when closed or missed.
- Pictures: `RhymePic` → `img.ryn-pic-img`, styled in `src/playlab/games/rhyme-or-not/styles/rhyme-or-not.css:10`.

## 9. How to extend

- **Add a song.** Record it, add `fms-song-7` to `manifest.json` (text ending in "…") and the
  MP3 to `public/audio/finish-song/`, note it in `NEW-CLIPS.json`; append a `Song` to `ROUNDS`
  and set `SONG_ROUNDS` to the new length (the store, `roundCount` and the star trail read it).
  Partner, answer and all eggs must be keys of `WORDS` (`src/playlab/shared/art/rhyme/words.ts`).
  Run `checkRounds()` by hand — nothing runs it. With `breakEvery={3}`, 7–9 songs add a second break.
- **Change the eggs.** `eggs` is a fixed 3-tuple; the CSS, `SHELLS`/`SHADES` colours and the
  answer-position check all assume three. Four eggs means changing the type, the two colour
  arrays and the egg sizes.
- **Add a word** not in `WORDS`: add it to the shared list with its Fluent picture and its clip
  in `wordClips.ts` — shared by every rhyme game.
- **Add a module.** Extend `ModuleId` / `MODULE_IDS` / `MODULES` (with an `fms-mode-<id>` clip)
  and the `ROUNDS` map in `FinishSongGame.tsx`, give it its own data, drop `single`, and update
  `ModuleMini`, `howToPlay.ts` and `HOW-TO-PLAY.json`.
- **Timings** (`SongRound.tsx`): opening 250/200 ms, round-0 crack gap 140 ms, later crack
  360 ms, after each name 180 ms, re-sing `RESING_MS` 7000, wrong gap 150 ms, right gap 80 ms.
- **Split into lessons:** `...split("finish-song", [["sing", "<title>"]])` in `gameLessons.ts`
  and `range(...)` in `shelfTitles.ts`; NgShell handles the key.
- Keep in sync: `ROUNDS` ↔ `SONG_ROUNDS` ↔ `checkRounds` ↔ manifest song texts ↔
  `howToPlay.ts` / `HOW-TO-PLAY.json` ↔ `FinishSongIcon` / `ModuleMini` (both show the hat egg).

## 10. Gotchas

- The opening is one long promise chain; every step must check `on()` or a line will play on
  the next round after Back. Keep that pattern when adding steps.
- `cut` is a ref, not state: it is set inside `pick` and read by the already-running chain.
- The `Egg` clip paths use document-global ids `fms-top-<i>` / `fms-bottom-<i>`. During the
  screen cross-fade two rounds are mounted, so the ids repeat — harmless only because the
  geometry is the same for every egg. If the clip ever depends on the egg or round, make the ids
  unique (`useId()`).
- The right egg's glow (`is-hint`) stays on for the rest of the round after the first wrong tap
  (`wrong` is only cleared on the right answer).
- The bird button is keyed by `hops`, so each hop remounts it (and its `Bird`).
- Some egg words come from recordings GAME_DEV calls risky: `fish` plays `word-f`
  (`/audio/words/fish.mp3`, the alphabet set "that starts with a letter sound"); `duck`, `bear`,
  `cow`, `tree` play `/audio/treats/word-*.mp3` (Candy ABC's set, "mis-cut"). Not checked by ear
  for this doc — listen before shipping changes here.
- `.ryn-pic-img` lives in Rhyme Time's game CSS, and `.apa-game` is a leftover Apple Basket name
  (sum-parts.css). Removing either breaks this game's look.
- `checkRounds()` is never called.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/finish-song/constants/rounds.ts:72` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:43 Song`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`src/playlab/games/finish-song/constants/rounds.ts:72`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.
- `src/playlab/games/finish-song/components/SongRound.tsx:99-101` — an older copy of the comment
  at lines 106-110 (same text, less detail). Delete the first block.
- `src/playlab/games/finish-song/FinishSongGame.tsx:29-30` — "Apple Basket's wrapper": Apple
  Basket was removed on 2026-10-29 (`sum-parts.css:6`); say "the kit's `.apa-game` wrapper".

### Duplication

- `src/playlab/games/finish-song/components/FinishSongIcon.tsx:8,34` — hard-codes
  `/games/fluent3d/top_hat.png`; `MagicHatIcon` uses `wordSrc("hat")` for the same picture. Use
  `wordSrc("hat")` so a picture change in `fluent3d.ts` reaches the card.
- `src/playlab/games/finish-song/components/SongRound.tsx:77-83` — the `alive` ref pattern, also
  in `magic-hat/components/SwapRound.tsx:93` and as `useAlive()` in
  `src/playlab/shared/kits/shape-lesson/components/lessonKit.ts:111`. Move `useAlive` to
  `src/playlab/shared/hooks/` and reuse.
- `SongRound.tsx:85-97` — `wobble` is a rotate variant of `shake` in `src/playlab/shared/utils/shake.ts`;
  could live there as `wobble(el, big)`. Low.

### Oversized / mixed responsibilities

- `src/playlab/games/finish-song/components/SongRound.tsx:42-308` — `SongRound` is about 265
  lines: phase machine, the nested opening promise chain (111-163), tap rules, re-sing timer,
  idle hand and the JSX. Split the opening chain and `pick`/`hearSong` into a
  `useSongRound(song, first)` hook, and move the art (`Egg`, `Notes`, `NestBack`, `NestFront`,
  lines 310-475) into `components/NestArt.tsx`.

### Security

None found: no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, fetches, URL input or
`window.open`. The only persisted state is the kit store's `best`, validated by its `merge`.

### Other issues noticed

- Pictures depend on `.ryn-pic-img` in `src/playlab/games/rhyme-or-not/styles/rhyme-or-not.css:10`
  (a game's CSS styling the shared `RhymePic`). Move the rules to a shared stylesheet.
- Egg words `fish`, `duck`, `bear`, `cow`, `tree` resolve (via `src/playlab/shared/audio/wordClips.ts`)
  to the `words/` alphabet set and the `treats/word-*` set that GAME_DEV flags as risky. Unverified
  by ear; listen to them, and re-record or swap the eggs if any is mis-cut.
- `src/playlab/games/finish-song/components/SongRound.tsx:326-327` — clip-path ids repeat across
  the two rounds mounted during a cross-fade (harmless today, see Gotchas). Use `useId()` if the
  shape ever varies.

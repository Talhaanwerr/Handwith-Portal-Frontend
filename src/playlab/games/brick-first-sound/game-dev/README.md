# First Sound — developer notes

> Folder: `src/playlab/games/brick-first-sound/` · Root: `BrickFirstSoundGame.tsx` (`export function BrickFirstSoundGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the bricks kit: read `../../../shared/kits/bricks/game-dev/README.md` first.

## 1. What the child does

A picture card (photo + the word with its first letter hidden as "?") sits above a small green
plate with one glowing spot. The word is said, then "What sound does it start with?". The tray
offers three lowercase letter bricks. The right one clicks on, says its phonic sound, the word
again and a cheer; the "?" becomes the letter. A wrong letter bumps back, is crossed out and
"Try again" + the word are said once. Tapping the card repeats the word. 10 words
(`SOUND_WORDS`): ball, sun, cat, apple, dog, mouse, hat, lion, fox, whale.

## 2. How it is wired into the portal

| Where                          | What                                                               |
| ------------------------------ | ------------------------------------------------------------------ |
| `src/constants/games.ts`       | `brick-first-sound`, "First Sound", `literacy` (line 377)          |
| `src/constants/gameLessons.ts` | not split                                                          |
| `src/constants/shelfTitles.ts` | "Sounds & Phonics"                                                 |
| `GamePlayer.tsx`               | `brick-first-sound` → `BrickFirstSoundGame`                        |
| `howToPlay.ts`                 | two steps; in `GATED_GAMES`                                        |
| `GameSceneIcons.tsx`           | `BrickFirstSoundIcon` from `brick-lab/components/BrickIcons.tsx`   |
| `playlab.css`                  | kit `bricks.css` only                                              |
| `public/…`                     | picture photos through `Picture` (`@shared/art/PictureArt`); audio |

## 3. File map

- `BrickFirstSoundGame.tsx` (179) — `HERO` (b, s, c, a bricks), `BrickFirstSoundGame`,
  `soundInset`, `PLATE` 6×4, `SPOT`, and the `FirstSound` round component.

## 4. Architecture

### 4.1 Screen flow

`BrickShell` with one `play`: splash → play → done.

### 4.2 State

`FirstSound`: `ri` (word index), `bricks`, `won`, `missed` (crossed-out letters keyed `${ri}`).

### 4.3 Data model

`SOUND_WORDS` (`{ word, picture, clip }`), `SOUND_POOL = "abcdfhlmnpstw"` and `threeLetters`
(answer + two pool letters, order rotated by round, colours from `inkColor`) in
`src/playlab/shared/kits/bricks/constants/literacy.ts`. The answer is `word[0]`.
`checkLiteracy(has)` (literacy.ts:73) checks clips and trays — nothing calls it; run it by hand
after editing the words.

### 4.4 Component tree

`BrickFirstSoundGame` → `BrickShell` → `FirstSound` → `BrickBoard key={ri}`
(`editable={false}`, `levels={2}`, `snap` to `SPOT` only while empty, `accept` by `tag`,
`trayOff`, `marks=[SPOT]`, `handFrom={answer}`, `plateColor="#BFE3C4"`,
`topInsetFor={soundInset}`) with `.bk-sound-card` (`Picture` + word), `RoundDots`, `RoundWin`.

### 4.5 Shared code used

Kit pieces, `Picture` (photo mode), `useIntro`, `useAfterVoice().thenAfter`, `cheerFor`,
`playStarPop`, `playClickSound`.

## 5. Round lifecycle

`useIntro([word.clip, "brick-sound-ask"], ri)` locks the board. Right brick → `won`,
`playStarPop`, `thenAfter([phonics-<l>, word.clip, cheerFor(ri + 3)], next, 260)` → next word
or `api.finish(all, PLATE)`. Wrong → `onRejected` → first time per letter,
`playSequence(["instr-try-again", word.clip])`.

## 6. Lessons (split games only)

Not applicable.

## 7. Audio

`brick-sound-welcome`, `brick-sound-ask`, `brick-sound-all`, `name-<word>`,
`phonics-<letter>`, `instr-try-again`, `cheerFor(...)`.

## 8. Styling and layout

`bricks.css` First Sound section (line 1159): `.bk-sound-card`, `.bk-sound-pic`,
`.bk-sound-word`, `.bk-sound-first(--on)`. `soundInset` reserves the card's height
(118 px on short screens; otherwise picture 120–230 px + 104, + 56 on narrow).

## 9. How to extend

- Add a word: append to `SOUND_WORDS` with a `PictureId` and a recorded `name-*` clip; its
  first letter needs a `phonics-*` clip. Run `checkLiteracy(has)` by hand.
- Change the decoys: edit `SOUND_POOL` (keep letters that sound clearly different).

## 10. Gotchas

- `soundInset` must stay in step with the `.bk-sound-card` sizes in `bricks.css`, or the plate
  slides under the card.
- The tray is emptied while `won`, so the idle hand and taps stop during the cheer.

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

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkLiteracy` (`src/playlab/shared/kits/bricks/constants/literacy.ts:73`) has no caller in
  the repo, so the data is never actually checked; run it from a shared check script or a test.

### Duplication

- `BrickFirstSoundGame.tsx:55, 113–126` — the crossed-out block is copied from the other guided
  brick games. Medium. Kit hook `useCrossedOut(stepKey)`.
- `soundInset` (`BrickFirstSoundGame.tsx:46`) is the same formula as `spellInset` in
  brick-spell-words. Low.

### Oversized / mixed responsibilities

None found.

### Security

None found.

### Other issues noticed

None found.

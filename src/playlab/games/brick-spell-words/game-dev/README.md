# Spell Bricks — developer notes

> Folder: `src/playlab/games/brick-spell-words/` · Root: `BrickSpellWordsGame.tsx` (`export function BrickSpellWordsGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the bricks kit: read `../../../shared/kits/bricks/game-dev/README.md` first.

## 1. What the child does

A picture (cat) and a row of three letter cells sit above a cream plate with three spots. The
tray holds five lowercase letter bricks: the word's three letters and two others, in colours
that never give the answer away. The child builds the word left to right; each brick says its
phonic sound as it clicks on and fills its cell. The finished word is sounded out ("c… a…
t…"), said whole, and cheered. A wrong letter bumps back, is crossed out and "Try again" + the
needed sound are said once. Tapping the picture or the speaker repeats the word. 10 words
(`SPELL_WORDS`): cat, sun, dog, hat, bus, cup, fox, hen, bed, box.

## 2. How it is wired into the portal

| Where                          | What                                                             |
| ------------------------------ | ---------------------------------------------------------------- |
| `src/constants/games.ts`       | `brick-spell-words`, "Spell Bricks", `literacy` (line 359)       |
| `src/constants/gameLessons.ts` | not split                                                        |
| `src/constants/shelfTitles.ts` | "Read & Spell"                                                   |
| `GamePlayer.tsx`               | `brick-spell-words` → `BrickSpellWordsGame`                      |
| `howToPlay.ts`                 | two steps; in `GATED_GAMES`                                      |
| `GameSceneIcons.tsx`           | `BrickSpellWordsIcon` from `brick-lab/components/BrickIcons.tsx` |
| `playlab.css`                  | kit `bricks.css` only                                            |
| `public/…`                     | pictures through `Picture`; audio                                |

## 3. File map

- `BrickSpellWordsGame.tsx` (234) — `spellInset`, `BrickSpellWordsGame`, and the `Spell`
  round component.

## 4. Architecture

### 4.1 Screen flow

`BrickShell` with one `play`: splash → play → done.

### 4.2 State

`Spell`: `wi` (word), `bricks`, `won`, `missed` (crossed-out letters keyed `${wi}-${n}`).

### 4.3 Data model

`SPELL_WORDS` (`{ text, picture, clip }`), `SPELL_PLATE` 8×4, `SPELL_W = 2`, `SPELL_Z = 1`,
`letterColor`, `spellChoices` (letters + two from `SPARE`, ordered by `unit()` hash) in
`src/playlab/shared/kits/bricks/constants/spell.ts`. The next letter is `text[bricks.length]`;
spot `i` is at `x = 1 + i * 2`. Words must not repeat a letter (one tray brick per letter).
`checkSpell(has)` (spell.ts:67) checks plate fit, repeats, clips and tray size — nothing calls
it; run it by hand.

### 4.4 Component tree

`BrickSpellWordsGame` → `BrickShell` → `Spell` → `BrickBoard key={wi}` (`editable={false}`,
`levels={2}`, `snap` to the next spot, `accept` by letter, `trayOff`, `marks` = next spot,
`handFrom={answer}`, `plateColor="#F6E7C8"`, `initialYaw={-0.18}`,
`topInsetFor={spellInset}`) with `.bk-spell-card` (`Picture` button, letter cells, hear
button), `RoundDots`, `RoundWin`.

### 4.5 Shared code used

Kit pieces, `Picture` (photo), `useIntro`, `useAfterVoice().thenAfter`, `playSequence`,
`cheerFor`, `playStarPop`, `playClickSound`.

## 5. Round lifecycle

`useIntro(["brick-spell-build" (word 1 only), word.clip], wi)` locks the board. Each right
brick below the end says `phonics-<letter>`. The last → `won`, `playStarPop`,
`thenAfter([phonics per letter…, word.clip, cheerFor(wi + 1)], next, 180)` → next word or
`api.finish(all, SPELL_PLATE)`. Wrong → `onRejected` → first time per letter,
`playSequence(["instr-try-again", phonics-<needed>])`.

## 6. Lessons (split games only)

Not applicable.

## 7. Audio

`brick-spell-welcome`, `brick-spell-build`, `brick-spell-all`, `name-<word>` (`word-bed` for
bed), `phonics-<letter>`, `instr-try-again`, `cheerFor(...)`.

## 8. Styling and layout

`bricks.css` letter bricks section (line 940): `.bk-spell-card`, `.bk-spell-pic`,
`.bk-spell-row`, `.bk-spell-word`, `.bk-spell-letter(--on|--now)`, `.bk-spell-hear`.
`spellInset` reserves the card (118 px short; else picture 120–230 px + 100, + 56 narrow).
On an upright phone the five letter bricks share the tray's width (kit rule), so the last
two no longer need a scroll, and the tray has no Turn button (letter bricks are square).

## 9. How to extend

- Add a word: append to `SPELL_WORDS` (no repeated letter; `1 + length * 2 ≤ 8`, so at most
  three letters on this plate), with a picture id and a recorded whole-word clip; every letter
  needs `phonics-*`. Run `checkSpell(has)` by hand.
- Longer words: widen `SPELL_PLATE` and the card, and re-check `spellInset`.

## 10. Gotchas

- `spellInset` must match `.bk-spell-card` sizes in `bricks.css`.
- The tray is emptied while `won`, which also stops the idle hand.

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

- `checkSpell` (`src/playlab/shared/kits/bricks/constants/spell.ts:67`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.

### Duplication

- `BrickSpellWordsGame.tsx:59, 131–144` — the crossed-out block, copied in three other brick
  games. Medium. Kit hook `useCrossedOut(stepKey)`.
- `spellInset` (`BrickSpellWordsGame.tsx:37`) duplicates `soundInset` in brick-first-sound.
  Low.

### Oversized / mixed responsibilities

None found.

### Security

None found.

### Other issues noticed

None found.

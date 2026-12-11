# Make It (series kit) — developer notes

> Folder: `src/playlab/shared/kits/make-it/` · Root: `series.tsx` (`MakeItGardenGame`, `MakeItSkyGame`, `MakeItPartyGame` = `makeMakeIt(key)`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

This series is built on the toddler base kit. See `../tot-kit/game-dev/README.md` for the shell,
the store and the celebration. Make It has no right or wrong answer and does not use `useTapOne`.

## 1. What the child does

A free stamping game. The scene is a big canvas with a tray of four stamps below it.

1. The child picks a stamp. The stamp says its name.
2. The child taps anywhere on the canvas, and the stamp pops in at that spot with a small
   tilt and size change.
3. The picture is kept from page to page, so the three pages build one picture.

There are 3 pages a run (`PAGES`, `constants/rounds.ts:66–70`):

| Page | Line                                                  | To win                     | Tray                 |
| ---- | ----------------------------------------------------- | -------------------------- | -------------------- |
| 0    | `mki-tap` "Tap the picture!"                          | 3 stamps                   | only the first stamp |
| 1    | `mki-pick` "Pick one and tap!"                        | 5 more stamps              | all four             |
| 2    | `mki-free` "Make your own! Tap Done when you finish." | free; a "Done" button wins | all four             |

Every tap counts, so there are no misses, and a run always ends with 3 stars. The picture keeps
at most `MAX_STAMPS = 36` stamps. When it is full, the oldest stamps go first.

Lessons (`LESSONS`, `rounds.ts:31`):

| Card id          | Title              | Scene (world)                          | Stamps                       |
| ---------------- | ------------------ | -------------------------------------- | ---------------------------- |
| `make-it-garden` | Make It: My Garden | `LessonWorld scene="park"`             | flower, tree, butterfly, bug |
| `make-it-sky`    | Make It: Night Sky | `RrkWorld` (Rhyme Rocket's space)      | star, moon, cloud, rocket    |
| `make-it-party`  | Make It: My Party  | `RynWorld` (Rhyme or Not's party room) | cake, heart, crown, toys     |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `make-it-garden` (991), `make-it-sky` (1000), `make-it-party` (1009); `category: "cognitive"`, shown                                                 |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                            |
| `src/constants/shelfTitles.ts`                           | none; section `GAME_SERIES` "Make It" (category `creativity`) in `src/features/super-admin/library/ContentLibraryAdmin.tsx:660`                      |
| `src/features/super-admin/library/GamePlayer.tsx`        | lines 312, 317, 322 → `MakeIt{Garden,Sky,Party}Game` from `@shared/kits/make-it/series`                                                              |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 849–851: "Tap anywhere to add to your picture." / "Pick another stamp and tap again."; in `GATED_GAMES` (999–1001), not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | import line 109; map 263–265 → `MakeIt*Icon` (stamps 0 and 1)                                                                                        |
| `src/playlab/playlab.css`                                | none of its own; `tot-kit/styles/tot.css` (line 79), section "MAKE IT"                                                                               |
| `public/games/fluent3d/`                                 | all stamps                                                                                                                                           |
| `public/audio/`                                          | planned `public/audio/make-it/`; the folder does not exist yet                                                                                       |

## 3. File map

- `series.tsx` (18 lines): the three card exports.
- `constants/rounds.ts` (113 lines):
  - `ModuleId`, `MODULE_IDS`, `VOICE`, `Lesson`, `LESSONS`, `MODULES`;
  - `PAGES`, `ROUNDS`, `MAX_STAMPS`;
  - `sayOf`, `Stamp`, `lookOf`, `checkRounds`.
- `components/MakeIt.tsx` (211 lines):
  - `WORLDS`;
  - the module-level `PICTURES` map;
  - `MakePage`, `makeMakeIt(id)`, `MakeItIcon`.
- `NEW-CLIPS.json`: the 8 lines still to record.
- `cards/make-it-{garden,sky,party}.how-to-play.json`: How to Play notes.

## 4. Architecture

### 4.1 Screen flow

This is the tot-kit / `NgShell` flow: `home → play (3 × MakePage) → complete`. A page ends in one
of two ways:

- `page.need` stamps have been added on it (pages 0 and 1);
- the child taps "Done" (page 2).

### 4.2 State

- **Store:** `createModuleStore("make-it-<id>-progress", [id], 3)`. See the tot-kit doc.
- **`PICTURES`** (`MakeIt.tsx:48`) is a module-level `Map<ModuleId, Stamp[]>`. It holds the
  picture so far, because every page is remounted each round.
  - Round 0 clears it in an effect (`MakeIt.tsx:68–70`, the `set` at line 69). The initial state reads it without
    writing, so render stays pure.
  - It lives as long as the browser tab, and it is not persisted.
- **`MakePage` local state:**
  - `stamps`: the picture as rendered;
  - `picked`: the selected tray index;
  - `added` (ref): the stamps added on this page, compared with `page.need`;
  - `canvasRef`: the canvas element;
  - `trayRef`: attached, but never read (see section 11).

### 4.3 Data model

- `Lesson` has the fields `{ title, tag, accent, edge, stamps: [4] }`. Unlike the other series it
  has no `scene`: the world comes from `WORLDS[id]`.
- `Stamp` has the fields `{ n, pic, x, y, tilt, size }`. `x` and `y` are fractions of the canvas
  box. `n` is a running number and also the React key.
- `lookOf(n)` (`rounds.ts:89`) gives the stamp's look:
  - tilt: `((n * 37) % 31) - 15` degrees;
  - size: `[1, 0.78, 1.2][n % 3]`.
  - The look is deterministic, not random.
- `checkRounds(has)` (`rounds.ts:95`) checks:
  - the lines exist;
  - the last page is free (`need === 0`);
  - stamps are distinct and each has a picture and a `wordClip`.

  **It has no caller in the repo**, so the check must be run by hand today.

### 4.4 Component tree

```
MakeIt<Key>Game = makeMakeIt(key) → makeLessonGame(..., world: WORLDS[key]) → NgShell
  Round → MakePage(id, lesson)
    Frame page="make" (cls "tot-play mki-play", world WORLDS[id])
      div.mki-canvas.touch-none (role="button", onPointerDown = stamp)
        span.mki-stamp × n (--mki-x / --mki-y / --mki-tilt / --mki-size) > TotPic
      div.mki-tray
        button.mki-pot (.is-picked) × 1 or 4 > TotPic
        button.mki-done "Done"  (only when page.need === 0)
```

### 4.5 Shared code used

- tot-kit: `makeLessonGame`, `TotPic`, `TotIcon`.
- `ng`: `usePlayPage`.
- word-lesson: `usePageHand`, `LessonWorld`.
- our-world: `Frame`, `castOf`.
- `shared/worlds/RrkWorld` and `shared/worlds/RynWorld` (scenes borrowed from Rhyme Rocket and
  Rhyme or Not).
- `shared/styles/cssVars`.
- `shared/audio/sfx`: `playPickUpSound`, `playStarPop`.
- `shared/audio/voice`: `playClip`, `clipText`.

## 5. Round lifecycle

1. **The page opens.**
   - The intro `[page.say]` plays after 400 ms.
   - The cheer rain is `castOf(lesson.stamps)`, the four stamps.
   - On page 0 the kept picture is cleared.
2. **The hand.** `usePageHand` is armed only while the picture is empty
   (`stamps.length === 0`), and it taps on the canvas. On pages 1 and 2 the picture already has
   stamps, so no hand shows there.
3. **Pick.** `pick(k)` calls `act()`, sets `picked`, plays `playPickUpSound()` and
   `playClip(sayOf(stamp))`.
4. **Stamp.** `stamp(e)` runs on `pointerdown` on the canvas.
   1. It calls `act()` and works out the fractional `x` and `y`.
   2. It appends the stamp, keeps only the last 36, and writes both `PICTURES` and the state.
   3. It plays `playStarPop()`.
   4. When `page.need > 0` and `added >= need`, it calls `burst` and `finish` on the canvas.
5. **Done.** On the free page, `done()` calls `burst` and `finish`.
6. **Celebration and advance.** These are as in the kit. There are never any misses, so the
   star card always shows 3 stars.

## 6. Lessons (split games only)

Not applicable.

## 7. Audio

All lines are in `NEW-CLIPS.json` and `manifest.json` with `speakUntilRecorded`. None is
recorded:

| Clip id                               | Text                                           |
| ------------------------------------- | ---------------------------------------------- |
| `mki-welcome`                         | Make It!                                       |
| `mki-done`                            | What a lovely picture!                         |
| `mki-mode-garden` / `-sky` / `-party` | Let's make a garden! / a night sky! / a party! |
| `mki-tap`                             | Tap the picture!                               |
| `mki-pick`                            | Pick one and tap!                              |
| `mki-free`                            | Make your own! Tap Done when you finish.       |

Stamp names come from `sayOf` → `wordClip` (`rounds.ts:75`). Almost every stamp maps to a clip
that `GAME_DEV.md:260` warns about:

- **Treat-word clips:** flower, tree, butterfly, rocket.
- **Alphabet-word clips:** `word-m` (moon), `word-bug`.
- **Other clips:**
  - `leo-shape-star`, `leo-shape-heart` (Leo's Puzzles shape lines);
  - `blend-word-*` for cloud, crown and toys.

Recorded `name-*` clips exist for flower, tree, butterfly, star, moon and heart, but they are
not used. This has not been checked by ear.

SFX: `playPickUpSound` (pick) and `playStarPop` (every stamp).

## 8. Styling and layout

The styles are in `tot-kit/styles/tot.css`, section "MAKE IT" (from line 249). The prefix `mki-`
is unique.

- Sizes:
  - `--mki-stamp: min(15cqh, 10cqw)`;
  - `--mki-pot: min(17cqh, 12cqw)`;
  - portrait: `--mki-pot: min(19cqw, 11cqh)` (line 363).
- `.mki-canvas` is the stamp area. It has the Tailwind class `touch-none`, so a drag does not
  scroll the page.
- `.mki-stamp` is placed with `left` / `top` from `--mki-x` / `--mki-y`. It is tilted with the
  `rotate:` property and sized by `--mki-size`.
- `.mki-tray` holds the stamp buttons, and `.mki-pot.is-picked` marks the picked one.
- `.mki-done` is the "Done" button.

## 9. How to extend

- **Add a lesson:**
  1. Add a key and a `LESSONS` entry with 4 distinct stamps. Each stamp needs a picture and a
     `wordClip`.
  2. Add an entry in `WORLDS` (`MakeIt.tsx:39`). Every `ModuleId` must have one.
  3. Add `mki-mode-<key>` to the clips.
  4. Add two lines to `series.tsx` and wire the card (tot-kit doc, section 9).
- **Change the pages:**
  - Edit `PAGES`: the line, `need` and `pick`. The last page must stay free (`need: 0`);
    `checkRounds` checks this.
  - A new `say` line needs a manifest entry.
- **Change the cap or the stamp look:** `MAX_STAMPS` and `lookOf` in `rounds.ts`.
- **Run `checkRounds()` by hand** after any change. Nothing calls it today.

## 10. Gotchas

- **`PICTURES` is module state, not React state.**
  - Do not write to it during render.
  - If someone ever renders two copies of the same lesson at once, they share one picture.
- **The picture is per tab, not saved.** Reloading in the middle of a run starts at page 0 again
  anyway, because the store keeps only `best`.
- **The "Done" label is not a clip.** It is hard-coded in the JSX (`MakeIt.tsx:179`), while every
  other piece of screen text in the repo comes from `clipText`.
- **The canvas has no keyboard path.** It has `role="button"` but only an `onPointerDown`
  handler, so keyboard users cannot stamp. The Done button and the tray work with a keyboard.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/make-it/constants/rounds.ts:95` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:19 MODULE_IDS`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (4 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/MakeIt.tsx:74`: `trayRef` is created and attached at line 162, but it is never
  read. Remove it.
- `series.tsx:3–4` imports from the same module twice. Merge the two imports.

### Duplication

- `makeMakeIt` and `MakeItIcon` (`MakeIt.tsx:188–211`) have the same shape as the other four
  toddler kits. So do the series boilerplate and `sayOf` (`constants/rounds.ts:19–75`). See the
  tot-kit doc, section 11.
- `checkRounds` (`constants/rounds.ts:95`) has no caller in the repo, so the data is never
  actually checked. Run it from a shared check script or a test.

### Oversized / mixed responsibilities

`MakePage` (`MakeIt.tsx:55–185`, 131 lines) mixes several jobs:

- the module-level picture store;
- pointer maths;
- the page-win rule;
- rendering.

Moving the picture store into a small `usePicture(id, fresh)` hook would leave the component
mostly JSX. Low priority.

### Security

None found.

### Other issues noticed

- `components/MakeIt.tsx:179`: the "Done" text is hard-coded. Use a clip (for example a
  `mki-done-button` line) and `clipText`, so the text and the voice stay one source.
- `components/MakeIt.tsx:141–145`: the canvas has `role="button"` but no key handler. Either add
  Enter/Space stamping at the centre, or drop the role.
- `constants/rounds.ts:75`: stamp names come from treat, alphabet and shape clips, while recorded
  `name-*` clips exist for six of the stamps. Not verified by ear.

# Sticker Studio (sticker-studio kit) — developer notes

> Folder: `src/playlab/shared/kits/sticker-studio/` · Root: `series.tsx` (`StickerStudioGardenGame` … `StickerStudioPartyGame`) → `components/StickerStudioShell.tsx` (`export function makeStickerStudio`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> This kit runs inside the NgShell kit: see `../../ng/game-dev/README.md` (`NgShell`, `NgStage`,
> `createModuleStore`, `usePlayPage`, star card). The teaching hand and two of the scenes are First
> Words': `../../word-lesson/game-dev/README.md`.

## 1. What the child does

Six picture-making lessons, each its own Library **series card**. A lesson is a scene and six
stickers. The picture grows over the lesson's pages and there is no wrong picture.

| Page | Rounds | What the child does                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ADD  | 0–3    | "Put the flower in your picture!" (`stk-put` + the sticker's word + `stk-in`). The tray holds three stickers; the child drags the named one anywhere onto the dashed picture area. It stays where it was dropped (star pop, its name is said) and the page is won. Another sticker dropped on the picture slides home with "Try again!" and counts as a miss; after a miss the right card glows. Dropping outside the picture just slides it home. |
| FREE | 4      | "Now make your own picture! Tap Done when you finish." All six stickers, usable again and again (up to 16 on the picture). A **Done** button (disabled until one sticker has been added on this page) wins the page.                                                                                                                                                                                                                               |

Tapping (not dragging) a tray sticker says its name. `ROUNDS = 5` (`ASKED = 4` + 1); no break card
(`breakEvery` not set). Stars come only from ADD-page misses: 3 / 2 (1–3) / 1.

### The six series cards

| Card id                 | Title                  | Export                                    | Stickers (first four are asked, in order) | Scene (`StkWorld`)              | Store key                        |
| ----------------------- | ---------------------- | ----------------------------------------- | ----------------------------------------- | ------------------------------- | -------------------------------- |
| `sticker-studio-garden` | Sticker Studio: Garden | `StickerStudioGardenGame` / `…GardenIcon` | flower butterfly sun tree · ant kite      | `RymWorld`                      | `sticker-studio-garden-progress` |
| `sticker-studio-space`  | Sticker Studio: Space  | `StickerStudioSpaceGame`                  | rocket moon star astronaut · robot globe  | `RrkWorld`                      | `sticker-studio-space-progress`  |
| `sticker-studio-farm`   | Sticker Studio: Farm   | `StickerStudioFarmGame`                   | cow hen duck goat · dog house             | `LessonWorld scene="barn"`      | `sticker-studio-farm-progress`   |
| `sticker-studio-park`   | Sticker Studio: Park   | `StickerStudioParkGame`                   | ball kite dog bike · tree flower          | `LessonWorld scene="park"`      | `sticker-studio-park-progress`   |
| `sticker-studio-street` | Sticker Studio: Street | `StickerStudioStreetGame`                 | car bus van house · bike train            | `RyhWorld`                      | `sticker-studio-street-progress` |
| `sticker-studio-party`  | Sticker Studio: Party  | `StickerStudioPartyGame`                  | cake drum guitar crown · hat gem          | `RynWorld` (the `default` case) | `sticker-studio-party-progress`  |

Each card: `makeStickerStudio("<id>")` + `<StickerStudioIcon id="<id>" />`. The worlds are in
`src/playlab/shared/worlds/`. No other kit imports this one.

## 2. How it is wired into the portal

| Where                                                                   | What                                                                                                 |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:810-863`                                        | Six cards, `category: "cognitive"`, shown. Titles also in `LESSONS[id].title`.                       |
| `src/constants/gameLessons.ts`                                          | not split                                                                                            |
| `src/constants/shelfTitles.ts`                                          | none                                                                                                 |
| `src/features/super-admin/library/ContentLibraryAdmin.tsx:622-633`      | `GAME_SERIES` "Sticker Studio" (category `creativity`)                                               |
| `src/features/super-admin/library/GamePlayer.tsx:357-386`               | `"sticker-studio-<id>"` → `@shared/kits/sticker-studio/series` `.StickerStudio<Id>Game`              |
| `src/playlab/shared/constants/howToPlay.ts:852-875`                     | All six: "Drag the sticker I ask for into the picture." / "Then make your own picture and tap Done." |
| `howToPlay.ts:1022-1027`                                                | All six in `GATED_GAMES`; not in `LESSON_HOME_GAMES`                                                 |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:84-91, 243-248` | `StickerStudio<Id>Icon` from `series.tsx`                                                            |
| `src/playlab/playlab.css:77`                                            | `@import "./shared/kits/sticker-studio/styles/sticker-studio.css";`                                  |
| `public/audio/sticker-studio/`                                          | 11 MP3s                                                                                              |
| pictures                                                                | `fluentSrc` (Fluent 3D, `public/games/fluent3d/`); nothing under `public/games/sticker-studio*`      |

## 3. File map

| File                                              | Purpose                                                                                                                                                                                               |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `series.tsx`                                      | The six cards.                                                                                                                                                                                        |
| `components/StickerStudioShell.tsx` (108)         | `StkMini` (home card: three stickers), `makeStickerStudio(id)`, `StickerStudioIcon` (Library card, inline SVG).                                                                                       |
| `components/StkRounds.tsx` (279)                  | `ENTER`, `StkWorld` (scene per lesson, also used by the shell), `Pic`, `trayFor`, `StickerPage` (both page types), `makeRound(id)`.                                                                   |
| `constants/rounds.ts` (151)                       | `ModuleId`, `Lesson`, `LESSONS`, `MODULES`, `ASKED`, `ROUNDS`, `MAX_STICKERS`, clip ids, `picOf`, `sayOf`, `Placed`, the module-level `PICTURES` map with `pictureOf` / `savePicture`, `checkRounds`. |
| `styles/sticker-studio.css` (185)                 | All `stk-` rules.                                                                                                                                                                                     |
| `NEW-CLIPS.json`                                  | Notes: 11 clips. All recorded.                                                                                                                                                                        |
| `cards/sticker-studio-<id>.how-to-play.json` (×6) | Notes: How to Play lines.                                                                                                                                                                             |

## 4. Architecture

### 4.1 Screen flow

NgShell's: `home` (single Play card over the lesson's scene) → How to Play (gated) → `play` rounds
0–4 (no break card) → `complete`. Buckets `"menu"` / `"play"`. Pages remount per round, so the
picture is carried between them outside React (4.2).

### 4.2 State

`createModuleStore("sticker-studio-<id>-progress", [id], ROUNDS)` (StickerStudioShell.tsx:43):
NgShell fields/actions; persists `{ best }`, `merge` = `numberMap(best, [id], 1, 3)`, no `version`.

**The picture** (`constants/rounds.ts:126-133`): a module-level `Map<ModuleId, Placed[]>`.
`StickerPage` reads it in a `useState` initializer, `pictureOf(id, round)` (`StkRounds.tsx:85`),
which **clears the lesson's picture when `round === 0`**; every add writes it back with
`savePicture`. It lives only in memory: a reload or a new run starts empty, and nothing is saved.

Local: `picture` + `pictureRef`, `added` (stickers added on this page; enables Done and disarms the
hand), refs for the canvas, Done button and tray cards. `usePlayPage` gives `ready`, `misses`, `act`,
`miss`, the celebration.

### 4.3 Data model

`LESSONS: Record<ModuleId, Lesson>` (`rounds.ts:42`): `title`, `tag`, `accent`, `edge`, `stickers: Six`.

- Page: `free = round >= ASKED`; `asked = stickers[round]` on ADD pages.
- `trayFor(stickers, round)` (`StkRounds.tsx:64`) — ADD tray: `[s[r], s[(r+2)%6], s[(r+4)%6]]`
  rotated `r % 3` places, so the asked sticker sits first, last, middle, first on rounds 0–3. FREE
  tray: all six in order.
- `Placed = { sticker, x, y }` with `x`, `y` as fractions of the picture area, clamped to
  0.06–0.94 and 0.1–0.9 (`StkRounds.tsx:132-133`); CSS places them with `--px` / `--py`.
- `MAX_STICKERS = 16` (`rounds.ts:101`): a drop on a full picture is ignored (`StkRounds.tsx:128`).
- `picOf` = `fluentSrc ?? ""`; `sayOf` = `wordClip ?? ""`.
- **Self-check:** `checkRounds()` (`rounds.ts:136`) — stickers distinct per lesson, every sticker
  pictured and recorded, `ROUNDS === ASKED + 1` and `ASKED <= 6`. It does not check the `stk-*`
  clips. **Not called anywhere; run it by hand today.**

### 4.4 Component tree

```
StickerStudioGardenGame = makeStickerStudio("garden")
└─ StickerStudioLesson                 div.apa-game.stk-game
   └─ NgShell {title, guided, single, roundCount=5, voice, store, modules=[id],
               rounds={id: makeRound(id)}, Mini=StkMini, world=<StkWorld id/>}
      └─ StkRound → StickerPage {id}
         └─ NgStage {playClass "stk-play stk-play--add | stk-play--free", world <StkWorld id/>,
              overlay = cheer + drag ghost + TeachingHand}
              └─ div.stk-board (--stk-accent/--stk-edge)
                 ├─ div.stk-canvas (drop target "canvas") › span.stk-placed…
                 └─ div.stk-tray › div.stk-slot (stk-card) … + button.stk-done (FREE)
```

### 4.5 Shared code used

NgShell kit (`NgShell`, `NgStage`, `createModuleStore`, `usePlayPage`, `RoundProps`);
`usePageHand` and `LessonWorld` (word-lesson kit); `RymWorld`, `RrkWorld`, `RyhWorld`, `RynWorld`
(`shared/worlds/`); `useDragDrop` + `slideBack`; `TeachingHand`; `cssVars`; `fluentSrc`; `wordClip`;
`voice` (`playClip`, `clipText`); `sfx` (`playStarPop`, `playPickUpSound`, `playClickSound`).

## 5. Round lifecycle

1. `StickerPage` mounts: `picture = pictureOf(id, round)` (cleared on round 0). `usePlayPage`
   (cheer seed `round + 6`, cast = the first three stickers); intro ADD `[stk-put, <word>, stk-in]`,
   FREE `[stk-free]`. Screen line: the same words from `clipText`.
2. Hand (`usePageHand`): armed when `ready`, not solved, not dragging, and (ADD, or FREE before the
   first add); drags from the asked tray card (FREE: the first card) to the picture.
3. **Drop** (`onDrop`, `StkRounds.tsx:108-145`): not moved → say the name. Not over the picture →
   `slideBack`. ADD and the wrong sticker → `slideBack`, `miss()`, `instr-try-again`. Picture full →
   nothing. Otherwise add `{sticker, x, y}`, save, star pop, say the name; on ADD also burst + `finish`.
4. **Done** (FREE): `act()`, click sound, burst on the button, `finish(canvas)`.
5. `finish` → cheer, `onDone` after 2800 ms and the cheer clip → `advance`; `complete` at 5 →
   stars → `record`.

## 6. Lessons (split games only)

Not applicable — not split.

## 7. Audio

| Clip                                       | Where                          | Text                                                                 |
| ------------------------------------------ | ------------------------------ | -------------------------------------------------------------------- |
| `stk-welcome`, `stk-done`                  | `public/audio/sticker-studio/` | "Sticker Studio!", "What a lovely picture!"                          |
| `stk-mode-<id>` ×6                         | same                           | "Let's make a garden picture!" …                                     |
| `stk-put`, `stk-in`                        | same                           | "Put the", "in your picture!" (the sticker's word clip goes between) |
| `stk-free`                                 | same                           | "Now make your own picture! Tap Done when you finish."               |
| sticker names                              | `wordClip`                     | all 30 distinct stickers recorded                                    |
| `instr-try-again`, `instr-watch-carefully` | shared                         |                                                                      |

All recorded. SFX: `playStarPop`, `playPickUpSound`, `playClickSound` (Done), `playIncorrectSound`
(via `miss`), `playCorrectSound` (cheer).

## 8. Styling and layout

- `styles/sticker-studio.css`, prefix `stk-` (unique). Wrapper `apa-game` hides the teacher.
- `--stk-size: min(19cqh, 12cqw)` (a placed sticker), `--stk-card: min(19cqh, 11cqw)` (tray card;
  smaller on the free page, `.stk-play--free`), `--stk-glow`. Lesson colour as `--stk-accent` /
  `--stk-edge` on `.stk-board`.
- `.stk-canvas` (css:31) is a transparent dashed frame over the scene (`is-lit` while a drag is over
  it); `.stk-placed` (css:45) is absolutely positioned at `--px` / `--py` × 100 % with a `stk-pop` entrance.
- Tray (css:68): `.stk-card.is-hint`, `.stk-done` (`.is-waiting` while disabled).
- Only `@container ng (orientation: portrait)` (css:167); **no `max-height: 520px` block** (see 11).

## 9. How to extend

**Change a lesson's stickers.** Edit `LESSONS` in `constants/rounds.ts`. Each sticker needs a
Fluent picture and a `wordClip`; the first four are the asked ones, in order. Keep stickers
distinct within a lesson (tray cards are keyed by sticker). Run `checkRounds()` by hand.

**Add a lesson / card.** Add the id to `ModuleId` + `MODULE_IDS`, a `LESSONS` entry, a case in
`StkWorld` (otherwise it gets `RynWorld`); record `stk-mode-<id>` (manifest +
`public/audio/sticker-studio/` + `NEW-CLIPS.json`); two lines in `series.tsx`; wire `games.ts`,
`GamePlayer.tsx`, `GameSceneIcons.tsx`, `howToPlay.ts` (lines + `GATED_GAMES`),
`cards/<id>.how-to-play.json`, `ContentLibraryAdmin.tsx` `GAME_SERIES` "Sticker Studio".

**Ask for more stickers / change the run.** `ASKED` (≤ 6) and `ROUNDS`; `trayFor` assumes six
stickers (`% 6`). Add `breakEvery` in the shell if the run gets long.

**Change the picture limit.** `MAX_STICKERS`; consider giving feedback when it is reached (section 11).

## 10. Gotchas

- **The picture is module state, not store state.** It survives page remounts but not a reload, and
  is wiped whenever round 0 mounts (Play again, replay).
- **Placed stickers are keyed `${sticker}-${i}`** because a sticker can repeat on the free page.
- **Only ADD pages can be missed**; the free page has no wrong move.
- **There is no `Frame` here**: `StickerPage` renders `NgStage` itself (`StkRounds.tsx:185`).
- The Library page imports `series.tsx`, which creates all six stores (section 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/sticker-studio/constants/rounds.ts:136` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:20 MODULE_IDS`, `rounds.ts:31 Six`, `rounds.ts:33 Lesson`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (7 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`constants/rounds.ts:136`) has no caller in the repo, so the data is never actually
  checked; run it from a shared check script or a test.

### Duplication

- `StickerPage` renders `NgStage` inline (`StkRounds.tsx:185-208`) with the same props and overlay
  (cheer + ghost + `TeachingHand`) as the `Frame` copies in word-lesson, word-builder, rainbow-words and
  our-world; `ENTER` (`StkRounds.tsx:36`) is the same spring again. Fix: one `PageFrame` + `ENTER` in the
  NgShell kit.
- `makeStickerStudio` (`StickerStudioShell.tsx:41-64`) is the same single-lesson factory as
  `makeWordBuilder`, `makeRainbowWords`, `makeOurWorld`, `makeTryIt`. Fix: one factory in the NgShell kit.
- `StkMini` (`StickerStudioShell.tsx:18`) follows the same pattern as `OwdMini` / `TriMini`;
  `StickerStudioIcon` (`StickerStudioShell.tsx:69`) re-implements `Diorama`
  (`shared/components/icons/IconParts.tsx:13`).

### Oversized / mixed responsibilities

- `StickerPage` (`StkRounds.tsx:76-272`, ~197 lines) holds both page types, the drop rules, the
  placement maths, the picture store calls, the hand and all the JSX. Fix: split `AddPage` / `FreePage`
  over a shared `useStickerCanvas()` hook, and move the drop decision and clamping into `constants/rounds.ts`.
- The picture is a module-level `Map` (`constants/rounds.ts:126`) that `pictureOf` clears as a side
  effect inside a `useState` initializer (`StkRounds.tsx:85`), i.e. during render. It works because
  clearing is idempotent, but it is hidden state outside the store. Fix: keep the picture in the
  lesson store (not persisted) or clear it from the shell's `start` / `restart`.
- `series.tsx` → `GameSceneIcons.tsx`: the icons live in `StickerStudioShell.tsx` next to
  `makeStickerStudio`, so every Library page creates the six stores and bundles `StkRounds` and four
  world components. Fix: icons in their own module.

### Security

None found. No HTML injection, URL input or fetches; persisted data is validated `best` stars only.

### Other issues noticed

- **A full picture ignores drops silently.** At `MAX_STICKERS` the drop handler returns without
  `slideBack`, sound or message (`StkRounds.tsx:128`), while the constant's comment says "the tray stops
  giving them out" (`constants/rounds.ts:100`); the tray looks unchanged. Fix: dim the tray / play
  a short "That's a full picture!" cue, or fix the comment.
- **Done is hardcoded text** (`StkRounds.tsx:265`: "Done" plus a check mark), not a `clipText` line or a
  shared button label; there is no Done clip (the `stk-free` line explains it). Low.
- **No `@container ng (max-height: 520px)` block** in `styles/sticker-studio.css` (word-lesson,
  word-builder, our-world and try-it have one). The free page stacks the canvas over a seven-item tray
  (six cards + Done); worth checking on a 568 × 320 phone. Not verified on a device.
- `StkMini` (`StickerStudioShell.tsx:24`) and `StickerStudioIcon` pass `fluentSrc(...) ?? ""`; every
  sticker has a picture today, but a missing one would render an empty `src`.

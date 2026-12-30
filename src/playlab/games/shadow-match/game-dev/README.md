# Shadow Match Mystery — developer notes

> Folder: `src/playlab/games/shadow-match/` · Root: `ShadowMatchGame.tsx` (`export function ShadowMatchGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

Shape matching, then big and small, in Blend & Seek's calm classroom (`ClassroomScene calm`). A
shadow is the same picture blacked out and see-through on a pale spotlight patch. The kit's teacher
stands bottom-left with the prompt in his bubble.

Two modules on the title screen, each **4 rounds** (`ROUND_COUNT`):

- **Find the Shadow** (`find`) — one picture stands big on top; three shadows wait below. Drag the
  picture onto its own shadow, **or tap the shadow**. Right: the picture "drops in" (its colour
  fades into the shadow), a star pop, its name is said if recorded ("train"), and the round is won.
  Wrong: that shadow is crossed out (can't be chosen again), the picture shakes "no", the voice says
  "Not that one. Look at the shape!". Rounds (`FIND_ROUNDS`): train among house / train / cat;
  apple among apple / whale / shoe; lion among snake / house / lion; shoe among frog / shoe / hat —
  in the last round the right shadow is drawn at 70 % size (`size: 0.7`), so the child matches by
  shape, not size.
- **Big or Small** (`size`) — the thing itself on top; below it two of its shadows, one big, one
  small. The voice says only "big" or "small"; the teacher's bubble reads "Tap the BIG shadow." /
  "Tap the SMALL shadow.". Tap that one: it lights up, the word is said again and the round is
  won. The other one: crossed out, the picture shakes, "Look again!". Rounds (`SIZE_ROUNDS`): train
  big (big on the right, small at 50 %), snake small (big left, 50 %), bus big (big left, 55 %),
  whale small (big right, 55 %) — so the right answer is right, right, left, left.

After 4 rounds the kit's star card shows 1–3 stars from the misses (`starsFor`).

## 2. How it is wired into the portal

| Where                                                                      | What                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                                   | `id: "shadow-match"` (line 431), title "Shadow Match Mystery", `category: "numbers"`, glyph 🔦, description "Match things to their shadows, longer and shorter" (stale: the module is Big or Small). Hidden on the shelf because it is split (games.ts:1209). |
| `src/constants/gameLessons.ts`                                             | `split("shadow-match", …)` (line 191): `shadow-match-find` "Find the Shadow" (key `find`), `shadow-match-size` "Shadow Sizes" (key `size`).                                                                                                                   |
| `src/constants/shelfTitles.ts`                                             | Shelf "Number Puzzles" (line 135) via `range("shadow-match", ["find", "size"])` (line 140).                                                                                                                                                                   |
| `src/features/super-admin/library/GamePlayer.tsx`                          | `"shadow-match"` (lines 509–510) → `import("@games/shadow-match/ShadowMatchGame").then((m) => ({ default: m.ShadowMatchGame }))`.                                                                                                                             |
| `src/playlab/shared/constants/howToPlay.ts`                                | `"shadow-match"` (line 648): `default` plus `find` and `size` module lines. In `GATED_GAMES` (line 963) and `LESSON_HOME_GAMES` (line 1055).                                                                                                                  |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx`                   | `"shadow-match": ShadowMatchIcon` (import line 136, map line 309).                                                                                                                                                                                            |
| `src/playlab/playlab.css`                                                  | `@import "./games/shadow-match/styles/shadow-match.css";` (line 108).                                                                                                                                                                                         |
| `public/audio/shadow-match/`                                               | 8 MP3s: welcome, done, mode-find, mode-size, find, find-wrong, long-wrong, and an unused mode-long.                                                                                                                                                           |
| `public/audio/names/`, `public/audio/words/`, `public/audio/instructions/` | `name-*` for the 11 `NAMED` pictures; `big.mp3` / `small.mp3` (`word-big`, `word-small`); `watch-carefully.mp3` (`useHandAt`).                                                                                                                                |
| `public/games/blend-read/icons/`                                           | `train.svg` for the Library icon; pictures in play come from `Picture` (same folder or Fluent 3D).                                                                                                                                                            |
| `public/games/shadow-match/`                                               | none.                                                                                                                                                                                                                                                         |

## 3. File map

| File                                                  | Purpose                                                                                                                                                                            |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ShadowMatchGame.tsx`                                 | Root. `NgShell` with the store, `MODULES`, `VOICE`, `ROUNDS` (`find: FindShadowRound`, `size: BigSmallRound`), `ModuleMini`, `<ClassroomWorld />`. No wrapper (the teacher stays). |
| `store/shadowMatchStore.ts`                           | `useShadowMatchStore = createModuleStore("shadow-match-progress", MODULE_IDS)`.                                                                                                    |
| `constants/rounds.ts` (135 lines)                     | `MODULES`, `VOICE`, `NAMED`, `FIND_ROUNDS`, `findAnswer`, `SIZE_ROUNDS`, `sizeAnswer`, `checkRounds()`.                                                                            |
| `components/FindShadowRound.tsx` (223 lines, largest) | One Find the Shadow round: the shared `useDragDrop` directly (one draggable picture, three targets), tap-to-choose, `ShadowSlot`.                                                  |
| `components/BigSmallRound.tsx` (184 lines)            | One Big or Small round: two `SizeCard` buttons.                                                                                                                                    |
| `components/Shadow.tsx`                               | `Shadow` (memo): a `Picture` blacked out by CSS, scaled by `size` (and an unused `stretch`).                                                                                       |
| `components/ShmMinis.tsx`                             | `ModuleMini`: a train over its shadow (`find`); a small and a big snake shadow (`size`).                                                                                           |
| `components/ShmWorld.tsx`                             | `ClassroomWorld`: `ClassroomScene calm` from `@shared/worlds/ClassroomScene`, memoised.                                                                                            |
| `components/ShadowMatchIcon.tsx`                      | The Library card picture (inline SVG with an SVG filter that blacks out the train).                                                                                                |
| `styles/shadow-match.css` (232 lines)                 | All `shm-` rules.                                                                                                                                                                  |
| `NEW-CLIPS.json`                                      | Recording notes — **stale**: lists `shm-mode-long` and `shm-long-wrong` from the old Long or Short module and not `shm-mode-size`. Nothing reads it.                               |

## 4. Architecture

### 4.1 Screen flow

NgShell's flow (kit doc): `home → play (4 rounds, remounted per round) → complete`.

```
home (Find the Shadow | Big or Small) → How to Play card → FindShadowRound|BigSmallRound ×4 → complete
complete: Play again · Pick another · Back to Games
```

History buckets from NgShell's `useGameSession` (`home` → `"menu"`, `play`/`complete` →
`"play"`). No `beforeStart`, `guided`, `single`, `guide` or breaks.

### 4.2 State

Kit store: `persist` key `shadow-match-progress`, ids `["find", "size"]`, 4 rounds; only `best` is
saved and validated (`merge` → `numberMap(…, ids, 1, 3)`).

Local state:

- `FindShadowRound`: `wrong` (crossed-out shadow indexes) mirrored in `wrongRef` (read inside the
  drag callbacks without waiting for a render), `matched` (the right shadow was chosen — hides the
  picture, fills the shadow), `targets` ref (shadow index → element), the drag's `dragging`/`over`.
- `BigSmallRound`: `wrong` (the one crossed-out side, `number | null` — with two cards there can
  only be one), `right` (answered), `spots` ref (the two buttons).

### 4.3 Data model

`constants/rounds.ts`:

- `FIND_ROUNDS: FindRound[]` — 4 × `{ target: PictureId, shadows: PictureId[3], size }`. The
  answer is derived: `findAnswer(r) = r.shadows.indexOf(r.target)` (indexes 1, 0, 2, 1). `size`
  scales only the target's own shadow (1 = same size as the others).
- `SIZE_ROUNDS: SizeRound[]` — 4 × `{ picture, ask: "big" | "small", bigSide: 0 | 1, smallScale }`.
  The answer is derived: `sizeAnswer(r)` = `bigSide` for "big", the other side for "small".
- `NAMED` — the 11 pictures with a recorded `name-<id>` clip (train, apple, lion, shoe, house,
  snake, bus, whale, cat, frog, hat). A Find target outside it is simply not named.
- `MODULES` (`shm-mode-find`, `shm-mode-size`) and `VOICE` (`shm-welcome`, `shm-done`).

Self-check: `checkRounds()` (rounds.ts:106) proves 4 rounds per module, three distinct shadows with
the target once, the target's shadow size within 0.6–1.2, no target twice, the Find answer in all
three positions; Big or Small: small scale 0.4–0.6, the ask alternating big/small, no picture twice,
the answer on both sides, no repeated round. Nothing in the repo calls it — today it must be run by
hand after any data change.

### 4.4 Component tree

```
ShadowMatchGame
└─ NgShell title="Shadow Match Mystery" voice store modules rounds Mini=ModuleMini world=<ClassroomWorld/>
   ├─ NgHome (ModuleMini)
   ├─ FindShadowRound
   │   └─ NgStage playClass="shm-play--find" world=<ClassroomWorld/>
   │         overlay={celebration + drag ghost (Picture in .ng-carried.shm-carried) + TeachingHand}
   │       └─ div.shm-find-board (boardRef)
   │           ├─ div.shm-obj (objRef, onPointerDown → drag) → Picture
   │           └─ div.shm-shadows → ShadowSlot ×3 {index,picture,size,filled,wrong,lit,live,onTap,register} (memo)
   │                                  └─ Shadow + motion.span.shm-fill (when filled) + cross
   ├─ BigSmallRound
   │   └─ NgStage playClass="shm-play--size" overlay={celebration + TeachingHand}
   │       └─ div.shm-long-board
   │           ├─ div.shm-ref (refRef) → Picture
   │           └─ div.shm-pair → SizeCard ×2 {index,picture,scale,big,wrong,lit,live,onTap,register} (memo)
   └─ NgComplete
```

### 4.5 Shared code used

- **NgShell kit**: `NgShell` (props: `title`, `voice`, `store`, `modules`, `rounds`, `Mini`,
  `world`), `NgStage`, `useRoundCelebration`, `RoundProps`, `createModuleStore`, and
  `ROUND_COUNT`, `distinct`, `roundChecker`, `GameVoice`, `ModuleInfo` from `constants/kit.ts`.
  Kit CSS: `.ng-carried`, `.ng-cross`, `.ng-cast`, `.ng-mini`. Not `useMatchDrag` (one draggable
  thing, no tray), not `sayNumber`.
- `@shared/hooks/useDragDrop` (Find: `slopPx: 20`, `isEligible` skips crossed-out shadows),
  `@shared/hooks/useHandAt` (both modules' idle hand — says "Watch carefully!"),
  `@shared/hooks/useIdleHand`, `@shared/hooks/useSayOnEnter`,
  `@shared/components/game/TeachingHand`.
- `@shared/worlds/ClassroomScene`, `@shared/art/PictureArt` (`Picture`, `PictureId`),
  `@shared/art/CrossMark`, `@shared/utils/shake`, `@shared/styles/cssVars`.
- `@shared/audio/voice` (`clipText`, `playClip`, `sayAfter`), `@shared/audio/sfx`
  (`playPickUpSound`, `playStarPop`, `playIncorrectSound`).

## 5. Round lifecycle

**Find the Shadow** (`FindShadowRound`)

1. Mount: `useRoundCelebration({ cheerSeed: round, cast: [the target picture] })`;
   `useSayOnEnter(["shm-find"])` ("Whose shadow is it? Drag it to its shadow!").
2. Hint: `useIdleHand(!solved && !matched && dragging === null, wrong.length)` +
   `useHandAt(idle, stageRef, picture, right shadow)` — a hand drags from the picture to its shadow,
   with "Watch carefully!". First hint at once, later ones after 10 s idle.
3. Input:
   - pointer down on the picture → `start(e, 0)` (pick-up sound) → the ghost follows the finger
     (no render per move); dropped on a shadow with `info.moved` → `judge(index)`; a tap or a drop
     on open ground does nothing and the picture simply reappears.
   - tap a shadow (`ShadowSlot` click) → `judge(index)`.
4. `judge(i)`: ignored once solved or for a crossed-out shadow.
   - Right: `matched = true` (picture hidden, `shm-fill` scales the coloured picture into the
     shadow, 0.4 s), `burst(shadow)`, `playStarPop()`, `sayAfter("name-<target>")` if `NAMED`,
     `finish(board)`.
   - Wrong: `playIncorrectSound()`, `playClip("shm-find-wrong")`, add to `wrong` (cross, disabled,
     no longer a drop target), `shake(picture)`, `onMiss()`.
5. The kit's `finish` runs the cheer; `onDone` after ≥ 2.8 s and the cheer clip.

**Big or Small** (`BigSmallRound`)

1. Mount: `cheerSeed: ROUND_COUNT + round`; `useSayOnEnter(["word-big" | "word-small"])`.
2. Hint: `useIdleHand(!solved && !right, wrong)` + `useHandAt(idle, stageRef, at, at)` — a tap on
   the right card.
3. `tap(i)`: right → `right = true` (card lit), `burst`, `playStarPop()`, `sayAfter(ask)` (the word
   once more), `finish(board)`. Wrong → `playIncorrectSound()`, `playClip("shm-long-wrong")`,
   `wrong = i` (crossed, disabled), `shake(reference picture)`, `onMiss()`.
4. Prompt text (teacher's bubble and the screen-reader line): `Yes! The big one.` (or small) once
   right, `Look again!` after a miss, otherwise the ask text.

The run ends on NgShell's star card (`best[module]` saved).

## 6. Lessons (split games only)

Handled by NgShell: `shadow-match-find` / `shadow-match-size` open on a title screen with that
module's name and one Play button (then the How to Play card); the star card has no "Pick another".
Back returns to that title screen; Back to Games leaves. The game never calls `useGameLesson()`.

## 7. Audio

| Clip                             | Source                       | When                                                    |
| -------------------------------- | ---------------------------- | ------------------------------------------------------- |
| `shm-welcome`, `shm-done`        | `public/audio/shadow-match/` | title screen; star card                                 |
| `shm-mode-find`, `shm-mode-size` | same                         | module card tapped                                      |
| `shm-find`                       | same                         | Find round opens                                        |
| `shm-find-wrong`                 | same                         | wrong shadow in Find                                    |
| `shm-long-wrong` ("Look again!") | same                         | wrong card in Big or Small (named after the old module) |
| `word-big`, `word-small`         | `public/audio/words/`        | Big or Small ask, and again on the right tap            |
| `name-<picture>`                 | `public/audio/names/`        | Find, after a right match, for `NAMED` pictures         |

All are in `src/playlab/shared/audio/manifest.json`. Plus `instr-watch-carefully` (from
`useHandAt`), the kit's title-screen lines and cheers. `shm-mode-long` (manifest) and
`public/audio/shadow-match/mode-long.mp3` are left over and unused. Unrecorded clips: none; but
`NEW-CLIPS.json` is out of date (see 3).

SFX: pick-up (start of a drag), star pop (right), incorrect (wrong), plus the kit's celebration.

## 8. Styling and layout

- `styles/shadow-match.css`, prefix `shm-` (grepped clear). The Library icon uses its own SVG
  filter id `shm-ic-black`.
- The board (`.tot-wood .shm-find-board`, `.tot-wood .shm-long-board`): one solid white box, as
  big as what is on it, holding the picture and its shadows together, so the painted room never
  mixes with the thing to match or the shadows to pick from.
- A shadow (`.shm-sil`): the picture with `filter: brightness(0)` at opacity 0.72, scaled by
  `transform: scale(var(--shm-sx), var(--shm-sy))` (set from `size`). The filter is on a static
  element only — nothing animated carries it (GAME_DEV lag rule).
- Sizes in the kit's container units: Find — `--shm-o: min(34cqh, 20cqw)` (the picture),
  `--shm-s: min(28cqh, 17cqw)` (a shadow); Big or Small — `--shm-u: min(22cqw, 30cqh)` (a card's
  height; width is `--shm-u × --shm-k`, and `--shm-k` is always 1). Portrait
  (`@media (orientation: portrait)`, line 224): `--shm-o: min(26cqh, 34cqw)`,
  `--shm-s: min(22cqh, 24cqw)`, `--shm-u: min(24cqw, 22cqh)`. Cards keep `min-height: 56px`.
- z-index: `.shm-fill` above the shadow (2, line 97). The teacher is visible (no wrapper), so the
  board sits right of his corner.
- No CSS keyframes; the fill is a Framer scale/opacity tween, shakes are Web Animations.

## 9. How to extend

- **Change a Find round** — edit `FIND_ROUNDS`: three distinct shadows, the target once, its `size`
  0.6–1.2, the answer position varied across rounds. For the name to be said, the target must be in
  `NAMED` and have a `name-<id>` clip in `public/audio/names/`.
- **Change a Big or Small round** — edit `SIZE_ROUNDS`: `smallScale` 0.4–0.6, alternate the ask,
  vary `bigSide`. The answer is derived; never store it.
- **A new picture** — it must be a `PictureId` in `src/playlab/shared/art/PictureArt.tsx`; check it
  still reads as a silhouette when blacked out.
- **A third module** — add the id to `ModuleId`/`MODULE_IDS`/`MODULES`, a round component in
  `ROUNDS`, a branch in `ModuleMini`, a `howToPlay.ts` module entry, a `shm-mode-<id>` clip, and the
  lesson split lines if it should be its own lesson.
- **New voice line** — manifest + `public/audio/shadow-match/` + `NEW-CLIPS.json` (fix that file's
  stale entries while you are there); screen text from `clipText`.
- Keep in sync: data ↔ `NAMED` ↔ name clips ↔ `howToPlay.ts` ↔ lesson keys. Run `checkRounds()` by
  hand after any data change — nothing calls it.

## 10. Gotchas

- **Find uses the raw `useDragDrop`, not the kit's drag**: there are no flights. On a right drop
  the picture vanishes and the fill grows in the shadow; on a wrong drop or an open-ground drop the
  picture just reappears in place (no glide home).
- **`wrongRef` mirrors `wrong`** because `isEligible` and `judge` run inside drag callbacks; update
  both or a crossed-out shadow becomes droppable again.
- **The size of the target's shadow (`size`) applies only to the right shadow**, so a round with
  `size ≠ 1` makes the answer the odd-sized one. `checkRounds` keeps it within 0.6–1.2.
- **Old Long-or-Short names remain**: `.shm-long-board`, `.shm-lspot`, `.shm-lsil`, the CSS section
  "Long or Short", the clip `shm-long-wrong`, `--shm-k`. They now mean Big or Small; renaming the
  clip id means re-recording or aliasing it in the manifest.
- **Screen text in Big or Small is typed** (`ASK.text`, `` `Yes! The ${r.ask} one.` ``), not from
  `clipText` — the voice only says one word.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/shadow-match/constants/rounds.ts:106` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:62 FindRound`, `rounds.ts:82 Ask`, `rounds.ts:84 SizeRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/Shadow.tsx:14` — the `stretch` prop (default 1) is never passed by any caller; it was
  for the old Long or Short module. Remove it and use `size` for both axes.
- `components/BigSmallRound.tsx:164` — `style={cssVars({ "--shm-k": "1" })}` always sets 1, and
  `styles/shadow-match.css:175-179` `.shm-ruler-slot` is used by no component. Both are left from
  Long or Short; drop `--shm-k` from the width calcs and delete the rule.
- `NEW-CLIPS.json` lists `shm-mode-long` and `shm-long-wrong` and omits `shm-mode-size`; the
  manifest's `shm-mode-long` and `public/audio/shadow-match/mode-long.mp3` are unused.
- `checkRounds` (`constants/rounds.ts:106`) has no caller in the repo, so the data is never actually
  checked; run it from a shared check script or a test.

### Duplication

None of note. Both rounds use the shared `useHandAt` for the hint (good); the `cast` memo and the
"cross out + shake" pattern are repeated between the two round files but are a few lines each.

### Oversized / mixed responsibilities

None: the largest file is 223 lines; data, art and rounds are separate.

### Security

None found. Client-only; only the kit's validated `persist`.

### Other issues noticed

- `src/constants/games.ts:434` — the card description says "longer and shorter", but the second
  module is Big or Small. Update the text.
- `components/BigSmallRound.tsx:26-27, 100` — screen text ("Tap the BIG shadow.", `` `Yes! The
${r.ask} one.` ``) is typed in code, not from `clipText` (GAME_DEV rule). It shows in the
  teacher's bubble and can drift from the voice, which only says "big" / "small".
- `components/BigSmallRound.tsx:22` / `styles/shadow-match.css:115-179` — naming left from Long or
  Short (`shm-long-wrong`, `shm-long-board`, `shm-lspot`, "Long or Short" header). Rename when next
  touched (alias the clip in the manifest rather than re-recording).

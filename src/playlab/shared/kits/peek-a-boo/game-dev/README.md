# Peek-a-Boo (series kit) — developer notes

> Folder: `src/playlab/shared/kits/peek-a-boo/` · Root: `series.tsx` (`PeekABooGardenGame`, `PeekABooHomeGame`, `PeekABooFarmGame` = `makePeekABoo(key)`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the toddler base kit: see `../tot-kit/game-dev/README.md` for the shell, the store and
the celebration. Peek-a-Boo does NOT use the kit's `useTapOne`. It has its own tap logic,
described below.

## 1. What the child does

Three hiding places stand in a row in a scene (for example a tree, a mountain and a cloud).

1. **Watch.** At the start of each page all three covers are lifted, so the child sees which
   animal is behind each one. The voice says "Watch where they hide!".
2. **Ask.** After 2.6 s the covers come down. A badge shows the picture of the animal being
   asked for, and the voice says its name and "Where is it hiding?".
3. **Tap.** Tapping a cover lifts it and names who is there.
   - **Right cover:** it stays up, and the page is won.
   - **Wrong cover:** it closes again after 1.3 s, and the search goes on.
   - **Hint:** after two wrong peeks, the right cover wobbles.

Each run has 5 pages (`ROUNDS = SEATS.length`, `constants/rounds.ts:76`). Each page asks for a
different animal (the first four are all different), and the asked seat moves through
`SEATS = [1, 2, 0, 2, 0]`. The run ends on the star card.

Lessons (`LESSONS`, `rounds.ts:35`):

| Card id             | Title              | Scene    | Covers                | Animals (3 hide per page, out of 4) |
| ------------------- | ------------------ | -------- | --------------------- | ----------------------------------- |
| `peek-a-boo-garden` | Peek-a-Boo: Garden | `park`   | tree, mountain, cloud | rabbit, frog, bug, butterfly        |
| `peek-a-boo-home`   | Peek-a-Boo: Home   | `living` | box, pot, hat         | cat, pup, mouse, doll               |
| `peek-a-boo-farm`   | Peek-a-Boo: Farm   | `barn`   | house, log, drum      | cow, hen, goat, duck                |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                            |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `peek-a-boo-garden` (964), `-home` (973), `-farm` (982); `category: "cognitive"`, shown                                                         |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                       |
| `src/constants/shelfTitles.ts`                           | none; section `GAME_SERIES` "Peek-a-Boo" (category `thinking`) in `src/features/super-admin/library/ContentLibraryAdmin.tsx:655`                |
| `src/features/super-admin/library/GamePlayer.tsx`        | lines 297, 302, 307 → `PeekABoo{Garden,Home,Farm}Game` from `@shared/kits/peek-a-boo/series`                                                    |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 846–848: "Watch where the animals hide." / "Then tap where the animal is hiding."; in `GATED_GAMES` (996–998), not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | import ends line 108; map 260–262 → `PeekABoo*Icon` (first cover big, first animal small)                                                       |
| `src/playlab/playlab.css`                                | none of its own; `tot-kit/styles/tot.css` (line 79), section "PEEK-A-BOO"                                                                       |
| `public/games/fluent3d/`                                 | all pictures                                                                                                                                    |
| `public/audio/`                                          | planned `public/audio/peek-a-boo/`; the folder does not exist yet                                                                               |

## 3. File map

- `series.tsx` (18 lines): the three card exports.
- `constants/rounds.ts` (123 lines): `ModuleId`, `MODULE_IDS`, `VOICE`, `Lesson`, `LESSONS`,
  `MODULES`, `SEATS`, `ROUNDS`, `WATCH`, `ASK`, `sayOf`, `pageOf` and `checkRounds`. The header
  comment (lines 1–12) states the design.
- `components/PeekABoo.tsx` (179 lines): `SHOW_MS`, `PEEK_MS`, `PeekPage`, `makePeekABoo(id)`
  and `PeekABooIcon`.
- `NEW-CLIPS.json`: the 7 lines still to record.
- `cards/peek-a-boo-{garden,home,farm}.how-to-play.json`: How to Play notes.

## 4. Architecture

### 4.1 Screen flow

The tot-kit / `NgShell` flow is `home → play (5 × PeekPage) → complete`. Inside a page there is
a small state machine:

```
showing (all covers up, SHOW_MS 2600) → asking (covers down, badge visible)
   asking --tap right--> open = answer, found → celebration
   asking --tap wrong--> open = k, busy (PEEK_MS 1300) → open = null, peeks + 1 → asking
```

### 4.2 State

- **Store.** `createModuleStore("peek-a-boo-<id>-progress", [id], 5)`. See the tot-kit doc.
- **`PeekPage` local state** (`PeekABoo.tsx:46–52`):
  - `showing`: all covers up at the start.
  - `open`: the cover that is lifted, or `null`.
  - `found`.
  - `peeks`: the number of wrong peeks.
  - `busy` (ref): blocks taps while a wrong cover is open.
  - `refs`: the cover buttons.
  - `timers` (ref): every timeout, all cleared on unmount.

### 4.3 Data model

- **`Lesson` type:** `{ title, tag, accent, edge, scene: "park" | "living" | "barn", covers: [3], animals: [4] }`.
- **`pageOf(l, round)`** (`rounds.ts:86–93`):
  - `a = r % 4`, and `answer = SEATS[r]`.
  - The asked animal `animals[a]` is spliced in at `answer`, between `animals[(a+1) % 4]` and
    `animals[(a+2) % 4]`.
  - It returns `{ hidden: [3], answer }`.
- **`checkRounds(has)`** (`rounds.ts:96`) checks:
  - lines, pictures and recordings;
  - that no picture appears twice;
  - that there are 3 distinct hiders per page;
  - that the answer moves;
  - that the first four pages ask four different animals.

  **It has no caller in the repo**, so this check must be run by hand today.

### 4.4 Component tree

```
PeekABoo<Key>Game = makePeekABoo(key) → makeLessonGame(...) → NgShell
  Round → PeekPage
    Frame page="peek" (cls "tot-play pkb-play", world <LessonWorld scene>)
      motion.button.pkb-want (.is-waiting while showing) > TotPic(want)      — tap says its name
      .tot-row.pkb-row > motion.button.pkb-spot × 3 (.is-up, .is-hint)
          span.pkb-who > TotPic(hidden[k])
          span.pkb-cover > TotPic(cover)
```

### 4.5 Shared code used

- **tot-kit:** `makeLessonGame`, `TotPic`, `TotIcon`. It does not use `useTapOne`.
- **ng:** `usePlayPage`, which gives `act`, `burst`, `finish`, `isSolved`, `stageRef`,
  `ready` and `solved`.
- **word-lesson:** `usePageHand` and `LessonWorld`.
- **our-world:** `Frame`, `castOf` and `ENTER`.
- **Audio:**
  - `shared/audio/sfx`: `playPickUpSound`, `playStarPop`.
  - `shared/audio/voice`: `playClip`, `playSequence`, `clipText`.
  - `shared/audio/wordClips`: `wordClip`, through `sayOf`.

## 5. Round lifecycle

1. **Open (`showing`).**
   - The page opens with `showing = true`, so every cover is `is-up` and the badge is hidden
     (`is-waiting`).
   - The intro `[WATCH]` plays after 400 ms.
   - `castOf([want])` is the cheer rain.
2. **Ask.** A fixed timer `SHOW_MS` (2600 ms) sets `showing = false` and calls
   `playSequence([sayOf(want), ASK], 150)` (`PeekABoo.tsx:54–63`).
3. **Hand.** `usePageHand` is armed with `!showing && !solved && open === null` and points at the
   right cover. Its `resetKey` is `peek-${peeks}` and `misses` is `peeks`.
4. **Tap** (`tap(k)`, `PeekABoo.tsx:65–90`).
   - The tap is ignored while showing, while busy, or once solved.
   - Otherwise it calls `act()`, sets `open = k`, plays `playPickUpSound()`, and names the animal
     behind the cover with `playClip(sayOf(hidden[k]))`.
5. **Right tap.** `found = true`, then `playStarPop()`, `burst` and `finish` on the cover. The
   celebration and advance are the same as in the kit.
6. **Wrong tap.**
   - `busy = true`, and the round's `onMiss()` is called directly (line 80). There is no
     incorrect sound, but the miss still counts toward stars (see section 11).
   - After `PEEK_MS` (1300 ms): `busy = false`, `open = null`, and `peeks + 1`.
   - From `peeks >= 2`, the right cover gets `is-hint` (it wobbles).
7. **End.** After page 5 the star card shows.

## 6. Lessons (split games only)

Not applicable.

## 7. Audio

These lines are listed in `NEW-CLIPS.json` and in `manifest.json` with `speakUntilRecorded`.
None are recorded, so browser speech reads them:

| Clip id                               | Text                                                   |
| ------------------------------------- | ------------------------------------------------------ |
| `pkb-welcome`                         | Peek-a-Boo!                                            |
| `pkb-done`                            | You found everyone!                                    |
| `pkb-mode-garden` / `-home` / `-farm` | Who is hiding in the garden? / at home? / on the farm? |
| `pkb-watch`                           | Watch where they hide!                                 |
| `pkb-ask`                             | Where is it hiding?                                    |

- **Animal names** come from `sayOf` → `wordClip` (`rounds.ts:83`). Several of them map to clips
  that `GAME_DEV.md:260` warns about:
  - Candy ABC treats: butterfly, doll, cow, duck.
  - Alphabet `words/` files: `word-r` (rabbit), `word-g` (goat), `word-bug`, `word-pup`.
  - `name-butterfly` and `name-duck` are recorded but not used.
  - Covers are never named.
- **Shared clip:** `instr-watch-carefully`, played by the hand.
- **SFX:** `playPickUpSound` on every lift, and `playStarPop` on the right one.

## 8. Styling and layout

The styles live in `tot-kit/styles/tot.css`, in the section "PEEK-A-BOO" (from line 185). The
prefix `pkb-` is unique. The title ("Peek-a-Boo: Garden") is drawn by the ng kit's `NgHome`,
which keeps "Peek-a-Boo" in one piece when the name wraps on a phone.

- `--pkb-spot: min(40cqh, 25cqw)`.
- `.pkb-want` is the badge, at least 48 px. It has `opacity: 0` while `.is-waiting`.
- `.pkb-who` is the animal. It is hidden outright while the cover is down (comment at line 218).
- `.pkb-cover` moves with a transform transition and has a `filter: drop-shadow`.
  - `.is-up` lifts it with `translateY(-58%) rotate(-6deg)`.
  - `.is-hint` runs `owd-wiggle` forever.
- Small and portrait screens use the shared `@container ng` queries.

## 9. How to extend

- **Add a lesson.**
  1. Add a key and a `LESSONS` entry with 3 covers and 4 animals. All 7 must be distinct and
     have pictures, and the animals need a `wordClip` (prefer `name-*`).
  2. Add `pkb-mode-<key>` to `NEW-CLIPS.json` and `manifest.json`.
  3. Add two lines to `series.tsx`.
  4. Wire the card as in the tot-kit doc, section 9.
- **Change the number of pages:** edit `SEATS`. Keep the asked seat moving. With more than 4
  pages, animals repeat (`a = r % 4`).
- **Change timings:** `SHOW_MS` and `PEEK_MS` at the top of `PeekABoo.tsx`.
- **Change the hint rule:** `peeks >= 2` at `PeekABoo.tsx:133`. The kit's other games hint after
  one miss.
- **After any data change,** run `checkRounds()` by hand. Nothing calls it today.

## 10. Gotchas

- **Covers must hide the animal completely.** The covers are shapes (a tree, a hat), so the
  animal (`.pkb-who`) is hidden outright, not just layered behind. If you change the CSS, check
  that no animal shows through.
- **The ask runs on a fixed timer, not the end of the intro.** With browser speech,
  "Watch where they hide!" may still be speaking when `playSequence` replaces it at 2600 ms.
- **The design comment and the code disagree** (see section 11):
  - The header comment (`rounds.ts:6–7`) says "A wrong cover is not a mistake", but the code
    counts it as a miss.
  - The component comment (`PeekABoo.tsx:34–35`) says "After two wrong peeks the right cover
    wobbles", which matches the code.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/peek-a-boo/constants/rounds.ts:96` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:19 MODULE_IDS`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (4 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `series.tsx:3–4` imports from the same module twice. Merge them.

### Duplication

- `makePeekABoo` and `PeekABooIcon` (`PeekABoo.tsx:156–179`) have the same shape as the other
  four toddler kits.
- The series boilerplate and `sayOf` (`constants/rounds.ts:19–83`) are also repeated. See the
  tot-kit doc, section 11.
- `checkRounds` (`constants/rounds.ts:96`) has no caller in the repo, so the data is never
  actually checked. Run it from a shared check script or a test.

### Oversized / mixed responsibilities

None found. `PeekPage` (`PeekABoo.tsx:37–153`, 117 lines) holds the tap rules, timers and
rendering together. It is readable, but a `usePeek(answer)` hook would make the tap logic
testable.

### Security

None found.

### Other issues noticed

- **`components/PeekABoo.tsx:80`: a wrong cover costs stars.**
  - `onMiss()` runs on every wrong cover, so wrong peeks lower the stars.
  - But `constants/rounds.ts:6–7` says "A wrong cover is not a mistake: it shows who IS there,
    then closes again, and the search goes on".
  - Only the incorrect sound is skipped.
  - Decide which is meant. If peeks should be free, remove the `onMiss()` call. If they should
    count, fix the comment.
- **`components/PeekABoo.tsx:57–59`: the intro can be cut off.** The fixed `SHOW_MS` timer
  starts `playSequence([sayOf(want), ASK])` whether or not the intro has finished. Wait for the
  intro to end before asking.
- **Name clips:** animal names come from treat or alphabet recordings (see section 7).
  `name-butterfly` and `name-duck` exist but are not used. Not verified by ear.
- **`tot-kit/styles/tot.css:236–246`: filter on a moving element.** `.pkb-cover` animates
  (transform and wiggle) while carrying a `filter: drop-shadow`. `GAME_DEV.md` says to animate
  only transform and opacity.

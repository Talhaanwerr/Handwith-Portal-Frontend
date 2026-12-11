# Alphabet Dino Dig — developer notes

> Folder: `src/playlab/games/dino-dig/` · Root: `AlphabetDinoDigGame.tsx` (`export function AlphabetDinoDigGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A prehistoric night world (navy sky, volcano, ferns, dirt floor) with a cast of seven
dinosaurs: Toro the T-Rex, Steggy the Stegosaurus, Bronte the Brontosaurus, Cera the
Triceratops, Skye the Pteranodon, Sail the Spinosaurus, Dax the Parasaurolophus
(`CAST` in `components/DinoArt.tsx`). Two separate games ("modes") share the world:

- **Feed the Dinos** (`feed`, listening + tapping). A dino asks for a letter out loud
  ("Can you find A?" — Letter Hunt's `hunt-find-*` clips) and shows it in an "I want A"
  speech bubble. Four letter stones lie in a tray: the answer and three decoys. Tapping the
  right stone flies it into the dino's mouth, the letter name is spoken, the dino cheers,
  and after 1.1 s the next cast member steps up. A wrong stone wobbles and plays the soft
  "oops" SFX; it stays on the tray and can be tapped again. One session is **10 servings**
  (`FEED_TOTAL`), ten different letters drawn in a mixed order per session. Tummy dots and a
  `n / 10` counter show progress. After the tenth: a "You did it!" overlay, then the finale.
- **River Crossing** (`stones`, alphabet order + dragging). The alphabet is built as a
  stepping-stone bridge in **7 crossings**, one per cast dinosaur, with 4+4+4+4+4+3+3 = 26
  letters (`STONE_GROUPS`). Each step the child drags the next letter from three floating
  stones (answer + two decoys) into the glowing `?` gap. A wrong letter makes the gap shake
  and the stone floats back; a drop on open water does nothing. When a crossing's stones are
  placed, the dino hops across the bridge (1.7 s), a cheer overlay shows
  (`cheerFor(crossing)`), and the next crossing opens. A 26-tile alphabet strip across the
  top shows progress; tiles not yet reached are blank grey stones (no glyph, so the strip
  never gives the answer away).

Both modes first ask **UPPERCASE or lowercase** (`DinoCaseSelect`). The choice is display
only; data and clip ids stay canonical. River Crossing keeps saved progress **per case** and
opens on a doorway screen (`StonesStart`) with "Start from A" and, when a crossing is saved
mid-way, "Continue · Crossing N". Feed always starts fresh. There is no fail state in
either mode. The finale (`DinoComplete`, the shared `AlphabetFinale`) shows the 10 fed
letters (feed) or the whole alphabet (stones), the seven-dino parade, Play Again and Back to
Games.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "dino-dig"` (lines 47–55), title "Dino Dig", `category: "literacy"`. The whole-game card is hidden because the game is split (`GAMES` map, lines 1208–1210); its two lesson cards are shown. |
| `src/constants/gameLessons.ts`                           | `split("dino-dig", …)` (lines 123–126): `dino-dig-feed` = "Feed the Dinos" (key `feed`), `dino-dig-stones` = "River Crossing" (key `stones`)                                                      |
| `src/constants/shelfTitles.ts`                           | Both lessons on the "Letter Hide & Seek" shelf (literacy), line 28                                                                                                                                |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"dino-dig"` → `import("@games/dino-dig/AlphabetDinoDigGame")`, export `AlphabetDinoDigGame` (lines 38–40)                                                                                        |
| `src/playlab/shared/constants/howToPlay.ts`              | `"dino-dig"` entry with `default` + `modules.feed` / `modules.stones` (lines 266–280). In `GATED_GAMES` and in `LESSON_HOME_GAMES`.                                                               |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `DinoDigIcon` (import line 154, map line 183): Toro on a river bank with two stones and a "D" tile                                                                                                |
| `src/playlab/playlab.css`                                | `@import "./games/dino-dig/styles/dino-dig.css";` (line 20)                                                                                                                                       |
| `public/games/dino-dig/`                                 | none — all art is inline SVG                                                                                                                                                                      |
| `public/audio/…`                                         | `hunt/find-*.mp3`, `letters/*.mp3`, `instructions/put-letters-in-order.mp3`, `encouragement/*.mp3` (all shared folders; nothing game-owned)                                                       |

## 3. File map

| File                                        | Purpose                                                                                                                                                                                          |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AlphabetDinoDigGame.tsx` (141)             | Root: `GameStage`, screen router (`AnimatePresence`, cross-fade), `useGameSession`, lesson key, How to Play gate                                                                                 |
| `store/dinoStore.ts` (135)                  | zustand + `persist` store (`useDinoStore`), `stonesRoundFor`, `displayLetter`, types `DinoScreen` / `DinoMode` / `LetterCase`                                                                    |
| `constants/rounds.ts` (79)                  | All level data and helpers: `ALPHABET`, `seededOrder`, `letterIndex`, `decoysFor`, `FEED_TOTAL`, `FEED_DECOY_OFFSETS`, `STONE_GROUPS`, `TOTAL_CROSSINGS`, `STONE_DECOY_OFFSETS`, `PLACED_BEFORE` |
| `components/DinoSplash.tsx` (143)           | Entry screen = mode picker (one button per mode, or only the lesson's mode)                                                                                                                      |
| `components/DinoCaseSelect.tsx` (88)        | UPPERCASE / lowercase picker, used by both modes                                                                                                                                                 |
| `components/StonesStart.tsx` (141)          | River Crossing doorway: next dino + its letters, `StartOptions` (Start from A / Continue)                                                                                                        |
| `components/FeedLevel.tsx` (343)            | Feed the Dinos: one whole 10-serving session in one component                                                                                                                                    |
| `components/StonesLevel.tsx` (523, biggest) | River Crossing: one crossing (mounted once per crossing), its own drag engine                                                                                                                    |
| `components/AlphabetStrip.tsx` (75)         | The 26-tile progress strip shown in River Crossing                                                                                                                                               |
| `components/DinoComplete.tsx` (72)          | Finale: wraps the shared `AlphabetFinale` with dino palette and parade                                                                                                                           |
| `components/DinoArt.tsx` (474)              | Inline SVG cast (`Toro` … `Dax`), `CAST`, `DinoMood`, `FossilRing`, `LetterStone`                                                                                                                |
| `components/DinoBackdrop.tsx` (112)         | The decorative night world behind every screen (embers respect reduced motion)                                                                                                                   |
| `components/DinoDigIcon.tsx` (41)           | Library card picture (inline styles only)                                                                                                                                                        |
| `styles/dino-dig.css` (515)                 | All `dd-` rules: the `--dd-unit` size chain, strip, bridge, stones, case buttons, finale                                                                                                         |

There are no `NEW-CLIPS.json` / `HOW-TO-PLAY.json` notes files in this folder.

## 4. Architecture

### 4.1 Screen flow

`screen` lives in the store (`DinoScreen = "splash" | "case-select" | "stones-start" | "play" | "complete"`).

```
splash ──startMode(m)──► case-select ──pickCase(c)──┬─ feed ─► play (FeedLevel, key feed-<feedRun>) ─completeFeed─► complete
  ▲   (via gate)                                     └─ stones ► stones-start ─startStonesFresh / continueStones─► play
  │                                                                     (StonesLevel, key stones-<case>-<crossing>, ×7)
  └──────────── Back pills / history "menu" ─────────────────────────────── crossingDone ×7 ─► complete
complete ─playAgain─► play (feed: feedRun+1; stones: this case's crossing reset to 0)
```

- `DinoSplash.onPick` → `gate(() => startMode(m), m)` (How to Play card for module `m` first).
- Back pills: case-select → splash; stones-start → case-select; FeedLevel → splash;
  StonesLevel → `stones-start` (splash in a lesson). They call `setScreen`, never `router.back()`.
- History (`useGameSession`): `step = toBucket(screen, inLesson)`. Not in a lesson: splash,
  case-select and stones-start are `"menu"`, play and complete are `"play"`. In a lesson only
  splash is `"menu"`. `handlePop("menu")` → splash; `handlePop("play")` → `startMode(lesson)`
  in a lesson, else `stones-start` (stones mode) or splash (feed mode), because a half-set-up
  round cannot be rebuilt. `onEnter` always sets `splash`.
- The play branch for stones only renders while `stonesRound < TOTAL_CROSSINGS`.

### 4.2 State

`store/dinoStore.ts` — `useDinoStore`:

| Field / action          | Meaning                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `screen`                | current screen (session only)                                                                       |
| `mode`                  | `"feed"` or `"stones"` (session only)                                                               |
| `letterCase`            | `"upper"` / `"lower"`, display only (saved)                                                         |
| `stonesRound`           | River Crossing crossings done in UPPERCASE, 0–7 (saved; old name kept so pre-case saves carry over) |
| `stonesRoundLower`      | the same for lowercase (saved)                                                                      |
| `feedLetters`           | the 10 letters of the finished feed session, for the finale tiles (session only)                    |
| `feedRun`               | feed sessions started this visit; seeds the menu and keys `FeedLevel` (not saved)                   |
| `setScreen(s)`          | plain setter                                                                                        |
| `startMode(m)`          | sets mode, goes to `case-select`                                                                    |
| `pickCase(c)`           | sets case; feed → `play` (and `feedRun + 1`), stones → `stones-start`                               |
| `startStonesFresh()`    | this case's crossing = 0, `play`                                                                    |
| `continueStones()`      | `play` at the saved crossing (resets to 0 if already finished)                                      |
| `completeFeed(letters)` | stores `feedLetters`, → `complete`                                                                  |
| `crossingDone()`        | ignored unless `screen === "play"` (late timers); +1 on this case's field, → `complete` at 7        |
| `playAgain()`           | → `play`; stones resets this case's field, feed bumps `feedRun`                                     |

Helpers: `stonesRoundFor(state, case)` picks the right field; `displayLetter(letter, case)`.

Persist: key `"dino-dig-progress"`, no explicit `version`. `partialize` keeps
`stonesRound`, `stonesRoundLower`, `letterCase`. `merge` uses `asRecord`, `wholeNumber(…, 0,
TOTAL_CROSSINGS, 0)` for both crossing fields and `oneOf(letterCase, ["upper","lower"])`.
A stale `roundIndex` from an earlier dig prototype may still be in storage; it is ignored.

Important local state: `FeedLevel` — `fed`, `locked`, `wrongLetter`, `flying`, `mood`,
`celebrating`, refs `servedRef` (serving already swallowed) and `confirmRef` (promise of the
last confirmation clip). `StonesLevel` — `placedCount`, `drag`, `flying`, `hoverGap`,
`wrongShake`, `walking`, `celebrating`, refs `targetRefs`, `ghostRef`, `movedRef`,
`landedRef`, `confirmRef`.

### 4.3 Data model

Everything is in `constants/rounds.ts` and derived from `ALPHABET` (26 uppercase letters).
Letters are canonical UPPERCASE everywhere; clip ids lowercase them.

- **Feed:** the menu is `seededOrder(ALPHABET, run + 1).slice(0, FEED_TOTAL)` (`FeedLevel`,
  `useMemo` on `run`): 10 letters, no repeats, a new mix per session, no `Math.random`.
  Stones for a serving: `seededOrder([target, ...decoysFor(target, FEED_DECOY_OFFSETS)], run * 41 + servingIndex + 1000)`.
  `FEED_DECOY_OFFSETS = [7, 13, 20]` (wrap-around distances from the answer).
  The feeder is `CAST[servingIndex % CAST.length]`.
- **Stones:** `GROUP_SIZES = [4, 4, 4, 4, 4, 3, 3]` (not exported) → `STONE_GROUPS` (7 groups
  A–D, E–H, I–L, M–P, Q–T, U–W, X–Z). `TOTAL_CROSSINGS = STONE_GROUPS.length` (7).
  `PLACED_BEFORE[r]` = letters already on the bridge when crossing `r` starts (feeds the strip).
  Candidates per gap: `seededOrder([next, ...decoysFor(next, STONE_DECOY_OFFSETS)], crossing * 7 + placedCount)`
  with `STONE_DECOY_OFFSETS = [9, 17]`.
- The answer is always derived (`menu[servingIndex]`, `group[placedCount]`); nothing is stored twice.
- **Self-check:** there is no check function. The invariants are only written in comments:
  the decoy offsets are non-zero and pairwise distinct mod 26 (so a decoy can never equal the
  answer or another decoy), `GROUP_SIZES` sums to 26, and there are as many groups as `CAST`
  members (7). Nothing asserts them, so check them by hand today when you change the data.

### 4.4 Component tree

```
AlphabetDinoDigGame
└─ GameStage › AnimatePresence (SCREEN_TRANSITION cross-fade)
   ├─ DinoSplash {only?: DinoMode, onPick, onExitPortal}
   │    DinoBackdrop · NavPillButton "Back to Games" · FossilRing · CAST parade · Button ×1–2
   ├─ DinoCaseSelect            (reads the store itself)
   ├─ StonesStart               (reads the store itself) · StartOptions
   ├─ FeedLevel {letterCase, run, onComplete=completeFeed}
   │    DinoBackdrop · NavPillButton "Back" · feeder dino (CAST member) · bubble · LetterStone ×4
   │    · flight overlay · CelebrationOverlay
   ├─ StonesLevel {crossing, letterCase, onCrossingDone=crossingDone}
   │    DinoBackdrop · NavPillButton "Back" · AlphabetStrip · river (banks, bridge stones, gap)
   │    · LetterStone ×3 (draggable) · flight overlay · drag ghost · CelebrationOverlay
   └─ DinoComplete {mode, letterCase, feedLetters, onPlayAgain, onExitPortal}
        AlphabetFinale (backdrop=DinoBackdrop, mascot=CAST parade)
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE` — standard root contract.
- `useGameLesson` (root, `DinoCaseSelect`, `StonesLevel`) and `useHowToPlay().gate` (root).
- `NavPillButton` with `tone="dino"`, `Button`, `StartOptions` (River Crossing doorway).
- `CelebrationOverlay` (per-serving-session and per-crossing cheer) and `AlphabetFinale` (finale).
- `useScheduler` (all delayed state changes), `useAfterVoice().thenAfter` (advance only after
  the cheer clip has really ended), `useStopVoiceOnLeave`, `useElementSize` (confetti size).
- `toRootPoint`, `findDropTarget`, `registerTarget` from `@shared/utils/pointer` (StonesLevel's
  own drag engine; FeedLevel only uses `toRootPoint` for the flight).
- `unit` from `@shared/utils/hash` (inside `seededOrder`), `cssVars`.
- Audio: `@shared/audio/voice` (`playClip`, `playSequence`, `preloadClips`, `clipText`,
  `stopVoice`), `@shared/audio/sfx`, `cheerFor` from `@shared/audio/cheers`.
- Not used: `useDragDrop`, `useIdleHand` / `TeachingHand` (no hint hand in this game),
  `useSayOnEnter`, `ChoiceScreen`.

## 5. Round lifecycle

**Feed the Dinos (`FeedLevel`)**

1. Mounts with `run` (key `feed-<feedRun>`), builds the 10-letter `menu`.
2. Ask effect (deps `fed`, `target`): preloads `hunt-find-x` and `letter-x`, then waits on
   `confirmRef.current` (the previous serving's confirmation clip; resolved at start) and plays
   `hunt-find-x`. Tapping the dino replays it. There is no fixed delay.
3. `chooseStone`: ignored while `locked`, `celebrating`, `flying` or finished. Wrong letter →
   `playIncorrectSound`, `wrongLetter` for 500 ms (wobble), nothing else. Right letter →
   `locked`, click SFX, measures the stone and the dino's mouth, sets `flying`; `swallow` runs
   from `onAnimationComplete` or a backup timer (`FLIGHT_S * 1000 + 150` ms), guarded by
   `servedRef` so it runs once.
4. `swallow`: `playCorrectSound`, `confirmRef = playClip("letter-x")`, dino `cheer` for 850 ms.
   Not last → after `NEXT_AFTER_MS` (1100) `fed + 1` and unlock. Last → after 650 ms the
   overlay, `playChime`, and `thenAfter(["cheer-you-did-it"], () => onComplete(menu))`.
5. `completeFeed` stores the letters and shows `complete`.

**River Crossing (`StonesLevel`)**, mounted once per crossing (key `stones-<case>-<crossing>`)

1. Announce effect (deps `crossing`, `placedCount`, `next`): preloads `letter-x` and the
   crossing cheer, waits on `confirmRef`, then plays `instr-put-letters-in-order` + `letter-x`
   (`playSequence`, 260 ms gap) on crossing 0 step 0, otherwise just `letter-x`.
2. Drag: `startDrag` (pointer capture, click SFX, `drag` state), `moveDrag` (writes
   `--pl-x/--pl-y` on the ghost, no render; marks `movedRef` past 6 px; `hoverGap` via
   `findDropTarget` with `DROP_SLOP_PX` 30), `endDrag` (a press that never moved is not a drop;
   open water → nothing).
3. Right letter on the gap → flight to the gap; `land` runs once (`landedRef`): correct SFX,
   `confirmRef = playClip("letter-x")`, `placedCount + 1`. Wrong letter → incorrect SFX, gap
   shakes 520 ms, stone stays.
4. Last stone of the group → after 500 ms `walking` (hop across, `HOP_MS` 1700), then the
   overlay with `clipText(cheerFor(crossing))`, `playChime`, and
   `thenAfter([cheer], onCrossingDone)`.
5. `crossingDone` bumps this case's crossing (saved) → the next `StonesLevel` mounts, or
   `complete` after crossing 7.

`DinoComplete` plays `cheer-you-did-it` through `AlphabetFinale`. Play Again → `playAgain()`.
Saved: only River Crossing progress and the last case (see 4.2).

## 6. Lessons (split games only)

Keys: `feed` (`dino-dig-feed`) and `stones` (`dino-dig-stones`). The root reads
`useGameLesson()` and keeps it only if it is `"feed"` or `"stones"`.

- `dino-dig` is in `LESSON_HOME_GAMES`, so `GamePlayer` mounts the game at once and the card is
  shown from the game's own Play: the splash shows only the lesson's button (`only={lesson}`),
  its tap calls `gate(() => startMode(m), m)`, which shows the How to Play card for that module.
- Then the normal case choice. Back from the case choice, from FeedLevel and from StonesLevel
  goes to the splash (the lesson's home); StonesStart's Back still goes to the case choice.
- History: in a lesson only the splash is `"menu"`; a popped `"play"` calls `startMode(lesson)`.
  `useGameSession` always starts a lesson again from the splash on reload.
- The finale is the same as the whole game (no "next module" button to hide).

## 7. Audio

All clips are in `src/playlab/shared/audio/manifest.json`, files in `public/audio/` (all present):

| Clip                          | Where                                                                                                    | Notes                                                                         |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `hunt-find-a` … `hunt-find-z` | FeedLevel ask + `dd-question` text                                                                       | Letter Hunt's prompt clips, text "Can you find A?" (`/audio/hunt/find-*.mp3`) |
| `letter-a` … `letter-z`       | confirmation after each correct letter, River Crossing ask                                               | letter NAMES (`/audio/letters/`)                                              |
| `instr-put-letters-in-order`  | first gap of crossing 1 + River Crossing instruction text                                                | "Put the letters in order!"                                                   |
| `cheer-you-did-it`            | end of a feed session, finale                                                                            |                                                                               |
| `cheerFor(crossing)`          | crossing cheer: crossings 0–6 → great-job, amazing, well-done, wonderful, you-did-it, great-job, amazing | shared `CHEER_IDS`                                                            |

`DinoSplash` preloads `hunt-find-a`, `instr-put-letters-in-order`, `letter-a` and says nothing
itself. SFX (`@shared/audio/sfx`): `playClickSound`, `playCorrectSound`, `playIncorrectSound`,
`playChime`. Music: the shared track, started by `useGameSession` on the first non-splash screen.
No unrecorded clips (no `NEW-CLIPS.json`).

## 8. Styling and layout

- CSS: `styles/dino-dig.css` (515 lines), prefix `dd-`. A grep of `src/playlab` finds `dd-`
  only in this game.
- Colours: Tailwind tokens `--color-dino-*` from the PlayLab `@theme` in `src/app/globals.css`
  (`bg-dino`, `text-dino-ink`, `text-dino-lime`, `bg-dino-orange`, and `var(--color-dino-*)` in
  the CSS). The dino art palettes stay local in `DinoArt.tsx`.
- One size chain on `.dd-stage` (the level root): `--dd-unit: clamp(58px, min(10.5vh, 13vw), 96px)`;
  `--dd-stone = --dd-unit`, `--dd-ring = 1.55 units`, `--dd-bstone` (bridge stone, up to 3 units /
  22vw / 26vh). Crosser 2.15 units, minis 0.85 units. Splash has no `.dd-stage`, so
  `.dd-ring-splash` sets its own `--dd-ring`.
- Breakpoints: `(orientation: landscape) and (max-height: 560px)` shrinks the unit to
  `clamp(46px, 11vh, 72px)` and the crosser; `(max-height: 420px)` shrinks again
  (`clamp(42px, 13vh, 58px)`) so the stone tray is not cut off; `(orientation: portrait) and
(max-width: 640px)` hides the far bank and narrows the crosser. The bridge wraps two-by-two
  (`.dd-bridge { flex-wrap: wrap }`); the strip wraps too.
- Layers: content `z-10`, flight and drag ghost `z-40`, `CelebrationOverlay` on top.
- Animation: keyframes `dd-tile-shine` / `dd-tile-glow` (the active strip tile and its
  `::after` glow) and `dd-ask-shine` (the asked letter in the feed speech bubble, `.dd-bubble-letter`).
  Menu screens use the shared `pl-screen-shell` / `pl-screen-scroll` / `pl-safe-center` with the
  backdrop outside the scroller. `hide-on-short` hides the hint line on short screens.

## 9. How to extend

- **Change the feed session length:** `FEED_TOTAL` in `constants/rounds.ts` (max 26). Dots,
  counter and finale follow it.
- **Change decoys:** `FEED_DECOY_OFFSETS` / `STONE_DECOY_OFFSETS`. Keep every offset non-zero
  and pairwise distinct mod 26, and keep them far from 0/26 so decoys are clearly wrong. No code
  checks this; verify by hand.
- **Change the crossings:** edit `GROUP_SIZES`. It must sum to 26. Keep its length equal to
  `CAST.length` (7): `StonesStart` reads `CAST[nextIndex]` without a modulo, the finale text says
  "All seven dinos", and the store `merge` bounds use `TOTAL_CROSSINGS`.
- **Add a dinosaur:** new `function X({ mood })` in `DinoArt.tsx` using `Face`, add it to `CAST`.
  The splash parade, finale parade and feed rotation use `CAST`.
- **Add a mode:** extend `DinoMode`, `startMode`/`pickCase`, a button in `DinoSplash`, a branch
  in the root router and `toBucket`/`handlePop`, a `modules.<key>` entry in `howToPlay.ts`, a
  `split("dino-dig", …)` entry in `gameLessons.ts`, a shelf id in `shelfTitles.ts`, and (if it
  saves progress) `partialize` + `merge`.
- **Add a voice line:** add it to `manifest.json`, record it into `public/audio/`, show its text
  with `clipText(id)`. Do not type screen text twice.
- **Timings:** `FLIGHT_S` / `NEXT_AFTER_MS` (FeedLevel), `DROP_SLOP_PX` / `HOP_MS` / `FLIGHT_S`
  (StonesLevel). Spoken lines are chained on clip promises (`confirmRef`, `thenAfter`), not delays.
- Keep in sync: data in `rounds.ts` ↔ finale wording in `DinoComplete` ↔ How to Play lines ↔
  lesson keys ↔ `DinoDigIcon`.

## 10. Gotchas

- Letters stay UPPERCASE in all data; show them through `displayLetter(l, letterCase)`. Clip ids
  are built with `.toLowerCase()`.
- `hunt-find-*` belong to Letter Hunt (manifest note). Re-recording or re-wording them changes
  this game's ask too.
- `playClip` stops whatever is playing. That is why each ask waits on `confirmRef` (the previous
  letter's clip promise) instead of a timer: a fixed 550 ms delay used to cut clips off or arrive late.
- `onAnimationComplete` can fire twice; `servedRef` / `landedRef` stop a double advance. A backup
  timer lands the flight if the animation never reports done.
- `crossingDone` ignores calls unless `screen === "play"`, so a late timer from a left level
  cannot push the menu on.
- Each crossing and each feed session is a remount (keyed); do not add reset logic inside them.
- `AlphabetStrip` future tiles render no letter on purpose (reading ahead gave answers away).
- Short landscape phones (≤ 420 px tall) were cutting the stone tray in half; the
  `max-height: 420px` block exists for that.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `DinoArt.tsx:184 Steggy`, `DinoArt.tsx:219 Bronte`, `DinoArt.tsx:247 Cera`, `DinoArt.tsx:280 Skye`, `DinoArt.tsx:307 Sail`, `DinoArt.tsx:356 Dax`, `DinoArt.tsx:382 CastMember`, `rounds.ts:37 letterIndex`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/dino-dig/components/StonesLevel.tsx:319-320` always passes `targets={[]}`
  and `placed={[]}` to `AlphabetStrip`, its only caller, so the `isTarget` and `placed.includes`
  branches (`AlphabetStrip.tsx:45-46`) never change anything. Drop the two props (and the "dig
  site" wording left from the earlier dig prototype) or start using them.
- `src/playlab/games/dino-dig/AlphabetDinoDigGame.tsx:21` — a doc comment attached to nothing
  (left over from a local screen-transition constant that moved to `SCREEN_TRANSITION`). Delete it.
- `src/playlab/games/dino-dig/styles/dino-dig.css:4` points at `src/shared/styles/tokens.ts`,
  which does not exist; the tokens are in `src/app/globals.css`. Fix the comment.

### Duplication

- `StonesLevel.tsx:157-262` is its own drag engine (pointer capture, `movedRef`, ghost via
  `--pl-x/--pl-y` + `.pl-at` left/top). The shared `useDragDrop` (`src/playlab/shared/hooks/useDragDrop.ts`)
  does the same, moves the ghost with a transform and survives the finger leaving the board.
  The same hand-written engine is in `magnet-match/components/MagnetLevel.tsx` and
  `feed-the-shark/components/SharkLevel.tsx`. Move all three to `useDragDrop`.
- `constants/rounds.ts:29-35` `seededOrder` is the same sort-by-`unit()` shuffle as
  `magnet-match/components/MagnetLevel.tsx:62-68` (`trayOrder`) and
  `space-letters/components/SpaceLevel.tsx:152`. A seeded shuffle belongs in `src/playlab/shared/utils/`.
- `FeedLevel.tsx` and `StonesLevel.tsx` repeat the same pieces: the ask effect chained on
  `confirmRef` (FeedLevel 104-114 / StonesLevel 129-143), the flight overlay (302-321 / 470-489)
  and the top bar (181-203 / 283-305). A small local hook and a `<DinoTopBar>` would remove it.

### Oversized / mixed responsibilities

- `components/StonesLevel.tsx` (523 lines) is one component (65-523): narration timing, drag
  engine, landing rules, hop animation and the whole river render. Split: drag →
  `useDragDrop`; announce effect → a hook shared with FeedLevel; river/bridge → its own component.
- `components/FeedLevel.tsx` (343 lines), one component (50-343) with the same mix, smaller.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, URL values, `window.open` or
fetches. The only persisted data (`dino-dig-progress`) goes through a `merge` that checks every
field (`dinoStore.ts`).

### Other issues noticed

- `FeedLevel.tsx:336` (`menu.join(" ")`) and `StonesLevel.tsx:516` (`group.join(" ")`) print the
  canonical UPPERCASE letters in the celebration line even when the child chose lowercase. Map
  through `displayLetter(l, letterCase)`.
- `FeedLevel.tsx:148-153` — a wrong stone only wobbles and stays tappable. `GAME_DEV.md` asks
  that a wrong choice stay crossed out and not be tappable again. Keep a `wrong` set per serving.
- `StonesStart.tsx:39` reads `CAST[nextIndex]` without `% CAST.length` (StonesLevel uses the
  modulo). It only works while `TOTAL_CROSSINGS <= CAST.length`. Add the modulo or a check.
- No self-check for the data (see 4.3): the decoy-offset and group-size invariants are only in
  comments. A `checkRounds()` run from a shared check script or a test would guard them.
- `styles/dino-dig.css:424-428` — the drag ghost carries `filter: drop-shadow(...)` and is moved
  by `left/top` (`.pl-at`) every pointer move; `GAME_DEV.md` asks for no `filter` on moving things
  and transform-only movement. Moving to `useDragDrop` fixes the movement; drop the filter.

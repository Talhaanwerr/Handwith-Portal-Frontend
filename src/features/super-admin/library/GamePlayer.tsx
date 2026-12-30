"use client";

import "@/playlab/playlab.css";
import { cn } from "@/lib/utils";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from "react";
import { GAMES } from "@/constants/games";
import { HowToPlay } from "@shared/components/ui/HowToPlay";
import { HowToPlayProvider } from "@shared/components/ui/HowToPlayGate";
import { GATED_GAMES, LESSON_HOME_GAMES, howToPlayFor } from "@shared/constants/howToPlay";
import { GAME_LESSON_BY_ID } from "@/constants/gameLessons";
import {
  GameFinishProvider,
  GameLessonProvider,
  LibraryPageProvider,
} from "@shared/lesson/GameLesson";
import { PlaceMenuProvider } from "@shared/components/game/PlaceMenu";
import { menuPlaceFor } from "@shared/constants/menuPlaces";
import { PaintedArt, UNPAINTED_GAMES } from "@shared/art/painted";
import { setPortalRoute } from "@shared/constants/routes";
import { GameErrorBoundary, GameLoading, GameMissing } from "./GameFallbacks";

const GAME_COMPONENTS: Record<string, LazyExoticComponent<ComponentType>> = {
  "letter-tracing": lazy(() =>
    import("@games/letter-tracing/LetterTracingGame").then((m) => ({
      default: m.LetterTracingGame,
    }))
  ),
  "jungle-spy": lazy(() =>
    import("@games/jungle-spy/JungleSpyGame").then((m) => ({ default: m.JungleSpyGame }))
  ),
  "letter-hunt": lazy(() =>
    import("@games/letter-hunt/LetterHuntGame").then((m) => ({ default: m.LetterHuntGame }))
  ),
  "magnet-match": lazy(() =>
    import("@games/magnet-match/MagnetMatchGame").then((m) => ({ default: m.MagnetMatchGame }))
  ),
  "dino-dig": lazy(() =>
    import("@games/dino-dig/AlphabetDinoDigGame").then((m) => ({ default: m.AlphabetDinoDigGame }))
  ),
  "feed-the-shark": lazy(() =>
    import("@games/feed-the-shark/FeedTheSharkGame").then((m) => ({ default: m.FeedTheSharkGame }))
  ),
  "space-letters": lazy(() =>
    import("@games/space-letters/SpaceLettersGame").then((m) => ({ default: m.SpaceLettersGame }))
  ),
  "ocean-abc": lazy(() =>
    import("@games/ocean-abc/OceanAbcGame").then((m) => ({ default: m.OceanAbcGame }))
  ),
  "ocean-hunt": lazy(() =>
    import("@games/ocean-hunt/OceanHuntGame").then((m) => ({ default: m.OceanHuntGame }))
  ),
  "pirate-match": lazy(() =>
    import("@games/pirate-match/PirateMatchGame").then((m) => ({ default: m.PirateMatchGame }))
  ),
  "color-paint": lazy(() =>
    import("@games/color-paint/ColorPaintGame").then((m) => ({ default: m.ColorPaintGame }))
  ),
  "counting-numbers": lazy(() =>
    import("@games/counting-numbers/CountingNumbersGame").then((m) => ({
      default: m.CountingNumbersGame,
    }))
  ),
  "door-count": lazy(() =>
    import("@games/door-count/DoorCountGame").then((m) => ({ default: m.DoorCountGame }))
  ),
  "number-match": lazy(() =>
    import("@games/number-match/NumberMatchGame").then((m) => ({ default: m.NumberMatchGame }))
  ),
  "shape-match": lazy(() =>
    import("@games/shape-match/ShapeMatchGame").then((m) => ({ default: m.ShapeMatchGame }))
  ),
  "blend-read": lazy(() =>
    import("@games/blend-read/BlendReadGame").then((m) => ({ default: m.BlendReadGame }))
  ),
  "number-safari": lazy(() =>
    import("@games/number-safari/NumberSafariGame").then((m) => ({ default: m.NumberSafariGame }))
  ),
  "cvc-match": lazy(() =>
    import("@games/cvc-match/CvcMatchGame").then((m) => ({ default: m.CvcMatchGame }))
  ),
  "sort-it": lazy(() =>
    import("@games/sort-it/SortItGame").then((m) => ({ default: m.SortItGame }))
  ),
  "word-quiz": lazy(() =>
    import("@games/word-quiz/WordQuizGame").then((m) => ({ default: m.WordQuizGame }))
  ),
  "phonics-show": lazy(() =>
    import("@games/phonics-show/PhonicsShowGame").then((m) => ({ default: m.PhonicsShowGame }))
  ),
  "sound-show": lazy(() =>
    import("@games/sound-show/SoundShowGame").then((m) => ({ default: m.SoundShowGame }))
  ),
  "odd-sound": lazy(() =>
    import("@games/odd-sound/OddSoundGame").then((m) => ({ default: m.OddSoundGame }))
  ),
  "drum-beats": lazy(() =>
    import("@games/drum-beats/DrumBeatsGame").then((m) => ({ default: m.DrumBeatsGame }))
  ),
  "burj-lift": lazy(() =>
    import("@games/burj-lift/BurjLiftGame").then((m) => ({ default: m.BurjLiftGame }))
  ),
  "burj-towers": lazy(() =>
    import("@games/burj-towers/TallestTowerGame").then((m) => ({ default: m.TallestTowerGame }))
  ),
  "plane-seats": lazy(() =>
    import("@games/plane-seats/PlaneSeatsGame").then((m) => ({ default: m.PlaneSeatsGame }))
  ),
  "plane-trip": lazy(() =>
    import("@games/plane-trip/PlaneTripGame").then((m) => ({ default: m.PlaneTripGame }))
  ),
  "plane-snacks": lazy(() =>
    import("@games/plane-snacks/PlaneSnacksGame").then((m) => ({ default: m.PlaneSnacksGame }))
  ),
  "rhyme-or-not": lazy(() =>
    import("@games/rhyme-or-not/RhymeOrNotGame").then((m) => ({ default: m.RhymeOrNotGame }))
  ),
  "rhyme-match": lazy(() =>
    import("@games/rhyme-match/RhymeMatchGame").then((m) => ({ default: m.RhymeMatchGame }))
  ),
  "rhyme-families": lazy(() =>
    import("@games/rhyme-families/RhymeFamiliesGame").then((m) => ({
      default: m.RhymeFamiliesGame,
    }))
  ),
  "rhyme-rocket": lazy(() =>
    import("@games/rhyme-rocket/RhymeRocketGame").then((m) => ({ default: m.RhymeRocketGame }))
  ),
  "silly-sandwich": lazy(() =>
    import("@games/silly-sandwich/SillySandwichGame").then((m) => ({
      default: m.SillySandwichGame,
    }))
  ),
  "rhyme-detective": lazy(() =>
    import("@games/rhyme-detective/RhymeDetectiveGame").then((m) => ({
      default: m.RhymeDetectiveGame,
    }))
  ),
  "finish-song": lazy(() =>
    import("@games/finish-song/FinishSongGame").then((m) => ({ default: m.FinishSongGame }))
  ),
  "magic-hat": lazy(() =>
    import("@games/magic-hat/MagicHatGame").then((m) => ({ default: m.MagicHatGame }))
  ),
  "rhyme-train": lazy(() =>
    import("@games/rhyme-train/RhymeTrainGame").then((m) => ({ default: m.RhymeTrainGame }))
  ),
  "shape-circle": lazy(() =>
    import("@shared/kits/shape-lesson/series").then((m) => ({ default: m.ShapeCircleGame }))
  ),
  "shape-square": lazy(() =>
    import("@shared/kits/shape-lesson/series").then((m) => ({ default: m.ShapeSquareGame }))
  ),
  "shape-triangle": lazy(() =>
    import("@shared/kits/shape-lesson/series").then((m) => ({
      default: m.ShapeTriangleGame,
    }))
  ),
  "shape-rectangle": lazy(() =>
    import("@shared/kits/shape-lesson/series").then((m) => ({
      default: m.ShapeRectangleGame,
    }))
  ),
  "shape-star": lazy(() =>
    import("@shared/kits/shape-lesson/series").then((m) => ({ default: m.ShapeStarGame }))
  ),
  "words-animals": lazy(() =>
    import("@shared/kits/word-lesson/series").then((m) => ({ default: m.WordsAnimalsGame }))
  ),
  "words-food": lazy(() =>
    import("@shared/kits/word-lesson/series").then((m) => ({ default: m.WordsFoodGame }))
  ),
  "words-home": lazy(() =>
    import("@shared/kits/word-lesson/series").then((m) => ({ default: m.WordsHomeGame }))
  ),
  "words-out": lazy(() =>
    import("@shared/kits/word-lesson/series").then((m) => ({ default: m.WordsOutGame }))
  ),
  "words-body": lazy(() =>
    import("@shared/kits/word-lesson/series").then((m) => ({ default: m.WordsBodyGame }))
  ),
  "word-builder-a": lazy(() =>
    import("@shared/kits/word-builder/series").then((m) => ({
      default: m.WordBuilderAGame,
    }))
  ),
  "word-builder-e": lazy(() =>
    import("@shared/kits/word-builder/series").then((m) => ({
      default: m.WordBuilderEGame,
    }))
  ),
  "word-builder-i": lazy(() =>
    import("@shared/kits/word-builder/series").then((m) => ({
      default: m.WordBuilderIGame,
    }))
  ),
  "word-builder-o": lazy(() =>
    import("@shared/kits/word-builder/series").then((m) => ({
      default: m.WordBuilderOGame,
    }))
  ),
  "word-builder-u": lazy(() =>
    import("@shared/kits/word-builder/series").then((m) => ({
      default: m.WordBuilderUGame,
    }))
  ),
  "rainbow-words-red": lazy(() =>
    import("@shared/kits/rainbow-words/series").then((m) => ({
      default: m.RainbowWordsRedGame,
    }))
  ),
  "rainbow-words-orange": lazy(() =>
    import("@shared/kits/rainbow-words/series").then((m) => ({
      default: m.RainbowWordsOrangeGame,
    }))
  ),
  "rainbow-words-yellow": lazy(() =>
    import("@shared/kits/rainbow-words/series").then((m) => ({
      default: m.RainbowWordsYellowGame,
    }))
  ),
  "rainbow-words-green": lazy(() =>
    import("@shared/kits/rainbow-words/series").then((m) => ({
      default: m.RainbowWordsGreenGame,
    }))
  ),
  "rainbow-words-blue": lazy(() =>
    import("@shared/kits/rainbow-words/series").then((m) => ({
      default: m.RainbowWordsBlueGame,
    }))
  ),
  "rainbow-words-indigo": lazy(() =>
    import("@shared/kits/rainbow-words/series").then((m) => ({
      default: m.RainbowWordsIndigoGame,
    }))
  ),
  "rainbow-words-violet": lazy(() =>
    import("@shared/kits/rainbow-words/series").then((m) => ({
      default: m.RainbowWordsVioletGame,
    }))
  ),
  "try-it-float": lazy(() =>
    import("@shared/kits/try-it/series").then((m) => ({
      default: m.TryItFloatGame,
    }))
  ),
  "try-it-roll": lazy(() =>
    import("@shared/kits/try-it/series").then((m) => ({
      default: m.TryItRollGame,
    }))
  ),
  "feed-me-farm": lazy(() =>
    import("@shared/kits/feed-me/series").then((m) => ({
      default: m.FeedMeFarmGame,
    }))
  ),
  "feed-me-jungle": lazy(() =>
    import("@shared/kits/feed-me/series").then((m) => ({
      default: m.FeedMeJungleGame,
    }))
  ),
  "feed-me-wild": lazy(() =>
    import("@shared/kits/feed-me/series").then((m) => ({
      default: m.FeedMeWildGame,
    }))
  ),
  "goes-together-weather": lazy(() =>
    import("@shared/kits/goes-together/series").then((m) => ({
      default: m.GoesTogetherWeatherGame,
    }))
  ),
  "goes-together-homes": lazy(() =>
    import("@shared/kits/goes-together/series").then((m) => ({
      default: m.GoesTogetherHomesGame,
    }))
  ),
  "goes-together-things": lazy(() =>
    import("@shared/kits/goes-together/series").then((m) => ({
      default: m.GoesTogetherThingsGame,
    }))
  ),
  "big-small-animals": lazy(() =>
    import("@shared/kits/big-small/series").then((m) => ({
      default: m.BigSmallAnimalsGame,
    }))
  ),
  "big-small-food": lazy(() =>
    import("@shared/kits/big-small/series").then((m) => ({
      default: m.BigSmallFoodGame,
    }))
  ),
  "big-small-toys": lazy(() =>
    import("@shared/kits/big-small/series").then((m) => ({
      default: m.BigSmallToysGame,
    }))
  ),
  "peek-a-boo-garden": lazy(() =>
    import("@shared/kits/peek-a-boo/series").then((m) => ({
      default: m.PeekABooGardenGame,
    }))
  ),
  "peek-a-boo-home": lazy(() =>
    import("@shared/kits/peek-a-boo/series").then((m) => ({
      default: m.PeekABooHomeGame,
    }))
  ),
  "peek-a-boo-farm": lazy(() =>
    import("@shared/kits/peek-a-boo/series").then((m) => ({
      default: m.PeekABooFarmGame,
    }))
  ),
  "make-it-garden": lazy(() =>
    import("@shared/kits/make-it/series").then((m) => ({
      default: m.MakeItGardenGame,
    }))
  ),
  "make-it-sky": lazy(() =>
    import("@shared/kits/make-it/series").then((m) => ({
      default: m.MakeItSkyGame,
    }))
  ),
  "make-it-party": lazy(() =>
    import("@shared/kits/make-it/series").then((m) => ({
      default: m.MakeItPartyGame,
    }))
  ),
  "our-world-animals": lazy(() =>
    import("@shared/kits/our-world/series").then((m) => ({
      default: m.OurWorldAnimalsGame,
    }))
  ),
  "our-world-sea": lazy(() =>
    import("@shared/kits/our-world/series").then((m) => ({
      default: m.OurWorldSeaGame,
    }))
  ),
  "our-world-road": lazy(() =>
    import("@shared/kits/our-world/series").then((m) => ({
      default: m.OurWorldRoadGame,
    }))
  ),
  "our-world-food": lazy(() =>
    import("@shared/kits/our-world/series").then((m) => ({
      default: m.OurWorldFoodGame,
    }))
  ),
  "our-world-play": lazy(() =>
    import("@shared/kits/our-world/series").then((m) => ({
      default: m.OurWorldPlayGame,
    }))
  ),
  "our-world-body": lazy(() =>
    import("@shared/kits/our-world/series").then((m) => ({
      default: m.OurWorldBodyGame,
    }))
  ),
  "sticker-studio-garden": lazy(() =>
    import("@shared/kits/sticker-studio/series").then((m) => ({
      default: m.StickerStudioGardenGame,
    }))
  ),
  "sticker-studio-space": lazy(() =>
    import("@shared/kits/sticker-studio/series").then((m) => ({
      default: m.StickerStudioSpaceGame,
    }))
  ),
  "sticker-studio-farm": lazy(() =>
    import("@shared/kits/sticker-studio/series").then((m) => ({
      default: m.StickerStudioFarmGame,
    }))
  ),
  "sticker-studio-park": lazy(() =>
    import("@shared/kits/sticker-studio/series").then((m) => ({
      default: m.StickerStudioParkGame,
    }))
  ),
  "sticker-studio-street": lazy(() =>
    import("@shared/kits/sticker-studio/series").then((m) => ({
      default: m.StickerStudioStreetGame,
    }))
  ),
  "sticker-studio-party": lazy(() =>
    import("@shared/kits/sticker-studio/series").then((m) => ({
      default: m.StickerStudioPartyGame,
    }))
  ),
  "colours-road": lazy(() =>
    import("@shared/kits/magic-colours/series").then((m) => ({ default: m.ColoursRoadGame }))
  ),
  "magic-fill": lazy(() =>
    import("@games/magic-fill/MagicFillGame").then((m) => ({ default: m.MagicFillGame }))
  ),
  "paint-number": lazy(() =>
    import("@games/paint-number/PaintNumberGame").then((m) => ({ default: m.PaintNumberGame }))
  ),
  "glow-studio": lazy(() =>
    import("@games/glow-studio/GlowStudioGame").then((m) => ({ default: m.GlowStudioGame }))
  ),
  "brush-painter": lazy(() =>
    import("@games/brush-painter/BrushPainterGame").then((m) => ({
      default: m.BrushPainterGame,
    }))
  ),
  "mix-paint": lazy(() =>
    import("@games/mix-paint/MixPaintGame").then((m) => ({ default: m.MixPaintGame }))
  ),
  "brush-strokes": lazy(() =>
    import("@games/brush-strokes/BrushStrokesGame").then((m) => ({
      default: m.BrushStrokesGame,
    }))
  ),
  "sort-spot": lazy(() =>
    import("@games/sort-spot/SortSpotGame").then((m) => ({ default: m.SortSpotGame }))
  ),
  "measure-it": lazy(() =>
    import("@games/measure-it/MeasureItGame").then((m) => ({ default: m.MeasureItGame }))
  ),
  "look-compare": lazy(() =>
    import("@games/look-compare/LookCompareGame").then((m) => ({ default: m.LookCompareGame }))
  ),
  "colours-sea": lazy(() =>
    import("@shared/kits/magic-colours/series").then((m) => ({ default: m.ColoursSeaGame }))
  ),
  "colours-sky": lazy(() =>
    import("@shared/kits/magic-colours/series").then((m) => ({ default: m.ColoursSkyGame }))
  ),
  "colours-space": lazy(() =>
    import("@shared/kits/magic-colours/series").then((m) => ({ default: m.ColoursSpaceGame }))
  ),
  "colours-emergency": lazy(() =>
    import("@shared/kits/magic-colours/series").then((m) => ({
      default: m.ColoursEmergencyGame,
    }))
  ),
  "colours-build": lazy(() =>
    import("@shared/kits/magic-colours/series").then((m) => ({ default: m.ColoursBuildGame }))
  ),
  "fruit-easy": lazy(() =>
    import("@shared/kits/fruit-puzzles/series").then((m) => ({ default: m.FruitEasyGame }))
  ),
  "fruit-tricky": lazy(() =>
    import("@shared/kits/fruit-puzzles/series").then((m) => ({ default: m.FruitTrickyGame }))
  ),
  "math-maze": lazy(() =>
    import("@games/math-maze/MathMazeGame").then((m) => ({ default: m.MathMazeGame }))
  ),
  "food-sort": lazy(() =>
    import("@games/food-sort/FoodSortGame").then((m) => ({ default: m.FoodSortGame }))
  ),
  "find-the-mouse": lazy(() =>
    import("@games/find-the-mouse/FindTheMouseGame").then((m) => ({
      default: m.FindTheMouseGame,
    }))
  ),
  "sesame-activities": lazy(() =>
    import("@games/sesame-activities/SesameActivitiesGame").then((m) => ({
      default: m.SesameActivitiesGame,
    }))
  ),
  "color-shape-friends": lazy(() =>
    import("@games/color-shape-friends/ColorShapeFriendsGame").then((m) => ({
      default: m.ColorShapeFriendsGame,
    }))
  ),
  "pond-numbers": lazy(() =>
    import("@games/pond-numbers/PondNumbersGame").then((m) => ({ default: m.PondNumbersGame }))
  ),
  "jigsaw-fun": lazy(() =>
    import("@games/jigsaw-fun/JigsawFunGame").then((m) => ({ default: m.JigsawFunGame }))
  ),
  "tangram-town": lazy(() =>
    import("@games/tangram-town/TangramTownGame").then((m) => ({ default: m.TangramTownGame }))
  ),
  "on-off": lazy(() => import("@games/on-off/OnOffGame").then((m) => ({ default: m.OnOffGame }))),
  "sort-two-ways": lazy(() =>
    import("@games/sort-two-ways/SortTwoWaysGame").then((m) => ({ default: m.SortTwoWaysGame }))
  ),
  "number-groups": lazy(() =>
    import("@games/number-groups/NumberGroupsGame").then((m) => ({ default: m.NumberGroupsGame }))
  ),
  "number-hunt": lazy(() =>
    import("@games/number-hunt/NumberHuntGame").then((m) => ({ default: m.NumberHuntGame }))
  ),
  "brick-lab": lazy(() =>
    import("@games/brick-lab/BrickLabGame").then((m) => ({ default: m.BrickLabGame }))
  ),
  "brick-build-steps": lazy(() =>
    import("@games/brick-build-steps/BrickBuildStepsGame").then((m) => ({
      default: m.BrickBuildStepsGame,
    }))
  ),
  "brick-pattern-wall": lazy(() =>
    import("@games/brick-pattern-wall/BrickPatternWallGame").then((m) => ({
      default: m.BrickPatternWallGame,
    }))
  ),
  "brick-spell-words": lazy(() =>
    import("@games/brick-spell-words/BrickSpellWordsGame").then((m) => ({
      default: m.BrickSpellWordsGame,
    }))
  ),
  "brick-count-sort": lazy(() =>
    import("@games/brick-count-sort/BrickCountSortGame").then((m) => ({
      default: m.BrickCountSortGame,
    }))
  ),
  "brick-first-sound": lazy(() =>
    import("@games/brick-first-sound/BrickFirstSoundGame").then((m) => ({
      default: m.BrickFirstSoundGame,
    }))
  ),
  "brick-abc-tower": lazy(() =>
    import("@games/brick-abc-tower/BrickAbcTowerGame").then((m) => ({
      default: m.BrickAbcTowerGame,
    }))
  ),
  "brick-plus-tower": lazy(() =>
    import("@games/brick-plus-tower/BrickPlusTowerGame").then((m) => ({
      default: m.BrickPlusTowerGame,
    }))
  ),
  "tiny-toy-shop": lazy(() =>
    import("@games/tiny-toy-shop/TinyToyShopGame").then((m) => ({ default: m.TinyToyShopGame }))
  ),
  "number-train": lazy(() =>
    import("@games/number-train/NumberTrainGame").then((m) => ({ default: m.NumberTrainGame }))
  ),
  "silly-robot": lazy(() =>
    import("@games/silly-robot/SillyRobotGame").then((m) => ({ default: m.SillyRobotGame }))
  ),
  "shadow-match": lazy(() =>
    import("@games/shadow-match/ShadowMatchGame").then((m) => ({ default: m.ShadowMatchGame }))
  ),
  "animal-repair": lazy(() =>
    import("@games/animal-repair/AnimalRepairGame").then((m) => ({ default: m.AnimalRepairGame }))
  ),
  "sock-case": lazy(() =>
    import("@games/sock-case/SockCaseGame").then((m) => ({ default: m.SockCaseGame }))
  ),
  "whats-inside": lazy(() =>
    import("@games/whats-inside/WhatsInsideGame").then((m) => ({ default: m.WhatsInsideGame }))
  ),
  "birthday-party": lazy(() =>
    import("@games/birthday-party/BirthdayPartyGame").then((m) => ({
      default: m.BirthdayPartyGame,
    }))
  ),
  "rocket-countdown": lazy(() =>
    import("@games/rocket-countdown/RocketCountdownGame").then((m) => ({
      default: m.RocketCountdownGame,
    }))
  ),
  "feed-the-fish": lazy(() =>
    import("@games/feed-the-fish/FeedTheFishGame").then((m) => ({ default: m.FeedTheFishGame }))
  ),
  "car-garage": lazy(() =>
    import("@games/car-garage/CarGarageGame").then((m) => ({ default: m.CarGarageGame }))
  ),
};

interface GamePlayerProps {
  gameId: string;
  /** The game's last round is done: show the report over it. A game has no
   *  finish card of its own, so every page that plays one must show one. */
  onFinish: (stars: number) => void;
  className?: string;
  /** Where the game's own "Back to Games" goes — the page it was opened
   *  from. Default: the admin Library (the admin preview). */
  exitTo?: string;
  /** Played as a page of the Library: one browser-history entry for the whole
   *  game, so Back leaves it for the page it came from (LibraryPageProvider). */
  libraryPage?: boolean;
}

/**
 * Loads a PlayLab game only in the browser (Howler/canvas). Uses React.lazy
 * inside a Client Component instead of next/dynamic `{ ssr: false }`, which
 * Next.js 16 rejects even when the parent page is a Server Component.
 *
 * Every game shows the shared "How to Play" card. A game that calls
 * `useHowToPlay().gate` from its own Play button / module cards (GATED_GAMES)
 * opens it right after the child picks what to play, over its own title
 * screen. Any other game shows it first, before the game is mounted, so no
 * music or narration starts behind it. Either way nothing starts until the
 * child presses Play.
 */
export function GamePlayer({
  gameId,
  onFinish,
  className,
  exitTo,
  libraryPage = false,
}: GamePlayerProps) {
  // every game's "Back to Games" returns to the page that opened it
  useEffect(() => {
    setPortalRoute(exitTo);
    return () => setPortalRoute();
  }, [exitTo]);
  // A LESSON of a split game opens its game, told which part to play.
  const lesson = GAME_LESSON_BY_ID.get(gameId);
  const baseId = lesson?.game ?? gameId;
  const Game = GAME_COMPONENTS[baseId];
  const steps = howToPlayFor(baseId, lesson?.key);
  const title = GAMES.find((g) => g.id === gameId)?.title;
  // the painted start menu, for a lesson whose course has one
  const menu = useMemo(() => menuPlaceFor(gameId, title), [gameId, title]);
  // Keyed by game id, so opening another game shows its own card again.
  const [startedId, setStartedId] = useState<string | null>(null);
  const start = useCallback(() => setStartedId(gameId), [gameId]);
  // A lesson opens on its game's home screen and gets the card from that
  // screen's Play (LESSON_HOME_GAMES); a lesson whose game does not do that
  // yet gets the card first, before the game mounts.
  const lessonHome = !!lesson && LESSON_HOME_GAMES.has(baseId);
  const gated = lesson ? lessonHome : GATED_GAMES.has(baseId);
  const started = gated || startedId === gameId || !steps;

  return (
    <div
      className={cn(
        "pl-shell font-rounded relative h-full w-full overflow-hidden bg-white antialiased",
        className
      )}
    >
      {Game ? (
        started ? (
          <HowToPlayProvider
            gameId={baseId}
            title={title}
            shown={!!lesson && !lessonHome}
            lessonKey={lesson?.key}
          >
            <LibraryPageProvider on={libraryPage}>
              <GameLessonProvider lesson={lesson?.key}>
                <GameFinishProvider onFinish={onFinish}>
                  {/* the shared pictures paint themselves in every game but the
                      few that keep their own look */}
                  <PaintedArt value={!UNPAINTED_GAMES.has(baseId)}>
                    <GameErrorBoundary>
                      <Suspense fallback={<GameLoading />}>
                        <PlaceMenuProvider menu={menu}>
                          <Game />
                        </PlaceMenuProvider>
                      </Suspense>
                    </GameErrorBoundary>
                  </PaintedArt>
                </GameFinishProvider>
              </GameLessonProvider>
            </LibraryPageProvider>
          </HowToPlayProvider>
        ) : (
          <HowToPlay gameTitle={title} steps={steps} onPlay={start} onClose={start} />
        )
      ) : (
        <GameMissing />
      )}
    </div>
  );
}

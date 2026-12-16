"use client";

/**
 * GAME SCENE ICONS, built from the games' OWN art — the portal card shows a
 * miniature of the real game world, not a symbol of it. The shark on the
 * card IS the game's shark; the chef's pot IS the pot; the dino IS Toro.
 * That is what makes the cards read as the finished product: the child
 * recognises the exact friend they will meet inside.
 *
 * Composition rules shared by every icon (the system):
 *   - a rounded square diorama (rounded-[22%], overflow hidden);
 *   - the game's real backdrop or a gradient in its world colours;
 *   - ONE hero from the game's art, large, off-centre;
 *   - the LETTER the game teaches, on the game's own surface (card, bubble,
 *     tile, magnet), because letters are the product;
 *   - one interaction cue at most (the shared pointing hand or a dotted
 *     route) — the cue tells the mechanic;
 *   - no ambient animation: cards must sit still in a grid.
 */

import type { ReactNode } from "react";
import { GAME_LESSONS } from "@/constants/gameLessons";
import { OnOffIcon } from "@games/on-off/components/OnOffIcon";
import { SortTwoWaysIcon } from "@games/sort-two-ways/components/SortTwoWaysIcon";
import { NumberGroupsIcon } from "@games/number-groups/components/NumberGroupsIcon";
import { NumberHuntIcon } from "@games/number-hunt/components/NumberHuntIcon";
import { SockCaseIcon } from "@games/sock-case/components/SockCaseIcon";
import { PhonicsShowIcon } from "@games/phonics-show/components/PhonicsShowIcon";
import { SoundShowIcon } from "@games/sound-show/components/SoundShowIcon";
import { OddSoundIcon } from "@games/odd-sound/components/OddSoundIcon";
import { DrumBeatsIcon } from "@games/drum-beats/components/DrumBeatsIcon";
import { BurjLiftIcon } from "@games/burj-lift/components/BurjLiftIcon";
import { TallestTowerIcon } from "@games/burj-towers/components/TallestTowerIcon";
import { PlaneSeatsIcon } from "@games/plane-seats/components/PlaneSeatsIcon";
import { PlaneTripIcon } from "@games/plane-trip/components/PlaneTripIcon";
import { PlaneSnacksIcon } from "@games/plane-snacks/components/PlaneSnacksIcon";
import { RhymeOrNotIcon } from "@games/rhyme-or-not/components/RhymeOrNotIcon";
import { RhymeMatchIcon } from "@games/rhyme-match/components/RhymeMatchIcon";
import { RhymeFamiliesIcon } from "@games/rhyme-families/components/RhymeFamiliesIcon";
import { RhymeRocketIcon } from "@games/rhyme-rocket/components/RhymeRocketIcon";
import { SillySandwichIcon } from "@games/silly-sandwich/components/SillySandwichIcon";
import { RhymeDetectiveIcon } from "@games/rhyme-detective/components/RhymeDetectiveIcon";
import { FinishSongIcon } from "@games/finish-song/components/FinishSongIcon";
import { MagicHatIcon } from "@games/magic-hat/components/MagicHatIcon";
import { RhymeTrainIcon } from "@games/rhyme-train/components/RhymeTrainIcon";
import {
  ShapeCircleIcon,
  ShapeSquareIcon,
  ShapeTriangleIcon,
  ShapeRectangleIcon,
  ShapeStarIcon,
} from "@shared/kits/shape-lesson/series";
import {
  WordsAnimalsIcon,
  WordsFoodIcon,
  WordsHomeIcon,
  WordsOutIcon,
  WordsBodyIcon,
} from "@shared/kits/word-lesson/series";
import {
  WordBuilderAIcon,
  WordBuilderEIcon,
  WordBuilderIIcon,
  WordBuilderOIcon,
  WordBuilderUIcon,
} from "@shared/kits/word-builder/series";
import {
  RainbowWordsRedIcon,
  RainbowWordsOrangeIcon,
  RainbowWordsYellowIcon,
  RainbowWordsGreenIcon,
  RainbowWordsBlueIcon,
  RainbowWordsIndigoIcon,
  RainbowWordsVioletIcon,
} from "@shared/kits/rainbow-words/series";
import {
  OurWorldAnimalsIcon,
  OurWorldSeaIcon,
  OurWorldRoadIcon,
  OurWorldFoodIcon,
  OurWorldPlayIcon,
  OurWorldBodyIcon,
} from "@shared/kits/our-world/series";
import {
  StickerStudioGardenIcon,
  StickerStudioSpaceIcon,
  StickerStudioFarmIcon,
  StickerStudioParkIcon,
  StickerStudioStreetIcon,
  StickerStudioPartyIcon,
} from "@shared/kits/sticker-studio/series";
import { TryItFloatIcon, TryItRollIcon } from "@shared/kits/try-it/series";
import { FeedMeFarmIcon, FeedMeJungleIcon, FeedMeWildIcon } from "@shared/kits/feed-me/series";
import {
  GoesTogetherWeatherIcon,
  GoesTogetherHomesIcon,
  GoesTogetherThingsIcon,
} from "@shared/kits/goes-together/series";
import {
  BigSmallAnimalsIcon,
  BigSmallFoodIcon,
  BigSmallToysIcon,
} from "@shared/kits/big-small/series";
import {
  PeekABooGardenIcon,
  PeekABooHomeIcon,
  PeekABooFarmIcon,
} from "@shared/kits/peek-a-boo/series";
import { MakeItGardenIcon, MakeItSkyIcon, MakeItPartyIcon } from "@shared/kits/make-it/series";
import { ColoursRoadIcon } from "@shared/kits/magic-colours/series";
import {
  MagicFillAliveIcon,
  MagicFillPatternsIcon,
  MagicFillSplashIcon,
} from "@games/magic-fill/components/MfMini";
import {
  PaintNumberDotsIcon,
  PaintNumberMosaicIcon,
  PaintNumberNumbersIcon,
} from "@games/paint-number/components/PnMini";
import { GlowMirrorIcon, GlowStampIcon, GlowTraceIcon } from "@games/glow-studio/components/GsMini";
import {
  BrushPainterDipIcon,
  BrushPainterMatchIcon,
  BrushPainterRainbowIcon,
  BrushPainterSparkleIcon,
} from "@games/brush-painter/components/BpMini";
import {
  MixGreenIcon,
  MixOrangeIcon,
  MixPinkIcon,
  MixPurpleIcon,
} from "@games/mix-paint/components/MxMini";
import {
  BrushStrokesCirclesIcon,
  BrushStrokesCurvesIcon,
  BrushStrokesLinesIcon,
  BrushStrokesZigzagsIcon,
} from "@games/brush-strokes/components/BsMini";
import {
  SortSpotKindIcon,
  SortSpotTypeIcon,
  SortSpotColourIcon,
  SortSpotOddIcon,
} from "@games/sort-spot/components/SsMini";
import {
  MeasureItTallIcon,
  MeasureItHeavyIcon,
  MeasureItBlocksIcon,
  MeasureItToolsIcon,
} from "@games/measure-it/components/MiMini";
import {
  LookCompareLargeIcon,
  LookCompareSameIcon,
  LookCompareLongIcon,
} from "@games/look-compare/components/LcMini";
import {
  ColoursSeaIcon,
  ColoursSkyIcon,
  ColoursSpaceIcon,
  ColoursEmergencyIcon,
  ColoursBuildIcon,
} from "@shared/kits/magic-colours/series";
import { FruitEasyIcon, FruitTrickyIcon } from "@shared/kits/fruit-puzzles/series";
import { WhatsInsideIcon } from "@games/whats-inside/components/WhatsInsideIcon";
import { AnimalRepairIcon } from "@games/animal-repair/components/AnimalRepairIcon";
import { CarGarageIcon } from "@games/car-garage/components/CarGarageIcon";
import { FeedTheFishIcon } from "@games/feed-the-fish/components/FeedTheFishIcon";
import { BirthdayPartyIcon } from "@games/birthday-party/components/BirthdayPartyIcon";
import { RocketCountdownIcon } from "@games/rocket-countdown/components/RocketCountdownIcon";
import { ShadowMatchIcon } from "@games/shadow-match/components/ShadowMatchIcon";
import { SillyRobotIcon } from "@games/silly-robot/components/SillyRobotIcon";
import { NumberTrainIcon } from "@games/number-train/components/NumberTrainIcon";
import { TinyToyShopIcon } from "@games/tiny-toy-shop/components/TinyToyShopIcon";
import {
  BrickBuildStepsIcon,
  BrickCountSortIcon,
  BrickLabIcon,
  BrickPatternWallIcon,
  BrickSpellWordsIcon,
  BrickPlusTowerIcon,
  BrickFirstSoundIcon,
  BrickAbcTowerIcon,
} from "@games/brick-lab/components/BrickIcons";
import { LetterTracingIcon } from "@games/letter-tracing/components/LetterTracingIcon";
import { JungleSpyIcon } from "@games/jungle-spy/components/JungleSpyIcon";
import { LetterHuntIcon } from "@games/letter-hunt/components/LetterHuntIcon";
import { MagnetMatchIcon } from "@games/magnet-match/components/MagnetMatchIcon";
import { DinoDigIcon } from "@games/dino-dig/components/DinoDigIcon";
import { FeedTheSharkIcon } from "@games/feed-the-shark/components/FeedTheSharkIcon";
import { SpaceLettersIcon } from "@games/space-letters/components/SpaceLettersIcon";
import { OceanAbcIcon } from "@games/ocean-abc/components/OceanAbcIcon";
import { OceanHuntIcon } from "@games/ocean-hunt/components/OceanHuntIcon";
import { PirateMatchIcon } from "@games/pirate-match/components/PirateMatchIcon";
import { DoorCountIcon } from "@games/door-count/components/DoorCountIcon";
import { NumberMatchIcon } from "@games/number-match/components/NumberMatchIcon";
import { ShapeMatchIcon } from "@games/shape-match/components/ShapeMatchIcon";
import { NumberSafariIcon } from "@games/number-safari/components/NumberSafariIcon";
import { CvcMatchIcon } from "@games/cvc-match/components/CvcMatchIcon";
import { SortItIcon } from "@games/sort-it/components/SortItIcon";
import { BlendReadIcon } from "@games/blend-read/components/BlendReadIcon";
import { WordQuizIcon } from "@games/word-quiz/components/WordQuizIcon";
import { MathMazeIcon } from "@games/math-maze/components/MathMazeIcon";
import { FoodSortIcon } from "@games/food-sort/components/FoodSortIcon";
import { FindTheMouseIcon } from "@games/find-the-mouse/components/FindTheMouseIcon";
import { JigsawFunIcon } from "@games/jigsaw-fun/components/JigsawFunIcon";
import { TangramTownIcon } from "@games/tangram-town/components/TangramTownIcon";
import { PondNumbersIcon } from "@games/pond-numbers/components/PondNumbersIcon";
import { SesameActivitiesIcon } from "@games/sesame-activities/components/SesameActivitiesIcon";
import { ColorShapeFriendsIcon } from "@games/color-shape-friends/components/ColorShapeFriendsIcon";

/** id → scene, for the portal card. */
const WHOLE_GAME_ICONS: Record<string, () => ReactNode> = {
  "letter-tracing": LetterTracingIcon,
  "jungle-spy": JungleSpyIcon,
  "letter-hunt": LetterHuntIcon,
  "magnet-match": MagnetMatchIcon,
  "dino-dig": DinoDigIcon,
  "feed-the-shark": FeedTheSharkIcon,
  "space-letters": SpaceLettersIcon,
  "ocean-abc": OceanAbcIcon,
  "ocean-hunt": OceanHuntIcon,
  "pirate-match": PirateMatchIcon,
  "door-count": DoorCountIcon,
  "number-match": NumberMatchIcon,
  "shape-match": ShapeMatchIcon,
  "blend-read": BlendReadIcon,
  "number-safari": NumberSafariIcon,
  "cvc-match": CvcMatchIcon,
  "sort-it": SortItIcon,
  "word-quiz": WordQuizIcon,
  "phonics-show": PhonicsShowIcon,
  "sound-show": SoundShowIcon,
  "odd-sound": OddSoundIcon,
  "drum-beats": DrumBeatsIcon,
  "burj-lift": BurjLiftIcon,
  "burj-towers": TallestTowerIcon,
  "plane-seats": PlaneSeatsIcon,
  "plane-trip": PlaneTripIcon,
  "plane-snacks": PlaneSnacksIcon,
  "rhyme-or-not": RhymeOrNotIcon,
  "rhyme-match": RhymeMatchIcon,
  "rhyme-families": RhymeFamiliesIcon,
  "rhyme-rocket": RhymeRocketIcon,
  "silly-sandwich": SillySandwichIcon,
  "rhyme-detective": RhymeDetectiveIcon,
  "finish-song": FinishSongIcon,
  "magic-hat": MagicHatIcon,
  "rhyme-train": RhymeTrainIcon,
  "shape-circle": ShapeCircleIcon,
  "shape-square": ShapeSquareIcon,
  "shape-triangle": ShapeTriangleIcon,
  "shape-rectangle": ShapeRectangleIcon,
  "shape-star": ShapeStarIcon,
  "words-animals": WordsAnimalsIcon,
  "words-food": WordsFoodIcon,
  "words-home": WordsHomeIcon,
  "words-out": WordsOutIcon,
  "words-body": WordsBodyIcon,
  "word-builder-a": WordBuilderAIcon,
  "word-builder-e": WordBuilderEIcon,
  "word-builder-i": WordBuilderIIcon,
  "word-builder-o": WordBuilderOIcon,
  "word-builder-u": WordBuilderUIcon,
  "rainbow-words-red": RainbowWordsRedIcon,
  "rainbow-words-orange": RainbowWordsOrangeIcon,
  "rainbow-words-yellow": RainbowWordsYellowIcon,
  "rainbow-words-green": RainbowWordsGreenIcon,
  "rainbow-words-blue": RainbowWordsBlueIcon,
  "rainbow-words-indigo": RainbowWordsIndigoIcon,
  "rainbow-words-violet": RainbowWordsVioletIcon,
  "our-world-animals": OurWorldAnimalsIcon,
  "our-world-sea": OurWorldSeaIcon,
  "our-world-road": OurWorldRoadIcon,
  "our-world-food": OurWorldFoodIcon,
  "our-world-play": OurWorldPlayIcon,
  "our-world-body": OurWorldBodyIcon,
  "sticker-studio-garden": StickerStudioGardenIcon,
  "sticker-studio-space": StickerStudioSpaceIcon,
  "sticker-studio-farm": StickerStudioFarmIcon,
  "sticker-studio-park": StickerStudioParkIcon,
  "sticker-studio-street": StickerStudioStreetIcon,
  "sticker-studio-party": StickerStudioPartyIcon,
  "try-it-float": TryItFloatIcon,
  "try-it-roll": TryItRollIcon,
  "feed-me-farm": FeedMeFarmIcon,
  "feed-me-jungle": FeedMeJungleIcon,
  "feed-me-wild": FeedMeWildIcon,
  "goes-together-weather": GoesTogetherWeatherIcon,
  "goes-together-homes": GoesTogetherHomesIcon,
  "goes-together-things": GoesTogetherThingsIcon,
  "big-small-animals": BigSmallAnimalsIcon,
  "big-small-food": BigSmallFoodIcon,
  "big-small-toys": BigSmallToysIcon,
  "peek-a-boo-garden": PeekABooGardenIcon,
  "peek-a-boo-home": PeekABooHomeIcon,
  "peek-a-boo-farm": PeekABooFarmIcon,
  "make-it-garden": MakeItGardenIcon,
  "make-it-sky": MakeItSkyIcon,
  "make-it-party": MakeItPartyIcon,
  "colours-road": ColoursRoadIcon,
  // the painting lessons each have their own card (their games are hidden)
  "magic-fill-splash": MagicFillSplashIcon,
  "magic-fill-patterns": MagicFillPatternsIcon,
  "magic-fill-alive": MagicFillAliveIcon,
  "paint-number-dots": PaintNumberDotsIcon,
  "paint-number-numbers": PaintNumberNumbersIcon,
  "paint-number-mosaic": PaintNumberMosaicIcon,
  "glow-studio-trace": GlowTraceIcon,
  "glow-studio-mirror": GlowMirrorIcon,
  "glow-studio-stamp": GlowStampIcon,
  "brush-painter-dip": BrushPainterDipIcon,
  "brush-painter-match": BrushPainterMatchIcon,
  "brush-painter-rainbow": BrushPainterRainbowIcon,
  "brush-painter-sparkle": BrushPainterSparkleIcon,
  "mix-paint-orange": MixOrangeIcon,
  "mix-paint-green": MixGreenIcon,
  "mix-paint-purple": MixPurpleIcon,
  "mix-paint-pink": MixPinkIcon,
  "brush-strokes-lines": BrushStrokesLinesIcon,
  "brush-strokes-curves": BrushStrokesCurvesIcon,
  "brush-strokes-zigzags": BrushStrokesZigzagsIcon,
  "brush-strokes-circles": BrushStrokesCirclesIcon,
  "sort-spot-kind": SortSpotKindIcon,
  "sort-spot-type": SortSpotTypeIcon,
  "sort-spot-colour": SortSpotColourIcon,
  "sort-spot-odd": SortSpotOddIcon,
  "measure-it-tall": MeasureItTallIcon,
  "measure-it-heavy": MeasureItHeavyIcon,
  "measure-it-blocks": MeasureItBlocksIcon,
  "measure-it-tools": MeasureItToolsIcon,
  "look-compare-large": LookCompareLargeIcon,
  "look-compare-same": LookCompareSameIcon,
  "look-compare-long": LookCompareLongIcon,
  "colours-sea": ColoursSeaIcon,
  "colours-sky": ColoursSkyIcon,
  "colours-space": ColoursSpaceIcon,
  "colours-emergency": ColoursEmergencyIcon,
  "colours-build": ColoursBuildIcon,
  "fruit-easy": FruitEasyIcon,
  "fruit-tricky": FruitTrickyIcon,
  "math-maze": MathMazeIcon,
  "food-sort": FoodSortIcon,
  "find-the-mouse": FindTheMouseIcon,
  "pond-numbers": PondNumbersIcon,
  "jigsaw-fun": JigsawFunIcon,
  "tangram-town": TangramTownIcon,
  "sesame-activities": SesameActivitiesIcon,
  "color-shape-friends": ColorShapeFriendsIcon,
  "on-off": OnOffIcon,
  "sort-two-ways": SortTwoWaysIcon,
  "number-groups": NumberGroupsIcon,
  "number-hunt": NumberHuntIcon,
  "brick-lab": BrickLabIcon,
  "brick-count-sort": BrickCountSortIcon,
  "brick-build-steps": BrickBuildStepsIcon,
  "brick-pattern-wall": BrickPatternWallIcon,
  "brick-spell-words": BrickSpellWordsIcon,
  "brick-plus-tower": BrickPlusTowerIcon,
  "sock-case": SockCaseIcon,
  "whats-inside": WhatsInsideIcon,
  "animal-repair": AnimalRepairIcon,
  "car-garage": CarGarageIcon,
  "feed-the-fish": FeedTheFishIcon,
  "birthday-party": BirthdayPartyIcon,
  "rocket-countdown": RocketCountdownIcon,
  "shadow-match": ShadowMatchIcon,
  "silly-robot": SillyRobotIcon,
  "number-train": NumberTrainIcon,
  "tiny-toy-shop": TinyToyShopIcon,
  "brick-first-sound": BrickFirstSoundIcon,
  "brick-abc-tower": BrickAbcTowerIcon,
};

/** Every game's icon; a LESSON of a split game wears its game's icon. */
export const GAME_SCENE_ICONS: Record<string, () => ReactNode> = {
  ...WHOLE_GAME_ICONS,
  ...Object.fromEntries(
    GAME_LESSONS.flatMap((l) =>
      WHOLE_GAME_ICONS[l.game] ? [[l.id, WHOLE_GAME_ICONS[l.game]] as const] : []
    )
  ),
};

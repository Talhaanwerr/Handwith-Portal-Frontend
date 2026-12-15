"use client";

import { LessonIcon } from "@shared/kits/word-lesson/components/WordLesson";
import { LESSON as LESSON_ANIMALS } from "@shared/kits/word-lesson/lessons/words-animals";
import { LESSON as LESSON_FOOD } from "@shared/kits/word-lesson/lessons/words-food";
import { LESSON as LESSON_HOME } from "@shared/kits/word-lesson/lessons/words-home";
import { LESSON as LESSON_OUT } from "@shared/kits/word-lesson/lessons/words-out";
import { LESSON as LESSON_BODY } from "@shared/kits/word-lesson/lessons/words-body";

import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import { WordLessonShell, makeLesson } from "@shared/kits/word-lesson/components/WordLesson";
import {
  LESSON_MODULES,
  lessonRounds,
  type Lesson,
} from "@shared/kits/word-lesson/constants/lesson";

/** One lesson (its data in lessons/) as its own Library game. */
function makeWordsGame(lesson: Lesson, storeKey: string) {
  const useStore = createModuleStore(storeKey, LESSON_MODULES, lessonRounds(lesson));
  const kit = makeLesson(lesson);
  function WordsGame() {
    const store = useStore();
    return <WordLessonShell lesson={lesson} store={store} kit={kit} />;
  }
  return WordsGame;
}

/**
 * WORD-LESSON — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const WordsAnimalsGame = makeWordsGame(LESSON_ANIMALS, "words-animals-progress");
export const WordsAnimalsIcon = () => (
  <LessonIcon sky="#9FD9F7" floor="#7CC35E" edge="#A8323A" words={["cow", "duck"]} />
);
export const WordsFoodGame = makeWordsGame(LESSON_FOOD, "words-food-progress");
export const WordsFoodIcon = () => (
  <LessonIcon sky="#FFE6A6" floor="#C9813F" edge="#C46A12" words={["apple", "banana"]} />
);
export const WordsHomeGame = makeWordsGame(LESSON_HOME, "words-home-progress");
export const WordsHomeIcon = () => (
  <LessonIcon sky="#BFE7E1" floor="#E3AE72" edge="#1F8074" words={["chair", "cup"]} />
);
export const WordsOutGame = makeWordsGame(LESSON_OUT, "words-out-progress");
export const WordsOutIcon = () => (
  <LessonIcon sky="#9ED8F7" floor="#5D6475" edge="#2A66A8" words={["bus", "tree"]} />
);
export const WordsBodyGame = makeWordsGame(LESSON_BODY, "words-body-progress");
export const WordsBodyIcon = () => (
  <LessonIcon sky="#FAD3E0" floor="#D7B9F0" edge="#7A43C2" words={["hat", "shoe"]} />
);

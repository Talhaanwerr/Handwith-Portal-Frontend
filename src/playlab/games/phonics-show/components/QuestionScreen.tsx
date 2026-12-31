"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FriendStand } from "@shared/art/FriendStand";
import { LitSign, ShowPicture, ShowStage } from "@shared/kits/show/components/ShowStage";
import { ShowGuideBar, ShowHand, lineText } from "@shared/kits/show/components/ShowGuide";
import { QUESTIONS, TOTAL_QUESTIONS, answerOf } from "@shared/art/phonics-show/questions";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { useAfterVoice } from "@shared/hooks/useAfterVoice";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { wordClip } from "@shared/audio/wordClips";
import { cheerFor } from "@shared/audio/cheers";
import { clipText, playClip, playSequence, sayAfter } from "@shared/audio/voice";
import { playClickSound, playCorrectSound, playIncorrectSound } from "@shared/audio/sfx";

/** How long a question can sit unanswered before the ask is said again. */
const NUDGE_MS = 8000;
/** The ask, recorded once: "Can you click the starting sound of" + the word. */
const ASK = "instr-click-starting-sound";

interface QuestionScreenProps {
  index: number;
  onSolved: (firstTap: boolean) => void;
  onBack: () => void;
  onExitPortal: () => void;
}

/**
 * ONE QUESTION — the picture on the lit sign, three letters on the stage.
 *
 * The picture arrives with the ask — "Sun. Can you click the starting
 * sound of sun?" — and tapping the picture says the word again. A RIGHT
 * letter goes green, a big tick lands on the sign and the
 * letter's sound and the word are said ("s… sun!") with a cheer; the next
 * picture waits until all of that has been heard. A WRONG letter says its
 * own sound, turns red, shakes and is crossed out, then "Try again!" — the
 * child hears why it was wrong and picks again; a crossed-out letter can't
 * be picked twice. Only a right FIRST tap counts towards the stars.
 *
 * The guide bar at the top shows the progress and the line being said; once
 * the ask has been heard, the teaching hand taps the right letter — at once
 * the first time in the game, after 10 s without a touch every time after.
 */
export function QuestionScreen({ index, onSolved, onBack, onExitPortal }: QuestionScreenProps) {
  const question = QUESTIONS[index];
  const answer = answerOf(question);
  const said = wordClip(question.word);
  const [chosen, setChosen] = useState<string | null>(null);
  const [wrong, setWrong] = useState<readonly string[]>([]);
  /** The question whose ask has been said (or cut short by a tap): the hand's clock runs from here. */
  const [askedFor, setAskedFor] = useState<number | null>(null);
  /** The bar's line, once something other than the ask has been said for this question. */
  const [line, setLine] = useState<{ index: number; text: string } | null>(null);
  const missed = useRef(false);
  const screenRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const { thenAfter } = useAfterVoice();

  // the ask on the bar: "sun — Can you click the starting sound of sun?",
  // the words of the parts said, never the sound that answers it
  const word = said ? clipText(said) : question.word;
  const askText = `${word} — ${clipText(ASK)} ${word}?`;
  const barText = line?.index === index ? line.text : askText;

  // the picture arrives with the ask: "Sun. Can you click the starting sound
  // of sun?" — the word, the line, the word again. Never the sound itself at
  // the end: that would say the answer before the child has found it.
  useEffect(() => {
    let live = true;
    const name = said ? [said] : [];
    const lines = [...name, ASK, ...name];
    const t = setTimeout(() => {
      void playSequence(lines, 250).then(() => {
        if (live) setAskedFor(index);
      });
    }, 350);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [index, said]);

  // a child still looking at the picture after a while gets the ask again
  useEffect(() => {
    if (chosen) return;
    const nudge = setTimeout(() => {
      setLine({ index, text: `${clipText(ASK)} ${word}?` });
      void sayAfter(ASK);
      if (said) void sayAfter(said);
    }, NUDGE_MS);
    return () => clearTimeout(nudge);
  }, [index, chosen, wrong, said, word]);

  // the teaching hand taps the right letter for a child who is waiting
  const handKey = `${index}-${wrong.length}`;
  const idle = useIdleHand(askedFor === index && !chosen, handKey);

  const pick = useCallback(
    (letter: string) => {
      if (chosen || wrong.includes(letter)) return; // turning over, or already tried
      if (letter !== answer) {
        missed.current = true;
        setWrong((w) => [...w, letter]);
        playIncorrectSound();
        const missLine = [`phonics-${letter}`, "instr-try-again"];
        setLine({ index, text: lineText(missLine) });
        void playSequence(missLine, 200);
        return;
      }
      setChosen(letter);
      playCorrectSound();
      const firstTap = !missed.current;
      const rightLine = [`phonics-${letter}`, ...(said ? [said] : []), cheerFor(index + 7)];
      setLine({ index, text: lineText(rightLine) });
      thenAfter(rightLine, () => {
        setChosen(null);
        setWrong([]);
        missed.current = false;
        onSolved(firstTap);
      });
    },
    [chosen, wrong, answer, said, index, thenAfter, onSolved, setChosen, setWrong, setLine]
  );

  return (
    <div className="pgs-screen" ref={screenRef}>
      <ShowStage />
      <FriendStand who="yaya" cheer={chosen !== null} />

      <NavPillButton
        label="Back"
        ariaLabel="Back to the Phonics Game Show home"
        tone="plum"
        surface="strong"
        pinned
        onClick={() => {
          playClickSound();
          onBack();
        }}
      />

      <button
        type="button"
        className="pgs-leave pl-exit-pill font-rounded font-black"
        onClick={() => {
          playClickSound();
          onExitPortal();
        }}
        aria-label="Back to the game portal"
      >
        Back to Games
      </button>

      {/* the guide bar sits BETWEEN the two pinned pills, at the top centre */}
      <ShowGuideBar index={index} total={TOTAL_QUESTIONS} solved={chosen !== null} text={barText} />

      <motion.div
        className="pgs-board"
        key={index}
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.26, ease: "easeOut" }}
      >
        <LitSign className="pgs-sign--question">
          <button
            type="button"
            className="pgs-picture"
            onClick={() => {
              playClickSound();
              if (said) void playClip(said);
            }}
            aria-label={`Hear the word ${question.word} again`}
          >
            <ShowPicture word={question.word} />
          </button>
          <AnimatePresence>
            {chosen && (
              <motion.span
                className="pgs-tick"
                aria-hidden="true"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 320, damping: 16 }}
              />
            )}
          </AnimatePresence>
        </LitSign>

        <ul className="pgs-options">
          {question.options.map((letter) => (
            <li key={letter}>
              <button
                ref={letter === answer ? answerRef : undefined}
                type="button"
                className={`pgs-option font-rounded font-black ${
                  chosen === letter ? "pgs-option--chosen" : ""
                } ${wrong.includes(letter) ? "pgs-option--wrong" : ""}`}
                onClick={() => pick(letter)}
                disabled={chosen !== null || wrong.includes(letter)}
                aria-label={wrong.includes(letter) ? `${letter}, not this one` : letter}
              >
                {letter}
              </button>
            </li>
          ))}
        </ul>
      </motion.div>

      <ShowHand show={idle} resetKey={handKey} root={screenRef} target={answerRef} />
    </div>
  );
}

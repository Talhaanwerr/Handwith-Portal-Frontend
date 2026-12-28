"use client";

/**
 * Wood UI — the premium "storybook" control kit: cream faces in a warm wooden
 * ring, a frosted star bar, a prompt card with a character, number tiles that
 * light up right or wrong, a glow ring, a painted cross and sparkles.
 *
 * Every size is in `--wu` (1% of the scene's height, capped by its width), so
 * a scene sized by `WoodScene` scales the whole kit with it. Styles live in
 * `styles/wood-ui.css` under the `wu-` prefix.
 */
import type { CSSProperties, ReactNode } from "react";

import { unit } from "@shared/utils/hash";

/** A 16:9-ish stage that owns the `--wu` unit. Children are positioned inside it. */
export function WoodScene({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`wu-scene ${className}`}>{children}</div>;
}

// ---------------- icons ----------------

type IconName = "back" | "sound" | "mute" | "replay" | "play";

function Icon({ name }: { name: IconName }) {
  const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 3.4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  return (
    <svg className="wu-icon" viewBox="0 0 32 32" aria-hidden>
      {name === "back" && (
        <>
          <path d="M27 16H8" {...stroke} />
          <path d="M15 8 7 16l8 8" {...stroke} />
        </>
      )}
      {(name === "sound" || name === "mute") && (
        <>
          <path
            d="M5 12.5h5l7-6v19l-7-6H5z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {name === "sound" ? (
            <>
              <path d="M21.5 11.5a6.5 6.5 0 0 1 0 9" {...stroke} strokeWidth={2.8} />
              <path d="M24.5 8a11 11 0 0 1 0 16" {...stroke} strokeWidth={2.8} />
            </>
          ) : (
            <path d="m21 12 7 8m0-8-7 8" {...stroke} strokeWidth={2.8} />
          )}
        </>
      )}
      {name === "play" && (
        <path
          d="M10 6.5v19L25.5 16z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      )}
      {name === "replay" && (
        <>
          <path d="M25 16a9 9 0 1 1-3-6.7" {...stroke} />
          <path d="M23 4v6h-6" {...stroke} />
        </>
      )}
    </svg>
  );
}

// ---------------- buttons ----------------

type WoodButtonProps = {
  icon?: IconName;
  label?: string;
  ariaLabel?: string;
  onClick?: () => void;
  tone?: "cream" | "green";
  style?: CSSProperties;
  className?: string;
};

/** A cream button in a wooden ring: round with an icon, a pill with a label. Presses down on tap. */
export function WoodButton({
  icon,
  label,
  ariaLabel,
  onClick,
  tone = "cream",
  style,
  className = "",
}: WoodButtonProps) {
  const shape = label ? "wu-btn--pill" : "wu-btn--round";
  return (
    <button
      type="button"
      className={`wu-btn ${shape} wu-btn--${tone} ${className}`}
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      style={style}
    >
      <span className="wu-btn-face">
        {icon && <Icon name={icon} />}
        {label && <span className="wu-btn-label">{label}</span>}
      </span>
    </button>
  );
}

// ---------------- star bar ----------------

/** One star of the kit: gold when earned, pale blue when not. Sized by its container. */
export function StarShape({ lit }: { lit: boolean }) {
  const d = "M16 2.6l3.9 8.1 8.9 1.2-6.5 6.2 1.6 8.8L16 22.7l-7.9 4.2 1.6-8.8-6.5-6.2 8.9-1.2z";
  return (
    <svg className={`wu-star ${lit ? "wu-star--lit" : ""}`} viewBox="0 0 32 30" aria-hidden>
      <defs>
        <linearGradient id="wu-star-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE57A" />
          <stop offset=".55" stopColor="#FFC21F" />
          <stop offset="1" stopColor="#F29A00" />
        </linearGradient>
        <linearGradient id="wu-star-off" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D9EAF7" />
          <stop offset="1" stopColor="#A9C8E2" />
        </linearGradient>
      </defs>
      <path
        d={d}
        fill={lit ? "url(#wu-star-gold)" : "url(#wu-star-off)"}
        stroke={lit ? "#E08A00" : "#9DBBD6"}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      {lit && (
        <path
          d="M11.2 11.6l3.4-.5 1.4-2.9"
          fill="none"
          stroke="#FFF6C8"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

/** Progress as stars in a frosted capsule. */
export function StarBar({ total, done }: { total: number; done: number }) {
  return (
    <div className="wu-starbar" role="img" aria-label={`${done} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <StarShape key={i} lit={i < done} />
      ))}
    </div>
  );
}

// ---------------- prompt card ----------------

/** The task, said by a character: a portrait breaking out of a white card. */
export function PromptCard({
  portrait,
  title,
  subtitle,
}: {
  portrait?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
}) {
  return (
    <div className={`wu-prompt ${portrait ? "wu-prompt--with-face" : ""}`}>
      {portrait && <div className="wu-prompt-face">{portrait}</div>}
      <div className="wu-prompt-text">
        <div className="wu-prompt-title">{title}</div>
        {subtitle && <div className="wu-prompt-sub">{subtitle}</div>}
      </div>
    </div>
  );
}

// ---------------- number tile ----------------

export type TileState = "idle" | "right" | "wrong";

/** The tile's look alone — for a tile that is not a button (in a slot, carried). */
export function TileFace({
  n,
  state = "idle",
  className = "",
}: {
  n: number;
  state?: TileState;
  className?: string;
}) {
  return (
    <span className={`wu-tile wu-tile--${state} ${className}`}>
      {state === "right" && <span className="wu-tile-halo" aria-hidden />}
      {state === "right" && <Burst seed={n} />}
      <span className="wu-tile-face">
        <span className="wu-tile-n">{n}</span>
      </span>
      {state === "right" && <Badge kind="tick" />}
      {state === "wrong" && <Badge kind="cross" />}
    </span>
  );
}

/** A chunky number tile in a wooden ring. Right: glows, a green tick, a burst. Wrong: a red cross. */
export function NumberTile({
  n,
  state = "idle",
  onClick,
  style,
}: {
  n: number;
  state?: TileState;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  return (
    <button
      type="button"
      className={`wu-tile wu-tile--${state}`}
      onClick={onClick}
      aria-label={`${n}`}
      style={style}
    >
      {state === "right" && <span className="wu-tile-halo" aria-hidden />}
      {state === "right" && <Burst seed={n} />}
      <span className="wu-tile-face">
        <span className="wu-tile-n">{n}</span>
      </span>
      {state === "right" && <Badge kind="tick" />}
      {state === "wrong" && <Badge kind="cross" />}
    </button>
  );
}

function Badge({ kind }: { kind: "tick" | "cross" }) {
  return (
    <span className={`wu-badge wu-badge--${kind}`} aria-hidden>
      <svg viewBox="0 0 24 24">
        {kind === "tick" ? (
          <path
            d="M5 12.5l4.5 4.5L19 7"
            fill="none"
            stroke="currentColor"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M6.5 6.5l11 11m0-11-11 11"
            fill="none"
            stroke="currentColor"
            strokeWidth={4}
            strokeLinecap="round"
          />
        )}
      </svg>
    </span>
  );
}

const BURST_COLOURS = ["#FF5C8A", "#FFC21F", "#3FD3A5", "#4BA3FF", "#9B6BFF", "#FF9A2E"];

/** Little coloured dashes flying out of a right answer. */
function Burst({ seed }: { seed: number }) {
  return (
    <span className="wu-burst" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * 360 + unit(seed * 17 + i) * 18;
        const len = 0.75 + unit(seed * 31 + i) * 0.5;
        return (
          <i
            key={i}
            style={
              {
                "--a": `${a}deg`,
                "--l": len,
                background: BURST_COLOURS[i % BURST_COLOURS.length],
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

// ---------------- wooden card ----------------

/** A panel in the kit's wooden ring with a cream face: a picker, a card, a panel. */
export function WoodCard({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span className={`wu-card ${className}`} style={style}>
      <span className="wu-card-face">{children}</span>
    </span>
  );
}

// ---------------- feedback marks ----------------

/** A soft golden ring under the right answer (an ellipse, to sit under a plate). */
export function GlowRing({ style }: { style?: CSSProperties }) {
  return <span className="wu-glow" aria-hidden style={style} />;
}

/** A big painted red cross over a wrong choice. */
export function BigCross({ style }: { style?: CSSProperties }) {
  return (
    <svg className="wu-cross" viewBox="0 0 100 100" aria-hidden style={style}>
      <defs>
        <linearGradient id="wu-cross-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF6B6B" />
          <stop offset="1" stopColor="#E0333B" />
        </linearGradient>
      </defs>
      <path
        d="M18 18 82 82M82 18 18 82"
        stroke="#B3202A"
        strokeWidth={22}
        strokeLinecap="round"
        transform="translate(0 2.5)"
      />
      <path
        d="M18 18 82 82M82 18 18 82"
        stroke="url(#wu-cross-red)"
        strokeWidth={18}
        strokeLinecap="round"
      />
      <path
        d="M22 20 40 38M78 20 60 38"
        stroke="#FFB3B3"
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.7}
      />
    </svg>
  );
}

/** Four-point twinkles scattered over an area; positions come from the seed, never random. */
export function Sparkles({
  count = 6,
  seed = 1,
  style,
}: {
  count?: number;
  seed?: number;
  style?: CSSProperties;
}) {
  return (
    <span className="wu-sparkles" aria-hidden style={style}>
      {Array.from({ length: count }, (_, i) => {
        const x = unit(seed * 13 + i * 7) * 100;
        const y = unit(seed * 29 + i * 11) * 100;
        const s = 0.6 + unit(seed * 41 + i) * 0.8;
        return (
          <svg
            key={i}
            viewBox="0 0 20 20"
            style={
              {
                left: `${x}%`,
                top: `${y}%`,
                "--s": s,
                animationDelay: `${(i * 0.37) % 1.6}s`,
              } as CSSProperties
            }
          >
            <path
              d="M10 0C11 7 13 9 20 10 13 11 11 13 10 20 9 13 7 11 0 10 7 9 9 7 10 0Z"
              fill="#FFF7D1"
            />
          </svg>
        );
      })}
    </span>
  );
}

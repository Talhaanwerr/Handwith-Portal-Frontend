"use client";

import { Friend, type FriendName } from "@shared/art/Friend";

/**
 * A friend in the bottom-left corner of a game that has its own screen (the
 * ones on the shared `ng` stage pass theirs as `guide` instead). Put it right
 * after the game's background, inside the box the screen fills: the friend
 * stands behind the board and never takes a tap. The size, and the room each
 * game keeps, are in shared/styles/mushi-stand.css.
 */
export function FriendStand({ who, cheer }: { who: FriendName; cheer: boolean }) {
  return (
    <div className="mushi-stand" aria-hidden="true">
      <Friend who={who} cheer={cheer} />
    </div>
  );
}

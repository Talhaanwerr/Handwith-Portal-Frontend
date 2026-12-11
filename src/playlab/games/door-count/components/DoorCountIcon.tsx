"use client";

import { DoorLeaf, Item, Key } from "@shared/art/DoorArt";
import { cssVars } from "@shared/styles/cssVars";
import { Diorama, At, Hand } from "@shared/components/icons/IconParts";

/** One door of the corridor at card size, built from the game's own leaf so
 *  the card shows the exact door the child will meet. */
function CorridorDoor({
  leaf,
  panel,
  open = false,
  count = 0,
}: {
  leaf: string;
  panel: string;
  open?: boolean;
  count?: number;
}) {
  return (
    <div className="dcicon-door" style={cssVars({ "--dc-leaf": leaf, "--dc-panel": panel })}>
      <div className="dcicon-room">
        {count > 0 && (
          <div className="dcicon-things">
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className="dcicon-thing">
                <Item theme="apple" />
              </span>
            ))}
          </div>
        )}
        {/* shut: the whole leaf. open: the leaf swung back against the jamb */}
        <div className={open ? "dcicon-leaf dcicon-leaf--open" : "dcicon-leaf"}>
          {open ? null : <DoorLeaf />}
        </div>
      </div>
    </div>
  );
}

export function DoorCountIcon() {
  return (
    <Diorama className="dcicon-corridor">
      <At x={7} y={8} w={30} z={2}>
        <CorridorDoor leaf="#3FA33A" panel="#2E8A2A" open count={3} />
      </At>
      {/* and the one still shut beside it, because there are always doors */}
      <At x={40} y={8} w={30} z={2}>
        <CorridorDoor leaf="#E05A6E" panel="#C8455B" />
      </At>
      {/* the key the right answer wins, tipped out of the doorway */}
      <At x={73} y={6} w={18} z={3} r={18}>
        <Key />
      </At>
      {/* the knob that answers, with the hand about to turn it */}
      <At x={70} y={56} w={26} z={3}>
        <span className="dcicon-knob font-rounded font-black">3</span>
      </At>
      <At x={80} y={70} w={18} z={4}>
        <Hand />
      </At>
    </Diorama>
  );
}

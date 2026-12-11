import { PirateOcean, IslandMound, PalmTree } from "@shared/worlds/pirate/PirateOcean";
import { PirateShip } from "@shared/worlds/pirate/PirateShip";

/**
 * The world every Pirate Match screen sits in — COMPOSED from the shared
 * Pirate Theme, drawn in this game zero times: the layered ocean, a sandy
 * island with its palm on the right, sky above. Exactly the consumption the
 * theme was built for.
 */
export function PirateWorld({ ship = true }: { ship?: boolean }) {
  return (
    <div className="pm-world pointer-events-none absolute inset-0" aria-hidden="true">
      <PirateOcean />
      {/* the ship rides low in the left corner of every screen — the splash
          opts out because its own hero ship takes centre stage */}
      {ship && (
        <div className="pm-world-ship">
          <PirateShip />
        </div>
      )}
      <div className="pm-world-island">
        <IslandMound />
        <div className="pm-world-palm">
          <PalmTree />
        </div>
      </div>
    </div>
  );
}

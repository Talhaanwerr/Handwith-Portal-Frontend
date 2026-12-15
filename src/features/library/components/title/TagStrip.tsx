import type { TagGroup } from "../../title-content";
import { libEyebrow } from "../../theme";

/** The game's tags as one strip across the page, grouped like the admin forms, in lilac (the course-info colour). */
export function TagStrip({ groups }: { groups: TagGroup[] }) {
  if (groups.length === 0) return null;
  return (
    <section className="border-lib-ink/10 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl border-2 bg-white px-5 py-4 shadow-[0_3px_0_rgba(27,37,71,0.08)]">
      <h2 className={libEyebrow}>Tags</h2>
      {groups.map((group) => (
        <div key={group.label} className="flex flex-wrap items-center gap-1.5">
          <span className="text-lib-ink/70 mr-1 text-xs font-bold">{group.label}</span>
          {group.values.map((value) => (
            <span
              key={value}
              className="border-lib-lilac-deep bg-lib-lilac text-lib-ink rounded-full border-2 px-3 py-0.5 text-xs font-semibold"
            >
              {value}
            </span>
          ))}
        </div>
      ))}
    </section>
  );
}

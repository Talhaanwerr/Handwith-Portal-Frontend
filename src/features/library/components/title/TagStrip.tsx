import type { TagGroup } from "../../title-content";

/** The game's tags as one strip across the page, grouped like the admin forms. */
export function TagStrip({ groups }: { groups: TagGroup[] }) {
  if (groups.length === 0) return null;
  return (
    <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-stone-200 bg-white px-5 py-4">
      <h2 className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">Tags</h2>
      {groups.map((group) => (
        <div key={group.label} className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-stone-400">{group.label}</span>
          {group.values.map((value) => (
            <span
              key={value}
              className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700"
            >
              {value}
            </span>
          ))}
        </div>
      ))}
    </section>
  );
}

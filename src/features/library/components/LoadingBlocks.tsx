/**
 * The one loading animation for the whole site (Dec 16 2026): three toy blocks (orange,
 * mint, soft orange) hopping in turn over the word "Loading". `page` fills the page area
 * under the header (route loading screens); without it, it sits inline where a list or
 * panel is still on its way. CSS only (globals.css, .lib-loading*); still with reduced motion.
 */
export function LoadingBlocks({
  page = false,
  small = false,
}: {
  page?: boolean;
  small?: boolean;
}) {
  const body = (
    <div className={`flex flex-col items-center ${small ? "gap-3" : "gap-5"}`}>
      <div aria-hidden className={`flex items-end ${small ? "gap-2" : "gap-3"}`}>
        <span
          className={`lib-loading-block bg-[#ff7a1a] ${small ? "lib-loading-block--sm" : ""}`}
        />
        <span className={`lib-loading-block bg-lib-neon ${small ? "lib-loading-block--sm" : ""}`} />
        <span
          className={`lib-loading-block bg-[#ffb072] ${small ? "lib-loading-block--sm" : ""}`}
        />
      </div>
      <p className={`lib-loading-word ${small ? "text-[15px]!" : ""}`}>Loading</p>
    </div>
  );
  return (
    <div
      role="status"
      aria-label="Loading"
      className={page ? "lib-loading" : "grid place-items-center py-6"}
    >
      {body}
    </div>
  );
}

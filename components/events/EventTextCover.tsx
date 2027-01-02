/** Cover for an event without a photo: its name on an off-white card.
    Fills its positioned parent; the text scales with the cover's width.
    Colours are fixed, so it looks the same in light and dark mode. */
export function EventTextCover({ lead, accent }: { lead: string; accent: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 select-none bg-[#FAF7F2] [container-type:inline-size]">
      <div className="flex h-full flex-col items-center justify-center px-[6%] text-center">
        <span
          className="text-[10.5cqw] font-semibold leading-none tracking-tight text-[#1a0f33]"
          style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
        >
          {lead}
        </span>
        <span className="font-accent mt-[2cqw] text-[12cqw] leading-none" style={{ color: "#6d28d9" }}>
          {accent}
        </span>
      </div>
    </div>
  );
}

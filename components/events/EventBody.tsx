import type { ReactNode } from "react";

/** Turns **bold** into <strong>; everything else stays plain text */
function inline(text: string): ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    )
  );
}

/**
 * Renders the small Markdown subset used in content/events.ts:
 * ### / #### headings, "1." and "-" lists, **bold** and paragraphs.
 */
export function EventBody({ body }: { body: string }) {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushList = () => {
    if (!list) return;
    const { ordered, items } = list;
    const Tag = ordered ? "ol" : "ul";
    blocks.push(
      <Tag
        key={blocks.length}
        className={`${ordered ? "list-decimal" : "list-disc"} space-y-2 pl-5 marker:text-primary dark:marker:text-accent-ink`}
      >
        {items.map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </Tag>
    );
    list = null;
  };

  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    const item = line.match(/^(\d+\.|-)\s+(.*)$/);
    if (item) {
      const ordered = item[1] !== "-";
      if (list && list.ordered !== ordered) flushList();
      list ??= { ordered, items: [] };
      list.items.push(item[2]);
      continue;
    }
    flushList();
    if (!line) continue;

    const heading = line.match(/^#{1,6}\s+(.*)$/);
    blocks.push(
      heading ? (
        <h3 key={blocks.length} className="pt-2 text-base font-semibold text-foreground first:pt-0">
          {inline(heading[1])}
        </h3>
      ) : (
        <p key={blocks.length}>{inline(line)}</p>
      )
    );
  }
  flushList();

  return <>{blocks}</>;
}

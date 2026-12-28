import { useEffect, useRef, useState } from "react";
import { isShortcut } from "../lib/commandPalette";
import { useLanguage } from "../lib/language";
import { useWorkspace } from "../lib/workspace";
import { Icon } from "./Icon";

/** Finds text on the current screen and marks it without changing the page. */

/** Elements that a line of text runs through; all others end it. */
const INLINE = "a, abbr, b, code, em, i, span, strong, sub, sup, time";
const NEVER_SHOWN = "script, style, title, select, .visually-hidden";

/** Closed <details> around an element, unless it is in the part that is always visible. */
function closedDetails(element: Element): HTMLDetailsElement[] {
  const found: HTMLDetailsElement[] = [];
  let details = element.closest<HTMLDetailsElement>("details:not([open])");
  while (details) {
    if (!details.querySelector(":scope > summary")?.contains(element)) found.push(details);
    details = details.parentElement!.closest<HTMLDetailsElement>("details:not([open])");
  }
  return found;
}

const canBeShown = (element: Element) =>
  !element.closest(NEVER_SHOWN) && (closedDetails(element).length > 0 || element.checkVisibility());

function findText(root: HTMLElement, query: string): Range[] {
  // Numbers and their units are separate text nodes, so the search runs over whole lines.
  const nodes: Array<{ node: Text; start: number }> = [];
  let text = "";
  let line: Element | null = null;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const container = node.parentElement!.closest(`:not(${INLINE})`);
    if (container !== line) text += "\0";
    line = container;
    nodes.push({ node, start: text.length });
    text += node.data;
  }

  // Dates contain non-breaking spaces, which nobody types.
  const pattern = query
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+");
  if (!pattern) return [];

  let index = 0;
  const locate = (offset: number): [Text, number] => {
    while (nodes[index + 1]?.start <= offset) index += 1;
    return [nodes[index].node, offset - nodes[index].start];
  };
  return [...text.matchAll(new RegExp(pattern, "giu"))].flatMap((match) => {
    const range = new Range();
    range.setStart(...locate(match.index));
    const [node, offset] = locate(match.index + match[0].length - 1);
    range.setEnd(node, offset + 1);
    return canBeShown(range.startContainer.parentElement!) ? [range] : [];
  });
}

function reveal(hit: Range | undefined) {
  const element = hit?.startContainer.parentElement;
  if (!element) return;
  for (const details of closedDetails(element)) details.open = true;
  element.scrollIntoView({ block: "center" });
}

export function SurfaceSearch({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const { surface, marketId } = useWorkspace();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Range[]>([]);
  const [position, setPosition] = useState(0);
  // New data can remove hits while the search is open.
  const current = Math.min(position, hits.length - 1);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    input.current!.focus();
    return () => before?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const root = document.getElementById("workspace-main")!;
    // Later, because the app first scrolls a new screen to its top.
    const first = setTimeout(() => {
      const found = findText(root, query);
      setHits(found);
      setPosition(0);
      reveal(found[0]);
    });

    let timer: ReturnType<typeof setTimeout>;
    const observer = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => setHits(findText(root, query)), 200);
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true });
    return () => {
      observer.disconnect();
      clearTimeout(first);
      clearTimeout(timer);
    };
  }, [query, surface, marketId]);

  useEffect(() => {
    CSS.highlights.set("search", new Highlight(...hits));
    CSS.highlights.set("search-current", new Highlight(...hits.slice(current, current + 1)));
    return () => {
      CSS.highlights.delete("search");
      CSS.highlights.delete("search-current");
    };
  }, [hits, current]);

  const step = (by: 1 | -1) => {
    if (hits.length === 0) return;
    const next = (current + by + hits.length) % hits.length;
    setPosition(next);
    reveal(hits[next]);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "F3") {
        event.preventDefault();
        step(event.shiftKey ? -1 : 1);
      } else if (isShortcut(event, "F")) {
        input.current!.focus();
        input.current!.select();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div
      className="surface-search"
      role="search"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <input
        ref={input}
        type="text"
        aria-label={t("이 화면에서 찾기", "Find on this screen")}
        placeholder={t("이 화면에서 찾기", "Find on this screen")}
        spellCheck={false}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          step(event.shiftKey ? -1 : 1);
        }}
      />
      <output>
        {hits.length > 0
          ? `${current + 1}/${hits.length}`
          : query.trim() && t("결과 없음", "No match")}
      </output>
      <button
        type="button"
        className="button quiet small"
        aria-label={t("이전 결과", "Previous match")}
        disabled={hits.length === 0}
        onClick={() => step(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        className="button quiet small"
        aria-label={t("다음 결과", "Next match")}
        disabled={hits.length === 0}
        onClick={() => step(1)}
      >
        ↓
      </button>
      <button
        type="button"
        className="button quiet small"
        aria-label={t("찾기 닫기", "Close the search")}
        onClick={onClose}
      >
        <Icon name="cross" />
      </button>
    </div>
  );
}

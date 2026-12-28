import type { ReactNode } from "react";
import { STATUS_LABELS } from "../lib/labels";
import { useLanguage } from "../lib/language";
import { useLiveData } from "../lib/liveData";
import { ageInDays, officialFreshness } from "../lib/marketRead";
import type { OfficialPriceCard, SourceLink } from "../types";

/** Small parts that every screen uses. */

/** Opens in the system browser. */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export function SourceLinks({ sources }: { sources: SourceLink[] }) {
  const { t, fmt } = useLanguage();
  return (
    <ul className="source-links">
      {sources.map(({ label, url, accessed }) => (
        <li key={url}>
          <ExternalLink href={url}>{label}</ExternalLink>{" "}
          <span>
            ({t("확인", "checked")} {fmt.date(accessed)})
          </span>
        </li>
      ))}
    </ul>
  );
}

/** A change with its sign, an arrow and the color for rising or falling prices. */
export function Change({ value, unit = "%" }: { value: number | null; unit?: "%" | "points" }) {
  const { fmt } = useLanguage();
  const text = unit === "%" ? fmt.percent(value) : fmt.points(value);
  const direction = text.startsWith("+") ? "up" : text.startsWith("-") ? "down" : "none";
  return (
    <span className="change" data-direction={direction}>
      {text}
    </span>
  );
}

/** Says why an official price is not simply today's; nothing when it is up to date. */
export function PriceState({ card }: { card: OfficialPriceCard }) {
  const { t, pick } = useLanguage();
  const { now } = useLiveData();
  if (card.status !== "connected") {
    const { text, tone } = STATUS_LABELS[card.status];
    return (
      <span className="badge" data-tone={tone}>
        {pick(text)}
      </span>
    );
  }
  if (card.inSession) {
    return (
      <span className="badge" data-tone="accent">
        {t("장중 현재가", "In session")}
      </span>
    );
  }
  const freshness = officialFreshness(card, now);
  if (freshness === "break") {
    return <span className="badge">{t("경매 휴지기", "Auction break")}</span>;
  }
  if (freshness === "late") {
    const days = ageInDays(card.asOf, now);
    return (
      <span className="badge" data-tone="warn">
        {t(`${days}일째 새 가격 없음`, `No new price for ${days} days`)}
      </span>
    );
  }
  return null;
}

export function Panel({
  title,
  note,
  actions,
  children
}: {
  title: string;
  note?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="panel" aria-label={title}>
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          {note ? <p>{note}</p> : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

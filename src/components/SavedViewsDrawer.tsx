import { useEffect, useState } from "react";
import { COMPARISON_PRODUCTS } from "../data/sources";
import { getBridge, type SavedView } from "../lib/desktopBridge";
import { MARKET_LABELS, SURFACE_LABELS } from "../lib/labels";
import { useLanguage, type Language } from "../lib/language";
import { toSurface, useWorkspace, type SurfaceId } from "../lib/workspace";
import type { Localized, MarketId } from "../types";
import { Drawer, useDrawerMessage } from "./Drawer";
import { Icon } from "./Icon";

type Screen = { surface: SurfaceId; marketId: MarketId; quoteId: string };

/** Adds a screen to the saved views unless it is there already, and says which of the two. */
export async function saveView({ surface, marketId, quoteId }: Screen, { t }: Language) {
  const bridge = getBridge()!;
  // Only this screen depends on the chosen comparison product.
  const view = { surface, marketId, ...(surface === "prices" ? { quoteId } : {}) };
  const views = await bridge.savedViewsLoad();
  const exists = views.some(
    (saved) =>
      toSurface(saved.surface) === view.surface &&
      saved.marketId === view.marketId &&
      saved.quoteId === view.quoteId
  );
  if (exists) return { views, text: t("이미 저장한 화면입니다.", "This view is saved already.") };
  return {
    views: await bridge.savedViewsAdd({
      ...view,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    }),
    text: t("현재 화면을 저장했습니다.", "This view is saved.")
  };
}

export function SavedViewsDrawer({ onClose }: { onClose: () => void }) {
  const language = useLanguage();
  const { t, pick, fmt } = language;
  const { surface, marketId, quoteId, navigate } = useWorkspace();
  const { message, attempt } = useDrawerMessage();
  const [views, setViews] = useState<SavedView[] | null>(null);

  useEffect(() => {
    void attempt(async () => setViews(await getBridge()!.savedViewsLoad()));
  }, [attempt]);

  const save = () =>
    attempt(async () => {
      const result = await saveView({ surface, marketId, quoteId }, language);
      setViews(result.views);
      return result.text;
    });

  const remove = (id: string) =>
    attempt(async () => {
      setViews(await getBridge()!.savedViewsRemove(id));
      return t("삭제했습니다.", "Deleted.");
    });

  const nameOf = (view: SavedView) => {
    const labels: Array<Localized | undefined> = [
      MARKET_LABELS[view.marketId as MarketId],
      SURFACE_LABELS[toSurface(view.surface)!],
      COMPARISON_PRODUCTS[view.quoteId ?? ""]?.name
    ];
    return labels.flatMap((label) => (label ? [pick(label)] : [])).join(" · ");
  };

  return (
    <Drawer title={t("저장한 화면", "Saved views")} message={message} onClose={onClose}>
      <button type="button" className="button primary" onClick={() => void save()}>
        {t("현재 화면 저장", "Save this view")}
      </button>
      {views?.length === 0 ? (
        <p className="soft">{t("저장한 화면이 없습니다.", "There are no saved views yet.")}</p>
      ) : null}
      <ul className="rows">
        {views?.map((view) => (
          <li key={view.id}>
            <button
              type="button"
              className="saved-view"
              onClick={() => {
                navigate(view);
                onClose();
              }}
            >
              <strong>{nameOf(view)}</strong>
              <small>
                {t(`${fmt.date(view.createdAt)} 저장`, `Saved on ${fmt.date(view.createdAt)}`)}
              </small>
            </button>
            <button
              type="button"
              className="button quiet small"
              aria-label={`${t("삭제", "Delete")}: ${nameOf(view)}`}
              onClick={() => void remove(view.id)}
            >
              <Icon name="cross" />
            </button>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}

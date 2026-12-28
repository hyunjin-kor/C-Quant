"use strict";

/** Saved views in <userData>/watchlist.json; the type is SavedView in desktopBridge.ts. */

const { createJsonStore } = require("./jsonStore");

const FILE_VERSION = 1;
const MAX_VIEWS = 64;

const isName = (value) => typeof value === "string" && value.length > 0 && value.length <= 64;

/** The known fields of a view, or null without a usable id, market or screen. */
function parseView({ id, marketId, surface, quoteId, createdAt }) {
  if (![id, marketId, surface].every(isName)) return null;
  return {
    id,
    marketId,
    surface,
    ...(isName(quoteId) ? { quoteId } : {}),
    createdAt: isName(createdAt) ? createdAt : ""
  };
}

const parseFile = ({ items } = { items: [] }) => ({
  version: FILE_VERSION,
  items: items.map(parseView).filter(Boolean)
});

function createSavedViews({ filePath, logger, t }) {
  const store = createJsonStore({ filePath, parse: parseFile, logger });

  async function change(edit) {
    const { items } = await store.update((file) => ({ ...file, items: edit(file.items) }));
    return items;
  }

  return {
    async load() {
      return (await store.load()).items;
    },
    /** Adds a view, or replaces the one with the same id. */
    async add(input) {
      const view = parseView(input);
      if (!view) throw new Error("The view to save is not valid.");
      return change((items) => {
        const others = items.filter(({ id }) => id !== view.id);
        if (others.length >= MAX_VIEWS) {
          throw new Error(
            t(
              `화면은 ${MAX_VIEWS}개까지 저장할 수 있습니다. 쓰지 않는 화면을 지운 뒤 다시 저장하세요.`,
              `You can save up to ${MAX_VIEWS} views. Delete one you no longer need and save again.`
            )
          );
        }
        return [...others, view];
      });
    },
    remove: (id) => change((items) => items.filter((view) => view.id !== id))
  };
}

module.exports = { createSavedViews, MAX_VIEWS };

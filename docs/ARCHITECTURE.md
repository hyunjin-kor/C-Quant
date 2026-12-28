# Architecture

C-Quant is an Electron app. The main process reads the price sources and stores the settings of the
user; the page shows and explains the data. There is no server.

## From a source to the screen

```
electron/sources/*.js      one file per source: request, parse, check
electron/liveSources.js    all sources in one answer, with the last good values
        │  ipcMain ⇄ electron/preload.js ⇄ window.desktopBridge
src/lib/liveData.tsx       asks every five minutes, soon after the start, and on focus
src/surfaces/*.tsx         the four screens
```

- `electron/cache.js` limits how often a source is asked. The files in `sources/` set the times; the
  shortest ones are listed in [COMPLIANCE.md](COMPLIANCE.md).
- A refresh waits up to ten seconds for a price and five for exchange rates and notices, so that one
  slow source does not hold up the others. A later answer counts at the next refresh.
- When a source fails, `liveSources.js` repeats its last values with the status `stale` and their own
  date. Without earlier values, the source has the status `error` and no price. Nothing is estimated.
- `src/types.ts` describes the answer (`LivePayload`), `src/lib/desktopBridge.ts` every function that
  the page can call.

## Main process (`electron/`)

| File                                              | Task                                                                                                    |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `main.js`                                         | Starts the app and connects the parts below with the functions of the bridge                            |
| `window.js`, `windowState.js`                     | The window, its place on the screen, and what happens when the page fails                               |
| `tray.js`, `menu.js`, `identity.js`               | Tray icon, menu, and the name under which the system knows this copy of the app                         |
| `preload.js`                                      | Exposes `window.desktopBridge`                                                                          |
| `security.js`                                     | Content security policy, which page may use the bridge, which links may be opened                       |
| `liveSources.js`, `sources/`, `cache.js`          | Prices and exchange rates                                                                               |
| `institutionalFeeds.js`                           | List of the licensed data services that are not connected                                               |
| `alerts.js`                                       | Alert rules, checked every five minutes                                                                 |
| `appSettings.js`, `savedViews.js`, `jsonStore.js` | Files in the profile folder. A damaged file is kept as `*.corrupt`                                      |
| `exporters.js`                                    | CSV and PDF                                                                                             |
| `autoUpdate.js`                                   | Looks for new releases, downloads one when the user asks, and installs it at once or when the app quits |
| `logger.js`                                       | `logs/cquant.log`, without the name of the home folder                                                  |

These files are plain CommonJS and run without a build step.

The page runs in a sandbox with context isolation and without Node.js. Its content security policy
allows no network access and no inline scripts. Every call of the bridge is refused unless it comes
from the page of the app. Links open in the browser, and only `http` and `https` are allowed. The page
cannot navigate to another address.

## Page (`src/`)

| Folder                | Content                                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------- |
| `main.tsx`, `App.tsx` | Contexts, navigation and header                                                                                |
| `surfaces/`           | Overview, Prices, Drivers and Sources                                                                          |
| `components/`         | Charts, tables, drawers, search, welcome window                                                                |
| `lib/`                | Contexts for data, language, theme and navigation, the command palette and toasts, and the logic without React |
| `data/`               | The researched content; every statement has a source                                                           |

The logic that decides what the user reads is in functions without React, each with its own tests:

- `lib/marketRead.ts`: the word for the last four weeks and the data checks
- `lib/catalystTriggerDetector.ts`: compares the conditions with live data
- `lib/eventStudy.ts`: how prices moved around past events, and which results pass the tests
- `lib/compare.ts`, `lib/chartData.ts`: common base of two price series, points of the charts

[MODEL_CARD.md](MODEL_CARD.md) explains their rules and limits.

| File in `data/`                                         | Content                                                     |
| ------------------------------------------------------- | ----------------------------------------------------------- |
| `markets/`                                              | Rules and price drivers of the three markets                |
| `catalystScenarios.ts`                                  | Combinations of conditions                                  |
| `catalystEventLog.ts`                                   | Dated events for the event study                            |
| `officialMonthlyCloses.ts`, `historicalPriceAnchors.ts` | Month-end prices for the event study, as an index           |
| `catalystCalibration.ts`                                | Settings of the event study and the date of the last review |
| `materialsResearch.ts`                                  | Technologies that lower emissions                           |
| `sources.ts`, `surrenderDeadlines.ts`                   | Data sources, comparison products and deadlines             |

`npm run prices:update` writes `officialMonthlyCloses.ts` from the official files. The other files are
edited by hand.

Texts exist in Korean and English next to each other, as `t("…", "…")` or `{ ko, en }`. The styles are
in three files: `styles.css` (colours, shared parts, screens), `styles.charts.css` and
`styles.overlays.css`.

## What is stored

Everything stays in the profile folder: `%APPDATA%\c-quant` on Windows,
`~/Library/Application Support/c-quant` on macOS and `~/.config/c-quant` on Linux. During development it
is called `C-Quant Dev`.

| File                | Content                           |
| ------------------- | --------------------------------- |
| `settings.json`     | Settings                          |
| `watchlist.json`    | Saved views                       |
| `alerts.json`       | Alert rules                       |
| `window-state.json` | Place and size of the window      |
| `logs/`             | The log and up to four older ones |

The page also keeps the last screen and the last prices in the `localStorage` of the same folder.

## Tests

- `tests/` holds the unit tests (Vitest) for the logic, the main process and the content, for example
  that no text is missing in one of the languages. No test needs the network.
- `e2e/` starts the built app with Playwright and made-up prices. `scripts/capture-screenshots.mjs` takes
  the pictures of the documentation in the same way.
- `scripts/smoke-cquant.ps1` starts the packaged app on Windows and reads its log.
- `scripts/check-*.mjs` check the size of the bundle, damaged characters, the syntax of the main process
  and the age of the last review.

[CONTRIBUTING.md](../.github/CONTRIBUTING.md) lists the commands.

## Build and release

Vite writes the page to `dist/`, and electron-builder packs it with `electron/` and `assets/`. The
settings are in the `build` section of `package.json`. A tag `v<version>` starts
[release.yml](../.github/workflows/release.yml), which repeats all checks, builds the files for Windows,
macOS and Linux and creates a draft release.

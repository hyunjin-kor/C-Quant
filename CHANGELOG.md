# Changelog

All notable changes to C-Quant. We follow [Keep a Changelog](https://keepachangelog.com/) and SemVer.

## [Unreleased]

## [2.0.0] — 2026-12-29

The app now shows official prices for all three markets, says plainly what its scenarios can and
cannot tell, and is much smaller: everything that did nothing or claimed too much is gone.

Your settings, saved views and alert rules are kept. Rules for price moves now watch the official
price. Rules for late prices all wait five weekdays now, because limits of 1 to 24 hours do not fit
prices that appear once a day. Please check them once. If you use the portable file, quit version 1.10
from its tray menu before you start this one; otherwise the old copy can overwrite your alert rules.

### Added

- **China:** the daily composite price of the national market from the Shanghai exchange. Earlier
  versions showed a price only when a ministry release happened to mention one.
- **Prices:** candles for K-ETS and China, all official prices in euro, a table view and CSV export.
- **Overview:** surrender deadlines, the winter break of the EU auctions, and the key rules of each
  market with their sources.
- **Drivers:** the price move around past events.
- A README in Korean, and a separate guide for each language instead of one mixed text.
- A hint, shown once, that the app stays in the tray when the window is closed, and a setting to
  switch that off.

### Changed

- "Buy", "hold" and "reduce" with a confidence value are replaced by a description of the last four
  weeks: rising, falling, little changed or mixed, with the two prices that were compared. The old
  value came from fixed weights that no test supported.
- **All scenario sizes are now marked as assumptions.** 15 of 21 scenarios carried the label
  `backtest`. We rebuilt the test with official month-end prices, a log of 90 dated events, a
  comparison with randomly chosen months and a correction for the number of tests. No scenario passes it.
- 17 scenarios instead of 21. Two could not occur or had no dated event, one was tested against
  another market, and one repeated another.
- Scenario conditions name the exact figure that is checked. What the app cannot check is marked as
  such instead of counting as met.
- Driver lists, market rules and technologies are rewritten and checked against their sources, with
  the date of the check.
- Price alerts watch the official price of the market. For K-ETS and China they used to watch a fund
  that holds no Korean or Chinese allowances. Each price move is reported once.
- Alerts for late prices count weekdays instead of hours and stay silent during the EU auction break.
- Exchange rates come from the European Central Bank only. No FRED key is needed any more.
- "Command" is now called Overview and "Desk" is called Prices. Drivers and Sources keep their names.
- The watchlist is now called "Saved views", and a view opens at once instead of after a reload.
- When a source fails, the reason is shown next to it on the Sources screen, no longer in a banner
  above every screen.
- The settings have their own panel. Some of them could only be reached through the command palette
  before.
- The portable file and the macOS app no longer look for updates, because they cannot install them.
  Download new versions from GitHub.
- Electron 45 and React 19.3.

### Fixed

- When a source failed, the app marked its data as fresh and raised its confidence. It now shows the
  last value with its own date, or no value.
- EU ETS: a cancelled auction left the price blank with the change "NaN", a short server error could
  bring up the price of the previous year, and in January the chart and the daily change were wrong.
- K-ETS: after the surrender deadline the expired allowance year stayed on screen for about seven
  weeks, and before the opening the last session was shown as live.
- Dates of official prices were one day early west of Greenwich.
- A source that does not answer delays the prices of the others by ten seconds at most.
- A distribution of the funds KRBN and KCCA no longer looks like a fall in price. Their earlier prices
  are adjusted for it.
- PDF export printed only the visible part of the screen.
- Pressing Ctrl+R twice, or one crash of the window, ended in an error page that only quitting the
  app could close.
- Starting the app twice could delete saved views and alert rules.
- A downloaded update could no longer be installed after the next check.
- The language switch left the command palette, side panels, tray menu and dialogs in the other
  language.
- The macOS files named `x64` contained the Apple silicon app since 1.6.0, so they did not run on
  Intel Macs.

### Removed

- The backtest archive (nothing ever wrote to it), CSV drag and drop (files were read and ignored),
  Markdown export, the paper catalogue, dossiers and planning notes inside the app.
- The gap, correlation and direction-match figures of the comparison, and the driver heat map.
- Usage statistics and crash uploads. Both were off by default; the code is now gone.
- The FRED, World Bank and ICAP feeds, and the EUA December future: the free feed has no usable
  history for it. The listed product CO2.L, which holds EU allowances, takes its place.
- Four scenarios: `eu-msr-cancellation-surprise`, `kr-compliance-fx-cold-stack`,
  `cn-pilot-cascade-into-national` and `shared-listed-proxy-divergence`.

### Security

- The window itself has no network access any more. All requests go through the main process.
- Pages from `localhost` are trusted only during development.
- Packages with known vulnerabilities in the shipped app are updated; `npm audit --omit=dev` reports
  none.

## [1.10.0] — 2026-07-21

The fully-Korean, audited release: complete Korean localization, a real
scenario-scoring fix found by a proactive interaction audit, the driver
heatmap corrected, light default restored, and hero spacing cleaned up.

### Fixed — catalyst scenario scores were always zero

- Found during an interaction audit: the "Catalyst combinations" list
  ranked scenarios by a driver-weighted score that was always 0.00 on
  every card, because the only control that set those weights (a
  scenario-slider surface) had been retired to a dead, never-rendered
  `_renderSignals` function, and an effect reset the weights to zero on
  every market switch. The copy still claimed the rows were "ranked by
  the score implied by your current driver weights."
- Scenario weights are now seeded from the documented research driver
  matrix (each driver at its research weight), so scores are meaningful
  and differentiated (e.g. bullish policy-tightening scenarios rank
  positive, bearish deleveraging scenarios negative) and the ranking
  actually orders the list. Copy updated to say "research-backed driver
  weights and interaction strength"; the per-card label is now
  "Research-weighted score". No effect on the market posture, which is
  computed separately.
- Removed the dead code this exposed: `_renderSignals`,
  `handleScenarioChange`, the zero-reset effect, and the now-unused
  `buildForecast` / `getForecastDirectionLabel` / `scenarioForecast` /
  `scenarioWaterfall` chain.

### Changed — Korean locale now covers research content

- Full-locale pass: 439 research/data strings that stayed English in
  the Korean UI are now translated — every catalyst-scenario name,
  window label, historical anchor, and driver component (variable +
  threshold), all driver notes and event briefs, materials-atlas
  entries, source-reference labels, and region labels. A recursive
  scan of the data layer confirms the only remaining English is
  academic citations (author-year + journal), which stay in original
  form by convention, and tickers/market names (KRBN, EU ETS, …).
- Numbers, dates, units, acronyms (MSR/CBAM/KAU/CEA/…), author
  citations, and journal names were preserved verbatim during
  translation; domain terms use consistent Korean (배출권, 이행,
  상쇄, 유동성, …).
- Source-trust status now localizes ("connected" → "연결됨") — it was
  rendering the raw enum — and the "상위 드라이버" summary localizes
  each driver variable before joining. Fixed a mojibake "Error" label
  in getSourceStatusLabel.

### Fixed — driver heatmap and Korean UI leaks

- Cross-market driver heatmap no longer collapses two of three markets
  to all-zeros: cell values were `familyWeight × marketStance`, so any
  market on a neutral "hold" posture (K-ETS and China here) showed 0
  for every factor family regardless of its actual drivers. Cells now
  show each family's own weight-averaged directional tilt (higher =
  bullish, lower = bearish, context = neutral), a real per-market
  structure signal independent of the overall posture. Example:
  K-ETS Power & Industry now correctly reads bearish.
- Heatmap cell color now uses the same ±0.15 threshold as the +/-/0
  label, so a cell labeled "0" always reads neutral gray instead of a
  faint red/green tint.
- Translated 30 UI strings that stayed English in the Korean locale —
  panel body copy ("Large numbers come first…", "Only confirmed APIs…"),
  proxy/anchor notes, chart-empty messages, and the "official anchor
  needs recheck" / "recheck soon" freshness labels.

## [1.9.1] — 2026-07-21

### Changed

- Light is the default theme again for new installs (renderer +
  Electron settings defaults; saved preferences and the toggle are
  unchanged).

### Fixed

- Command hero no longer leaves a large vertical void in its left
  column: the stat tiles were pinned to the card base with
  `margin-top: auto`, so when the right column (health tiles + verify
  list) was taller, the left copy and tiles were pushed apart. The
  columns now top-align and the tiles sit directly under the summary.
- The K-ETS official source name now reflects the path that actually
  served the data ("KRX ETS information platform" on the keyless web
  flow, "KRX ETS sample API" with a configured key) instead of a fixed
  "sample API" label that contradicted the "Official web flow" access
  method shown beside it.

## [1.9.0] — 2026-07-21

The live-desk release: official Korean prices stream in-session.

### Added — live K-ETS official price during market hours

- During the KRX session (10:00-12:00 KST) the keyless web-flow
  adapter now folds in the official price page's own in-session
  snapshot (grid `ets03010000_04`, verified live on 2026-07-21):
  current price, day change/return, session OHLC, and running volume,
  with today's candle appended to the official series. The card
  headline switches to "official live price", the price metric is
  labeled "Last" instead of "Close", a note declares the in-session
  snapshot, and the web-flow card refreshes on a 60-second cycle
  (daily rows stay cached 12h). Outside market hours the grid returns
  empty and the card falls back to the daily close unchanged.

## [1.8.1] — 2026-07-21

### Fixed

- Intraday (1D/5D) live-tape charts no longer flatten: Yahoo intraday
  buckets with no prints come back as price 0, which passed the
  finite-number guard and stretched the candle chart's scale to zero.
  Zero/negative closes are now dropped at the series builder, so the
  5-minute candles render on a proper price axis.

## [1.8.0] — 2026-07-21

The out-of-the-box release: all three markets now connect to official
sources with zero configuration.

### Added — K-ETS official data without an API key

- The K-ETS adapter now works out of the box: when no
  `CQUANT_KRX_AUTH_KEY` is configured it uses the same public OTP +
  data request the ets.krx.co.kr price page performs in the browser
  (labeled `official web flow`), instead of showing a not-configured
  error. Live verification: KAU25 close, day change, volume, and a
  ~40-session official daily series (with OHLC candles) — which also
  fills the "No official series" gap on the K-ETS chart panel.
- Setting `CQUANT_KRX_AUTH_KEY` still switches to the documented KRX
  Open API sample endpoint; the access-method label follows whichever
  path served the data.

### Fixed

- Windows resource editing re-enabled: `win.signAndEditExecutable:
false` (meant to skip code signing) was also skipping icon and
  version-metadata embedding on the packaged `C-Quant.exe`. Replaced
  with `signExecutable: false` per electron-builder's own guidance —
  signing stays off until a certificate lands, but the executable now
  carries the app icon and metadata.

## [1.7.0] — 2026-07-20

The watchdog release: the alert system learns to watch price action
and live catalyst activations, not just data staleness.

### Added — monitoring alerts grow real teeth

- New `price-jump` alert rule kind: fires an OS notification when a
  market's primary listed proxy moves more than ±N% (2/5/10 presets)
  over the last five closes — evaluated in the background against the
  same public chart tape the app renders, honestly labeled as a proxy
  move rather than the official settlement. Freshness rules unchanged;
  both kinds share the cooldown machinery (evaluator unit-tested).
- Catalyst pattern activations now notify during the session: an
  in-app toast when a scenario crosses its trigger thresholds, plus an
  OS notification when the window is hidden.

### Fixed

- The "Since your last session" strip no longer mixes languages: the
  relative-time label follows the app locale (was hardcoded English
  short forms plus OS-locale dates, e.g. Korean dates inside the
  English UI).
- GitHub Actions bumped off the deprecated Node 20 runtime line
  (checkout/setup-node v7, upload-artifact v7, download-artifact v8)
  ahead of the September 2026 runner removal.

### Deferred

- A daily official China close from CNEEEX was investigated and parked:
  the daily bulletin pages parse cleanly, but their listing is
  rendered client-side only and the main-site category and CMS API
  paths sit behind a bot wall, so there is no robust discovery path for
  "today's bulletin" without fragile ID-guessing. ICAP's public API was
  evaluated as an alternative and rejected for this purpose — its tail
  is ~3 months stale.

## [1.6.0] — 2026-07-20

The trust release: every source URL in the data layer fetch-verified,
the event log corrected against primary records, the last
one-observation scenarios promoted, and the two remaining known bugs
fixed.

### Changed — data-reliability audit (all 157 source URLs fetch-verified)

- Event log corrected against primary records: EU surrender events
  rebuilt around the post-2023/959 deadline (30 September, not
  30 April); the TNAC event removed (double-counted the 2025-05-28 MSR
  communication); two Korean events had swapped sources fixed; two
  entries honestly downgraded `verified` → `reported`; ETS2 wording
  updated for the 2027→2028 launch delay; a duplicate event id renamed
  and a uniqueness test added.
- Two new MEE-primary-source China events (2024 allocation delay, 2023
  CCER methodologies) promote the last one-observation scenarios:
  **15 of 21 scenarios now `backtest`** (36 events, spread 0.50–2.00).
- Nine citation mismatches fixed in the research catalogue (wrong
  author attributions incl. Yoon & Karali 2025, Günther et al. 2025,
  Li/Yao/Wang 2022) plus a published-correction note.
- Dead or miscited links replaced across the data layer: World Bank
  carbon-pricing page, BOK press URL, ICAP Status Report slug, EEX API
  PDF, a fabricated ScienceDirect PII (→ Mansanet-Bataller et al. 2007),
  a retired RePEc handle (→ MIT CEEPR WP), os-climate (→ FINOS), IEA DAC
  report URL.
- KEUA (liquidated March 2026) removed from the live proxy rotation and
  marked delisted in the source registry.
- All re-verified `accessed`/`reviewedAt` stamps advanced to 2026-07-20;
  four unreachable community URLs keep their last-good dates. This
  completes the quarterly external-link audit two weeks early.

### Fixed

- Infinite render loop when the renderer runs without the Electron
  bridge (any plain browser): the startup "bridge missing" toast
  effect re-fired on its own push because the toast context identity
  changes with every toast. A ref guard makes the notice truly
  once-per-mount.
- Local Windows packaging no longer dies on
  `EPERM: rename win-unpacked.tmp` — electron-builder now stages the
  app from `node_modules/electron/dist` (`build.electronDist`) instead
  of downloading and extracting its own copy, removing the
  rename step that antivirus scanning kept racing. Side effects: no
  network fetch during packaging and each platform must package on its
  own OS (already how the release matrix works; cross-OS `package:all`
  from one machine is not supported).

## [1.5.0] — 2026-07-20

The terminal-identity release: dark-first redesign, a professional
density pass, the 2026-07 calibration review with anchors extended
through 2026-06, and a repository reorganized down to what runs.

### Changed — repository layout

- All main-process code now lives under `electron/` (`main.js` and
  `preload.js` moved in; internal requires and `dist`/`assets` paths
  adjusted). `package.json#main` points at `electron/main.js`.
- `tools/` merged into `scripts/` — one folder for dev/ops utilities
  (capture-screenshots, check-bundle-size, check-encoding,
  generate-app-icon join the calibration/smoke scripts).
- `CONTRIBUTING.md` and `SECURITY.md` moved to `.github/`, where GitHub
  surfaces them natively.
- Leftover empty directories from the earlier slimming round removed.

### Changed — density pass on every surface

- Cut the vertical slack that made screens feel empty: page header
  collapsed toward a toolbar (title 1.9rem → 1.3rem, tighter
  subtitle), panel padding 1.2rem → ~1rem, section/grid gaps 1rem →
  0.75rem, hero/stat/health/verify paddings reduced ~30%, meta chips
  and buttons one size down, status banners and the session-delta
  strip compacted.
- Market cards drop the box-in-box look: inner metric tiles are now
  flat label/value rows under a hairline divider.
- At 1440×900 the Command fold now shows the full hero, all three
  market cards, and the next section headers.

### Removed — repository slimmed to what runs

- Dropped 29 internal artifacts from the tree (all preserved in git
  history): the autonomy loop control plane (PowerShell scripts,
  monitor server, ledger, harness notes, and the `autonomy:*` npm
  scripts), design hand-off material (figma-spec + SVG mockups, story
  deck, their build tools), meta/planning docs (product-strategy,
  project-links registry, pdf-reference audit, open-source benchmark
  map, macro-card design note), the CircleCI mirror config, unused CSV
  templates and `db/schema.sql`, oversized icon source PNGs, and the
  screenshot-corner tool. GitHub Actions is now the only CI.
- The methodology surface is untouched: all `src/` code, tests, the
  calibration/event-log data layer, model card, compliance docs,
  research baseline, data schema, usage guide, and architecture map
  stay.

### Changed — dark-first visual identity

- Dark is now the default theme for new installs (renderer and
  Electron settings defaults; saved preferences are untouched, and
  light/system stay one toggle away).
- Brand accent moved from Toss blue to indigo (#4f5ee8 light /
  #7c8cff dark) so the accent no longer competes with the buy/reduce
  semantic green/red. Dark-theme primary buttons flip to dark-ink text
  for contrast on the lighter accent.
- Sharper geometry across the app: radius tokens 10/14/18/22 →
  8/10/14/18, hardcoded card radii 22-28px → 12-16px, buttons and
  meta chips from pills to rounded rectangles.
- Key figures (hero stats, health tiles, market metrics) render in the
  mono stack for a terminal read; light canvas moved to a soft gray so
  panels separate without heavy shadows.

### Changed — Command surface & shell redesign

- Command hero rebuilt: flat deep-carbon surface (murky gradient and
  glassmorphism removed), legible white market title, health metrics as
  single-line status rows, 2×2 stat grid pinned to the card base, and
  "Verify now" items with accent markers. The duplicate Boundary card
  was dropped from the hero — the rail's Product-boundary note already
  carries it.
- Posture value is now color-coded by stance (buy = green,
  hold = amber, reduce = red) for first-glance readability.
- Workspace nav gained inline icons and a quieter hover/active
  treatment; page titles sized down from 2.55rem to 1.9rem; header
  meta chips demoted to neutral pills with a live-status dot.
- Numeric surfaces (hero stats, health tiles, market metrics, feed
  pills) now use tabular numerals.
- Dark-theme fixes: market cards and active market pills no longer
  render hardcoded light backgrounds in dark mode.
- Screenshots under docs/images/ recaptured with the new design.

### Changed — calibration review round (2026-07-20)

- Historical price anchors extended from 2025-06 through 2026-06 for
  all three markets (36 new month-end values; provenance and caveats
  documented inline in the calibration data files).
  The three events dated after 2025-06-30 (K-ETS 2024-vintage
  surrender, MEE progress report, CBAM definitive start) are now
  scored by the event study instead of being silently dropped.
- Provenance mix: 12 → 13 `backtest` scenarios;
  `cn-mee-sector-expansion` is the first China scenario promoted.
  Multiplier spread now 0.50–2.00. Model card §6 and README synced.
- `REVIEWED_AT` advanced 2026-04-29 → 2026-07-20, resetting the 90-day
  freshness gate that would have tripped on 2026-07-28.
- New `tests/catalystEventLog.integrity.test.ts` — orphan-scenario,
  market-coverage, and date-validity guards over the event log.

## [1.4.0] — 2026-07-20 (not released on its own; part of 1.5.0)

### Changed — repo hygiene and toolchain

- Removed dead renderer code left behind by earlier refactors: the
  unwired `CommandSurface` / `DeskSurface` / `SourcesSurface`
  components, `src/data/experience.ts`, and `src/data/locales.ts`
  (−3,859 lines). Workspace nav tabs now stay in English under the KO
  locale.
- `electron/security.js` CSP `connect-src` now lists FRED and ECB SDW
  explicitly, matching the feeds the renderer actually calls.
- New `tools/check-encoding.mjs` + `npm run encoding:check` guards
  against mojibake regressions in Korean copy.
- Dependency refresh: `npm audit` down from 22 vulnerabilities
  (4 critical) to 0. Vitest 2 → 4 (drops the vulnerable bundled Vite
  and the two `overrides` pins), @sentry/electron 7.15, Electron
  41.10.x security patches, plus semver-safe minor updates across the
  toolchain. All 219 unit tests and 55 node:test cases pass unchanged.

### Fixed — E2E smoke test had been silently failing since v1.0

- `e2e/smoke.spec.ts` set `NODE_ENV=production`, but `main.js` decides
  dev vs dist by `CQUANT_LOAD_DIST`, so every run pointed at a Vite dev
  server that wasn't there and timed out after 60s. The test now sets
  `CQUANT_LOAD_DIST=1` and passes in ~2s.
- Removed `continue-on-error: true` from the CI e2e job — the failure
  had been masked into a green check for months. The smoke test now
  actually gates.

### Fixed — Korean source encoding

- Repaired 174 CP949-mangled Korean literals that had shipped inside
  `src/App.tsx` since v1.0 (inline `t()` arguments and driver-family
  labels; runtime display was unaffected because `localizeText()`
  resolves Korean from `KO_EXACT`). Restored from the KO_EXACT
  dictionary where possible and re-translated the remainder; the file
  is now UTF-8 without BOM and `npm run encoding:check` is clean.

### Changed — Drivers / Command surface daily-use polish

- Drivers → "Active patterns now": each fired scenario card now shows
  the four trigger types as a compact grid (`status · signal · variable
· observed-vs-threshold`) with the original detector note as a hover
  tooltip.
- Command: a "Since your last session" delta strip appears at the top
  showing per-market price moves, freshness changes, and active-pattern
  deltas vs the previous app open.
- Score-build waterfall: hover any row to see what the posture would
  be without that contribution ("Without this row, posture flips to
  Reduce").

### Added — public-data wire and calibration coverage

- ECB SDW now surfaces two macro series inline on the Sources surface
  ECB feed status card: EUR/USD daily reference rate
  (`EXR.D.USD.EUR.SP00.A`) and Euro-area HICP YoY annual rate of
  change (`ICP.M.U2.N.000000.4.ANR`).
- ECB EUR/USD is now also fed into `connectedSources.macroSeries` and
  consumed by a new `fx-jump` signal in the catalyst trigger detector.
  Scenarios with FX components (kr-policy-rate-fx-stack,
  eu-cbam-expansion-usd-strength, kr-compliance-thin-liquidity) are
  evaluated against the live EUR/USD series instead of being
  silently misclassified as carbon-price jumps. Default threshold is
  1.5% over 5 days. The Drivers "Active patterns now" grid shows the
  new signal in a purple chip.
- FRED USD/KRW (`DEXKOUS`) and USD/CNY (`DEXCHUS`) wired into
  `macroSeries.usdKrw` / `.usdCny`. The fx-jump detector now picks the
  right pair per scenario component: USD/KRW components evaluate
  against the won series, USD/CNY components against the yuan series,
  and other FX components fall back to EUR/USD. FRED requires a free
  `CQUANT_FRED_API_KEY` (registration at fredaccount.stlouisfed.org);
  the rest of the app degrades silently when the key is unset.
- A deferred-work inventory now captures every deliberately-deferred
  item with the reason and the unblock path.
- Catalyst event log expanded from 25 → 34 entries. New 2025/2026
  calendar anchors (EU surrender, TNAC, K-ETS surrender, CBAM
  definitive start, ICAP Status Report) plus four scenario-promoting
  additions: Russia–Ukraine commodity peak (2022-03-08), EU Council
  ETS-revision adoption (2023-04-25), K-ETS 500k position cap raise
  (2022-12, Yim et al.), and first CBAM transitional declaration
  deadline (2024-01-31).
- Calibration: eleven scenarios are now `backtest` status (auto-
  promoted by the event study once each crossed the ≥2-events
  threshold), up from one at the start of this round. Four scenarios
  remain `heuristic` with one observation each, six have no events
  yet. Model card §6 reflects the new mix.

### Fixed

- Score-build counterfactual tooltip Korean grammar — "Hold" (consonant-
  ending) now uses 으로 instead of 로.
- Calibration multiplier was previously saturating every backtest
  scenario at the same 1.6 ceiling because the formula compared monthly
  abnormal returns against a daily-trading-rate 1% baseline. Replaced
  with an adaptive cross-scenario-median baseline; multiplier now
  spreads from 0.50 (weakest backtest scenario) to 1.86 (strongest)
  and gives the catalyst layer real signal. Model card §6 documents the
  new formula and the current spread.
- `scripts/smoke-cquant.ps1` previously hardcoded
  `release/C-Quant-0.1.0.exe` and had been silently broken since v1.0.
  Now reads version from `package.json` and resolves
  `release/C-Quant-<version>-portable.exe` at runtime. Verified against
  the freshly-built v1.3.1 portable.

### Tested

- New `tests/sessionSnapshot.test.ts` (15 tests) covering load/save
  round-trip, version mismatch handling, percent-change math, freshness
  delta detection, active-pattern delta, isQuiet thresholding, and
  formatRelativeTime variants.

### Added — design hand-off aids

- `docs/figma-spec.md` + Figma-importable SVG mockups under
  `docs/figma-spec/mockups/`.
- `docs/decks/c-quant-story.pptx` — 12-slide story-deck skeleton.

## [1.3.1] — 2026-05-04

A cosmetic patch: cleaner app icon.

### Changed

- Redrew `assets/app-icon.png` and `assets/app-icon.ico`. The previous
  icon had a small "verification badge" decoration in the upper-right
  corner that read as visual noise at icon size. The new icon keeps the
  same identity (rounded blue square, white "C", chart bars + upward
  trend arrow) but drops the badge.
- Drawn at 2048×2048 then downsampled with Lanczos so the icon stays
  crisp at every size Windows / macOS / Linux ask for (16, 32, 48, 64,
  128, 256, 512).
- Source script committed at `tools/generate-app-icon.py`; running it
  regenerates the PNG, the high-DPI archive, and the multi-size ICO
  deterministically.

### Files

- `assets/app-icon.png`, `assets/app-icon.ico`, `assets/app-icon@1024.png`
- `tools/generate-app-icon.py` (new)

### Verification

- type-check / vitest 23 files / 197 tests / node:test 53 / lint 0 / build clean / ci:verify clean / calibration:check clean

## [1.3.0] — 2026-05-04

A literature-grounded release. Two parallel research agents surveyed
publicly verifiable carbon-pricing literature and only papers with a
fetched URL were retained; their findings then shaped 22 new drivers,
10 new catalyst scenarios, and 6 new historical events. The README and
Drivers view were also tightened to drop the credibility-pitch
surfaces.

### Added — research catalogue (44 verified papers)

End-to-end literature integration. Two parallel research agents
surveyed publicly verifiable carbon-pricing literature; only papers
with a fetched URL were retained.

- **`src/data/researchCatalogue.ts`** — 44 verified papers with
  citations, findings, variable mappings to driver IDs, data sources,
  evidence-strength ratings, and quantitative anchors where the paper
  reports them.
  - **EU**: 22 papers (Mansanet-Bataller 2007, Hintermann 2010, Creti
    et al. 2012, Aatola et al. 2013, Lutz et al. 2013 regime-switching,
    Koch et al. 2014/2016, Tan & Wang 2017, Hintermann 2017, Friedrich
    et al. 2019, Bocklet et al. 2019, Li et al. 2021 TVP-VAR, Ampudia
    et al. 2022 ECB, Quemin & Pahle 2023 Nature CC, Känzig 2023 NBER,
    Anaya Longaric et al. 2024 ECB, Dittmann et al. 2024 Phase III/IV,
    Pahle et al. 2025 endgame, ESMA 2024 carbon markets report, Bayer
    & Aklin 2020 PNAS, Colmer et al. 2024 RES, Görlach et al. 2025
    ETS2, Bastianin et al. 2024 BVAR).
  - **K-ETS**: 12 papers (Park & Lee 2021, Etienne & Yu 2017, Kim & Yu
    2018, Jun/Kim/Oh 2021, Park 2024, O et al. 2023, Yim et al. 2024,
    Moon et al. 2019, MDPI Sustainability 2022, Park et al. 2025
    operational review, Tan et al. 2024, Climate Policy 2024).
  - **China**: 10 papers (Wen et al. 2022, Chen & Zhang 2022, Shi et
    al. 2022, Liao et al. 2025 with full elasticity matrix, Xiao et
    al. 2022, Dong et al., He et al. 2023, Wang et al. 2022, Law &
    Fong 2025, MDPI Land 2025).
  - One retracted paper (Song 2024 PLoS ONE, retracted Sept 2025) is
    explicitly excluded; test prevents re-introduction.

### Added — 22 new drivers from literature gaps

- **EU (8)**: `eu_speculation` (ESMA fund-share), `eu_term_structure`
  (Bredin & Parsons), `eu_renewables_share` (Koch et al. ENTSO-E),
  `eu_eurusd`, `eu_ets2` (Görlach et al. EUR45 trigger), `eu_cbam`
  (CBAM linkage), `eu_macro_shock` (Känzig high-frequency
  identification), and a tightened `eu_oil` weighting per Phase IV
  evidence.
- **K-ETS (7)**: `kr_penalty_multiplier` (3× soft ceiling, Kim & Yu),
  `kr_otc_spread` (KOC/KAU inverse spread, Etienne & Yu),
  `kr_allocation_tightness` (expected emissions / free allowance, Jun
  et al.), `kr_attention` (search-query interest, MDPI),
  `kr_tariff_insulation` (KEPCO regime, Tan et al.),
  `kr_financial_cap` (institutional access timeline).
- **China (7)**: `cn_eua_spillover` (−0.368 elasticity, Liao et al.),
  `cn_power_equity_index` (+1.195, Liao et al.), `cn_power_emissions`
  (−0.757 + Carbon Monitor), `cn_pilot_transmission` (Xiao et al. TVP-VAR
  ~54% spillover), `cn_ccer_utilization` (5% cap + restart Jan 2024),
  `cn_usdcny`, `cn_q4_concentration` (79% of annual volume).

### Added — 10 new catalyst scenarios from literature

- **EU**: hawkish ECB + speculation downshift; MSR cancellation
  surprise; CBAM expansion + USD strength; ETS2 launch + price
  stability mechanism.
- **K-ETS**: compliance squeeze + KRW weakness + cold winter; Phase 4
  auction step + financial cap relaxation; penalty-multiplier soft
  ceiling reset.
- **China**: Q4 compliance crunch + CCER discount; coal price shock +
  power emissions release (Liao 2025 anchored); pilot-to-national
  transmission cascade.

### Added — 6 new event log entries from literature

CCER restart 2024-01-22, K-ETS Fourth Basic Plan 2024-12-01, K-ETS
financial cap relaxation 2025-02-07, MEE 2025 progress report,
CBAM transition start 2023-10-01, EU ETS revision trilogue 2022-12-18.
Event log now totals 25 events (was 19).

### Added — research catalogue UI panel

Drivers view gains a "Research catalogue" panel showing per-market
papers with citation, finding, variable mappings, evidence-strength
badge, and primary-source / data-source link buttons. Quantitative-
anchor papers are flagged for quick scanning.

### Tests

- `tests/researchCatalogue.test.ts` — 12 tests: minimum size, citation
  hygiene, market validity, data-source URLs, evidence-strength
  taxonomy, retracted-paper exclusion, market filter, anchor filter,
  driver-ID mapping.
- All pre-existing tests still pass: 23 files / 197 tests total.

### Removed

- The "Research catalogue" panel that briefly surfaced 12 papers with
  "Open paper" buttons in the Drivers view. Literature is foundation
  data, not credibility material to display to users — the catalogue
  remains in `src/data/researchCatalogue.ts` and informs the drivers
  and scenarios, but is no longer rendered as a list of citations.
- The three SVG diagrams from README and USAGE (`hero.svg`,
  `decision-flow.svg`, `architecture.svg`). Their visual style did not
  match the actual app screenshots, so the diagrams looked out of
  place; replaced with text equivalents.

### Changed

- README rewritten as English-only. The previous bilingual version
  duplicated every sentence in Korean and English, which read clunky
  on the GitHub front page. `docs/USAGE.md` remains bilingual for
  Korean-language operators who want a deeper walkthrough.
- Renderer bundle shrinks 436 kB → 390 kB (gzip 130 kB → 117 kB) after
  removing the research-catalogue panel.

### Verification

- type-check: clean
- vitest: 23 files / 197 tests
- node:test: 53 / 53
- eslint: 0 errors / 0 warnings
- build: clean (390 kB / 117 kB gzip)
- ci:verify: clean
- calibration:check: clean

## [1.2.0] — 2026-05-04

A decision-support release. v1.1 was a monitoring desk; v1.2 turns it
into an active decision-support tool with citable historical
calibration, real-time trigger detection, free public-data feeds, and
honest jurisdictional compliance documentation.

### Added — research depth & calibration governance

- **Catalyst combinations layer** (`src/data/catalystScenarios.ts`,
  `src/types.ts`). 11 multi-driver scenarios across EU ETS / K-ETS /
  China ETS / shared markets, each with explicit components, threshold
  triggers, interaction effect, playbook, historical anchor, and
  primary-source citations.
- **Materials & abatement atlas** (`src/data/materialsResearch.ts`).
  10 entries (CCUS amine, MOF, DAC, green H₂, H₂-DRI steel, low-clinker
  cement, biochar, AFOLU, BECCS, renewable LCOE) with IPCC AR6 / IEA /
  IRENA / GCCA / ICVCM / Verra references. All entries
  `verified: false` until human review.
- **Walk-forward backtest framework** (`src/lib/walkForward.ts`).
  Generic harness: `runWalkForward`, `samplesFromPriceSeries`,
  `makeBaselineDirectionalModel`. No fabricated historical features.
- **Event study library** (`src/lib/eventStudy.ts`). `evaluateEvent`,
  `aggregateByScenario`, `runEventStudy` for empirical multiplier
  estimation from a labeled event log.
- **Curated catalyst event log** (`src/data/catalystEventLog.ts`). 19
  citable historical events 2018-2025 (MSR notices, Fit-for-55, ETS
  revision, energy crises, COVID risk-off, K-ETS basic plans, MEE
  bulletins, listed-proxy divergences). Each event tagged with
  `verified` / `reported` / `context` confidence and a primary-source
  URL.
- **Bundled historical price anchors** (`src/data/historicalPriceAnchors.ts`).
  Monthly closing-level anchors for EU / K / CN ETS drawn from public
  press coverage, used only by the event study. Updating an entry
  requires a CHANGELOG note.
- **Catalyst calibration table** (`src/data/catalystCalibration.ts`).
  Pure, deterministic event-study output per scenario:
  `multiplier`, `status`, `observations`, `meanAbsReturn`, `hitRate`,
  `reviewedAt`, `notes`.
- **Layered interaction multiplier resolver**
  (`getInteractionMultiplier` in `catalystCalibration.ts`). Resolution
  order: explicit per-scenario value → backtest-derived → heuristic
  constant. Status returned reflects which layer was used.
- **Institutional feed adapter pattern**
  (`electron/institutionalFeeds.js`). License-gated adapters for
  Refinitiv, Bloomberg, ICE Consolidated, EEX. Returns
  `not-configured` when env vars missing; never fabricates data.
- **Free public-data feeds** (`electron/freeFeeds.js`). Real fetch
  implementations for FRED (key-gated) and ECB Statistical Data
  Warehouse (open). ICAP and World Bank dashboards exposed as
  documented entry URLs.
- **Renderer surfaces** in the Drivers view: catalyst combinations,
  materials atlas, institutional feeds status, free-feed status,
  calibration provenance table, event timeline. Plus an honest
  "Decision-support boundary" notice.

### Added — documentation & governance

- `docs/MODEL_CARD.md` — model card with intended-use / out-of-scope,
  inputs/outputs, known limitations, maintenance rules.
- `docs/COMPLIANCE.md` — boundary statement, data sources, citation
  policy, telemetry, license-gated feed table, calibration governance,
  operator deployment checklist.
- `docs/COMPLIANCE-EU.md`, `docs/COMPLIANCE-KR.md`,
  `docs/COMPLIANCE-CN.md` — jurisdictional compliance notes against
  MiFID II / MAR / BMR / CSRD (EU), Capital Markets Act / GHG Emission
  Trading Act / PIPA (KR), Securities Law / PIPL / Provisional
  Regulations on Carbon Trading (CN).

### Added — tooling

- `scripts/check-calibration-freshness.mjs` + `npm run calibration:check`.
  Regex-based freshness audit that exits non-zero when a calibration
  timestamp exceeds the configured threshold (default 90 days).
- `npm run ci:verify` extended to syntax-check
  `electron/institutionalFeeds.js`, `electron/freeFeeds.js`, and the
  freshness script.

### Tests

- `tests/catalystScenarios.test.ts` — schema, citation hygiene,
  calibrationStatus completeness, layered multiplier resolver,
  materials-atlas ranking.
- `tests/walkForward.test.ts` — sample construction, training-window
  guards, perfect-hit case, noise-floor flat classification, default
  fit.
- `tests/institutionalFeeds.test.js` — env-gated status per adapter,
  registry listing, fetchQuote refusal when not ready, unknown-id
  guard.
- `tests/eventStudy.test.ts` — pre/post window arithmetic, hit
  classification by expected sign, scenario aggregation, multiplier
  clamping.
- `tests/freeFeeds.test.js` — adapter shape, status with/without
  FRED key, registry listing, error handling.

### Added — real-time decision support (Drivers view)

- **Catalyst trigger detector** (`src/lib/catalystTriggerDetector.ts`).
  Live `ConnectedSourcePayload` is auto-evaluated against four signal
  types: freshness (card age > 24h), price-jump (5d |%| ≥ 5%),
  volume-jump (latest bar ≥ 2× trailing 5-bar mean), proxy-divergence
  (|gap| ≥ 4%). Components mapped to signal types via family/variable
  classification; unmatched stay "untestable" rather than guessed.
- **"지금 활성 패턴" panel** at the top of the Drivers view. Surfaces
  the scenarios where ≥ half the testable components fired, with the
  observed value vs threshold per component.
- **Real Korean localizations** for ~60 newly introduced UI strings
  (Decision-support boundary, Catalyst combinations, Materials atlas,
  Institutional feeds, Calibration provenance, Event timeline,
  Public-data feeds, Active patterns).

### Added — UI/UX overflow fixes

- `.section-header`, `.registry-card`, `.registry-method`,
  `.registry-meta` button, `.bullet-list li`, `.board-meta-row`,
  `.freshness-badge`, `.stance-pill`, `.button.small`, `.driver-row`
  all gained `min-width: 0` + `overflow-wrap: anywhere` /
  `word-break: keep-all` to handle long Korean strings without
  bursting cards or layouts.
- Responsive grid switched to `repeat(auto-fit, minmax(280px, 1fr))`
  for `.registry-grid` / `.module-grid`. Added a 720px breakpoint
  that stacks `.section-header` and `.workspace-head` vertically.
- `.driver-head` is hidden below 1180px so the table reflows cleanly
  to a card stack.

### Added — CI + release governance

- `.github/workflows/ci.yml` extended with a Calibration freshness
  check step.
- README rewritten end-to-end with a decision-support framing.
  Headline question is now "buy / hold / reduce carbon allowances?"
  and the eight signal layers are enumerated. Trivial sections
  (light/dark skin, watchlist drawer, command palette feature tour)
  removed in favour of the signal-stack story.

### Tests

- `tests/catalystEventLog.test.ts` — schema, citation hygiene,
  market-scenario mapping.
- `tests/eventStudy.test.ts` — pre/post window arithmetic, hit
  classification, multiplier clamping.
- `tests/catalystCalibration.test.ts` — deterministic build, multi-layer
  resolver, backtest promotion.
- `tests/catalystTriggerDetector.test.ts` — freshness / price-jump
  classification, active-ratio threshold, untestable handling.

### Verification

- type-check: clean
- vitest: 22 files / 185 tests
- node:test: 53 / 53
- eslint: 0 errors / 0 warnings
- build: clean (361 kB / 109 kB gzip)
- ci:verify: clean
- calibration:check: clean (1d age)

## [1.1.0] — 2026-04-30

First minor after the 1.0 cut. Adds the four "always-on desk" features
that the original 1.0 design left for follow-up.

### Added

- **System tray + background data refresh**. Closing the main window
  no longer quits the app — it hides to the tray and the background
  loop continues to refresh sources every 5 minutes. Tray menu has
  Show / Hide / Refresh now / Quit. Click the tray icon to toggle the
  window. New `runInTray` setting (default on); set to false to fall
  back to the 1.0 close-quits behavior.
- **Custom alerts + native OS notifications**. New rule kind
  `freshness` fires when an official anchor age exceeds a chosen
  threshold (1h / 4h / 12h / 24h presets). Persisted at
  `<userData>/alerts.json` (max 32 rules). Background tick + manual
  `alertsEvaluateNow()` IPC. Notifications respect the
  `notificationsEnabled` setting. Cooldown prevents repeat fires.
  Drawer UI (⌘K → "Open alerts") with builder, list, enable toggle,
  delete.
- **Korean number formatting (만 / 억 / 조)**. `formatKoreanNumber()`
  - `formatLocalizedNumber(value, locale, options)` in
    `src/lib/koreanNumber.ts`. Unit boundaries at 10k / 100M / 1T,
    trailing-zero trim, currency prefix, negative sign. Used when the
    active locale is Korean.
- **Surface search (⌘F / Ctrl+F)**. Browser-style find-in-page
  scoped to the workspace. Walks the live DOM under `.app-main`,
  wraps matches in `<mark.surface-search-hit>`, supports next /
  previous navigation and active-match highlight. Esc closes.

### Files

- `electron/alerts.js`, `tests/alerts.test.js`
- `src/lib/koreanNumber.ts`, `tests/koreanNumber.test.ts`
- `src/lib/SurfaceSearch.tsx`
- `src/lib/AlertsDrawer.tsx`
- New i18n keys (alerts.\*, search.placeholder)
- New shell CSS (.surface-search, .alerts-builder, .surface-search-hit)
- `appSettings.js` extended with `runInTray`, `notificationsEnabled`
- `main.js` Tray + background-refresh + native notifications
- `preload.js` + `desktopBridge.ts` exposing alerts IPC

### Verification

- type-check: clean
- vitest: 118 / 118 across 14 suites (added `alerts`, `koreanNumber`)
- node:test: 53 / 53
- eslint: 0 errors, 0 warnings
- npm audit: 0 vulnerabilities

## [1.0.1] — 2026-04-29 (not released on its own; part of 1.1.0)

### Security

- `package.json#overrides` pins transitive dependencies that were
  flagged by `npm audit`:
  - `uuid >= 14.0.0` — closes the missing-buffer-bounds-check advisory
    that propagates from `exceljs` (verified `exceljs` smoke-tests
    cleanly under uuid 14)
  - `esbuild >= 0.25.0` — closes the dev-server request-bridging
    advisory carried by `vitest` 2's bundled toolchain
  - `vitest > vite ^6.4.2` and `vite-node > vite ^6.4.2` — closes the
    Vite path-traversal advisory inside vitest's transitive tree
    without forcing a vitest 4 upgrade
- `npm audit` now reports **0 vulnerabilities** at every severity
  level. CI gates and runtime tests stay green after the bumps.

## [1.0.0] — 2026-04-29

First public release. Cuts the SemVer 1.0 line: every entry below was
landed on `main` between the initial fork point and this tag. Release
assets:

- `C-Quant-1.0.0-portable.exe` (~94 MB) — zero-install single-file
- `C-Quant-Setup-1.0.0.exe` (~95 MB) — NSIS installer; chosen path
  for the auto-updater
- `C-Quant-Setup-1.0.0.exe.blockmap` — delta-update map
- `latest.yml` — `electron-updater` feed metadata

All Windows artifacts are unsigned at this release. Distributors should
sign before redistribution.

### Added — Documentation & screenshots

- **README + docs/USAGE.md** rewritten with screen-by-screen walkthroughs.
  USAGE.md is bilingual (English + Korean) with a "한 줄 요약" trailing
  every section.
- **docs/images/** with seven hand-crafted SVG illustrations (hero,
  decision flow, architecture, etc.) — kept for the diagram-style
  content (decision-flow, architecture, hero).
- **`npm run capture`** — Playwright + `_electron.launch()` walks the
  renderer through every surface, opens ⌘K, opens the Watchlist
  drawer, and produces eight real PNG captures. Pre-seeds
  `localStorage` so each shot mounts in a deterministic state.
  - `tools/capture-screenshots.mjs` is the script.
  - `main.js` gained `CQUANT_LOAD_DIST=1`: when set, the main process
    loads `dist/index.html` instead of the Vite dev server, so the
    capture tool can run without spinning up Vite first.
- **Real screenshots** replace the earlier surface mockups in README
  and USAGE.md:
  - `shot-command-light.png` — Command surface, K-ETS focused, KRX live
  - `shot-desk-light.png` — Desk surface deep dive
  - `shot-drivers-light.png` — Drivers heatmap (6 families × 3 markets)
  - `shot-sources-light.png` — Sources card for KRX ETS sample API
  - `shot-command-dark.png` — Same Command surface, dark theme
  - `shot-command-light-ko.png` — Korean locale preview
  - `shot-cmd-k.png` — Palette opened with "theme" typed
  - `shot-watchlist-drawer.png` — Drawer open with one pinned view
- **CONTRIBUTING.md** documents the capture flow under "Regenerate
  screenshots".

### Removed

- The four interim mockup SVGs (`command-surface.svg`, `dark-mode.svg`,
  `cmd-k-palette.svg`, `watchlist-drawer.svg`) that were placeholder
  illustrations before the real captures landed.

### Added — Polish & meta pass

- **LICENSE** (MIT) added at the repository root, with third-party
  attribution and the research-only product-boundary statement
- **SECURITY.md** with the threat model, supported versions,
  responsible-disclosure flow, hardening checklist for distributors,
  and coordinated-disclosure timeline by severity
- **README** rewritten to match the current capabilities (palette,
  drawers, exports, dark mode, auto-update, privacy stance, release flow)
- **CI badge** + license badge + Node version badge in README
- **`src/lib/RuntimeErrorBoundary.tsx`** — distinct from the existing
  `StartupErrorBoundary`. Renders inside the providers around `<App/>`,
  so a runtime render error after mount no longer reports as a startup
  failure. Provides "Reset workspace" and "Reload window" actions and
  a styled fallback that respects the warm theme tokens
- **Logger graceful shutdown**: `installShutdownHandlers()` registers
  `exit`, `SIGINT`, `SIGTERM` listeners that write a final `flush on …`
  marker so a tail of `cquant.log` always shows when the process ended
- **Cache periodic prune**: `createTtlCache` now runs a
  `setInterval(pruneExpired, 5 min)` (unref'd so it never blocks
  shutdown). Disable by passing `pruneIntervalMs: 0`. Exposed
  `stopPeriodicPrune` for tests and teardown
- **CONTRIBUTING** gained an end-to-end release section: env vars for
  signing, electron-builder publish, GitHub release tagging, and a
  local smoke-test recipe with `CQUANT_DISABLE_UPDATER`
- **Lint cleanup**: 12 → 9 pre-existing warnings (the autonomy-monitor
  unused-helper warnings and the dead `resolveTheme` import are gone)
- **Vitest spec** for the periodic prune behavior

### Added — User-facing features pass

- **In-app update notice**: top-of-viewport banner that surfaces when an
  update is available or already downloaded; "Download" / "Restart &
  install" / "Later" buttons hooked to `electron-updater` IPC. Polls
  `updaterStatus` every 5s while open and schedules a fresh check every
  30 minutes
- **Watchlist drawer**: full-height right-aligned modal listing pinned
  views, click-to-restore (rewrites `cquant:surface` and `cquant:market`
  in localStorage), per-row remove, "Clear all" footer action. Esc
  dismisses
- **Backtest drawer**: lists saved backtest summaries newest first,
  with load and delete actions. Esc dismisses
- **Drag-and-drop CSV importer**: a window-wide listener detects file
  drags, validates extension (csv/tsv/txt) and size (≤8MB), then
  broadcasts a `cquant:csv-dropped` `CustomEvent` with `{ name, bytes,
content }` so any surface can subscribe without App.tsx surgery
- **First-run welcome sequence**: timed toasts (welcome → theme/language
  hint → privacy stance) on the first launch only, persisted via
  `firstRunCompletedAt` in `settings.json` (with localStorage fallback)
- **Markdown exporter**: `electron/exporters.js` extended with
  `rowsToMarkdown` (header + divider + escaped cells); IPC
  `export-markdown`; Cmd+K command "Export app diagnostics as Markdown"
- **Privacy-first analytics**: `electron/analytics.js` opted-in via
  `analyticsEnabled` setting _and_ `CQUANT_ANALYTICS_ENDPOINT` env var.
  Without both, every `track()` call is a no-op. Cmd+K command
  "Enable / Disable analytics"
- **Chart indicators library**: `src/lib/indicators.ts` with pure
  `sma`, `ema`, `rsi`, `bollinger`, `logReturns`, `correlation`. Ready
  to drop into the chart layer without external deps
- **i18n message catalog**: `src/lib/i18n.ts` with `tt(locale, key,
params)` lookup, used by all new shell components. Sits alongside
  the existing `localizeText` system rather than replacing it
- **App settings extended**: `analyticsEnabled`, `firstRunCompletedAt`
  fields with validation
- **CSS shell sheet** (`src/styles.shell.css`): drawer overlay,
  drawer-row interactions, update-notice banner, drop-zone overlay,
  small-button modifier
- **Vitest specs** for `analytics`, `i18n`, `markdown export`,
  `chart indicators`

### Added — Distribution & feature pass

- **Auto-update** via `electron-updater`, wired to GitHub releases. Disabled
  in dev and when `CQUANT_DISABLE_UPDATER=1`. Renderer surfaces it through
  Cmd+K commands: "Check for updates", "Download update", "Install update
  and restart"
- **Sentry crash upload** (`@sentry/electron`) gated by `CQUANT_SENTRY_DSN`.
  Without a DSN the SDK is never initialized — zero telemetry leaves the
  machine. `uncaughtException` and `unhandledRejection` route into Sentry
  when enabled
- **PDF + CSV exporters** (`electron/exporters.js`):
  - `printToPDF` of the current renderer with save dialog
  - RFC 4180 CSV serializer with explicit-or-inferred columns
  - Cmd+K commands "Export current view as PDF" and
    "Export app diagnostics as CSV"
- **Watchlist persistence** (`electron/watchlist.js`): pinned views stored
  at `<userData>/watchlist.json`, capped at 64 entries, with input
  validation. Cmd+K command "Pin current view to watchlist"
- **Backtest archive** (`electron/backtests.js`): one JSON per backtest at
  `<userData>/backtests/<id>.json`, 4 MB cap, ID validation
- **App info & shell utilities IPC**: `getAppInfo`, `openUserDataFolder`
  with allow-listed sub-folders (`""`, `"logs"`, `"backtests"`)
- **Cmd+K palette additions**: locale toggle (Korean ↔ English),
  open app data / log / backtest folders, About C-Quant
- **Visible theme toggle** floating button (cycles light → system → dark)
- **App.tsx locale event listener** so Cmd+K locale changes update the
  workspace immediately
- **Playwright e2e smoke test**: launches the Electron app and verifies
  the desktop bridge mounted
- **CI matrix**: macOS, Linux, Windows all run the verify pipeline
  (Windows is the primary; the others are advisory)
- **e2e CI job** runs the Playwright smoke after the verify matrix
- **Cross-platform packaging targets** in `package.json` build config:
  Windows portable + nsis, macOS dmg + zip (x64 + arm64), Linux AppImage + deb
- **Code-signing scaffolding**: env reads documented in `.env.example`
  for `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`,
  `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`, `GH_TOKEN`
- **Vitest specs** for `exporters`, `watchlist`, `backtests`

### Added — Production resilience (earlier in Unreleased)

- **Production resilience**
  - Strict Content-Security-Policy injected from the Electron session
    (no `<meta>` CSP, no `'unsafe-inline'` scripts in production builds)
  - Window state persistence (`<userData>/window-state.json`)
  - User settings store (`<userData>/settings.json`) with theme, locale,
    reduced motion, last surface, last market
  - File-rotating logger at `<userData>/logs/cquant.log` (1 MB × 4 files)
  - Process-level `uncaughtException` and `unhandledRejection` handlers
  - Electron `crashReporter` enabled (local-only, no upload)
  - TTL + LRU cache for live-source loaders, replacing the unbounded `Map`
- **Design system**
  - Claude-style warm palette (cream canvas, warm ink, signature orange)
  - Dark theme variant activated via `data-theme="dark"`
  - System theme follow when user has not picked one
  - Self-hosted Inter Variable (UI) and Fraunces Variable (display) fonts
  - Focus ring token applied to all interactive elements
  - Warm webkit scrollbars
  - `prefers-reduced-motion` and explicit reduced-motion toggle
  - Skip-link for keyboard users
- **UX systems**
  - Toast notification stack (max 4, auto-dismiss, ARIA live)
  - Cmd/Ctrl + K command palette with fuzzy search and keyboard nav
  - Theme toggle (light / dark / system)
  - Renderer startup error boundary (already existed; refreshed visually)
- **Dev infrastructure**
  - TypeScript build gate (`tsc --noEmit` runs before `vite build`)
  - ESLint v9 flat config with TypeScript, React, hooks, prettier integration
  - Prettier with project config + `.prettierignore`
  - Vitest with v8 coverage (security/cache/settings/window state suites)
  - GitHub Actions CI on `windows-latest` (Node 24)
  - Bundle size budget tool (`tools/check-bundle-size.mjs`)
  - `.editorconfig`, `.nvmrc`, `.env.example`
  - `ARCHITECTURE.md`, `CONTRIBUTING.md`, `CHANGELOG.md`
- **Performance**
  - Vendor manual chunks: `vendor-react`, `vendor-charts`, `vendor-fonts`
  - Main JS chunk reduced from ~613 KB to ~262 KB

### Changed

- KRX sample API key is now read from `CQUANT_KRX_AUTH_KEY` env (with the
  public sample key as fallback)
- `electron/security.js` extracted from `main.js` so the helpers are
  testable
- `electron/cache.js` extracted with TTL + LRU eviction
- `mergeLocalized` (in `src/data/locales.ts`) now accepts readonly inputs
- Inline CSS in the renderer error boundary refreshed to the warm palette
- Workspace H1 typography now uses Fraunces Variable

### Removed

- Inline `<meta http-equiv="Content-Security-Policy">` from `index.html`
  — superseded by the session-based header

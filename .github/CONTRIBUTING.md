# Contributing

Bug reports, corrections of facts and small improvements are welcome. For anything larger, please open
an issue first.

C-Quant shows and explains official prices. Changes that place orders, hold assets, forecast prices or
give personal advice do not fit the project.

## Set up

You need Node.js 24 or later. With nvm on Windows, run `nvm install 24` and `nvm use 24`; on macOS and
Linux, `nvm use` reads the version from `.nvmrc`.

```bash
npm install
npm run dev
```

This starts Vite and Electron. No key is needed. If you have your own key for the KRX Open API, copy
`.env.example` to `.env` and enter it there.

## Checks

CI runs these on every pull request:

```bash
npm run type-check
npm run lint
npm run format:check
npm run encoding:check   # Korean text damaged by a wrong encoding
npm run ci:verify        # syntax of the main process and the scripts
npm test
npm run build
npm run bundle:check
npm run e2e              # needs the build; opens real windows for about a minute
```

`npm run package:dir` followed by `npm run smoke:dir` checks the packaged app on Windows.

## Data and sources

- Use the exchange, the regulator or the law first, then the original paper. Use press reports only when
  there is nothing better.
- Every fact needs a link that you have opened yourself, with the date in `accessed`.
- Do not present a page that has no documented API as an API.
- Never fill a gap with an estimate. No price is better than a wrong one.
- Say how sure a statement is. The sizes of the scenarios are assumptions as long as the event study
  does not confirm them; [MODEL_CARD.md](../docs/MODEL_CARD.md) explains the rules.

Every quarter, the events, scenarios and market rules need a review. The steps are in
[Keeping it current](../docs/MODEL_CARD.md#6-keeping-it-current). `npm run calibration:check` fails when
the last review is more than 90 days old.

## Texts

Every text in the app exists in Korean and English, side by side in the code: `t("새로고침", "Refresh")`
in components, `{ ko, en }` in the data files. Add both in the same change. If you do not speak one of
the languages, say so in the pull request.

## Pull requests

- One subject per pull request, with a short title and the reason for the change.
- Add a test for changed logic in `electron/`, `src/lib/` and `src/data/`.
- Attach a picture for changes of the interface, in both themes.
- After a visible change, run `npm run build` and `npm run capture` to renew the pictures in
  `docs/images`. They show made-up prices, because the exchanges do not let others publish theirs.

[ARCHITECTURE.md](../docs/ARCHITECTURE.md) shows where things are.

## Releases

For maintainers:

1. Update the version with `npm version <x.y.z> --no-git-tag-version`, and add the section for it to
   `CHANGELOG.md`. The release notes are taken from there.
2. Run the checks above, then `npm run package:portable` and `npm run smoke:release`. Merge.
3. Create and push the tag `v<x.y.z>`. The [release workflow](workflows/release.yml) builds the files
   for Windows, macOS and Linux and attaches them to a draft release.
4. Try the files of the draft, the macOS ones on a Mac if possible, then publish it. Installed copies
   on Windows and Linux find the update by themselves.

The files are not code-signed. To sign them, a certificate and changes to the `build` section of
`package.json` and to the workflow are needed.

## Reporting a bug

Open an [issue](https://github.com/hyunjin-kor/C-Quant/issues) with the version, your system, and what
you did, expected and saw. For problems with loading or starting, attach `cquant.log` (**Settings > Log
folder**). Please report security problems as described in [SECURITY.md](SECURITY.md).

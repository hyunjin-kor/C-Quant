<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark-en.png"/>
    <img src="docs/images/banner-light-en.png" alt="C-Quant: official carbon prices of the EU, Korea and China. The overview screen shows the price of each market, the last four weeks and the conditions met now." width="100%"/>
  </picture>
</p>

<p align="center">
  <a href="https://github.com/hyunjin-kor/C-Quant/actions/workflows/ci.yml"><img src="https://github.com/hyunjin-kor/C-Quant/actions/workflows/ci.yml/badge.svg" alt="CI"/></a>
  <a href="https://github.com/hyunjin-kor/C-Quant/releases"><img src="https://img.shields.io/github/v/release/hyunjin-kor/C-Quant" alt="Latest release"/></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"/></a>
</p>

<p align="center">
  <a href="https://github.com/hyunjin-kor/C-Quant/releases/latest">Download</a> ·
  <a href="docs/USAGE.md">User guide</a> ·
  <a href="docs/MODEL_CARD.md">How it reads the market</a> ·
  <a href="CHANGELOG.md">Changes</a> ·
  <b>English</b> ·
  <a href="README.ko.md">한국어</a>
</p>

C-Quant reads the prices that the exchanges publish and shows them with their source and date. Next to
them it explains what moves each market, from the cap and the auctions to gas prices, with a source for
every statement. It is for people who follow carbon prices and want to check where each number comes
from. The whole app is available in English and Korean.

- **Overview:** the latest official prices, how they moved in the last four weeks, and the next
  surrender deadlines.
- **Prices:** charts of the official prices, and a comparison with listed products such as CO2.L and
  KRBN.
- **Drivers:** price drivers, combinations of conditions to watch, and past policy events with the
  price move around them.
- **Sources:** the publisher, access method, connection and date of everything the app reads.

It also notifies you when a price moves by a percentage that you choose, or when there has been no
new price for some days.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/prices-dark-en.png"/>
    <img src="docs/images/prices-light-en.png" alt="Official prices: chart of the K-ETS price with the daily volume" width="98.5%"/>
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/drivers-dark-en.png"/>
    <img src="docs/images/drivers-light-en.png" alt="Drivers with their sources: the entry on the Korean market stability reserve, with an explanation and links to its sources" width="49%"/>
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/alerts-dark-en.png"/>
    <img src="docs/images/alerts-light-en.png" alt="Alerts: three rules for price moves and missing prices" width="49%"/>
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/conditions-dark-en.png"/>
    <img src="docs/images/conditions-light-en.png" alt="Conditions to watch: combinations of conditions and how many of them are met" width="49%"/>
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/dates-dark-en.png"/>
    <img src="docs/images/dates-light-en.png" alt="Deadlines: the next surrender date of each market" width="49%"/>
  </picture>
  <br/><sub>The prices in the pictures are made up.</sub>
</p>

> [!NOTE]
> C-Quant is for information only. It takes no orders, makes no price forecasts and gives no
> investment advice.

## Install

Download the file for your system from the
[latest release](https://github.com/hyunjin-kor/C-Quant/releases/latest). There is no account and no
key to set up. Windows 10 and 11 are the main platform. The files for macOS and Linux are built
automatically and are tested less.

| System  | File                                                              | Updates                                                  |
| ------- | ----------------------------------------------------------------- | -------------------------------------------------------- |
| Windows | `C-Quant-Setup-<version>.exe`                                     | The app tells you; download and install it there         |
| Windows | `C-Quant-<version>-portable.exe` (runs without installing)        | Quit the old copy from the tray, then start the new file |
| macOS   | `C-Quant-<version>-arm64.dmg` (Apple silicon), `-x64.dmg` (Intel) | Download the new file yourself                           |
| Linux   | `C-Quant-<version>-x86_64.AppImage`, `-amd64.deb`                 | The app tells you; download and install it there         |

The files are not code-signed, so your system will warn you:

- **Windows:** choose **More info**, then **Run anyway**. If Smart App Control is on, Windows blocks
  unsigned apps that it does not know, and you cannot make an exception for a single app.
- **macOS:** open the app once, then allow it under **System Settings > Privacy & Security > Open
  Anyway**. The macOS files have not been tried on a real Mac yet.

On Linux, make the AppImage executable first. On Ubuntu 22.04 and later it also needs the package
`libfuse2` (`libfuse2t64` since 24.04). The deb file does not.

[Using C-Quant](docs/USAGE.md) explains the screens, alerts, shortcuts and files.

## Data

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/flow-dark-en.png"/>
    <img src="docs/images/flow-light-en.png" alt="The EU ETS price comes from the European Energy Exchange, the K-ETS price from the Korea Exchange and the China ETS price from the Shanghai Environment and Energy Exchange." width="100%"/>
  </picture>
</p>

| Market | Official price                                    | Source                                                                                                              |
| ------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| EU ETS | Auction clearing price of EU allowances           | [EEX](https://www.eex.com/en/markets/environmentals/eu-ets1-eu-ets2-auctions/eu-ets1-auctions), official file       |
| K-ETS  | Closing price of the most traded allowance year   | [Korea Exchange](https://ets.krx.co.kr/contents/ETS/03/03010000/ETS03010000.jsp), official web flow or KRX Open API |
| China  | Composite closing price of the national allowance | [Shanghai Environment and Energy Exchange](https://shyx.cneeex.com/), official web flow                             |

"Official web flow" means that the app asks for the same data as the public web page. Exchange rates
come from the European Central Bank. Comparison products come from an unofficial Yahoo Finance feed and
are shown apart from the official prices. When a source fails, the app shows the last value with its own
date, or no value at all. It never fills a gap with an estimate.

The data belongs to its publishers, and most of them restrict reuse. Read
[Data terms and limits of use](docs/COMPLIANCE.md) before you publish or redistribute anything.

## How far you can trust it

- The summary of the last four weeks is a fixed rule applied to past prices. It is not a signal.
- The app lists 17 combinations of conditions and gives a size for the price move of each. **All 17
  sizes are assumptions.** We tested the 14 combinations that have enough past events. For none of
  them do the statistics show a larger move than in randomly chosen months. That does not prove that
  there is no effect.
- The importance and direction of each driver are judgements based on the linked sources.

[How C-Quant reads the market](docs/MODEL_CARD.md) has the rules, the results and their limits.

## Development

You need Node.js 24 or later.

```bash
npm install
npm run dev      # Vite and Electron
npm test         # unit tests
npm run build    # type check and production build
npm run e2e      # end-to-end tests, after a build
```

Electron, React, TypeScript and Vite. The main process loads all data; the window has no network
access. [ARCHITECTURE.md](docs/ARCHITECTURE.md) shows how the parts fit together,
[CONTRIBUTING.md](.github/CONTRIBUTING.md) explains the checks, and [CHANGELOG.md](CHANGELOG.md)
lists the changes. Please report security problems as described in
[SECURITY.md](.github/SECURITY.md).

## Licence

[MIT](LICENSE) for the code and texts of this project. Data and third-party packages keep their own
terms; see [NOTICE](NOTICE).

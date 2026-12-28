# Data terms and limits of use

Reviewed on 2026-12-25 for version 2.0.0. This page describes what the app does and what its
sources say about reuse. It is not legal advice.

## 1. What C-Quant is

C-Quant is a desktop app for viewing prices and background information on the EU ETS, the K-ETS and
the China national ETS. It does not

- place, route or settle orders, or hold allowances or money;
- give advice for a particular person or company;
- forecast prices or set price targets;
- replace the documents that a regulated report has to cite.

The app shows how it derives every statement about a market. The rules, the evidence and the limits
are in [MODEL_CARD.md](MODEL_CARD.md).

## 2. Whose data it is

The [MIT licence](../LICENSE) covers the code and the texts of this project. It does not cover the
data. Prices belong to the exchanges and providers below, and the app gives nobody a right to
redistribute them. The terms were read on 2026-12-25.

| Source                                                         | What the app reads                                                   | Access                                      | Asked at most every                                                       |
| -------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------- |
| [EEX][eex]                                                     | Yearly workbook with the EU auction results                          | Official file                               | 10 minutes                                                                |
| [Korea Exchange (KRX)][krx]                                    | Daily prices and today's prices of the K-ETS                         | Official web flow, or the KRX Open API      | 30 minutes; on weekdays from 10:00 in Seoul also today's prices, 1 minute |
| [Shanghai Environment and Energy Exchange][shanghai]           | Daily composite price history of the national market                 | Official web flow                           | 30 minutes                                                                |
| [Ministry of Ecology and Environment of China (MEE)][ministry] | Date, title and link of the latest release about the carbon market   | Official web flow                           | 1 hour                                                                    |
| [European Central Bank (ECB)][ecb]                             | Euro reference rates                                                 | Official API                                | 6 hours                                                                   |
| [Yahoo Finance][yahoo]                                         | Prices of the comparison products (CO2.L, KRBN, KCCA, TTF and Brent) | Unofficial chart feed, not a documented API | 1 minute                                                                  |

The app refreshes every five minutes, once more half a minute after its start, and when you return to
its window. The last column is the shortest time between two successful requests for the same data;
after a failure the app asks again at the next refresh. "Official web flow" means that the app repeats
the request that the public page itself makes when somebody opens it, without a login or a key.
Requests carry the user agent of an ordinary browser and no personal data.

What the publishers say:

- **EEX** allows one unchanged copy for personal, non-commercial use. Publishing or passing on its
  data, and any commercial use, need its written approval
  ([disclaimer](https://www.eex.com/en/disclaimer)).
- **KRX** does not allow its data to be reproduced, passed on or published without its permission
  ([disclaimer](https://data.krx.co.kr/templets/mdc/disclaimer_p1.jsp)), and its
  [robots.txt](https://ets.krx.co.kr/robots.txt) asks automated programs to stay away from the ETS
  site. The route that KRX offers to programs is the [KRX Open API](https://openapi.krx.co.kr/) with a
  registered key, for non-commercial use and without passing the data on
  ([terms](https://openapi.krx.co.kr/contents/OPP/INFO/OPPINFO005.jsp)). To use it, set the environment
  variable `CQUANT_KRX_AUTH_KEY`; the app then no longer reads the web page and shows closing prices only. The project has no
  registered key, so this route has not been tested against the live service.
- **The Shanghai exchange** does not allow its composite prices to be published without its consent,
  and asks reposts to name the source
  ([notice of 31 December 2025](https://overview.cneeex.com/c/2025-12-31/497007.shtml), in Chinese).
- **The ECB** allows free use if its figures are reproduced accurately and the ECB is named as the
  source ([disclaimer](https://www.ecb.europa.eu/services/using-our-site/disclaimer/html/index.en.html)).
- **Yahoo** does not document this feed, and its general
  [terms of service](https://legal.yahoo.com/us/en/yahoo/terms/otos/index.html) do not allow data to
  be collected automatically without permission. The app reads single charts for display and stores
  nothing. If that does not fit your use, take the comparison prices from a licensed source.

Before you publish a chart or a saved PDF, or use the prices at work, check the terms of the source
and ask for permission where they require it.

## 3. Prices stored in this repository

The event study needs a price history, so the repository contains one value per month and market.
Because of the terms above, the values are an index (first month = 100) instead of prices.

- **EU:** the last auction price of each month, from the EEX workbooks (January 2020 = 100).
- **Korea:** the closing price on the last trading day of each month, from KRX (January 2020 = 100).
- **China:** the composite closing price on the last trading day of each month, from the Shanghai
  exchange (July 2021 = 100).

They are stored in [officialMonthlyCloses.ts](../src/data/officialMonthlyCloses.ts), which
`npm run prices:update` rebuilds from the sources, and in
[historicalPriceAnchors.ts](../src/data/historicalPriceAnchors.ts), which holds the EU values of 2018
and 2019, entered by hand. The licence of this project does not cover them either. The texts of the app
quote a few single prices and link their source.

## 4. Licensed data

The app contains no connection to licensed market data. The Sources screen lists Bloomberg, LSEG
(Refinitiv), ICE and EEX with the environment variables that a licensed user would have to set.
Without them the status is "Not configured"; the app never fills the gap with an estimate.

## 5. If you use the output for others

- In the EU, emission allowances are financial instruments (Directive 2014/65/EU, Annex I,
  Section C, point 11), and Article 20 of Regulation (EU) No 596/2014 sets rules for people who
  produce or pass on investment recommendations. C-Quant makes no recommendation. If you publish one
  that builds on it, those rules are yours to follow, as are the rules of other countries.
- The figures for abatement technologies are ranges from the studies linked next to them. For a
  sustainability report, take the figure from the study itself.
- The app cannot recognise inside information and does not warn about it.

## 6. Privacy

C-Quant collects no usage data and sends no crash reports. Settings, saved views, alert rules and
logs stay on your computer. The app contacts only the sources above and GitHub, where it looks for a
new version. Details are in [SECURITY.md](../.github/SECURITY.md).

[eex]: https://www.eex.com/en/markets/environmentals/eu-ets1-eu-ets2-auctions/eu-ets1-auctions
[krx]: https://ets.krx.co.kr/contents/ETS/03/03010000/ETS03010000.jsp
[shanghai]: https://shyx.cneeex.com/
[ministry]: https://www.mee.gov.cn/ywgz/ydqhbh/wsqtkz/
[ecb]: https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html
[yahoo]: https://finance.yahoo.com/

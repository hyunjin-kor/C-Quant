# How C-Quant reads the market

Reviewed on 2026-12-25 for version 2.0.0.

C-Quant contains no forecasting model. It does three things: it puts the last four weeks into one
word, it compares a fixed list of conditions with live data, and it shows how prices moved around
similar events in the past. This page gives the rules, the evidence and the limits of each.

## 1. The last four weeks

The Overview describes every market with one of five terms.

| Term              | Rule                                                                                                             |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- |
| Rising or Falling | The official price moved by 3% or more in four weeks.                                                            |
| Little changed    | It moved by less than 3%.                                                                                        |
| Mixed             | It moved by 3% or more, and a product that holds the same allowances moved by 3% or more in the other direction. |
| No read           | There is no official price from four weeks earlier to compare the latest one with.                               |

- The latest official price is compared with the last one at least 28 days before it. The comparison
  product is measured between the same two days. The app shows all four prices with their dates. KRBN
  prices from before a distribution are adjusted for it, so that a payout does not count as a fall.
- The comparison product is CO2.L for the EU, which holds EU allowances, and KRBN for Korea and
  China. KRBN holds neither Korean nor Chinese allowances, so it never changes the term for those
  two markets.
- Old data does not change the term. Without an official price from four weeks earlier it is "No
  read", and without the comparison product it cannot be "Mixed". Next to the term the app lists five
  data checks, for example whether there is an official price from the last five days.
- Four weeks and 3% are choices of this project. They are not estimated from data.

The term describes the past. It is not a forecast and not a recommendation. Before version 2.0.0
this place showed "Buy", "Hold" or "Reduce". The rule behind those words counted fresh data as a
reason to buy, so it was removed.

Code: [src/lib/marketRead.ts](../src/lib/marketRead.ts).

## 2. Conditions to watch together

[src/data/catalystScenarios.ts](../src/data/catalystScenarios.ts) lists 17 combinations of two or
three conditions, 38 conditions in total. Each combination names the mechanism, a past case and its
sources.

- 11 of the 38 conditions can be compared with data that the app reads: surrender dates, auction
  cover ratios, the USD/KRW rate, gas and oil prices, and the K-ETS price against its average. The
  other 27 are marked "Check it yourself". The app does not guess whether a policy notice or a cold
  spell has happened.
- The app sends a message when at least two conditions of a combination are newly met. Only four of
  the 17 have two or more conditions that it can check, so the others never cause one. The Overview
  also lists combinations with a single met condition.
- A condition is never counted as met without current data. A price or an exchange rate is current for
  five days; the last EU auctions stay valid during the winter break.
- Thresholds are choices of this project unless a source is named.

Code: [src/lib/catalystTriggerDetector.ts](../src/lib/catalystTriggerDetector.ts).

## 3. How large the move could be

Every combination comes with a multiple of an ordinary two-month move in the same market, and with
a label that says where the number comes from.

| Label in the app    | Status in the code | Meaning                                                                | Today |
| ------------------- | ------------------ | ---------------------------------------------------------------------- | ----- |
| Assumption          | `heuristic`        | A constant for the type of combination: 1.25, 1.10 or 0.70             | 17    |
| Measured and tested | `backtest`         | The size found in the event study, after passing all three tests below | 0     |
| Tested and reviewed | `calibrated`       | A value that the project owner has reviewed on top of that             | 0     |

### Data

- **Prices:** official month-end prices. EU auction prices since January 2018, K-ETS closes of the
  most traded allowance year since January 2020, and the composite close of the Chinese market
  since July 2021. Events that concern all three markets are measured on the EU price. The prices are
  stored as an index, because the exchanges do not let others publish them
  ([COMPLIANCE.md](COMPLIANCE.md#3-prices-stored-in-this-repository)).
- **Events:** 90 dated events with a source in
  [src/data/catalystEventLog.ts](../src/data/catalystEventLog.ts). An event is included because a
  source shows that a condition occurred, never because of how the price reacted. Recurring events,
  such as the yearly surrender windows, are logged for every year. 78 of the 90 events belong to a
  combination, and 69 of these count in the tests below: for four the price window is incomplete, for
  four it overlaps that of an earlier event of the same combination, and one is then the only event
  left in its combination.

### Method

1. The move around an event is the return over the event month and the following month, minus twice
   the average monthly return of the three months before. An event after the last price of its month
   counts for the next month. The move is capped at 60%.
2. Its size is that move divided by the median move of all months in the same market.
3. A measured size replaces the assumption only if all three tests pass:
   - there are at least two price windows that do not overlap;
   - the events stand out from the same number of randomly chosen months (placebo test, 5% level,
     Holm correction over all tested combinations);
   - the average of the earlier events predicts the size of the next one better than the assumption
     of an ordinary month does.

The windows and limits were fixed before the results were known. Code:
[src/lib/eventStudy.ts](../src/lib/eventStudy.ts), settings and results in
[src/data/catalystCalibration.ts](../src/data/catalystCalibration.ts).

### Result

**None of the 14 combinations with enough events passes.** The app therefore cannot show that any
of them moves prices more than usual.

| Combination                                       | Windows | Average size | p    |
| ------------------------------------------------- | ------- | ------------ | ---- |
| K-ETS: looser carry-over and reserve sales        | 3       | 2.45         | 0.05 |
| China: sector and allocation decisions            | 6       | 2.03         | 0.06 |
| K-ETS: weak won, rising oil, tighter allocation   | 5       | 1.67         | 0.13 |
| All markets: gas and oil rising together          | 9       | 1.55         | 0.14 |
| China: fourth-quarter demand and CCER offsets     | 4       | 1.38         | 0.19 |
| EU: CBAM expansion and less free allocation       | 2       | 1.67         | 0.22 |
| EU: fewer auctions and a tighter cap              | 11      | 1.45         | 0.25 |
| EU: ECB tightening and fund selling               | 2       | 1.23         | 0.40 |
| EU: ETS2 timetable and its price rule             | 3       | 1.01         | 0.51 |
| K-ETS: more auctioning and financial participants | 4       | 0.99         | 0.65 |
| China: late allocation close to the deadline      | 3       | 0.72         | 0.68 |
| EU: surrender deadline and auction demand         | 8       | 0.97         | 0.71 |
| EU: industrial slowdown and financial stress      | 2       | 0.65         | 0.75 |
| K-ETS: surrender deadline and thin trading        | 7       | 0.96         | 0.85 |

Size 1.00 is the median move of the market. p is the probability that randomly chosen months rank at
least as high when all months are ordered by size. With 14 tests, the smallest p would have to be
0.0036 or less.

As a check, the study was run with nine choices of the window: 3, 6 or 12 months before the event
and 1, 2 or 3 months after it. In eight of them no combination passes. With 12 months before and one
after, "industrial slowdown and financial stress" passes narrowly (p = 0.003), on two events. It
fails in the other eight, so its label stays "assumption".

### Limits

- A combination that fails the test is not proven to have no effect. Two to eleven windows and
  monthly prices can only reveal large effects.
- The event month counts in full. Most measured moves therefore also contain price changes from
  before the event, and all of them contain other news of the same two months.
- Most logged events met one condition of their combination, not all of them.
- The Chinese composite price covers listed trades only, and the exchange repeats the last close on
  days without trades.

## 4. Drivers

The driver lists in [src/data/markets](../src/data/markets) are an editorial selection from official
documents and published studies. "Core", "Major" and "Minor" and the direction of the effect are
judgements, each with a source. No number in the app is calculated from them.

## 5. What it is not for

- Trading signals, price targets or automated orders.
- Advice for a particular person or company.
- Replacing the original documents in regulated reporting. Follow the link next to each statement
  and quote that source.

## 6. Keeping it current

- `npm run calibration:check` fails when the last review of the event study or of the combinations
  is more than 90 days old. The review dates are `REVIEWED_AT` in `catalystCalibration.ts` and
  `SCENARIOS_REVIEWED_AT` in `catalystScenarios.ts`. Change them only after a real review.
- `npm run prices:update` rebuilds the month-end prices since 2020 from the official sources.
- After a change to events, prices or settings, run the tests, compare the results with the table
  above, and describe the change in [CHANGELOG.md](../CHANGELOG.md).

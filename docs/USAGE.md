# Using C-Quant

[한국어](USAGE.ko.md)

C-Quant shows the official prices of the EU ETS, the K-ETS and the China national ETS with their
source and date, and explains what moves them. It places no orders and gives no investment advice.
The [README](../README.md#install) explains how to install it.

## 1. The first start

- Choose the language in the welcome window. You can change it later in the **Settings**.
- When you close the window, the app stays in the tray next to the clock and keeps checking your
  alert rules. To end it, right-click the tray icon and choose **Quit**. If you switch this off in
  the **Settings**, closing the window ends the app (on a Mac, press `⌘Q`).
- Choose a screen on the left and a market at the top. The market applies to all screens.

## 2. The four screens

The prices in the pictures are made up.

### Overview

Where the three markets stand now.

- **Market cards:** the latest official price of each market, the change against the price before,
  and its date. Click a card to show that market below.
- **The last four weeks:** `Rising`, `Falling`, `Little changed`, `Mixed` or `No read`, with the two
  prices that were compared and the levels at which the word would change. It sums up past prices and
  is not a forecast.
- **Data checks:** five checks of the data behind that summary.
- **Conditions met now:** the conditions that the app can check against data and that are met today.
  When data is missing, it also says how many conditions could not be checked.
- **Dates and notices:** surrender deadlines, the winter break of the EU auctions, and the latest
  notice of China's environment ministry.
- **Rules in force and pending:** allocation, cap, penalties and the like, each with its source.

When you start the app again, a line at the top shows which prices and conditions have changed since
the last run.

### Prices

![Chart of the official K-ETS price with the daily volume](images/prices-light-en.png)

- The table compares the three official prices in their own currency and in euro.
- The chart of the official price shows a line or candles (K-ETS and China). Move the mouse over it,
  or select it and press the left and right arrow keys, to read the values of a day. **Show as
  table** lists the latest values, and **Save as CSV** stores the prices of the chart, about the last
  three to four months, in a file.
- **Comparison product** shows listed products (CO2.L, KRBN, KCCA) and gas and oil futures over one
  day to one year.
- **Relative move over the same period** sets the official price and the comparison product to 100 on
  their first common day. Each stays in its own trading currency.

### Drivers

![One price driver, the Korean market stability reserve, opened to show its explanation and sources](images/drivers-light-en.png)

- **Price drivers** are grouped into policy, power and industry, fuels, economy, weather and trading.
  Open an entry for the evidence and its sources.
- **Conditions to watch together** are combinations that may move the price further than a single
  driver would. Conditions that the app checks are marked `Met`, `Not met` or `No current data`; you
  have to check the others yourself. Every size given for a move is an **assumption**: tested against
  past events, none of the combinations was confirmed by the statistics.
  [MODEL_CARD.md](MODEL_CARD.md) has the details.
- **Policy and market events** lists past events with date and source, and the price move over the two
  months from the month named there, measured against the earlier trend. The price itself may have
  moved the other way.
- **Abatement technologies** covers technologies that can change the demand for allowances over many
  years.

### Sources

![Sources screen with publisher, access method, status and latest date](images/sources-light-en.png)

The publisher, access method, status and latest date of everything the app reads. When a source fails,
the reason stands below its status. Open the original here before you quote a number.

## 3. What the official price is

| Market | Price shown                                                      | When it changes                                                                                        |
| ------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| EU ETS | Clearing price of the EEX auctions of general allowances         | Once per auction day. There are no auctions from mid-December to early January.                        |
| K-ETS  | Close of the allowance year (KAU) with the highest recent volume | Every trading day. During the session (weekdays, 10:00 to 12:00 in Seoul) the current price is shown.  |
| China  | Composite close of the national market (CEA)                     | Every trading day. Block deals are not included, and a day without trades repeats the close before it. |

Comparison products and futures are not official prices. KRBN and KCCA prices from before a
distribution are adjusted for it, so they are lower than the closing prices of those days.

## 4. Alerts

Open **Alerts** on the left to set rules. They look at official prices only.

- **No new price** reports that no new price has appeared for more than the chosen number of
  weekdays. It stays silent during the winter break of the EU auctions, but it knows no public
  holidays: a long holiday can set it off. If the app has received no price at all since it was
  started, no notification comes; the Overview then says `Unavailable`.
- **Price move** reports that the price has risen or fallen by the chosen percentage over the chosen
  period. After that, it reports again only when the move has dropped below the limit and crosses it
  once more, or when the price has moved as far in the other direction.

The app checks the rules every five minutes while it is running, also in the tray, but not after you
quit it. **Check now** checks them at once.

Apart from your rules, the app tells you when at least two conditions of a combination (see
[Drivers](#drivers)) are newly met.

If no notification appears, look at **Show notifications** in the settings of C-Quant, and at
**System > Notifications** in the Windows settings: C-Quant must be allowed there and "Do not
disturb" must be off.

## 5. Finding, saving and exporting

| What you want                    | How                                                                                                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open a screen or command quickly | Press `Ctrl+K` and type a part of its name.                                                                                                                            |
| Find a word on the screen        | `Ctrl+F`. `Enter` or `F3` goes to the next match, with `Shift` to the one before.                                                                                      |
| Keep a screen that you use often | **Saved views**, then **Save this view**                                                                                                                               |
| Save the screen as PDF           | `Ctrl+K`, then **Save this screen as PDF**                                                                                                                             |
| Save prices as CSV               | **Save as CSV** above the chart on **Prices**                                                                                                                          |
| Check for new data now           | **Refresh**, `F5` or `Ctrl+R`. The app does this every five minutes by itself, but it asks each source again only after [some time](COMPLIANCE.md#2-whose-data-it-is). |

On a Mac, press `⌘` instead of `Ctrl`.

Check [the terms of each source](COMPLIANCE.md) before you publish saved prices or use them at work.

## 6. Settings and files

The **Settings** cover theme, language, motion, tray, notifications and updates. When a new version is
out, press **Download**, then **Install and restart**. If you do not restart, it is installed when you
quit the app. The portable file and the macOS app cannot update themselves; get new versions from the
[releases page](https://github.com/hyunjin-kor/C-Quant/releases/latest).

**Data folder** opens the place where the app keeps its files.

| System  | Data folder                             |
| ------- | --------------------------------------- |
| Windows | `%APPDATA%\c-quant`                     |
| macOS   | `~/Library/Application Support/c-quant` |
| Linux   | `~/.config/c-quant`                     |

| File                                      | Content                               |
| ----------------------------------------- | ------------------------------------- |
| `settings.json`                           | Settings                              |
| `alerts.json`                             | Alert rules                           |
| `watchlist.json`                          | Saved views                           |
| `window-state.json`                       | Size and position of the window       |
| `logs/cquant.log`, `cquant.log.1` to `.4` | Log, useful when you report a problem |

To start afresh, quit the app from the tray and delete this folder. Uninstalling the app does not
delete it.

## 7. If something is wrong

| What you see                         | What to check                                                                                                                                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Update failed, earlier value`       | The source did not answer, or its answer could not be read. The last value is shown with its own date. Refresh a little later.                                                                          |
| `Unavailable`                        | The app has received nothing since it started. **Sources** gives the reason and a link to the original page. Refresh a little later. If that does not help, check your connection and company firewall. |
| An old date on the EU price          | There are no auctions from mid-December to early January. The card shows `Auction break`.                                                                                                               |
| `No read`                            | There is no official price from four weeks ago to compare with.                                                                                                                                         |
| An empty chart of a comparison price | These prices come from an unofficial web chart that can be blocked or change. The official prices do not depend on it.                                                                                  |
| An error message instead of a screen | Press **Try again**. If it comes back, report it as an [issue](https://github.com/hyunjin-kor/C-Quant/issues) and attach `cquant.log` from **Settings > Log folder**.                                   |

The log replaces the name of your user folder by `~`. Read it once before you upload it.

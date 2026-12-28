import { FORMATTERS } from "../lib/format";
import type { CatalystEvent, Localized, SourceLink } from "../types";

/**
 * Dated events of the three markets, used for the policy timeline and for the
 * event study in catalystCalibration.ts.
 *
 * How events are chosen
 * - An event belongs to a scenario when a source shows that one of the scenario's
 *   conditions occurred. Most events did not meet every condition. An event that
 *   fits two scenarios is filed once, under the closer one.
 * - When a decision was first published as a draft, the draft has its own entry.
 * - Recurring conditions are logged for every year of the study period, none picked:
 *   the MSR notices and the surrender windows of all three markets.
 * - Conditions that depend only on market prices are logged by rule: the first day
 *   on which they held, after at least 30 days without them.
 * - Price reactions play no part in the choice. The event study scores what is here.
 * - Entries without a scenario are for the timeline only.
 *
 * Several entries are steps of one decision (for example the Phase 4 allocation plan
 * and its notices). The study counts overlapping price windows only once.
 *
 * `observedAt` is the publication or decision date, for surrender windows the first
 * day of the window, and for price rules the first day on which the rule held.
 */

const accessed = "2026-12-25";

const { ko, en } = FORMATTERS;

const DAY_MS = 24 * 60 * 60 * 1000;
const windowStart = (deadline: string, weeks: number) =>
  new Date(Date.parse(deadline) - weeks * 7 * DAY_MS).toISOString().slice(0, 10);

/** 1654574598 -> "1,654.6 million" and "16억 5,457만" */
const inMillions = (value: number) =>
  `${(value / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} million`;
const inMan = (value: number) => {
  const man = Math.round(value / 1e4);
  const eok = Math.floor(man / 1e4);
  return `${eok ? `${eok}억 ` : ""}${(man % 1e4).toLocaleString("en-US")}만`;
};

/** Yearly notice on the surplus (TNAC) and the volume that the MSR takes out of auctions. */
function msrNotice(
  observedAt: string,
  surplusYear: number,
  surplus: number,
  withheld: number,
  [periodKo, periodEn]: [string, string],
  url: string,
  more?: Localized
): CatalystEvent {
  return {
    id: `eu-msr-notice-${observedAt.slice(0, 4)}`,
    scenarioId: "eu-msr-tnac-stack",
    marketId: "eu-ets",
    observedAt,
    label: {
      ko: `MSR 공고: 경매 물량 ${inMan(withheld)} 톤 감축`,
      en: `MSR notice: ${inMillions(withheld)} fewer allowances at auction`
    },
    brief: {
      ko: `집행위원회는 ${surplusYear}년 말 잉여량(TNAC)을 ${inMan(surplus)} 톤으로 발표했습니다. 이에 따라 ${periodKo} 경매 물량에서 ${inMan(withheld)} 톤이 빠져 MSR로 들어갑니다.${more ? ` ${more.ko}` : ""}`,
      en: `The Commission put the surplus (TNAC) at the end of ${surplusYear} at ${inMillions(surplus)} allowances. As a result, ${inMillions(withheld)} allowances go into the reserve instead of auctions from ${periodEn}.${more ? ` ${more.en}` : ""}`
    },
    references: [
      { label: `European Commission - MSR notice ${observedAt.slice(0, 4)}`, url, accessed }
    ]
  };
}

/** The six weeks before the EU surrender deadline. */
function euSurrender(deadline: string, emissionsYear: number): CatalystEvent {
  return {
    id: `eu-surrender-${deadline.slice(0, 4)}`,
    scenarioId: "eu-compliance-auction-stack",
    marketId: "eu-ets",
    observedAt: windowStart(deadline, 6),
    label: {
      ko: `${emissionsYear}년 배출량 제출 기한 6주 전 (기한 ${ko.date(deadline)})`,
      en: `Six weeks to the surrender deadline for ${emissionsYear} emissions (${en.date(deadline)})`
    },
    brief: {
      ko: "사업장은 이 기한까지 검증된 전년도 배출량만큼 배출권을 제출해야 합니다. 기한은 2023년까지 4월 30일이었고 2024년부터 9월 30일입니다.",
      en: "Operators must hand in allowances for their verified emissions of the year before. The deadline was 30 April until 2023 and has been 30 September since 2024."
    },
    references: [
      {
        label: "European Commission - ETS changes from 1 January 2024",
        url: "https://climate.ec.europa.eu/news-other-reads/news/changes-existing-ets-and-mrv-applying-1-january-2024-2024-04-26_en",
        accessed
      }
    ]
  };
}

/** The eight weeks before the K-ETS surrender deadline. */
function krSurrender(
  vintage: string,
  deadline: string,
  lastTrade: string,
  noticeId: number
): CatalystEvent {
  return {
    id: `kr-surrender-${vintage.toLowerCase()}`,
    scenarioId: "kr-compliance-thin-liquidity",
    marketId: "k-ets",
    observedAt: windowStart(deadline, 8),
    label: {
      ko: `${vintage} 제출 기한 8주 전 (기한 ${ko.date(deadline)})`,
      en: `Eight weeks to the ${vintage} surrender deadline (${en.date(deadline)})`
    },
    brief: {
      ko: `배출권등록부 공지에 나온 제출 기한입니다. ${vintage}는 ${ko.date(lastTrade)}에 마지막으로 거래됐습니다.`,
      en: `The deadline is the one given in the registry notice. ${vintage} last traded on ${en.date(lastTrade)}.`
    },
    references: [
      {
        label: `배출권등록부 공지 - ${vintage} 제출·이월 안내`,
        url: `https://ors.gir.go.kr/home/board/read.do?menuId=1&boardMasterId=1&boardId=${noticeId}`,
        accessed
      },
      {
        label: "KRX - 배출권시장 정보플랫폼",
        url: "https://ets.krx.co.kr/contents/ETS/03/03010000/ETS03010000.jsp",
        accessed
      }
    ]
  };
}

/** The last quarter before the Chinese surrender deadline of 31 December. */
function cnSurrender(
  deadline: string,
  [yearsKo, yearsEn]: [string, string],
  fourthQuarterShare: number | null,
  source: SourceLink
): CatalystEvent {
  const year = deadline.slice(0, 4);
  return {
    id: `cn-surrender-${year}`,
    scenarioId: "cn-q4-ccer-substitution",
    marketId: "cn-ets",
    observedAt: windowStart(deadline, 13),
    label: {
      ko: `${yearsKo} 배출량 제출 기한 13주 전 (기한 ${ko.date(deadline)})`,
      en: `13 weeks to the surrender deadline for ${yearsEn} emissions (${en.date(deadline)})`
    },
    brief: {
      ko: fourthQuarterShare
        ? `${year}년 일반 거래량의 ${fourthQuarterShare}%가 4분기에 몰렸습니다.`
        : "거래가 가장 많은 분기의 시작입니다.",
      en: fourthQuarterShare
        ? `The fourth quarter took ${fourthQuarterShare}% of the listed trading volume of ${year}.`
        : "The start of the quarter with the most trading."
    },
    references: fourthQuarterShare ? [source, chinaPrices] : [source]
  };
}

/** USD/KRW in the top tenth of its last 250 trading days while Brent is up 15% in six weeks. */
function wonAndOil(
  observedAt: string,
  usdKrw: number,
  oilPct: number,
  lastDay: string
): CatalystEvent {
  return {
    id: `kr-won-oil-${observedAt.slice(0, 7)}`,
    scenarioId: "kr-policy-rate-fx-stack",
    marketId: "k-ets",
    observedAt,
    label: {
      ko: `원/달러 ${Math.round(usdKrw).toLocaleString("en-US")}원, 유가 6주간 +${oilPct}%`,
      en: `USD/KRW at ${Math.round(usdKrw).toLocaleString("en-US")} and oil up ${oilPct}% in six weeks`
    },
    brief: {
      ko: `환율이 최근 250거래일의 상위 10%에 들면서 브렌트유가 42일 동안 15% 이상 오른 첫날입니다. 이 상태는 ${ko.date(lastDay)}까지 나타났습니다.`,
      en: `First day with the exchange rate in the top tenth of its last 250 trading days and Brent up 15% or more over 42 days. Both conditions were last seen on ${en.date(lastDay)}.`
    },
    references: [ecbRates, quotePage("BZ=F", "Brent")]
  };
}

/** TTF gas up 30% and Brent up 15% over the same six weeks. */
function gasAndOil(
  observedAt: string,
  gasPct: number,
  oilPct: number,
  cause?: Localized,
  causeSource?: SourceLink
): CatalystEvent {
  return {
    id: `shared-gas-oil-${observedAt.slice(0, 7)}`,
    scenarioId: "shared-multi-commodity-stress",
    marketId: "shared",
    observedAt,
    label: {
      ko: `6주간 가스 +${gasPct}%, 원유 +${oilPct}%`,
      en: `Gas up ${gasPct}% and oil up ${oilPct}% in six weeks`
    },
    brief: {
      ko: `42일 동안 TTF 가스가 30% 이상, 브렌트유가 15% 이상 오른 첫날입니다.${cause ? ` ${cause.ko}` : ""}`,
      en: `First day with TTF gas up 30% or more and Brent up 15% or more over 42 days.${cause ? ` ${cause.en}` : ""}`
    },
    references: [
      ...(causeSource ? [causeSource] : []),
      quotePage("TTF=F", "TTF"),
      quotePage("BZ=F", "Brent")
    ]
  };
}

const ecbRates: SourceLink = {
  label: "ECB - euro reference exchange rates",
  url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
  accessed
};
const chinaPrices: SourceLink = {
  label: "Shanghai Environment and Energy Exchange - price history",
  url: "https://shyx.cneeex.com/",
  accessed
};
const quotePage = (symbol: string, name: string): SourceLink => ({
  label: `Yahoo Finance - ${name} future (${symbol})`,
  url: `https://finance.yahoo.com/quote/${symbol}/`,
  accessed
});

export const catalystEventLog: CatalystEvent[] = [
  // EU ETS
  msrNotice(
    "2018-05-15",
    2017,
    1654574598,
    264731936,
    ["2019년 1~8월", "January to August 2019"],
    "https://climate.ec.europa.eu/news-other-reads/news/ets-market-stability-reserve-will-start-reducing-auction-volume-almost-265-million-allowances-over-2018-05-15_en"
  ),
  msrNotice(
    "2019-05-15",
    2018,
    1654909824,
    397178358,
    ["2019년 9월~2020년 8월", "September 2019 to August 2020"],
    "https://climate.ec.europa.eu/news-other-reads/news/ets-market-stability-reserve-reduce-auction-volume-almost-400-million-allowances-between-september-2019-05-15_en"
  ),
  msrNotice(
    "2020-05-08",
    2019,
    1385496166,
    332519080,
    ["2020년 9월~2021년 8월", "September 2020 to August 2021"],
    "https://climate.ec.europa.eu/news-other-reads/news/ets-market-stability-reserve-reduce-auction-volume-over-330-million-allowances-between-september-2020-05-08_en"
  ),
  msrNotice(
    "2021-05-12",
    2020,
    1578772426,
    378905382,
    ["2021년 9월~2022년 8월", "September 2021 to August 2022"],
    "https://climate.ec.europa.eu/news-other-reads/news/ets-market-stability-reserve-reduce-auction-volume-over-378-million-allowances-between-september-2021-05-12_en"
  ),
  msrNotice(
    "2022-05-12",
    2021,
    1449214182,
    347811404,
    ["2022년 9월~2023년 8월", "September 2022 to August 2023"],
    "https://climate.ec.europa.eu/news-other-reads/news/ets-market-stability-reserve-reduce-auction-volume-over-347-million-allowances-between-september-2022-05-12_en"
  ),
  msrNotice(
    "2023-05-15",
    2022,
    1134794738,
    272350737,
    ["2023년 9월~2024년 8월", "September 2023 to August 2024"],
    "https://climate.ec.europa.eu/news-other-reads/news/ets-market-stability-reserve-reduce-auction-volume-over-272-million-allowances-between-september-2023-05-15_en",
    {
      ko: "2,515,135,787개의 MSR 보유분이 2023년 1월 1일 효력을 잃었다는 사실도 함께 발표했습니다.",
      en: "It also stated that 2,515,135,787 allowances held in the reserve had become invalid on 1 January 2023."
    }
  ),
  msrNotice(
    "2024-06-01",
    2023,
    1111736535,
    266816768,
    ["2024년 9월~2025년 8월", "September 2024 to August 2025"],
    "https://climate.ec.europa.eu/news-other-reads/news/ets-market-stability-reserve-reduce-auction-volume-around-267-million-allowances-between-september-2024-06-01_en"
  ),
  msrNotice(
    "2025-05-28",
    2024,
    1148049585,
    275531900,
    ["2025년 9월~2026년 8월", "September 2025 to August 2026"],
    "https://climate.ec.europa.eu/news-other-reads/news/market-stability-reserve-under-eu-emissions-trading-system-reduce-auction-volume-276-million-2025-05-28_en"
  ),
  msrNotice(
    "2026-06-01",
    2025,
    1023494202,
    190494202,
    ["2026년 9월~2027년 8월", "September 2026 to August 2027"],
    "https://climate.ec.europa.eu/news-other-reads/news/190-million-eu-ets-allowances-be-placed-market-stability-reserve-between-september-2026-and-august-2026-05-29_en",
    {
      ko: "5월 29일 금요일 저녁에 나와, 관보에 실린 6월 1일을 사건일로 씁니다.",
      en: "It came out on the evening of Friday 29 May, so the log uses 1 June, the day it appeared in the Official Journal."
    }
  ),
  {
    id: "eu-fit-for-55-proposal-2021",
    scenarioId: "eu-msr-tnac-stack",
    marketId: "eu-ets",
    observedAt: "2021-07-14",
    label: {
      ko: "Fit for 55 제안: 총량 감축률 2.2%에서 4.2%로",
      en: "Fit for 55 proposal: yearly cap cut from 2.2% to 4.2%"
    },
    brief: {
      ko: "집행위원회는 총량을 한 번에 1억 1,700만 톤 줄인 뒤 해마다 2.2%가 아니라 4.2%씩 낮추자고 제안했습니다. MSR의 24% 흡수율은 2030년까지 유지하는 안이었습니다.",
      en: "The Commission proposed a one-off cut of the cap by 117 million allowances, followed by a yearly cut of 4.2% instead of 2.2%. The MSR intake rate of 24% was to stay until 2030."
    },
    references: [
      {
        label: "European Commission - questions and answers on the ETS proposal (2021-07-14)",
        url: "https://ec.europa.eu/commission/presscorner/detail/en/qanda_21_3542",
        accessed
      },
      {
        label: "European Commission - ETS reform proposal COM(2021) 551",
        url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:52021PC0551",
        accessed
      }
    ]
  },
  {
    id: "eu-ets-revision-trilogue-2022",
    scenarioId: "eu-msr-tnac-stack",
    marketId: "eu-ets",
    observedAt: "2022-12-18",
    label: {
      ko: "ETS 개정 잠정 합의: 총량 감축률 4.3%, 2028년부터 4.4%",
      en: "Provisional ETS deal: yearly cap cut of 4.3%, then 4.4% from 2028"
    },
    brief: {
      ko: "유럽의회와 이사회가 2030년까지 ETS 부문 배출을 2005년보다 62% 줄이기로 합의했습니다. 건물·도로 운송용 ETS2를 2027년에 시작하는 내용도 담겼는데, 시작은 나중에 2028년으로 미뤄졌습니다.",
      en: "Parliament and Council agreed to cut emissions in the ETS sectors by 62% from 2005 to 2030. The deal also set up ETS2 for buildings and road transport from 2027, a start that was later moved to 2028."
    },
    references: [
      {
        label: "European Commission - agreement on the ETS reform (2022-12-18)",
        url: "https://ec.europa.eu/commission/presscorner/detail/en/ip_22_7796",
        accessed
      }
    ]
  },
  {
    id: "eu-covid-2020",
    scenarioId: "eu-recession-financial-stack",
    marketId: "eu-ets",
    observedAt: "2020-03-11",
    label: { ko: "WHO, COVID-19를 팬데믹으로 규정", en: "WHO describes COVID-19 as a pandemic" },
    brief: {
      ko: "감염 확산과 봉쇄로 산업 생산과 주가가 함께 급락한 시기를 대표하는 날짜입니다. 배출권만의 사건은 아닙니다.",
      en: "The date stands for the weeks in which lockdowns hit output and share prices together. It is not an event of the carbon market itself."
    },
    references: [
      {
        label: "WHO - Director-General's remarks on COVID-19 (2020-03-11)",
        url: "https://www.who.int/news-room/speeches/item/who-director-general-s-opening-remarks-at-the-media-briefing-on-covid-19---11-march-2020",
        accessed
      }
    ]
  },
  {
    id: "eu-ecb-stagnation-2022",
    scenarioId: "eu-recession-financial-stack",
    marketId: "eu-ets",
    observedAt: "2022-09-08",
    label: {
      ko: "ECB 75bp 인상, 유로존 경기 정체 전망",
      en: "ECB raises rates by 75 bp and expects the economy to stagnate"
    },
    brief: {
      ko: "ECB는 정책금리를 75bp 올리면서 유로존 경제가 2022년 말과 2023년 1분기에 정체할 것으로 내다봤습니다. 높은 에너지 가격을 주된 이유로 들었습니다.",
      en: "The ECB raised its key rates by 75 basis points and expected the euro-area economy to stagnate in late 2022 and in the first quarter of 2023, mainly because of high energy prices."
    },
    references: [
      {
        label: "ECB - monetary policy decisions (2022-09-08)",
        url: "https://www.ecb.europa.eu/press/pr/date/2022/html/ecb.mp220908~c1b6839378.en.html",
        accessed
      }
    ]
  },
  euSurrender("2019-04-30", 2018),
  euSurrender("2020-04-30", 2019),
  euSurrender("2021-04-30", 2020),
  euSurrender("2022-04-30", 2021),
  euSurrender("2023-04-30", 2022),
  euSurrender("2024-09-30", 2023),
  euSurrender("2025-09-30", 2024),
  euSurrender("2026-09-30", 2025),
  {
    id: "eu-ecb-july-2022-larger-hike",
    scenarioId: "eu-hawkish-ecb-deleveraging",
    marketId: "eu-ets",
    observedAt: "2022-07-21",
    label: {
      ko: "ECB, 6월에 예고한 25bp의 두 배인 50bp 인상",
      en: "ECB raises rates by 50 bp, twice the step it had announced in June"
    },
    brief: {
      ko: "ECB 정책위원회는 세 가지 주요 정책금리를 50bp 올리면서, 6월에 예고한 것보다 큰 폭으로 첫 인상에 나서는 것이 적절하다고 판단했습니다. 6월에는 25bp 인상 의향을 밝힌 상태였습니다. 이후 나온 ECB 직원 논문은 이 결정을 분석 기간 중 시장 예상을 가장 크게 벗어난 금리 결정으로 꼽았습니다.",
      en: "The Governing Council raised the three key rates by 50 basis points, judging a larger first step than signalled in June to be appropriate; in June it had announced its intention to move by 25 basis points. A later ECB staff paper identifies this as the largest rate-decision surprise in its sample."
    },
    references: [
      {
        label: "ECB - monetary policy decisions (2022-07-21)",
        url: "https://www.ecb.europa.eu/press/pr/date/2022/html/ecb.mp220721~53e5bdd317.en.html",
        accessed
      },
      {
        label: "ECB - report on monetary policy tools, Occasional Paper 372 (2025)",
        url: "https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op372.en.pdf",
        accessed
      }
    ]
  },
  {
    id: "eu-ecb-december-2022-hawkish-path",
    scenarioId: "eu-hawkish-ecb-deleveraging",
    marketId: "eu-ets",
    observedAt: "2022-12-15",
    label: {
      ko: "ECB 50bp 인상, 금리를 앞으로도 상당폭 더 올려야 한다고 밝혀",
      en: "ECB raises rates by 50 bp and says they must still rise significantly"
    },
    brief: {
      ko: "ECB는 정책금리를 50bp 올리고, 앞으로도 꾸준한 속도로 상당폭 더 올려야 한다고 밝혔습니다. 자산매입프로그램(APP) 보유액은 2023년 3월부터 줄이기로 했습니다. 직원 전망의 물가상승률은 2024년 3.4%, 2025년 2.3%로, 전망 보고서에 함께 실린 컨센서스 이코노믹스 수치(2.2%, 1.9%)보다 높았습니다.",
      en: "The Governing Council raised rates by 50 basis points, said they would still have to rise significantly at a steady pace, and set balance-sheet reduction to start in March 2023. Staff projected inflation of 3.4% for 2024 and 2.3% for 2025, above the Consensus Economics figures of 2.2% and 1.9% shown in the staff projections report."
    },
    references: [
      {
        label: "ECB - monetary policy decisions (2022-12-15)",
        url: "https://www.ecb.europa.eu/press/pr/date/2022/html/ecb.mp221215~f3461d7b6e.en.html",
        accessed
      },
      {
        label: "ECB - Eurosystem staff projections, December 2022",
        url: "https://www.ecb.europa.eu/pub/pdf/other/ecb.projections202212_eurosystemstaff~6c1855c75b.en.pdf",
        accessed
      }
    ]
  },
  {
    id: "eu-cbam-transition-start-2023",
    scenarioId: "eu-cbam-free-allocation-stack",
    marketId: "eu-ets",
    observedAt: "2023-10-01",
    label: {
      ko: "CBAM 전환기 시작 (보고 의무만)",
      en: "CBAM transitional phase begins (reporting only)"
    },
    brief: {
      ko: "시멘트, 철강, 알루미늄, 비료, 전력, 수소 수입업자가 내재 배출량을 보고하기 시작했습니다. 이 단계에서는 인증서를 살 의무가 없었습니다.",
      en: "Importers of cement, iron and steel, aluminium, fertilisers, electricity and hydrogen began to report embedded emissions. They did not have to buy certificates in this phase."
    },
    references: [
      {
        label: "Regulation (EU) 2023/956",
        url: "https://eur-lex.europa.eu/eli/reg/2023/956/oj",
        accessed
      }
    ]
  },
  {
    id: "eu-cbam-downstream-proposal-2025",
    scenarioId: "eu-cbam-free-allocation-stack",
    marketId: "eu-ets",
    observedAt: "2025-12-17",
    label: {
      ko: "집행위, 철강·알루미늄 하류 제품 180개를 CBAM에 추가하는 안 제안",
      en: "Commission proposes adding 180 downstream steel and aluminium goods to CBAM"
    },
    brief: {
      ko: "집행위원회는 철강과 알루미늄을 많이 쓰는 하류 제품 180개를 2028년 1월 1일부터 CBAM 대상에 넣자고 제안했습니다. 우회 방지 규정과 EU 생산자를 위한 한시적 탈탄소 기금도 함께 제시했습니다.",
      en: "The Commission proposed bringing 180 steel- and aluminium-intensive downstream products into CBAM from 1 January 2028, with anti-circumvention rules and a temporary decarbonisation fund for EU producers."
    },
    references: [
      {
        label: "European Commission - proposal to extend CBAM (2025-12-17)",
        url: "https://ec.europa.eu/commission/presscorner/detail/en/ip_25_3088",
        accessed
      }
    ]
  },
  {
    id: "eu-cbam-definitive-start-2026",
    scenarioId: "eu-cbam-free-allocation-stack",
    marketId: "eu-ets",
    observedAt: "2026-01-01",
    label: {
      ko: "CBAM 확정 단계와 무상할당 축소 시작",
      en: "CBAM's definitive phase and the cut in free allocation begin"
    },
    brief: {
      ko: "2026년 수입분부터 인증서 의무가 생기고, CBAM 품목의 무상할당이 2.5% 줄어듭니다. 인증서 판매는 2027년 2월 1일, 첫 제출 기한은 2027년 9월 30일입니다.",
      en: "Imports from 2026 on need certificates, and free allocation for CBAM goods falls by 2.5%. Certificates go on sale on 1 February 2027 and are first due by 30 September 2027."
    },
    references: [
      {
        label: "Regulation (EU) 2025/2083",
        url: "https://eur-lex.europa.eu/eli/reg/2025/2083/oj",
        accessed
      },
      {
        label: "Directive (EU) 2023/959",
        url: "https://eur-lex.europa.eu/eli/dir/2023/959/oj",
        accessed
      }
    ]
  },
  {
    id: "eu-cbam-downstream-agreement-2026",
    scenarioId: "eu-cbam-free-allocation-stack",
    marketId: "eu-ets",
    observedAt: "2026-12-01",
    label: {
      ko: "CBAM을 2028년부터 하류 제품 417개로 확대하는 정치적 합의",
      en: "Political deal extends CBAM to 417 downstream products from 2028"
    },
    brief: {
      ko: "유럽의회와 이사회가 2028년 1월 1일부터 하류 제품 417개(CN 코드 기준)를 CBAM 대상에 추가하기로 합의했고, 집행위원회가 2026년 12월 1일 이를 알렸습니다. 집행위원회는 대상 수입액이 연간 1,110억 유로에서 2,650억 유로로 늘 것으로 예상합니다. 정식 채택 절차는 아직 남아 있습니다.",
      en: "Parliament and Council reached a political agreement, announced on 1 December 2026, to add 417 downstream product codes to CBAM from 1 January 2028. The Commission expects the annual value of covered imports to rise from EUR 111 billion to EUR 265 billion; formal adoption is still outstanding."
    },
    references: [
      {
        label: "European Commission - agreement on extending CBAM (2026-12-01)",
        url: "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_2634",
        accessed
      }
    ]
  },
  {
    id: "eu-ets2-council-adoption-2023",
    scenarioId: "eu-ets2-launch-price-stability",
    marketId: "eu-ets",
    observedAt: "2023-04-25",
    label: {
      ko: "EU 이사회, ETS2가 담긴 ETS 개정 지침 채택",
      en: "Council adopts the ETS revision that creates ETS2"
    },
    brief: {
      ko: "Directive (EU) 2023/959가 이사회에서 채택됐습니다. ETS2 시작을 2027년으로 정하고, 가격이 45유로(2020년 가격)를 넘으면 배출권을 추가로 푸는 규칙을 두었습니다.",
      en: "The Council adopted Directive (EU) 2023/959. It set the start of ETS2 for 2027 and a rule that releases extra allowances when the price passes EUR 45 (2020 prices)."
    },
    references: [
      {
        label: "European Parliament - Legislative Observatory, 2021/0211A(COD)",
        url: "https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2021/0211A(COD)",
        accessed
      },
      {
        label: "Directive (EU) 2023/959",
        url: "https://eur-lex.europa.eu/eli/dir/2023/959/oj",
        accessed
      }
    ]
  },
  {
    id: "eu-ets2-delay-agreement-2025",
    scenarioId: "eu-ets2-launch-price-stability",
    marketId: "eu-ets",
    observedAt: "2025-12-10",
    label: {
      ko: "기후법 합의로 ETS2 시작이 2027년에서 2028년으로 연기",
      en: "Climate-law deal postpones the ETS2 start from 2027 to 2028"
    },
    brief: {
      ko: "유럽의회와 이사회 협상단은 2025년 12월 9일 밤 2040년 기후 목표에 합의하면서, 건물과 도로 운송을 다루는 ETS2의 시작을 2027년에서 2028년으로 1년 늦추기로 했습니다. 유럽의회는 11월 13일에 이미 회원국의 연기안을 지지했습니다. 이 내용은 2026년 3월 18일 관보에 실린 Regulation (EU) 2026/667로 확정되었습니다.",
      en: "Late on 9 December 2025 Parliament and Council negotiators agreed on the 2040 climate target and, in the same deal, to start ETS2 for buildings and road transport in 2028 instead of 2027. Parliament had backed the member states' proposal for this delay on 13 November. It became law as Regulation (EU) 2026/667, published on 18 March 2026."
    },
    references: [
      {
        label: "European Parliament - deal on the 2040 climate target (2025-12-10)",
        url: "https://www.europarl.europa.eu/news/en/press-room/20251208IPR32091/2040-climate-target-deal-on-a-90-emissions-reduction-in-eu-climate-law",
        accessed
      },
      {
        label: "European Parliament - vote on the 2040 climate target (2025-11-13)",
        url: "https://www.europarl.europa.eu/news/en/press-room/20251110IPR31334/eu-2040-climate-target-meps-want-90-emissions-reduction-in-eu-climate-law",
        accessed
      },
      {
        label: "Regulation (EU) 2026/667",
        url: "https://eur-lex.europa.eu/eli/reg/2026/667/oj",
        accessed
      }
    ]
  },
  {
    id: "eu-ets2-reserve-agreement-2026",
    scenarioId: "eu-ets2-launch-price-stability",
    marketId: "eu-ets",
    observedAt: "2026-06-11",
    label: {
      ko: "ETS2 가격이 기준선을 넘으면 MSR 방출량을 두 배로 늘리기로 합의",
      en: "Deal doubles the ETS2 reserve release triggered by high prices"
    },
    brief: {
      ko: "유럽의회와 이사회는 ETS2 가격이 정해진 수준을 넘을 때 MSR에서 방출하는 배출권을 두 배로 늘리고, 방출을 더 일찍 더 점진적으로 시작하며, MSR에 있는 배출권을 2030년 이후에도 유효하게 두기로 잠정 합의했습니다. 이 내용은 2026년 10월 28일 관보에 실린 Decision (EU) 2026/2402로 확정되었습니다.",
      en: "Parliament and Council provisionally agreed to double the number of ETS2 allowances released when the price passes the set level, to start releases earlier and more gradually, and to keep reserve allowances valid beyond 2030. It became law as Decision (EU) 2026/2402, published on 28 October 2026."
    },
    references: [
      {
        label: "European Commission - ETS2 reserve agreement (2026-06-11)",
        url: "https://climate.ec.europa.eu/news-other-reads/news/commission-welcomes-agreement-key-safeguards-new-emissions-trading-system-buildings-and-road-2026-06-11_en",
        accessed
      },
      {
        label: "Decision (EU) 2026/2402",
        url: "https://eur-lex.europa.eu/eli/dec/2026/2402/oj",
        accessed
      }
    ]
  },
  {
    id: "eu-low-wind-cold-spell-2026",
    scenarioId: "eu-cold-snap-stack",
    marketId: "eu-ets",
    observedAt: "2026-11-20",
    label: {
      ko: "바람 약한 첫 한파 이후 EU 가스 저장률 약 70%",
      en: "EU gas storage near 70% after the season's first low-wind cold spell"
    },
    brief: {
      ko: "집행위원회는 가스조정그룹 회의 뒤 EU 가스 저장률이 약 70%이며, 이번 겨울 들어 바람이 약했던 첫 한파 때 저장 가스가 특히 발전용 수요를 메우는 데 쓰였다고 밝혔습니다. 공급 안보에는 위험이 보고되지 않았다고 했습니다.",
      en: "After a Gas Coordination Group meeting the Commission said EU gas storage stood at around 70% and had already provided flexibility during the season's first low-wind cold spell, in particular for power generation. It reported no risk to security of supply."
    },
    references: [
      {
        label: "European Commission - Gas Coordination Group (2026-11-20)",
        url: "https://energy.ec.europa.eu/news/gas-coordination-group-confirms-eus-winter-preparedness-importance-gas-storage-through-winter-2026-11-20_en",
        accessed
      }
    ]
  },
  {
    id: "eu-ets-review-proposal-2026",
    marketId: "eu-ets",
    observedAt: "2026-07-17",
    label: {
      ko: "집행위, 2030년 이후 총량 감축률을 낮추는 ETS·MSR 개정안 제안",
      en: "Commission proposes slower cap cuts after 2030 (ETS and MSR review)"
    },
    brief: {
      ko: "총량 감축률을 2031~2035년 3.7%, 2036년부터 1.7%로 낮추고 MSR 규칙과 무상할당 축소 일정도 바꾸는 제안입니다. 아직 법이 아니며, 2026년 12월 11일 환경장관회의에서도 합의하지 못했습니다.",
      en: "The proposal lowers the yearly cap cut to 3.7% for 2031-2035 and 1.7% from 2036, and changes the MSR rules and the phase-out of free allocation. It is not law; environment ministers did not reach agreement on 11 December 2026."
    },
    references: [
      {
        label: "European Commission - ETS and MSR review proposal (2026-07-17)",
        url: "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
        accessed
      },
      {
        label: "Clean Energy Wire - EU dispatch (December 2026)",
        url: "https://www.cleanenergywire.org/news/dispatch-european-union-december-26",
        accessed
      }
    ]
  },
  {
    id: "eu-msr-invalidation-threshold-2026",
    marketId: "eu-ets",
    observedAt: "2026-12-21",
    label: {
      ko: "MSR 보유한도, 4억 톤에서 7억 톤으로 상향",
      en: "MSR may hold 700 million allowances instead of 400 million"
    },
    brief: {
      ko: "Decision (EU) 2026/2645에 따라 2026년 12월 24일부터 MSR 보유분 가운데 7억 톤을 넘는 물량만 효력을 잃습니다. 이전 기준은 4억 톤이었습니다.",
      en: "Under Decision (EU) 2026/2645, in force since 24 December 2026, only reserve allowances above 700 million lose their validity. The threshold used to be 400 million."
    },
    references: [
      {
        label: "Decision (EU) 2026/2645",
        url: "https://eur-lex.europa.eu/eli/dec/2026/2645/oj",
        accessed
      }
    ]
  },

  // K-ETS
  krSurrender("KAU19", "2020-08-07", "2020-09-11", 232),
  krSurrender("KAU20", "2021-06-30", "2021-08-09", 313),
  krSurrender("KAU21", "2022-06-30", "2022-08-08", 392),
  krSurrender("KAU22", "2023-08-31", "2023-08-31", 469),
  krSurrender("KAU23", "2024-09-02", "2024-08-30", 600),
  krSurrender("KAU24", "2025-09-01", "2025-08-29", 711),
  krSurrender("KAU25", "2026-08-31", "2026-08-31", 806),
  wonAndOil("2020-05-11", 1224.7, 30, "2020-05-29"),
  wonAndOil("2021-09-29", 1185.2, 15, "2021-10-22"),
  wonAndOil("2022-01-11", 1193.4, 19, "2022-03-31"),
  wonAndOil("2022-05-23", 1261.1, 15, "2022-06-14"),
  wonAndOil("2026-03-03", 1478.5, 25, "2026-04-13"),
  {
    id: "kr-market-plan-2023",
    scenarioId: "kr-banking-relaxation-stack",
    marketId: "k-ets",
    observedAt: "2023-09-20",
    label: {
      ko: "배출권 거래시장 활성화 방안: 이월 한도 1배에서 3배로",
      en: "Market reform plan: carry-over limit raised from 1x to 3x net sales"
    },
    brief: {
      ko: "환경부는 잉여업체의 이월 한도를 순매도량의 1배에서 3배로 늘리고, 상쇄배출권 전환 기한을 2년에서 5년으로 연장하기로 했습니다. 위탁거래와 선물시장 도입 계획도 함께 발표했습니다.",
      en: "The environment ministry raised the carry-over limit of companies with a surplus from one to three times their net sales and extended the deadline for converting offsets from two to five years. It also announced plans for brokered trading and a futures market."
    },
    references: [
      {
        label: "환경부 보도자료 - 배출권 거래시장 활성화 방안 (2023-09-20)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1625160",
        accessed
      }
    ]
  },
  {
    id: "kr-carryover-5x-2024",
    scenarioId: "kr-banking-relaxation-stack",
    marketId: "k-ets",
    observedAt: "2024-12-24",
    label: {
      ko: "제3차 할당계획 변경: 이월 한도 3배에서 5배로",
      en: "Phase 3 plan amended: carry-over limit raised from 3x to 5x net sales"
    },
    brief: {
      ko: "환경부공고 제2024-787호로 제3차 계획기간 할당계획이 바뀌어, 잉여업체가 KAU24와 KAU25를 순매도량의 5배까지 이월할 수 있게 됐습니다.",
      en: "Notice 2024-787 amended the allocation plan for Phase 3, so companies with a surplus can carry over KAU24 and KAU25 up to five times their net sales."
    },
    references: [
      {
        label: "환경부 공고 제2024-787호 - 제3차 할당계획 변경",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1715690",
        accessed
      },
      {
        label: "배출권등록부 공지 - KAU25 이월 기준",
        url: "https://ors.gir.go.kr/home/board/read.do?menuId=1&boardMasterId=1&boardId=734",
        accessed
      }
    ]
  },
  {
    id: "kr-phase4-carryover-multiples-2025",
    scenarioId: "kr-banking-relaxation-stack",
    marketId: "k-ets",
    observedAt: "2025-11-14",
    label: {
      ko: "제4차 할당계획 공고: 이월 한도 순매도량의 6배(2026년)에서 10배(2030년)로 확대",
      en: "Phase 4 plan notice sets carry-over at 6x net sales for 2026, rising to 10x by 2030"
    },
    brief: {
      ko: "9월 공청회에서 공개된 배수가 공고 제2025-61호로 확정됐습니다. 잉여업체는 2026년분을 순매도량의 6배까지 이월할 수 있고, 배수는 해마다 1씩 늘어 2030년분은 10배가 됩니다. KAU25에 적용된 배수는 5배이며, 부족업체는 보유량 전부를 이월할 수 있고, 배출허용총량 안에 8,530만 톤의 시장안정화예비분을 두었습니다.",
      en: "Notice 2025-61 confirms the multiples shown at the September hearing. Surplus firms may carry over six times their net sales from 2026 to 2027, rising by one each year to ten times from 2030 to 2031; the multiple for KAU25 is five. Firms short of allowances may carry over all they hold, and the plan places a stabilisation reserve of 85.3 million tonnes inside the cap."
    },
    references: [
      {
        label: "기후에너지환경부 공고 제2025-61호 - 제4차 할당계획",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1819470",
        accessed
      }
    ]
  },
  {
    id: "kr-broker-limit-2022",
    scenarioId: "kr-phase4-auction-cap-relax",
    marketId: "k-ets",
    observedAt: "2022-12-01",
    label: {
      ko: "증권사 배출권 보유한도, 20만 톤에서 50만 톤으로",
      en: "Holding limit for securities firms raised from 200,000 to 500,000 tonnes"
    },
    brief: {
      ko: "환경부는 증권사의 보유한도를 늘리고, 2023년 시장조성자로 KB증권과 신한투자증권을 추가해 모두 7곳으로 확대했습니다.",
      en: "The environment ministry raised the holding limit of securities firms and added KB Securities and Shinhan Securities as market makers for 2023, bringing the total to seven."
    },
    references: [
      {
        label: "환경부 보도자료 - 시장조성자 추가와 증권사 보유한도 확대 (2022-12-01)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1564830",
        accessed
      }
    ]
  },
  {
    id: "kr-fourth-basic-plan-2024",
    scenarioId: "kr-phase4-auction-cap-relax",
    marketId: "k-ets",
    observedAt: "2024-12-31",
    label: {
      ko: "제4차 배출권거래제 기본계획(2026~2035) 확정",
      en: "Fourth Basic Plan for the K-ETS (2026-2035) adopted"
    },
    brief: {
      ko: "국무회의가 발전 부문 유상할당 비율을 크게 높이는 방향을 담은 기본계획을 의결했습니다. 연도별 비율과 배출허용총량은 2025년 11월 할당계획에서 정해졌습니다.",
      en: "The Cabinet adopted the plan, which announced a much higher auctioned share for the power sector. The yearly shares and the cap followed in the allocation plan of November 2025."
    },
    references: [
      {
        label: "환경부 보도자료 - 제4차 배출권거래제 기본계획 (2024-12-31)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1717330",
        accessed
      }
    ]
  },
  {
    id: "kr-financial-access-2025",
    scenarioId: "kr-phase4-auction-cap-relax",
    marketId: "k-ets",
    observedAt: "2025-02-07",
    label: {
      ko: "은행·보험·집합투자업자의 배출권시장 참여 법적 허용",
      en: "Banks, insurers and fund managers gain legal access to the K-ETS"
    },
    brief: {
      ko: "개정 배출권거래법과 시행령이 시행돼 참여 자격이 할당대상업체, 시장조성자, 중개회사에서 금융기관과 기금관리자로 넓어졌습니다. 실제 위탁거래는 2025년 11월 24일 시작됐습니다.",
      en: "The amended act and decree extended access from covered companies, market makers and brokers to financial institutions and fund managers. Brokered trading actually started on 24 November 2025."
    },
    references: [
      {
        label: "환경부 보도자료 - 배출권거래법 시행령 개정 (2025-01-31)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1722170",
        accessed
      }
    ]
  },
  {
    id: "kr-phase4-draft-hearing-2025",
    scenarioId: "kr-phase4-auction-cap-relax",
    marketId: "k-ets",
    observedAt: "2025-09-12",
    label: {
      ko: "제4차 할당계획안 공청회: 발전 유상할당 2030년 50%, 이월 한도 6~10배 공개",
      en: "Hearing on the draft Phase 4 plan: 50% auctioning for power by 2030, carry-over 6x to 10x"
    },
    brief: {
      ko: "환경부가 공청회에서 제4차 계획기간 할당계획안을 설명했습니다. 발전 부문 유상할당을 2030년 50%까지 올리고 그 밖의 부문은 15%로 하며, 잉여업체의 이월 한도를 순매도량의 6배에서 10배까지 늘리는 안이었습니다. 11월에 그대로 확정됐습니다.",
      en: "The environment ministry presented the draft allocation plan for Phase 4: auctioning for power rises to 50% by 2030, other sectors go to 15%, and companies with a surplus may carry over six to ten times their net sales. The plan was adopted in November with the same figures."
    },
    references: [
      {
        label: "환경부 공고 제2025-543호 - 공청회 발표자료",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1761570",
        accessed
      }
    ]
  },
  {
    id: "kr-phase4-allocation-plan-2025",
    scenarioId: "kr-phase4-auction-cap-relax",
    marketId: "k-ets",
    observedAt: "2025-11-11",
    label: {
      ko: "제4차 계획기간(2026~2030) 할당계획 국무회의 의결: 발전 유상할당 2030년 50%까지 단계 상향",
      en: "Cabinet adopts Phase 4 (2026-2030) plan: power auction share stepped up to 50% by 2030"
    },
    brief: {
      ko: "2025년 11월 11일 국무회의가 제4차 할당계획을 2035 NDC와 함께 의결했습니다. 발전 부문 유상할당 비율은 2030년 50%까지 단계적으로 오르고(11월 14일 공고 기준 2026년 15%), 발전 외 부문은 10%에서 15%로 높아지며, 5년 배출허용총량은 약 25억 3,730만 톤입니다.",
      en: "On 11 November 2025 the Cabinet approved the Phase 4 allocation plan together with the 2035 NDC. The power-sector auction share rises in steps to 50% by 2030 (15% in 2026, per the notice of 14 November), the non-power share goes from 10% to 15%, and the five-year cap is about 2,537.3 million tonnes."
    },
    references: [
      {
        label: "기후에너지환경부 보도자료 - 2035 감축목표와 제4차 할당계획 (2025-11-11)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1819080",
        accessed
      }
    ]
  },
  {
    id: "kr-brokered-trading-2025",
    scenarioId: "kr-phase4-auction-cap-relax",
    marketId: "k-ets",
    observedAt: "2025-11-23",
    label: {
      ko: "배출권 위탁거래 11월 24일 개시, 은행·보험·연기금도 증권사 통해 참여",
      en: "Brokered K-ETS trading opens 24 Nov 2025; banks, insurers, pension funds can join"
    },
    brief: {
      ko: "기후에너지환경부는 2025년 11월 24일부터 NH투자증권을 통한 배출권 위탁거래를 시범 운영한다고 밝혔습니다. 집합투자업자, 투자매매업자, 은행, 보험사, 신탁업자, 연기금이 증권사를 거쳐 참여할 수 있고, 11월 26일에는 시장조성자 600만 톤, 중개회사와 그 밖의 참여자 각 300만 톤의 보유한도가 공고됐습니다(집합투자업자는 당분간 0).",
      en: "The ministry announced that brokered allowance trading would start as a pilot on 24 November 2025 through NH Investment & Securities, so that asset managers, dealers, banks, insurers, trust companies and pension funds can take part through a broker. Holding limits followed on 26 November: 6 million tonnes for market makers, 3 million tonnes each for brokers and other participants, and zero for collective-investment managers for now."
    },
    references: [
      {
        label: "기후에너지환경부 보도자료 - 배출권 위탁거래 시행 (2025-11-23)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1821870",
        accessed
      },
      {
        label: "기후에너지환경부 공고 제2025-124호 - 보유한도",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1823160",
        accessed
      }
    ]
  },
  {
    id: "kr-2026-auction-calendar-2025",
    scenarioId: "kr-phase4-auction-cap-relax",
    marketId: "k-ets",
    observedAt: "2025-12-30",
    label: {
      ko: "2026년 유상할당 경매계획 공고: 매월 1회, 연 2,400만 톤",
      en: "2026 auction plan: 24 million tonnes in twelve monthly K-ETS auctions"
    },
    brief: {
      ko: "공고 제2025-229호는 2026년 경매 물량을 2,400만 톤으로 정하고 매월 둘째 수요일에 나눠 팔도록 했습니다. 1월 100만 톤, 2~6월 각 120만 톤, 7~11월 각 283만 톤, 12월 285만 톤이며, 2025년 당초 계획은 2~6월 물량을 경매 5거래일 전에 정하도록 남겨 두었습니다.",
      en: "Notice 2025-229 set 24.0 million tonnes for 2026, sold on the second Wednesday of each month: 1.0 million in January, 1.2 million a month from February to June, 2.83 million a month from July to November and 2.85 million in December. The original 2025 plan had left the February to June volumes to be fixed five trading days before each auction."
    },
    references: [
      {
        label: "기후에너지환경부 공고 제2025-229호 - 2026년 경매계획",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1832000",
        accessed
      }
    ]
  },
  {
    id: "kr-penalty-cap-removal-2025",
    marketId: "k-ets",
    observedAt: "2025-09-29",
    label: {
      ko: "국회, 과징금 톤당 10만 원 상한을 없애는 배출권거래법 개정안 의결",
      en: "National Assembly votes to delete the KRW 100,000/t ceiling on the K-ETS penalty"
    },
    brief: {
      ko: "개정법은 2025년 10월 28일 공포돼 2026년 4월 29일 시행됐습니다(법률 제21071호). 이제 과징금은 해당 이행연도 평균 시장가격의 3배 이하라는 기준만 적용됩니다. 시행 이후 부과 사유가 생긴 경우부터 적용되므로 KAU25가 첫 대상입니다.",
      en: "The act was promulgated on 28 October 2025 and took effect on 29 April 2026 (Act No. 21071). The penalty is now bounded only by three times the average market price of the compliance year. It applies to penalty causes arising after that date, so the KAU25 cycle is the first one."
    },
    references: [
      {
        label: "국회 의안정보시스템 - 배출권거래법 개정안 (의안 2213245)",
        url: "https://likms.assembly.go.kr/bill/billDetail.do?billId=PRC_A2D5R0B9W1E8V2X0K2M4M1T2Q1B7Y3",
        accessed
      },
      {
        label: "국가법령정보센터 - 배출권거래법 제정·개정이유 (법률 제21071호)",
        url: "https://www.law.go.kr/LSW/lsRvsRsnListP.do?lsId=011612&chrClsCd=010102&lsRvsGubun=all",
        accessed
      }
    ]
  },
  {
    id: "kr-msr-decree-2026",
    marketId: "k-ets",
    observedAt: "2026-04-21",
    label: {
      ko: "시장안정화예비분 제도를 법제화한 배출권거래법 시행령 국무회의 의결",
      en: "Cabinet approves decree giving the K-ETS stabilisation reserve its legal basis"
    },
    brief: {
      ko: "2026년 4월 21일 국무회의가 시행령 개정안을 의결해 4월 29일부터 시행됐습니다(대통령령 제36285호). 경매 낙찰가격이 미리 공고한 예비분 공급가격 이상이면 예비분을 추가로 공급하고, 경매 보류가격 이하이면 경매 물량을 줄일 수 있게 됐습니다. 발동 가격은 할당위원회 심의를 거쳐 따로 정하도록 했으며, 당시에는 2026년 8월까지 확정할 예정이었습니다.",
      en: "On 21 April 2026 the Cabinet approved the decree (Presidential Decree 36285, in force from 29 April) under which reserve allowances can be auctioned when the auction price reaches a pre-announced supply price, and auction volume can be cut at a pre-announced hold price. The trigger prices were left to a later Allocation Committee decision, then expected by August 2026."
    },
    references: [
      {
        label: "기후에너지환경부 보도자료 - 배출권거래법 시행령 개정 (2026-04-21)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1858740",
        accessed
      },
      {
        label: "국가법령정보센터 - 배출권거래법 시행령 제정·개정이유 (대통령령 제36285호)",
        url: "https://www.law.go.kr/LSW/lsRvsRsnListP.do?lsId=011712&chrClsCd=010102&lsRvsGubun=all",
        accessed
      }
    ]
  },
  {
    id: "kr-kau25-auction-switch-2026",
    marketId: "k-ets",
    observedAt: "2026-06-12",
    label: {
      ko: "7·8월 유상할당 경매 물량을 KAU26에서 KAU25로 변경 공고",
      en: "July and August 2026 auctions switched from KAU26 to KAU25 ahead of surrender"
    },
    brief: {
      ko: "공고 제2026-591호는 2026년 7월과 8월 경매 대상 배출권을 KAU26에서 KAU25로 바꾸고 연간 총량 2,400만 톤은 유지했습니다. 회당 물량은 283만 톤이며, 입찰일은 8월 31일 제출 기한 전인 7월 8일과 8월 12일로 정해졌습니다.",
      en: "Notice 2026-591 changed the vintage of the July and August auctions from KAU26 to KAU25 and left the total of 24 million tonnes for the year unchanged. Each lot was 2.83 million tonnes, scheduled for 8 July and 12 August, before the 31 August surrender deadline."
    },
    references: [
      {
        label: "기후에너지환경부 공고 제2026-591호 - 2026년 경매계획 변경",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1870290",
        accessed
      }
    ]
  },
  {
    id: "kr-msr-operating-rule-draft-2026",
    marketId: "k-ets",
    observedAt: "2026-11-26",
    label: {
      ko: "K-MSR 운영 고시 개정안 행정예고: 발동가격에 따라 예비분 공급·경매 축소",
      en: "Draft K-MSR rule published: price-triggered reserve sales and auction cuts"
    },
    brief: {
      ko: "공고 제2026-966호는 미리 공고한 가격에 따라 예비분을 추가 공급하거나 경매 물량을 줄이고, 포괄적 사유에 따른 물량 조정 재량은 없애는 고시 개정안을 2026년 12월 16일까지 의견수렴에 부쳤습니다. 약 8,530만 톤 규모 예비분의 운영방안은 12월 3일 설명회에서 공개됐고, 할당위원회가 12월 28일 확정했습니다.",
      en: "Notice 2026-966 opened comments until 16 December 2026 on an auction rule that would release reserve allowances or withhold auction volume at pre-announced prices, and would drop the ministry's broad discretion to change volumes. The operating plan for the reserve of 85.3 million tonnes was presented on 3 December and decided by the Allocation Committee on 28 December."
    },
    references: [
      {
        label: "기후에너지환경부 공고 제2026-966호 (행정예고)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10557&boardMasterId=827&boardId=1910990",
        accessed
      },
      {
        label: "기후에너지환경부 - K-MSR 운영방안 설명회 자료 (2026-12)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1910310",
        accessed
      }
    ]
  },
  {
    id: "kr-msr-price-levels-2026",
    marketId: "k-ets",
    observedAt: "2026-12-28",
    label: {
      ko: "할당위원회, K-MSR 기준 가격 확정: 20,000원, 45,000원, 60,000원",
      en: "Allocation Committee sets the K-MSR price levels: KRW 20,000, 45,000 and 60,000"
    },
    brief: {
      ko: "제22차 배출권 할당위원회가 2027년 1월 경매부터 적용할 운영방안을 의결했습니다. KAU26의 낙찰가격이 45,000원이나 60,000원에 이르면 예비분을 추가로 공급하고, 20,000원 밑으로 내려가면 경매 물량을 줄이거나 미룹니다. 제3차 계획기간에 유찰된 2,600만 톤도 예비분으로 넘깁니다.",
      en: "The committee approved the operating plan that applies from the January 2027 auction. Reserve allowances are added when KAU26 clears at KRW 45,000 or 60,000, and auction volume is cut or postponed below KRW 20,000. The 26 million tonnes left unsold in the Phase 3 auctions also go into the reserve."
    },
    references: [
      {
        label:
          "기후에너지환경부 보도자료 - 제22차 배출권 할당위원회, K-MSR 운영방안 확정 (2026-12-28)",
        url: "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1918460",
        accessed: "2026-12-29"
      }
    ]
  },

  // China
  {
    id: "cn-expansion-draft-2024",
    scenarioId: "cn-mee-sector-expansion",
    marketId: "cn-ets",
    observedAt: "2024-09-09",
    label: {
      ko: "시멘트·철강·알루미늄 편입 방안 의견수렴",
      en: "Consultation on adding cement, steel and aluminium"
    },
    brief: {
      ko: "생태환경부가 세 업종을 전국 배출권거래제에 편입하는 작업방안 초안을 공개하고 2024년 9월 19일까지 의견을 받았습니다.",
      en: "The ministry published a draft plan to bring the three sectors into the national ETS and took comments until 19 September 2024."
    },
    references: [
      {
        label: "MEE - consultation on the sector expansion plan (2024-09-09)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202409/t20240909_1085452.html",
        accessed
      }
    ]
  },
  {
    id: "cn-industrial-expansion-work-plan-2025",
    scenarioId: "cn-mee-sector-expansion",
    marketId: "cn-ets",
    observedAt: "2025-03-26",
    label: {
      ko: "중국 생태환경부, 철강·시멘트·알루미늄 전국 탄소시장 편입 작업방안 발표",
      en: "Environment ministry's work plan brings steel, cement and aluminium smelting into the national ETS"
    },
    brief: {
      ko: "중국 생태환경부가 국무원 승인을 받아 철강·시멘트·알루미늄 제련을 의무 이행 업종으로 편입하는 작업방안을 공개했습니다. 약 1,500개 업체와 약 30억 tCO2e가 새로 포함되고 CF4와 C2F6도 규제 대상이 되며, 첫 관리 연도는 2024년, 첫 배출권 제출 기한은 2025년 말입니다.",
      en: "With State Council approval, the environment ministry published the plan that makes steel, cement and aluminium smelting compliance sectors, adding about 1,500 entities and 3 billion tonnes of CO2e and extending coverage to CF4 and C2F6. The first compliance year is 2024, with surrender due by the end of 2025."
    },
    references: [
      {
        label: "MEE - work plan for steel, cement and aluminium (2025-03-26)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202503/t20250326_1104736.html",
        accessed
      }
    ]
  },
  {
    id: "cn-industrial-allocation-draft-2025",
    scenarioId: "cn-mee-sector-expansion",
    marketId: "cn-ets",
    observedAt: "2025-09-30",
    label: {
      ko: "철강·시멘트·알루미늄 첫 할당방안 초안 의견수렴",
      en: "Consultation on the first allocation plan for steel, cement and aluminium"
    },
    brief: {
      ko: "2024년도 배출권을 검증 배출량만큼 지급하고 2025년도부터 배출 원단위를 기준으로 할당하는 초안입니다. 의견은 10월 13일까지 받았습니다.",
      en: "The draft sets 2024 allowances equal to verified emissions and bases allocation on emission intensity from 2025. Comments were open until 13 October."
    },
    references: [
      {
        label: "MEE - consultation on the 2024-2025 industrial allocation plan (2025-09-30)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202509/t20250930_1128741.html",
        accessed
      }
    ]
  },
  {
    id: "cn-industrial-allocation-plan-2025",
    scenarioId: "cn-mee-sector-expansion",
    marketId: "cn-ets",
    observedAt: "2025-11-18",
    label: {
      ko: "중국 생태환경부, 철강·시멘트·알루미늄 첫 할당방안(2024·2025년도) 발표",
      en: "Environment ministry publishes first allocation plan for steel, cement and aluminium (2024-2025)"
    },
    brief: {
      ko: "2024년도 배출권은 검증 배출량과 같은 양으로 정하고, 2025년도는 배출 원단위를 기준으로 할당하되 과부족을 3% 이내로 제한합니다. 2025년도분으로 전환하지 않은 2019~2024년도 배출권은 2025년도 이후 제출에 쓸 수 없습니다.",
      en: "The plan sets 2024 allowances equal to verified emissions and uses emission intensity for 2025, with surpluses and shortfalls limited to 3%. Allowances of 2019-2024 that are not converted to the 2025 vintage cannot be used for 2025 or later."
    },
    references: [
      {
        label: "MEE - 2024-2025 allocation plan for steel, cement and aluminium (2025-11-18)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202511/t20251118_1134175.html",
        accessed
      }
    ]
  },
  {
    id: "cn-2025-2026-allocation-draft",
    scenarioId: "cn-mee-sector-expansion",
    marketId: "cn-ets",
    observedAt: "2026-07-27",
    label: {
      ko: "중국 생태환경부, 발전 벤치마크 하향과 배출권 이월 폐지를 담은 2025·2026년도 초안 공개",
      en: "Environment ministry's draft plan proposes lower 2025-2026 power benchmarks and an end to carry-over"
    },
    brief: {
      ko: "2026년 8월 5일까지 의견을 받은 이 초안은 발전 부문 가중 벤치마크를 2025년도에 약 0.35% 낮추고 2026년도에도 같은 비율로 낮추자고 제안했습니다. 배출권 이월 제도를 없애고 사전 할당을 전년도 검증 배출량의 50%로 정하는 내용도 담았습니다.",
      en: "The draft, open for comment until 5 August 2026, proposed lowering the weighted power benchmark by about 0.35% for 2025 and by the same rate for 2026. It also proposed ending the carry-over mechanism and setting pre-allocation at 50% of the previous year's verified emissions."
    },
    references: [
      {
        label: "MEE - consultation on the 2025-2026 allocation plan (2026-07-27)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202607/t20260727_1162839.html",
        accessed
      }
    ]
  },
  {
    id: "cn-2025-2026-allocation-plan",
    scenarioId: "cn-mee-sector-expansion",
    marketId: "cn-ets",
    observedAt: "2026-09-03",
    label: {
      ko: "중국 생태환경부, 발전 벤치마크를 낮춘 2025·2026년도 할당방안 확정",
      en: "Environment ministry finalises 2025-2026 allocation plan with lower power-sector benchmarks"
    },
    brief: {
      ko: "최종 방안은 발전 부문의 2025·2026년도와 철강·시멘트·알루미늄 제련의 2026년도를 다룹니다. 석탄 발전기는 모든 등급에서 두 해 연속 벤치마크가 내려가고 가스 발전기는 그대로이며, 300MW 초과 석탄 발전기는 0.7910에서 0.7902, 0.7894 tCO2/MWh로 낮아집니다.",
      en: "The final plan covers power for 2025 and 2026 and steel, cement and aluminium smelting for 2026. It lowers the benchmark of every coal-unit class in both years and leaves gas unchanged; coal units above 300 MW go from 0.7910 to 0.7902 and then 0.7894 tCO2/MWh."
    },
    references: [
      {
        label: "MEE - allocation plan 2025-2026 (2026-09-03)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202609/t20260903_1165029.html",
        accessed
      }
    ]
  },
  {
    id: "cn-2021-2022-allocation-plan",
    scenarioId: "cn-quota-distribution-delay",
    marketId: "cn-ets",
    observedAt: "2023-03-15",
    label: {
      ko: "2021·2022년도 발전 할당계획, 두 해가 모두 끝난 뒤 확정",
      en: "Power allocation plan for 2021 and 2022 issued after both years had ended"
    },
    brief: {
      ko: "생태환경부가 2021년과 2022년 배출량에 대한 할당 기준을 2023년 3월에야 확정했습니다. 두 해 분의 제출 기한은 2023년 12월 31일이었습니다.",
      en: "The ministry fixed the allocation rules for 2021 and 2022 emissions only in March 2023. Surrender for both years was due by 31 December 2023."
    },
    references: [
      {
        label: "MEE - 2021-2022 allocation notice (2023-03-15)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202303/t20230315_1019707.html",
        accessed
      }
    ]
  },
  {
    id: "cn-2023-2024-allocation-plan",
    scenarioId: "cn-quota-distribution-delay",
    marketId: "cn-ets",
    observedAt: "2024-10-21",
    label: {
      ko: "2023년도 할당계획, 제출 기한 10주 전에 공개",
      en: "Allocation plan for 2023 published ten weeks before the surrender deadline"
    },
    brief: {
      ko: "2023·2024년도 발전 할당계획이 공개돼, 각 성은 2023년도분 자료를 10월 24일까지 내고 배출권은 그 뒤 10영업일 안에 지급하도록 했습니다. 2023년도 제출 기한은 2024년 12월 31일이었습니다.",
      en: "The plan for 2023 and 2024 told the provinces to file the 2023 data by 24 October, with allowances to follow within ten working days. Surrender for 2023 was due by 31 December 2024."
    },
    references: [
      {
        label: "MEE - 2023-2024 allocation and surrender notice (2024-10-21)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202410/t20241021_1089750.html",
        accessed
      }
    ]
  },
  {
    id: "cn-industrial-quota-deadline-missed-2025",
    scenarioId: "cn-quota-distribution-delay",
    marketId: "cn-ets",
    observedAt: "2025-10-20",
    label: {
      ko: "철강·시멘트·알루미늄 2024년도 배출권 지급 기한, 할당방안 확정 없이 경과",
      en: "Deadline to issue 2024 steel, cement and aluminium allowances passes without a plan"
    },
    brief: {
      ko: "중국 생태환경부의 2025년 4월 통지는 새로 편입된 세 업종의 2024년도 배출권을 2025년 10월 20일까지 지급하도록 했지만, 그날까지 할당방안은 의견수렴 초안뿐이었습니다. 최종안은 11월 18일에 게시됐고, 생태환경부는 다음 날 방안 발표 뒤 2024년도 배출권을 지급하겠다고 밝혔습니다.",
      en: "The environment ministry's notice of April 2025 required 2024 allowances for the three new sectors to be issued by 20 October 2025, but on that date the allocation plan was still only a consultation draft. The ministry posted the final plan on 18 November and said the next day that the 2024 allowances would be issued after it."
    },
    references: [
      {
        label: "MEE - work notice for 2025 (2025-04-15)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202504/t20250415_1114934.html",
        accessed
      },
      {
        label: "MEE - 2024-2025 allocation plan for steel, cement and aluminium (2025-11-18)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202511/t20251118_1134175.html",
        accessed
      }
    ]
  },
  cnSurrender("2021-12-31", ["2019~2020년", "2019-2020"], 82, {
    label: "MEE - notice on the first surrender cycle (2021-10-26)",
    url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202110/t20211026_957871.html",
    accessed
  }),
  cnSurrender("2023-12-31", ["2021~2022년", "2021-2022"], 69, {
    label: "MEE - 2021-2022 allocation notice (2023-03-15)",
    url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202303/t20230315_1019707.html",
    accessed
  }),
  cnSurrender("2024-12-31", ["2023년", "2023"], 68, {
    label: "MEE - 2023-2024 allocation and surrender notice (2024-10-21)",
    url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202410/t20241021_1089750.html",
    accessed
  }),
  cnSurrender("2025-12-31", ["2024년", "2024"], 58, {
    label: "MEE - work notice for 2025 (2025-04-15)",
    url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202504/t20250415_1114934.html",
    accessed
  }),
  cnSurrender("2026-12-31", ["2025년", "2025"], null, {
    label: "MEE - allocation plan 2025-2026 (2026-09-03)",
    url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202609/t20260903_1165029.html",
    accessed
  }),
  {
    id: "cn-coal-shock-oct-2021",
    scenarioId: "cn-coal-shock-emissions-release",
    marketId: "cn-ets",
    observedAt: "2021-10-18",
    label: {
      ko: "중국 국가통계국: 친황다오 석탄 4주 새 톤당 194위안 상승, 화력 발전량 5.7% 증가",
      en: "Qinhuangdao coal up CNY 194 in four weeks, thermal power output up 5.7%"
    },
    brief: {
      ko: "국가통계국에 따르면 친황다오항 5,500kcal 석탄은 2021년 9월 24일 톤당 1,079위안으로 8월 27일보다 194위안 올랐고, 9월 화력 발전량은 전년 같은 달보다 5.7% 늘었습니다. 6월 자료의 6월 25일 가격은 819위안이어서 63거래일 동안 31.7% 오른 셈입니다.",
      en: "The statistics bureau put 5,500 kcal coal at Qinhuangdao at CNY 1,079 a tonne on 24 September 2021, CNY 194 above 27 August, and September thermal power output 5.7% above a year earlier. Its June release had shown CNY 819 for 25 June, so the price rose 31.7% in 63 trading days."
    },
    references: [
      {
        label: "State Council data portal - NBS energy production release, September 2021",
        url: "https://app.www.gov.cn/govdata/gov/202110/18/477089/article.html",
        accessed
      },
      {
        label: "NBS - energy production release, June 2021",
        url: "https://www.stats.gov.cn/xxgk/sjfb/zxfb2020/202107/t20210715_1819482.html",
        accessed
      }
    ]
  },
  {
    id: "cn-coal-shock-oct-2022",
    scenarioId: "cn-coal-shock-emissions-release",
    marketId: "cn-ets",
    observedAt: "2022-10-14",
    label: {
      ko: "중국 국가통계국 조사: 발전용 석탄 1,510위안으로 7월 중순보다 21% 상승, 화력 발전도 증가",
      en: "Thermal coal at CNY 1,510, 21% above mid-July, as thermal output grows"
    },
    brief: {
      ko: "국가통계국 순별 조사에서 산시성(山西)산 5,500kcal 발전용 석탄은 2022년 10월 초 톤당 1,510.0위안으로, 약 60거래일 전인 7월 중순의 1,245.7위안보다 21.2% 높았습니다. 당시 공개된 가장 최근 전력 통계인 8월 화력 발전량은 전년 같은 달보다 14.8% 늘었습니다.",
      en: "The ten-day survey of the statistics bureau put Shanxi 5,500 kcal thermal coal at CNY 1,510.0 a tonne in early October 2022, against CNY 1,245.7 in mid-July, about 60 trading days earlier. The latest power figure then public was August thermal output, up 14.8% year on year."
    },
    references: [
      {
        label: "NBS - ten-day survey of producer goods prices, early October 2022",
        url: "https://www.stats.gov.cn/sj/zxfb/202302/t20230203_1901612.html",
        accessed
      },
      {
        label: "NBS - ten-day survey of producer goods prices, mid-July 2022",
        url: "https://www.stats.gov.cn/sj/zxfb/202302/t20230203_1901533.html",
        accessed
      },
      {
        label: "National Energy Administration - NBS energy production release, August 2022",
        url: "https://obor.nea.gov.cn/detail/18217.html",
        accessed
      }
    ]
  },
  {
    id: "cn-launch-2021",
    marketId: "cn-ets",
    observedAt: "2021-07-16",
    label: { ko: "중국 전국 배출권 거래 시작", en: "Trading starts in China's national ETS" },
    brief: {
      ko: "발전 부문을 대상으로 상하이에서 거래가 시작됐습니다. 첫날 종가는 51.23위안, 일반 거래량은 410만 톤이었습니다.",
      en: "Trading opened in Shanghai for the power sector. The first close was CNY 51.23, with 4.1 million tonnes of listed trading."
    },
    references: [
      {
        label: "Shanghai Environment and Energy Exchange - trading on the first day (2021-07-16)",
        url: "https://overview.cneeex.com/c/2021-07-16/491858.shtml",
        accessed
      },
      {
        label:
          "Shanghai Municipal Bureau of Ecology and Environment - five years of the national market (2026-07-21)",
        url: "https://sthj.sh.gov.cn/hbzhywpt1272/hbzhywpt1158/20260721/d9ed7d6cd8ce4544b6c915a90287e42e.html",
        accessed
      }
    ]
  },
  {
    id: "cn-ccer-methodologies-2023",
    marketId: "cn-ets",
    observedAt: "2023-10-24",
    label: { ko: "CCER 방법론 4종 첫 발표", en: "First four CCER methodologies issued" },
    brief: {
      ko: "조림, 계통 연계 태양열 발전, 해상풍력, 맹그로브 조성 사업의 방법론이 나와 자발적 감축(CCER) 사업 등록이 다시 가능해졌습니다.",
      en: "Methodologies for afforestation, grid-connected solar thermal power, offshore wind and mangrove planting reopened the way for new voluntary-reduction (CCER) projects."
    },
    references: [
      {
        label: "MEE - notice issuing four CCER methodologies (2023-10-24)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202310/t20231024_1043877.html",
        accessed
      }
    ]
  },
  {
    id: "cn-ccer-restart-2024",
    marketId: "cn-ets",
    observedAt: "2024-01-22",
    label: {
      ko: "CCER 거래 재개: 첫날 375,315톤, 평균 63.51위안",
      en: "CCER trading restarts: 375,315 tonnes at CNY 63.51 on the first day"
    },
    brief: {
      ko: "전국 자발적 감축 거래시장이 베이징에서 다시 열렸습니다. 이날 이후 등록된 CCER만 이후 연도의 제출에 쓸 수 있습니다.",
      en: "The national voluntary-reduction market reopened in Beijing. Only CCERs registered after this date can be used for later compliance years."
    },
    references: [
      {
        label: "碳中和网 (ccn.ac.cn) - CCER trading table 2025, data of the Beijing Green Exchange",
        url: "https://www.ccn.ac.cn/carbon-market/ccer/ccerdate/219.html",
        accessed
      },
      {
        label: "MEE - 2023-2024 allocation and surrender notice (2024-10-21)",
        url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202410/t20241021_1089750.html",
        accessed
      }
    ]
  },
  {
    id: "cn-ccer-new-credits-2025",
    marketId: "cn-ets",
    observedAt: "2025-03-07",
    label: {
      ko: "새로 등록된 CCER 첫 거래: 748,800톤, 평균 80.45위안",
      en: "First trades in newly registered CCERs: 748,800 tonnes at CNY 80.45"
    },
    brief: {
      ko: "9개 사업의 948만 톤이 등록된 다음 날 거래가 시작됐습니다. 평균 가격은 3월 10일 107.36위안까지 올랐다가 내렸습니다.",
      en: "Trading began the day after 9.48 million tonnes from nine projects were registered. The average price rose to CNY 107.36 on 10 March and then fell."
    },
    references: [
      {
        label: "Xinhua via gov.cn - one month of CCER trading (2025-04-09)",
        url: "https://www.gov.cn/yaowen/liebiao/202504/content_7017803.htm",
        accessed
      },
      {
        label: "碳中和网 (ccn.ac.cn) - CCER trading table 2025, data of the Beijing Green Exchange",
        url: "https://www.ccn.ac.cn/carbon-market/ccer/ccerdate/219.html",
        accessed
      }
    ]
  },
  {
    id: "cn-central-opinions-2025",
    marketId: "cn-ets",
    observedAt: "2025-08-25",
    label: {
      ko: "중공중앙·국무원 판공청, 전국 탄소시장 2027년·2030년 목표 제시",
      en: "Central opinions set 2027 coverage and 2030 cap goals for the national carbon market"
    },
    brief: {
      ko: "중공중앙 판공청과 국무원 판공청이 2027년까지 주요 배출 산업을 전국 탄소시장에 대체로 포함하고, 2030년까지 총량 관리를 바탕으로 무상·유상 할당을 함께 쓰는 시장을 갖추겠다는 의견을 공개했습니다. 문서 날짜는 2025년 5월 24일, 공개일은 8월 25일입니다.",
      en: "The General Offices of the Party Central Committee and the State Council called for the national ETS to largely cover the main emitting industrial sectors by 2027 and to run on an absolute cap with free and paid allocation by 2030. The document is dated 24 May 2025 and was published on 25 August."
    },
    references: [
      {
        label: "State Council - opinions on strengthening the national carbon market (2025-08-25)",
        url: "https://www.gov.cn/zhengce/202508/content_7037717.htm",
        accessed
      }
    ]
  },

  // All three markets
  gasAndOil("2019-09-16", 34, 15),
  gasAndOil("2020-06-30", 34, 19),
  gasAndOil("2020-12-28", 32, 16),
  gasAndOil("2021-07-01", 46, 16),
  gasAndOil("2021-09-29", 91, 15),
  gasAndOil(
    "2022-02-24",
    57,
    17,
    { ko: "러시아가 우크라이나를 침공한 날입니다.", en: "Russia invaded Ukraine on this day." },
    {
      label: "Decision (CFSP) 2022/327",
      url: "https://eur-lex.europa.eu/eli/dec/2022/327/oj",
      accessed
    }
  ),
  gasAndOil("2026-01-29", 45, 18),
  gasAndOil(
    "2026-03-03",
    51,
    25,
    {
      ko: "2월 28일 시작된 중동 전쟁으로 호르무즈 해협의 원유 수송이 급감했고, IEA 회원국은 3월 11일 비축유 4억 배럴 방출에 합의했습니다.",
      en: "The Middle East war that began on 28 February cut oil flows through the Strait of Hormuz; on 11 March the IEA members agreed to release 400 million barrels from emergency stocks."
    },
    {
      label: "IEA - emergency oil stock release (2026-03-11)",
      url: "https://www.iea.org/news/iea-member-countries-to-carry-out-largest-ever-oil-stock-release-amid-market-disruptions-from-middle-east-conflict",
      accessed
    }
  ),
  gasAndOil("2026-08-07", 36, 16)
];

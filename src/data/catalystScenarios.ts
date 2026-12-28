import type { CatalystInteractionEffect, CatalystScenario, SourceLink } from "../types";

/** Day on which the scenario texts and their source links were last checked. */
export const SCENARIOS_REVIEWED_AT = "2026-12-25";

const source = (label: string, url: string, accessed = SCENARIOS_REVIEWED_AT): SourceLink => ({
  label,
  url,
  accessed
});

const SON_JEON_2018 = source(
  "Son & Jeon 2018 - Environmental and Resource Economics Review 27(4)",
  "https://doi.org/10.15266/KEREA.2018.27.4.667"
);
const EEX_AUCTIONS = source(
  "EEX - EU ETS auctions",
  "https://www.eex.com/en/markets/environmentals/eu-ets1-eu-ets2-auctions/eu-ets1-auctions"
);
const KRX_PRICES = source(
  "KRX - 배출권시장 정보플랫폼",
  "https://ets.krx.co.kr/contents/ETS/03/03010000/ETS03010000.jsp"
);
const CHINA_PRICES = source(
  "Shanghai Environment and Energy Exchange - price history",
  "https://shyx.cneeex.com/"
);
const BRENT_PRICES = source(
  "Yahoo Finance - Brent future (BZ=F)",
  "https://finance.yahoo.com/quote/BZ=F/"
);

/**
 * Combinations of price drivers that are worth watching together.
 *
 * - `expectedDirection` states what the mechanism suggests. It is "ambiguous" when
 *   the conditions pull in opposite directions or when studies disagree. It is not
 *   derived from the prices in the event study.
 * - Thresholds such as "1.9 times" or "42 days" are C-Quant's own choices unless the
 *   text names a rule or a study.
 * - `history` names episodes that went the other way as well.
 */
export const catalystScenarios: CatalystScenario[] = [
  // ------------------------------------------------------------------ EU ETS
  {
    id: "eu-cold-snap-stack",
    marketId: "eu-ets",
    name: {
      ko: "한파 + 낮은 가스 저장률 + 약한 바람",
      en: "Cold snap, low gas storage and weak wind"
    },
    window: { ko: "겨울 (11~2월)", en: "Winter (November to February)" },
    expectedDirection: "higher",
    components: [
      {
        driverId: "eu_weather",
        name: { ko: "기온", en: "Temperature" },
        condition: {
          ko: "평균기온이 5일 이상 평년보다 표준편차 2배 넘게 낮음",
          en: "Mean temperature more than two standard deviations below normal for at least five days"
        },
        direction: "higher"
      },
      {
        driverId: "eu_gas",
        name: { ko: "가스 저장률", en: "Gas storage" },
        condition: {
          ko: "11월 EU 저장률 70% 미만, 또는 한 달 감소폭이 5년 평균 초과",
          en: "EU storage below 70% in November, or a monthly draw above the five-year average"
        },
        direction: "higher"
      },
      {
        driverId: "eu_renewables_share",
        name: { ko: "풍력 발전", en: "Wind power" },
        condition: {
          ko: "3일 이상 최근 5년 평균의 절반 미만",
          en: "Below half of the five-year average for at least three days"
        },
        direction: "higher"
      }
    ],
    interactionEffect: "amplify",
    mechanism: {
      ko: "추위로 전력과 난방 수요가 늘고 바람까지 약하면 화력발전이 늘어 배출권 수요가 커집니다. 가스가 비싸면 석탄이 그 자리를 채워 배출이 더 늘어납니다. 예상보다 추운 날씨가 배출권 가격을 움직였다는 연구가 있지만, 세 조건이 겹친 효과를 따로 측정한 연구는 찾지 못했습니다.",
      en: "Cold weather raises power and heating demand, and weak wind leaves more of it to fossil plants. When gas is expensive, coal fills the gap and emits more. A study of the first trading years found that unexpectedly cold spells moved allowance prices; we found none that measured the three conditions together."
    },
    history: {
      ko: "경매가격은 2021년 10월 29일 59.40유로에서 2022년 2월 8일 97.51유로로 올랐습니다. 가스 가격이 급등한 시기였고, 이 조건에 맞는 한파가 있었다는 뜻은 아닙니다.",
      en: "Auction prices rose from EUR 59.40 on 29 October 2021 to EUR 97.51 on 8 February 2022. That was a time of soaring gas prices; it does not mean that a cold spell of this kind took place."
    },
    references: [
      source("Alberola et al. 2008 - Energy Policy", "https://doi.org/10.1016/j.enpol.2007.10.029"),
      EEX_AUCTIONS
    ]
  },
  {
    id: "eu-msr-tnac-stack",
    marketId: "eu-ets",
    name: { ko: "경매 물량 감축 + 총량 강화", en: "Fewer auctions and a tighter cap" },
    window: {
      ko: "6월 1일까지 나오는 MSR 공고, EU 입법 일정",
      en: "MSR notice by 1 June each year; EU legislation"
    },
    expectedDirection: "higher",
    components: [
      {
        driverId: "eu_tnac_msr",
        name: { ko: "시장안정화예비분(MSR)", en: "Market Stability Reserve (MSR)" },
        condition: {
          ko: "잉여량이 8억 3,300만 톤을 넘어 경매 물량 감축이 공고됨",
          en: "Surplus above 833 million allowances, so the yearly notice cuts auction volume"
        },
        direction: "higher"
      },
      {
        driverId: "eu_supply_cap",
        name: { ko: "배출 총량", en: "Emissions cap" },
        condition: {
          ko: "총량을 더 빨리 줄이는 제안, 합의 또는 입법",
          en: "A proposal, agreement or law that lowers the cap faster"
        },
        direction: "higher"
      }
    ],
    interactionEffect: "amplify",
    mechanism: {
      ko: "MSR은 잉여량이 많을 때 경매 물량 일부를 거둬들여 지금의 공급을 줄입니다. 총량까지 더 빨리 줄면 기업과 투자자는 앞으로의 부족을 현재 가격에 반영합니다. 다만 2017~2021년의 상승은 공급 축소만으로 설명되지 않으며, 정책에 대한 신뢰와 멀리 내다보는 매수자도 중요했다는 연구가 있습니다.",
      en: "When the surplus is large, the MSR holds back part of the auction volume and cuts today's supply. If the cap also falls faster, companies and investors price in future scarcity. One study finds that tighter supply alone does not explain the rise of 2017-2021; credible policy and far-sighted buyers mattered as well."
    },
    history: {
      ko: "공고 수치는 법에 정해진 공식으로 계산되므로 상당 부분 미리 예상할 수 있습니다. 2026년 12월 24일부터는 MSR 보유분 중 7억 톤을 넘는 물량만 효력을 잃습니다. 이전 기준은 4억 톤이었습니다.",
      en: "The notice follows a formula set in law, so much of it can be expected in advance. Since 24 December 2026 only reserve allowances above 700 million lose their validity; the threshold used to be 400 million."
    },
    references: [
      source(
        "European Commission - Market Stability Reserve",
        "https://climate.ec.europa.eu/areas-action/carbon-markets/eu-emissions-trading-system-eu-ets/market-stability-reserve_en"
      ),
      source("Decision (EU) 2026/2645", "https://eur-lex.europa.eu/eli/dec/2026/2645/oj"),
      source("Sitarz et al. 2024 - Nature Energy", "https://doi.org/10.1038/s41560-024-01505-x"),
      source(
        "Bocklet et al. 2019 - Energy Economics",
        "https://doi.org/10.1016/j.eneco.2019.104486"
      )
    ]
  },
  {
    id: "eu-recession-financial-stack",
    marketId: "eu-ets",
    name: { ko: "산업 둔화 + 금융시장 불안", en: "Industrial slowdown and financial stress" },
    window: {
      ko: "경기와 금융시장이 급변할 때",
      en: "Sharp turns in the economy and in markets"
    },
    expectedDirection: "lower",
    components: [
      {
        driverId: "eu_industry",
        name: { ko: "유로존 산업생산", en: "Euro-area industrial production" },
        condition: {
          ko: "두 달 연속 전년 같은 달보다 감소",
          en: "Below the year before for two months in a row"
        },
        direction: "lower"
      },
      {
        driverId: "eu_financial",
        name: { ko: "유럽 주가", en: "European share prices" },
        condition: {
          ko: "STOXX 600이 고점보다 10% 이상 하락",
          en: "STOXX 600 at least 10% below its peak"
        },
        direction: "lower"
      }
    ],
    interactionEffect: "amplify",
    mechanism: {
      ko: "생산이 줄면 배출량과 배출권 수요가 함께 줄어듭니다. 2008~2013년 자료에서는 경제심리지수가 배출권 가격을 잘 설명했고, 산업생산지수는 유의하지 않았습니다. 주가가 급락하면 배출권을 보유한 투자자도 위험을 줄입니다. 2021년 이후의 제4기에는 원자재보다 금융시장 변동이 배출권 가격을 더 잘 설명한다는 연구가 있습니다.",
      en: "Lower output means lower emissions and less demand for allowances. In data for 2008-2013 the Economic Sentiment Indicator explained allowance prices well, while the industrial production index was not significant. When share prices slump, investors who hold allowances cut risk as well. One study finds that in Phase 4, since 2021, financial fluctuations explain allowance prices better than commodities do."
    },
    history: {
      ko: "경매가격은 2020년 2월 20일 25.50유로에서 3월 23일 14.60유로로 떨어졌다가 7월 말 26.30유로로 회복했습니다. 2022년에도 8월 22일 97.50유로에서 10월 3일 64.45유로로 내렸지만 12월 13일에는 89.01유로였습니다.",
      en: "Auction prices fell from EUR 25.50 on 20 February 2020 to EUR 14.60 on 23 March and were back at EUR 26.30 by the end of July. In 2022 they fell from EUR 97.50 on 22 August to EUR 64.45 on 3 October, but stood at EUR 89.01 on 13 December."
    },
    references: [
      source("Koch et al. 2014 - Energy Policy", "https://doi.org/10.1016/j.enpol.2014.06.024"),
      source(
        "Conrad et al. 2012 - Energy Economics",
        "https://doi.org/10.1016/j.eneco.2011.02.011"
      ),
      source(
        "Salvagnin et al. 2024 - Quantitative Finance",
        "https://doi.org/10.1080/14697688.2024.2407895"
      ),
      EEX_AUCTIONS
    ]
  },
  {
    id: "eu-compliance-auction-stack",
    marketId: "eu-ets",
    name: {
      ko: "제출 기한 임박 + 높은 경매 응찰비율",
      en: "Surrender deadline and strong auction demand"
    },
    window: { ko: "9월 30일 기한 전 6주", en: "Six weeks before 30 September" },
    expectedDirection: "higher",
    components: [
      {
        driverId: "eu_compliance",
        name: { ko: "배출권 제출 기한", en: "Surrender deadline" },
        condition: { ko: "기한까지 6주 이내", en: "Six weeks or less to the deadline" },
        direction: "higher",
        check: { kind: "surrender-window", weeks: 6 }
      },
      {
        driverId: "eu_auction_micro",
        name: { ko: "EEX 경매 응찰비율", en: "EEX auction cover ratio" },
        condition: {
          ko: "최근 5회 평균 1.9배 초과",
          en: "Average of the last five auctions above 1.9"
        },
        direction: "higher",
        check: { kind: "auction-cover", above: 1.9, auctions: 5 }
      }
    ],
    interactionEffect: "amplify",
    mechanism: {
      ko: "기한이 다가오면 배출권이 모자란 사업장은 사야 하고, 응찰비율이 높으면 그 수요가 경매에 드러난 것입니다. 필요한 배출권을 미리 사 둔 사업장이 많으면 기한 효과는 작을 수 있습니다. 1.9배는 앱이 정한 기준으로, 2024년 이후 5회 평균이 이 값을 넘은 때는 약 4%입니다.",
      en: "As the deadline approaches, operators that are short have to buy, and a high cover ratio shows that demand at the auctions. The effect can be small if many have bought in advance. The threshold of 1.9 is C-Quant's choice; since 2024 about 4% of all five-auction averages have been above it."
    },
    history: {
      ko: "기한은 2023년까지 4월 30일이었고 2024년부터 9월 30일입니다. 학술지 게재 전 연구에 따르면 2009~2022년에는 4월의 평균 수익률이 8.6%로 열두 달 가운데 가장 높았습니다. 2019년 이후의 기한을 하나도 빼지 않고 기록해 보통 달과 비교합니다.",
      en: "The deadline was 30 April until 2023 and has been 30 September since 2024. In a working paper on 2009-2022, April had the highest average return of all months, 8.6%. Every deadline since 2019 is in the event log and is compared with ordinary months."
    },
    references: [
      source(
        "European Commission - ETS changes from 1 January 2024",
        "https://climate.ec.europa.eu/news-other-reads/news/changes-existing-ets-and-mrv-applying-1-january-2024-2024-04-26_en"
      ),
      source(
        "Borri et al. 2026 - arXiv working paper",
        "https://doi.org/10.48550/arXiv.2606.03767"
      ),
      EEX_AUCTIONS
    ]
  },
  {
    id: "eu-hawkish-ecb-deleveraging",
    marketId: "eu-ets",
    name: { ko: "ECB 긴축 + 펀드 매도", en: "ECB tightening and fund selling" },
    window: { ko: "ECB 통화정책회의", en: "ECB monetary policy meetings" },
    expectedDirection: "lower",
    components: [
      {
        driverId: "eu_macro_shock",
        name: { ko: "ECB 결정", en: "ECB decision" },
        condition: {
          ko: "시장 예상보다 큰 인상, 또는 금리를 더 올리겠다는 예고",
          en: "A larger rise than the market expected, or a signal that rates will go higher"
        },
        direction: "lower"
      },
      {
        driverId: "eu_speculation",
        name: { ko: "투자펀드 포지션", en: "Investment fund positions" },
        condition: {
          ko: "거래소 주간 보유 현황에서 펀드 순매수가 한 달 새 뚜렷이 감소",
          en: "The exchanges' weekly reports show a clear fall in net long positions within a month"
        },
        direction: "lower"
      },
      {
        driverId: "eu_financial",
        name: { ko: "유럽 주가", en: "European share prices" },
        condition: {
          ko: "STOXX 600이 30일 안에 5% 이상 하락",
          en: "STOXX 600 down 5% or more within 30 days"
        },
        direction: "lower"
      }
    ],
    interactionEffect: "amplify",
    mechanism: {
      ko: "금리가 오르면 배출권을 들고 있는 비용이 커지고, 펀드가 위험을 줄이면 매도가 나옵니다. ESMA에 따르면 2025년 약 425개 펀드가 EUA 파생상품 포지션의 9%를 보유했습니다. 앱은 보유 현황과 주가를 가져오지 않으므로 세 조건 모두 직접 확인해야 합니다.",
      en: "Higher rates make it more expensive to hold allowances, and funds that cut risk become sellers. According to ESMA, about 425 funds held 9% of EUA derivative positions in 2025. C-Quant does not load position reports or share prices, so all three conditions need your own check."
    },
    history: {
      ko: "2022년 7월 21일 인상 뒤 경매가격은 오히려 올라 8월 22일 97.50유로가 됐습니다. 12월 15일 인상 뒤에는 2023년 1월 9일 75.27유로까지 내렸다가 2월 20일 93.73유로로 회복했습니다.",
      en: "After the rise of 21 July 2022 auction prices went up, to EUR 97.50 on 22 August. After the rise of 15 December they fell to EUR 75.27 on 9 January 2023 and recovered to EUR 93.73 by 20 February."
    },
    references: [
      source(
        "ESMA - EU carbon markets report 2026",
        "https://www.esma.europa.eu/sites/default/files/2026-07/ESMA50-481369926-34622_Carbon_markets_report_2026.pdf"
      ),
      source(
        "ECB - speculation and allowance prices, Economic Bulletin 3/2022",
        "https://www.ecb.europa.eu/press/economic-bulletin/focus/2022/html/ecb.ebbox202203_06~ca1e9ea13e.en.html"
      ),
      EEX_AUCTIONS
    ]
  },
  {
    id: "eu-cbam-free-allocation-stack",
    marketId: "eu-ets",
    name: { ko: "CBAM 확대 + 무상할당 축소", en: "CBAM expansion and less free allocation" },
    window: { ko: "2026~2034년 단계적 축소", en: "Phase-out in steps, 2026 to 2034" },
    expectedDirection: "ambiguous",
    components: [
      {
        driverId: "eu_cbam",
        name: { ko: "탄소국경조정(CBAM)", en: "Carbon border levy (CBAM)" },
        condition: {
          ko: "새 단계 시작, 또는 품목을 넓히는 제안이나 합의",
          en: "A new phase starts, or a proposal or agreement adds products"
        },
        direction: "context"
      },
      {
        driverId: "eu_supply_cap",
        name: { ko: "무상할당", en: "Free allocation" },
        condition: {
          ko: "CBAM 품목의 무상할당 축소 비율 상향 (2026년 2.5%, 2034년 100%)",
          en: "A larger share of free allocation is withdrawn from CBAM goods (2.5% in 2026, 100% by 2034)"
        },
        direction: "context"
      }
    ],
    interactionEffect: "regime-shift",
    mechanism: {
      ko: "CBAM 인증서는 배출권이 아니므로 수입업자가 EUA를 사는 것은 아닙니다. EUA와 이어지는 부분은 무상할당입니다. CBAM 품목을 만드는 업체는 무상으로 받던 배출권을 점점 잃어 더 사야 하지만, 그 물량은 혁신기금 재원으로 시장에 나오므로 전체 공급은 줄지 않습니다. 그래서 방향을 정하지 않았습니다.",
      en: "CBAM certificates are not allowances, so importers do not buy EUAs. The link is free allocation: producers of CBAM goods gradually lose it and have to buy more, but the same allowances reach the market through the Innovation Fund, so total supply does not shrink. That is why no direction is given."
    },
    history: {
      ko: "인증서 판매는 2027년 2월 1일에 시작되고, 2026년 수입분의 첫 제출 기한은 2027년 9월 30일입니다. 집행위는 2026년 7월 무상할당 축소를 2038년까지 늦추자고 제안했지만 아직 법이 아닙니다.",
      en: "Certificates go on sale on 1 February 2027, and those for 2026 imports are due by 30 September 2027. In July 2026 the Commission proposed to stretch the phase-out to 2038; this is not law."
    },
    references: [
      source(
        "European Commission - CBAM",
        "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en"
      ),
      source("Directive (EU) 2023/959", "https://eur-lex.europa.eu/eli/dir/2023/959/oj"),
      source("Regulation (EU) 2025/2083", "https://eur-lex.europa.eu/eli/reg/2025/2083/oj"),
      source(
        "European Commission - ETS and MSR review proposal (2026-07-17)",
        "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596"
      )
    ]
  },
  {
    id: "eu-ets2-launch-price-stability",
    marketId: "eu-ets",
    name: { ko: "ETS2 일정 변경 + 가격 안정 규칙", en: "ETS2 timetable and its price rule" },
    window: {
      ko: "2027년 1월 첫 경매, 2028년 시행",
      en: "First auctions in January 2027, start in 2028"
    },
    expectedDirection: "ambiguous",
    components: [
      {
        driverId: "eu_ets2",
        name: { ko: "ETS2 시작과 규칙", en: "Start and rules of ETS2" },
        condition: {
          ko: "시작 시기나 가격 규칙을 바꾸는 합의 또는 입법",
          en: "An agreement or law changes the start date or the price rule"
        },
        direction: "context"
      },
      {
        driverId: "eu_ets2",
        name: { ko: "ETS2 경매가격", en: "ETS2 auction price" },
        condition: {
          ko: "두 달 연속 평균 45유로(2020년 가격) 초과",
          en: "Average above EUR 45 (2020 prices) for two months in a row"
        },
        direction: "context"
      }
    ],
    interactionEffect: "regime-shift",
    mechanism: {
      ko: "건물과 도로 운송을 다루는 ETS2는 총량과 배출권이 기존 ETS와 분리돼 있습니다. 다만 시행이 1년 미뤄지면서 기존 ETS의 2026년 경매에 사회기후기금 몫으로 배출권 5,000만 톤이 나왔고, 이 가운데 1,000만 톤은 원래 회원국 몫이었습니다. 일정과 가격 규칙이 바뀌면 EU 탄소 정책 전반에 대한 기대도 달라질 수 있습니다. ETS2 가격이 기준을 넘으면 ETS2 배출권 4,000만 톤이 추가로 풀립니다.",
      en: "ETS2 covers buildings and road transport and has its own cap and allowances. When its start was put back by a year, however, the 2026 auctions of the existing ETS took in 50 million allowances for the Social Climate Fund, 10 million of them from the share of the Member States. Changes to its timetable or price rule can also shift expectations about EU carbon policy. When the ETS2 price passes the threshold, 40 million extra ETS2 allowances are released."
    },
    history: {
      ko: "시작이 2027년에서 2028년으로 미뤄졌고 첫 제출 기한은 2029년 5월 31일입니다. 2030년 ETS2 가격 전망은 연구에 따라 톤당 71~261유로로 차이가 큽니다.",
      en: "The start was moved from 2027 to 2028, and the first surrender is due by 31 May 2029. Projections of the ETS2 price in 2030 range widely, from EUR 71 to EUR 261 per tonne."
    },
    references: [
      source("Regulation (EU) 2026/667", "https://eur-lex.europa.eu/eli/reg/2026/667/oj"),
      source("Decision (EU) 2026/2402", "https://eur-lex.europa.eu/eli/dec/2026/2402/oj"),
      source(
        "Günther et al. 2025 - Climate Policy",
        "https://doi.org/10.1080/14693062.2025.2485196"
      ),
      source(
        "European Commission - ETS2",
        "https://climate.ec.europa.eu/areas-action/carbon-markets/ets2-buildings-road-transport-and-additional-sectors_en"
      ),
      source(
        "European Commission - revised auction calendar for 2026 (2026-05-12)",
        "https://climate.ec.europa.eu/news-other-reads/news/revised-2026-eu-ets-auction-calendars-published-2026-05-12_en"
      ),
      source(
        "European Commission - ETS2 auction calendars for 2027 (2026-12-16)",
        "https://climate.ec.europa.eu/news-other-reads/news/revised-2027-eu-ets2-auction-calendars-published-2026-12-16_en"
      )
    ]
  },

  // ------------------------------------------------------------------- K-ETS
  {
    id: "kr-compliance-thin-liquidity",
    marketId: "k-ets",
    name: {
      ko: "제출 기한 임박 + 얇은 거래 + 상쇄배출권",
      en: "Surrender deadline, thin trading and offsets"
    },
    window: { ko: "8월 31일 기한 전 8주", en: "Eight weeks before 31 August" },
    expectedDirection: "ambiguous",
    components: [
      {
        driverId: "kr_compliance_deadline",
        name: { ko: "배출권 제출 기한", en: "Surrender deadline" },
        condition: { ko: "기한까지 8주 이내", en: "Eight weeks or less to the deadline" },
        direction: "context",
        check: { kind: "surrender-window", weeks: 8 }
      },
      {
        driverId: "kr_liquidity",
        name: { ko: "거래량", en: "Trading volume" },
        condition: {
          ko: "하루 거래량이 최근 1년 중앙값의 절반 미만",
          en: "Daily volume below half of its one-year median"
        },
        direction: "context"
      },
      {
        driverId: "kr_offsets",
        name: { ko: "상쇄배출권(KCU)", en: "Offsets (KCU)" },
        condition: {
          ko: "KAU보다 싸고 거래가 늘어남 (제출 한도는 의무량의 5%)",
          en: "Cheaper than KAU and trading more (up to 5% of the obligation)"
        },
        direction: "lower"
      }
    ],
    interactionEffect: "offset",
    mechanism: {
      ko: "기한이 다가오면 모자란 업체는 사고 남는 업체는 팔기 때문에 방향이 정해져 있지 않습니다. 거래가 얇으면 작은 주문에도 가격이 크게 움직입니다. Son & Jeon(2018)은 배출량 명세서를 내는 2~3월의 영향이 KAU15에서는 양, KAU16에서는 음이었고, 기한 직전인 6월에는 유의한 영향이 없었다고 보고했습니다.",
      en: "Near the deadline companies that are short buy while those with a surplus sell, so the direction is open. In a thin market small orders move the price a lot. Son & Jeon (2018) report a positive effect of the emission-report season (February and March) for KAU15 and a negative one for KAU16, and no significant effect in June, just before the deadline."
    },
    history: {
      ko: "KAU25는 2026년 5월 21일 19,600원에서 기한일인 8월 31일 29,450원으로 올랐고, KAU21은 2022년 3월 31일 23,000원에서 6월 13일 13,350원으로 내렸습니다. 2026년 7월과 8월의 KCU·KOC 거래량은 배출권의 0.5%와 0.1%였습니다.",
      en: "KAU25 rose from KRW 19,600 on 21 May 2026 to KRW 29,450 on the deadline, 31 August; KAU21 fell from KRW 23,000 on 31 March 2022 to KRW 13,350 on 13 June. In July and August 2026 KCU and KOC trading came to 0.5% and 0.1% of allowance volume."
    },
    references: [
      SON_JEON_2018,
      KRX_PRICES,
      source(
        "배출권등록부 공지 - KAU25 제출·이월 안내",
        "https://ors.gir.go.kr/home/board/read.do?menuId=1&boardMasterId=1&boardId=806"
      )
    ]
  },
  {
    id: "kr-policy-rate-fx-stack",
    marketId: "k-ets",
    name: {
      ko: "원화 약세 + 유가 급등 + 할당 강화",
      en: "Weak won, rising oil and tighter allocation"
    },
    window: { ko: "연중", en: "Any time of year" },
    expectedDirection: "ambiguous",
    components: [
      {
        driverId: "kr_fx_rates",
        name: { ko: "원/달러 환율", en: "USD/KRW" },
        condition: {
          ko: "최근 250거래일의 상위 10%",
          en: "In the top tenth of the last 250 trading days"
        },
        direction: "context",
        check: { kind: "fx-percentile", pair: "usdKrw", percentile: 90, days: 250 }
      },
      {
        driverId: "kr_oil",
        name: { ko: "브렌트유", en: "Brent crude" },
        condition: { ko: "42일 동안 15% 이상 상승", en: "Up 15% or more over 42 days" },
        direction: "context",
        check: { kind: "quote-move", quoteId: "brent-future", risePct: 15, days: 42 }
      },
      {
        driverId: "kr_allowance_balance",
        name: { ko: "할당계획", en: "Allocation plan" },
        condition: {
          ko: "정부가 총량이나 무상할당을 줄이기로 결정",
          en: "The government decides to cut the cap or free allocation"
        },
        direction: "higher"
      }
    ],
    interactionEffect: "amplify",
    mechanism: {
      ko: "한국은 연료를 수입하므로 환율과 유가가 함께 오르면 발전 비용이 커집니다. 하지만 그 영향이 배출권 가격까지 전달된다는 증거는 약합니다. 2018~2023년을 본 장희선(2023)에서 두바이유 가격과 원/달러 환율은 유의하지 않았습니다. Son & Jeon(2018)에서도 유가는 유의하지 않았고, 환율은 KAU16 모형 다섯 개 중 하나에서만 이론과 반대 방향으로 유의했습니다.",
      en: "Korea imports its fuel, so a weak won and rising oil together raise the cost of power. Evidence that this reaches allowance prices is weak. A study of 2018 to 2023 found no significant effect of the Dubai crude price or the exchange rate. In Son & Jeon (2018) oil was not significant either, and the exchange rate was significant in only one of five KAU16 models, with the opposite sign to theory."
    },
    history: {
      ko: "두 시장 조건은 2022년 1월 11일부터 3월 31일 사이 47거래일 동안 함께 충족됐지만, KAU21은 그동안 35,000원 안팎에서 23,000원으로 떨어졌습니다.",
      en: "Both market conditions were met on 47 trading days between 11 January and 31 March 2022, yet KAU21 fell from around KRW 35,000 to KRW 23,000 over that time."
    },
    references: [
      source(
        "장희선 2023 - 한국경제의 분석 29(3)",
        "https://www.nanet.go.kr/detail/KINX2024012945"
      ),
      SON_JEON_2018,
      source(
        "ECB - euro reference exchange rates",
        "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html"
      ),
      BRENT_PRICES,
      KRX_PRICES
    ]
  },
  {
    id: "kr-banking-relaxation-stack",
    marketId: "k-ets",
    name: { ko: "이월 완화 + 예비분 공급", en: "Looser carry-over and reserve sales" },
    window: {
      ko: "할당계획 변경, K-MSR 시행",
      en: "Changes to the allocation plan; start of the K-MSR"
    },
    expectedDirection: "ambiguous",
    components: [
      {
        driverId: "kr_banking",
        name: { ko: "배출권 이월", en: "Carry-over" },
        condition: {
          ko: "잉여업체의 이월 한도(순매도량의 배수) 확대",
          en: "Higher carry-over limit for companies with a surplus"
        },
        direction: "higher"
      },
      {
        driverId: "kr_market_stabilization",
        name: { ko: "시장안정화예비분(K-MSR)", en: "Stabilisation reserve (K-MSR)" },
        condition: {
          ko: "경매가격이 공급 기준에 닿아 예비분을 판매",
          en: "The auction price reaches the supply level and reserve allowances are sold"
        },
        direction: "lower"
      }
    ],
    interactionEffect: "offset",
    mechanism: {
      ko: "이월 한도가 넓어지면 남는 배출권을 기한 전에 급히 팔 필요가 줄어 가격을 받쳐 줍니다. 반대로 예비분 판매는 공급을 늘려 가격을 누릅니다. 두 조치가 함께 나오면 방향을 미리 정할 수 없습니다.",
      en: "A higher carry-over limit means fewer forced sales before the deadline, which supports the price. Reserve sales add supply and press it down. When both come together, the direction cannot be fixed in advance."
    },
    history: {
      ko: "이월 한도는 순매도량의 1배에서 3배(KAU23), 5배(KAU24·25), 6배(KAU26)로 늘었고 2030년분은 10배입니다. K-MSR은 2027년 1월 경매부터 시행되며, KAU26의 1단계 공급 기준은 45,000원입니다.",
      en: "The limit went from one times net sales to three (KAU23), five (KAU24 and KAU25) and six (KAU26); it will be ten for 2030. The K-MSR starts with the January 2027 auction; its first supply level for KAU26 is KRW 45,000."
    },
    references: [
      source(
        "기후에너지환경부 공고 제2025-61호 - 제4차 할당계획",
        "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1819470"
      ),
      source(
        "기후에너지환경부 보도자료 - 제22차 배출권 할당위원회, K-MSR 운영방안 확정 (2026-12-28)",
        "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1918460",
        "2026-12-29"
      ),
      source(
        "환경부 보도자료 - 배출권 거래시장 활성화 방안 (2023-09-20)",
        "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1625160"
      ),
      source(
        "배출권등록부 공지 - KAU25 이월 기준",
        "https://ors.gir.go.kr/home/board/read.do?menuId=1&boardMasterId=1&boardId=734"
      )
    ]
  },
  {
    id: "kr-phase4-auction-cap-relax",
    marketId: "k-ets",
    name: { ko: "유상할당 확대 + 금융기관 참여", en: "More auctioning and financial participants" },
    window: { ko: "제4차 계획기간 (2026~2030)", en: "Phase 4 (2026 to 2030)" },
    expectedDirection: "ambiguous",
    components: [
      {
        driverId: "kr_auction_design",
        name: { ko: "발전 부문 유상할당", en: "Auctioned share for power" },
        condition: {
          ko: "15%(2026)에서 50%(2030)까지 단계적으로 상향",
          en: "Rises in steps from 15% (2026) to 50% (2030)"
        },
        direction: "context"
      },
      {
        driverId: "kr_financial_cap",
        name: { ko: "참여자와 보유한도", en: "Participants and holding limits" },
        condition: {
          ko: "새 참여자를 허용하거나 보유한도를 높임",
          en: "New participants are admitted or holding limits rise"
        },
        direction: "higher"
      }
    ],
    interactionEffect: "regime-shift",
    mechanism: {
      ko: "유상할당이 늘면 발전사는 더 사야 하지만 경매로 나오는 물량도 함께 늘어납니다. 금융기관은 할당받은 배출권이 없어 처음에는 사는 쪽이지만 나중에는 팔 수도 있습니다. 가격의 방향보다 거래량과 변동 폭이 달라질 수 있습니다.",
      en: "More auctioning means power companies have to buy more, but it also brings more allowances to the auctions. Financial firms receive no allocation, so they start as buyers and may sell later. The change may show in volume and volatility more than in the direction of the price."
    },
    history: {
      ko: "KAU25는 2025년 10월 27일 10,300원에서 2026년 8월 31일 29,450원으로 올랐습니다. 같은 기간에 제4차 할당계획, 위탁거래, K-MSR 법제화가 겹쳐 원인을 나눌 수 없습니다.",
      en: "KAU25 rose from KRW 10,300 on 27 October 2025 to KRW 29,450 on 31 August 2026. The Phase 4 plan, brokered trading and the legal basis for the K-MSR all fell into that period, so the causes cannot be separated."
    },
    references: [
      source(
        "기후에너지환경부 공고 제2025-61호 - 제4차 할당계획",
        "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1819470"
      ),
      source(
        "환경부 보도자료 - 배출권거래법 시행령 개정 (2025-01-31)",
        "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1722170"
      ),
      KRX_PRICES
    ]
  },
  {
    id: "kr-penalty-multiplier-reset",
    marketId: "k-ets",
    name: { ko: "과징금 수준에 근접한 가격", en: "Price close to the penalty level" },
    window: { ko: "8월 31일 기한 전 4주", en: "Four weeks before 31 August" },
    expectedDirection: "lower",
    components: [
      {
        driverId: "kr_penalty_multiplier",
        name: { ko: "60일 평균 대비 KAU 가격", en: "KAU price against its 60-day average" },
        condition: { ko: "2.5배 초과", en: "More than 2.5 times the average" },
        direction: "lower",
        check: { kind: "price-vs-average", multiple: 2.5, days: 60 }
      },
      {
        driverId: "kr_compliance_deadline",
        name: { ko: "배출권 제출 기한", en: "Surrender deadline" },
        condition: { ko: "기한까지 4주 이내", en: "Four weeks or less to the deadline" },
        direction: "context",
        check: { kind: "surrender-window", weeks: 4 }
      }
    ],
    interactionEffect: "offset",
    mechanism: {
      ko: "배출권을 제출하지 못한 업체의 과징금은 이행연도 평균 시장가격의 3배 이하입니다. 가격이 이 수준에 가까워지면 사는 대신 과징금을 내려는 업체가 생겨 상승이 막힐 수 있습니다. 가격에 연동된 과징금이 배출권 가격을 누른다는 이론 연구도 있습니다. 2.5배와 60일은 앱이 정한 기준입니다.",
      en: "Companies that fail to surrender pay up to three times the average market price of the compliance year. Close to that level some may prefer the penalty to buying, which can stop a rise. A theoretical study also finds that a price-linked penalty presses allowance prices down. The figures 2.5 and 60 days are C-Quant's choice."
    },
    history: {
      ko: "2018년 이후 주로 거래된 종목의 최고치는 60일 평균의 1.61배(KAU25, 2026년 6월 8일)여서 이 조건은 충족된 적이 없습니다. 톤당 10만 원이던 과징금 상한은 2026년 4월 29일 없어졌습니다.",
      en: "Since 2018 the most-traded vintage has never been above 1.61 times its 60-day average (KAU25, 8 June 2026), so this condition has not been met. The penalty ceiling of KRW 100,000 per tonne ended on 29 April 2026."
    },
    references: [
      source(
        "Kim & Yu 2018 - Carbon Management 9(2)",
        "https://doi.org/10.1080/17583004.2018.1440852"
      ),
      source(
        "국가법령정보센터 - 배출권거래법 개정 이유",
        "https://www.law.go.kr/LSW/lsRvsRsnListP.do?lsId=011612&chrClsCd=010102&lsRvsGubun=all"
      )
    ]
  },

  // ------------------------------------------------------------------- China
  {
    id: "cn-mee-sector-expansion",
    marketId: "cn-ets",
    name: {
      ko: "업종·할당 기준 발표 + 거래 증가",
      en: "Sector and allocation decisions with rising volume"
    },
    window: { ko: "생태환경부 발표", en: "Ministry announcements" },
    expectedDirection: "higher",
    components: [
      {
        driverId: "cn_sector_expansion",
        name: { ko: "업종과 할당 기준", en: "Sectors and allocation rules" },
        condition: {
          ko: "새 업종 편입이나 더 낮은 벤치마크를 공식 문서로 발표",
          en: "An official document adds sectors or lowers the benchmarks"
        },
        direction: "higher"
      },
      {
        driverId: "cn_volume",
        name: { ko: "일반 거래량", en: "Listed trading volume" },
        condition: {
          ko: "발표 뒤 하루 거래량이 최근 4주의 상위 25%",
          en: "Daily volume after the announcement in the top quarter of the last four weeks"
        },
        direction: "context"
      }
    ],
    interactionEffect: "regime-shift",
    mechanism: {
      ko: "업종이 늘면 의무 대상과 배출권이 함께 늘어나므로 처음에는 순수요가 거의 생기지 않습니다. 실제로 새로 들어온 업종의 2024년도 배출권은 검증된 배출량만큼 지급됐습니다. 벤치마크가 낮아져 모자란 업체가 생겨야 가격에 영향을 줍니다.",
      en: "New sectors bring obligations and allowances at the same time, so at first there is little net demand: the sectors that joined received 2024 allowances equal to their verified emissions. The price is affected once lower benchmarks leave some companies short."
    },
    history: {
      ko: "세 업종의 편입이 확정된 2025년에 가격은 오히려 97.49위안(2024년 말)에서 74.63위안(2025년 말)으로 내렸습니다. 발전 벤치마크를 낮춘 2025·2026년도 할당방안은 2026년 9월 3일 나왔습니다.",
      en: "In 2025, when the three sectors joined, the price fell from CNY 97.49 (end of 2024) to CNY 74.63 (end of 2025). The plan with lower power benchmarks for 2025 and 2026 came out on 3 September 2026."
    },
    references: [
      source(
        "MEE - work plan for steel, cement and aluminium (2025-03-26)",
        "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202503/t20250326_1104736.html"
      ),
      source(
        "MEE - allocation plan 2025-2026 (2026-09-03)",
        "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202609/t20260903_1165029.html"
      ),
      CHINA_PRICES
    ]
  },
  {
    id: "cn-quota-distribution-delay",
    marketId: "cn-ets",
    name: { ko: "할당 지연 + 제출 기한 임박", en: "Late allocation close to the deadline" },
    window: { ko: "12월 31일 기한 전 8주", en: "Eight weeks before 31 December" },
    expectedDirection: "ambiguous",
    components: [
      {
        driverId: "cn_allocation_design",
        name: { ko: "할당계획과 배출권 지급", en: "Allocation plan and issuance" },
        condition: {
          ko: "이행연도가 끝난 뒤 계획이 나오거나 지급이 예정보다 늦어짐",
          en: "The plan comes after the compliance year, or allowances are issued late"
        },
        direction: "context"
      },
      {
        driverId: "cn_q4_concentration",
        name: { ko: "배출권 제출 기한", en: "Surrender deadline" },
        condition: { ko: "기한까지 8주 이내", en: "Eight weeks or less to the deadline" },
        direction: "higher",
        check: { kind: "surrender-window", weeks: 8 }
      }
    ],
    interactionEffect: "regime-shift",
    mechanism: {
      ko: "업체는 할당량이 정해지기 전에는 남는지 모자란지 알 수 없어 거래를 미룰 수 있습니다. 그러면 거래가 기한 직전에 몰리고, 그 전의 적은 거래로 정해진 가격은 참고 가치가 낮습니다. 이 설명은 앱의 해석이며 따로 검증된 결과가 아닙니다.",
      en: "Before their allocation is fixed, companies cannot tell whether they are short or long and may put off trading. Trading then crowds in just before the deadline, and prices set by the few trades before say little. This is C-Quant's reading, not a tested result."
    },
    history: {
      ko: "2021·2022년도 할당계획은 2023년 3월에, 2023년도 계획은 2024년 10월에 나왔습니다. 일반 거래량은 2022년 9월 한 달에 10,810톤뿐이었지만 첫 제출 기한이 있던 2021년 12월에는 2,178만 톤이었습니다.",
      en: "The plan for 2021 and 2022 came out in March 2023, the one for 2023 in October 2024. Listed trading was only 10,810 tonnes in the whole of September 2022, against 21.78 million tonnes in December 2021, the month of the first deadline."
    },
    references: [
      source(
        "MEE - 2021-2022 allocation notice (2023-03-15)",
        "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202303/t20230315_1019707.html"
      ),
      source(
        "MEE - 2023-2024 allocation and surrender notice (2024-10-21)",
        "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202410/t20241021_1089750.html"
      ),
      CHINA_PRICES
    ]
  },
  {
    id: "cn-q4-ccer-substitution",
    marketId: "cn-ets",
    name: { ko: "4분기 제출 수요 + CCER 대체", en: "Fourth-quarter demand and CCER offsets" },
    window: { ko: "10월 1일~12월 31일", en: "1 October to 31 December" },
    expectedDirection: "ambiguous",
    components: [
      {
        driverId: "cn_q4_concentration",
        name: { ko: "4분기 거래 집중", en: "Fourth-quarter trading" },
        condition: { ko: "제출 기한까지 13주 이내", en: "13 weeks or less to the deadline" },
        direction: "higher",
        check: { kind: "surrender-window", weeks: 13 }
      },
      {
        driverId: "cn_ccer_utilization",
        name: { ko: "CCER 가격", en: "CCER price" },
        condition: { ko: "CEA보다 15% 이상 낮음", en: "At least 15% below the CEA price" },
        direction: "lower"
      }
    ],
    interactionEffect: "offset",
    mechanism: {
      ko: "기한을 앞둔 매수가 4분기에 몰려 가격을 받칩니다. CCER가 더 싸면 의무량의 5%까지 CCER로 대신할 수 있어 CEA 수요가 줄어듭니다. 2024년 1월 22일 이후 등록된 CCER만 쓸 수 있습니다.",
      en: "Buying before the deadline crowds into the fourth quarter and supports the price. If CCERs are cheaper, they can cover up to 5% of the obligation and take demand away from allowances. Only CCERs registered after 22 January 2024 qualify."
    },
    history: {
      ko: "일반 거래에서 4분기 비중은 2022~2024년 65~69%에서 2025년 58%로 낮아졌습니다. CCER는 2025년 평균 70.76위안으로 CEA의 62.36위안보다 비쌌고, 2026년 11월에는 CEA보다 약 2% 쌌습니다.",
      en: "The fourth quarter's share of listed trading fell from 65-69% in 2022-2024 to 58% in 2025. CCERs averaged CNY 70.76 in 2025, more than the CNY 62.36 for allowances; in November 2026 they were about 2% cheaper."
    },
    references: [
      source("Li et al. 2022 - Carbon Neutrality", "https://doi.org/10.1007/s43979-022-00035-3"),
      source(
        "MEE - 2023-2024 allocation and surrender notice (2024-10-21)",
        "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202410/t20241021_1089750.html"
      ),
      source(
        "MEE - trading results of 2025 (2026-01-01)",
        "https://www.mee.gov.cn/ywgz/ydqhbh/wsqtkz/202601/t20260101_1139528.shtml"
      ),
      source(
        "Yicai - carbon market prices in November 2026",
        "https://www.yicai.com/news/103500890.html"
      ),
      CHINA_PRICES
    ]
  },
  {
    id: "cn-coal-shock-emissions-release",
    marketId: "cn-ets",
    name: {
      ko: "석탄 가격 급등 + 발전 배출량 증가",
      en: "Coal price jump and higher power emissions"
    },
    window: { ko: "석탄 시장이 급변할 때", en: "Stress in the coal market" },
    expectedDirection: "lower",
    components: [
      {
        driverId: "cn_coal",
        name: { ko: "발전용 석탄 가격", en: "Thermal coal price" },
        condition: {
          ko: "60거래일 동안 20% 이상 상승",
          en: "Up 20% or more over 60 trading days"
        },
        direction: "lower"
      },
      {
        driverId: "cn_power_emissions",
        name: { ko: "발전 부문 배출량", en: "Power-sector emissions" },
        condition: {
          ko: "전년 같은 달보다 5% 넘게 증가",
          en: "More than 5% above the same month a year earlier"
        },
        direction: "lower"
      }
    ],
    interactionEffect: "amplify",
    mechanism: {
      ko: "Liao et al.(2025)의 장기 모형에서는 석탄 가격이 1% 오르면 배출권 가격이 1.448%, 발전 배출량이 1% 늘면 0.757% 내렸습니다. 두 값은 장기 관계일 뿐이며, 같은 연구에서 배출량의 단기 효과는 반대로 양이었습니다. 배출량 자료는 추정치입니다.",
      en: "In the long-run model of Liao et al. (2025) allowance prices fall by 1.448% when coal prices rise by 1%, and by 0.757% when power emissions rise by 1%. These are long-run relations; in the same study the short-run effect of emissions is positive. The emission data are estimates."
    },
    history: {
      ko: "조건에 맞는 2021년 10월과 2022년 10월은 거래가 매우 적던 때입니다. 한 달 일반 거래량이 각각 41만 톤과 31만 톤이어서 가격 반응을 읽기 어렵습니다.",
      en: "October 2021 and October 2022, the two months that fit, had very little trading: 0.41 and 0.31 million tonnes of listed volume. Price reactions are hard to read from that."
    },
    references: [
      source("Liao et al. 2025 - PLOS One", "https://doi.org/10.1371/journal.pone.0333788"),
      source("Carbon Monitor - China", "https://carbonmonitor.org.cn/"),
      CHINA_PRICES
    ]
  },

  // ------------------------------------------------------------ All markets
  {
    id: "shared-multi-commodity-stress",
    marketId: "shared",
    name: { ko: "가스·원유 동반 급등", en: "Gas and oil rising together" },
    window: { ko: "연중", en: "Any time of year" },
    expectedDirection: "ambiguous",
    components: [
      {
        driverId: "eu_gas",
        name: { ko: "TTF 가스", en: "TTF gas" },
        condition: { ko: "42일 동안 30% 이상 상승", en: "Up 30% or more over 42 days" },
        direction: "context",
        check: { kind: "quote-move", quoteId: "ttf-gas-future", risePct: 30, days: 42 }
      },
      {
        driverId: "eu_oil",
        name: { ko: "브렌트유", en: "Brent crude" },
        condition: { ko: "42일 동안 15% 이상 상승", en: "Up 15% or more over 42 days" },
        direction: "context",
        check: { kind: "quote-move", quoteId: "brent-future", risePct: 15, days: 42 }
      }
    ],
    interactionEffect: "regime-shift",
    mechanism: {
      ko: "가스와 원유가 함께 급등하면 석탄 발전 증가, 물가 상승, 경기 둔화, 투자자의 위험 회피가 한꺼번에 작용해 어느 쪽이 더 클지 알 수 없습니다. 이때는 요인 하나만 보고 방향을 판단하기 어렵습니다.",
      en: "When gas and oil surge together, more coal power, inflation, a weaker economy and risk aversion all act at once, and it is unclear which is stronger. A single driver then says little about the direction."
    },
    history: {
      ko: "2018년 이후 이 조건은 9번 시작됐습니다. 러시아가 우크라이나를 침공한 직후 EU 경매가격은 92.80유로(2022년 2월 23일)에서 57.91유로(3월 7일)로 떨어졌지만, 2021년 9월 말에 시작된 급등기에는 61.37유로(9월 30일)에서 74.57유로(12월 20일)로 올랐습니다.",
      en: "The condition has started nine times since 2018. After Russia invaded Ukraine, EU auction prices fell from EUR 92.80 (23 February 2022) to EUR 57.91 (7 March); in the surge that began in late September 2021 they rose from EUR 61.37 (30 September) to EUR 74.57 (20 December)."
    },
    references: [
      source("Yahoo Finance - TTF future (TTF=F)", "https://finance.yahoo.com/quote/TTF=F/"),
      BRENT_PRICES,
      EEX_AUCTIONS
    ]
  }
];

/**
 * Assumed size of the price move, as a multiple of an ordinary two-month move in the
 * same market. These are placeholders, not estimates; see catalystCalibration.ts for
 * the rule that lets a measured value replace them.
 */
export const HEURISTIC_INTERACTION_MULTIPLIERS: Record<CatalystInteractionEffect, number> = {
  amplify: 1.25,
  "regime-shift": 1.1,
  offset: 0.7
};

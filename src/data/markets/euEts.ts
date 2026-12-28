import type { MarketProfile, SourceLink } from "../../types";

const source = (label: string, url: string): SourceLink => ({
  label,
  url,
  accessed: "2026-12-25"
});

const REPORT_2026 = source(
  "European Commission - carbon market report, COM(2026) 596",
  "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=COM:2026:596:FIN"
);
const DIRECTIVE_2023 = source(
  "Directive (EU) 2023/959",
  "https://eur-lex.europa.eu/eli/dir/2023/959/oj"
);
const SURPLUS_NOTICE = source(
  "European Commission - notice on the 2025 surplus, C/2026/2957",
  "https://eur-lex.europa.eu/eli/C/2026/2957/oj"
);
const ESMA_2026 = source(
  "ESMA - EU carbon markets report 2026",
  "https://www.esma.europa.eu/sites/default/files/2026-07/ESMA50-481369926-34622_Carbon_markets_report_2026.pdf"
);
const ECB_2022 = source(
  "ECB - speculation and allowance prices, Economic Bulletin 3/2022",
  "https://www.ecb.europa.eu/press/economic-bulletin/focus/2022/html/ecb.ebbox202203_06~ca1e9ea13e.en.html"
);
const KOCH_2014 = source(
  "Koch et al. 2014 - Energy Policy",
  "https://doi.org/10.1016/j.enpol.2014.06.024"
);
const CRETI_2012 = source(
  "Creti et al. 2012 - Energy Economics",
  "https://doi.org/10.1016/j.eneco.2011.11.001"
);
const AATOLA_2013 = source(
  "Aatola et al. 2013 - Energy Economics",
  "https://doi.org/10.1016/j.eneco.2012.09.009"
);
const BAI_2023 = source(
  "Bai & Okullo 2023 - Energy Economics",
  "https://doi.org/10.1016/j.eneco.2023.106698"
);
const DITTMANN_2025 = source(
  "Dittmann et al. 2025 - Journal of Climate Finance",
  "https://doi.org/10.1016/j.jclimf.2025.100070"
);

export const euEts: MarketProfile = {
  facts: [
    {
      text: {
        ko: "발전·산업·항공·해운이 의무 대상입니다. 2025년에는 EU와 노르웨이·아이슬란드·리히텐슈타인의 사업자 1만 2,500여 곳이 11억 6,300만 톤을 배출했으며, 이는 EU 온실가스 배출량의 약 37%입니다.",
        en: "Power, industry, aviation and shipping are covered. In 2025 more than 12,500 operators in the EU, Norway, Iceland and Liechtenstein emitted 1,163 million tonnes, about 37% of the EU's greenhouse gas emissions."
      },
      source: REPORT_2026
    },
    {
      text: {
        ko: "법에 정해진 배출 총량은 항공을 빼고 2026년 11억 8,500만 톤, 2027년 10억 9,900만 톤입니다. 해마다 고정된 기준 배출량의 4.3%씩, 2028년부터는 4.4%씩 줄어듭니다. 2021~2030년 물량의 최대 57%는 경매로 팔고, 나머지는 주로 산업체에 무상으로 할당합니다.",
        en: "The cap set by law, without aviation, is 1,185 million allowances in 2026 and 1,099 million in 2027. It falls each year by 4.3% of a fixed reference amount, and by 4.4% from 2028. Up to 57% of the allowances for 2021-2030 are auctioned; the rest is allocated for free, mainly to industry."
      },
      source: REPORT_2026
    },
    {
      text: {
        ko: "2025년 말 시중에 남은 배출권은 10억 2,349만 톤이었습니다. 기준인 8억 3,300만 톤을 넘는 1억 9,049만 톤은 2026년 9월부터 2027년 8월까지 경매에서 빼 시장안정화예비분(MSR)에 넣습니다.",
        en: "At the end of 2025, 1,023 million unused allowances were in circulation. The 190 million above the threshold of 833 million are withheld from auctions between September 2026 and August 2027 and go into the Market Stability Reserve (MSR)."
      },
      source: SURPLUS_NOTICE
    },
    {
      text: {
        ko: "사업자는 해마다 9월 30일까지 전년도 검증 배출량만큼 배출권을 제출해야 합니다. 다음 기한은 2027년 9월 30일입니다. 해운사는 2025년 배출량의 70%만 대상이었지만 2026년 배출량부터는 전량이 대상입니다.",
        en: "By 30 September each year, operators must surrender allowances for their verified emissions of the year before; the next deadline is 30 September 2027. Shipping companies had to cover 70% of their 2025 emissions and must cover all of them from 2026 on."
      },
      source: DIRECTIVE_2023
    },
    {
      text: {
        ko: "EU 집행위원회는 2026년 7월 17일 배출권거래제 개정안을 내놓았습니다. 총량을 2031~2035년에는 해마다 3.7%, 2036~2040년에는 1.7%로 더 천천히 줄이고, 탄소국경조정제도(CBAM) 대상 품목의 무상할당이 끝나는 시점을 2034년에서 2038년으로 늦추는 내용입니다. 아직 법이 아닙니다.",
        en: "On 17 July 2026 the European Commission proposed a revision of the EU ETS. The cap would fall more slowly, by 3.7% a year in 2031-2035 and 1.7% in 2036-2040, and free allocation for goods under the carbon border levy (CBAM) would end in 2038 instead of 2034. This is not law yet."
      },
      source: source(
        "European Commission - questions and answers on the ETS review (2026-07-17)",
        "https://ec.europa.eu/commission/presscorner/detail/en/qanda_26_1598"
      )
    },
    {
      text: {
        ko: "이 개정안은 협상 중입니다. 유럽의회 환경위원회는 2026년 12월 7일 절충안을 통과시켰지만, 회원국들은 12월 11일 환경장관회의에서 공동 입장에 합의하지 못했습니다. 의회 본회의 표결은 일러야 2027년 초로 예상됩니다.",
        en: "The revision is still being negotiated. The European Parliament's environment committee backed a compromise on 7 December 2026, but the member states failed to agree on a joint position at the environment ministers' meeting on 11 December. A vote of the full Parliament is not expected before early 2027."
      },
      source: source(
        "Clean Energy Wire - EU dispatch (December 2026)",
        "https://www.cleanenergywire.org/news/dispatch-european-union-december-26"
      )
    },
    {
      text: {
        ko: "MSR에 쌓인 배출권은 7억 톤을 넘는 물량만 효력을 잃습니다. 이 기준은 2026년 12월 24일 4억 톤에서 7억 톤으로 올랐습니다.",
        en: "Of the allowances held in the MSR, only those above 700 million lose their validity. The limit was raised from 400 million on 24 December 2026."
      },
      source: source("Decision (EU) 2026/2645", "https://eur-lex.europa.eu/eli/dec/2026/2645/oj")
    },
    {
      text: {
        ko: "CBAM 대상 품목을 만드는 업체는 무상할당을 단계적으로 잃습니다. 줄어드는 비율은 2026년 2.5%, 2030년 48.5%이고 2034년부터는 전부입니다. 줄어든 물량은 EU 혁신기금에 들어갑니다.",
        en: "Producers of goods under the CBAM lose their free allowances step by step: 2.5% in 2026, 48.5% in 2030 and all of them from 2034. The allowances withdrawn go to the EU's Innovation Fund."
      },
      source: DIRECTIVE_2023
    },
    {
      text: {
        ko: "열이나 연료 사용량을 기준으로 무상할당을 받는 공장에 2026~2030년 최대 약 1억 2,100만 톤을 더 주는 개정안이 2026년 12월 15일 유럽의회를 통과했습니다. 이 가운데 약 8,800만 톤은 본래 EU 혁신기금과 현대화기금에 쓰일 물량이었고, 총량은 바뀌지 않습니다. 이사회의 승인이 남아 있어 아직 시행 전입니다.",
        en: "On 15 December 2026 the European Parliament adopted a change that gives factories whose free allocation is based on heat or fuel use up to about 121 million more allowances over 2026-2030. About 88 million of them would otherwise have gone to the EU's Innovation and Modernisation Funds; the cap does not change. The Council still has to approve it, so it is not in force."
      },
      source: source(
        "Council of the EU - Parliament's vote on extra free allocation, ST 17242/26 (2026-12-17)",
        "https://data.consilium.europa.eu/doc/document/ST-17242-2026-INIT/en/pdf"
      )
    },
    {
      text: {
        ko: "건물·도로 운송·소규모 산업에 연료를 공급하는 업체에는 별도 시장인 ETS2가 적용됩니다. 제출 의무는 2027년에서 2028년으로 미뤄졌고, 첫 제출 기한은 2029년 5월 31일입니다.",
        en: "Suppliers of fuel for buildings, road transport and small industry fall under a separate market, ETS2. Their obligation was postponed from 2027 to 2028, and the first surrender is due by 31 May 2029."
      },
      source: REPORT_2026
    },
    {
      text: {
        ko: "경매는 연말에 쉬고 2027년 1월 7일 다시 시작합니다. 그때까지는 새 경매가격이 나오지 않습니다. ETS2 경매는 1월 18일에 처음 열립니다.",
        en: "Auctions pause at the end of the year and start again on 7 January 2027; until then there is no new auction price. The first ETS2 auction is on 18 January."
      },
      source: source(
        "European Commission - auction calendars for 2027 (2026-10-01)",
        "https://climate.ec.europa.eu/news-other-reads/news/revised-2027-eu-ets1-and-initial-2027-eu-ets2-auction-calendars-published-2026-10-01_en"
      )
    },
    {
      text: {
        ko: "EU와 영국은 2026년 11월 20일 두 배출권거래제를 연결하는 협상을 마쳤습니다. 2028년 1월 1일부터 적용하는 것이 목표이며, 양측의 비준이 남아 있습니다.",
        en: "On 20 November 2026 the EU and the UK concluded negotiations on linking their emissions trading systems. The link is planned from 1 January 2028 and still has to be ratified by both sides."
      },
      source: source(
        "European Commission - EU-UK link negotiations finalised (2026-11-20)",
        "https://climate.ec.europa.eu/news-other-reads/news/negotiations-finalised-link-eu-and-uk-emissions-trading-systems-2026-11-20_en"
      )
    }
  ],
  drivers: [
    {
      id: "eu_supply_cap",
      family: "policy",
      name: { ko: "총량 감축률", en: "Yearly cut of the cap" },
      importance: "Core",
      direction: "higher",
      note: {
        ko: "총량을 빨리 줄일수록 새로 나오는 배출권이 적어집니다. 공급에 관한 발표 29건을 살핀 연구에서 가격은 이런 소식에 크게 반응했고, 유럽증권시장감독청(ESMA)도 2025년 가격 상승의 주된 이유로 공급이 줄 것이라는 예상을 꼽았습니다. 무상할당은 배출권을 누가 받는지를 정할 뿐 총량을 바꾸지 않습니다.",
        en: "The faster the cap falls, the fewer new allowances there are. A study of 29 announcements about supply found strong price reactions, and ESMA, the EU markets regulator, names expectations of lower supply as the main reason for the price rise of 2025. Free allocation decides who receives allowances, not how many there are."
      },
      sources: [
        REPORT_2026,
        source(
          "Koch et al. 2016 - Journal of Environmental Economics and Management",
          "https://doi.org/10.1016/j.jeem.2016.03.004"
        ),
        ESMA_2026
      ]
    },
    {
      id: "eu_tnac_msr",
      family: "policy",
      name: { ko: "배출권 잉여량", en: "Allowance surplus" },
      importance: "Core",
      direction: "lower",
      note: {
        ko: "쓰지 않은 배출권이 시중에 많을수록 새로 살 필요가 줄어 가격이 내려갑니다. 다만 잉여량이 8억 3,300만 톤을 넘으면 그 일부가 경매에서 빠져 시장안정화예비분(MSR)으로 들어가므로 이후 1년 동안 공급이 줄어듭니다. 2017~2021년의 가격 상승은 공급 감소만으로 설명되지 않으며, 정책에 대한 신뢰와 멀리 내다보는 매수자도 중요했다는 연구가 있습니다.",
        en: "The more unused allowances are in circulation, the less companies need to buy, and the price falls. Above 833 million, however, part of the surplus is withheld from auctions and moved into the Market Stability Reserve (MSR), which cuts supply over the following year. One study finds that lower supply alone does not explain the price rise of 2017-2021; credible policy and far-sighted buyers mattered as well."
      },
      sources: [
        SURPLUS_NOTICE,
        source(
          "European Commission - Market Stability Reserve",
          "https://climate.ec.europa.eu/areas-action/carbon-markets/eu-emissions-trading-system-eu-ets/market-stability-reserve_en"
        ),
        source("Sitarz et al. 2024 - Nature Energy", "https://doi.org/10.1038/s41560-024-01505-x")
      ]
    },
    {
      id: "eu_cbam",
      family: "policy",
      name: { ko: "탄소국경조정(CBAM) 확대", en: "Expansion of the carbon border levy (CBAM)" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "수입업자는 배출권이 아니라 2027년 2월 1일부터 판매되는 CBAM 인증서를 삽니다. 대상 품목을 만드는 EU 업체는 무상할당이 줄어 배출권을 더 사야 하지만, 2026~2030년에 줄어드는 2억 1,100만 톤은 혁신기금을 위해 경매되므로 전체 공급은 그대로입니다. 2028년부터 철강·알루미늄을 많이 쓰는 제품 417개를 추가하기로 합의했지만 아직 채택되지 않았습니다.",
        en: "Importers do not buy allowances but CBAM certificates, which go on sale on 1 February 2027. EU producers of the goods covered get fewer free allowances and have to buy more, but the 211 million withdrawn over 2026-2030 are auctioned for the Innovation Fund, so total supply stays the same. An agreement to add 417 steel- and aluminium-intensive products from 2028 is not yet adopted."
      },
      sources: [
        REPORT_2026,
        source("Regulation (EU) 2025/2083", "https://eur-lex.europa.eu/eli/reg/2025/2083/oj"),
        source(
          "European Commission - agreement on extending CBAM (2026-12-01)",
          "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_2634"
        )
      ]
    },
    {
      id: "eu_ets2",
      family: "policy",
      name: { ko: "ETS2(건물·도로 운송) 시행", en: "Start of ETS2 (buildings and road transport)" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "ETS2는 총량과 배출권이 따로 있어 기존 시장의 수요를 바꾸지 않습니다. 다만 시행이 1년 미뤄지면서, 기존 시장의 2026년 경매에 사회기후기금 몫으로 배출권 5,000만 톤이 나왔습니다. 이 가운데 1,000만 톤은 원래 회원국 몫이었습니다. 일정이나 가격 규칙이 바뀌면 EU 탄소 정책에 대한 기대도 달라질 수 있지만, 그 영향을 측정한 연구는 찾지 못했습니다. ETS2 가격이 두 달 연속 평균 45유로(2020년 가격)를 넘으면 ETS2 배출권 4,000만 톤이 추가로 풀립니다.",
        en: "ETS2 has its own cap and allowances and does not change demand in the existing market. When its start was put back by a year, however, the 2026 auctions of the existing market took in 50 million allowances for the Social Climate Fund, 10 million of them from the share of the Member States. Changes to the timetable or price rule can also shift expectations about EU carbon policy, but we found no study that measures this. If the ETS2 price averages more than EUR 45 (2020 prices) for two months in a row, 40 million extra ETS2 allowances are released."
      },
      sources: [
        source(
          "European Commission - ETS2",
          "https://climate.ec.europa.eu/areas-action/carbon-markets/ets2-buildings-road-transport-and-additional-sectors_en"
        ),
        source(
          "European Commission - revised auction calendar for 2026 (2026-05-12)",
          "https://climate.ec.europa.eu/news-other-reads/news/revised-2026-eu-ets-auction-calendars-published-2026-05-12_en"
        ),
        DIRECTIVE_2023,
        source("Decision (EU) 2026/2402", "https://eur-lex.europa.eu/eli/dec/2026/2402/oj")
      ]
    },
    {
      id: "eu_power",
      family: "power",
      name: { ko: "화력발전량", en: "Fossil power generation" },
      importance: "Core",
      direction: "higher",
      note: {
        ko: "석탄과 가스로 만드는 전기가 늘면 배출량과 배출권 수요가 함께 늘어납니다. 2025년에는 가스 발전이 9% 늘었지만 태양광이 늘고 석탄이 줄어 전력·열 부문 배출량은 1.7% 감소했습니다. 2005~2010년 자료에서 배출권 가격은 특히 독일 전력 가격과 함께 움직였지만, 전력 가격에는 배출권 비용이 들어 있어 원인과 결과를 나누기 어렵습니다.",
        en: "More power from coal and gas means more emissions and more demand for allowances. In 2025 gas-fired generation rose by 9%, but with more solar power and less coal, emissions from electricity and heat still fell by 1.7%. In data for 2005-2010 allowance prices moved especially with German power prices, but power prices include the cost of allowances, so cause and effect are hard to separate."
      },
      sources: [REPORT_2026, AATOLA_2013, BAI_2023]
    },
    {
      id: "eu_renewables_share",
      family: "power",
      name: { ko: "풍력·태양광 발전량", en: "Wind and solar generation" },
      importance: "High",
      direction: "lower",
      note: {
        ko: "바람과 햇빛으로 만드는 전기가 늘면 화력발전이 줄어 배출권 수요도 줄어듭니다. 2008년 1월~2013년 10월 월별 자료에서 풍력·태양광 발전량이 1% 늘면 배출권 가격은 0.11~0.14% 낮아졌는데, 모의실험 연구들이 예상한 것보다 훨씬 작은 효과입니다. 그 뒤 시기에 대한 믿을 만한 추정치는 찾지 못했습니다.",
        en: "More power from wind and sun replaces fossil plants and lowers demand for allowances. In monthly data from January 2008 to October 2013, 1% more wind and solar power went with an allowance price 0.11% to 0.14% lower, a much smaller effect than simulation studies had predicted. We found no reliable estimate for later years."
      },
      sources: [
        KOCH_2014,
        source(
          "Van den Bergh et al. 2013 - Energy Policy",
          "https://doi.org/10.1016/j.enpol.2013.09.003"
        )
      ]
    },
    {
      id: "eu_gas",
      family: "fuel",
      name: { ko: "가스 가격", en: "Gas price" },
      importance: "High",
      direction: "context",
      note: {
        ko: "가스가 비싸지면 발전회사가 배출이 더 많은 석탄을 쓰게 되어 배출권 수요가 늘어납니다. 2008~2013년과 2008~2018년 자료에서는 이 방향이 나타났습니다. 그러나 연료와 전력 가격이 배출권 가격 변동을 설명하는 비율이 2013~2020년 최대 12%에서 2021년 이후 1% 미만으로 떨어졌다는 연구가 있고, 2026년 1분기에는 에너지 가격이 오르는 동안 배출권 가격이 29% 내렸습니다.",
        en: "When gas gets dearer, power companies switch to coal, which emits more, so demand for allowances rises. Data for 2008-2013 and 2008-2018 show this direction. But one study finds that the share of allowance price changes explained by fuel and power prices fell from at most 12% in 2013-2020 to less than 1% since 2021, and in the first quarter of 2026 allowances fell by 29% while energy prices rose."
      },
      sources: [KOCH_2014, BAI_2023, DITTMANN_2025, ESMA_2026]
    },
    {
      id: "eu_coal",
      family: "fuel",
      name: { ko: "석탄 가격", en: "Coal price" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "이론상 석탄이 비싸지면 배출이 적은 가스 발전이 유리해져 배출권 수요가 줄어듭니다. 2005~2010년 자료에서는 가스와 석탄의 가격 차이가 유의했고 2008~2018년 자료도 이론과 맞았지만, 2008~2013년 월별 자료에서는 석탄 가격의 효과가 유의하지 않았습니다. 유럽중앙은행(ECB)도 2022년에 연구 결과가 엇갈린다고 정리했습니다.",
        en: "In theory, dearer coal favours gas-fired power, which emits less, and so lowers demand for allowances. The gap between gas and coal prices was significant in data for 2005-2010, and data for 2008-2018 fit the theory, but coal had no significant effect in monthly data for 2008-2013. In 2022 the European Central Bank (ECB) also called the evidence mixed."
      },
      sources: [AATOLA_2013, BAI_2023, KOCH_2014, ECB_2022]
    },
    {
      id: "eu_oil",
      family: "fuel",
      name: { ko: "유가", en: "Oil price" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "2005~2010년 일별 자료에서는 유가가 오를 때 배출권 가격도 장기적으로 올랐습니다. 석유를 다른 연료로 바꾸는 감축은 이 시장에서 드물어, 연구자들은 이를 두 가격이 함께 경기를 따른 결과로 봅니다. 2008~2013년 월별 자료에서는 유의한 효과가 없었고, 2021년 이후에는 유가를 포함한 연료와 전력 가격의 설명력이 1%도 안 된다는 연구가 있습니다.",
        en: "In daily data for 2005-2010 the allowance price rose with the oil price in the long run. In this market emissions are rarely cut by switching away from oil, so researchers read the link as both prices following the economy. Monthly data for 2008-2013 show no significant effect, and one study finds that fuel and power prices, oil included, explain less than 1% of allowance price changes since 2021."
      },
      sources: [CRETI_2012, KOCH_2014, DITTMANN_2025]
    },
    {
      id: "eu_industry",
      family: "macro",
      name: { ko: "산업생산과 경기", en: "Industrial output and the economy" },
      importance: "Core",
      direction: "higher",
      note: {
        ko: "생산이 늘면 배출량과 배출권 수요가 늘어납니다. 2008~2013년 월별 자료에서 경제심리지수(ESI)가 1% 내리면 배출권 가격은 약 1.2% 내렸지만, 산업생산지수 자체는 유의하지 않았습니다. 비슷한 시기를 본 다른 연구에서도 유럽 경기의 영향은 일관되게 나타났고, 2012년 연구에서는 독일과 미국의 경기 소식이 예상보다 좋을 때 배출권 가격이 올랐습니다.",
        en: "Higher output means more emissions and more demand for allowances. In monthly data for 2008-2013, a 1% fall in the Economic Sentiment Indicator (ESI) went with a drop of about 1.2% in the allowance price, but the industrial production index itself was not significant. Another study of much the same years also found a robust effect of the European economy, and in a 2012 study allowance prices rose when economic news from Germany and the US was better than expected."
      },
      sources: [
        KOCH_2014,
        source(
          "Rickels et al. 2015 - German Economic Review",
          "https://doi.org/10.1111/geer.12045"
        ),
        source(
          "Conrad et al. 2012 - Energy Economics",
          "https://doi.org/10.1016/j.eneco.2011.02.011"
        )
      ]
    },
    {
      id: "eu_financial",
      family: "macro",
      name: { ko: "유럽 주가", en: "European share prices" },
      importance: "High",
      direction: "higher",
      note: {
        ko: "주가는 경기 전망을 담고 있어 배출권 가격과 같은 방향으로 움직이는 때가 많습니다. 2008~2010년과 2008~2013년 자료에서는 주가가 오를 때 배출권 가격도 올랐지만, 2005~2007년에는 반대였습니다. 2014~2023년을 본 연구에서는 2021년 이후 원자재보다 금융 변수, 특히 유로/스위스프랑 환율의 불확실성이 배출권 가격을 더 잘 설명했습니다.",
        en: "Share prices reflect the economic outlook and often move in the same direction as allowance prices. That was so in data for 2008-2010 and 2008-2013, while in 2005-2007 the link was the opposite. A study of 2014-2023 finds that since 2021 financial variables, above all uncertainty about the exchange rate between the euro and the Swiss franc, have told more about the allowance price than commodities."
      },
      sources: [
        CRETI_2012,
        KOCH_2014,
        source(
          "Salvagnin et al. 2024 - Quantitative Finance",
          "https://doi.org/10.1080/14697688.2024.2407895"
        )
      ]
    },
    {
      id: "eu_macro_shock",
      family: "macro",
      name: { ko: "ECB 금리", en: "ECB interest rates" },
      importance: "Support",
      direction: "lower",
      note: {
        ko: "금리가 오르면 배출권을 사서 들고 있는 비용이 커지고 경기가 둔화될 수 있습니다. 방향은 이 논리에서 나온 것으로, 유럽중앙은행(ECB)의 결정이 배출권 가격에 준 영향을 측정한 연구는 찾지 못했습니다. 반대 방향의 영향은 확인됩니다. 규제 소식으로 배출권 공급이 빠듯해지면 에너지 가격이 오르고 경제활동이 위축됩니다.",
        en: "Higher rates make it more expensive to buy and hold allowances and can slow the economy. The direction follows from this reasoning; we found no study that measures how decisions of the European Central Bank (ECB) move allowance prices. The reverse effect is documented: when regulatory news makes allowances scarcer, energy prices rise and economic activity falls."
      },
      sources: [
        source("Känzig 2026 - American Economic Review", "https://doi.org/10.1257/aer.20230448")
      ]
    },
    {
      id: "eu_weather",
      family: "weather",
      name: { ko: "기온", en: "Temperature" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "겨울에 추우면 난방과 전력 수요가, 여름에 더우면 냉방 수요가 늘어 화력발전이 많아집니다. 2005년 자료에서는 기온이 극단적일 때만, 2005~2007년 자료에서는 기온이 예상을 벗어나 변했을 때 배출권 가격이 반응했습니다. 2013년 이후 시기를 포함한 2021년 연구에서도 영향을 준 것은 예상을 벗어난 기온 변화였고, 기온 수준 자체는 영향이 없었습니다.",
        en: "Cold winters raise demand for heating and power, hot summers for cooling, and both mean more fossil power. In data for 2005, temperature affected allowance prices only when it was extreme; in data for 2005-2007, when it changed unexpectedly. A 2021 study that includes the years after 2013 also finds an effect of unexpected changes, but none of the level of temperature itself."
      },
      sources: [
        source(
          "Mansanet-Bataller et al. 2007 - The Energy Journal",
          "https://doi.org/10.5547/ISSN0195-6574-EJ-Vol28-No3-5"
        ),
        source(
          "Alberola et al. 2008 - Energy Policy",
          "https://doi.org/10.1016/j.enpol.2007.10.029"
        ),
        source(
          "Batten et al. 2021 - Energy Economics",
          "https://doi.org/10.1016/j.eneco.2020.105016"
        )
      ]
    },
    {
      id: "eu_speculation",
      family: "execution",
      name: { ko: "투자펀드 포지션", en: "Investment fund positions" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "2025년에 투자펀드는 배출권 파생상품 포지션의 9%를 보유했고 순매수 포지션은 평균 4,800만 톤이었지만, 2026년 1분기에 크게 줄었습니다. 유럽증권시장감독청(ESMA)은 펀드가 대체로 가격 움직임을 따라간다고 설명하고, 유럽중앙은행(ECB)이 2022년에 검토한 몇 안 되는 연구도 투기의 영향이 제한적이라고 봤습니다. 2018~2023년 주간 자료를 쓴 학술지 게재 전 연구에서는 펀드 포지션이 단기 수익률에 뚜렷한 영향을 주지 않았지만, 여섯 해 가운데 네 해에는 펀드의 순매수가 가격 상승보다 먼저 나타났습니다.",
        en: "In 2025 investment funds held 9% of the positions in allowance derivatives and were net long by 48 million allowances on average, but this fell sharply in the first quarter of 2026. ESMA, the EU markets regulator, notes that funds tend to follow the price, and the few studies reviewed by the European Central Bank (ECB) in 2022 found a limited effect of speculation. In a working paper with weekly data for 2018-2023, fund positions had no measurable effect on short-run returns, but in four of the six years funds were net buyers before prices rose."
      },
      sources: [
        ESMA_2026,
        ECB_2022,
        source(
          "Mansanet-Bataller et al. 2025 - CRESE working paper 2025-02",
          "https://crese.univ-fcomte.fr/publication/the-role-of-trader-positions-in-carbon-market-forecasting/"
        )
      ]
    },
    {
      id: "eu_auction_micro",
      family: "execution",
      name: { ko: "경매 응찰비율", en: "Auction bid-to-cover ratio" },
      importance: "Support",
      direction: "higher",
      note: {
        ko: "경매 물량의 몇 배만큼 응찰했는지를 나타내며, 높으면 수요가 많다는 뜻입니다. 2025년에는 평균 1.68배였고, 한 해 물량의 거의 90%를 10곳이 샀습니다. 2022~2025년 5분 단위 자료를 쓴 학술대회 발표에서는 경매 결과가 나올 때 선물 가격이 유의하게 움직였지만, 공개된 초록에는 응찰비율의 효과가 나와 있지 않습니다.",
        en: "The ratio shows how many times over the bids covered the volume on offer; a high value means strong demand. In 2025 it averaged 1.68, and ten bidders bought almost 90% of the year's volume. In a conference paper using five-minute data for 2022-2025, futures prices moved significantly when auction results were published, but the public abstract does not give the effect of the ratio."
      },
      sources: [
        ESMA_2026,
        source(
          "Otsubo 2026 - conference abstract on auction results and carbon futures",
          "https://confit-sfs.atlas.jp/customer/jeaf2026/abstract/C000078.pdf"
        )
      ]
    },
    {
      id: "eu_compliance",
      family: "execution",
      name: { ko: "제출 기한 전 매수", en: "Buying before the deadline" },
      importance: "Support",
      direction: "higher",
      note: {
        ko: "배출권이 모자란 사업자는 9월 30일 제출 기한 전에 사야 합니다. 제출하지 못하면 1톤마다 100유로에 물가상승분을 더한 과징금을 냅니다. 기한이 4월 30일이던 시기를 본 학술지 게재 전 연구에서는 사업자의 순매수가 4월에 몰렸고, 2009~2022년 4월 수익률은 평균 8.6%로 열두 달 가운데 가장 높았습니다. 기한이 9월로 옮겨진 2024년 이후를 측정한 연구는 찾지 못했습니다.",
        en: "Operators that are short of allowances have to buy before the deadline of 30 September. For every tonne they miss they pay a penalty of EUR 100 plus inflation. A working paper on the years when the deadline was 30 April finds that operators' net purchases were concentrated in that month, and that over 2009-2022 April had the highest average return of all months, 8.6%. We found no study that measures the effect since 2024, when the deadline moved to September."
      },
      sources: [
        source(
          "European Commission - ETS changes from 1 January 2024",
          "https://climate.ec.europa.eu/news-other-reads/news/changes-existing-ets-and-mrv-applying-1-january-2024-2024-04-26_en"
        ),
        REPORT_2026,
        source(
          "Borri et al. 2026 - arXiv working paper",
          "https://doi.org/10.48550/arXiv.2606.03767"
        )
      ]
    }
  ]
};

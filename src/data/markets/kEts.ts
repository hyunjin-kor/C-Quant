import type { MarketProfile, SourceLink } from "../../types";

const source = (label: string, url: string, accessed = "2026-12-25"): SourceLink => ({
  label,
  url,
  accessed
});

const PHASE_4_PLAN = source(
  "기후에너지환경부 공고 제2025-61호 - 제4차 할당계획",
  "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1819470"
);
const MSR_DECISION = source(
  "기후에너지환경부 보도자료 - 제22차 배출권 할당위원회, K-MSR 운영방안 확정 (2026-12-28)",
  "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1918460",
  "2026-12-29"
);
const AUCTION_RULE_DRAFT = source(
  "기후에너지환경부 공고 제2026-966호 (행정예고)",
  "https://www.mcee.go.kr/home/web/board/read.do?menuId=10557&boardMasterId=827&boardId=1910990"
);
const HOLDING_LIMITS = source(
  "기후에너지환경부 공고 제2025-124호 - 보유한도",
  "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1823160"
);
const ACT_REASONS = source(
  "국가법령정보센터 - 배출권거래법 개정 이유",
  "https://www.law.go.kr/LSW/lsRvsRsnListP.do?lsId=011612&chrClsCd=010102&lsRvsGubun=all"
);
const ICAP = source(
  "ICAP - Korea Emissions Trading System",
  "https://icapcarbonaction.com/en/ets/korea-emissions-trading-system-k-ets"
);
const KCMI_2025 = source(
  "자본시장연구원 - 한국 배출권 거래시장 발전 방향 (2025-01)",
  "https://www.kcmi.re.kr/report/report_view?report_no=1819"
);
const PARK_2025 = source(
  "Park et al. 2025 - Energy and Climate Management",
  "https://doi.org/10.26599/ECM.2025.9400025"
);
const JANG_2023 = source(
  "장희선 2023 - 한국경제의 분석 29(3)",
  "https://www.nanet.go.kr/detail/KINX2024012945"
);
const SON_JEON_2018 = source(
  "Son & Jeon 2018 - Environmental and Resource Economics Review 27(4)",
  "https://doi.org/10.15266/KEREA.2018.27.4.667"
);
const YU_LEE_2020 = source(
  "Yu & Lee 2020 - Journal of Climate Change Research 11(3)",
  "https://doi.org/10.15531/KSCCR.2020.11.3.177"
);

export const kEts: MarketProfile = {
  facts: [
    {
      text: {
        ko: "발전·산업·건물·폐기물·수송 부문의 대형 배출업체가 의무 대상입니다. 이들은 2023년 국내 온실가스 배출량의 약 78%를 차지했습니다. 사서 쓰는 전기와 열에서 나오는 간접배출도 포함됩니다.",
        en: "Large emitters in power, industry, buildings, waste and transport are covered. In 2023 they accounted for about 78% of Korea's greenhouse gas emissions. Indirect emissions from purchased electricity and heat count as well."
      },
      source: ICAP
    },
    {
      text: {
        ko: "제4차 계획기간(2026~2030년)의 배출허용총량은 25억 3,730만 톤입니다. 연간 총량은 2026년 5억 5,848만 톤에서 2030년 4억 5,644만 톤으로 해마다 줄어듭니다. 국가 감축목표(NDC)의 2030년 목표배출량이 바뀌면 총량도 바뀔 수 있습니다.",
        en: "The cap for Phase 4 (2026 to 2030) is 2,537.3 million tonnes. Year by year it falls from 558.5 million tonnes in 2026 to 456.4 million in 2030. It can be changed if the national emission target for 2030 changes."
      },
      source: PHASE_4_PLAN
    },
    {
      text: {
        ko: "발전 부문의 유상할당 비율은 2026년 15%에서 시작해 20%, 30%, 40%를 거쳐 2030년 50%가 됩니다. 그 밖의 부문은 15%입니다. 철강·반도체·시멘트처럼 생산이 해외로 옮겨 갈 우려가 큰 업종(탄소누출 우려업종)은 전량을 무상으로 받습니다.",
        en: "The auction share for power generation starts at 15% in 2026 and rises to 20, 30, 40 and, in 2030, 50%. For other sectors it is 15%. Sectors at risk of losing production to other countries, such as steel, semiconductors and cement, get all their allowances for free."
      },
      source: PHASE_4_PLAN
    },
    {
      text: {
        ko: "경매가격에 따라 예비분을 팔거나 경매 물량을 줄이는 시장안정화예비분(K-MSR)은 2027년 1월 경매부터 시행됩니다. KAU26의 경매 낙찰가격이 45,000원에 이르면 그해 예비분의 40%(약 680만 톤), 60,000원에 이르면 60%(약 1,020만 톤)를 추가로 공급합니다. 20,000원 밑으로 내려가면 예정된 경매 물량을 줄이거나 미룹니다. 기준 가격은 해마다 5%에 최근 3년 평균 물가상승률을 더한 만큼 오릅니다. 할당위원회가 2026년 12월 28일 확정했습니다.",
        en: "From the January 2027 auction, the market stability reserve (K-MSR) sells extra allowances or cuts auction volume depending on the auction price. If KAU26 clears at KRW 45,000, 40% of the year's reserve (about 6.8 million tonnes) is offered in addition, and at KRW 60,000 the other 60% (about 10.2 million). Below KRW 20,000, planned volume is cut or postponed. The levels rise each year by 5% plus the average inflation of three years. The Allocation Committee decided this on 28 December 2026."
      },
      source: MSR_DECISION
    },
    {
      text: {
        ko: "경매 규정 개정안이 예고돼 있습니다. 월별 물량을 고르게 나누는 것을 원칙으로 하고, 응찰비율이 크게 낮거나 응찰가격이 지나치게 높거나 낮을 때 정부가 물량을 조정하거나 입찰을 취소할 수 있는 조항을 없애는 내용입니다. 의견수렴은 2026년 12월 16일 끝났고, 12월 29일까지 확정 고시는 찾지 못했습니다.",
        en: "A change to the auction rules has been proposed. As a rule, volumes would be spread evenly over the months, and the ministry could no longer adjust or cancel an auction because of very low demand or extreme bids. Comments closed on 16 December 2026; no final version was found by 29 December."
      },
      source: AUCTION_RULE_DRAFT
    },
    {
      text: {
        ko: "배출권이 남는 업체는 순매도량(판 양에서 산 양을 뺀 값)의 일정 배수까지만 다음 해로 이월할 수 있습니다. 2026년분은 6배이고 해마다 1배씩 늘어 2030년분은 10배입니다. 모자란 업체는 보유한 배출권을 모두 이월할 수 있습니다.",
        en: "Companies with a surplus can carry over only a multiple of their net sales (allowances sold minus allowances bought): six times for 2026, rising by one each year to ten times for 2030. Companies that are short can carry over all they hold."
      },
      source: PHASE_4_PLAN
    },
    {
      text: {
        ko: "할당대상업체는 이행연도가 끝난 뒤 8개월 안에 인증받은 배출량만큼 배출권을 제출해야 합니다. 2026년도 배출량의 제출 기한은 2027년 8월 31일입니다. 제출하지도 이월하지도 않은 배출권은 효력을 잃습니다.",
        en: "Companies must surrender allowances for their certified emissions within eight months after the end of the compliance year. The deadline for 2026 emissions is 31 August 2027. Allowances that are neither surrendered nor carried over expire."
      },
      source: source(
        "국가법령정보센터 - 배출권거래법",
        "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=279295"
      )
    },
    {
      text: {
        ko: "제출량이 모자라면 부족한 1톤마다 해당 이행연도 평균 시장가격의 3배 이하를 과징금으로 부과할 수 있습니다. 톤당 10만 원이던 상한은 2026년 4월 29일 없어졌습니다.",
        en: "For each missing tonne, the penalty can be up to three times the average market price of that compliance year. The former ceiling of KRW 100,000 per tonne ended on 29 April 2026."
      },
      source: ACT_REASONS
    },
    {
      text: {
        ko: "2026년 경매계획의 물량은 2,400만 톤이며 매월 한 번 경매합니다. 할당대상업체만 입찰할 수 있습니다. 2027년 경매계획은 12월 29일까지 찾지 못했습니다.",
        en: "The auction plan for 2026 offers 24 million tonnes in monthly auctions. Only covered companies can bid. No plan for 2027 was found by 29 December."
      },
      source: source(
        "기후에너지환경부 공고 제2025-229호 - 2026년 경매계획",
        "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1832000"
      )
    },
    {
      text: {
        ko: "외부 감축사업에서 나온 상쇄배출권(KCU)은 제출 의무량의 5%까지 쓸 수 있습니다.",
        en: "Offsets (KCU) from emission cuts outside the covered companies can make up at most 5% of the obligation."
      },
      source: PHASE_4_PLAN
    },
    {
      text: {
        ko: "할당대상업체 외에 금융기관도 거래할 수 있습니다. 보유한도는 시장조성자 600만 톤, 배출권거래중개회사(증권사)와 그 밖의 참여자가 각각 300만 톤입니다. 집합투자업자(자산운용사)의 한도는 아직 0입니다.",
        en: "Besides covered companies, financial firms can trade. They may hold up to 6 million tonnes (market makers) or 3 million tonnes each (brokers and other participants). The limit for fund managers is still zero."
      },
      source: HOLDING_LIMITS
    },
    {
      text: {
        ko: "배출권 선물은 아직 거래되지 않습니다. 정부는 2026년 11월 선물시장에 필요한 법령 연구용역(10개월)을 공고했으며, 입찰 문서에는 2027년 말 개설 일정이 적혀 있습니다.",
        en: "Allowance futures are not traded yet. In November 2026 the ministry put out a ten-month study on the legal changes a futures market needs; the tender document mentions an opening at the end of 2027."
      },
      source: source(
        "기후에너지환경부 공고 제2026-1016호 - 배출권선물 연구 입찰",
        "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1906260"
      )
    }
  ],
  drivers: [
    {
      id: "kr_allowance_balance",
      family: "policy",
      name: { ko: "배출권 공급량", en: "Allowance supply" },
      importance: "Core",
      direction: "lower",
      note: {
        ko: "할당계획이 정한 공급량이 많을수록 남는 배출권이 늘어 가격이 내려가기 쉽습니다. 자본시장연구원은 2025년 1월 보고서에서 2019년 하반기 이후의 가격 하락을 높은 무상할당 비중과 이월 제한에 따른 과잉 공급으로 설명했습니다. 업체에 할당하는 배출권(유상할당분 포함)은 2026년 5억 965만 톤에서 2030년 4억 3,554만 톤으로 줄어듭니다.",
        en: "The more allowances the allocation plan provides, the larger the surplus and the lower the price tends to be. In January 2025 the Korea Capital Market Institute explained the price fall since mid-2019 by oversupply from a high share of free allocation and limits on carry-over. The amount set aside for companies, free and auctioned, falls from 509.7 million tonnes in 2026 to 435.5 million in 2030."
      },
      sources: [PHASE_4_PLAN, KCMI_2025]
    },
    {
      id: "kr_market_stabilization",
      family: "policy",
      name: { ko: "시장안정화예비분(K-MSR)", en: "Market stability reserve (K-MSR)" },
      importance: "Core",
      direction: "context",
      note: {
        ko: "경매가격이 공급 기준 이상이면 예비분을 팔아 가격을 누르고, 하한 밑이면 경매 물량을 줄여 가격을 받치는 제도입니다. 예비분은 8,530만 톤이며 2027년 1월 경매부터 시행됩니다. 과거 조치를 보면, 제1차 계획기간(2015~2017년)에는 유의한 효과가 없었다는 연구와 가격 안정에 기여했다는 연구가 있고, 또 다른 연구에서는 2021년의 최저가격 설정이 가격에 유의한 영향을 줬습니다.",
        en: "At or above a supply level the reserve sells allowances, which presses the price down; below a lower level auction volume is cut, which supports it. It holds 85.3 million tonnes and starts with the January 2027 auction. On earlier measures, one study finds no significant effect in Phase 1 (2015 to 2017) while another says they helped to steady prices; a third finds a significant effect of the minimum prices set in 2021."
      },
      sources: [
        MSR_DECISION,
        YU_LEE_2020,
        source(
          "Kim 2020 - Journal of The Korean Data Analysis Society 22(2)",
          "https://doi.org/10.37727/jkdas.2020.22.2.609"
        ),
        JANG_2023
      ]
    },
    {
      id: "kr_banking",
      family: "policy",
      name: { ko: "배출권 이월 한도", en: "Carry-over limit" },
      importance: "Core",
      direction: "higher",
      note: {
        ko: "이월 한도가 넓어지면 남는 배출권을 기한 전에 팔 필요가 줄어 가격을 받쳐 줍니다. 한국개발연구원(KDI)은 2023년 이월 제한을 가격 하락의 주요 원인으로 꼽았고, 한 모의실험에서도 제한하는 동안 가격이 내렸습니다. 2019년의 제한 강화를 두고는 가격에 유의한 영향을 줬다는 연구와, 가격이 잠시 내렸다가 이전 흐름으로 돌아갔다는 연구가 있습니다.",
        en: "With a higher limit, companies with a surplus have less need to sell before the deadline, which supports the price. In 2023 the Korea Development Institute (KDI) named the limits as the main cause of the price fall, and a simulation also shows lower prices while they apply. On the tighter limit of 2019, one study finds a significant effect, another only a brief dip before the earlier trend resumed."
      },
      sources: [
        source(
          "KDI - 배출권거래제의 시장기능 개선 방안 (2023-07)",
          "https://www.kdi.re.kr/research/focusView?pub_no=18034"
        ),
        source(
          "Yu & Lee 2023 - Environmental and Resource Economics Review 32(3)",
          "https://doi.org/10.15266/KEREA.2023.32.3.149"
        ),
        JANG_2023,
        YU_LEE_2020
      ]
    },
    {
      id: "kr_offsets",
      family: "policy",
      name: { ko: "상쇄배출권 사용량", en: "Use of offsets" },
      importance: "Support",
      direction: "lower",
      note: {
        ko: "업체는 의무량의 5%까지 배출권 대신 상쇄배출권(KCU)을 낼 수 있어, KCU를 많이 쓸수록 배출권 수요가 줄어듭니다. 제출된 KCU는 2022년도 760만 톤에서 2024년도 약 7만 톤으로 줄었습니다. 2017년 6월까지를 본 연구에서는 상쇄배출권 거래가 늘 때 KAU16 가격이 내렸지만, KAU15에서는 유의한 관계가 없었습니다.",
        en: "Companies can use offsets (KCU) instead of allowances for up to 5% of their obligation, so more offsets mean less demand for allowances. The amount surrendered fell from 7.6 million tonnes for 2022 to about 0.07 million for 2024. In a study up to June 2017, KAU16 prices fell when more offsets were traded, while KAU15 showed no significant link."
      },
      sources: [PHASE_4_PLAN, ICAP, SON_JEON_2018]
    },
    {
      id: "kr_penalty_multiplier",
      family: "policy",
      name: { ko: "과징금 기준", en: "Penalty rule" },
      importance: "Core",
      direction: "context",
      note: {
        ko: "과징금은 이행연도 평균 시장가격의 3배 이하이므로, 가격이 그 수준에 가까워지면 배출권을 사기보다 과징금을 내려는 업체가 생길 수 있습니다. 한 이론 연구는 이렇게 가격에 연동된 과징금이 배출권 가격을 누르며, 상한액보다 배수가 중요하다고 봅니다. 톤당 10만 원 상한이 없어진 2026년 4월 이후를 다룬 연구는 찾지 못했습니다.",
        en: "The penalty is up to three times the average market price of the compliance year, so near that level some companies may prefer the penalty to buying. A theoretical study finds that such a price-linked penalty presses allowance prices down, and that the multiple matters while the ceiling hardly does. We found no study of the time since the ceiling of KRW 100,000 per tonne ended in April 2026."
      },
      sources: [
        ACT_REASONS,
        source(
          "Kim & Yu 2018 - Carbon Management 9(2)",
          "https://doi.org/10.1080/17583004.2018.1440852"
        )
      ]
    },
    {
      id: "kr_allocation_tightness",
      family: "power",
      name: { ko: "할당량 대비 배출량", en: "Emissions compared with allocation" },
      importance: "Core",
      direction: "higher",
      note: {
        ko: "배출량이 할당량에 비해 많을수록 사야 하는 업체가 늘어 가격이 오르기 쉽습니다. 2020년에는 코로나19로 배출량이 줄어 남는 배출권이 팔리면서 가격이 급락했습니다. 2023년도 인증 배출량은 5억 4,990만 톤으로 2021년도보다 7% 적었고, 남은 배출권 7,000만 톤이 2024년도로 이월됐습니다.",
        en: "The more companies emit compared with their allocation, the more of them have to buy, which tends to raise the price. In 2020 the pandemic cut emissions, surplus allowances were sold and the price fell sharply. Certified emissions for 2023 were 549.9 million tonnes, 7% less than for 2021, and 70 million surplus allowances were carried over to 2024."
      },
      sources: [KCMI_2025, PARK_2025]
    },
    {
      id: "kr_tariff_insulation",
      family: "power",
      name: { ko: "전력가격의 탄소비용 반영", en: "Carbon costs in power prices" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "한국에서는 전력가격이 규제를 받아 배출권 비용이 요금에 충분히 반영되기 어렵고, 그만큼 감축 신호가 약해집니다. 전문가 20명을 면담한 연구는 2015~2022년의 단계적 제도 변화가 이 신호를 가능하게 했지만 늦추기도 했다고 봅니다. 2015~2017년과 2018~2023년을 각각 본 두 연구에서 전력 도매가격은 배출권 가격에 유의한 영향을 주지 않았습니다.",
        en: "Power prices in Korea are regulated, so the cost of allowances is hard to pass on in full, which weakens the signal to cut emissions. A study based on 20 expert interviews finds that the step-by-step changes of 2015 to 2022 enabled this signal but also delayed it. The wholesale power price had no significant effect on allowance prices in two studies, one of 2015 to 2017 and one of 2018 to 2023."
      },
      sources: [
        source(
          "Barlaup & Biedenkopf 2024 - Climate Policy",
          "https://doi.org/10.1080/14693062.2024.2394508"
        ),
        SON_JEON_2018,
        JANG_2023
      ]
    },
    {
      id: "kr_oil",
      family: "fuel",
      name: { ko: "유가", en: "Oil price" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "유가가 오르면 발전소가 가스 대신 석탄을 더 써서 배출권 수요가 늘 수 있지만, 이를 뒷받침하는 근거는 약합니다. 2015년 1월~2017년 6월과 2018~2023년을 각각 본 두 연구에서 두바이유 가격은 유의한 영향을 주지 않았고, 뒤의 연구에서는 석탄과 가스의 가격 차이도 유의하지 않았습니다. KAU16 가격이 유가와 함께 오른다고 본 연구는 48주 자료만 썼습니다.",
        en: "Dearer oil could lead power plants to burn more coal instead of gas and so raise the demand for allowances, but the evidence is weak. In two studies, one of January 2015 to June 2017 and one of 2018 to 2023, the Dubai crude price had no significant effect; in the second, neither had the gap between coal and gas prices. A study that finds KAU16 prices rising with oil uses only 48 weeks of data."
      },
      sources: [
        SON_JEON_2018,
        JANG_2023,
        source("Park & Lee 2017 - Sustainability 9(10)", "https://doi.org/10.3390/su9101768")
      ]
    },
    {
      id: "kr_fx_rates",
      family: "macro",
      name: { ko: "원/달러 환율", en: "USD/KRW exchange rate" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "원화가 약해지면 연료 수입 비용이 오르고 수출 생산이 늘 수 있지만, 배출권 가격까지 이어진다는 근거는 약합니다. 환율은 2018~2023년을 본 연구에서 유의하지 않았고, 2015~2017년을 본 연구에서는 KAU16 모형 다섯 개 중 하나에서만 이론과 반대 방향으로 유의했습니다. 코스피지수도 두 연구에서 같은 결과였습니다.",
        en: "A weaker won raises the cost of imported fuel and can lift export output, but there is little evidence that this reaches allowance prices. The exchange rate was not significant in a study of 2018 to 2023, and in one of 2015 to 2017 only in one of five KAU16 models, with the opposite sign to theory. Both studies found the same for the KOSPI share index."
      },
      sources: [JANG_2023, SON_JEON_2018]
    },
    {
      id: "kr_compliance_deadline",
      family: "execution",
      name: { ko: "배출권 제출 기한", en: "Surrender deadline" },
      importance: "Core",
      direction: "context",
      note: {
        ko: "8월 31일 기한이 가까워지면 거래가 몰리고 가격 변동이 커집니다. 모자란 업체는 사고 남는 업체는 팔기 때문에 방향은 정해져 있지 않으며, 2015~2017년을 본 연구에서도 기한 직전 한 달의 영향은 유의하지 않았습니다. 자본시장연구원은 2025년 1월 보고서에서 2019년 이월 제한이 강화된 뒤 제출 시기에 가격이 내릴 위험이 커졌다고 분석했습니다.",
        en: "As the deadline of 31 August comes closer, trading crowds in and prices swing more. Companies that are short buy while those with a surplus sell, so the direction is open; a study of 2015 to 2017 also finds no significant effect in the last month before the deadline. In January 2025 the Korea Capital Market Institute found that the risk of price falls around the deadline had grown after carry-over was restricted further in 2019."
      },
      sources: [KCMI_2025, PARK_2025, SON_JEON_2018]
    },
    {
      id: "kr_liquidity",
      family: "execution",
      name: { ko: "거래량", en: "Trading volume" },
      importance: "High",
      direction: "context",
      note: {
        ko: "거래가 적으면 작은 주문에도 가격이 크게 움직입니다. 2020~2023년 KAU 가격의 연평균 변동성은 55%로 EU 배출권 선물의 44%보다 높았습니다. 방향에 대한 근거는 적으며, 2015년 1월~2016년 6월을 본 연구에서는 거래가 늘 때 KAU15 가격이 내렸습니다.",
        en: "When little is traded, small orders move the price a lot. From 2020 to 2023 the yearly volatility of KAU prices averaged 55%, against 44% for EU allowance futures. There is little evidence on the direction; in a study of January 2015 to June 2016, KAU15 prices fell when more was traded."
      },
      sources: [KCMI_2025, SON_JEON_2018]
    },
    {
      id: "kr_auction_design",
      family: "execution",
      name: { ko: "유상할당 비율과 경매 물량", en: "Auction share and volume" },
      importance: "High",
      direction: "context",
      note: {
        ko: "유상할당 비율이 오르면 발전사는 배출권을 더 사야 하지만, 그만큼 경매로 나오는 물량도 늘어 방향이 정해져 있지 않습니다. 지금 규정으로는 응찰비율이 크게 낮거나 응찰가격이 지나치게 높거나 낮으면 정부가 경매 물량을 조정하거나 입찰을 취소할 수 있습니다. 예고된 개정안은 이 조항을 없앱니다.",
        en: "A higher auction share means power companies have to buy more, but it also brings more allowances to the auctions, so the direction is open. Under the current rule the ministry can adjust the volume or cancel an auction when the bid-to-cover ratio is very low or bids are far too high or too low. The proposed change would remove this power."
      },
      sources: [
        PHASE_4_PLAN,
        source(
          "국가법령정보센터 - 배출권 유상할당 규정 (고시 제2025-37호)",
          "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000268682"
        ),
        AUCTION_RULE_DRAFT
      ]
    },
    {
      id: "kr_financial_cap",
      family: "execution",
      name: { ko: "참여자와 보유한도", en: "Participants and holding limits" },
      importance: "High",
      direction: "higher",
      note: {
        ko: "금융기관은 할당받은 배출권이 없어 처음에는 사는 쪽이지만 나중에는 팔 수도 있습니다. 증권사 보유한도는 2021년 20만 톤에서 2025년 11월 300만 톤으로 올랐습니다. 증권사 비중은 KAU22에서 장내 매수의 11.5%, 매도의 2.1%였다가 KAU23에서 1.5%와 1.4%로 비슷해졌으며, 가격 효과를 측정한 연구는 찾지 못했습니다.",
        en: "Financial firms receive no allocation, so they start as buyers but may sell later. The holding limit for brokers rose from 200,000 tonnes in 2021 to 3 million in November 2025. Brokers made 11.5% of KAU22 purchases on the exchange and 2.1% of sales, but 1.5% and 1.4% for KAU23; we found no study that measures a price effect."
      },
      sources: [HOLDING_LIMITS, ICAP, KCMI_2025, PARK_2025]
    },
    {
      id: "kr_otc_spread",
      family: "execution",
      name: { ko: "장내·장외 가격 차이", en: "Gap between exchange and off-exchange prices" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "KAU18~KAU21은 절반 넘게 장외에서 거래됐고, 장내와 장외 가격의 차이는 월평균 10%였습니다. 차이가 크면 장내 가격만으로 시장 전체를 보기 어렵습니다. 거래가 장내로 몰리는 제출 시기에는 차이가 줄었습니다.",
        en: "More than half of KAU18 to KAU21 trading took place off the exchange, and prices on and off the exchange differed by 10% on a monthly average. When the gap is wide, the exchange price alone does not show the whole market. The gap narrowed around the surrender deadline, when trading moved to the exchange."
      },
      sources: [KCMI_2025]
    }
  ]
};

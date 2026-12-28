import type { MarketProfile, SourceLink } from "../../types";

const source = (label: string, url: string): SourceLink => ({
  label,
  url,
  accessed: "2026-12-25"
});

const REPORT_2026 = source(
  "MEE - Progress Report of China's National Carbon Market 2026",
  "https://www.mee.gov.cn/ywgz/ydqhbh/wsqtkz/202609/W020260920730897335618.pdf"
);
const PLAN_2025_2026 = source(
  "MEE - allocation plan 2025-2026 (2026-09-03)",
  "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202609/t20260903_1165029.html"
);
const PLAN_DRAFT_NOTE = source(
  "MEE - explanatory note to the draft allocation plan 2025-2026 (2026-07-27)",
  "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202607/W020260727570785615470.pdf"
);
const TRADING_2025 = source(
  "Shanghai Environment and Energy Exchange - trading in 2025",
  "https://overview.cneeex.com/c/2026-01-02/497020.shtml"
);
const FIVE_YEARS = source(
  "Shanghai Municipal Bureau of Ecology and Environment - five years of the national market (2026-07-21)",
  "https://sthj.sh.gov.cn/hbzhywpt1272/hbzhywpt1158/20260721/d9ed7d6cd8ce4544b6c915a90287e42e.html"
);
const LIAO_2025 = source(
  "Liao et al. 2025 - PLOS One",
  "https://doi.org/10.1371/journal.pone.0333788"
);
const LIU_2026 = source(
  "Liu 2026 - Energy and Climate Management",
  "https://doi.org/10.26599/ECM.2026.9400042"
);
const ZENG_2023 = source("Zeng et al. 2023 - Sustainability", "https://doi.org/10.3390/su15032203");

export const chinaEts: MarketProfile = {
  facts: [
    {
      text: {
        ko: "발전·철강·시멘트·알루미늄 제련 업체가 의무 대상입니다. 2026년도 명단에는 3,680개 업체가 있으며, 이들의 배출량은 83억 톤이 넘어 중국 전체 배출량의 65% 이상을 차지합니다.",
        en: "Power, steel, cement and aluminium smelting companies are covered. The 2026 list names 3,680 companies that emit more than 8.3 billion tonnes of CO2, over 65% of China's total."
      },
      source: REPORT_2026
    },
    {
      text: {
        ko: "배출권은 모두 무상으로 할당합니다. 할당량은 업체의 생산량과 배출 원단위(제품 단위당 배출량)로 정하며, 시장 전체의 총량 한도는 없습니다.",
        en: "All allowances are allocated for free. The amount depends on a company's output and its emissions per unit of product; there is no cap on the total."
      },
      source: REPORT_2026
    },
    {
      text: {
        ko: "업체는 해마다 12월 31일까지 전년도 검증 배출량만큼 배출권을 제출해야 합니다. 2025년도 배출량의 제출 기한은 2026년 12월 31일입니다.",
        en: "By 31 December each year, companies must surrender allowances for their verified emissions of the year before. The deadline for 2025 emissions is 31 December 2026."
      },
      source: PLAN_2025_2026
    },
    {
      text: {
        ko: "중국 당 중앙과 국무원은 2025년 8월 공개한 정책 문서에서 2027년까지 배출량이 비교적 안정된 업종부터 총량 한도를 두고, 2030년까지 무상할당과 유상할당을 함께 쓰는 총량제 시장을 갖추겠다는 목표를 제시했습니다. 아직 목표 단계이며, 유상할당 비율과 시작 날짜는 문서에 없습니다.",
        en: "In a policy document published in August 2025, China's party leadership and State Council set two goals: caps by 2027, starting with sectors whose emissions are fairly stable, and a capped market with both free and paid allocation by 2030. These are goals, not rules yet; the document gives no auction share or start date."
      },
      source: source(
        "State Council - opinions on strengthening the national carbon market (2025-08-25)",
        "https://www.gov.cn/zhengce/202508/content_7037717.htm"
      )
    },
    {
      text: {
        ko: "생태환경부는 2026년 10월 21일 기자회견에서 2027년까지 석유화학·화학 등 산업 업종으로 대상을 넓히겠다고 밝혔습니다. 업종별 시작 연도는 밝히지 않았습니다.",
        en: "At a press conference on 21 October 2026, the environment ministry said it will extend the market to petrochemicals, chemicals and other industrial sectors by 2027. It did not say in which year each sector starts."
      },
      source: source(
        "MEE - press conference transcript (2026-10-21)",
        "https://www.mee.gov.cn/ywdt/xwfb/202610/t20261021_1184298.shtml"
      )
    },
    {
      text: {
        ko: "2027년도 의무 업체 명단도 지금과 같은 네 업종만 대상입니다. 석유화학·화학·판유리·구리 제련·제지·항공 업체는 아직 배출량만 보고합니다.",
        en: "The list of covered companies for 2027 is still limited to the same four sectors. Petrochemical, chemical, flat glass, copper smelting, paper and aviation companies only report their emissions so far."
      },
      source: source(
        "MEE - work notice for 2026 (2026-02-09)",
        "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202602/t20260209_1143900.html"
      )
    },
    {
      text: {
        ko: "기한까지 배출권을 모두 제출하지 못하면 100만~500만 위안의 과태료를 냅니다. 추가로 주어진 기간에도 제출하지 못하면 모자란 배출권마다 기한 직전 한 달 평균 가격의 5~10배를 냅니다. 2026년 8월 15일부터 시행 중입니다.",
        en: "Companies that miss the deadline are fined CNY 1 to 5 million. For allowances still missing after an extra period, the fine is 5 to 10 times the average market price of the month before the deadline. In force since 15 August 2026."
      },
      source: source(
        "State Council - decision amending the carbon trading regulations, Order 843 (2026-08-14)",
        "https://www.mee.gov.cn/zcwj/gwywj/202608/t20260814_1164034.shtml"
      )
    },
    {
      text: {
        ko: "2026년 9월 발표된 할당방안에 따라 2019~2024년도 배출권은 2025년도 이후 배출량의 제출에 쓸 수 없습니다. 2025·2026년도 배출권은 2025년도와 그 이후 연도의 제출에 쓸 수 있습니다.",
        en: "Under the allocation plan of September 2026, allowances for 2019 to 2024 cannot be used for emissions of 2025 or later. Allowances for 2025 and 2026 can be used for 2025 and later years."
      },
      source: PLAN_2025_2026
    },
    {
      text: {
        ko: "철강·시멘트·알루미늄 제련 업체의 배출권 과부족은 2025년도부터 최대 3%로 제한됩니다. 2026년도까지는 도입 단계이며, 2027년부터 업종별 총량을 조금씩 줄이는 방안은 아직 검토 대상입니다.",
        en: "For steel, cement and aluminium companies, any surplus or shortfall is limited to 3% from the 2025 compliance year on. The years up to 2026 are a start phase; a gradual cut of these sectors' totals from 2027 is still to be studied."
      },
      source: REPORT_2026
    },
    {
      text: {
        ko: "업체는 의무량의 5%까지 CCER(중국 자발적 감축시장의 감축 실적)로 대신할 수 있습니다. 2026년 8월 말까지 등록된 CCER는 2,423만 톤입니다.",
        en: "Companies can cover up to 5% of their obligation with CCERs, the credits of China's voluntary market. By the end of August 2026, 24.23 million tonnes of CCERs had been registered."
      },
      source: REPORT_2026
    },
    {
      text: {
        ko: "2026년 7월 기준으로 제출 의무가 있는 업체만 거래할 수 있었습니다. 생태환경부는 4월에 첫 금융기관을 연내에 참여시키는 것이 목표라고 밝혔습니다. 12월 25일까지 이를 허용하는 공고는 찾지 못했습니다.",
        en: "As of July 2026, only companies with obligations could trade. In April the environment ministry said it aimed to admit the first financial institutions within the year. No notice admitting them was found by 25 December."
      },
      source: FIVE_YEARS
    },
    {
      text: {
        ko: "거래소의 종합 시세는 일반 거래 가격만 반영합니다. 2026년 1월 5일부터는 2025년도 배출권 가격만 쓰고, 그 이전 연도 배출권은 계산에서 빠집니다.",
        en: "The exchange's composite price reflects listed trades only. Since 5 January 2026 it uses only the price of 2025 allowances; older allowances no longer count."
      },
      source: source(
        "Shanghai Environment and Energy Exchange - composite price notice (2025-12-29)",
        "https://overview.cneeex.com/c/2025-12-29/496985.shtml"
      )
    }
  ],
  drivers: [
    {
      id: "cn_allocation_design",
      family: "policy",
      name: { ko: "할당 기준", en: "Allocation rules" },
      importance: "Core",
      direction: "context",
      note: {
        ko: "할당 기준은 업체가 무상으로 받는 양을 정하므로, 배출권이 남을지 모자랄지를 좌우합니다. 발전 벤치마크는 2025년도와 2026년도에 각각 평균 0.35%쯤 낮아지며, 생태환경부는 발전 부문이 대체로 균형을 이루되 조금 모자랄 것으로 봅니다. 한 연구에서는 2023~2025년 할당계획이 나온 세 번 모두 가격이 평소와 다르게 움직였지만 공통된 흐름은 없었습니다.",
        en: "These rules set how many allowances companies get for free, and so whether they end up short or with a surplus. The power benchmarks fall by about 0.35% on average in each of 2025 and 2026; the environment ministry expects the power sector to be roughly balanced, slightly short. One study found unusual price moves around all three allocation plans of 2023 to 2025, but no common pattern."
      },
      sources: [PLAN_2025_2026, PLAN_DRAFT_NOTE, LIU_2026]
    },
    {
      id: "cn_sector_expansion",
      family: "policy",
      name: { ko: "대상 업종 확대", en: "Sector expansion" },
      importance: "Core",
      direction: "higher",
      note: {
        ko: "새 업종이 들어오면 배출권을 살 업체가 늘지만, 배출권도 함께 늘어 효과가 크지 않을 수 있습니다. 철강·시멘트·알루미늄 제련은 업종별 배출권 총량을 그 업종의 배출량과 같게 맞추므로 업종 전체로는 부족하지 않습니다. 생태환경부는 2025년 4분기 가격 회복의 한 이유로 이 업종들의 할당계획 발표를 들지만, 2025년 한 해로 보면 가격은 23% 내렸습니다.",
        en: "New sectors bring more possible buyers but also more allowances, so the effect can be small. For steel, cement and aluminium, each sector's total is set equal to its emissions, so no sector is short as a whole. The environment ministry gives the release of their allocation plan as one reason for the price recovery in late 2025, yet over the whole year the price fell by 23%."
      },
      sources: [PLAN_2025_2026, REPORT_2026, TRADING_2025]
    },
    {
      id: "cn_ccer_utilization",
      family: "policy",
      name: { ko: "CCER 사용량", en: "Use of CCERs" },
      importance: "Support",
      direction: "lower",
      note: {
        ko: "업체는 의무량의 5%까지 배출권 대신 CCER(자발적 감축 실적)를 낼 수 있어, CCER를 많이 쓸수록 배출권 수요가 줄어듭니다. 다만 2026년 8월까지 등록된 2,423만 톤은 2024년도 의무량 81.94억 톤의 약 0.3%입니다. 규정에서 나온 방향이며 가격 효과를 측정한 결과는 아닙니다.",
        en: "Companies can use CCERs, the credits of China's voluntary market, instead of allowances for up to 5% of their obligation, so more CCERs mean less demand for allowances. The amount is still small: the 24.23 million tonnes registered by August 2026 equal about 0.3% of the 8.194 billion tonnes due for 2024. The direction follows from the rules; it is not a measured price effect."
      },
      sources: [REPORT_2026]
    },
    {
      id: "cn_data_quality",
      family: "policy",
      name: { ko: "배출량 산정 기준", en: "Emission accounting rules" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "산정 기준이 바뀌면 같은 연료를 써도 내야 할 배출권 수가 달라집니다. 생태환경부는 추운 고지대 발전기에 새 계수를 쓰면 2026년도 발전 부문 배출량이 약 0.5% 적게 계산될 것으로 내다봤으며, 이는 같은 해 벤치마크 인하 폭보다 큽니다. 배출량을 거짓으로 보고하고 바로잡지 않으면 다음 해 할당량이 50~100% 깎입니다.",
        en: "When the accounting rules change, the same fuel use can mean more or fewer allowances to surrender. The environment ministry expected new default values for plants in cold high-altitude regions to lower the power sector's counted 2026 emissions by about 0.5%, more than that year's benchmark cut. Companies that falsify data and do not correct it lose 50 to 100% of the next year's allocation."
      },
      sources: [
        PLAN_DRAFT_NOTE,
        source(
          "State Council - carbon trading regulations as amended in August 2026",
          "https://www.mee.gov.cn/zcwj/gwywj/202610/t20261010_1175967.shtml"
        )
      ]
    },
    {
      id: "cn_power_emissions",
      family: "power",
      name: { ko: "발전 부문 배출량", en: "Power-sector emissions" },
      importance: "High",
      direction: "lower",
      note: {
        ko: "2021년 7월~2024년 8월을 본 연구에서 발전 배출량이 1% 늘면 배출권 가격은 장기적으로 0.757% 낮아졌지만, 단기에는 오히려 올랐습니다. 배출권이 발전량에 따라 나오므로 배출량이 늘었다고 곧바로 모자라지는 않습니다. 연구에 쓰인 배출량은 추정치입니다.",
        en: "In a study of July 2021 to August 2024, 1% more power-sector emissions went with a 0.757% lower allowance price in the long run, but with a higher price in the short run. Allowances grow with power output, so higher emissions do not automatically mean a shortage. The emission figures in the study are estimates."
      },
      sources: [LIAO_2025, PLAN_2025_2026]
    },
    {
      id: "cn_power_market",
      family: "power",
      name: { ko: "전력 가격", en: "Power prices" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "전력 가격이 시장에서 정해지면 발전회사가 배출권 비용을 전력 가격에 반영할 수 있습니다. 그러나 2022년 8월~2025년 12월 산시성(山西省) 현물시장에서는 전력 가격과 일별 배출권 가격 변화 사이에 유의한 관계가 없었습니다. 저자는 전량 무상할당을 이유로 들며, 다른 성에는 그대로 적용하기 어렵다고 밝힙니다.",
        en: "When power prices are set by the market, generators can pass on the cost of allowances. In the Shanxi spot market, however, power prices showed no significant link with daily changes in the allowance price from August 2022 to December 2025. The author points to fully free allocation and notes that the result may not hold in other provinces."
      },
      sources: [LIU_2026]
    },
    {
      id: "cn_coal",
      family: "fuel",
      name: { ko: "발전용 석탄 가격", en: "Thermal coal price" },
      importance: "High",
      direction: "lower",
      note: {
        ko: "전국 시장을 본 두 연구에서 석탄 가격이 오르면 배출권 가격은 장기적으로 내렸습니다. 한 연구는 석탄이 1% 오를 때 1.448% 내리는 것으로 추정했습니다(2021년 7월~2024년 8월). 효율이 높은 발전기나 다른 에너지원을 더 써서 배출권이 덜 필요해진다는 설명이며, 2025년 말까지 본 연구에서 단기 효과는 나타나지 않았습니다.",
        en: "In two studies of the national market, the allowance price falls in the long run when coal gets dearer; one puts it at 1.448% for each 1% rise in coal (July 2021 to August 2024). The suggested reason is that efficient plants and other energy sources are used more, so fewer allowances are needed. The study that runs to the end of 2025 found no short-run effect."
      },
      sources: [LIAO_2025, LIU_2026]
    },
    {
      id: "cn_lng",
      family: "fuel",
      name: { ko: "가스 가격", en: "Gas price" },
      importance: "Support",
      direction: "higher",
      note: {
        ko: "가스가 비싸지면 배출량이 더 많은 연료를 쓰게 되어 배출권 수요가 늘 수 있습니다. 2021년 7월~2024년 8월을 본 연구에서 가스가 1% 오르면 배출권 가격은 장기적으로 0.336% 올랐지만, 예상 밖 가격 변동의 0.1%만 설명했습니다. 2017~2021년 지역 시범시장 다섯 곳을 함께 본 연구에서는 유의한 효과가 없었습니다.",
        en: "Dearer gas can lead to more use of fuels with higher emissions, and so to more demand for allowances. In a study of July 2021 to August 2024, a 1% rise in gas went with a 0.336% higher allowance price in the long run, but gas explained only 0.1% of the unexpected price changes. A study of five regional pilot markets together (2017 to 2021) found no significant effect."
      },
      sources: [LIAO_2025, ZENG_2023]
    },
    {
      id: "cn_power_equity_index",
      family: "macro",
      name: { ko: "전력 업종 주가지수", en: "Power-sector share index" },
      importance: "Support",
      direction: "higher",
      note: {
        ko: "한 연구에서 중국 증시의 전력 업종 지수(CSI 300 전력)가 1% 오르면 배출권 가격은 장기적으로 1.195% 높아졌습니다. 발전 부문만 대상이던 2021년 7월~2024년 8월의 결과입니다. 이 지수는 예상 밖 가격 변동의 약 1.3%만 설명하며, 통계적 관계일 뿐 원인을 밝힌 것은 아닙니다.",
        en: "In one study, the allowance price was 1.195% higher in the long run for each 1% rise in the CSI 300 power index of Chinese shares. The result covers July 2021 to August 2024, when only the power sector was included. The index explained only about 1.3% of the unexpected price changes, and the link is statistical, not a proven cause."
      },
      sources: [LIAO_2025]
    },
    {
      id: "cn_industry_index",
      family: "macro",
      name: { ko: "산업 경기", en: "Industrial activity" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "산업 생산이 늘면 배출량이 늘지만, 배출권도 생산량에 따라 늘어납니다. 2017~2021년 지역 시범시장 다섯 곳에서는 상하이 산업지수가 오를 때 배출권 가격이 조금 올랐습니다. 2021~2024년 전국 시장에서는 대형주 지수인 CSI 300의 효과가 유의하지 않았습니다.",
        en: "More industrial output means more emissions, but allowances also grow with output. In five regional pilot markets from 2017 to 2021, allowance prices rose slightly with the Shanghai industrial share index. In the national market from 2021 to 2024, the CSI 300 index of large companies had no significant effect."
      },
      sources: [REPORT_2026, ZENG_2023, LIAO_2025]
    },
    {
      id: "cn_eua_spillover",
      family: "macro",
      name: { ko: "EU 배출권 가격", en: "EU allowance price" },
      importance: "Support",
      direction: "context",
      note: {
        ko: "연구 결과가 엇갈립니다. 전국 시장에서는 EU 가격이 1% 오르면 중국 가격이 장기적으로 0.368% 낮아졌지만(2021년 7월~2024년 8월), 예상 밖 가격 변동의 0.7%만 설명했습니다. 지역 시범시장 다섯 곳에서는 2017년 12월~2021년 7월에 유의한 관계가 없었습니다.",
        en: "Findings differ. In the national market, the Chinese price was 0.368% lower in the long run for each 1% rise in the EU price (July 2021 to August 2024), but the EU price explained only 0.7% of the unexpected price changes. In five regional pilot markets there was no significant link from December 2017 to July 2021."
      },
      sources: [
        LIAO_2025,
        source("Zhang et al. 2022 - Axioms", "https://doi.org/10.3390/axioms11120695")
      ]
    },
    {
      id: "cn_q4_concentration",
      family: "execution",
      name: { ko: "제출 기한 전 매수", en: "Buying before the deadline" },
      importance: "Core",
      direction: "higher",
      note: {
        ko: "제출 기한이 12월 31일이어서 거래가 4분기에 몰립니다. 4분기 비중은 대량 협의매매를 포함해 2024년 79%, 2025년 58%였습니다. 2025년 가격은 10월 약 51위안까지 내렸다가 기한이 다가오면서 연말 74.63위안으로 올랐지만, 2024년 4분기에는 97~106위안 사이에 머물렀습니다.",
        en: "The deadline is 31 December, so trading crowds into the fourth quarter: 79% of the year's volume in 2024 and 58% in 2025, block deals included. In 2025 the price fell to about CNY 51 in October and rose to 74.63 by the end of the year as the deadline came closer; in the fourth quarter of 2024 it stayed between 97 and 106."
      },
      sources: [
        source(
          "Shanghai Environment and Energy Exchange - trading in 2024",
          "https://overview.cneeex.com/c/2024-12-31/495881.shtml"
        ),
        TRADING_2025,
        REPORT_2026,
        FIVE_YEARS
      ]
    },
    {
      id: "cn_volume",
      family: "execution",
      name: { ko: "거래량", en: "Trading volume" },
      importance: "High",
      direction: "context",
      note: {
        ko: "2021년 7월~2024년 8월을 본 연구에서 거래량은 예상 밖 가격 변동의 약 11%를 설명해 과거 가격 다음으로 비중이 컸고, 거래량이 늘면 가격도 조금 올랐습니다. 반면 2025년에는 거래량이 24% 늘었는데도 가격은 23% 내렸습니다.",
        en: "In a study of July 2021 to August 2024, trading volume explained about 11% of the unexpected price changes, second only to past prices, and more volume went with slightly higher prices. In 2025, however, volume rose by 24% while the price fell by 23%."
      },
      sources: [LIAO_2025, REPORT_2026, TRADING_2025]
    }
  ]
};

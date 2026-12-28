import type { MaterialResearchEntry, SourceLink } from "../types";

const source = (label: string, url: string): SourceLink => ({
  label,
  url,
  accessed: "2026-12-25"
});

const IEA_TECHNOLOGY = source(
  "IEA - Energy Technology Perspectives 2026",
  "https://www.iea.org/reports/energy-technology-perspectives-2026"
);
const IPCC_LAND = source(
  "IPCC AR6 WG3 (2022) - Chapter 7, land use",
  "https://doi.org/10.1017/9781009157926.009"
);
const IPCC_INDUSTRY = source(
  "IPCC AR6 WG3 (2022) - Chapter 11, industry",
  "https://doi.org/10.1017/9781009157926.013"
);
const IPCC_ALL_SECTORS = source(
  "IPCC AR6 WG3 (2022) - Chapter 12, all sectors",
  "https://doi.org/10.1017/9781009157926.014"
);
const STATE_OF_CDR = source(
  "State of Carbon Dioxide Removal - 3rd edition (2026)",
  "https://www.stateofcdr.org/report/3rd-edition"
);
const EU_DIRECTIVE = source(
  "Directive 2003/87/EC, version of 1 March 2024",
  "https://eur-lex.europa.eu/eli/dir/2003/87/2024-03-01"
);
const EU_BENCHMARKS = source(
  "Delegated Regulation (EU) 2024/873 - free allocation",
  "https://eur-lex.europa.eu/eli/reg_del/2024/873/oj"
);
const EU_PROPOSAL = source(
  "European Commission - ETS review proposal COM(2026) 616",
  "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:52026PC0616"
);
const KOREA_PLAN = source(
  "기후에너지환경부 공고 제2025-61호 - 제4차 할당계획",
  "https://www.mcee.go.kr/home/web/board/read.do?menuId=10524&boardMasterId=39&boardId=1819470"
);
const KOREA_OFFSETS = source(
  "기후에너지환경부 - CCUS·CDR 외부사업 방법론 등록 (2026-12-02)",
  "https://www.mcee.go.kr/home/web/board/read.do?menuId=10598&boardMasterId=939&boardId=1912670"
);
const CHINA_PLAN = source(
  "MEE - allocation plan 2025-2026 (2026-09-03)",
  "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202609/t20260903_1165029.html"
);

/**
 * Technologies that can lower emissions in the sectors of the three markets.
 * Background for long horizons: no price reading uses this list.
 *
 * The text names the source and edition of each figure and says when a value was
 * read from a chart. Potentials are world totals that overlap, so they cannot be summed.
 */
export const materialsResearch: MaterialResearchEntry[] = [
  {
    id: "solar-wind-batteries",
    name: { ko: "태양광·풍력 발전과 배터리", en: "Solar, wind and batteries" },
    readiness: "scale",
    markets: ["shared"],
    abatementPotential: {
      ko: "2030년 세계 잠재량은 태양광 연 20억~70억 톤(CO2e), 풍력 연 21억~56억 톤입니다(IPCC 2022). 대부분은 화석연료 발전보다 싸게 줄일 수 있는 양입니다.",
      en: "World potential in 2030: 2.0 to 7.0 billion tonnes of CO2e a year for solar and 2.1 to 5.6 billion for wind (IPCC 2022). Most of it costs less than the fossil power it replaces."
    },
    costPerTon: {
      ko: "2025년에 가동을 시작한 발전소의 세계 평균 발전비용은 MWh당 육상풍력 33달러, 태양광 44달러, 해상풍력 78달러입니다(IRENA 2026, 2025년 달러). 2010년보다 각각 71%, 89%, 63% 낮습니다. 4시간용 대형 배터리의 설치비는 kWh당 약 140달러로 약 95% 낮아졌습니다.",
      en: "World averages for plants that started in 2025, per MWh in 2025 dollars (IRENA 2026): onshore wind USD 33, solar 44, offshore wind 78. That is 71%, 89% and 63% less than in 2010. A four-hour utility battery costs about USD 140 per kWh, about 95% less."
    },
    marketRelevance: {
      ko: "석탄·가스 발전을 대신하는 만큼 배출권 수요가 줄어듭니다. EU의 발전용 무상할당은 일부 예외만 남았고, 한국 발전 부문의 유상할당 비율은 2026년 15%에서 2030년 50%로 오릅니다. 중국은 무상할당이 발전량에 비례하므로 석탄 발전이 줄면 할당량도 함께 줄어듭니다.",
      en: "Each MWh that replaces coal or gas power lowers the need for allowances. Power plants get no free allowances in the EU, with few exceptions, and in Korea their auction share rises from 15% in 2026 to 50% in 2030. In China free allocation follows output, so less coal power also means fewer free allowances."
    },
    scopeNote: {
      ko: "MWh당 비용은 CO2 1톤당 비용이 아니며, 감축량은 어떤 발전소가 덜 돌아가는지에 따라 달라집니다. IPCC 수치에는 출력이 변하는 전원을 전력망에 맞추는 비용이 빠져 있습니다.",
      en: "Cost per MWh is not cost per tonne of CO2: the saving depends on which plant runs less. The IPCC figures leave out the cost of fitting variable power into the grid."
    },
    references: [
      source(
        "IRENA - Renewable power generation costs in 2025 (July 2026, PNNL library copy)",
        "https://tethys-engineering.pnnl.gov/publications/renewable-power-generation-costs-2025"
      ),
      IPCC_ALL_SECTORS,
      EU_DIRECTIVE,
      KOREA_PLAN,
      CHINA_PLAN
    ]
  },
  {
    id: "scrap-steel",
    name: { ko: "고철 전기로 제강", en: "Steel from scrap" },
    readiness: "scale",
    markets: ["shared"],
    abatementPotential: {
      ko: "고철로 만들면 철광석으로 만들 때의 약 8분의 1만큼 에너지를 씁니다(IEA 2020). IEA의 발표 정책 시나리오에서는 중국의 전기로 생산이 2035년까지 거의 세 배로 늘고, 철강 생산 감소와 효율 개선을 합쳐 배출이 약 4억 톤 줄어듭니다(World Energy Outlook 2026).",
      en: "Steel from scrap needs about one-eighth of the energy of steel from iron ore (IEA 2020). In the IEA's Stated Policies Scenario China's electric furnace output nearly triples by 2035; together with lower steel output and better efficiency this cuts emissions by about 400 million tonnes (World Energy Outlook 2026)."
    },
    costPerTon: {
      ko: "투입 가격을 중간값으로 두면 2024년 생산비는 조강 1톤당 고철 전기로 약 570달러, 고로 약 430달러입니다(Energy Technology Perspectives 2026, 그림에서 읽은 값). 지난 10년의 고철 가격 변동만으로 전기로 생산비는 약 350~740달러 사이에서 움직입니다. CO2 가격이 톤당 150달러면 고로 생산비는 약 670달러가 됩니다.",
      en: "Production cost in 2024 at median input prices, read from a chart (Energy Technology Perspectives 2026): about USD 570 per tonne of steel from scrap and USD 430 from the blast furnace. The scrap prices of the past decade alone move the first figure between about USD 350 and 740. A CO2 price of USD 150 would lift the second to about USD 670."
    },
    marketRelevance: {
      ko: "2024년 제강용 금속 원료 중 고철 비중은 EU 51%, 한국 39%, 중국 24%입니다. 한국은 사서 쓴 전기의 간접배출도 세지만 EU와 중국은 공장의 직접배출만 셉니다. 중국의 무상할당은 검증된 배출량의 ±3% 안에서 정해지므로 배출이 줄면 할당량도 함께 줄어듭니다.",
      en: "In 2024 scrap made up 51% of the metal input in the EU, 39% in Korea and 24% in China. Korea also counts the emissions of purchased electricity; the EU and China count only direct emissions at the plant. China's free allocation stays within 3% of verified emissions, so lower emissions also mean fewer free allowances."
    },
    scopeNote: {
      ko: "고철은 물량이 모자라 철광석을 모두 대신할 수 없습니다. 전기로의 전체 배출은 전력 구성에 따라 달라집니다. 한국은 2031년 이후 간접배출을 제외할지를 제4차 계획기간(2026~2030) 안에 검토하기 시작합니다.",
      en: "There is too little scrap to replace iron ore completely. Total emissions of the electric route depend on the power mix. During 2026-2030 Korea will start to examine whether to drop indirect emissions from 2031."
    },
    references: [
      IEA_TECHNOLOGY,
      source(
        "IEA - World Energy Outlook 2026",
        "https://www.iea.org/reports/world-energy-outlook-2026"
      ),
      source(
        "IEA - Iron and Steel Technology Roadmap (2020)",
        "https://www.iea.org/reports/iron-and-steel-technology-roadmap"
      ),
      KOREA_PLAN,
      CHINA_PLAN
    ]
  },
  {
    id: "hydrogen-steel",
    name: { ko: "수소환원제철", en: "Steel made with hydrogen" },
    readiness: "pilot",
    markets: ["shared"],
    abatementPotential: {
      ko: "수소와 전기가 모두 청정하면 철강 1톤당 배출을 최대 99% 줄일 수 있습니다. 세계 평균은 1톤당 1.83톤(CO2e)입니다(IPCC 2022). 철강업의 직접배출은 연 26억 톤으로 에너지 시스템 CO2의 7%입니다(IEA 2020).",
      en: "Up to 99% less CO2e per tonne of steel if both hydrogen and electricity are clean; the world average is 1.83 tonnes (IPCC 2022). Steelmaking emits 2.6 billion tonnes of direct CO2 a year, 7% of the energy system (IEA 2020)."
    },
    costPerTon: {
      ko: "별도 지원이 없으면 배출이 거의 없는 철광석 기반 철강은 2035년에도 조강 1톤당 125~600달러(약 20~145%) 비쌉니다(Energy Technology Perspectives 2026, 발표 정책 시나리오, 2024년 달러). IPCC(2022)의 이전 추정치는 CO2e 1톤당 39~79달러였습니다(2019년 달러).",
      en: "Without targeted support, near-zero steel from iron ore still costs USD 125 to 600 more per tonne in 2035, or about 20 to 145% (Energy Technology Perspectives 2026, Stated Policies Scenario, 2024 dollars). An earlier IPCC estimate was USD 39 to 79 per tonne of CO2e (2022 report, 2019 dollars)."
    },
    marketRelevance: {
      ko: "공정을 바꿔도 EU의 쇳물 벤치마크(2026년 할당분부터 직접환원철 포함)와 한국의 선철 벤치마크(2026년 1톤당 1.70톤, 수소환원 포함)에 따라 무상할당을 받습니다. EU의 무상할당은 현행법에 따라 CBAM이 자리 잡는 2034년까지 단계적으로 없어지며, 2026년 7월 제안은 그 시점을 2037년 말로 늦춥니다. 중국은 할당량이 자기 배출량의 ±3% 안에서 정해져, 배출을 줄여도 남는 배출권이 적습니다.",
      en: "Plants that switch still get free allowances: from 2026 the EU benchmark for hot metal covers direct reduction, and Korea's benchmark for iron (1.70 tonnes of CO2e per tonne in 2026) includes hydrogen. Under current EU law this allocation is phased out by 2034 as CBAM takes over; a proposal of July 2026 would move that to the end of 2037. In China allocation stays within 3% of a plant's own emissions, so cutting them frees few allowances."
    },
    scopeNote: {
      ko: "2025년 말 계획된 설비는 연 1억 1,500만 톤으로 세계 철강 생산의 약 5%이지만, 최종 투자 결정이 난 것은 600만 톤입니다. 비용은 모형 계산이며 청정 전기의 가격에 크게 좌우됩니다.",
      en: "Plants planned at the end of 2025 add up to 115 million tonnes a year, about 5% of world steel output, but only 6 million have a final investment decision. The costs are model results and depend heavily on the price of clean electricity."
    },
    references: [
      IEA_TECHNOLOGY,
      IPCC_INDUSTRY,
      source(
        "IEA - Iron and Steel Technology Roadmap (2020)",
        "https://www.iea.org/reports/iron-and-steel-technology-roadmap"
      ),
      EU_BENCHMARKS,
      EU_DIRECTIVE,
      EU_PROPOSAL,
      KOREA_PLAN,
      CHINA_PLAN
    ]
  },
  {
    id: "low-clinker-cement",
    name: { ko: "클링커를 줄인 시멘트", en: "Cement with less clinker" },
    readiness: "scale",
    markets: ["shared"],
    abatementPotential: {
      ko: "클링커 일부를 석회석과 소성 점토로 바꾸면 시멘트 1톤당 배출이 40~50% 줄어듭니다. 대체 재료 전체의 2030년 세계 잠재량은 연 2억 8,000만 톤(CO2e, ±25%)입니다(IPCC 2022).",
      en: "Replacing part of the clinker with limestone and calcined clay cuts emissions per tonne of cement by 40 to 50%. For all substitutes together the world potential in 2030 is 0.28 billion tonnes of CO2e a year, give or take 25% (IPCC 2022)."
    },
    costPerTon: {
      ko: "석회석·소성 점토 혼합의 감축 비용은 0에 가깝고, 2030년 잠재량 전체로는 CO2e 1톤당 20~50달러입니다(IPCC 2022). IEA도 추가 비용이 거의 없는 제품이 나오고 있다고 봅니다(Energy Technology Perspectives 2026).",
      en: "Close to zero for blends with limestone and calcined clay, and USD 20 to 50 per tonne of CO2e for the 2030 potential (IPCC 2022). The IEA also sees products with little or no extra cost (Energy Technology Perspectives 2026)."
    },
    marketRelevance: {
      ko: "세 시장 모두 무상할당을 시멘트가 아니라 클링커 기준으로 계산하므로, 클링커를 줄이면 배출과 할당량이 함께 줄어듭니다. EU 벤치마크는 2026년 할당분부터 다른 수경성 결합재에도 적용되지만 슬래그와 플라이애시는 제외합니다.",
      en: "All three markets base free allocation on clinker, not on cement, so less clinker lowers emissions and allocation together. From 2026 the EU benchmark also covers other hydraulic binders, but not slag or fly ash."
    },
    scopeNote: {
      ko: "슬래그와 플라이애시는 물량이 한정돼 있고, 고로가 문을 닫으면 슬래그도 나오지 않습니다. 클링커를 얼마나 대체할 수 있는지는 각 지역의 건축 기준에 달려 있습니다.",
      en: "Slag and fly ash are limited in volume, and slag disappears when blast furnaces close. Local building codes decide how much clinker can be replaced."
    },
    references: [
      IPCC_INDUSTRY,
      IPCC_ALL_SECTORS,
      IEA_TECHNOLOGY,
      EU_BENCHMARKS,
      KOREA_PLAN,
      CHINA_PLAN
    ]
  },
  {
    id: "carbon-capture",
    name: { ko: "발전소·공장의 탄소 포집·저장", en: "Carbon capture and storage at plants" },
    readiness: "early-deploy",
    markets: ["shared"],
    abatementPotential: {
      ko: "2030년 세계 잠재량은 에너지 부문 연 5억 4,000만 톤(±50%), 산업 부문 연 1억 5,000만 톤(8,000만~3억 6,000만 톤)입니다(IPCC 2022, CO2e, 산업은 활용 포함).",
      en: "World potential in 2030: 0.54 billion tonnes of CO2e a year in energy, give or take half, and 0.15 billion in industry (0.08 to 0.36, including use of the CO2) (IPCC 2022)."
    },
    costPerTon: {
      ko: "CO2 1톤을 줄이는 비용은 CO2 농도가 높은 암모니아 공정에서 약 65~75달러, 철강·시멘트에서 약 95~205달러, 석탄·가스 발전에서 약 120~160달러입니다(Energy Technology Perspectives 2026, 그림에서 읽은 값). 2024년 달러 기준이며 운송·저장비 50달러를 포함합니다.",
      en: "Per tonne of CO2 avoided, read from a chart (Energy Technology Perspectives 2026): about USD 65 to 75 for the concentrated CO2 of ammonia plants, 95 to 205 for steel and cement, and 120 to 160 for coal and gas power. In 2024 dollars, with USD 50 for transport and storage."
    },
    marketRelevance: {
      ko: "EU에서는 허가받은 저장소로 보내거나 제품에 영구히 결합한 CO2에 배출권을 내지 않아도 됩니다. 한국은 포집해 옮긴 CO2를 명세서의 배출량에서 뺄 수 있습니다. 중국의 2025·2026년도 할당방안에는 포집에 관한 규정이 없습니다.",
      en: "In the EU no allowances are due for CO2 that goes to a permitted storage site or is permanently bound in a product. In Korea captured and transferred CO2 can be deducted in the emission report. China's allocation plan for 2025 and 2026 has no rule on capture."
    },
    scopeNote: {
      ko: "비용은 후속 설비 기준이며 첫 설비는 더 비쌉니다. 2030년까지 발표된 포집 용량 가운데 최종 투자 결정이 난 것은 약 4분의 1입니다. 2025년 노르웨이에서 가동한 시멘트 공장 설비는 배출의 절반가량을 포집합니다.",
      en: "The costs are for later plants; the first ones cost more. Only about a quarter of the capture capacity announced for 2030 has a final investment decision. The cement plant that started capture in Norway in 2025 catches about half of its emissions."
    },
    references: [IEA_TECHNOLOGY, IPCC_ALL_SECTORS, EU_DIRECTIVE, KOREA_PLAN, CHINA_PLAN]
  },
  {
    id: "low-emissions-hydrogen",
    name: {
      ko: "화학·정유용 저배출 수소",
      en: "Low-emissions hydrogen for chemicals and refining"
    },
    readiness: "early-deploy",
    markets: ["shared"],
    abatementPotential: {
      ko: "암모니아 1톤을 만들 때 가스 원료는 1.6톤, 석탄 원료는 3.8톤의 CO2e가 나오며, 배출이 거의 없는 수소를 쓰면 최대 99% 줄어듭니다(IPCC 2022). 2025년 세계 수소 수요는 1억 톤을 넘었고 저배출 수소 생산은 약 100만 톤에 그쳤습니다(IEA 2026).",
      en: "Making a tonne of ammonia emits 1.6 tonnes of CO2e from gas and 3.8 tonnes from coal; near-zero hydrogen avoids up to 99% (IPCC 2022). World hydrogen demand passed 100 million tonnes in 2025, while low-emissions output was almost 1 million (IEA 2026)."
    },
    costPerTon: {
      ko: "2025년 수소 1kg의 생산비는 화석연료로 1달러 미만에서 4달러 이상이고, 탄소 포집을 더하면 0.4달러에서 1달러 넘게 추가됩니다(IEA 2026, 2025년 달러). 재생에너지 수전해는 3달러 남짓에서 10달러를 크게 넘습니다. 암모니아 생산에서는 CO2 가격 150달러가 수소 1kg당 1.5달러에 해당합니다.",
      en: "Per kg of hydrogen in 2025 (IEA 2026, 2025 dollars): from under USD 1 to over 4 with fossil fuels, and USD 0.4 to over 1 more with carbon capture. Renewable electrolysis costs from just over USD 3 to well above 10. In ammonia production a CO2 price of USD 150 is worth USD 1.5 per kg."
    },
    marketRelevance: {
      ko: "EU의 수소 벤치마크는 2026년 할당분부터 수전해에도 적용됩니다. 한국에서는 수소 생산이 발전 외 부문의 배출허용총량에 들어갑니다. 화학 업종은 아직 중국 전국 ETS 대상이 아니지만, 재생에너지 수소·암모니아와 농림 부산물 메탄올에 자발적 감축 크레딧(CCER) 방법론이 생겼습니다.",
      en: "From 2026 the EU benchmark for hydrogen also covers electrolysis. In Korea hydrogen production falls under the cap of the non-power sectors. China's national ETS does not cover chemicals yet, but its credit scheme (CCER) now has methods for renewable hydrogen and ammonia and for methanol from crop and forest residues."
    },
    scopeNote: {
      ko: "재생에너지 수소 비용의 하단은 지금 중국에서만 가능합니다. 투자 결정이 난 사업이 제때 끝나면 저배출 수소 생산은 2030년 400만 톤을 넘습니다. 비용은 전기 가격과 자본비용에 크게 좌우됩니다.",
      en: "Only China reaches the low end of the renewable range today. If projects with an investment decision finish on time, low-emissions output passes 4 million tonnes in 2030. Costs depend heavily on power prices and the cost of capital."
    },
    references: [
      source(
        "IEA - Global Hydrogen Review 2026",
        "https://www.iea.org/reports/global-hydrogen-review-2026"
      ),
      IPCC_INDUSTRY,
      EU_BENCHMARKS,
      KOREA_PLAN,
      CHINA_PLAN,
      source(
        "MEE - credit method for renewable hydrogen (2025-12-26)",
        "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202512/t20251226_1139056.html"
      ),
      source(
        "MEE - credit methods for renewable ammonia and methanol (2026-12-21)",
        "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202612/t20261218_1190217.html"
      )
    ]
  },
  {
    id: "industrial-heat-pumps",
    name: { ko: "산업용 히트펌프", en: "Industrial heat pumps" },
    readiness: "early-deploy",
    markets: ["eu-ets", "k-ets"],
    abatementPotential: {
      ko: "경공업 열 수요의 최대 45%, 산업 전체로는 약 20%를 경제성 있게 공급할 수 있지만, 지금 경공업에서 차지하는 비중은 1% 미만입니다. 100°C 미만의 열에서 효율이 가장 높습니다(Energy Technology Perspectives 2026).",
      en: "Heat pumps could meet up to 45% of heat demand in light industry and about 20% in all industry at competitive cost, but supply less than 1% in light industry today. They are most efficient below 100°C (Energy Technology Perspectives 2026)."
    },
    costPerTon: {
      ko: "2024년 EU의 열 생산비는 MWh당 히트펌프가 약 67달러(온도를 50°C 올릴 때)에서 약 121달러(120°C), 가스보일러가 약 81달러입니다(같은 보고서, 그림에서 읽은 값). 설치비는 kW당 670달러로 가스보일러(70달러)의 열 배에 가깝습니다.",
      en: "Cost of heat in the EU in 2024, per MWh, read from a chart in the same report: about USD 67 for a heat pump that lifts the temperature by 50°C, 121 for 120°C, and 81 for a gas boiler. Installation costs USD 670 per kW, almost ten times as much as a gas boiler (USD 70)."
    },
    marketRelevance: {
      ko: "EU ETS 대상 공장이 가스보일러를 바꾸면 그 연료만큼 배출권이 필요 없어지고, 대상이 아닌 소규모 산업의 연료는 2028년부터 ETS2에 들어갑니다. 한국은 사서 쓴 전기도 MWh당 0.4544톤(CO2e)으로 세므로 줄어드는 배출권 수요가 더 작습니다.",
      en: "A plant in the EU ETS that replaces a gas boiler no longer needs allowances for that fuel; fuel used by small industry outside it falls under ETS2 from 2028. Korea also counts purchased electricity, at 0.4544 tonnes of CO2e per MWh, so a heat pump saves fewer allowances there."
    },
    scopeNote: {
      ko: "경제성은 가스 대비 전기 가격(2024년 EU 2.9배)과 쓸 수 있는 폐열에 달려 있습니다. 전력망 연결 비용은 빠져 있습니다.",
      en: "The result depends on the price of electricity relative to gas (2.9 times in the EU in 2024) and on available waste heat. Grid connection costs are not included."
    },
    references: [
      IEA_TECHNOLOGY,
      source(
        "European Commission - ETS2",
        "https://climate.ec.europa.eu/areas-action/carbon-markets/ets2-buildings-road-transport-and-additional-sectors_en"
      ),
      KOREA_PLAN
    ]
  },
  {
    id: "inert-anode-aluminium",
    name: { ko: "불활성 양극 알루미늄 제련", en: "Aluminium smelting with inert anodes" },
    readiness: "pilot",
    markets: ["eu-ets", "cn-ets"],
    abatementPotential: {
      ko: "탄소 양극이 소모되면서 알루미늄 1톤당 약 1.5톤씩 나오는 CO2를 없앱니다(IPCC 2022). 광석 채굴부터 제련까지 모두 합친 배출은 2023년 1톤당 14.8톤(CO2e)이었습니다(국제알루미늄협회).",
      en: "Avoids the CO2 from carbon anodes, about 1.5 tonnes per tonne of aluminium (IPCC 2022). From the mine to the metal, emissions were 14.8 tonnes of CO2e per tonne in 2023 (International Aluminium Institute)."
    },
    costPerTon: {
      ko: "공개된 비용 수치를 찾지 못했습니다. IPCC(2022)는 수치 없이 비용이 비교적 낮을 것으로만 평가했습니다.",
      en: "No published cost figure was found. The IPCC (2022) only calls the cost relatively low and gives no number."
    },
    marketRelevance: {
      ko: "중국 전국 ETS는 제련소의 직접배출(CO2, CF4, C2F6)만 세고 전기는 세지 않으며, 할당량은 검증된 배출량의 ±3% 안에서 정합니다. EU에서는 알루미늄이 CBAM 품목이어서 현행법상 무상할당이 2034년까지 단계적으로 없어집니다.",
      en: "China's national ETS counts the direct CO2, CF4 and C2F6 of smelters but not their electricity, and allocation stays within 3% of verified emissions. In the EU aluminium is a CBAM good, so under current law its free allocation is phased out by 2034."
    },
    scopeNote: {
      ko: "실제 생산 규모의 첫 전해조는 2025년 11월 캐나다에서 가동했으며 아직 시험 중입니다(Rio Tinto). IPCC는 2024년에 쓸 수 있을 것으로 보았습니다. 화석연료 전기를 쓰는 제련소에서는 양극보다 전기에서 훨씬 많은 배출이 나옵니다.",
      en: "The first cell of commercial size started in Canada in November 2025 and is still a test (Rio Tinto); the IPCC had expected the technology in 2024. Where smelters use fossil power, electricity causes far more emissions than the anodes."
    },
    references: [
      IPCC_INDUSTRY,
      source(
        "International Aluminium Institute - emissions in 2023",
        "https://international-aluminium.org/global-aluminium-industry-greenhouse-gas-emissions-intensity-reduction-continues-with-total-emissions-below-2020-peak/"
      ),
      source(
        "Rio Tinto - first commercial-size ELYSIS cell (2025-11-13)",
        "https://www.riotinto.com/en/news/releases/2025/elysis-achieves-breakthrough-with-commercial-size-cell"
      ),
      source(
        "European Commission - CBAM",
        "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en"
      ),
      EU_DIRECTIVE,
      CHINA_PLAN
    ]
  },
  {
    id: "direct-air-capture",
    name: {
      ko: "공기 중 직접 포집·저장(DACCS)",
      en: "Direct air capture with storage (DACCS)"
    },
    readiness: "pilot",
    markets: ["eu-ets", "k-ets"],
    abatementPotential: {
      ko: "청정에너지와 저장소의 한계를 고려한 추정치는 연 5억~50억 톤(2050년)에서 연 50억~400억 톤까지 있습니다. 2025년 실제 제거량은 전 세계에서 약 1,500톤이었습니다(State of CDR 2026).",
      en: "Estimates that allow for limits on clean energy and storage range from 0.5 to 5 billion tonnes of CO2 a year by 2050 up to 5 to 40 billion. All plants together removed about 1,500 tonnes in 2025 (State of CDR 2026)."
    },
    costPerTon: {
      ko: "CO2 1톤당 현재 비용은 2025년 문헌 검토에서 약 400~2,500달러이고(State of CDR 2026), IEA는 첫 설비를 500~1,900달러로 봅니다(Energy Technology Perspectives 2026). IEA가 2022년에 제시한 125~335달러는 대규모 설비를 가정한 불확실한 추정치입니다. 2025년 크레딧 계약 가격은 평균 593달러였습니다.",
      en: "Per tonne of CO2: about USD 400 to 2,500 today in a 2025 review (State of CDR 2026) and USD 500 to 1,900 for first plants (Energy Technology Perspectives 2026). The IEA's USD 125 to 335 from 2022 is an uncertain estimate for a large plant. Credits were contracted at USD 593 on average in 2025."
    },
    marketRelevance: {
      ko: "지금은 제거 실적을 EU ETS 이행에 쓸 수 없습니다. 2026년 7월 집행위원회 제안은 2031~2040년에 배출권 2억 5,000만 톤을 더 경매해, 그 수익으로 DACCS와 BECCS의 제거 실적을 같은 양만큼 사들이는 내용입니다. 한국은 직접 포집의 외부사업 방법론을 추가로 등록할 계획입니다.",
      en: "Removals cannot be used for compliance in the EU ETS today. Under a Commission proposal of July 2026, 250 million extra allowances would be auctioned in 2031-2040 and the revenue would buy the same amount of removals from DACCS and BECCS. Korea plans to add an offset method for direct air capture."
    },
    scopeNote: {
      ko: "비용은 에너지 사용량, 설비 구성, 지역에 따라 크게 다르고, 운송·저장까지 넣지 않은 연구가 많습니다. EU 제안은 아직 법이 아닙니다.",
      en: "Costs vary widely with energy use, plant design and location, and many studies leave out transport and storage. The EU proposal is not law."
    },
    references: [
      STATE_OF_CDR,
      IEA_TECHNOLOGY,
      source(
        "IEA - Direct Air Capture 2022",
        "https://www.iea.org/reports/direct-air-capture-2022/executive-summary"
      ),
      EU_PROPOSAL,
      KOREA_OFFSETS
    ]
  },
  {
    id: "beccs",
    name: {
      ko: "바이오에너지 탄소 포집·저장(BECCS)",
      en: "Bioenergy with carbon capture and storage (BECCS)"
    },
    readiness: "early-deploy",
    markets: ["eu-ets"],
    abatementPotential: {
      ko: "이번 세기 중반의 기술적 잠재량은 연 5억~110억 톤입니다. 농지를 식량 생산에 남겨 두면 전용 작물로는 1억~9억 톤에 그칩니다. 2025년 실제 제거량은 51만 톤이었습니다(State of CDR 2026, CO2).",
      en: "The technical potential by mid-century is 0.5 to 11 billion tonnes of CO2 a year. If farmland is kept for food, dedicated crops provide only 0.1 to 0.9 billion. In 2025 BECCS removed 0.51 million tonnes (State of CDR 2026)."
    },
    costPerTon: {
      ko: "CO2 1톤당 IEA는 현재 약 75~300달러로, IPCC는 15~400달러로 봅니다. 바이오매스 발전소에 설비를 덧붙이는 비용은 2030년 약 150~290달러로 추정됩니다. 2025년 크레딧 계약 가격은 평균 364달러였습니다(모두 State of CDR 2026에서 인용).",
      en: "Per tonne of CO2, the IEA puts current costs at about USD 75 to 300 and the IPCC gives USD 15 to 400. Fitting a biomass power plant is estimated at about USD 150 to 290 in 2030. Credits were contracted at USD 364 on average in 2025 (all quoted in State of CDR 2026)."
    },
    marketRelevance: {
      ko: "2026년 7월 EU 제안은 BECCS와 DACCS의 제거 실적을 2031~2040년에 사들이고, 사업자가 자기 시설에서 포집·저장한 바이오매스 CO2를 화석연료 배출과 상계하도록 허용합니다. 현행 EU ETS에서는 이런 제거 실적을 쓸 수 없습니다.",
      en: "The EU proposal of July 2026 would buy removals from BECCS and DACCS in 2031-2040 and let operators set the stored biomass CO2 of their own plants against their fossil emissions. The current EU ETS does not accept such removals."
    },
    scopeNote: {
      ko: "연구마다 에너지 판매 수입이나 운송·저장비를 넣는 방식이 달라 비용을 그대로 비교하기 어렵습니다. 지속가능한 바이오매스는 한정돼 있고 다른 용도와 경쟁합니다. EU 제안은 아직 법이 아닙니다.",
      en: "Studies treat energy sales and the cost of transport and storage differently, so their costs are hard to compare. Sustainable biomass is limited and has competing uses. The EU proposal is not law."
    },
    references: [STATE_OF_CDR, EU_PROPOSAL]
  },
  {
    id: "biochar",
    name: { ko: "바이오차", en: "Biochar" },
    readiness: "early-deploy",
    markets: ["k-ets"],
    abatementPotential: {
      ko: "지속가능성을 고려한 잠재량은 연 최대 27억 톤이지만, 경제성까지 따지면 1억 톤 미만이라는 연구도 있습니다. 2025년 제거량은 146만 톤으로 새로운 제거 기술 가운데 가장 많았습니다(State of CDR 2026, CO2).",
      en: "Up to 2.7 billion tonnes of CO2 a year within sustainability limits, but some studies see less than 0.1 billion as economic. In 2025 biochar removed 1.46 million tonnes, the most of all new removal methods (State of CDR 2026)."
    },
    costPerTon: {
      ko: "앞으로의 비용은 최근 분석에서 CO2 1톤당 70~360달러, 이전 평가의 2050년 추정에서 10~345달러입니다. 2025년 크레딧 계약 가격은 평균 136달러였습니다(State of CDR 2026).",
      en: "Future costs per tonne of CO2 are USD 70 to 360 in a recent analysis and USD 10 to 345 in earlier estimates for 2050. Credits were contracted at USD 136 on average in 2025 (State of CDR 2026)."
    },
    marketRelevance: {
      ko: "한국은 2026년 12월 농경지에 넣는 바이오차의 외부사업 방법론을 등록했습니다. 여기서 나온 상쇄배출권(KCU)은 제출할 배출권의 5%까지 쓸 수 있어, 수요를 줄이기보다 공급을 늘립니다.",
      en: "In December 2026 Korea registered an offset method for biochar put into farmland. The resulting offset units (KCU) can cover up to 5% of a company's obligation, so they add supply rather than cut demand."
    },
    scopeNote: {
      ko: "추정치의 차이는 주로 원료를 얼마나 구할 수 있다고 보는지에서 나옵니다. 농업 부산물과 폐기물만 쓴다고 보면 잠재량이 작아집니다. 한국의 새 방법론으로 크레딧이 얼마나 나올지는 아직 알 수 없습니다.",
      en: "Estimates differ mainly in how much feedstock they assume; those that allow only residues and waste are low. How many credits the new Korean method will bring is not known yet."
    },
    references: [STATE_OF_CDR, KOREA_OFFSETS, KOREA_PLAN]
  },
  {
    id: "forests",
    name: { ko: "조림과 재조림", en: "Planting and restoring forests" },
    readiness: "scale",
    markets: ["k-ets", "cn-ets"],
    abatementPotential: {
      ko: "2050년까지의 기술적 잠재량은 연 39억 톤(5억~101억 톤)이며, 이 중 16억 톤(5억~30억 톤)은 톤당 100달러 미만으로 가능합니다(IPCC 2022, CO2). 지금은 조림과 재조림이 연 약 22억 톤을 제거합니다(State of CDR 2026).",
      en: "The technical potential by 2050 is 3.9 billion tonnes of CO2 a year (0.5 to 10.1), of which 1.6 billion (0.5 to 3.0) costs less than USD 100 per tonne (IPCC 2022). Planted and restored forests remove about 2.2 billion tonnes a year today (State of CDR 2026)."
    },
    costPerTon: {
      ko: "대규모로 할 때 CO2 1톤당 약 5~53달러이며, 문헌 전체로는 0~240달러입니다. 2025년 산림 크레딧 계약 가격은 평균 17달러였습니다(State of CDR 2026).",
      en: "About USD 5 to 53 per tonne of CO2 at scale and USD 0 to 240 across the literature. Forest credits were contracted at USD 17 on average in 2025 (State of CDR 2026)."
    },
    marketRelevance: {
      ko: "산림 크레딧은 공장의 배출을 줄이는 대신 쓸 수 있는 물량을 늘립니다. 중국은 검증된 배출량의 5%까지 자발적 감축 크레딧(CCER)을, 한국은 제출할 배출권의 5%까지 상쇄배출권(KCU)을 인정합니다. 중국은 2026년 10월 조림 방법론을 개정했습니다.",
      en: "Forest credits do not cut emissions at plants; they add units that can be surrendered. China accepts its own credits (CCER) for up to 5% of verified emissions and Korea its offset units (KCU) for up to 5% of the obligation. China revised its method for planted forests in October 2026."
    },
    scopeNote: {
      ko: "숲에 저장한 탄소는 산불이나 토지 이용 변화로 다시 나올 수 있습니다. 비용은 적은 수의 연구에서 나왔고 측정·검증 비용이 빠져 있습니다.",
      en: "Carbon stored in forests can be released again by fire or a change in land use. The cost figures rest on few studies and leave out measurement and verification."
    },
    references: [
      IPCC_LAND,
      STATE_OF_CDR,
      source(
        "MEE - revised credit method for planted forests (2026-10-10)",
        "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202610/t20261010_1175960.html"
      ),
      KOREA_PLAN
    ]
  }
];

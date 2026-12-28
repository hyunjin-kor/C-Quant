import type { Localized, MarketId, MarketScope, OfficialPriceCard, SourceLink } from "../types";

/**
 * Names, links and descriptions of every source the app reads. The desktop process
 * delivers only numbers and dates; what they are called is decided here.
 */

const accessed = "2026-12-25";

export type SourceInfo = {
  name: Localized;
  operator: Localized;
  url: string;
  /** What the number is, how often it changes and what it does not cover. */
  note: Localized;
};

export const METHOD_LABELS: Record<OfficialPriceCard["method"], Localized> = {
  "official-file": { ko: "공식 파일", en: "Official file" },
  "official-web-flow": { ko: "공식 웹페이지 조회", en: "Official web flow" },
  "official-api": { ko: "공식 API", en: "Official API" }
};

export const OFFICIAL_PRICE_SOURCES: Record<MarketId, SourceInfo> = {
  "eu-ets": {
    name: { ko: "EU ETS 경매 결과", en: "EU ETS auction results" },
    operator: { ko: "유럽에너지거래소(EEX)", en: "European Energy Exchange (EEX)" },
    url: "https://www.eex.com/en/markets/environmentals/eu-ets1-eu-ets2-auctions/eu-ets1-auctions",
    note: {
      ko: "일반 배출권(EUA) 경매의 낙찰가입니다. 경매일마다 한 번 바뀌며, 12월 중순부터 1월 초까지는 경매가 없습니다.",
      en: "Clearing price of the auctions of general allowances (EUA). It changes once per auction day; there are no auctions from mid-December to early January."
    }
  },
  "k-ets": {
    name: { ko: "배출권시장 시세", en: "K-ETS market prices" },
    operator: { ko: "한국거래소(KRX)", en: "Korea Exchange (KRX)" },
    url: "https://ets.krx.co.kr/contents/ETS/03/03010000/ETS03010000.jsp",
    note: {
      ko: "최근 가장 많이 거래된 할당배출권(KAU)의 종가입니다. 장중(평일 오전 10시~낮 12시)에는 현재가를 표시합니다. KRX Open API 인증키를 쓰면 종가만 표시합니다.",
      en: "Closing price of the allowance year (KAU) with the highest recent volume. During the session (weekdays, 10:00 to 12:00 in Seoul) the current price is shown. With a KRX Open API key there are closing prices only."
    }
  },
  "cn-ets": {
    name: { ko: "전국 탄소시장 종합 시세", en: "National carbon market composite price" },
    operator: {
      ko: "상하이환경에너지거래소",
      en: "Shanghai Environment and Energy Exchange"
    },
    url: "https://shyx.cneeex.com/",
    note: {
      ko: "전국 탄소시장 배출권(CEA)의 일별 종합 종가입니다. 일반 거래만 반영하며 대량 협의매매는 들어 있지 않습니다.",
      en: "Daily composite close of the national allowance (CEA). It covers listed trades only, not block deals."
    }
  }
};

/** Exchange-traded products and futures shown for comparison, in display order. */
export const COMPARISON_PRODUCTS: Record<string, SourceInfo & { short: string }> = {
  "co2-l-proxy": {
    short: "CO2.L",
    name: { ko: "EU 배출권 현물 ETC (CO2.L)", en: "Physical EU allowance ETC (CO2.L)" },
    operator: { ko: "SparkChange, HANetf", en: "SparkChange, HANetf" },
    url: "https://hanetf.com/fund/co2-sparkchange-physical-carbon-eua-etc/",
    note: {
      ko: "EU 배출권(EUA) 현물을 보유하는 런던 상장 상품입니다. 증권 하나가 배출권 1톤에 해당하지만, 쌓이는 보수만큼 조금씩 줄어듭니다. 유로로 거래됩니다.",
      en: "Listed in London. Each security is backed by one EU allowance (EUA), less the fees since its launch. Traded in euro."
    }
  },
  "krbn-proxy": {
    short: "KRBN",
    name: { ko: "글로벌 탄소 ETF (KRBN)", en: "Global carbon ETF (KRBN)" },
    operator: { ko: "KraneShares", en: "KraneShares" },
    url: "https://kraneshares.com/etf/krbn/",
    note: {
      ko: "유럽·영국·북미 배출권 선물에 투자합니다. 한국과 중국 배출권은 들어 있지 않습니다. 분배금을 지급하기 전의 가격은 분배금을 반영해 낮춘 값이라 그날의 실제 종가보다 낮습니다.",
      en: "Invests in European, UK and North American allowance futures. It holds no Korean or Chinese allowances. Prices from before a distribution are adjusted for it, so they are lower than the closing prices of those days."
    }
  },
  "kcca-proxy": {
    short: "KCCA",
    name: { ko: "캘리포니아 탄소 ETF (KCCA)", en: "California carbon ETF (KCCA)" },
    operator: { ko: "KraneShares", en: "KraneShares" },
    url: "https://kraneshares.com/etf/kcca/",
    note: {
      ko: "캘리포니아·퀘벡 공동 시장의 배출권 선물에 투자합니다. 분배금을 지급하기 전의 가격은 분배금을 반영해 낮춘 값이라 그날의 실제 종가보다 낮습니다.",
      en: "Invests in allowance futures of the joint California and Quebec market. Prices from before a distribution are adjusted for it, so they are lower than the closing prices of those days."
    }
  },
  "ttf-gas-future": {
    short: "TTF",
    name: { ko: "유럽 천연가스 선물 (TTF)", en: "European natural gas future (TTF)" },
    operator: { ko: "뉴욕상업거래소(NYMEX)", en: "NYMEX" },
    url: "https://finance.yahoo.com/quote/TTF%3DF/",
    note: {
      ko: "1MWh당 유로 가격입니다. 가스 가격이 오르면 석탄 발전이 늘어 배출권 수요가 커질 수 있습니다. 만기가 다가오면 1일·5일 보기에는 다음 달 계약의 가격이 먼저 나와 더 긴 기간의 값과 다를 수 있습니다.",
      en: "In euro per MWh. Higher gas prices can shift power generation to coal and raise the demand for allowances. Close to expiry, the 1D and 5D views already show the next contract month and can differ from the longer periods."
    }
  },
  "brent-future": {
    short: "Brent",
    name: { ko: "브렌트유 선물", en: "Brent crude oil future" },
    operator: { ko: "뉴욕상업거래소(NYMEX)", en: "NYMEX" },
    url: "https://finance.yahoo.com/quote/BZ%3DF/",
    note: {
      ko: "1배럴당 달러 가격입니다. 경기와 에너지 비용을 함께 보여 주는 참고 지표입니다. 만기가 다가오면 1일·5일 보기에는 다음 달 계약의 가격이 먼저 나와 더 긴 기간의 값과 다를 수 있습니다.",
      en: "In US dollars per barrel. A reference for the business cycle and energy costs. Close to expiry, the 1D and 5D views already show the next contract month and can differ from the longer periods."
    }
  }
};

/** Access route of all comparison products. */
export const COMPARISON_FEED: SourceInfo = {
  name: { ko: "야후 파이낸스 차트", en: "Yahoo Finance charts" },
  operator: { ko: "야후", en: "Yahoo" },
  url: "https://finance.yahoo.com/",
  note: {
    ko: "거래소 시세를 옮겨 보여 주는 웹 차트로, 공식 API가 아닙니다. 시세가 늦게 반영될 수 있습니다.",
    en: "A web chart feed that repeats exchange prices. It is not an official API and may be delayed."
  }
};

export const FX_SOURCE: SourceInfo = {
  name: { ko: "유로 기준환율", en: "Euro reference rates" },
  operator: { ko: "유럽중앙은행(ECB)", en: "European Central Bank (ECB)" },
  url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
  note: {
    ko: "영업일마다 한 번 고시됩니다. 원/달러와 위안/달러는 유로 환율에서 계산한 값입니다.",
    en: "Published once per working day. USD/KRW and USD/CNY are calculated from the euro rates."
  }
};

export const MINISTRY_NOTICES: SourceInfo = {
  name: { ko: "온실가스 관리 공지", en: "Notices on greenhouse gas control" },
  operator: {
    ko: "중국 생태환경부",
    en: "Ministry of Ecology and Environment of China"
  },
  url: "https://www.mee.gov.cn/ywgz/ydqhbh/wsqtkz/",
  note: {
    ko: "배출권시장에 관한 최근 공지의 날짜, 제목, 링크만 종합 현황에 표시합니다.",
    en: "The Overview shows only the date, title and link of the latest notice on the carbon market."
  }
};

/** Official pages worth opening by hand; the app does not read them. */
export const REFERENCE_PAGES: Array<SourceLink & { marketId: MarketScope; about: Localized }> = [
  {
    marketId: "eu-ets",
    label: "European Commission - EU ETS",
    url: "https://climate.ec.europa.eu/areas-action/carbon-markets/eu-emissions-trading-system-eu-ets_en",
    accessed,
    about: { ko: "제도 개요와 최근 개정", en: "Rules and recent changes" }
  },
  {
    marketId: "eu-ets",
    label: "European Commission - Market Stability Reserve",
    url: "https://climate.ec.europa.eu/areas-action/carbon-markets/eu-emissions-trading-system-eu-ets/market-stability-reserve_en",
    accessed,
    about: {
      ko: "유통 물량(TNAC) 발표와 경매 물량 조정",
      en: "Allowances in circulation (TNAC) and changes to auction volumes"
    }
  },
  {
    marketId: "k-ets",
    label: "배출권등록부 공지사항",
    url: "https://ors.gir.go.kr/home/index.do?menuId=1",
    accessed,
    about: {
      ko: "제출 기한, 이월·차입 안내",
      en: "Notices on surrender, carry-over and borrowing (in Korean)"
    }
  },
  {
    marketId: "k-ets",
    label: "기후에너지환경부 보도자료",
    url: "https://www.mcee.go.kr/home/web/board/list.do?menuId=10598&boardMasterId=939",
    accessed,
    about: {
      ko: "할당계획, 시장안정화 등 제도 발표",
      en: "Allocation plan, market stability and other decisions (in Korean)"
    }
  },
  {
    marketId: "cn-ets",
    label: "上海环境能源交易所 - 每日概况",
    url: "https://overview.cneeex.com/qgtpfqjy/mrgk/",
    accessed,
    about: { ko: "일일 거래 요약", en: "Daily trading summary (in Chinese)" }
  },
  {
    marketId: "shared",
    label: "ICAP - ETS Map",
    url: "https://icapcarbonaction.com/en/ets",
    accessed,
    about: {
      ko: "전 세계 배출권거래제 비교",
      en: "Comparison of emissions trading systems worldwide"
    }
  }
];

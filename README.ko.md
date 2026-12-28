<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark-ko.png"/>
    <img src="docs/images/banner-light-ko.png" alt="C-Quant: EU, 한국, 중국 배출권의 공식 가격. 종합 현황 화면에 시장별 가격, 최근 4주 요약, 지금 충족된 조건이 나옵니다." width="100%"/>
  </picture>
</p>

<p align="center">
  <a href="https://github.com/hyunjin-kor/C-Quant/actions/workflows/ci.yml"><img src="https://github.com/hyunjin-kor/C-Quant/actions/workflows/ci.yml/badge.svg" alt="CI"/></a>
  <a href="https://github.com/hyunjin-kor/C-Quant/releases"><img src="https://img.shields.io/github/v/release/hyunjin-kor/C-Quant" alt="최신 버전"/></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT 라이선스"/></a>
</p>

<p align="center">
  <a href="https://github.com/hyunjin-kor/C-Quant/releases/latest">내려받기</a> ·
  <a href="docs/USAGE.ko.md">사용 가이드</a> ·
  <a href="docs/MODEL_CARD.md">판정 방법(영어)</a> ·
  <a href="CHANGELOG.md">바뀐 내용(영어)</a> ·
  <a href="README.md">English</a> ·
  <b>한국어</b>
</p>

C-Quant는 거래소가 공표한 배출권 가격을 읽어 출처, 기준일과 함께 보여 줍니다. 총량과 경매부터 가스
가격까지, 각 시장의 가격을 움직이는 요인도 하나하나 출처를 붙여 정리했습니다. 배출권 가격을 꾸준히
보면서 숫자의 출처까지 확인하려는 사람을 위한 앱입니다. 모든 화면은 한국어와 영어로 볼 수 있습니다.

- **종합 현황**: 세 시장의 최근 공식 가격, 최근 4주의 움직임, 다가오는 배출권 제출 기한
- **시세 비교**: 공식 가격 차트, CO2.L·KRBN 같은 상장 상품과의 비교
- **가격 요인**: 가격을 움직이는 요인, 함께 볼 조건, 지난 정책 사건과 그 무렵의 가격 변화
- **데이터 출처**: 앱이 읽는 모든 자료의 제공 기관, 가져오는 방법, 연결 상태, 기준일

가격이 미리 정해 둔 비율 이상 움직이거나 새 가격이 며칠 동안 나오지 않으면 알림도 보냅니다.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/prices-dark-ko.png"/>
    <img src="docs/images/prices-light-ko.png" alt="공식 가격: K-ETS 가격과 일별 거래량 차트" width="98.5%"/>
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/drivers-dark-ko.png"/>
    <img src="docs/images/drivers-light-ko.png" alt="출처가 붙은 가격 요인: 시장안정화예비분(K-MSR) 항목의 설명과 출처 링크" width="49%"/>
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/alerts-dark-ko.png"/>
    <img src="docs/images/alerts-light-ko.png" alt="알림: 가격 변동과 새 가격 중단을 알리는 규칙 세 개" width="49%"/>
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/conditions-dark-ko.png"/>
    <img src="docs/images/conditions-light-ko.png" alt="함께 볼 조건: 조건 조합과 그중 충족된 개수" width="49%"/>
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/dates-dark-ko.png"/>
    <img src="docs/images/dates-light-ko.png" alt="제출 기한: 시장별 다음 배출권 제출일" width="49%"/>
  </picture>
  <br/><sub>그림에 나오는 가격은 실제 시세가 아니라 예시입니다.</sub>
</p>

> [!NOTE]
> C-Quant는 정보를 보기 위한 앱입니다. 주문을 받지 않고, 가격을 예측하지 않으며, 투자 조언을 하지
> 않습니다.

## 설치

[최신 릴리스](https://github.com/hyunjin-kor/C-Quant/releases/latest)에서 운영체제에 맞는 파일을
내려받으세요. 계정이나 인증키는 필요 없습니다. Windows 10과 11을 기준으로 만들며, macOS와 Linux용
파일은 자동으로 빌드한 것이라 시험을 덜 거쳤습니다.

| 운영체제 | 파일                                                        | 업데이트                                              |
| -------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| Windows  | `C-Quant-Setup-<버전>.exe`                                  | 앱이 알려 주며, 앱 안에서 내려받아 설치합니다         |
| Windows  | `C-Quant-<버전>-portable.exe` (설치 없이 실행)              | 트레이에서 이전 버전을 종료한 뒤 새 파일을 실행합니다 |
| macOS    | `C-Quant-<버전>-arm64.dmg`(Apple 실리콘), `-x64.dmg`(Intel) | 새 파일을 직접 내려받습니다                           |
| Linux    | `C-Quant-<버전>-x86_64.AppImage`, `-amd64.deb`              | 앱이 알려 주며, 앱 안에서 내려받아 설치합니다         |

코드 서명을 하지 않아 처음 실행할 때 경고가 나옵니다.

- **Windows**: **추가 정보**를 누른 뒤 **실행**을 누르세요. 스마트 앱 컨트롤이 켜져 있으면 Windows가
  안전하다고 확인하지 못한 서명 없는 앱은 차단되며, 앱 하나만 예외로 둘 수는 없습니다.
- **macOS**: 앱을 한 번 연 뒤 **시스템 설정 > 개인정보 보호 및 보안**에서 **그래도 열기**를 누르세요.
  macOS 파일은 아직 실제 Mac에서 확인하지 못했습니다.

Linux에서는 AppImage에 실행 권한을 주세요. Ubuntu 22.04부터는 `libfuse2`(24.04부터는 `libfuse2t64`)
패키지도 필요합니다. deb 파일에는 필요 없습니다.

화면, 알림, 단축키, 저장 파일은 [사용 가이드](docs/USAGE.ko.md)에서 설명합니다.

## 데이터

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/flow-dark-ko.png"/>
    <img src="docs/images/flow-light-ko.png" alt="EU ETS 가격은 유럽에너지거래소, K-ETS 가격은 한국거래소, 중국 ETS 가격은 상하이환경에너지거래소에서 가져옵니다." width="100%"/>
  </picture>
</p>

| 시장   | 공식 가격                          | 출처                                                                                                                        |
| ------ | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| EU ETS | EU 배출권 경매 낙찰가              | [유럽에너지거래소(EEX)](https://www.eex.com/en/markets/environmentals/eu-ets1-eu-ets2-auctions/eu-ets1-auctions), 공식 파일 |
| K-ETS  | 가장 많이 거래된 할당배출권의 종가 | [한국거래소](https://ets.krx.co.kr/contents/ETS/03/03010000/ETS03010000.jsp), 공식 웹페이지 조회 또는 KRX Open API          |
| 중국   | 전국 배출권의 종합 종가            | [상하이환경에너지거래소](https://shyx.cneeex.com/), 공식 웹페이지 조회                                                      |

'공식 웹페이지 조회'는 공개된 웹페이지가 쓰는 자료를 앱이 똑같이 요청한다는 뜻입니다. 환율은 유럽중앙은행
자료입니다. 비교 상품 시세는 비공식 야후 파이낸스 차트에서 읽으며, 공식 가격과 구분해 표시합니다. 출처에
연결하지 못하면 마지막 값을 그 날짜와 함께 보여 주거나 값을 비워 두며, 추정해서 채우지 않습니다.

데이터의 권리는 각 기관에 있고, 대부분 재사용을 제한합니다. 자료를 공개하거나 다시 배포하기 전에
[자료별 이용 조건](docs/COMPLIANCE.md)(영어)을 읽어 주세요.

## 어디까지 믿을 수 있나

- 최근 4주 요약은 지난 가격에 정해진 규칙을 적용한 결과이며, 매매 신호가 아닙니다.
- 함께 볼 조건 17개 조합에는 예상 변동 폭이 붙어 있는데, **17개 모두 가정값입니다.** 과거 사건이 충분한
  14개 조합을 시험했지만, 무작위로 고른 달보다 가격이 크게 움직였다고 통계로 확인된 조합은 없습니다.
  확인되지 않았다는 것이 효과가 없다는 뜻은 아닙니다.
- 요인의 중요도와 방향은 붙어 있는 출처를 바탕으로 판단한 것입니다.

규칙과 결과, 한계는 [판정 방법](docs/MODEL_CARD.md)(영어)에 있습니다.

## 개발

Node.js 24 이상이 필요합니다.

```bash
npm install
npm run dev      # Vite와 Electron 실행
npm test         # 단위 테스트
npm run build    # 타입 검사와 배포용 빌드
npm run e2e      # 빌드한 뒤 전체 흐름 테스트
```

Electron, React, TypeScript, Vite로 만들었습니다. 데이터는 모두 메인 프로세스가 가져오고, 화면은 인터넷에
접속하지 않습니다. 구조는 [ARCHITECTURE.md](docs/ARCHITECTURE.md), 검사 절차는
[CONTRIBUTING.md](.github/CONTRIBUTING.md), 바뀐 내용은 [CHANGELOG.md](CHANGELOG.md)에 있습니다. 보안 문제는
[SECURITY.md](.github/SECURITY.md)의 방법으로 알려 주세요. 이 문서들은 영어로 되어 있습니다.

## 라이선스

이 프로젝트의 코드와 글은 [MIT](LICENSE) 라이선스를 따릅니다. 데이터와 외부 패키지는 각자의 조건을
따릅니다. [NOTICE](NOTICE)를 참고하세요.

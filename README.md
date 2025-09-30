
## 🗂️ 팀 문서 & 자료 링크

<p align="center">
  <a href="https://www.notion.so/25a656e282d880319520cd4047ba5632">📒 팀 노션</a> &nbsp;|&nbsp;
</p>

<br/>
<br/>

## 🧑‍💻 역할 및 기여

| 담당자 | 주요 작업                                                                                                                                                                                       |
|--------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **이찬** | - 실시간 차트 컴포넌트 모듈화 및 리팩토링<br>- 실시간 주식 데이터 처리 및 SSE 최적화<br>- OAuth 로그인 플로우 설계 및 구현<br>- 체결 정보 실시간 처리 및 캔들 차트 연동<br>- 주문 내역 조회 및 취소 기능 구현<br>- 전역 에러 핸들링 및 사용자 경험 개선<br>- 프론트엔드 테스트 코드 작성 및 TDD 도입<br>- CI/CD 파이프라인 구축 및 배포 자동화 |
| **강진규** | - 모의 투자 자체 체결 엔진 전반 개발<br>- [TimescaleDB 연동을 통한 시계열 데이터 최적화](https://velog.io/@jin0410/TimescaleDB-%EC%82%AC%EC%9A%A9%EC%9D%84-%EA%B3%A0%EB%AF%BC%ED%95%98%EA%B3%A0-%EA%B3%84%EC%8B%A0%EA%B0%80%EC%9A%94)<br>- 매수/매도 및 지정가/시장가 주문 로직 구현<br>- 주문 취소, 정정 및 조회 기능 구현<br>- 호가, 체결가 이벤트 발행 로직 설계 및 구현<br>- 백엔드 테스트 코드 작성<br>- [증권사 API 연동](https://velog.io/@jin0410/%EC%82%AC%EB%A6%AC%EC%A7%84-2%EC%A3%BC%EC%B0%A8-%EC%B0%BE%EC%95%84%EC%9A%94#%EC%99%B8%EB%B6%80-api-%ED%98%B8%EC%B6%9C-%EB%A1%9C%EC%A7%81-%ED%85%8C%EC%8A%A4%ED%8A%B8) |
| **김현수** |- [실시간 통신 프로토콜 사전 부하 테스트](https://lab.ssafy.com/s13-fintech-finance-sub1/S13P21A508/-/wikis/%F0%9F%9A%80-%EC%8B%9C%EA%B3%84%EC%97%B4-%EB%8D%B0%EC%9D%B4%ED%84%B0-%EC%A1%B0%ED%9A%8C-%EC%84%B1%EB%8A%A5-%EC%B5%9C%EC%A0%81%ED%99%94)<br>- 실시간 체결 정보 조회 로직 구현<br>- SSE 연결 관리 시스템 설계 및 구현<br>- 스냅샷 기반 종목 순위 정렬 시스템 설계 및 구현<br>- [GZIP을 통한 네트워크 트래픽 개선 (6 MB/s -> 940 kB/s)](https://lab.ssafy.com/s13-fintech-finance-sub1/S13P21A508/-/wikis/gzip%EC%9D%84-%ED%86%B5%ED%95%9C-%EB%84%A4%ED%8A%B8%EC%9B%8C%ED%81%AC-%EC%98%A4%EB%B2%84%ED%97%A4%EB%93%9C-%EC%95%95%EC%B6%95)<br>- 백엔드 계층별 단위 테스트 코드 작성(TDD)|
| **김형진** | - 사이드바 콘텐츠(내 투자, 관심 종목, 최근 본 종목, 실시간 차트, 챗봇) 구현<br>- 사이드바 콘텐츠 별 전용 스켈레톤 구현<br>- API 구현 및 react suspenseQuery를 이용한 최적화<br>- 체결 통보 토스트 알림 구현<br>- 대회 정보 / 대회 랭킹 / 대회 디테일 페이지 구현<br>- Zustand를 활용한 상태 관리<br>- React Testing Library를 이용한 컴포넌트 단위 테스트 작성(TDD) |
| **김현우** | - ERD 설계 및 데이터베이스 구조화<br>- 대회/마이페이지 중심 REST API 설계 및 구현<br>- 내부 비즈니스 로직 및 재사용 함수 설계<br>- 스냅샷 로직 설계 (자산 상태 저장/조회)<br>- OpenAI API 연동 기반 챗봇 기능 구현<br>- 각 컨트롤러, 서비스, 리포지토리 단위 테스트 코드 작성(TDD) |
| **하재민** | - 화면 구조를 정의한 기초 프로토타입 제작<br>- 실시간 차트 퍼블리싱 및 api 연동<br>- 마이페이지 탭 퍼블리싱 및 api 연동<br> - 검색 바, 모달 구현 및 대회 배너 제작<br>- TDD 방식을 활용한 프론트엔드 테스트 코드 작성<br>- 기능 오류 수정 및 UI/UX 개선|

<br/>
<br/>


## 👋 프로젝트 소개

### 🎤 *"AI 기반 실시간 면접 연습 플랫폼"*

**Kkori**는 사용자가 **WebSocket과 WebRTC를 활용해 실시간으로 면접을 연습**하고,  
**AI 기반 음성 인식과 꼬리질문 생성**으로 실제 면접과 같은 경험을 제공하는 **면접 연습 서비스**입니다.

- 사용자는 **혼자 연습** 또는 **둘이서 연습** 모드를 선택할 수 있어요.
- **실시간 음성 인식(STT)** 으로 답변을 텍스트로 변환하고 **AI가 꼬리질문을 자동 생성**합니다.
- **WebRTC 기반 영상/음성 통화**와 **실시간 채팅**으로 생생한 면접 환경을 제공해요.

<br/>
<br/>

## 🧩 **고민과 해결 방안**


### 🚀 **프론트**
### 프론트엔드 개발 생산성 올리기

10일 밖에 안되는 기간 안에 프론트 개발 / 배포 환경 테스트 / 모의투자 대회까지 열어야 되는 일정이었습니다.

프로젝트 일정에 맞춰 개발을 하기위해 생산성을 끌어올릴 방법에 대해 고민했습니다.

Figma MCP → V0 → MSW를 도입해 기획-디자인-명세-구현 단계에서의 생산성을 높였습니다.

AI 툴을 활용해 프로토타입을 빠르게 제작하고, MSW로 백엔드 없이도 프론트 개발을 병렬 진행했습니다.

그 결과 3일 걸리던 와이어프레임/API명세서 작성 등의 작업을 하루 만에 끝낼 수 있었고, 테스트와 예외 상황 대응도 미리 구현할 수 있었습니다.

[Wiki로 자세히 보기](https://velog.io/@today-is-first/AI%EB%A1%9C-%EA%B0%9C%EB%B0%9C-%EC%83%9D%EC%82%B0%EC%84%B1%EC%9D%84-%EB%86%92%EC%97%AC%EB%B3%B4%EC%9E%90)

### 🛡️ **백**
### 🚀 시계열 데이터 조회 성능 최적화

주식 모의투자 플랫폼에서 실시간 **캔들 차트(분봉, 일봉, 주봉)** 데이터를 빠르게 조회해야 했지만, PostgreSQL의 단순 GROUP BY 기반 집계 쿼리는 수천만 건의 데이터를 스캔하며 성능 저하가 발생했습니다. 이를 해결하기 위해 **TimescaleDB**를 도입해 시계열 데이터에 특화된 기능(Hypertable, 압축, Continuous Aggregate)을 활용했습니다.

TimescaleDB는 PostgreSQL 기반이라 기존 스키마와 ORM을 그대로 유지하면서, 내부적으로 데이터를 시간 단위로 **청크 분할**해 I/O를 줄이고, **압축**을 통해 스토리지 효율을 높였습니다. 또한, **사전 집계(Continuous Aggregate)** 기능을 활용해 1분봉 데이터를 5분봉·일봉 등으로 미리 집계하여 조회 속도를 개선했습니다.

그 결과, 동일한 쿼리에서 PostgreSQL 대비 약 7배 이상 빠른 응답 속도를 달성하고, 1억 건 이상의 데이터에서도 안정적인 성능을 유지할 수 있었습니다.

[Wiki로 자세히 보기](https://lab.ssafy.com/s13-fintech-finance-sub1/S13P21A508/-/wikis/%F0%9F%9A%80-%EC%8B%9C%EA%B3%84%EC%97%B4-%EB%8D%B0%EC%9D%B4%ED%84%B0-%EC%A1%B0%ED%9A%8C-%EC%84%B1%EB%8A%A5-%EC%B5%9C%EC%A0%81%ED%99%94)

<br/>

### 📚 **사전 부하 테스트를 통한 실시간 통신 프로토콜 선정**

실시간 체결가와 호가 조회 기능은 초 단위로 급변하는 주식 시장에서 실시간성과 데이터 정합성 보장이 최우선 목표였습니다. 특히 최대 동시 접속자 2,000명을 감당해야 하는 상황에서 잘못된 프로토콜 선택은 서버 과부하나 데이터 지연을 야기해 대회의 공정성을 해칠 수 있었습니다.

이를 해결하기 위해 가상 이벤트 발행 환경을 구성하고 각 프로토콜별 부하 테스트를 실시하여 Latency, CPU/RAM 사용률, GC 실행 횟수 등의 메트릭을 수집했습니다. 

수집된 데이터와 프로젝트 우선순위, 팀 역량 등을 종합적으로 고려하여 최종적으로 SSE를 실시간 프로토콜로 선정했습니다.

이를 통해 불필요한 복잡성을 제거하고 성능이 최적화된 실시간 체결가 및 호가 조회 시스템을 구축할 수 있었습니다.

[Wiki로 자세히 보기](https://lab.ssafy.com/s13-fintech-finance-sub1/S13P21A508/-/wikis/%EC%8B%A4%EC%8B%9C%EA%B0%84-%ED%86%B5%EC%8B%A0-%EB%B0%A9%EC%8B%9D-%EC%82%AC%EC%A0%84-%EB%B6%80%ED%95%98-%ED%85%8C%EC%8A%A4%ED%8A%B8)

<br/>

### 🔄 **GZIP을 통한 네트워크 트래픽 최적화**

실시간 주식 데이터 서비스 운영 중 SSE를 통한 데이터 전송에서 예상보다 높은 대역폭 사용량이 발견되었습니다. 2,000명의 동시 접속자에게 초당 수십 건의 호가 및 체결 데이터를 전송하는 환경에서 네트워크 대역폭이 주요 병목으로 부상했습니다.

1분간 테스트 결과 1.4GB가 전송되었으며, 이를 주식 시장 운영 시간(6시간 30분) 기준으로 환산하면 연간 100TB 이상, AWS 기준 월 약 100만원의 데이터 전송 비용이 예상되었습니다. 더 심각한 문제는 네트워크 병목으로 인한 실시간성 저하로, 초 단위로 급변하는 주식 시장에서 데이터 지연은 사용자 경험을 크게 해치는 치명적 요소였습니다.

이를 해결하기 위해 GZIP 압축을 도입한 결과, 분당 데이터 전송량을 1,400MB에서 85MB로 감소시켜 네트워크 대역폭을 94% 줄여 네트워크 인프라 비용을 획기적으로 절감했습니다.


[Wiki로 자세히 보기](https://lab.ssafy.com/s13-fintech-finance-sub1/S13P21A508/-/wikis/gzip%EC%9D%84-%ED%86%B5%ED%95%9C-%EB%84%A4%ED%8A%B8%EC%9B%8C%ED%81%AC-%EC%98%A4%EB%B2%84%ED%97%A4%EB%93%9C-%EC%95%95%EC%B6%95)

<br/>
<br/>

## 🎯 주요 기능 소개

### 🎤 실시간 면접 세션 관리
> **"혼자도, 둘이서도! 다양한 면접 연습 모드"**

**사용자는 SOLO 또는 PAIR 모드를 선택해 면접을 시작**할 수 있습니다.  
**WebSocket 기반 실시간 통신**으로 면접 상태가 실시간으로 동기화되며,  
**면접관/면접자 역할을 자유롭게 바꿔가며** 연습할 수 있어요.

<p align="center">
  <img src="https://raw.githubusercontent.com/SwnBae/kkori_img/main/%EB%91%98%EC%9D%B4.gif" width="70%" alt="면접 세션 관리" />
</p>

<br/>
<br/>

### 🤖 AI 기반 꼬리질문 생성
> **"답변에 따라 달라지는 똑똑한 질문!"**

**사용자의 답변을 실시간으로 분석**하여  
**GPT API를 통해 맞춤형 꼬리질문을 자동 생성**합니다.  
**STT(Speech-to-Text) 기술**로 음성 답변을 텍스트로 변환하고,  
이를 바탕으로 **개인화된 후속 질문**을 제공해요.

<p align="center">
  <img src="https://raw.githubusercontent.com/SwnBae/kkori_img/main/STT.gif" width="70%" alt="AI 꼬리질문" />
</p>

<br/>
<br/>

### 💬 실시간 채팅 시스템
> **"면접 중에도 소통은 계속되어야죠!"**

**WebSocket 기반 실시간 채팅**으로 면접 진행 중  
**참여자들이 즉시 소통**할 수 있습니다.  
**방별 채팅방 관리**와 **메시지 브로드캐스팅**으로  
원활한 커뮤니케이션을 지원해요.

<p align="center">
  <img src="https://raw.githubusercontent.com/llcodingll/kkori_img/main/실시간채팅시스템.gif" width="70%" alt="실시간 채팅 시스템" />
</p>

<br/>

### 🔐 카카오 소셜 로그인
> "간편하고 안전한 로그인!"

**카카오 OAuth2 연동**으로 복잡한 회원가입 절차 없이 원클릭으로 빠른 로그인이 가능합니다.<br/>
JWT 토큰 기반 인증으로 보안성을 보장하며, 리프레시 토큰을 통해 안정적인 세션 관리를 제공해요.
<p align="center">
  <img src="https://raw.githubusercontent.com/llcodingll/kkori_img/main/카카오로그인.gif" width="70%" alt="카카오 소셜 로그인" />
</p>

### 👤 게스트 로그인
> "회원가입 없이도 바로 체험!"

**익명 사용자**도 즉시 면접 연습을 시작할 수 있습니다.<br/>
임시 게스트 계정 생성으로 서비스 제한 없이 모든 기능을 자유롭게 이용할 수 있어요.<br/>
부담 없는 서비스 체험이 가능합니다.
<p align="center">
  <img src="https://raw.githubusercontent.com/llcodingll/kkori_img/main/게스트로그인.gif" width="70%" alt="익명 게스트 로그인" />
</p>

### 📋 질문 세트 조회
> "모든 질문 세트를 깔끔하게!"

**태그별 필터링 시스템**으로 태그 기반 검색과 페이징 처리로 효율적인 질문 세트 탐색이 가능합니다.<br/>
**내 질문세트(/my)**와 공개 질문세트 분리 조회로 체계적인 관리가 가능해요.
<p align="center">
  <img src="https://raw.githubusercontent.com/llcodingll/kkori_img/main/질문세트조회.gif" width="70%" alt="질문 세트 조회" />
</p>

### ➕ 질문 세트 생성
> "나만의 맞춤 질문 세트 만들기!"

직관적인 UI로 **질문과 예상 답변**을 한 번에 등록하고, 태그 시스템으로 체계적인 분류가 가능합니다.<br/>
**공개/비공개 설정**으로 다른 사용자와의 공유 여부를 자유롭게 결정할 수 있어요.
<p align="center">
  <img src="https://raw.githubusercontent.com/llcodingll/kkori_img/main/질문세트추가.gif" width="70%" alt="질문 세트 생성" />
</p>

### 📥 질문 세트 가져오기
> "마음에 드는 질문을 내 것으로!"

다른 사용자가 공유한 질문 세트를 발견했다면 클릭 한 번으로 내 계정에 복사할 수 있습니다.<br/>
제목과 설명을 자유롭게 수정할 수 있어요.
<p align="center">
  <img src="https://raw.githubusercontent.com/llcodingll/kkori_img/main/질문세트가져오기.gif" width="70%" alt="질문 세트 가져오기기" />
</p>

### ✏️ 질문 세트 수정
> "기존 질문의 답을 더 좋게 만들어보세요!"

**내 소유의 질문 세트를 수정**해 기존 답변을 더 좋게 개선할 수 있습니다.
<p align="center">
  <img src="https://raw.githubusercontent.com/llcodingll/kkori_img/main/질문세트수정.gif" width="70%" alt="질문 세트 수정" />
</p>

### 🗑️ 질문 세트 삭제
> "실수도 걱정없는 소프트 삭제!"

**내가 만든 질문 세트만 삭제**할 수 있어요.
더 이상 필요하지 않은 질문 세트는 삭제해 내 질문 세트를 관리할 수 있습니다.
<p align="center">
  <img src="https://raw.githubusercontent.com/llcodingll/kkori_img/main/질문세트삭제.gif" width="70%" alt="질문 세트 삭제" />
</p>

<br/>

## ✅ 서비스 구조도

<img src="architecture.png" width="700" alt="Kkori 서비스 아키텍처" />

<br/>
<br/>

## ⚒️ Tech Stacks

| 분류 | 기술 스택                                                                                                |
|------|------------------------------------------------------------------------------------------------------|
| **Frontend** | [![My Skills](https://skillicons.dev/icons?i=react,vite,tailwind,ts,nodejs)](https://skillicons.dev) |
| **Backend** | [![My Skills](https://skillicons.dev/icons?i=java,spring,hibernate)](https://skillicons.dev)          |
| **Database / Infra** | [![My Skills](https://skillicons.dev/icons?i=postgres,nginx,aws)](https://skillicons.dev)               |
| **배포** | [![My Skills](https://skillicons.dev/icons?i=docker,jenkins)](https://skillicons.dev)                 |
| **협업 / 개발도구** | [![My Skills](https://skillicons.dev/icons?i=git,gitlab,notion,jira)](https://skillicons.dev)        |

<br/>
<br/>

## 🤼 팀원 소개

| 이찬 | 김형진 | 강진규 | 김현수 | 김현우 | 하재민 |
|:---:|:---:|:---:|:---:|:---:|:---:|
| <img src="https://github.com/user-attachments/assets/3bc958ec-4303-4559-b20e-465fe1776e17" width="120"> | <img src="https://avatars.githubusercontent.com/u/49364688?v=4" width="120"> | <img src="https://avatars.githubusercontent.com/u/64190888?v=4" width="120"> | <img src="https://avatars.githubusercontent.com/u/95575606?v=4" width="120"> | <img src="https://avatars.githubusercontent.com/u/150016105?v=4" width="120"> | <img src="https://avatars.githubusercontent.com/u/207831202?v=4" width="120"> |
| **Frontend** | **Frontend** | **Backend** | **Backend** | **Backend** | **Frontend** |
| [@today-is-first](https://github.com/today-is-first) | [@hyeongjin-kim](https://github.com/hyeongjin-kim) | [@jin0410](https://github.com/jin0410) | [@hanskim431](https://github.com/hanskim431) | [@So8oro](https://github.com/So8oro) | [@jaemin-ha](https://github.com/jaemin-ha) |


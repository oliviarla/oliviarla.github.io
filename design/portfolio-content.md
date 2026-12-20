# 포트폴리오 내용 채우기

다 채운 뒤 알려 주세요. 제가 사이트 파일로 옮기고, 화면을 확인한 다음 이 파일의 빈칸을 정리합니다.
이 파일은 `docs/` 밖에 있어서 사이트에 올라가지 않습니다.

## 쓰는 법

- `(작성)`, `(여기에 작성)`, `YYYY/MM`이 적힌 곳을 채워 주세요. 안 채운 선택 칸은 그대로 두면 됩니다.
- `>`로 시작하는 줄은 도움말입니다. 지우지 않아도 됩니다. 옮길 때 제가 뺍니다.
- 이미 글이 있는 칸은 지금 사이트에 들어간 문구입니다. 맞으면 그대로 두고, 아니면 고쳐 주세요.
- **(필수)** 칸은 면접관이 보기 전에 꼭 있어야 합니다. 비어 있으면 사이트에 `20XX`나 `[ ]` 같은 임시 문구가 남습니다.
- **(선택)** 칸은 비워 두면 안 보이거나 지금 그대로 둡니다.

## 이미지·파일 넣는 곳

파일을 아래 위치에 넣고 알려 주시면 제가 연결합니다.


| 무엇                | 위치와 파일 이름                                      | 크기                  |
| ----------------- | ---------------------------------------------- | ------------------- |
| 프로필 사진 (About 왼쪽) | `docs/public/images/portrait.jpg`              | 4:5 비율, 1200×1500px |
| 프로젝트 카드 이미지       | `docs/public/images/projects/<slug>/cover.jpg` | 4:3 비율, 1600×1200px |
| 프로젝트 화면 캡처 (대시보드, 웹 화면 등) | `docs/public/images/projects/<slug>/dashboard.png` | 캡처 원본 그대로, 가로 1600px 이상 |
| 케이스 스터디 본문 그림     | `docs/public/images/projects/<slug>/<이름>.png`  | 가로 1400px 안팎        |
| 이력서 PDF           | `docs/public/resume.pdf`                       | —                   |


- `<slug>`는 프로젝트마다 정해져 있습니다: `arcus-saas`, `spring-session-data-arcus`, `monitoring-system`, `footprint`.
- 파일 이름에는 영문 소문자, 숫자, 하이픈(`-`)만 씁니다. 예: `architecture.png`, `before-after.png`.
- 사진은 JPG나 WebP로 장당 300KB 안팎이면 좋습니다. 저장소의 `docs/public`이 이미 125MB입니다.
- 화면 캡처는 polar.sh처럼 보여 줍니다. 카드에서는 창 하나가 카드 안쪽에서 시작해 오른쪽·아래 끝으로 넘어가고, 케이스 스터디에서는 제목 아래 큰 판 위에 캡처 전체가 올라갑니다(누르면 원본이 열림). 사진(cover)과 캡처 중 하나만 고르면 되고, 둘 다 있으면 사진을 씁니다.
- 카드 이미지는 첫 화면에서 4:3 전체가 보입니다. 프로젝트 목록에서는 16:10으로 보여서 위아래가 조금씩 잘리므로, 중요한 내용은 가운데에 두세요. 카드 이미지가 없으면 지금처럼 로마 숫자(I, II, III)가 보입니다.
- 본문 그림은 넣고 싶은 섹션 안에 아래처럼 한 줄을 쓰면 그 자리에 들어갑니다. 대괄호 안은 그림 설명이고, 화면 읽기 도구가 읽어 줍니다.
  ```markdown
  ![모니터링 시스템 구성도](/images/projects/monitoring-system/architecture.png)
  ```
- 이력서 PDF를 넣으면 Career 오른쪽 위에 "Download Résumé (PDF)" 링크가 생깁니다.

---

## 프로젝트 1. SaaS for Arcus Cache with AWS (`arcus-saas`)

- 기간 (필수): **2026/02** — Present
  > 진행 중이면 끝을 `Present`로 적어 주세요. 예: 2024/03 — Present
- 역할: 설계 · 구현 리드
  > 제가 소개 문장에서 뽑은 값입니다. 혼자 했거나 이끈 프로젝트라면 여기에 적어 주세요. 예: 1인 개발, 설계 · 구현 리드
- 분류: Web Service
  > Server, Web Service, Infra, Side 중 하나.
- 스택: Spring Boot, Kotlin, OpenTofu, Next.js, AWS Lambda
  > 서버 쪽 언어·프레임워크(예: Java, Spring Boot)가 있으면 더해 주세요.
- 링크 (선택): (작성)
  > "이름 : 주소" 꼴로. 예: GitHub : [https://github.com/](https://github.com/)... 공개된 저장소나 서비스가 없으면 그대로 두세요.
- 카드 한 줄 요약: 사용자가 캐시 클러스터를 생성 및 관리할 수 있는 SaaS 웹서비스를 개발했습니다.
- 카드 이미지 (선택): `docs/public/images/projects/arcus-saas/cover.jpg`

### 01 Context

사용자가 캐시 클러스터를 생성 및 관리할 수 있는 SaaS 웹서비스를 개발했습니다. 온프레미스 계약 기반의 상품 제공보다 자유롭고 소규모로 사용할 수 있다는 장점이 있습니다.

> 더 적을 것이 있으면: 왜 이 서비스가 필요했는지, 누가 쓰는지.

### 02 Problem (필수)

> 무엇이 어려웠나요? 예: 클러스터 하나를 만들 때 필요한 AWS 리소스와 프로세스가 많고, 중간에 실패하면 어떻게 되돌려야 했는지.

EC2 인스턴스가 중지되거나 재구동 되었을 때 캐시 클러스터에 속한 프로세스가 다운되는 문제가 발생할 수 있었습니다. 이를 자동으로 대응하기 위해 프로세스 자체는 Systemd enable로 구동하되 여러 번 반복 실패하는 경우 사내로 알림이 오도록 했습니다. 인스턴스 자체에 문제가 있는 경우를 감지하기 위해 짧은 주기로 리전 단위에서 전체 EC2 인스턴스 목록을 조회하고 현재의 인스턴스 목록과 비교했습니다. 이후 인스턴스 변화가 감지되면 기존 인스턴스가 갖던 설정 파일을 새 인스턴스로 옮기고 Systemd enable로 구동하도록 했습니다.

### 03 Approach

Orca, Claude Code 기반으로 전체적인 설계 및 코드 작성을 진행하였습니다. AWS 클라우드에 자동으로 리소스와 프로세스를 배치하고 운영할 수 있도록 OpenTofu를 활용하고 백엔드 서버에서 모든 요청 흐름을 담당하도록 작업 큐와 스레드를 직접 구현했습니다.

> 더 적을 것이 있으면: 작업 큐와 스레드를 직접 구현한 이유, 검토했던 다른 방법. 구성도가 있으면 여기에 그림 한 줄.

### 04 Outcome (필수)

> 결과와 변화. 숫자가 있으면 좋습니다. 예: 클러스터 생성에 걸리는 시간, 운영 중인 클러스터 수, 사용 고객 수.

사용자 간 VPC를 공유하여 소규모 고객이 많을 때 비용 절감이 되는 플랜을 개발했습니다. 

### 05 Learnings (필수)

> 다시 한다면 다르게 할 점, 배운 점. 관련해서 Footprint에 정리한 문서가 있으면 그 주소도 적어 주세요.

(여기에 작성)

---

## 프로젝트 2. Spring Session Data Arcus (`spring-session-data-arcus`)

- 기간 (필수): 2023/10 — Present
- 역할: 설계 및 개발
  > 예: 설계 · 개발, 메인테이너. 더 정확한 표현이 있으면 고쳐 주세요.
- 분류: Server
- 스택: Spring Session, Spring Boot, Java
  > 언어(예: Java)를 더할지 정해 주세요.
- 링크 (선택): [https://github.com/jam2in/spring-session-arcus](https://github.com/jam2in/spring-session-arcus)
  > 오픈소스라면 GitHub 저장소나 Maven 주소.
- 카드 한 줄 요약: Arcus를 세션 저장소로 사용하는 Spring Session 라이브러리를 개발했습니다.
- 카드 이미지 (선택): `docs/public/images/projects/spring-session-data-arcus/cover.jpg`

### 01 Context

Arcus를 세션 저장소로 사용할 수 있는 Spring Session 라이브러리를 개발했습니다. 이를 통해 Arcus 캐시 클러스터와 인증 시스템을 쉽게 통합할 수 있습니다. 

> 더 적을 것이 있으면: 왜 Arcus를 세션 저장소로 써야 했는지, 기존에는 무엇을 썼는지.

### 02 Problem (필수)

> 무엇이 어려웠나요? 예: 세션에 인덱스를 걸면 세션 데이터와 인덱스 데이터가 어떤 상황에서 어긋나는지, 그때 어떤 문제가 생기는지.

인메모리 캐시는 보통 새로운 데이터를 추가할 때 용량이 부족하면 오래되거나 자주 접근되지 않는 값을 자동으로 제거하는 경우가 있습니다. 이로 인해 세션 데이터와 인덱스 데이터 중 하나가 의도치 않게 제거되면 데이터 불일치가 발생할 수 있었습니다. 불일치가 발생하면 인덱스 조회 시 실제로 없는 세션이 보일 수도 있고 반대로 실제로 있는 세션이 인덱스에서 보이지 않게 됩니다. 불일치를 완벽히 막을 수는 없으나 인덱스 데이터를 조회할 때 실제 없는 세션은 제거하도록 했습니다.

### 03 Approach

어노테이션 기반 세션 활성화, AutoConfiguration 설정 기능을 구현하여 사용자 편의성을 증진시켰습니다.

세션 인덱스 기능을 구현하면서 데이터 불일치 상황에 대해 Lazy-Consistent하게 처리했으며, 세션이 추가되거나 제거될 때 인덱스 데이터의 만료 시간을 갱신시켜 stale data가 남지 않도록 하였습니다.

> 더 적을 것이 있으면: 즉시 맞추는 방식 대신 Lazy-Consistent를 고른 이유. 짧은 코드 조각을 넣고 싶으면 아래처럼 쓰면 됩니다.
>
> ```java
> // 코드
> ```

### 04 Outcome (필수)

> 결과와 변화. 예: 어디에서 쓰이는지, 배포 형태(라이브러리 버전 등), 성능 수치.

(여기에 작성)

### 05 Learnings (필수)

> 다시 한다면 다르게 할 점, 배운 점, 관련 Footprint 문서 주소.

(여기에 작성)

---

## 프로젝트 3. Monitoring System (`monitoring-system`)

- 기간 (필수): YYYY/MM — YYYY/MM
- 역할: 설계 · 구현
- 분류: Infra
- 스택: VictoriaMetrics, Promxy, vmalert, Alertmanager, Grafana
  > Custom Exporter를 만든 언어(예: Go, Java)가 있으면 더해 주세요.
- 링크 (선택): (작성)
- 카드 한 줄 요약: Arcus를 운영 중인 네이버, 라인플러스의 대규모 데이터도 안정적으로 수집하는 모니터링 시스템을 설계하고 구현했습니다.
- 화면 캡처 (적용됨): `docs/public/images/projects/monitoring-system/dashboard.png`
  > 2026-12-20에 `docs/public/images/monitoring.png`에서 이 위치로 옮겼습니다. 사이트에 공개되므로 호스트 이름, 포트, service_code가 보여도 괜찮은지 한 번 확인해 주세요.

### 01 Context

Arcus를 운영 중인 네이버, 라인플러스의 대규모 데이터를 수집할 모니터링 시스템이 필요했습니다.

> 이 문장은 제가 소개 문장을 나눠서 쓴 것입니다. 맞게 고쳐 주세요. 데이터 규모(예: 수집 대상 노드 수, 초당 샘플 수)가 있으면 좋습니다.

### 02 Problem (필수)

> 무엇이 어려웠나요? 예: 기존 Prometheus 구성에서 디스크 사용량, 장기 보관, 다운샘플링이 왜 문제였는지.

(여기에 작성)

### 03 Approach

모니터링 시스템을 다음 구성 요소로 설계하고 구현했습니다.

- Custom Exporter
- VictoriaMetrics
- Promxy
- vmalert
- Alertmanager
- Grafana

다운샘플링 기능 구현과 효율적인 압축 기능을 위해 Prometheus에서 VictoriaMetrics 기반으로 옮겼습니다.

> 더 적을 것이 있으면: 구성 요소마다 맡은 일을 한 줄씩 (예: Promxy — 여러 VictoriaMetrics를 하나처럼 조회). 구성도가 있으면 여기에 그림 한 줄.

### 04 Outcome

네이버, 라인플러스의 대규모 데이터도 안정적으로 수집하도록 했고, 디스크 사용량을 기존 대비 70% 감소시켰습니다.

> 더 적을 것이 있으면: 다른 수치(조회 속도, 보관 기간 등).

### 05 Learnings (필수)

> 다시 한다면 다르게 할 점, 배운 점, 관련 Footprint 문서 주소.

(여기에 작성)

---

## 사이드 프로젝트. Footprint — 기술 문서 공간

- 기간 (필수): YYYY/MM — Present
  > 이 저장소의 첫 커밋은 2026/09/12인데 "initial migration"이라 그 전부터 운영했을 수 있습니다. 처음 시작한 때를 적어 주세요.
- 역할: 기획 · 개발 · 운영
- 스택: VitePress, Vue, GitHub Actions
- 카드 한 줄 요약: VitePress와 GitHub Pages로 직접 만들고 운영하는 개인 기술 문서 사이트입니다. 문서 구조에 맞춰 사이드바를 자동으로 만들어 줍니다.
- 카드 이미지 (선택): `docs/public/images/projects/footprint/cover.jpg`

> 다른 사이드 프로젝트는 나중에 더하신다고 해서 칸을 두지 않았습니다. 더할 때 이 블록을 복사해 쓰면 됩니다.

---

## Career

### JaM2in (2022/07 — Present)

- 팀·직함: 응용 개발 팀
  > 직함도 함께 보이게 하려면 예: 응용 개발 팀 · 서버 개발자
- 설명: Arcus 캐시를 위한 AWS 기반 SaaS, Spring Session 라이브러리, 대규모 모니터링 시스템을 개발했습니다.
  > 제가 세 프로젝트를 보고 쓴 문장입니다. 맞게 고쳐 주세요.
- 스택: Spring · AWS · OpenTofu · VictoriaMetrics

### 경희대학교 (2018/03 — 2022/02)

- 학부: 컴퓨터공학부
- 설명: 학점 3.75 / 4.5
- 더 적을 것 (선택): 컴퓨터 공학의 기초가 되는 운영 체제, 자료 구조 등의 과목을 수강하였습니다. 졸업 프로젝트로 OpenCV와 Kinfu Camera 기반으로 카메라와 물체의 거리가 가까워질 때의 표면 텍스처에 대한 가중치를 증가시켜 카메라의 거리가 멀어져도 표면의 텍스처 디테일을 유지하도록 하는 방안을 연구했습니다.
- 링크: [https://github.com/oliviarla/Improving-Surface-Accuracy-Using-Kinfu](https://github.com/oliviarla/Improving-Surface-Accuracy-Using-Kinfu)
  > 예: 졸업 프로젝트, 수상, 동아리. 비우면 학점만 보입니다.

---

## About

- 소개 문단 1: 안녕하세요, 서버 개발자 김민경입니다. 분산 환경의 캐시 클러스터 운영을 위한 시스템 개발 및 사용성 증진을 위한 라이브러리 개발을 주로 해왔습니다.
- 소개 문단 2: 문제를 만나면 프레임워크 아래의 동작 원리까지 내려가 근본 원인을 파악하곤 합니다. 불가능한 것은 없다고 세뇌하고 다양한 것들을 도전하는 것을 좋아합니다.
  > 두 문단 모두 처음에 제가 넣은 임시 문구입니다. 맞게 고쳐 주세요.
- 주 스택 (필수): Java · Kotlin · Go · Spring
- 그 밖에 (필수):   Kubernetes · AWS · Kafka
- 사는 곳: Korea
- 프로필 사진 (선택): `docs/public/images/portrait.jpg`

---

## 그 밖에 고칠 문구 (선택)

바꾸고 싶은 것만 고쳐 주세요. 그대로 두면 지금 문구를 유지합니다.

- 히어로 한 줄 소개: 동작 원리를 끝까지 파고들어, 오래 버티는 시스템을 만드는 서버 개발자입니다.
- 히어로 작은 라벨: Server · Distributed Systems
- Interests (네 개, 이름과 한 줄 설명):
  - Distributed Systems: 복제, 합의, 장애 격리처럼 오래 버티는 시스템의 구조
  - JVM & Concurrency: 스레드와 메모리 모델, Netty 이벤트 루프의 동작 원리
  - Event Streaming: Kafka 위로 흐르는 데이터, 그리고 순서와 정합성
  - Software Architecture: DDD와 클린 아키텍처, 확장에 강한 구조 설계
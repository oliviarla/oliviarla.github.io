---
layout: portfolio
page: home
title: Minkyeong Kim — Server Engineer
titleTemplate: false
description: 분산 캐시 Arcus의 모니터링 시스템, 세션 라이브러리, SaaS를 만들어 온 서버 개발자 김민경의 포트폴리오
ogImage: /images/og/home.jpg # link preview: the top of the home page, 1200×630 (design/og/render.mjs)
search: false

hero:
  eyebrow: "( Portfolio )"
  kicker: Server · Distributed Systems
  title: Server Engineer
  lead: 분산 캐시 Arcus의 모니터링 시스템, 세션 라이브러리, SaaS를 만들어 온 서버 개발자입니다.

manifesto:
  label: "( 01 ) Manifesto"
  text: 보이지 않는 곳에서 오래 버티는 시스템부터 고객이 직접 쓰는 제품까지 만듭니다. 여러 선택지를 직접 비교해 보고, 상황에 맞는 구조를 고르는 일을 좋아합니다.

about:
  label: "( 02 ) About"
  title: About
  paragraphs:
    - 서버 개발자 김민경입니다. 2022년부터 JaM2in에서 분산 캐시 Arcus를 다루며, 캐시 클러스터를 운영하는 시스템과 개발자가 Arcus를 쉽게 쓰도록 돕는 라이브러리를 만들어 왔습니다.
    - 문제가 생기면 프레임워크 아래 동작 원리까지 내려가 근본 원인을 찾습니다. 해 보지 않은 일에도 먼저 부딪쳐 보는 편이라, 라이브러리에서 모니터링 인프라와 AWS 기반 웹 서비스까지 맡는 영역을 넓혀 왔습니다.
  facts:
    - { label: Role, value: Server Engineer }
    - { label: Based in, value: Korea }
    - { label: Main stack, value: Java · Kotlin · Go · Spring }
    - { label: Also, value: Kubernetes · AWS · Kafka }
  links:
    - { label: GitHub, href: "https://github.com/oliviarla" }
    - { label: LinkedIn, href: "https://www.linkedin.com/in/imoliviarla/" }
    - { label: Email, href: "mailto:imoliviarla@gmail.com" }

interests:
  label: "( 03 ) Interests"
  title: Fields of Curiosity
  intro: 요즘 가장 오래 붙잡고 있는 주제들입니다.
  items:
    - { name: Distributed Systems, desc: "복제, 합의, 장애 격리처럼 오래 버티는 시스템의 구조", shape: network }
    - { name: JVM & Concurrency, desc: "스레드와 메모리 모델, Netty 이벤트 루프의 동작 원리", shape: torus }
    - { name: Sustainable DB Operations, desc: "캐시 클러스터를 직접 운영하며 마주한 장애 복구, 지표 관측, 데이터 정합성", shape: cylinder }
    - { name: Software Architecture, desc: "DDD와 클린 아키텍처, 확장에 강한 구조 설계", shape: hexagon }

career:
  label: "( 04 ) Career"
  title: Experience
  # resumeUrl: /resume.pdf   # set to show "Download Résumé (PDF)"
  rows:
    - period: 2022/07 — Present
      org: JaM2in
      role: 응용 개발 팀
      desc: 분산 캐시 Arcus를 둘러싼 서버 개발을 맡고 있습니다. 대규모 모니터링 시스템, Spring Session 라이브러리, AWS 기반 SaaS를 설계하고 개발했습니다.
      stack: Spring · AWS · OpenTofu · VictoriaMetrics
    - period: 2018/03 — 2022/02
      org: 경희대학교
      role: 컴퓨터공학부
      desc:
        - 학점 3.75 / 4.5
        - 운영체제, 자료구조 등 컴퓨터공학의 기초 과목을 공부했습니다. 졸업 프로젝트에서는 OpenCV와 Kinfu로 물체를 3D 스캔할 때, 카메라가 물체에 가까울수록 표면 텍스처의 가중치를 높여 멀리서 찍어도 표면 디테일이 유지되도록 하는 방법을 연구했습니다.
      links:
        - { label: GitHub, href: "https://github.com/oliviarla/Improving-Surface-Accuracy-Using-Kinfu" }
      # stack is optional; a school row leaves it out

work:
  label: "( 05 ) Projects"
  title: Selected Work
  slugs: [arcus-saas, spring-session-data-arcus, monitoring-system]
---

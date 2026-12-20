---
layout: portfolio
page: home
title: Minkyeong Kim — Server Engineer
titleTemplate: false
description: 동작 원리를 끝까지 파고들어, 오래 버티는 시스템을 만드는 서버 개발자 김민경의 포트폴리오
search: false

hero:
  eyebrow: "( Portfolio )"
  kicker: Server · Distributed Systems
  title: Server Engineer
  lead: 동작 원리를 끝까지 파고들어, 오래 버티는 시스템을 만드는 서버 개발자입니다.

manifesto:
  label: "( 01 ) Manifesto"
  text: 보이지 않는 곳에서 오래 버티는 시스템부터 고객이 직접 쓰는 제품까지 만듭니다. 다양한 관점과 레퍼런스를 바탕으로 구조를 설계하는 일을 좋아합니다.

about:
  label: "( 02 ) About"
  title: About
  paragraphs:
    - 안녕하세요, 서버 개발자 김민경입니다. 분산 환경의 캐시 클러스터 운영을 위한 시스템 개발 및 사용성 증진을 위한 라이브러리 개발을 주로 해왔습니다.
    - 문제를 만나면 프레임워크 아래의 동작 원리까지 내려가 근본 원인을 파악하곤 합니다. 불가능한 것은 없다고 세뇌하고 다양한 것들을 도전하는 것을 좋아합니다.
  facts:
    - { label: Role, value: Server Engineer }
    - { label: Based in, value: Korea }
    - { label: Main stack, value: Java · Kotlin · Go · Spring }
    - { label: Also, value: Kubernetes · AWS · Kafka }
  links:
    - { label: GitHub, href: "https://github.com/oliviarla" }
    - { label: LinkedIn, href: "https://www.linkedin.com/in/imoliviarla/" }
    - { label: Email, href: "mailto:imoliviarla@gmail.com" }
  # portrait: /images/portrait.jpg   # 4:5 image; leave unset to show the placeholder box
  portraitAlt: 김민경 사진

interests:
  label: "( 03 ) Interests"
  title: Fields of Curiosity
  intro: 요즘 가장 오래 붙잡고 있는 주제들입니다. 각 주제의 학습 기록은 문서에서 이어서 볼 수 있어요.
  items:
    - { name: Distributed Systems, desc: "복제, 합의, 장애 격리처럼 오래 버티는 시스템의 구조", shape: sphere }
    - { name: JVM & Concurrency, desc: "스레드와 메모리 모델, Netty 이벤트 루프의 동작 원리", shape: torus }
    - { name: Event Streaming, desc: "Kafka 위로 흐르는 데이터, 그리고 순서와 정합성", shape: wave }
    - { name: Software Architecture, desc: "DDD와 클린 아키텍처, 확장에 강한 구조 설계", shape: lattice }

career:
  label: "( 04 ) Career"
  title: Experience
  # resumeUrl: /resume.pdf   # set to show "Download Résumé (PDF)"
  rows:
    - period: 2022/07 — Present
      org: JaM2in
      role: 응용 개발 팀
      desc: Arcus 캐시를 위한 AWS 기반 SaaS, Spring Session 라이브러리, 대규모 모니터링 시스템을 개발했습니다.
      stack: Spring · AWS · OpenTofu · VictoriaMetrics
    - period: 2018/03 — 2022/02
      org: 경희대학교
      role: 컴퓨터공학부
      desc:
        - 학점 3.75 / 4.5
        - 컴퓨터 공학의 기초가 되는 운영 체제, 자료 구조 등의 과목을 수강하였습니다. 졸업 프로젝트로 OpenCV와 Kinfu Camera 기반으로 카메라와 물체의 거리가 가까워질 때의 표면 텍스처에 대한 가중치를 증가시켜 카메라의 거리가 멀어져도 표면의 텍스처 디테일을 유지하도록 하는 방안을 연구했습니다.
      links:
        - { label: GitHub, href: "https://github.com/oliviarla/Improving-Surface-Accuracy-Using-Kinfu" }
      # stack is optional; a school row leaves it out

work:
  label: "( 05 ) Projects"
  title: Selected Work
  slugs: [arcus-saas, spring-session-data-arcus, monitoring-system]
---

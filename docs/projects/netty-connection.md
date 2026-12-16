---
layout: portfolio
page: project
title: Netty 기반 커넥션 관리 개선
titleTemplate: ":title — Minkyeong Kim"
description: 이벤트 루프와 커넥션 풀의 동작을 분석해, 트래픽이 몰릴 때 생기던 지연 원인을 찾아 고친 프로젝트입니다.
search: false

category: Server
period: 20XX
role: 분석 · 개선
team: "[팀 구성]"
stack: [Java, Netty]
summary: 이벤트 루프와 커넥션 풀의 동작을 분석해, 트래픽이 몰릴 때 생기던 지연 원인을 찾아 고친 프로젝트입니다.
links: []
order: 3
---

## 01 Context

[이 프로젝트를 시작하게 된 배경. 서비스 상황과 당시 시스템 구조를 짧게 설명합니다.]

## 02 Problem

[무엇이 문제였는지. 장애 사례나 병목 지점을 구체적으로 적습니다.]

## 03 Approach

[검토한 대안들과 최종 선택의 이유. 아키텍처 다이어그램이 들어갈 자리입니다.] 예: `EventLoopGroup` 스레드 수 조정.

```java
// [핵심 코드 스니펫이 들어갈 자리]
bootstrap.option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 3_000).option(ChannelOption.SO_KEEPALIVE, true);
```

## 04 Outcome

[결과와 변화. 측정한 수치가 있다면 전후를 비교해 적습니다.]

## 05 Learnings

[다시 한다면 다르게 할 점, 그리고 관련해서 정리한 문서 링크.]

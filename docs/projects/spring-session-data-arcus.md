---
layout: portfolio
page: project
title: Spring Session Data Arcus
titleTemplate: ":title — Minkyeong Kim"
description: Arcus를 세션 저장소로 사용하는 Spring Session 라이브러리를 개발했습니다.
search: false

category: Server
period: 2023/10 — Present
role: 설계 및 개발
stack: [Spring Session, Spring Boot, Java]
summary: Arcus를 세션 저장소로 사용하는 Spring Session 라이브러리를 개발했습니다.
links:
  - { label: GitHub, href: "https://github.com/jam2in/spring-session-arcus" }
order: 2
---

## 01 Context

Arcus를 세션 저장소로 사용할 수 있는 Spring Session 라이브러리를 개발했습니다. 이를 통해 Arcus 캐시 클러스터와 인증 시스템을 쉽게 통합할 수 있습니다.

## 02 Problem

인메모리 캐시는 보통 새로운 데이터를 추가할 때 용량이 부족하면 오래되거나 자주 접근되지 않는 값을 자동으로 제거하는 경우가 있습니다. 이로 인해 세션 데이터와 인덱스 데이터 중 하나가 의도치 않게 제거되면 데이터 불일치가 발생할 수 있었습니다. 불일치가 발생하면 인덱스 조회 시 실제로 없는 세션이 보일 수도 있고 반대로 실제로 있는 세션이 인덱스에서 보이지 않게 됩니다. 불일치를 완벽히 막을 수는 없으나 인덱스 데이터를 조회할 때 실제 없는 세션은 제거하도록 했습니다.

## 03 Approach

어노테이션 기반 세션 활성화, AutoConfiguration 설정 기능을 구현하여 사용자 편의성을 증진시켰습니다.

세션 인덱스 기능을 구현하면서 데이터 불일치 상황에 대해 Lazy-Consistent하게 처리했으며, 세션이 추가되거나 제거될 때 인덱스 데이터의 만료 시간을 갱신시켜 stale data가 남지 않도록 하였습니다.

## 04 Outcome

[결과와 변화. 예: 사용처, 배포 형태, 측정한 수치.]

## 05 Learnings

[다시 한다면 다르게 할 점, 그리고 관련해서 정리한 문서 링크.]

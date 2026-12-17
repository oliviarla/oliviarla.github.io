---
layout: portfolio
page: project
title: Spring Session Data Arcus
titleTemplate: ":title — Minkyeong Kim"
description: Arcus를 세션 저장소로 사용하는 Spring Session 구현체를 개발했습니다.
search: false

category: Server
period: 20XX — 20XX
role: 개발
team: "[팀 구성]"
stack: [Spring Session, Spring Boot, Arcus]
summary: Arcus를 세션 저장소로 사용하는 Spring Session 구현체를 개발했습니다.
links: []
order: 2
---

## 01 Context

Arcus를 세션 저장소로 사용하는 Spring Session 구현체를 개발했습니다.

## 02 Problem

[풀어야 했던 문제. 예: 세션에 인덱스를 걸 때 세션 데이터와 인덱스 데이터가 어떻게 어긋날 수 있었는지.]

## 03 Approach

어노테이션 기반 세션 활성화, AutoConfiguration 설정 기능을 구현하여 사용자 편의성을 증진시켰습니다.

세션에 인덱스 거는 기능을 제공하기 위해 데이터 불일치 상황을 Lazy-Consistent 하게 처리했으며, 세션이 추가되거나 제거될 때 인덱스 데이터의 만료 시간을 갱신시켜 stale data가 남지 않도록 하였습니다.

## 04 Outcome

[결과와 변화. 예: 사용처, 배포 형태, 측정한 수치.]

## 05 Learnings

[다시 한다면 다르게 할 점, 그리고 관련해서 정리한 문서 링크.]

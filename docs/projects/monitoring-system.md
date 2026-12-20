---
layout: portfolio
page: project
title: Monitoring System
titleTemplate: ":title — Minkyeong Kim"
description: Arcus 캐시 시스템의 고객사인 네이버, 라인플러스의 대규모 데이터를 안정적으로 수집하는 모니터링 시스템을 설계하고 구현했습니다.
search: false

category: Infra
period: 2022/07 — Present
role: 기능 설계 · 구현
stack: [VictoriaMetrics, Promxy, vmalert, Alertmanager, Grafana]
summary: Arcus 캐시 시스템의 고객사인 네이버, 라인플러스의 대규모 데이터를 안정적으로 수집하는 모니터링 시스템을 설계하고 구현했습니다.
links: []
order: 3
screenshot:
  src: /images/projects/monitoring-system/dashboard.png
  alt: Arcus와 ZooKeeper 노드 상태, CPU · 네트워크 · 메모리 · 아이템 수 · 연산 수 · 히트율 그래프를 보여 주는 Grafana 대시보드
---

## 01 Context

기존에 Arcus 모니터링 시스템을 개발하고 있었지만 수많은 캐시 프로세스들과 장비들의 데이터를 짧은 간격으로 수집하다보니 폭발적인 디스크 용량 증가로 인해 장기 데이터를 보관하는 것이 어려웠습니다. 샘플 당 용량을 줄이고 실제 운영에서 사용하며 부족한 부분들을 보완했습니다.

## 02 Problem

[풀어야 했던 문제. 예: 기존 Prometheus 기반 구성에서 다운샘플링과 압축이 왜 필요했는지.]

## 03 Approach

모니터링 시스템을 다음 구성 요소로 설계하고 구현했습니다.

- Custom Exporter
- VictoriaMetrics
- Promxy
- vmalert
- Alertmanager
- Grafana

다운샘플링 기능 구현과 효율적인 압축 기능을 위해 Prometheus에서 VictoriaMetrics 기반으로 옮겼습니다.

## 04 Outcome

네이버, 라인플러스의 대규모 데이터도 수집 가능한 것을 직접 운영하면서 확인했습니다. 디스크 사용량을 기존 대비 70% 감소시켰으며, 넓은 기간 조회 시 대량의 데이터 조회 및 계산으로 인해 timeout 에러가 발생하던 현상을 해결했습니다.

## 05 Learnings

처음부터 VictoriaMetrics를 골라 사용하는 것이 아니라 다양한 시계열 DB 시스템을 직접 비교하고 현재 구조와 니즈에 적합한 방식을 고르며, 단순히 많은 기업들이 채택한 기술이 아니라 상황에 맞는 기술을 선택해 시스템을 구성하는 것이 중요하다는 것을 배웠습니다.

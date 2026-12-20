---
layout: portfolio
page: project
title: Monitoring System
titleTemplate: ":title — Minkyeong Kim"
description: Arcus를 운영 중인 네이버, 라인플러스의 대규모 데이터도 안정적으로 수집하는 모니터링 시스템을 설계하고 구현했습니다.
search: false

category: Infra
period: 20XX — 20XX
role: 설계 · 구현
stack: [VictoriaMetrics, Promxy, vmalert, Alertmanager, Grafana]
summary: Arcus를 운영 중인 네이버, 라인플러스의 대규모 데이터도 안정적으로 수집하는 모니터링 시스템을 설계하고 구현했습니다.
links: []
order: 3
screenshot:
  src: /images/projects/monitoring-system/dashboard.png
  alt: Arcus와 ZooKeeper 노드 상태, CPU · 네트워크 · 메모리 · 아이템 수 · 연산 수 · 히트율 그래프를 보여 주는 Grafana 대시보드
---

## 01 Context

Arcus를 운영 중인 네이버, 라인플러스의 대규모 데이터를 수집할 모니터링 시스템이 필요했습니다.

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

네이버, 라인플러스의 대규모 데이터도 안정적으로 수집하도록 했고, 디스크 사용량을 기존 대비 70% 감소시켰습니다.

## 05 Learnings

[다시 한다면 다르게 할 점, 그리고 관련해서 정리한 문서 링크.]

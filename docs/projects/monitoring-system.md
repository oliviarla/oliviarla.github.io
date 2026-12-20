---
layout: portfolio
page: project
title: Monitoring System
titleTemplate: ":title — Minkyeong Kim"
description: Arcus 고객사인 네이버, 라인플러스의 대규모 캐시 지표를 수집하는 모니터링 시스템입니다. 저장소를 VictoriaMetrics로 옮겨 디스크 사용량을 70% 줄였습니다.
search: false

category: Infra
period: 2022/07 — Present
role: 기능 설계 · 구현
stack: [VictoriaMetrics, Promxy, vmalert, Alertmanager, Grafana]
summary: Arcus 고객사인 네이버, 라인플러스의 대규모 캐시 지표를 수집하는 모니터링 시스템입니다. 저장소를 VictoriaMetrics로 옮겨 디스크 사용량을 70% 줄였습니다.
links: []
order: 3
cover: /images/projects/monitoring-system/cover.jpg # 1600×1200, made from design/covers/monitoring-system.html
screenshot:
  src: /images/projects/monitoring-system/dashboard.png
  alt: Arcus와 ZooKeeper 노드 상태, CPU · 네트워크 · 메모리 · 아이템 수 · 연산 수 · 히트율 그래프를 보여 주는 Grafana 대시보드
---

## 01 Context

Arcus 모니터링 시스템은 수많은 캐시 프로세스와 장비의 지표를 짧은 간격으로 수집합니다. 그만큼 디스크 사용량이 빠르게 늘어나 장기 데이터를 보관하기 어려웠습니다.

## 02 Problem

[풀어야 했던 문제. 예: 기존 Prometheus 기반 구성에서 다운샘플링과 압축이 왜 필요했는지.]

## 03 Approach

다운샘플링과 효율적인 압축을 위해 저장소를 Prometheus에서 VictoriaMetrics로 옮기고, 다음 구성으로 설계하고 구현했습니다.

- **Custom Exporter:** Arcus 캐시와 장비의 지표를 내보냅니다.
- **VictoriaMetrics:** 지표를 압축해 저장하고 다운샘플링합니다.
- **Promxy:** 여러 VictoriaMetrics를 하나처럼 조회합니다.
- **vmalert, Alertmanager:** 알림 규칙을 평가하고 알림을 보냅니다.
- **Grafana:** 지표를 대시보드로 보여 줍니다.

샘플당 저장 용량을 줄이고, 실제 운영에 쓰면서 부족한 부분을 계속 보완했습니다.

## 04 Outcome

- 네이버, 라인플러스 규모의 데이터도 문제없이 수집되는 것을 직접 운영하며 확인했습니다.
- 디스크 사용량을 기존 대비 70% 줄였습니다.
- 긴 기간을 조회할 때 데이터를 많이 읽고 계산하느라 생기던 timeout 오류를 해결했습니다.

## 05 Learnings

VictoriaMetrics를 처음부터 정답으로 두기보다, 여러 시계열 DB를 직접 비교해 지금 구조와 요구에 맞는 것을 고르는 과정이 중요하다는 것을 배웠습니다. 기준은 많은 기업이 쓰는 기술이 아니라, 우리 상황에 맞는 기술입니다.

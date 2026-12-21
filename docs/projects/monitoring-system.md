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
coverLight: /images/projects/monitoring-system/cover-light.jpg # silver laptop on the light panel; the screen stays the real dashboard
screenshot:
  src: /images/projects/monitoring-system/dashboard.png
  alt: Arcus와 ZooKeeper 노드 상태, CPU · 네트워크 · 메모리 · 아이템 수 · 연산 수 · 히트율 그래프를 보여 주는 Grafana 대시보드
---

## Context

Arcus 고객사인 네이버, 라인플러스의 수많은 캐시 프로세스와 장비 지표를 짧은 간격으로 수집하는 모니터링 시스템입니다. 수집부터 저장, 조회, 알림까지 다음 구성으로 설계하고 구현했습니다.

- **Custom Exporter:** Arcus 캐시와 장비의 지표를 내보냅니다.
- **VictoriaMetrics:** 지표를 압축해 저장하고 다운샘플링합니다.
- **Promxy:** 여러 VictoriaMetrics를 하나처럼 조회합니다.
- **vmalert, Alertmanager:** 알림 규칙을 평가하고 알림을 보냅니다.
- **Grafana:** 지표를 대시보드로 보여 줍니다.

## Challenges

### 늘어나는 디스크와 긴 기간 조회의 timeout

#### Problem

기존에는 Prometheus 단일 서버에 지표를 보관했습니다. 지표를 짧은 간격으로 수집하는 만큼 디스크 사용량이 빠르게 늘어나 장기 데이터를 보관하기 어려웠고, 긴 기간을 조회하면 데이터를 많이 읽고 계산하느라 timeout 오류가 났습니다.

#### Approach

여러 시계열 DB를 직접 비교한 뒤, 다운샘플링과 효율적인 압축을 위해 저장소를 Prometheus에서 VictoriaMetrics로 옮겼습니다. 많은 기업이 쓰는 기술보다 지금 구조와 요구에 맞는 기술을 기준으로 골랐습니다. 샘플당 저장 용량도 줄였습니다.

#### Result

- 디스크 사용량을 기존 대비 70% 줄였습니다.
- 긴 기간을 조회할 때 생기던 timeout 오류를 해결했습니다.
- 네이버, 라인플러스 규모의 데이터도 문제없이 수집되는 것을 직접 운영하며 확인했습니다.

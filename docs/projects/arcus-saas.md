---
layout: portfolio
page: project
title: SaaS for Arcus Cache with AWS
titleTemplate: ":title — Minkyeong Kim"
description: 사용자가 웹에서 직접 Arcus 캐시 클러스터를 만들고 관리하는 AWS 기반 SaaS입니다. 설계부터 구현까지 이끌고 있습니다.
search: false

category: Web Service
period: 2026/02 — Present
role: 설계 · 구현 리드
stack: [Spring Boot, Kotlin, OpenTofu, Next.js, AWS Lambda]
summary: 사용자가 웹에서 직접 Arcus 캐시 클러스터를 만들고 관리하는 AWS 기반 SaaS입니다. 설계부터 구현까지 이끌고 있습니다.
links: []
order: 1
cover: /images/projects/arcus-saas/cover.jpg # 1600×1200, made from design/covers/arcus-saas.html
coverLight: /images/projects/arcus-saas/cover-light.jpg # the same diagram in light colours (render.mjs)
diagram: # shown under the case-study title, 2400×1200, made from design/covers/arcus-saas.html (render.mjs)
  src: /images/projects/arcus-saas/diagram.jpg
  srcLight: /images/projects/arcus-saas/diagram-light.jpg
  alt: 웹 콘솔에서 클러스터를 만들면 작업 큐(API 서버)와 OpenTofu apply를 거쳐 AWS VPC 안의 EC2 세 대에 Arcus가 올라가는 구성도
---

## Context

사용자가 웹에서 직접 Arcus 캐시 클러스터를 만들고 관리하는 SaaS입니다. 기존의 온프레미스 계약 방식과 달리, 필요한 만큼 작게 시작해 자유롭게 쓸 수 있습니다. 설계와 코드 작성은 Orca와 Claude Code를 활용해 진행했습니다.

## Challenges

### 인스턴스가 바뀌어도 스스로 복구되는 클러스터

#### Problem

캐시 클러스터는 여러 EC2 인스턴스 위에서 돌아갑니다. 인스턴스가 중지되거나 재시작되면 그 위의 캐시 프로세스도 함께 내려갈 수 있었고, 사람이 매번 개입하지 않아도 스스로 복구되는 구조가 필요했습니다.

#### Approach

- **프로세스 복구:** 프로세스는 Systemd(enable)로 띄워 자동으로 다시 시작되게 하고, 여러 번 연속으로 실패하면 사내로 알림이 오게 했습니다.
- **인스턴스 교체 감지:** 리전 단위로 EC2 인스턴스 목록을 짧은 주기로 조회해 이전 목록과 비교합니다. 인스턴스가 바뀌면 기존 인스턴스의 설정 파일을 새 인스턴스로 옮기고 Systemd로 다시 띄웁니다.

### 클러스터 생성과 운영 자동화

#### Problem

사용자가 웹에서 클러스터를 만들면, AWS 리소스 생성부터 캐시 프로세스 배치까지 사람 손을 거치지 않고 끝나야 했습니다.

#### Approach

- **자원 배치 자동화:** OpenTofu로 AWS 리소스와 캐시 프로세스 배치를 코드로 관리해, 클러스터 생성과 운영을 자동화했습니다.
- **요청 처리:** 백엔드 서버가 모든 요청 흐름을 맡도록 작업 큐와 스레드를 직접 구현했습니다.

### 소규모 고객의 인프라 비용

#### Problem

고객마다 VPC를 따로 두면, 작은 클러스터를 쓰는 고객이 많아질수록 인프라 비용이 부담이 됐습니다.

#### Approach

사용자끼리 VPC를 공유하는 플랜을 만들어, 소규모 고객이 많을 때 인프라 비용을 줄일 수 있게 했습니다.

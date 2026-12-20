---
layout: portfolio
page: project
title: SaaS for Arcus Cache with AWS
titleTemplate: ":title — Minkyeong Kim"
description: 사용자가 캐시 클러스터를 생성 및 관리할 수 있는 SaaS 웹서비스를 개발했습니다.
search: false

category: Web Service
period: 2026/02 — Present
role: 설계 · 구현 리드
stack: [Spring Boot, Kotlin, OpenTofu, Next.js, AWS Lambda]
summary: 사용자가 캐시 클러스터를 생성 및 관리할 수 있는 SaaS 웹서비스를 개발했습니다.
links: []
order: 1
---

## 01 Context

사용자가 캐시 클러스터를 생성 및 관리할 수 있는 SaaS 웹서비스를 개발했습니다. 온프레미스 계약 기반의 상품 제공보다 자유롭고 소규모로 사용할 수 있다는 장점이 있습니다.

## 02 Problem

EC2 인스턴스가 중지되거나 재구동 되었을 때 캐시 클러스터에 속한 프로세스가 다운되는 문제가 발생할 수 있었습니다. 이를 자동으로 대응하기 위해 프로세스 자체는 Systemd enable로 구동하되 여러 번 반복 실패하는 경우 사내로 알림이 오도록 했습니다. 인스턴스 자체에 문제가 있는 경우를 감지하기 위해 짧은 주기로 리전 단위에서 전체 EC2 인스턴스 목록을 조회하고 현재의 인스턴스 목록과 비교했습니다. 이후 인스턴스 변화가 감지되면 기존 인스턴스가 갖던 설정 파일을 새 인스턴스로 옮기고 Systemd enable로 구동하도록 했습니다.

## 03 Approach

Orca, Claude Code 기반으로 전체적인 설계 및 코드 작성을 진행하였습니다. AWS 클라우드에 자동으로 리소스와 프로세스를 배치하고 운영할 수 있도록 OpenTofu를 활용하고 백엔드 서버에서 모든 요청 흐름을 담당하도록 작업 큐와 스레드를 직접 구현했습니다.

## 04 Outcome

사용자 간 VPC를 공유하여 소규모 고객이 많을 때 비용 절감이 되는 플랜을 개발했습니다.

## 05 Learnings

[다시 한다면 다르게 할 점, 그리고 관련해서 정리한 문서 링크.]

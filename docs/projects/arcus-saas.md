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

사용자가 캐시 클러스터를 생성 및 관리할 수 있는 SaaS 웹서비스를 개발했습니다.

## 02 Problem

EC2 인스턴스가 중지되거나 재구동 되었을 때 캐시 클러스터에 속한 프로세스가 다운되는 문제가 발생할 수 있었습니다. 이를 자동으로 대응하기 위해 프로세스 자체는 Systemd enable로 구동하되 여러 번 반복 실패하는 경우 사내로 알림이 오도록 했습니다. 인스턴스 자체에 문제가 있는 경우를 감지하기 위해 짧은 주기로 리전 단위에서 전체 EC2 인스턴스 목록을 조회하고 현재의 인스턴스 목록과 비교했습니다. 이후 인스턴스 변화가 감지되면 기존 인스턴스가 갖던 설정 파일을 새 인스턴스로 옮기고 Systemd enable로 구동하도록 했습니다.

## 03 Approach

AWS 클라우드에 자동으로 리소스와 프로세스를 배치하고 운영할 수 있도록 OpenTofu를 활용하고 작업 큐와 스레드를 직접 구현했습니다.

Claude Code, Orca 기반으로 Next.js 기반 프론트엔드 구성을 함께 진행하였습니다.

## 04 Outcome

VPC를 효율적으로 사용자 간 공유하는 플랜을 먼저 개발했고, AWS 리소스 프로비저닝에 영향을 많이 받는 클러스터 생성 시간을 5분 이상 줄였습니다.

## 05 Learnings

[다시 한다면 다르게 할 점, 그리고 관련해서 정리한 문서 링크.]

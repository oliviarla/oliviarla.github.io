---
layout: portfolio
page: project
title: Spring Session Data Arcus
titleTemplate: ":title — Minkyeong Kim"
description: Arcus를 Spring Session의 세션 저장소로 쓸 수 있게 해 주는 라이브러리입니다. 캐시가 데이터를 지워 생기는 세션 인덱스 불일치를 조회 시점에 바로잡도록 설계했습니다.
search: false

category: Server
period: 2023/10 — Present
role: 설계 및 개발
stack: [Spring Session, Spring Boot, Java]
summary: Arcus를 Spring Session의 세션 저장소로 쓸 수 있게 해 주는 라이브러리입니다. 캐시가 데이터를 지워 생기는 세션 인덱스 불일치를 조회 시점에 바로잡도록 설계했습니다.
links:
  - { label: GitHub, href: "https://github.com/jam2in/spring-session-arcus" }
order: 2
cover: /images/projects/spring-session-data-arcus/cover.jpg # 1600×1200, made from design/covers/spring-session-data-arcus.html
coverLight: /images/projects/spring-session-data-arcus/cover-light.jpg # the same diagram in light colours (render.mjs)
diagram: # shown under the case-study title, 2400×1200, made from design/covers/spring-session-data-arcus.html (render.mjs)
  src: /images/projects/spring-session-data-arcus/diagram.jpg
  srcLight: /images/projects/spring-session-data-arcus/diagram-light.jpg
  alt: Spring Boot 앱이 Spring Session으로 Arcus 캐시 클러스터에 세션을 저장하고 찾으며, 캐시에서 지워진 세션은 조회할 때 사용자 인덱스에서도 지워지는 구성도
---

## Context

Arcus를 Spring Session의 세션 저장소로 쓸 수 있게 해 주는 라이브러리를 설계하고 개발했습니다. 인증 시스템의 세션을 Arcus 캐시 클러스터에 쉽게 저장할 수 있습니다.

## Challenges

### 캐시가 지운 데이터 때문에 어긋나는 세션 인덱스

#### Problem

인메모리 캐시는 공간이 부족하면 오래되었거나 자주 쓰이지 않는 데이터를 자동으로 지웁니다. 이때 세션 데이터와 인덱스 데이터 중 하나만 지워지면 둘이 어긋납니다. 인덱스에는 있는데 실제로는 없는 세션이 보이거나, 반대로 실제로 있는 세션이 인덱스에서 빠질 수 있었습니다.

#### Approach

- **Lazy-Consistent 인덱스:** 불일치를 완전히 막을 수는 없어서, 조회할 때 바로잡는 방식을 택했습니다. 인덱스를 조회하면서 실제로 없는 세션은 인덱스에서 지웁니다.
- **오래된 데이터 정리:** 세션이 추가되거나 삭제될 때마다 인덱스 데이터의 만료 시간을 갱신해, stale data가 남지 않게 했습니다.

### 설정 몇 줄로 끝나는 도입

#### Problem

Spring Session을 쓰던 서비스가 코드를 거의 고치지 않고 저장소만 Arcus로 바꿀 수 있어야 했습니다.

#### Approach

어노테이션으로 세션 저장소를 켜고, Spring Boot AutoConfiguration으로 설정을 자동화했습니다.

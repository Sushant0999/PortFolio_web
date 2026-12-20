---
tenure: netsmartz-se
name: CareerForcePro — AI Hiring Automation Platform
layer: decision
summary: Spring Cloud microservices with RabbitMQ, Redis, Cal.com scheduling, and LiveKit/Agora video interviews across 10,000+ profiles.
impact: -80% screening · -65% scheduling
tech: [Spring Cloud, RabbitMQ, Redis, PostgreSQL, Cal.com, LiveKit / Agora]
order: 1
---

## 1. One-line summary

CareerForcePro is an AI hiring automation platform built on Spring Cloud microservices that automates candidate matching, interview scheduling, and live video interviews across **10,000+ profiles at 99.9% uptime**.

## 2. Problem

Recruiters spent excessive manual time screening incoming resumes and coordinating interview slots across candidates and panels—creating slow hiring cycles and high operational overhead.

## 3. My role

I worked as a **Backend Software Engineer**, building and maintaining:
- **Spring Cloud Microservices**
- **Asynchronous Screening Pipelines** (`RabbitMQ`)
- **Profile & Session Caching** (`Redis`)
- **Scheduling & Video Interview Integrations** (`Cal.com`, `LiveKit`, `Agora SDK`)

## 4. Architecture, in plain flow

### A. Core microservices & cache flow
Recruiter and candidate clients route through **Spring Cloud** microservices backed by **PostgreSQL** for durable storage and **Redis** for low-latency profile and session lookups.

### B. Async candidate-matching flow
**RabbitMQ** decouples heavy resume-matching and notification workloads so user-facing APIs stay responsive under burst load.

### C. Scheduling & live video flow
**Cal.com** automates interview slot booking without manual back-and-forth, while **LiveKit** and **Agora SDK** power real-time video interview rooms.

```flow
main: Recruiter / Candidate UI -> Spring Cloud Microservices -> PostgreSQL
side: Redis Cache, RabbitMQ Broker, Cal.com Scheduling, LiveKit / Agora SDK
output: 99.9% Uptime · 10,000+ Profiles
```

## 5. Key decisions (why?)

- **Spring Cloud microservices**: Isolating candidate matching, scheduling, and interview services allowed independent scaling as profiles passed 10,000+.
- **RabbitMQ + Redis**: RabbitMQ absorbed asynchronous matching workloads smoothly while Redis offloaded frequent profile reads from PostgreSQL.
- **Cal.com + LiveKit / Agora**: Integrating specialized scheduling and WebRTC providers delivered reliable calendar sync and video interviews faster than custom media infrastructure.

## 6. A challenge I solved

- **Problem**: High-volume resume screening and multi-party interview coordination created heavy synchronous load and manual scheduling overhead.
- **Action**: Decoupled matching pipelines with **RabbitMQ**, cached hot lookups in **Redis**, and integrated **Cal.com** for automated self-service interview scheduling.
- **Result**: Cut resume screening effort by **80%** and scheduling overhead by **65%**, sustaining **99.9% uptime**.

## 7. Result

- Reduced manual resume screening by **80%**.
- Reduced interview scheduling overhead by **65%** via Cal.com integration.
- Maintained **99.9% uptime** across **10,000+ candidate profiles** with LiveKit/Agora video interviews.

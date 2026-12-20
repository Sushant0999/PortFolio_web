---
tenure: netsmartz-se
name: Enterprise Workflow Hub, SQL Tuning & CI/CD
layer: signal
summary: Spring Boot webhook integrations (Jira, GitLab, SharePoint, MS Teams), SQL indexing optimization, and Jenkins + Docker CI/CD pipelines.
impact: -20% API latency · -30% deploy time
tech: [Spring Boot, MySQL / PostgreSQL, Jira & GitLab, MS Teams, Jenkins & Docker]
order: 2
---

## 1. One-line summary

A suite of Java Spring Boot enterprise workflow modules, cross-tool REST webhook integrations, SQL query optimizations, and Jenkins + Docker CI/CD pipelines accelerating Agile delivery at Netsmartz.

## 2. Problem

Internal engineering workflows were fragmented across **Jira**, **GitLab**, **SharePoint**, and **Microsoft Teams**. Meanwhile, unindexed SQL queries slowed API responses and multi-step manual deployments slowed sprint releases.

## 3. My role

I worked as a **Software Engineer** owning Agile backend sprint delivery across:
- **Enterprise Workflow Spring Boot Modules**
- **Cross-Tool REST & Webhook Integrations** (`Jira`, `GitLab`, `SharePoint`, `MS Teams`)
- **MySQL & PostgreSQL Performance Tuning**
- **Jenkins + Docker CI/CD Pipelines**

## 4. Architecture, in plain flow

### A. Webhook & workflow automation flow
Event triggers from **Jira** and **GitLab** hit Spring Boot REST webhook endpoints, which process workflow rules and synchronize updates to **SharePoint** and **Microsoft Teams**.

### B. SQL query & indexing optimization flow
Analyzed slow execution plans and added targeted relational indexes across **MySQL** and **PostgreSQL** schemas to eliminate full-table scans on high-traffic endpoints.

### C. Containerized CI/CD release flow
Code commits trigger **Jenkins** pipelines that run tests, build **Docker** images, and deploy containerized Spring Boot services consistently.

```flow
main: Jira / GitLab Webhooks -> Spring Boot Workflow APIs -> MySQL / PostgreSQL (Indexed)
side: SharePoint & MS Teams APIs, Jenkins + Docker CI/CD
output: -20% API Latency · -30% Deploy Time
```

## 5. Key decisions (why?)

- **Webhook-driven integrations over polling**: Reacting to Jira and GitLab REST webhooks eliminated unnecessary polling traffic and kept Teams/SharePoint updates near real-time.
- **Database indexing at the schema layer**: Fixing slow SQL plans and missing indexes directly in MySQL and PostgreSQL delivered consistent latency gains without cache invalidation complexity.
- **Containerized Jenkins pipelines**: Packaging builds in Docker removed environment drift and accelerated sprint releases.

## 6. A challenge I solved

- **Problem**: Growing enterprise workflow tables degraded API response times, while manual deployment steps slowed down sprint releases.
- **Action**: Profiled slow MySQL/PostgreSQL queries to add targeted indexing and streamlined containerized build/deploy stages in Jenkins and Docker.
- **Result**: Reduced API response time by **20%** and cut deployment time by **30%**.

## 7. Result

- Reduced API response time by **20%** across MySQL and PostgreSQL.
- Cut deployment time by **30%** via streamlined Jenkins + Docker CI/CD pipelines.
- Unified enterprise automation across Jira, GitLab, SharePoint, and Microsoft Teams.

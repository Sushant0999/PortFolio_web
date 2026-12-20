---
tenure: netsmartz-jse
name: MISSMARTZ — Workforce & Compliance System
layer: system
summary: Workforce management backend tracking employee training, certificates, and compliance across 1,200+ users with Spring Batch MIS reporting and Power BI dashboards.
impact: 1,200+ users · Hours → Minutes
tech: [Spring Boot, Spring Batch, MySQL, Power BI, Jira / SharePoint / Teams]
order: 1
---

## 1. One-line summary

MISSMARTZ is a workforce management system at Netsmartz that tracks employee training, issues certificates, and automates compliance. It is used by **1,200+ users across different regions**.

## 2. Problem

Before this, training records, certificates, and compliance checks were handled manually in spreadsheets and across separate tools. Management Information System (MIS) reports took hours to prepare, and when someone was non-compliant, follow-up depended on people remembering to raise it.

The goal was to automate this end-to-end so the data stayed accurate, reports ran quickly, and nothing slipped through.

## 3. My role

I worked as a **Backend Developer** on this system. I built the REST APIs and Spring Boot services for:
- **Training Tracking**
- **Certificate Generation**
- **Compliance Automation**

I also automated MIS reporting workflows with Spring Batch and integrated external tools including **Jira**, **SharePoint**, **Microsoft Teams**, and **Power BI**.

## 4. Architecture, in plain flow

### A. Main application flow
The ReactJS frontend calls our Spring Boot REST APIs. The service layer applies business rules—such as training completion checks and certificate eligibility—and Spring Data JPA saves everything to **MySQL**.

### B. Reporting flow (Spring Batch)
For Management Information System (MIS) reports, I used **Spring Batch with SQL**. A scheduled job reads the data, processes it in chunks, and generates the report. What used to take hours now finishes in minutes.

### C. Integration flow
- **Jira**: When an employee is non-compliant, a ticket is created automatically.
- **SharePoint**: Training documents and generated certificates are stored and shared via SharePoint APIs.
- **Microsoft Teams**: Automated compliance notifications and alerts are delivered to stakeholders.
- **Power BI**: Reads the reporting data to power real-time audit dashboards.

```flow
main: Frontend (ReactJS) -> Spring Boot REST APIs -> MySQL (Spring Data JPA)
side: Spring Batch Jobs, Jira (Non-Compliance Tickets), SharePoint (Docs & Certificates), MS Teams (Alerts)
output: Power BI (Audit Dashboards)
```

## 5. Key decisions (why?)

- **Spring Batch**: Suits large, repeated data processing with chunk processing, scheduling, and restart-on-failure. A plain loop inside a service would be much harder to maintain and recover.
- **REST APIs for integrations**: Jira, SharePoint, and Microsoft Teams all expose REST APIs, so dedicated REST clients fit naturally into our Spring Boot service layer.
- **Layered Spring Boot design**: Separating controllers, services, and repositories keeps business rules testable and easy to evolve.

## 6. A challenge I solved

- **Problem**: Generating recurring MIS compliance reports across 1,200+ users was slow on large datasets, and automated non-compliance checks needed to avoid creating duplicate Jira tickets across runs.
- **Action**: Tuned Spring Batch chunk sizes with optimized SQL aggregations and added pre-creation verification before dispatching Jira non-compliance tickets.
- **Result**: Manual reporting dropped from **hours to minutes**, and non-compliance tracking became consistent and auditable.

## 7. Result

- Used by **1,200+ users** across multiple regions.
- Manual MIS reporting reduced from **hours to minutes**.
- Automated non-compliance Jira ticket creation with **Power BI** audit dashboards.

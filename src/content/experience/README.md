# Production Experience Projects (Modular Markdown)

Every `.md` file in this folder is **auto-loaded** into the **Production Experience** section (`src/components/Experience.tsx`).
You can add, edit, reorder, hide, or delete projects right here without touching TypeScript files.

## How to Add a New Project
Create `src/content/experience/<project-id>.md` with frontmatter + your case study:

```md
---
tenure: netsmartz-se
name: My Project Title
layer: system
summary: Short 1–2 line summary shown on the Production Experience card.
impact: -30% latency
tech: [Java, Spring Boot, PostgreSQL]
order: 1
hidden: false
---

## 1. One-line summary
...
```

## Valid `tenure` IDs (defined in `src/content/experience/tenures.json`)
- `ldt-technology` — LDT Technology (Java Developer)
- `netsmartz-se` — Netsmartz IT Solutions (Software Engineer)
- `netsmartz-jse` — Netsmartz IT Solutions (Junior Software Engineer)
- `netsmartz-intern` — Netsmartz Academy (Software Engineer Intern)

## Valid `layer` Values
`signal` · `decision` · `system` · `trust`

## Visual Flow Diagrams Inside Markdown
Use a fenced ```` ```flow ```` block:
```flow
main: Frontend -> Spring Boot -> MySQL
side: Spring Batch, Jira, SharePoint, MS Teams
output: Power BI Audit Dashboards
```

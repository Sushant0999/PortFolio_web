# Featured & GitHub Project Case Studies (Modular Markdown)

Add `<repo-name>.md` here (matching the GitHub repository name, case-insensitive) to serve full Markdown content on **Featured Projects** and `/projects/<repo-name>`.

- If a matching `portfolio`-tagged GitHub repository exists, its live GitHub stats (`stars`, `forks`, `topics`, `language`, `private`, `homepage`) merge automatically with your `.md` frontmatter and body.
- Projects marked `featured: true` also appear in **Featured Projects** on the homepage directly from their `.md` file.

## Example: `src/content/projects/smrty.md`

```md
---
title: Smrty — Self-Hosted AI Media Platform
shortDescription: Privacy-focused photo & video platform with AI semantic search and offline-first sync.
category: system
featured: true
order: 1
tags: [Spring Boot, Python, PostgreSQL, pgvector, RabbitMQ, React 19, Flutter]
---

## 1. One-line summary
...

```flow
main: Flutter / React 19 -> Spring Boot API -> PostgreSQL & MinIO
side: RabbitMQ, Python AI Workers (CLIP · BLIP · InsightFace · OCR)
output: Semantic Search · Face Clusters · 3D Map
```
```

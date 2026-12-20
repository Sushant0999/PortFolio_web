---
title: Smrty — Self-Hosted AI Media Platform
shortDescription: Privacy-focused, cloud-native photo & video platform with AI semantic search, face clustering, Memories stories, 3D globe & map views, and offline-first mobile sync.
category: system
featured: true
order: 1
tags: [Spring Boot, Python, CLIP / BLIP, InsightFace, PostgreSQL, pgvector, RabbitMQ, MinIO, React 19, Flutter]
---

## 1. One-line summary

**Smrty** is a self-hosted, privacy-focused photo and video management platform—an open alternative to Google Photos and Immich—combining AI semantic search, face clustering, Memories stories, 3D globe & map views, and offline-first mobile sync.

## 2. Problem

Cloud photo services store personal media on third-party servers, lock users into recurring storage subscriptions, and limit privacy control. Self-hosted alternatives need both fast mobile sync and heavy asynchronous AI indexing (embeddings, face clustering, OCR) without blocking user uploads.

## 3. Architecture, in plain flow

### A. Core backend & storage flow
- **Java + Spring Boot** modular backend orchestrates media ingestion, metadata APIs, Memories stories, and user access.
- **PostgreSQL + pgvector** stores relational media metadata alongside high-dimensional vector embeddings for semantic search.
- **MinIO** serves as S3-compatible object storage for original photos, videos, and generated thumbnails.

### B. Asynchronous AI processing flow (RabbitMQ + Python)
- **RabbitMQ** decouples media uploads from compute-intensive analysis so uploads return immediately.
- **Python AI workers** (with CPU and GPU support) process media asynchronously using **CLIP** (semantic search embeddings), **BLIP** (image captioning), **InsightFace** (face detection & clustering), **OCR** (text extraction), and **FFmpeg** (video transcoding/thumbnails).

### C. Client & spatial discovery flow
- **React 19** web app + **Flutter** offline-first mobile app sync media seamlessly and provide **3D globe & OpenStreetMap** geographic views.

```flow
main: Flutter / React 19 -> Spring Boot API -> PostgreSQL (pgvector) & MinIO
side: RabbitMQ Queue, Python AI Workers (CLIP · BLIP · InsightFace · OCR), FFmpeg
output: Semantic Search · Face Clusters · Memories · 3D Map
```

## 4. Key engineering decisions

- **PostgreSQL with pgvector**: Keeps relational metadata and semantic embeddings in one transactional database, avoiding dual-write sync issues between a separate SQL DB and vector store.
- **RabbitMQ for media pipelines**: Isolates heavy CPU/GPU AI inference and FFmpeg transcoding from interactive API threads, supporting smooth backpressure on bulk photo imports.
- **Docker + native deployment options**: Supports both containerized deployment and native local execution with CPU/GPU flexibility.

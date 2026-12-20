---
title: Aetheria — Self-Hosted Personal Music Platform
shortDescription: A personal music streaming platform with a Flutter Android app, a Spring Boot backend running on a phone, low-latency streaming for poor networks, a fixed Cloudflare tunnel, and Alexa (Echo) playback via a published skill.
category: system
featured: true
order: 2
tags: [Spring Boot, Java 17, Flutter, PostgreSQL, PGlite, Flyway, JWT, HLS, FFmpeg, Cloudflare Tunnel, Alexa Skills Kit, Jenkins, k6]
---
 
## 1. One-line summary
 
**Aetheria** is a self-hosted personal music player and streaming backend, an alternative to Spotify for your own library, combining low-latency streaming that holds up on poor networks, a custom Flutter audio experience, Spotify-Connect-style handoff, and an Alexa skill for Echo devices.
 
## 2. Problem
 
Commercial streaming apps lock you into their catalog and subscriptions, and the default Android audio player is limited. I wanted a player for my own music library that:
 
- starts playing quickly and keeps playing on weak or unstable mobile networks,
- is reachable from anywhere without exposing my home network,
- can hand playback over to speakers such as an Echo, the way Spotify Connect does,
- runs on hardware I already own, without paying for a cloud server.
 
## 3. Architecture, in plain flow
 
### A. Core backend and storage flow
- **Java 17 + Spring Boot 3** backend (`personal-music-backend`) serves the REST API under `/api/v1`, with JWT authentication, an admin bootstrap, and an OpenAPI spec.
- **PostgreSQL** holds library metadata, with schema changes managed by **Flyway** migrations. A local profile uses H2 in PostgreSQL mode for development, and a prod profile uses PostgreSQL configured through environment variables.
- **Object storage** is a plain folder on the device (`STORAGE_ROOT`), scanned from the phone's download folder into the music library.
 
### B. Streaming flow
- **Progressive streaming and HLS** are both available, so the player can pick the best option for the current network.
- **FFmpeg** handles media processing with a configurable concurrency limit so the small host is not overloaded.
- **QUIC** is the planned transport for lower latency and better behavior on lossy connections.
 
### C. Client flow
- **Flutter (Android)** app with a custom audio player instead of the default one, built around fast start, resilience on poor networks, and a Metro-style UI (black background, blue accent, large thin page titles, live tiles, pivot tabs).
- The app finds the backend through a fixed public address, so no manual URL changes are needed.
 
### D. Remote access and hosting flow
- The backend runs inside a **Kali NetHunter chroot on an old Android phone**, with **PGlite** providing a PostgreSQL-compatible database where stock PostgreSQL cannot start.
- A **named Cloudflare Tunnel** keeps the public address stable across restarts, so the phone can sit behind any network without port forwarding.
- A single startup script manages the database, backend, and tunnel (`--start`, `--stop`, `--restart`, `--status`).
 
### E. Alexa and Connect flow
- A published **Alexa custom skill (AudioPlayer)** lets Echo devices play from the library with voice search, gapless playback, standard controls, and resume.
- The skill endpoint runs on the main backend.
- **Connect** lets the app register an Echo as a playback target and transfer the current track and position to it.
 
```flow
main: Flutter App -> Cloudflare Tunnel -> Spring Boot API -> PostgreSQL (PGlite) & Music Folder
side: Alexa Skill (AudioPlayer) -> Spring Boot API, FFmpeg / HLS, Jenkins CI/CD
output: Low-Latency Streaming · Poor-Network Playback · Echo Handoff · Voice Control
```
 
## 4. Key engineering decisions
 
- **PostgreSQL kept as the database**: The backend was already built around PostgreSQL, so I kept it and made it run on the phone through PGlite rather than switching to MySQL or MariaDB.
- **Named Cloudflare Tunnel over alternatives**: A tailscale-style private network did not suit a client on a different network. A named tunnel gives a fixed public address, which the app can rely on.
- **Self-hosting on a phone**: Reusing a spare device keeps running cost near zero. The tradeoff is that the chroot does not start on boot by itself, so the startup flow brings up the chroot first, then the database, backend, Jenkins, and tunnel.
- **Progressive plus HLS streaming**: Progressive streaming gives the quickest start, while HLS adapts better when the network is weak.
- **Alexa as a custom skill**: Playback from the library works on any Echo with no pairing step, and the same backend serves both the app and the skill.
 
## 5. Delivery and quality
 
- **Jenkins** runs inside the same chroot and deploys the backend from the repository through a deploy script.
- **k6** load tests run against the real `/api/v1` endpoints (health check first, then login and streaming), to understand how many users the phone-hosted backend can serve.
 
## 6. Current status and next steps
 
- Backend, tunnel, Alexa skill (published in the Alexa Skills Store, India), and CI are working.
- In progress: clearer app behavior while an Echo handoff is pending, and refining app-initiated playback on Echo.
- Planned: QUIC transport, Echo Show album art, and resume across sessions.
 
# Changelog

All notable changes to VoxDesk are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [1.0.0] — 2025-03-19

### Added

#### Core Infrastructure
- NestJS 10 + TypeScript 5 project setup with strict mode
- TypeORM with PostgreSQL 16 for relational data storage
- BullMQ + Redis for async job processing
- Docker Compose for local development stack
- Multi-stage Dockerfile for production builds
- GitHub Actions CI: lint, type-check, test, Docker build

#### Call Management
- Twilio Voice inbound call handling via webhook
- TwiML IVR menu builder (3-option: sales/support/agent)
- Call status lifecycle tracking (7 states)
- Outbound call initiation via REST API
- Call recording integration
- Missed call detection with HIGH priority ticket creation

#### AI Intelligence
- Deepgram real-time transcription webhook receiver
- Speaker diarization (agent vs caller segments)
- GPT-4o call analysis: summary, sentiment, intent, action items
- Async analysis pipeline via BullMQ (non-blocking)
- Confidence scoring and key topic extraction

#### Ticket Automation
- Auto-ticket creation from completed and missed calls
- AI-enriched ticket titles from GPT-4o summaries
- Intent-based category assignment
- Ticket lifecycle: open → in-progress → resolved
- SLA-ready resolvedAt timestamp tracking

#### Real-time Features
- Socket.io WebSocket gateway for agent dashboard
- Multi-tenant room isolation (tenant:{id} rooms)
- Live transcript segment streaming
- FCM push notification pipeline (BullMQ)

#### Multi-tenant Architecture
- Tenant entity with Twilio phone number isolation
- Agent RBAC: admin / supervisor / agent roles
- All queries scoped by tenantId

### Security
- JWT authentication via Passport
- bcrypt password hashing (salt rounds: 12)
- Global rate limiting: 100 req/60s
- ValidationPipe with whitelist + forbidNonWhitelisted

---

## [Upcoming] — v1.1.0

- Sentiment trend analytics dashboard
- Slack/Microsoft Teams alert integration
- Agent performance reports
- Smart call routing based on AI intent category
- Kubernetes Helm charts

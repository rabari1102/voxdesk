<div align="center">

# 🎙️ VoxDesk

### AI-Powered Call Center Intelligence Platform

[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?style=for-the-badge&logo=nestjs)](https://nestjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql)](https://postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis)](https://redis.io)
[![Twilio](https://img.shields.io/badge/Twilio-Voice-F22F46?style=for-the-badge&logo=twilio)](https://twilio.com)
[![OpenAI](https://img.shields.io/badge/GPT--4o-Analysis-412991?style=for-the-badge&logo=openai)](https://openai.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)](https://docker.com)
[![CI](https://github.com/rabari1102/voxdesk/actions/workflows/ci.yml/badge.svg)](https://github.com/rabari1102/voxdesk/actions)

> A multi-tenant, production-grade call center backend that handles inbound/outbound Twilio Voice calls, transcribes them in real time via Deepgram, runs GPT-4o AI analysis for call summaries and sentiment, auto-creates support tickets, and pushes live events to agents via WebSocket — all orchestrated through BullMQ async job queues.

</div>

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         VoxDesk Platform                            │
│                                                                     │
│  Caller ──── Twilio Voice ────► /api/calls/inbound                 │
│                                        │                            │
│                              ┌─────────▼──────────┐                │
│                              │  Call Handler       │                │
│                              │  (TwiML Builder)    │                │
│                              └─────────┬──────────┘                │
│                                        │                            │
│              ┌─────────────────────────▼──────────────────────┐    │
│              │              BullMQ Job Queues                   │    │
│              │  ┌──────────────┐  ┌──────────────────────┐    │    │
│              │  │ ai-analysis  │  │   notifications       │    │    │
│              │  │   queue      │  │      queue            │    │    │
│              │  └──────┬───────┘  └──────────┬───────────┘    │    │
│              └─────────┼──────────────────────┼───────────────┘    │
│                        │                      │                     │
│              ┌─────────▼──────┐    ┌──────────▼─────────┐         │
│              │  GPT-4o        │    │  FCM Push +         │         │
│              │  AI Analyzer   │    │  Email Alerts       │         │
│              └─────────┬──────┘    └────────────────────┘         │
│                        │                                            │
│              ┌─────────▼──────────────┐                            │
│              │  Auto Ticket Creation  │                            │
│              │  (summary + category)  │                            │
│              └─────────┬──────────────┘                            │
│                        │                                            │
│              ┌─────────▼──────────────────────────────────────┐    │
│              │      WebSocket Gateway (Socket.io)             │    │
│              │      Agent Dashboard ← Real-time updates       │    │
│              └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

### 📞 Call Management
- **Inbound call handling** via Twilio Voice webhooks + TwiML IVR menu
- **Outbound call initiation** via REST API
- **Call recording** with Twilio record-from-answer
- **Missed call detection** with automatic ticket creation
- **Multi-tenant** — separate Twilio numbers per tenant

### 🧠 AI Intelligence
- **Real-time transcription** via Deepgram webhook integration
- **GPT-4o call analysis** — summary, sentiment, intent, action items
- **Confidence scoring** and key topic extraction
- **Async pipeline** — analysis runs post-call without blocking

### 🎫 Ticket Automation
- **Auto-create tickets** from completed or missed calls
- **AI-enriched titles** — summary used as ticket title
- **Intent-based categorization** — billing, support, sales
- **Lifecycle management** — open → in-progress → resolved

### ⚡ Real-time Agent Dashboard
- **WebSocket gateway** (Socket.io) for live call events
- **Live transcript streaming** to agent dashboard
- **FCM push notifications** for incoming calls
- **Tenant room isolation** via Socket.io rooms

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20 LTS |
| Framework | NestJS 10 + TypeScript 5 |
| Telephony | Twilio Voice SDK + TwiML |
| Transcription | Deepgram real-time webhooks |
| AI Analysis | OpenAI GPT-4o via openai SDK |
| Database | PostgreSQL 16 + TypeORM |
| Queue | BullMQ + Redis |
| WebSocket | Socket.io via NestJS Gateway |
| Push | Firebase Admin SDK (FCM) |
| Docs | Swagger / OpenAPI 3.0 |
| CI/CD | GitHub Actions |
| Container | Docker + Docker Compose |

---

## 📁 Project Structure

```
voxdesk/
├── src/
│   ├── modules/
│   │   ├── call-handler/          # Twilio webhooks, TwiML, call CRUD
│   │   │   ├── entities/          # Call entity (TypeORM)
│   │   │   ├── webhooks/          # inbound-call, call-status handlers
│   │   │   ├── twiml/             # TwiML response builder
│   │   │   └── dto/               # Request/response DTOs
│   │   ├── transcription/         # Deepgram webhook, transcript storage
│   │   ├── ai-analyzer/           # GPT-4o analysis + BullMQ processor
│   │   │   ├── prompts/           # Structured prompts for GPT-4o
│   │   │   └── entities/          # CallAnalysis entity
│   │   ├── tickets/               # Auto ticket creation + lifecycle
│   │   ├── agents/                # Agent management + RBAC
│   │   ├── tenants/               # Multi-tenant support
│   │   ├── notifications/         # FCM + email delivery queue
│   │   └── auth/                  # JWT + Passport strategy
│   ├── gateways/
│   │   └── agent.gateway.ts       # WebSocket gateway (Socket.io)
│   ├── queues/
│   │   └── queue.constants.ts     # Queue and job name constants
│   ├── config/
│   │   └── configuration.ts       # Typed config factory
│   └── main.ts                    # Bootstrap + Swagger setup
├── tests/
│   ├── unit/                      # Service unit tests (Jest)
│   ├── integration/               # DB integration tests
│   └── e2e/                       # End-to-end API tests
├── infra/
│   └── docker/
│       ├── docker-compose.yml     # Full local dev stack
│       └── Dockerfile             # Multi-stage production build
└── .github/
    └── workflows/
        └── ci.yml                 # Lint + test + build pipeline
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- Twilio account (free trial works)
- OpenAI API key

### 1. Clone & Install

```bash
git clone https://github.com/rabari1102/voxdesk.git
cd voxdesk
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your Twilio, OpenAI, Deepgram credentials
```

### 3. Start Infrastructure

```bash
docker compose -f infra/docker/docker-compose.yml up postgres redis -d
```

### 4. Run Development Server

```bash
npm run start:dev
```

### 5. Open API Docs

```
http://localhost:3000/api/docs
```

---

## 📡 API Endpoints

### Twilio Webhooks (no auth — validated via X-Twilio-Signature)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/calls/inbound` | Incoming call from Twilio |
| POST | `/api/calls/status` | Call status callback |
| POST | `/api/calls/ivr-response` | IVR digit input |
| POST | `/api/calls/recording` | Recording ready callback |
| POST | `/api/transcription/deepgram-webhook` | Real-time transcript |

### REST API (JWT Bearer required)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/calls/outbound` | Initiate outbound call |
| GET | `/api/calls` | List recent calls |
| GET | `/api/calls/:id` | Get call details |
| GET | `/api/transcription/call/:callId` | Get call transcript |
| GET | `/api/tickets` | List tickets |
| PATCH | `/api/tickets/:id/status` | Update ticket status |

### WebSocket Events (Socket.io — `/agent` namespace)
| Event | Direction | Description |
|-------|-----------|-------------|
| `join-tenant` | Client → Server | Join tenant room |
| `new-call` | Server → Client | Incoming call alert |
| `call-update` | Server → Client | Call status changed |
| `transcript-segment` | Server → Client | Live transcript |
| `analysis-complete` | Server → Client | AI analysis ready |

---

## 🗃️ Database Schema

```
tenants          → id, name, twilioPhoneNumber, plan
agents           → id, tenantId, name, email, role, fcmToken
calls            → id, twilioSid, direction, status, from, to, duration, recordingUrl
call_transcripts → id, callId, speaker, text, confidence, startTime
call_analyses    → id, callId, summary, sentiment, intent, actionItems, keyTopics
tickets          → id, tenantId, callId, title, status, priority, category
```

---

## 🔄 Call Lifecycle

```
1. Caller dials Twilio number
2. Twilio POSTs → /api/calls/inbound
3. TwiML IVR greets caller, awaits digit input
4. Call state saved to PostgreSQL (status: ringing)
5. Agent connected or voicemail recorded
6. Call ends → Twilio POSTs status callback → completed/missed
7. BullMQ job queued: ai-analysis (2s delay)
8. BullMQ job queued: notifications (missed call alert)
9. AI Analyzer:
   - Fetch transcript from Deepgram
   - Call GPT-4o with transcript
   - Save: summary, sentiment, intent, action items
10. Ticket auto-created with AI summary as title
11. WebSocket pushes analysis-complete to agent dashboard
12. FCM push sent to mobile agents
```

---

## 🧪 Testing

```bash
# Unit tests
npm run test

# Test coverage
npm run test:cov

# E2E tests
npm run test:e2e
```

---

## 🐳 Docker

```bash
# Full stack
docker compose -f infra/docker/docker-compose.yml up

# Production build
docker build -f infra/docker/Dockerfile -t voxdesk:latest .
```

---

## 🗺️ Roadmap

- [x] Twilio inbound/outbound call handling
- [x] TwiML IVR menu builder
- [x] Call status lifecycle tracking
- [x] Deepgram real-time transcription webhook
- [x] GPT-4o AI call analysis (summary, sentiment, intent)
- [x] BullMQ async job processing
- [x] Auto ticket creation from calls
- [x] WebSocket agent gateway
- [x] FCM push notification pipeline
- [x] Multi-tenant architecture
- [ ] Sentiment trend analytics dashboard
- [ ] Slack/Teams alert integration
- [ ] Agent performance reports
- [ ] Smart call routing based on AI category
- [ ] Kubernetes deployment (Helm charts)

---

## 👨‍💻 Author

**Pragnesh Kalotara** — Team Lead & Senior Backend Developer

[![Portfolio](https://img.shields.io/badge/Portfolio-thepragnesh.in-7c3aed?style=flat-square&logo=web)](https://thepragnesh.in)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat-square&logo=linkedin)](https://linkedin.com/in/pragnesh-kalotara)
[![GitHub](https://img.shields.io/badge/GitHub-rabari1102-181717?style=flat-square&logo=github)](https://github.com/rabari1102)

> Built with expertise from leading call center backend development at Qfact — integrating Twilio Voice, FCM, BullMQ, and real-time WebSockets in production systems.

---

<div align="center">
<sub>⭐ Star this repo if it helped you understand production call center architecture</sub>
</div>

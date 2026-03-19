# VoxDesk — Architecture Decision Records

## ADR-001: Modular Monolith over Microservices
**Decision:** Single NestJS application with module boundaries.
**Reasoning:** All modules share call context. Extracting to microservices adds network latency on the critical path (call handling must be fast). Modules are decoupled via Bull queues where async processing is justified.

## ADR-002: BullMQ for AI Analysis Pipeline
**Decision:** Queue AI analysis jobs with a 2s delay after call completion.
**Reasoning:** AI analysis (GPT-4o API call, ~3–5s) must not block the call status webhook response. BullMQ provides retry, dead-letter, and monitoring. The 2s delay ensures recording is available.

## ADR-003: PostgreSQL over MongoDB
**Decision:** Relational DB for all entities.
**Reasoning:** Call → Transcript → Analysis → Ticket is a strict relational chain. JOIN queries across these entities are natural. ACID compliance required for ticket state machines.

## ADR-004: Deepgram over AssemblyAI
**Decision:** Deepgram for real-time transcription via webhooks.
**Reasoning:** Deepgram supports streaming WebSocket transcription during active calls. AssemblyAI is async-only (post-call). Real-time transcript streaming to agent dashboard requires Deepgram.

## ADR-005: Socket.io rooms for multi-tenant WebSocket isolation
**Decision:** Each tenant gets a dedicated Socket.io room (tenant:{tenantId}).
**Reasoning:** Agents must only receive events for their tenant. Redis adapter enables horizontal WebSocket scaling.

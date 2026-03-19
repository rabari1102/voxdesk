# Contributing to VoxDesk

## Development Setup

```bash
git clone https://github.com/rabari1102/voxdesk.git
cd voxdesk
npm install
cp .env.example .env
# Fill in your credentials
docker compose -f infra/docker/docker-compose.yml up postgres redis -d
npm run start:dev
```

## Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code |
| `develop` | Integration branch |
| `feature/*` | New features |
| `fix/*` | Bug fixes |
| `chore/*` | Config, deps, tooling |

## Commit Convention

Format: `type(scope): description`

Types: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `perf`

Examples:
```
feat(call-handler): add voicemail transcription support
fix(ai-analyzer): handle empty transcript gracefully
test(tickets): add edge case for concurrent ticket creation
```

## Running Tests

```bash
npm run test          # Unit tests
npm run test:cov      # With coverage
npm run test:e2e      # E2E tests
```

## Code Style

- TypeScript strict mode (no `any`)
- ESLint + Prettier enforced via CI
- DTOs with class-validator for all inputs
- Repository pattern — no raw SQL in controllers

## Pull Request Checklist

- [ ] Tests added/updated
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] ESLint passes (`npm run lint`)
- [ ] .env.example updated if new env var added
- [ ] CHANGELOG.md entry added

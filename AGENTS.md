# Repository guide

## Structure

| Workspace | Entry points and constraints |
|---|---|
| `contract/` | TypeSpec: edit `contract/main.tsp`. Generation emits `contract/generated/openapi.yaml`, then the Hey API Fetch SDK in `frontend/src/api/generated/`. Never edit or commit these outputs. |
| `backend/` | Express + TypeScript on Node 24. Register routes in `backend/src/app.ts`; `backend/src/server.ts` only starts the listener. Use explicit `.ts` relative imports; `tsc` rewrites them for builds. |
| `frontend/` | React + Mantine + Vite. Use the SDK with the browser origin. Operation paths already include `/api`; Vite proxies them to `127.0.0.1:$API_PORT` (default `3000`). |

## Commands

Run from the repo root. Use `mise.toml` as the source of truth for tasks and tool versions.

| Task | Command |
|---|---|
| Setup | `mise install`, then `mise run install` (root `npm ci` for all workspaces) |
| Full check (CI and pre-push) | `mise run check`: generate → lint → typecheck → test → build |
| Focused checks | `mise run lint` (Oxlint), `mise run typecheck`, `mise run test`, `mise run build`. Run `mise run generate` before standalone typecheck, test, or build on a clean checkout or after contract changes. Vite build does not typecheck. |
| One test | `mise exec -- npm run test --workspace=backend -- test/health.test.ts`. Tests run only in backend Vitest; the smoke test uses the SDK against its own Express listener. No dev daemons needed. |
| Dev | `mise run dev` generates artifacts and starts both daemons. Open `http://127.0.0.1:5173`. Use `mise daemons ls` / `mise daemons stop`. |
| Install pre-push hook | `mise run setup-hooks` |

## Rules

- Do not edit `.github/workflows/hexlet-check.yml`.
- Do not preserve backward compatibility.
- Use Conventional Commits: `type(scope): description` (scope optional).
- Keep changes in scope. State behavior-changing assumptions and report what you verified or could not verify.

## Agent skills

### Issue tracker

Work is tracked in GitHub Issues. Before creating, reading, or updating tickets, see `docs/agents/issue-tracker.md`.

### Triage labels

Triage uses the five default labels. For role mappings, see `docs/agents/triage-labels.md`.

### Domain docs

This repo has a single domain context. Before exploring domain behavior or revisiting an architecture decision, see `docs/agents/domain.md`.

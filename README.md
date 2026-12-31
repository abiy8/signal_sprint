# Signal Sprint

A multiplayer logic challenge application in Abiy Abinet Mamo's portfolio.

Players join a room from separate devices, answer six logic questions, and compare scores. Each player locks in an answer before the solution is revealed. The host controls the pace, with 100 points awarded per correct answer.

## Results at a glance

**6 synchronized game rounds** and server-side scoring with a documented 2–8-player room capacity.

| Behavioral verification | Scope |
| --- | --- |
| Room and round synchronization | Two browser tabs in the original validation |
| Full game completion | Six rounds, host-controlled advancement |
| Deterministic score test | Correct-answer player 600 points; wrong-answer player 0 |
| State-machine regression tests | 3 test cases passing in a local logic check |

**Engineering scope:** server-authoritative phase transitions and round scoring, join codes, duplicate-answer protection, per-player redacted game views, host permissions and persisted D1 state. Polling is 1.5 seconds; no real-time WebSocket or production-scale concurrency benchmark is claimed.

Run the state-machine regression suite independently of Cloudflare and the database (Node 22.13+):

```sh
node --experimental-strip-types --test tests/game.test.mjs
```

[Regression tests](tests/game.test.mjs) · [State machine](lib/game.ts) · [Game API](app/api/game/route.ts) · [D1 schema](db/schema.ts)

On 30 December 2026, the three regression cases were run against the repository's game module in memory using Node 24.24.0, all passing. They validate permission boundaries, unrevealed-answer redaction, duplicate/invalid answer handling, six-round progression, correct vs incorrect scoring, and final completion. This is a logic-only check, not a new network or database integration test.

## Features

- Room codes for 2–8 players; no player accounts required
- Synchronized round state via 1.5-second polling
- Server-side scoring and duplicate-answer protection
- Host-only start and round advancement
- Persistent room state in Cloudflare D1
- Responsive interface with answer explanations
- Rooms become inaccessible after 24 hours

## Stack

React, TypeScript, Vinext/Vite, Cloudflare Workers, Cloudflare D1, and Drizzle migrations.

## Running locally

Use Node.js 22.13 or later. Install dependencies with `pnpm install`, generate a build with `pnpm build`, and apply the SQL migration to the local D1 database using Wrangler before starting a database-backed preview. The project's `scripts/` directory provides framework and environment helpers. D1 must be bound as `DB`.

```sh
pnpm install
pnpm build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_hesitant_bloodaxe.sql
pnpm start
```

Hosted environments must provide the same D1 binding and apply the migration. GitHub Pages alone cannot run the server-side game API.

## Validation

The initial build passed game-logic checks for all six rounds, host permissions, hidden solutions, duplicate-answer prevention, and scoring. Two browser tabs verified room joining and synchronized round state. Production room creation was also verified.

## Current limitations

The initial version uses a fixed question set. Every player must answer for a round to finish; there is no disconnect recovery or host transfer. Room expiration prevents access but does not automatically delete stored database rows. Player tokens are stored in session storage. This is a portfolio prototype, without comprehensive abuse prevention.

## Project scope

Published here as a portfolio prototype. The repository documents demonstrated functionality and test results; it does not claim a separate production deployment or establish sole original authorship. Existing third-party component and dependency license notices are retained.

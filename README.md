# Signal Sprint

A multiplayer logic challenge portfolio project by Abiy Abinet Mamo.

Players join a room from separate devices, answer six logic questions, and compare scores. Each player locks in an answer before the solution is revealed. The host controls the pace, with 100 points awarded per correct answer.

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

## Development

Created with AI-assisted development using ChatGPT.

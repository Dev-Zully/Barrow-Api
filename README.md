<div align="center">

# 🛒 Barrow API

**Express backend, event indexer and REST API for Barrow.**

[![Built on Stellar](https://img.shields.io/badge/built%20on-Stellar-000000?logo=stellar)](https://stellar.org)
[![Express](https://img.shields.io/badge/api-Express-000000?logo=express)](https://expressjs.com)
[![TypeScript](https://img.shields.io/badge/lang-TypeScript-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[Contracts](https://github.com/barrow-works/barrow-contracts) · [API](https://github.com/barrow-works/barrow-api) · [Web](https://github.com/barrow-works/barrow-web)

</div>

---

## What is this?

**Barrow** lets communities share equipment: members book a slot, lock a
deposit, collect the item and return it, while a share of every fee funds
maintenance. The contracts hold the money and rules. This service makes that
data fast and easy to use.

The API:

- Indexes Soroban events into PostgreSQL
- Serves equipment, availability and booking data to the web app
- Handles SEP-10 wallet login
- Stores check-in and check-out evidence photos on IPFS
- Sends pickup and return reminders

| Repo | Purpose |
| ---- | ------- |
| [barrow-contracts](https://github.com/barrow-works/barrow-contracts) | Rust / Soroban smart contracts |
| **barrow-api** (this repo) | Express backend, indexer and REST API |
| [barrow-web](https://github.com/barrow-works/barrow-web) | React web app |

## Tech stack

- **Express** + **TypeScript**
- **PostgreSQL** with **Prisma**
- **zod** for request validation
- **Stellar SDK** for SEP-10 auth and Soroban RPC
- **IPFS** for evidence photos
- **Docker** for local development

## Architecture

```mermaid
flowchart LR
    W[React Web App] -->|REST| API[Express API]
    API --> DB[(PostgreSQL)]
    API -->|poll events| RPC[Soroban RPC]
    RPC --> C[(Barrow Contracts)]
    API --> IPFS[(IPFS)]
    API --> N[Notifications]
```

## Project structure

```
src/
├── routes/        # pools, equipment, bookings, evidence, fund, auth
├── indexer/       # Soroban event ingestion and sync
├── services/      # Availability, reminders, reputation
├── middleware/    # Auth, rate limiting, validation
├── db/            # Prisma client
└── index.ts
prisma/
└── schema.prisma
tests/
```

## API overview

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/auth/challenge` | Get a SEP-10 challenge |
| POST | `/auth/verify` | Verify the signed challenge, returns a session token |
| GET | `/pools` | List pools the user can see |
| GET | `/pools/:id` | Pool details, members and stewards |
| GET | `/pools/:id/equipment` | Equipment with availability |
| GET | `/equipment/:id` | Equipment details and rules |
| GET | `/equipment/:id/availability` | Free and booked slots for a date range |
| GET | `/bookings/mine` | The signed-in member's bookings |
| GET | `/bookings/:id` | Booking details and status history |
| POST | `/evidence` | Upload a check-in or check-out photo, returns its hash |
| GET | `/pools/:id/fund` | Maintenance fund balance and spend proposals |
| GET | `/health` | Health check |

Interactive docs are served at `http://localhost:4000/docs` (OpenAPI).

## Getting started

**Prerequisites:** Node 20+, Docker, and deployed [Barrow contracts](https://github.com/barrow-works/barrow-contracts) on testnet.

```bash
# Clone
git clone https://github.com/barrow-works/barrow-api.git
cd barrow-api

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Start PostgreSQL
docker compose up -d db

# Run migrations
npx prisma migrate dev

# Start the API with hot reload
npm run dev
```

## Environment variables

| Variable | Description |
| -------- | ----------- |
| `PORT` | Server port (default `4000`) |
| `DATABASE_URL` | PostgreSQL connection string |
| `STELLAR_NETWORK` | `testnet` or `mainnet` |
| `SOROBAN_RPC_URL` | Soroban RPC endpoint |
| `POOL_REGISTRY_ID` | Deployed pool-registry contract ID |
| `BOOKING_CONTRACT_ID` | Deployed booking contract ID |
| `FUND_CONTRACT_ID` | Deployed maintenance-fund contract ID |
| `SEP10_SIGNING_KEY` | Server key used to sign SEP-10 challenges |
| `JWT_SECRET` | Secret for session tokens |
| `IPFS_API_URL` | IPFS node or pinning service URL |

## Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Start in watch mode |
| `npm run build` | Compile TypeScript |
| `npm start` | Run the compiled build |
| `npm test` | Run the test suite |
| `npm run lint` | Lint the codebase |
| `npx prisma studio` | Browse the database |

## Contributing

Contributions are welcome, especially:

- New endpoints and indexer improvements
- Reminder notifications
- Rate limiting, validation and bug fixes
- Tests and API documentation

Look for the [`good first issue`](../../labels/good%20first%20issue) label and
read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Roadmap

- [ ] Event indexer for all contracts
- [ ] Availability and calendar endpoints
- [ ] SEP-10 authentication
- [ ] Evidence uploads to IPFS
- [ ] Reminder notifications
- [ ] Borrower reputation scoring
- [ ] Webhooks for pool stewards

## Security

Please report vulnerabilities privately via [SECURITY.md](SECURITY.md).
Never commit `.env` files or signing keys.

## License

Released under the [MIT License](LICENSE).

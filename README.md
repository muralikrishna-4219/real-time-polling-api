# Real-Time Polling Application API

A Node.js + Express API with PostgreSQL, Prisma ORM, and WebSocket support for real-time polling.

## Setup Instructions

1. Install dependencies: `npm install`
2. Setup database: `npm run db:generate && npm run db:migrate`
3. Seed database: `npm run db:seed`
4. Start server: `npm start`

Server runs on http://localhost:3000

## API Endpoints

- POST /users - Create user
- GET /users/:id - Get user
- POST /polls - Create poll
- GET /polls/:pollId - Get poll
- POST /polls/:pollId/vote - Cast vote
- GET /polls/:pollId/results - Get results
# haraka-hono-kysely-bullmq-sample

Lightweight example integrating Haraka (SMTP), Hono (HTTP), Kysely (TypeScript SQL), and BullMQ (job queue).
Demonstrates receiving mail, persisting metadata, and enqueuing background jobs for processing.

## Features
- Haraka receives incoming SMTP messages
- Hono exposes HTTP endpoints for monitoring and control
- Kysely for type-safe DB access (Postgres example)
- BullMQ for background job processing (Redis)
- Minimal, opinionated project layout suitable for learning and extension

## Tech stack
- Node.js (>=16)
- Haraka
- Hono
- Kysely (with a Postgres driver)
- BullMQ
- Redis
- PostgreSQL

## Prerequisites
- Node.js and npm/yarn
- Redis server
- PostgreSQL server

## Quickstart

1. Copy environment variables:
    - Create a `.env` file at project root (example below).

2. Install dependencies:
    - npm install
    - or
    - yarn

3. Prepare the database:
    - Create the database in PostgreSQL
    - Run migrations (see "Database" below)

4. Start services (development):
    - npm run dev

## Environment variables (example)
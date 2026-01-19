# Email Scheduler API

## Setup

1. Copy `env.example` to `.env` and fill values.
2. Run Prisma migrations:
   - `bunx prisma migrate dev --name init`
3. Generate Prisma client:
   - `bunx prisma generate`
3. Start API and worker:
   - `bun run dev`
   - `bun run worker`

## Scheduler behavior

- Jobs are queued in BullMQ with per-recipient delays.
- Worker concurrency is controlled by `WORKER_CONCURRENCY`.
- A global min delay between sends is enforced via BullMQ limiter:
  - `MIN_DELAY_BETWEEN_SENDS_MS` (default: 2000ms)
- Rate limit is enforced per sender per hour using Redis:
  - `rate:{senderId}:{YYYYMMDDHH}`
  - Limit configured by `DEFAULT_HOURLY_LIMIT` or schedule override.
- When rate limit is reached, jobs are delayed to the next hour window.

## API

### POST /api/senders
Create a sender with Ethereal SMTP credentials.

### GET /api/senders
List all senders.

### POST /api/emails/schedule
Schedule a batch of emails.

### GET /api/emails?status=scheduled|sent|failed
List emails by status.

### GET /api/emails/schedules/:scheduleId
Get schedule details and counts.

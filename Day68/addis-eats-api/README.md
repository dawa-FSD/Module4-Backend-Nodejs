# Day 68 – Concurrency and Background Jobs

## Addis Eats API

This project extends the Addis Eats Backend API with background job processing using BullMQ and Redis, AI-powered support message triage, event loop monitoring, and scheduled maintenance infrastructure.

## 1. Technologies Used

- Node.js
- NestJS
- TypeScript
- BullMQ
- Redis
- ioredis
- NestJS Schedule
- class-validator
- class-transformer
- Jest

## 2. Features Implemented

### 2.1 Redis Connection

- Connected the application to Redis using ioredis.
- Configured Redis connection through environment variables.
- Created dedicated BullMQ queues.

### 2.2 Background Job Queues

Two queues are configured:

| Queue            | Purpose                                     |
| ---------------- | ------------------------------------------- |
| `notifications`  | Processes order confirmation notifications  |
| `support-triage` | Processes AI support message classification |

Queue configuration includes:

- Maximum attempts: 5
- Exponential backoff
- Configured job retention
- Job IDs for duplicate prevention

### 2.3 AI Support Message Triage

The support message endpoint accepts messages and sends them to a background queue.

**Endpoint:**

`POST /api/v1/support-messages`

**Example request:**

```json
{
  "message": "My food delivery is very late. Please help me."
}
```

**Example response:**

```json
{
  "id": 1,
  "status": "RECEIVED"
}
```

The background worker:

1. Retrieves the support message job.
2. Redacts personal information.
3. Sends the message to the AI service.
4. Validates the AI classification.
5. Logs the classification result.

Example classification:

```text
DELIVERY_FAILURE / HIGH
```

### 2.4 Event Loop Monitoring

Implemented event loop monitoring using Node.js `monitorEventLoopDelay`.

- Monitoring resolution: 20 milliseconds
- Logging interval: 10 seconds
- Reports average event loop delay in milliseconds.

Example:

```text
Event loop average delay: 29.32 ms
```

### 2.5 Scheduled Maintenance

Integrated NestJS ScheduleModule and configured a daily maintenance cron task.

Schedule:

```text
0 2 * * *
```

The current maintenance task logs the start and completion of its maintenance check.

### 2.6 Order Notifications

Order confirmation notifications are submitted to the BullMQ notifications queue.

The notification worker processes `order-confirmed` jobs.

## 3. Environment Configuration

Create a `.env` file in the project root.

Configure the required application settings, including:

- `PORT`
- `JWT_SECRET`
- `REDIS_HOST`
- `REDIS_PORT`
- `REDIS_USERNAME`
- `REDIS_PASSWORD`
- `REDIS_TLS`

Use `.env.example` as the configuration template where available.

**Security:** Never commit `.env` or Redis credentials to GitHub.

## 4. Installation

Install dependencies:

```bash
npm install
```

## 5. Running the Application

Development mode:

```bash
npm run start:dev
``
```

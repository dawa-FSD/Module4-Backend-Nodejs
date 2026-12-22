# Day 74 – Capstone Stabilization

## Addis Eats Backend API

A NestJS backend integrating restaurant and dish image uploads, order management, live order tracking, AI-powered support message triage, background jobs, notifications, and API testing.

## Technology Stack

- Node.js
- NestJS
- TypeScript
- Redis
- BullMQ
- Socket.IO
- Joi
- Jest
- Newman
- Swagger
- Helmet

## Requirements

- Node.js 20 or later
- npm
- Redis server
- Git

## Installation

```powershell
git clone <repository-url>
cd Module4-Backend-Nodejs/Day74/addis-eats-api
npm ci
```

## Environment Configuration

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Configure the environment variables in `.env`.

| Variable       | Purpose                  |
| -------------- | ------------------------ |
| PORT           | API server port          |
| APP_URL        | Public application URL   |
| CORS_ORIGINS   | Allowed browser origins  |
| JWT_SECRET     | JWT signing secret       |
| REDIS_HOST     | Redis hostname           |
| REDIS_PORT     | Redis port               |
| REDIS_USERNAME | Redis username           |
| REDIS_PASSWORD | Redis password           |
| REDIS_TLS      | Redis TLS setting        |
| UPLOAD_DIR     | Upload storage directory |
| AI_PROVIDER    | AI provider selection    |
| OPENAI_API_KEY | OpenAI API key           |
| OPENAI_MODEL   | OpenAI model             |

Never commit `.env` or expose credentials.

## Run the Application

Start Redis separately, then run:

```powershell
npm run start:dev
```

API base path:

`/api/v1`

## API Documentation

Swagger:

`http://localhost:3000/api/v1/docs`

## Available Scripts

| Command              | Description                |
| -------------------- | -------------------------- |
| `npm run build`      | Compile the application    |
| `npm run start`      | Start the application      |
| `npm run start:dev`  | Start in watch mode        |
| `npm run start:prod` | Start compiled application |
| `npm test`           | Run Jest tests             |
| `npm run test:api`   | Run Newman API collection  |

## Testing

Build:

```powershell
npm run build
```

Unit tests (PowerShell):

```powershell
$env:NODE_OPTIONS="--experimental-vm-modules"
npm test
```

API tests:

Keep the API server running in a separate terminal:

```powershell
npm run start:dev
```

Then run Newman in another terminal:

```powershell
npm run test:api
```

The Newman command uses `postman-collection.json` and generates `newman-report.html`.

## Main Modules

- AppModule
- AuthModule
- UsersModule (imported through AuthModule)
- RestaurantsModule
- DishesModule
- OrdersModule
- SupportMessagesModule
- StorageModule
- UploadsModule

## Main API Areas

- Health endpoints
- Restaurant image uploads
- Dish image uploads
- Order creation and retrieval
- Order status updates
- Support message submission and triage

## Configuration and Security

- Global ConfigModule with Joi validation.
- Helmet security middleware.
- Configurable CORS origins.
- Global ValidationPipe with whitelist, forbidNonWhitelisted and transform.
- JWT guards on protected controllers.
- BullMQ background processing.

## Audit and Known Gaps

See:

- `AUDIT.md`
- `GAPS.md`

These documents record inspected implementation details and known limitations. Features not verified by tests are not claimed as complete.

## Current Verification

Verified in the Day74 project:

- `npm run build` — passed (exit code 0).
- Jest — 7 test suites passed.
- Jest — 50 tests passed.
- AI triage test cases — 20/20 passed (100%).
- Newman API collection — 8 requests passed.
- Newman assertions — 23 passed, 0 failed.
- Health endpoint — HTTP 200 response verified.
- Swagger OpenAPI JSON endpoint — HTTP 200 response verified.
## Security Notes

- Never commit `.env`.
- Never commit local JWT token helper files.
- Do not expose Redis credentials or API keys.
- Use secure secrets outside development.






# Day 75 – Capstone Review

# Addis Eats Backend API

Addis Eats is a backend API built with NestJS and TypeScript. It supports user authentication, restaurant and dish image uploads, order management, customer support messages, background jobs, notifications, and API testing.

This project is the final capstone review of the CodeOps Full Stack Software Development program.

## 1. Technology Stack

- Node.js
- NestJS
- TypeScript
- Redis
- BullMQ
- Socket.IO
- Joi
- Jest
- Newman
- Postman
- Swagger
- Helmet
- JWT Authentication

## 2. Requirements

- Node.js 20 or later
- npm
- Redis server
- Git
- Postman (optional)

## 3. Installation

Clone the repository:

```powershell
git clone https://github.com/dawa-FSD/Module4-Backend-Nodejs.git
```

Navigate to the Day75 project:

```powershell
cd Module4-Backend-Nodejs/Day75/addis-eats-api
```

Install dependencies:

```powershell
npm ci
```

## 4. Environment Configuration

Create the local environment file:

```powershell
Copy-Item .env.example .env
```

Configure the environment variables in `.env`.

| Variable | Purpose |
|---|---|
| PORT | API server port |
| APP_URL | Public application URL |
| CORS_ORIGINS | Allowed browser origins |
| JWT_SECRET | JWT signing secret |
| REDIS_HOST | Redis hostname |
| REDIS_PORT | Redis port |
| REDIS_USERNAME | Redis username |
| REDIS_PASSWORD | Redis password |
| REDIS_TLS | Redis TLS setting |
| UPLOAD_DIR | Upload storage directory |
| AI_PROVIDER | AI provider selection |
| OPENAI_API_KEY | OpenAI API key |
| OPENAI_MODEL | OpenAI model |

Never commit `.env` or expose credentials.

## 5. Run the Application

Start Redis separately.

Start the API:

```powershell
npm run start:dev
```

API URL:

`http://localhost:3000`

API base path:

`/api/v1`

## 6. API Documentation

Swagger UI:

`http://localhost:3000/api/v1/docs`

OpenAPI JSON:

`http://localhost:3000/api/v1/docs-json`

## 7. Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1` | Application welcome |
| GET | `/api/v1/health` | Health check |
| POST | `/api/v1/auth/register` | Register a user |
| POST | `/api/v1/auth/login` | User login |
| GET | `/api/v1/auth/me` | Get authenticated profile |
| POST | `/api/v1/restaurants/:id/image` | Upload restaurant image |
| POST | `/api/v1/dishes/:id/image` | Upload dish image |
| POST | `/api/v1/orders` | Create an order |
| GET | `/api/v1/orders/:id` | Retrieve an order |
| PATCH | `/api/v1/orders/:id/status` | Update order status |
| POST | `/api/v1/support-messages` | Submit support message |

Protected endpoints require valid authentication where applicable.

## 8. Available Scripts

| Command | Description |
|---|---|
| `npm run build` | Build the application |
| `npm run start` | Start the application |
| `npm run start:dev` | Start in development mode |
| `npm run start:prod` | Start compiled application |
| `npm test` | Run Jest tests |
| `npm run test:api` | Run Newman API tests |

## 9. Testing

### Build

```powershell
npm run build
```

### Unit Tests

```powershell
$env:NODE_OPTIONS="--experimental-vm-modules"
npm test
```

### API Tests with Newman

Start the API in a separate terminal:

```powershell
npm run start:dev
```

Run the API test collection in another terminal:

```powershell
npm run test:api
```

The Newman test command uses:

`postman-collection.json`

It generates the HTML report:

`newman-report.html`

## 10. Day75 API Test Results

The Day75 Newman API test run completed successfully.

| Verification | Result |
|---|---:|
| Requests executed | 15 |
| Test scripts | 15 |
| Assertions executed | 86 |
| Assertions passed | 86 |
| Assertions failed | 0 |
| Request failures | 0 |

**Final Newman Result: 86/86 PASS**

The test collection covers:

- Application welcome endpoint
- Health endpoint
- Restaurant image upload authentication
- Dish image upload authentication
- Order creation authentication
- Order retrieval authentication
- Order status update authentication
- Support message submission
- User registration
- Valid login
- Invalid login credentials
- Authenticated user profile
- Profile access without authentication
- Invalid registration email
- Invalid login email format

## 11. Main Modules

- AppModule
- AuthModule
- UsersModule
- RestaurantsModule
- DishesModule
- OrdersModule
- SupportMessagesModule
- StorageModule
- UploadsModule

## 12. Configuration and Security

- Global configuration with Joi validation.
- Helmet security middleware.
- Configurable CORS origins.
- Global ValidationPipe with whitelist, forbidNonWhitelisted, and transform.
- JWT authentication guards on protected routes.
- BullMQ background processing.
- Environment-based configuration for application secrets and services.

## 13. Audit and Known Gaps

Project audit documents:

- `AUDIT.md`
- `GAPS.md`

These documents describe inspected implementation details and known limitations. Features not verified by tests are not claimed as complete.

## 14. Security Notes

- Never commit `.env`.
- Never commit local JWT token helper files.
- Do not expose Redis credentials or API keys.
- Keep secrets outside source control.
- Use secure secrets in production environments.

## 15. Project Information

**Project:** Addis Eats Backend API

**Module:** Module 4 – Backend Node.js

**Day:** Day 75 – Capstone Review

**Repository:** https://github.com/dawa-FSD/Module4-Backend-Nodejs

**Project Directory:** `Day75/addis-eats-api`

---

**Day75 Capstone Review – Project Documentation**

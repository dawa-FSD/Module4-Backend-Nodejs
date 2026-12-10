# Day 69 – Postman, Newman and API Testing

## Addis Eats API

This project extends the Addis Eats Backend API with API documentation, Postman collection generation, automated API testing using Newman, and HTML test reporting.

## 1. Technologies Used

- Node.js
- NestJS
- TypeScript
- PostgreSQL / Redis (as configured by the project)
- Swagger / OpenAPI
- Postman
- Newman
- Newman HTML Extra Reporter
- Jest

## 2. Prerequisites

- Node.js and npm installed
- Redis running and configured
- Postman installed
- Project dependencies installed

## 3. Installation

Install project dependencies:

```bash
npm install
```

Create the environment file:

```powershell
Copy-Item .env.example .env
```

Configure the required environment variables in `.env`.

**Security:** Never commit `.env`, passwords, JWT tokens, or other secrets.

## 4. Run the Application

Start the API in development mode:

```bash
npm run start:dev
```

The API runs at:

`http://localhost:3000`

Check the health endpoint:

```powershell
Invoke-RestMethod http://localhost:3000/api/v1/health
```

Keep the API server running while executing Newman tests.

## 5. Swagger Documentation

Swagger UI:

`http://localhost:3000/api/v1/docs`

OpenAPI JSON:

`http://localhost:3000/api/v1/docs-json`

## 6. Postman Collection

The generated Postman collection is:

`postman-collection.json`

Current requests cover:

1. Get Hello
2. Health Check
3. Restaurant Image Upload
4. Dish Image Upload
5. Create Order
6. Get Order
7. Update Order Status
8. Create Support Message

Import the collection into Postman to inspect and execute the requests.

## 7. Run Newman API Tests

Run the automated API test collection:

```bash
npm run test:api
```

The command runs Newman against the local API:

`http://localhost:3000`

## 8. Test Results

Latest verified Newman execution:

| Metric | Result |
|---|---:|
| Requests | 8 |
| Test scripts | 8 |
| Assertions passed | 23 |
| Assertions failed | 0 |

The tests currently verify expected HTTP status codes and response shapes.

Protected endpoints return `401 Unauthorized` because authentication tokens have not yet been configured in the collection.

## 9. HTML Report

Newman generates:

`newman-report.html`

Open the report:

```powershell
Start-Process .\newman-report.html
```

## 10. Build and Unit Tests

Build the project:

```bash
npm run build
```

Run unit tests:

```bash
npm test
```

## 11. Security Requirements

- Never commit `.env` or real credentials.
- Do not hard-code access tokens.
- Use environment variables for local and staging configuration.
- Protected endpoints must be tested with appropriate authentication.
- Negative tests must verify both status codes and response structures.

## 12. Day 69 Acceptance Checklist

- [x] Generate and import an OpenAPI-based Postman collection.
- [x] Configure a Newman npm script.
- [x] Generate an HTML test report.
- [x] Execute the current collection successfully with 23 passing assertions.
- [ ] Organize the complete collection into the required numbered folders.
- [ ] Configure Local and Staging environments.
- [ ] Add customer and staff login setup and save tokens.
- [ ] Configure collection-level authentication.
- [ ] Add at least 30 meaningful requests.
- [ ] Ensure at least half of the assertions test refusal responses with named status codes and response-shape checks.
- [ ] Add the ten Day 63 security attack tests in folder `04`.
- [ ] Add asynchronous queue polling without fixed sleeps.
- [ ] Remove hard-coded IDs and use runtime variables.
- [ ] Verify the complete suite against a fresh database.
- [ ] Verify that breaking one guard causes exactly one folder to fail.
- [ ] Verify that a colleague can run the suite using this README alone.

## 13. Remaining Work

The current Day 69 collection is a partial implementation. The remaining acceptance requirements must be completed and verified before claiming full module completion.

---

**Project:** Addis Eats API
**Program:** CodeOps Full Stack Software Development
**Module:** Module 4 – Backend Development
**Day:** 69 – Postman and Newman API Testing
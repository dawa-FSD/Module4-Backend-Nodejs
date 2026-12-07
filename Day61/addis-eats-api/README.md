# Day 61 — Authentication with JWT (NestJS)

A complete teaching implementation of the Day 61 class exercise:
- Register and login with Argon2id password hashing
- Access JWT (15 minutes) and refresh JWT (7 days)
- Refresh-token hash storage and rotation
- Global JWT guard with `@Public()` exception
- Public restaurant/dish endpoints and protected order endpoints
- Swagger Bearer authentication

## Requirements
- Node.js 20+
- A NestJS project (NestJS 11 recommended)

## Install packages
```bash
npm install @nestjs/config @nestjs/jwt @nestjs/passport passport passport-jwt argon2 class-validator class-transformer
npm install @nestjs/swagger
npm install -D @types/passport-jwt
```

## Environment
Copy `.env.example` to `.env`. Replace both values with long random secrets.
Never commit `.env`.

## Run
```bash
npm run start:dev
```

Base URL: `http://localhost:3000/api/v1`

## Test flow
1. `POST /api/v1/auth/register`
```json
{"email":"student@example.com","password":"StrongPass123!"}
```
2. `POST /api/v1/auth/login` with the same credentials.
3. Copy `accessToken`.
4. Call `GET /api/v1/auth/me` with header:
   `Authorization: Bearer YOUR_ACCESS_TOKEN`
5. Call `POST /api/v1/auth/refresh` with header:
   `Authorization: Bearer YOUR_REFRESH_TOKEN`
6. Use the new access and refresh tokens. The previous refresh token is invalid after rotation.
7. `GET /api/v1/restaurants` works without a token.
8. `GET /api/v1/orders` returns 401 without an access token.

## Demo seed accounts
The in-memory user store is empty at startup. Register an account to test.
The first registered account receives the `customer` role. For a local authorization demo only,
you can change that account's role in `src/users/users.service.ts` to `staff`.
This is an in-memory teaching repository, not persistent production storage.

## Important
- This is a class exercise implementation. Use HTTPS in deployment.
- Do not put secrets, passwords, password hashes, or tokens in logs or Git.
- The refresh token is sent only to `/auth/refresh`; keep it in a Secure, HttpOnly cookie
  in a real browser application. This sample accepts it as a Bearer token to make API testing
  straightforward.

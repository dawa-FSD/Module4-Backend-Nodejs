# Day 63 — API Security

## Install and run

```bash
npm install
cp .env.example .env
npm run start:dev
```

## Endpoints

- GET `/api/v1/health`
- GET `/api/v1/security`
- POST `/api/v1/auth/login`
- POST `/api/v1/auth/register`

The login and register controllers in this teaching scaffold are placeholders. In the existing Addis Eats project, keep the Day 61/62 AuthController and AuthService and add the `@Throttle(...)` decorators to their existing methods. Keep the existing `@Public()` decorators and guards.

## Important integration

If Day 62 already has `AppModule`, do not replace it. Merge `ConfigModule`, `ThrottlerModule`, and the `APP_GUARD` provider into the existing module. Keep all existing modules, providers, guards, filters, and interceptors.

Merge `helmet()`, `enableCors()`, and the global `ValidationPipe` into the existing `main.ts`; do not remove existing pipes, filters, prefixes, or Swagger setup.

CORS is enforced by browsers. It is not authentication or API access control. Keep JWT guards and policies from Day 62.

For production, use HTTPS and a shared rate-limit store such as Redis when running multiple API instances. Only configure proxy trust when the application is actually behind a trusted proxy.

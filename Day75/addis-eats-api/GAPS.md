# Day 75 – Prioritised Remaining Gaps

This document records work that remains incomplete after the Day74 implementation and verification.

## High Priority

1. **Trusted order pricing**
   - Current order lines accept client-supplied `priceSantim`.
   - There is no dish catalogue from which to retrieve trusted prices.
   - Implement catalogue-backed price lookup and capture the unit price when an order is created.
   - Preserve historical order prices when catalogue prices change.

2. **Consistent collection response shape**
   - The current order collection method returns an array.
   - Implement a consistent `Page<T>` response:
     `{ items, total, page, pageSize }`.
   - Add API tests for pagination and response shape.

3. **Restaurant dish sub-resource**
   - A dish catalogue/service is not currently implemented.
   - Design the data model and repository before adding `GET /restaurants/:id/dishes`.
   - Validate restaurant existence and return a paginated response.

4. **Dish update authorization**
   - `PATCH /dishes/:id` is not implemented.
   - Add update validation and restaurant ownership authorization after the dish catalogue exists.
   - Test restaurant-owner access, other-restaurant denial, and staff permissions.

## Medium Priority

5. **Authentication lifecycle**
   - AuthModule and UsersModule are implemented.
   - Registration, login, logout and refresh-token invalidation still require complete end-to-end verification.

6. **Persistent storage**
   - Orders are currently stored in memory.
   - Choose a database and repository strategy.
   - Add migrations and reproducible setup when persistence is implemented.

7. **Support endpoint access**
   - Support-message submission currently has no controller-level JWT guard.
   - Decide whether this endpoint is intentionally public and document the decision.

8. **Configuration boundary**
   - Joi configuration validation exists.
   - Review direct `process.env` usage and use ConfigService consistently.

9. **Notification idempotency**
   - Current idempotency state is in memory.
   - Consider durable idempotency for restart-safe production behavior.

10. **WebSocket CORS**
    - WebSocket origins are hard-coded.
    - Align them with configurable HTTP CORS origins.

## Day74 Verified Results

- TypeScript build passed.
- Jest: 7 suites passed, 50 tests passed.
- AI triage: 20/20 cases passed.
- Newman: 8 requests passed, 23 assertions passed.

## Deferred

- Production payment processing.
- Production email-provider integration.
- Persistent database implementation.
- Complete authentication lifecycle.
- Full authenticated API workflow coverage.

Do not mark an item complete until its implementation, tests, and documentation have been verified.



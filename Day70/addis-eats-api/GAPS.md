# Day 70 – Prioritised Gaps

The following gaps were identified during the capstone audit.

1. **Configuration validation**
   - Add a typed, validated configuration schema.
   - Document required JWT, Redis, CORS, upload and application URL variables.
   - Remove direct process.env access outside the configuration boundary.

2. **Global cross-cutting providers**
   - Review global authentication and authorization guards.
   - Add consistent request logging and request-duration measurement.
   - Add a global exception filter with a consistent error response.
   - Keep the existing ValidationPipe behavior.

3. **Redis and deployment setup**
   - Add a Docker Compose Redis service.
   - Document Redis connection failure and recovery behavior.
   - Verify BullMQ worker behavior when Redis is unavailable.

4. **Seed and reproducible setup**
   - Add an idempotent seed command if the current data layer supports persistence.
   - Document clean setup, environment configuration and startup.
   - Do not claim a database seed exists until implemented and tested.

5. **Authentication and API coverage**
   - AuthModule and UsersModule were not found in the inspected source.
   - Verify public/private route inventory and access behavior.
   - Expand API tests beyond the current Newman collection and document unimplemented demo flows.

## Known Limitations

These are audit findings, not claims that the missing functionality has been completed. Re-test after each implementation change.

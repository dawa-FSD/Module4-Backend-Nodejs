# Day 71 – Capstone Audit

## Project

Addis Eats API – NestJS backend.

## Audit Summary

| Check                | Before                          | Finding                                                                      |
| -------------------- | ------------------------------- | ---------------------------------------------------------------------------- |
| Build                | Passed                          | `npm run build` completed successfully before audit.                         |
| Modules              | 10 including AppModule          | AuthModule and UsersModule are absent.                                       |
| Controllers          | 5                               | App, Restaurants, Dishes, Orders, Support Messages.                          |
| Routes               | 8                               | Root, health, restaurant image, dish image, orders, support messages.        |
| Global configuration | Partial                         | ConfigModule is global, but validation schema is absent.                     |
| Environment access   | 2 direct process.env references | Both are in main.ts for CORS and PORT.                                       |
| Environment example  | Incomplete                      | Only AI_PROVIDER, OPENAI_API_KEY, OPENAI_MODEL were listed.                  |
| Global providers     | Missing                         | APP_GUARD, APP_INTERCEPTOR and APP_FILTER were not found.                    |
| Validation           | Present                         | Global ValidationPipe uses whitelist, forbidNonWhitelisted and transform.    |
| Logging              | Partial                         | Nest Logger exists; request-duration interceptor was not found.              |
| Redis                | Partial                         | BullMQ uses maxRetriesPerRequest: null; reconnect policy needs verification. |
| Docker               | Missing                         | No Docker or Compose file was found in the Day70 parent folder.              |
| Seed                 | Missing                         | No seed script was listed in package.json.                                   |
| API tests            | Present                         | Newman test script exists.                                                   |
| TODO/FIXME/XXX       | 0 found                         | No matching markers were found.                                              |
| console.log          | 0 found                         | No console.log statements were found.                                        |
| forwardRef           | 0 found                         | No forwardRef usage was found.                                               |

## Module Inventory

- AppModule
- AiModule
- RestaurantsModule
- StorageModule
- DishesModule
- JobsQueuesModule
- NotificationsModule
- OrdersModule
- SupportMessagesModule
- UploadsModule

## Route Inventory

| Controller                | Route decorators found            |
| ------------------------- | --------------------------------- |
| AppController             | GET /, GET /health                |
| RestaurantsController     | POST :id/image                    |
| DishesController          | POST :id/image                    |
| OrdersController          | POST /, GET :id, PATCH :id/status |
| SupportMessagesController | POST /                            |

Global prefix: `/api/v1`.

## Security and Validation

- Restaurant and dish image controllers use JwtAuthGuard and PolicyGuard.
- OrdersController uses JwtAuthGuard.
- No APP_GUARD provider was found.
- SupportMessagesController has no local guard in the inspected code.
- ValidationPipe is configured globally in main.ts.
- No global exception filter or request correlation ID was found.

## Money and Logging

- Orders use integer santim values.
- ETB formatting is centralised in format-etb.ts.
- NestJS Logger is used in multiple services.
- Worker failed events are logged.
- Request-duration logging was not found.

## Audit Limitations

This audit records source and configuration findings inspected during the Day70 workflow. It does not claim that untested features work. Route access and runtime failure behavior must be confirmed by tests.

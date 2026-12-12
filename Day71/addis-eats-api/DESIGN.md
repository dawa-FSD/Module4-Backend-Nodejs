# Day 71 – Backend Capstone Design

## Addis Eats Backend API

**Project:** Addis Eats  
**Technology:** Node.js, NestJS, TypeScript  
**Base URL:** `/api/v1`  
**Status:** Design documentation based on Day70 implementation audit.

---

## 1. Purpose and Scope

Addis Eats is a NestJS backend for restaurant and dish image uploads, order management, order tracking, support-message triage, notifications, and background processing.

### In Scope

- Order creation and status management.
- JWT-based authentication and authorization.
- Restaurant and dish image uploads.
- Real-time order tracking with Socket.IO.
- Support-message submission and AI triage.
- Background processing with BullMQ and Redis.
- API validation, security middleware, and Swagger documentation.

### Out of Scope

- Production payment processing.
- A verified persistent database implementation.
- Complete user registration and login endpoints.
- Production email-provider integration.

---

## 2. Data Model

### 2.1 Order Entity

| Field             | Type   | Description             |
| ----------------- | ------ | ----------------------- |
| id                | number | Unique order identifier |
| owner.id          | number | Customer identifier     |
| owner.name        | string | Customer name           |
| owner.email       | string | Customer email          |
| restaurantName    | string | Restaurant name         |
| lines             | array  | Order items             |
| lines.name        | string | Item name               |
| lines.quantity    | number | Item quantity           |
| lines.priceSantim | number | Unit price in santim    |
| totalSantim       | number | Calculated order total  |
| area              | string | Delivery area           |
| status            | string | Current order status    |

### 2.2 ER Diagram

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_LINE : contains
    RESTAURANT ||--o{ ORDER : receives

    USER {
        int id PK
        string name
        string email
        string role
    }

    RESTAURANT {
        int id PK
        string name
    }

    ORDER {
        int id PK
        int ownerId FK
        string restaurantName
        string area
        int totalSantim
        string status
    }

    ORDER_LINE {
        string name
        int quantity
        int priceSantim
    }
```

**Note:** This is a conceptual design. The current Order implementation uses an in-memory array, and the ER diagram does not imply that database tables or foreign-key constraints already exist.

### 2.3 Data Invariants

1. Order IDs must be unique within the running application.
2. Quantity must be an integer greater than or equal to 1.
3. Unit price must be an integer greater than or equal to 1 santim.
4. Total must equal the sum of quantity multiplied by unit price.
5. Only an order owner or an admin can retrieve an order.
6. Money values use integer santim to avoid floating-point currency calculations.
7. Order status must follow the defined state machine in the intended design.

**Current enforcement:** DTO validation enforces item name, quantity, and unit-price constraints. The service calculates totalSantim. Empty order lines are not explicitly rejected by the current DTO.

---

## 3. API Contract

Global prefix: `/api/v1`

| Method | Endpoint                 | Authentication         | Success | Purpose                 |
| ------ | ------------------------ | ---------------------- | ------- | ----------------------- |
| GET    | `/`                      | Public                 | 200     | API welcome response    |
| GET    | `/health`                | Public                 | 200     | Health check            |
| POST   | `/restaurants/:id/image` | JWT + manage policy    | 201     | Upload restaurant image |
| POST   | `/dishes/:id/image`      | JWT + manage policy    | 201     | Upload dish image       |
| POST   | `/orders`                | JWT                    | 201     | Create an order         |
| GET    | `/orders/:id`            | JWT + owner/admin      | 200     | Retrieve an order       |
| PATCH  | `/orders/:id/status`     | JWT + admin/permission | 200     | Update order status     |
| POST   | `/support-messages`      | No controller guard    | 201     | Submit support message  |

### 3.1 Request and Response Shapes

**Create order — POST `/orders`**

Request:

```json
{
  "restaurantName": "Addis Eats Test Restaurant",
  "area": "Bole",
  "lines": [
    {
      "name": "Burger",
      "quantity": 2,
      "priceSantim": 18000
    }
  ]
}
```

Response shape:

```json
{
  "id": 1,
  "owner": {
    "id": 1,
    "name": "customer",
    "email": "customer@example.com"
  },
  "restaurantName": "Addis Eats Test Restaurant",
  "lines": [
    {
      "name": "Burger",
      "quantity": 2,
      "priceSantim": 18000
    }
  ],
  "totalSantim": 36000,
  "area": "Bole",
  "status": "pending"
}
```

**Retrieve order — GET `/orders/:id`**

Returns the order object when the authenticated user is its owner or an admin.

**Update order status — PATCH `/orders/:id/status`**

Request:

```json
{
  "status": "preparing"
}
```

The current controller accepts these values:

- pending
- confirmed
- preparing
- ready
- delivered
- cancelled

**Support message — POST `/support-messages`**

Request:

```json
{
  "message": "My delivery is late."
}
```

Response:

```json
{
  "id": 1,
  "status": "RECEIVED"
}
```

**Image upload**

- Content type: `multipart/form-data`
- Field name: `file`
- Supported image MIME types: JPEG, PNG, WebP.
- Requires JWT and manage policy.

### 3.2 Standard HTTP Error Expectations

| Status | Meaning                                                              |
| ------ | -------------------------------------------------------------------- |
| 400    | Invalid request or validation failure                                |
| 401    | Missing or invalid authentication token                              |
| 403    | Authenticated user lacks permission                                  |
| 404    | Requested resource does not exist                                    |
| 409    | Conflict, including invalid state transitions in the intended design |
| 413    | Uploaded/request payload exceeds configured limit                    |

These are design expectations; not every status has been verified for every endpoint.

---

## 4. Architecture

### 4.1 Layer Architecture

```mermaid
flowchart TB
    Client[Web or Mobile Client]
    API[HTTP Controllers]
    Guards[JWT Guards and Policy Guards]
    Services[Application Services]
    Modules[NestJS Modules]
    Infra[Infrastructure Services]
    External[Redis, File Storage, AI Provider, Mailer]

    Client --> API
    API --> Guards
    Guards --> Services
    Services --> Modules
    Modules --> Infra
    Infra --> External
```

### 4.2 Module Dependency Graph

```mermaid
flowchart TD
    App[AppModule]
    Config[ConfigModule]
    Orders[OrdersModule]
    Support[SupportMessagesModule]
    Restaurants[RestaurantsModule]
    Dishes[DishesModule]
    Uploads[UploadsModule]
    Storage[StorageModule]
    Notifications[NotificationsModule]
    Jobs[JobsQueuesModule]
    AI[AiModule]

    App --> Config
    App --> Orders
    App --> Support
    App --> Restaurants
    App --> Dishes
    App --> Uploads

    Orders --> Notifications
    Orders --> Jobs
    Support --> AI
    Support --> Jobs
    Restaurants --> Uploads
    Dishes --> Uploads
    Uploads --> Storage
    Notifications --> Jobs
    Notifications --> AI
```

### 4.3 Order State Machine

The intended business workflow has exactly six valid transitions:

1. PENDING → PREPARING: restaurant accepts.
2. PENDING → CANCELLED: customer or restaurant refuses.
3. PREPARING → ON_THE_WAY: courier collects the order.
4. PREPARING → CANCELLED: restaurant cancels.
5. ON_THE_WAY → DELIVERED: courier delivers.
6. DELIVERED and CANCELLED are terminal states.

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> PREPARING: Restaurant accepts
    PENDING --> CANCELLED: Customer or restaurant refuses
    PREPARING --> ON_THE_WAY: Courier collects
    PREPARING --> CANCELLED: Restaurant cancels
    ON_THE_WAY --> DELIVERED: Courier delivers
    DELIVERED --> [*]
    CANCELLED --> [*]
```

An invalid transition should return HTTP 409 Conflict.

**Current divergence:** The implementation currently accepts `confirmed` and `ready` as status values and does not enforce the intended transition rules.

---

## 5. Cross-Cutting Concerns

### Authentication and Authorization

- JWT Bearer token authentication is implemented in JwtAuthGuard.
- Restaurant and dish image controllers use PolicyGuard and the `manage` policy.
- Order retrieval checks ownership or admin role.
- Order status updates require admin role or `orders:update` permission.
- No AuthModule or UsersModule was found in the inspected source.

### Validation

- Global ValidationPipe is enabled.
- `whitelist`, `forbidNonWhitelisted`, and `transform` are enabled.
- DTOs use class-validator and class-transformer.
- Joi validates application configuration through ConfigModule.

### Security

- Helmet middleware is enabled.
- CORS origins are configurable.
- Image uploads validate file type and size.
- JWT secrets and Redis credentials must remain private.

### Background Jobs and Notifications

- BullMQ uses Redis connections.
- Notification and support-triage queues are registered.
- Order notification jobs use retry attempts and exponential backoff.
- Notification service uses an in-memory idempotency set.

### Real-Time Tracking

- Socket.IO namespace: `/orders`.
- Connections require JWT authentication.
- Users join their user room.
- Restaurant users can join restaurant rooms.
- Authorized users can watch an order.
- Status changes emit `order:status`.

### API Documentation and Operations

- Swagger is configured at `/api/v1/docs`.
- Application shutdown hooks are enabled.
- Static assets are served from the public directory.
- NestJS Logger is used in application services and the WebSocket gateway.

---

## 6. Architecture Decision Records (ADRs)

### ADR-001: Store Money as Integer Santim

**Decision:** Store prices and totals as integer santim.

**Reason:** Avoid floating-point rounding errors in currency calculations.

**Trade-off:** Values require formatting when displayed as ETB.

### ADR-002: Hide Unauthorized Order Access

**Decision:** Order access is restricted to the owner or an admin.

**Reason:** Prevent users from accessing other customers' orders.

**Trade-off:** Current implementation returns 403 for both missing and unauthorized orders.

### ADR-003: Separate Application Logic from Infrastructure

**Decision:** Use NestJS modules and injectable services to separate responsibilities.

**Reason:** Improve maintainability and make infrastructure components replaceable.

**Trade-off:** Current order storage remains an in-memory array and is not yet backed by a persistent repository.

### ADR-004: Process Notifications Asynchronously

**Decision:** Use BullMQ and Redis for background notification jobs.

**Reason:** Avoid blocking order creation while notification work is processed.

**Trade-off:** Redis availability and worker reliability must be monitored.

### ADR-005: Keep Payment Processing Out of Scope

**Decision:** Payment processing is excluded from this capstone design.

**Reason:** Keep the current project focused on ordering, tracking, uploads, and support.

**Trade-off:** A production ordering workflow will need a secure payment integration.

---

## 7. Known Divergences and Priorities

The following differences compare the intended design with the inspected implementation.

| Priority | Area                   | Current implementation                                   | Intended design / follow-up                                       |
| -------- | ---------------------- | -------------------------------------------------------- | ----------------------------------------------------------------- |
| High     | Order state machine    | Arbitrary accepted status values                         | Enforce six valid transitions; return 409 for invalid transitions |
| High     | Order persistence      | In-memory array                                          | Introduce persistent storage and repository abstraction           |
| High     | Authentication         | JWT guard exists; no AuthModule or UsersModule           | Define complete authentication and user-management flows          |
| High     | Support endpoint       | No controller-level JWT guard                            | Decide and document public/private access policy                  |
| Medium   | API errors             | Missing and unauthorized orders return 403               | Review consistent 403/404 policy                                  |
| Medium   | Order DTO              | Empty lines are not explicitly rejected                  | Require at least one order line                                   |
| Medium   | Configuration boundary | Joi schema exists; main.ts reads process.env directly    | Use ConfigService consistently                                    |
| Medium   | Notifications          | In-memory idempotency sets                               | Consider durable idempotency for production                       |
| Medium   | WebSocket CORS         | Origins are hard-coded                                   | Align with configurable HTTP CORS origins                         |
| Medium   | API contract           | Current status values differ from intended state machine | Align API documentation and implementation                        |

### Existing Strengths

- Joi configuration validation is present.
- Global request validation is configured.
- Helmet and CORS are enabled.
- Swagger documentation is available.
- BullMQ background queues are registered.
- Image upload validation is implemented.
- Order ownership checks are implemented.

### Peer Review Questions

1. Should support-message submission require authentication?
2. Should unauthorized order access return 403 or 404?
3. Which role is allowed to perform each order-state transition?
4. What persistent database and repository design should replace in-memory order storage?
5. How should notification idempotency survive application restarts?

### Additional ADR Homework

Write an ADR explaining the choice of persistent database and repository strategy for production order storage.

---

## Verification Note

This document is based on source-code inspection of the Day71 copy of the Day70 project. It describes observed implementation separately from intended design. It does not claim that unimplemented features or unverified runtime behavior are complete.

**Day71 deliverable:** Design documentation and architecture diagrams. Implementation fixes are deferred to the following development days.

### ADR-006: Choose a Persistent Database and Repository Strategy (Homework)

**Status:** Proposed — student decision required.

**Context:** Orders are currently stored in an in-memory array. Data is lost when the application restarts.

**Decision:** To be completed by the student. Select a production database and explain how a repository abstraction will isolate database operations from application services.

**Options to evaluate:**

- PostgreSQL with TypeORM or Prisma.
- MongoDB with Mongoose.

**Evaluation criteria:**

- Data consistency and transactions.
- Relationship support.
- Query and reporting requirements.
- Migration and maintenance.
- Testing and deployment.

**Consequences:** Document the selected database, repository interface, migration strategy, and trade-offs.

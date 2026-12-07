# Addis Eats API – Day 57

## REST API Design

This project is a versioned REST API built with **NestJS and TypeScript** as part of IBT College CodeOps – Module 4, Day 57.

## Technologies Used

- Node.js
- NestJS
- TypeScript
- Express
- REST API
- PowerShell / cURL

## Project Structure

```text
src/
├── restaurants/
│   ├── restaurants.controller.ts
│   ├── restaurants.service.ts
│   └── restaurants.module.ts
├── dishes/
│   ├── dishes.controller.ts
│   ├── dishes.service.ts
│   └── dishes.module.ts
├── orders/
│   ├── orders.controller.ts
│   ├── orders.service.ts
│   └── orders.module.ts
├── app.controller.ts
├── app.module.ts
└── main.ts

docs/
└── api-standard.md

README.md
```

## Installation

Install dependencies:

```bash
npm install
```

## Run the Application

Start development server:

```bash
npm run start:dev
```

The API runs at:

```text
http://localhost:3000
```

## API Versioning

This API uses URI versioning.

Base URL:

```text
http://localhost:3000/api/v1
```

Unversioned endpoints are not supported.

## API Endpoints

| Method | Endpoint                  | Description         |
| ------ | ------------------------- | ------------------- |
| GET    | `/api/v1/restaurants`     | Get all restaurants |
| GET    | `/api/v1/restaurants/:id` | Get one restaurant  |
| POST   | `/api/v1/restaurants`     | Create restaurant   |
| GET    | `/api/v1/dishes`          | Get all dishes      |
| GET    | `/api/v1/dishes/:id`      | Get one dish        |
| POST   | `/api/v1/dishes`          | Create dish         |
| GET    | `/api/v1/orders`          | Get all orders      |
| POST   | `/api/v1/orders`          | Create order        |
| DELETE | `/api/v1/orders/:id`      | Delete order        |

## Query Parameters

### Sorting

Use `sort` to sort resources.

Descending order uses a minus sign:

```text
/api/v1/orders?sort=-totalSantim
```

### Field Selection

Return only selected fields:

```text
/api/v1/restaurants?fields=id,name
```

### Filtering

Examples:

```text
/api/v1/restaurants?area=Bole,Piazza
/api/v1/dishes?category=Traditional,Vegetarian
/api/v1/orders?status=Pending,Confirmed
```

## HTTP Status Codes

| Status | Meaning     |
| ------ | ----------- |
| 200    | OK          |
| 201    | Created     |
| 204    | No Content  |
| 400    | Bad Request |
| 404    | Not Found   |

## Testing

The following API behaviors were tested:

- GET endpoints return `200 OK`.
- Unversioned restaurant endpoint returns `404 Not Found`.
- POST restaurant returns `201 Created`.
- POST response includes a `Location` header.
- Sorting supports descending order.
- Field selection returns only requested fields.
- DELETE returns `204 No Content`.
- Repeating DELETE also returns `204 No Content`.

## Documentation

Detailed API conventions and standards are documented in:

```text
docs/api-standard.md
```

## Learning Objectives

- Understand REST resource naming.
- Apply HTTP methods correctly.
- Implement URI API versioning.
- Use HTTP status codes.
- Implement sorting and filtering.
- Support field selection.
- Understand Location headers.
- Implement idempotent DELETE operations.

## Author

IBT College – CodeOps Full Stack Software Development

Module 4 – Day 57: REST API Design

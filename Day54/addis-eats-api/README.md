# Day 54 – Wiring the Orders Module

## Module 4: Node.js + NestJS

IBT College Canada  
CodeOps – Full Stack Software Development

## Project Overview

This project integrates the Day 53 Orders Module into a NestJS application.

It demonstrates Dependency Injection, NestJS Modules, Controllers, Services, DTO validation, and REST API endpoints.

## Features

- Orders Module
- Orders Controller
- Order Service
- Repository Pattern
- Dependency Injection
- CreateOrderDto
- Class Validator
- Global ValidationPipe
- GET all orders
- GET order by ID
- POST new order

## API Endpoints

| Method | Endpoint        | Description     |
| ------ | --------------- | --------------- |
| GET    | /api/orders     | Get all orders  |
| GET    | /api/orders/:id | Get order by ID |
| POST   | /api/orders     | Create an order |

## Validation

- Customer must be a non-empty string.
- Area must be valid.
- totalSantim must be a non-negative integer.
- TeleBirr phone is optional.
- Extra fields are removed using whitelist validation.

## Installation

```bash
npm install
npm install class-validator class-transformer
```

## Run Application

```bash
npm run start:dev
```

## Test API

Use the requests.http file to test the three API endpoints.

## Learning Outcomes

1. NestJS Modules and Controllers.
2. Dependency Injection.
3. Repository Pattern.
4. DTO Validation.
5. REST API Development.
6. Global ValidationPipe.
7. TypeScript Type Safety.

## Conclusion

This project demonstrates how to integrate a TypeScript Orders Module into NestJS and expose its functionality through HTTP endpoints.

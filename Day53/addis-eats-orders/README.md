# Day 53 – Orders Module

## Module 4: Node.js + TypeScript

**IBT College Canada – CodeOps Full Stack Software Development**

## Project Overview

This project implements an Orders Module using TypeScript.

The main goal is to organize order-related code using TypeScript types, interfaces, classes, custom errors, generics, and barrel exports.

## Project Structure

src/
├── orders/
│ ├── order.types.ts
│ ├── order.errors.ts
│ ├── order.repository.ts
│ ├── order.service.ts
│ └── index.ts
│
└── main.ts

starter/
├── orders/
├── seed-orders.ts
└── tsconfig.json

README.md

## Features

### 1. Order Types

- Order
- Dish
- Area
- OrderStatus

### 2. Custom Errors

- OrderNotFoundError
- PaymentDeclinedError

### 3. Order Repository

- OrderRepository interface
- InMemoryOrderRepository class
- Uses Map<number, Order>
- Find orders by ID
- Return all orders

### 4. Order Service

- Find an order by ID
- Throw OrderNotFoundError when an order does not exist
- Calculate delivery fees by area
- Summarise orders using TypeScript Generics

### 5. Barrel Exports

The index.ts file re-exports all four modules.

## TypeScript Requirements

- Strict mode enabled
- No any types
- No string errors
- Explicit return types
- Generic summarise method
- Type-safe delivery fees
- All imports go through the barrel file

## How to Run

### Step 1: Install Dependencies

npm install

### Step 2: Start TypeScript Watch Mode

npx tsc --watch

### Step 3: Check Compilation

npx tsc --noEmit

## Acceptance Criteria

| Requirement               | Status    |
| ------------------------- | --------- |
| TypeScript strict mode    | Completed |
| Zero TypeScript errors    | To verify |
| No any types              | Completed |
| Custom error classes      | Completed |
| OrderRepository interface | Completed |
| In-memory Map repository  | Completed |
| feesByArea()              | Completed |
| Generic summarise()       | Completed |
| Barrel exports            | Completed |

## Learning Outcomes

After completing this assignment, I can:

1. Create and export TypeScript types and interfaces.
2. Build custom error classes.
3. Implement repository patterns.
4. Use Map to store data.
5. Apply dependency injection.
6. Understand TypeScript Generics.
7. Use keyof and indexed access types.
8. Organize modules using barrel exports.

## Conclusion

This assignment demonstrates how to build a structured, reusable, and type-safe Orders Module using TypeScript.

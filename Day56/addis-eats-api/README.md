# Day 56 - Routing and Controllers

## Project

Addis Eats API

## Features

- Get all orders
- Filter orders by status
- Filter orders by area
- Sort orders
- Pagination with limit and offset
- Get pending orders
- Get orders by restaurant
- Update order status
- Delete orders

## Response Format

All collection endpoints return:

{
"items": [],
"total": 14,
"limit": 5,
"offset": 0
}

## Validation

- Limit minimum: 1
- Limit maximum: 50
- Offset minimum: 0
- Status must be a valid OrderStatus
- Area must be a valid Area

## Acceptance Criteria

1. /orders/pending appears above /orders/:id.
2. ?limit=999 returns 400.
3. /restaurants/99/orders returns 404.
4. DELETE returns 204 with an empty body.
5. Every collection endpoint returns Page<T>.

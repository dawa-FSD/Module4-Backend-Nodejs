
# Addis Eats API Standard

## 1. API Naming Rules

1. Use plural nouns for collection resources.
2. Use lowercase resource names.
3. Use hyphens for multi-word resource names.
4. Do not use verbs in resource URLs.
5. Use HTTP methods to describe actions.
6. Use resource IDs to identify individual resources.
7. Use nested URLs only for genuine relationships.
8. Do not expose database table names in URLs.
9. Keep URL naming consistent across all resources.

All nine routes follow these naming rules.

## 2. API Versioning

This API uses URI versioning.

Base path: `/api/v1`

Unversioned paths are not supported.

## 3. Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/v1/restaurants | List restaurants |
| GET | /api/v1/restaurants/:id | Get one restaurant |
| POST | /api/v1/restaurants | Create restaurant |
| GET | /api/v1/dishes | List dishes |
| GET | /api/v1/dishes/:id | Get one dish |
| POST | /api/v1/dishes | Create dish |
| GET | /api/v1/orders | List orders |
| POST | /api/v1/orders | Create order |
| DELETE | /api/v1/orders/:id | Delete order |

## 4. HTTP Methods

- GET: Read resources.
- POST: Create resources.
- PATCH: Partially update a resource.
- DELETE: Remove a resource.

## 5. Response Shapes

Collection responses return JSON arrays.

Single-resource responses return JSON objects.

Create responses return the created resource and a Location header.

Delete responses return an empty body.

## 6. Query Parameters

- sort: Sort by a field.
- Prefix sort with `-` for descending order.
- area: Filter restaurants by comma-separated areas.
- category: Filter dishes by comma-separated categories.
- status: Filter orders by comma-separated statuses.
- fields: Select fields in restaurant and dish collections.

Examples:

`?sort=-totalSantim`

`?area=Bole,Piazza`

`?status=Pending,Confirmed`

`?fields=id,name,area`

Reserved query parameter names:

`sort`, `fields`, `page`, `limit`, `area`, `category`, `status`.

## 7. Status Codes

- 200 OK: Successful GET.
- 201 Created: Successful POST.
- 204 No Content: Successful DELETE.
- 400 Bad Request: Invalid request.
- 404 Not Found: Resource not found.

## 8. Idempotency

DELETE returns 204 whether the resource exists or has already been deleted.

## 9. Create Response

Every POST endpoint must return status 201 and a Location header pointing to the created resource.

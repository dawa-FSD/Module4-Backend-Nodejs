# Day 64 — File Uploads

## Install and run

```bash
npm install
cp .env.example .env
npm run start:dev
```

Set `UPLOAD_DIR=uploads` in `.env`.

## Upload endpoints

- POST `/api/v1/restaurants/1/image`
- POST `/api/v1/dishes/1/image`

Use `multipart/form-data` with the field name `file`.

This teaching scaffold seeds restaurant ID 1 and dish ID 1 in an in-memory repository. Replace `ImageRecordRepository` with the real Day 62 database repositories before production.

## Security

- 2 MB maximum upload.
- Multer memory storage and one file per request.
- ParseFilePipe performs early MIME and size checks.
- `file-type` checks actual file bytes (magic number).
- The original filename and claimed MIME type are not used to create stored paths.
- Sharp converts to WebP, resizes full and thumbnail variants, and strips metadata by re-encoding.
- UUIDs create unpredictable storage keys.
- The local storage adapter rejects path traversal.
- Replacing an image removes the old pair; a failed repository write rolls back the new pair.
- `@CheckPolicy("manage")` protects both endpoints. `PolicyGuard` expects the existing Day 62 authentication layer to attach `request.user` with `role: "admin"` or `permissions: ["manage"]`.

## Integrate with Day 62 and 63

In your real Day 62 application, keep your existing JWT guard, policy decorator/guard, repositories, controllers, and AppModule. Replace the scaffold `PolicyGuard` with your Day 62 policy guard and keep its authentication guard active. Merge the upload route methods into the existing restaurant and dish controllers instead of replacing them.

The in-memory repository is only for running this class exercise by itself; it is not persistent database storage. A production implementation must store `imageKey`, `thumbnailKey`, original display name, detected/processed MIME type, and sizes in the database. Generate image URLs from keys when returning responses; do not persist URLs.

For a production multi-tenant API, enforce the 10 MB per-restaurant stored-bytes quota transactionally in the database before accepting the upload. The quota check belongs in the application service/repository transaction, not in Multer or the controller.

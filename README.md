## Database (MongoDB + Mongo Express)

The project ships with a `docker-compose.yml` that runs MongoDB and the Mongo Express web UI.

Start the services:

```bash
docker compose up -d
```

Stop them:

```bash
docker compose down        # keep data
docker compose down -v     # also delete the data volume
```

### Credentials

> These are local development credentials only. Change them before using this setup anywhere else.

**MongoDB**

| Field    | Value       |
| -------- | ----------- |
| Host     | `localhost` |
| Port     | `27017`     |
| Username | `admin`     |
| Password | `admin123`  |
| Database | `worklane`  |
| Auth DB  | `admin`     |

Connection string:

```
mongodb://admin:admin123@localhost:27017/worklane?authSource=admin
```

**Mongo Express** (web UI)

| Field    | Value                                          |
| -------- | ---------------------------------------------- |
| URL      | [http://localhost:8081](http://localhost:8081) |
| Username | `admin`                                        |
| Password | `admin123`                                     |

Data is persisted in the `mongo-data` Docker volume.

## API

API routes live under `src/app/api`. Every route handler is wrapped with `withErrorHandler` (`src/lib/with-error-handler.ts`) and returns an `IApiResponse<T>` body (`src/auxiliary/api-response.ts`):

```ts
interface IApiResponse<T> {
  isSuccess: boolean;
  data: T;
  error?: string;
  httpStatusCode?: HttpStatusCode;
  message: string;
}
```

Example route:

```ts
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { withErrorHandler } from "@lib/with-error-handler";

export const GET = withErrorHandler(async (request) => {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) throw AppError.badRequest("id is required");

  const body = ApiResponse.ok({ id });
  return Response.json(body, { status: body.httpStatusCode });
});
```

Errors thrown inside a handler are converted to an `IApiResponse` with the matching status code:

| Error                                     | Status          |
| ----------------------------------------- | --------------- |
| `AppError` (e.g. `AppError.conflict()`)   | its own status  |
| Zod / Mongoose validation error           | 400             |
| Invalid ObjectId (`CastError`)            | 400             |
| Invalid JSON body                         | 400             |
| MongoDB duplicate key (`11000`)           | 409             |
| Anything else                             | 500             |

Field-level validation errors are returned in `data` as `{ [field]: message }`. Unexpected errors are logged on the server and return a generic message.

### Mongoose list queries

Use `ApiFeatures` with a Mongoose list query and `request.nextUrl.searchParams`. Pass the public fields that the endpoint allows clients to filter or sort by:

```ts
const features = new ApiFeatures(query, request.nextUrl.searchParams)
  .filter(["status", "createdAt"])
  .sort(["createdAt", "_id"])
  .limit()
  .offset();

const rows = await features.query.exec();
```

For example: `?status=active&createdAt[gte]=2026-01-01&sort=-createdAt,_id&limit=20&offset=40`.
Filters support equality and the `eq`, `gt`, `gte`, `lt`, and `lte` operators. `limit` must be positive and `offset` must be non-negative. Omitted parameters leave the original query unchanged.

### Health check

```bash
curl http://localhost:3000/api/health
```

Returns `200` with the database status when the app and MongoDB are up:

```json
{
  "isSuccess": true,
  "data": {
    "status": "ok",
    "database": "connected",
    "uptime": 42,
    "timestamp": "2026-12-08T19:30:00.000Z"
  },
  "httpStatusCode": 200,
  "message": "OK"
}
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

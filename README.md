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

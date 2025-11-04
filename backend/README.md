# Backend

This package exposes a lightweight Express server that proxies read-only requests to an Oracle Database. The service is intended to be run alongside the rest of the project and can be adapted to match the queries required by the frontend.

## Prerequisites

- Node.js 18 or later
- Oracle Client libraries (required by the [`oracledb`](https://www.npmjs.com/package/oracledb) driver). Refer to the driver documentation for installation instructions.

## Installation

From the `backend/` directory install the dependencies:

```bash
npm install
```

## Environment configuration

The service uses environment variables for all Oracle credentials and runtime options. Create a `.env` file (or export the variables via your shell) with the following values:

| Variable | Description |
| --- | --- |
| `PORT` | (Optional) Port for the HTTP server. Defaults to `3001`. |
| `ORACLE_USER` | Username used to connect to the Oracle instance. |
| `ORACLE_PASSWORD` | Password for the Oracle user. |
| `ORACLE_CONNECTION_STRING` | Connection string in the form accepted by the Oracle client (e.g. `host:port/service`). |
| `ORACLE_ALLOWED_TABLES` | (Optional) Comma-separated whitelist of table names that can be queried via the REST endpoint. If omitted any table name is accepted. |
| `ORACLE_DEFAULT_LIMIT` | (Optional) Default number of rows returned per request. Defaults to `100`. |
| `ORACLE_MAX_LIMIT` | (Optional) Maximum number of rows returned per request. Defaults to `1000`. |
| `ORACLE_POOL_MIN` | (Optional) Minimum number of connections maintained in the pool. Defaults to `0`. |
| `ORACLE_POOL_MAX` | (Optional) Maximum number of connections in the pool. Defaults to `4`. |
| `ORACLE_POOL_INCREMENT` | (Optional) Number of connections opened when the pool needs to grow. Defaults to `1`. |

## Development

Run the development server with TypeScript transpilation on the fly:

```bash
npm run dev
```

## Production build

Compile the TypeScript sources and start the compiled JavaScript output:

```bash
npm run build
npm start
```

The server exposes two routes by default:

- `GET /api/health`: Simple liveness check.
- `GET /api/tables/:tableName?limit=50`: Fetches rows from the specified table. The route enforces the whitelist configured via `ORACLE_ALLOWED_TABLES` and limits the number of rows returned.

## Programmatic usage

The Express application is exported from `src/app.ts` so it can be imported in automated tests or other tooling without starting
the HTTP listener immediately. Use the helpers below:

```ts
import { app, startServer, stopServer } from './src/app';

const server = await startServer();
// ... run integration tests ...
await stopServer(server);
```

This pattern ensures the Oracle connection pool is initialised once per test run and closed again when the server shuts down.

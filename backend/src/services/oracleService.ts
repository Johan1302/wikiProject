import oracledb, { BindParameters, ExecuteOptions, Pool } from 'oracledb';

let pool: Pool | undefined;

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function parseInteger(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseAllowedTables(): Set<string> | undefined {
  const value = process.env.ORACLE_ALLOWED_TABLES;
  if (!value) {
    return undefined;
  }

  const items = value
    .split(',')
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean);

  return items.length > 0 ? new Set(items) : undefined;
}

const allowedTables = parseAllowedTables();
const defaultLimit = parseInteger(process.env.ORACLE_DEFAULT_LIMIT, 100);
const maxLimit = parseInteger(process.env.ORACLE_MAX_LIMIT, 1000);

export async function initializePool(): Promise<Pool> {
  if (pool) {
    return pool;
  }

  const user = requiredEnv('ORACLE_USER');
  const password = requiredEnv('ORACLE_PASSWORD');
  const connectString = requiredEnv('ORACLE_CONNECTION_STRING');

  pool = await oracledb.createPool({
    user,
    password,
    connectString,
    poolMin: parseInteger(process.env.ORACLE_POOL_MIN, 0),
    poolMax: parseInteger(process.env.ORACLE_POOL_MAX, 4),
    poolIncrement: parseInteger(process.env.ORACLE_POOL_INCREMENT, 1)
  });

  return pool;
}

export async function closePool(): Promise<void> {
  if (!pool) {
    return;
  }

  await pool.close(10);
  pool = undefined;
}

async function getPool(): Promise<Pool> {
  if (!pool) {
    throw new Error('Oracle connection pool has not been initialized. Call initializePool() first.');
  }

  return pool;
}

export async function runQuery<T = Record<string, unknown>>(
  sql: string,
  binds: BindParameters = {},
  options: ExecuteOptions = {}
): Promise<T[]> {
  const activePool = await getPool();
  const connection = await activePool.getConnection();

  try {
    const result = await connection.execute<T>(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      ...options
    });

    return (result.rows ?? []) as T[];
  } finally {
    await connection.close();
  }
}

function sanitizeTableName(tableName: string): string {
  const sanitized = tableName.replace(/[^A-Za-z0-9_]/g, '').toUpperCase();
  if (!sanitized) {
    throw new Error('Invalid table name');
  }

  if (allowedTables && !allowedTables.has(sanitized)) {
    throw new Error(`Table ${sanitized} is not allowed for querying.`);
  }

  return sanitized;
}

export async function fetchTableRows<T = Record<string, unknown>>(
  tableName: string,
  limit?: number
): Promise<T[]> {
  const sanitizedTable = sanitizeTableName(tableName);
  const requestedLimit = typeof limit === 'number' && Number.isFinite(limit) ? limit : defaultLimit;
  const safeLimit = Math.max(1, Math.min(requestedLimit, maxLimit));

  const sql = `SELECT * FROM ${sanitizedTable} WHERE ROWNUM <= :limit`;
  return runQuery<T>(sql, { limit: safeLimit });
}

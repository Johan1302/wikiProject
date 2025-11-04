import cors from 'cors';
import express from 'express';
import type { Server } from 'http';
import { closePool, fetchTableRows, initializePool } from './services/oracleService';

export const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/tables/:tableName', async (req, res) => {
  const { tableName } = req.params;
  const limit = req.query.limit ? Number(req.query.limit) : undefined;

  try {
    const rows = await fetchTableRows(tableName, limit);
    res.json({ rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: message });
  }
});

export async function startServer(port: number = PORT): Promise<Server> {
  await initializePool();

  const server = app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
  });

  let shuttingDown = false;
  const handleSignal = (signal: NodeJS.Signals) => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    console.log(`Received ${signal} - shutting down HTTP server`);

    stopServer(server)
      .then(() => process.exit(0))
      .catch((error) => {
        console.error('Error during shutdown', error);
        process.exit(1);
      });
  };

  const signalHandlers = new Map<NodeJS.Signals, () => void>();
  (['SIGINT', 'SIGTERM'] as NodeJS.Signals[]).forEach((signal) => {
    const handler = () => handleSignal(signal);
    signalHandlers.set(signal, handler);
    process.once(signal, handler);
  });

  server.on('close', () => {
    signalHandlers.forEach((handler, signal) => {
      process.off(signal, handler);
    });
    signalHandlers.clear();
  });

  return server;
}

export async function stopServer(server: Server): Promise<void> {
  let serverError: unknown;

  await new Promise<void>((resolve) => {
    server.close((error) => {
      if (error) {
        serverError = error;
      }
      resolve();
    });
  });

  try {
    await closePool();
  } catch (error) {
    if (!serverError) {
      serverError = error;
    } else {
      console.error('Error closing Oracle connection pool', error);
    }
  }

  if (serverError) {
    throw serverError;
  }
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Failed to start server', error);
    process.exit(1);
  });
}

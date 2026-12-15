import { createCoilGuardServer } from './src/server/app';
import { logger } from './src/server/logger';

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const { server, wss, stopTimers } = await createCoilGuardServer({
    attachFrontend: true,
    enableBackgroundTimers: true,
  });

  server.listen(PORT, '0.0.0.0', () => {
    logger.info({ port: PORT }, 'CoilGuard server listening');
  });

  let shuttingDown = false;
  function shutdown(signal: string) {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'Graceful shutdown initiated');
    stopTimers();

    for (const client of wss.clients) {
      try {
        client.close(1001, 'Server shutting down');
      } catch {
        client.terminate();
      }
    }

    const forceTimer = setTimeout(() => {
      logger.warn('Forcing server exit after shutdown timeout');
      process.exit(1);
    }, 5000);
    forceTimer.unref();

    server.close(() => {
      clearTimeout(forceTimer);
      logger.info('CoilGuard HTTP and WebSocket servers closed cleanly');
      process.exit(0);
    });
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  logger.fatal({ err: err instanceof Error ? err.message : String(err) }, 'Fatal server startup failure');
  process.exit(1);
});

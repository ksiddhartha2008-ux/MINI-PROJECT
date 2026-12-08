import { createCoilGuardServer } from './src/server/app';

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const { server } = await createCoilGuardServer({
    attachFrontend: true,
    enableBackgroundTimers: true,
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`CoilGuard server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup failure:', err);
  process.exit(1);
});

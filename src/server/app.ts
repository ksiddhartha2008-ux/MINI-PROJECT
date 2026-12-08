import http from 'http';
import path from 'path';
import express, { type Express } from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import {
  AcknowledgeAlertSchema,
  BenchmarkAnalyzeSchema,
  FaultInjectionSchema,
  ID_PATTERN,
  RoleUpdateSchema,
  SnapshotCreateSchema,
  ThresholdInputSchema,
} from '../shared/schemas';
import { buildHistoricalSeries, type LongitudinalPoint } from '../shared/dsp';
import {
  acknowledgeAlertAndAuditAdmin,
  fetchRecentSnapshotsAdmin,
  isPermissionDeniedError,
  loadHydrationStateFromFirestore,
  refreshThresholdFromFirestore,
  seedFleetIfEmptyAdmin,
  stampUserRoleAndAuditAdmin,
  verifyFirebaseIdToken,
  writeAuditLogAdmin,
  writeFaultAlertAndAuditAdmin,
  writeLongitudinalSnapshotAdmin,
  writeThresholdConfigAndAuditAdmin,
  type TokenVerifierFn,
} from './firebaseAdmin';
import {
  createFirebaseAuthMiddleware,
  createRateLimiter,
  isAllowedOrigin,
  requireRole,
  securityHeadersMiddleware,
  strictOriginCheck,
  type AuthenticatedRequest,
} from './security';
import { CoilTelemetryEngine, telemetryEngine as defaultEngine } from './telemetryEngine';

export interface CreateServerOptions {
  engine?: CoilTelemetryEngine;
  verifyToken?: TokenVerifierFn;
  attachFrontend?: boolean;
  enableBackgroundTimers?: boolean;
  mutateLimitMax?: number;
  readLimitMax?: number;
  skipFirestoreSideEffects?: boolean;
}

export async function createCoilGuardServer(options: CreateServerOptions = {}): Promise<{
  app: Express;
  server: http.Server;
  wss: WebSocketServer;
  engine: CoilTelemetryEngine;
  stopTimers: () => void;
}> {
  const engine = options.engine ?? defaultEngine;
  const verifyToken = options.verifyToken ?? verifyFirebaseIdToken;
  const attachFrontend = options.attachFrontend ?? false;
  const enableBackgroundTimers = options.enableBackgroundTimers ?? false;
  const skipFirestore = options.skipFirestoreSideEffects ?? false;

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: '64kb' }));

  const apiReadLimiter = createRateLimiter({
    windowMs: 60_000,
    max: options.readLimitMax ?? 180,
  });
  const apiMutateLimiter = createRateLimiter({
    windowMs: 60_000,
    max: options.mutateLimitMax ?? 45,
  });
  const requireAuth = createFirebaseAuthMiddleware(verifyToken);

  // WebSocket client room registry keyed by coilId
  const subscribers = new Map<string, Set<WebSocket>>();

  function broadcastCoilFrame(coilId: string, frame: unknown) {
    const clients = subscribers.get(coilId);
    if (!clients || clients.size === 0) return;
    const serialized = JSON.stringify({ type: 'telemetry:frame', payload: frame });
    for (const ws of clients) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(serialized);
      }
    }
  }

  if (!skipFirestore) {
    engine.setAlertListener((alert) => {
      void writeFaultAlertAndAuditAdmin({
        coilId: alert.coilId,
        axis: alert.axis,
        severity: alert.severity,
        faultMode: alert.faultMode,
        residualScore: alert.residualScore,
        healthIndex: alert.healthIndex,
        message: alert.message,
        actorUid: 'system_telemetry_engine',
        actorEmail: 'telemetry-engine@coilguard.local',
        auditAction: 'FAULT_INJECT',
      });
    });
  }

  // ---------------------------------------------------------------------------
  // REST API Routes
  // ---------------------------------------------------------------------------
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      engine: 'tcn-ae-20khz',
      coilsMonitored: engine.listCoils().length,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/coils', apiReadLimiter, (_req, res) => {
    res.json({ coils: engine.listCoils() });
  });

  app.get('/api/coils/:coilId/telemetry/snapshot', apiReadLimiter, (req, res) => {
    const coilId = req.params.coilId;
    if (!ID_PATTERN.test(coilId) || !engine.hasCoil(coilId)) {
      return res.status(404).json({ error: 'Unknown gradient coil identifier' });
    }
    const snapshot = engine.getSnapshot(coilId);
    return res.json(snapshot);
  });

  app.get('/api/coils/:coilId/history', apiReadLimiter, async (req, res) => {
    const coilId = req.params.coilId;
    if (!ID_PATTERN.test(coilId) || !engine.hasCoil(coilId)) {
      return res.status(404).json({ error: 'Unknown gradient coil identifier' });
    }
    const rawRange = String(req.query.range || '7D');
    const range: '24H' | '7D' | '30D' | '90D' =
      rawRange === '24H' || rawRange === '7D' || rawRange === '30D' || rawRange === '90D'
        ? rawRange
        : '7D';

    const snap = engine.getSnapshot(coilId);
    if (!skipFirestore) {
      const persisted = await fetchRecentSnapshotsAdmin(coilId, 36);
      if (persisted.length >= 2) {
        const series: LongitudinalPoint[] = persisted.map((row) => {
          const ts = row.createdAtIso ?? new Date().toISOString();
          const rmsAvg = Number(
            ((row.rmsAccelX + row.rmsAccelY + row.rmsAccelZ) / 3).toFixed(2)
          );
          return {
            label: range === '24H' ? ts.slice(11, 16) : ts.slice(5, 10),
            timestampIso: ts,
            healthIndex: row.healthIndex,
            ewmaResidual: row.reconstructionError,
            rmsAccel: rmsAvg,
            coolantDeltaC: row.coolantDeltaC,
          };
        });
        return res.json({ coilId, range, source: 'firestore', series });
      }
    }

    const series = buildHistoricalSeries(coilId, range, snap?.metrics.healthIndex ?? 0.85);
    return res.json({ coilId, range, source: 'live-window', series });
  });

  app.post(
    '/api/telemetry/analyze-window',
    strictOriginCheck,
    requireAuth,
    apiMutateLimiter,
    requireRole(['viewer', 'engineer', 'admin']),
    async (req: AuthenticatedRequest, res) => {
      const parsed = BenchmarkAnalyzeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid analysis request payload',
        });
      }
      const { coilId, preset = 'nasa_ims_bearing', customSamples } = parsed.data;
      if (!engine.hasCoil(coilId)) {
        return res.status(404).json({ error: 'Unknown gradient coil identifier' });
      }

      const analysis = await engine.analyzeBenchmark(coilId, preset, customSamples);
      const presetName = customSamples ? 'custom_window' : preset;

      if (!skipFirestore && req.authUser && (req.authUser.role !== 'viewer' || req.authUser.isBootstrapAdmin)) {
        void writeAuditLogAdmin({
          coilId,
          actorUid: req.authUser.uid,
          actorEmail: req.authUser.email,
          action: 'BENCHMARK_RUN',
          targetId: presetName,
          summary: `Analyzed ${presetName} window on ${coilId} (residual=${analysis.rawResidual.toFixed(3)}, HI=${analysis.ewmaEquivalentHi.toFixed(3)}).`,
        });
      }

      return res.json({
        coilId,
        preset: presetName,
        analysis,
      });
    }
  );

  app.post(
    '/api/telemetry/fault-inject',
    strictOriginCheck,
    requireAuth,
    apiMutateLimiter,
    requireRole(['engineer', 'admin']),
    async (req: AuthenticatedRequest, res) => {
      const parsed = FaultInjectionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid fault injection parameters',
        });
      }
      if (!engine.hasCoil(parsed.data.coilId)) {
        return res.status(404).json({ error: 'Unknown gradient coil identifier' });
      }
      const updated = engine.setFault(parsed.data);
      if (!updated) {
        return res.status(500).json({ error: 'Failed to update simulation state' });
      }

      if (!skipFirestore && req.authUser) {
        if (parsed.data.faultMode !== 'healthy' && updated.metrics.severity !== 'healthy') {
          await writeFaultAlertAndAuditAdmin({
            coilId: parsed.data.coilId,
            axis: parsed.data.axis,
            severity: updated.metrics.severity,
            faultMode: parsed.data.faultMode,
            residualScore: updated.metrics.ewmaResidual,
            healthIndex: updated.metrics.healthIndex,
            message: `Injected ${parsed.data.faultMode} on ${parsed.data.axis}-axis (${Math.round(parsed.data.intensity * 100)}% intensity).`,
            actorUid: req.authUser.uid,
            actorEmail: req.authUser.email,
            auditAction: 'FAULT_INJECT',
          });
        } else {
          await writeAuditLogAdmin({
            coilId: parsed.data.coilId,
            actorUid: req.authUser.uid,
            actorEmail: req.authUser.email,
            action: 'FAULT_INJECT',
            targetId: parsed.data.coilId,
            summary: `Restored ${parsed.data.coilId} telemetry simulator to nominal healthy baseline.`,
          });
        }
      }

      broadcastCoilFrame(parsed.data.coilId, updated);
      return res.json(updated);
    }
  );

  app.post(
    '/api/telemetry/thresholds/sync',
    strictOriginCheck,
    requireAuth,
    apiMutateLimiter,
    requireRole(['engineer', 'admin']),
    async (req: AuthenticatedRequest, res) => {
      const parsed = ThresholdInputSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid threshold parameters',
        });
      }
      if (!engine.hasCoil(parsed.data.coilId)) {
        return res.status(404).json({ error: 'Unknown gradient coil identifier' });
      }

      if (!skipFirestore && req.authUser) {
        await writeThresholdConfigAndAuditAdmin({
          config: parsed.data,
          actorUid: req.authUser.uid,
          actorEmail: req.authUser.email,
        });
        const refreshed = await refreshThresholdFromFirestore(parsed.data.coilId);
        if (refreshed) {
          engine.updateThresholds(refreshed);
        }
      }

      const updated = engine.updateThresholds(parsed.data);
      if (!updated) {
        return res.status(500).json({ error: 'Failed to sync thresholds' });
      }
      broadcastCoilFrame(parsed.data.coilId, updated);
      return res.json(updated);
    }
  );

  app.post(
    '/api/alerts/:alertId/acknowledge',
    strictOriginCheck,
    requireAuth,
    apiMutateLimiter,
    requireRole(['engineer', 'admin']),
    async (req: AuthenticatedRequest, res) => {
      const alertId = req.params.alertId;
      const parsed = AcknowledgeAlertSchema.safeParse({
        alertId,
        note: req.body?.note,
      });
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid alert acknowledgement payload',
        });
      }

      if (skipFirestore || !req.authUser) {
        return res.json({ ok: true, alertId });
      }

      try {
        await acknowledgeAlertAndAuditAdmin({
          alertId: parsed.data.alertId,
          note: parsed.data.note,
          actorUid: req.authUser.uid,
          actorEmail: req.authUser.email,
        });
        return res.json({ ok: true, alertId: parsed.data.alertId });
      } catch (err) {
        if (isPermissionDeniedError(err)) {
          return res.status(503).json({
            error:
              'Firestore Admin IAM permissions are required for server-side audit acknowledgement.',
          });
        }
        const msg = err instanceof Error ? err.message : 'Failed to acknowledge alert';
        if (msg.includes('not found')) {
          return res.status(404).json({ error: 'Alert not found' });
        }
        return res.status(500).json({ error: msg });
      }
    }
  );

  app.post(
    '/api/coils/:coilId/snapshots',
    strictOriginCheck,
    requireAuth,
    apiMutateLimiter,
    requireRole(['engineer', 'admin']),
    async (req: AuthenticatedRequest, res) => {
      const coilId = req.params.coilId;
      if (!ID_PATTERN.test(coilId) || !engine.hasCoil(coilId)) {
        return res.status(404).json({ error: 'Unknown gradient coil identifier' });
      }
      const parsed = SnapshotCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid snapshot payload',
        });
      }

      if (skipFirestore || !req.authUser) {
        return res.status(201).json({ snapshotId: `snp-${Date.now()}`, coilId });
      }

      const snapshotId = await writeLongitudinalSnapshotAdmin({
        coilId,
        ...parsed.data,
        recordedByUid: req.authUser.uid,
        actorEmail: req.authUser.email,
        writeAudit: true,
      });
      if (!snapshotId) {
        return res.status(503).json({
          error: 'Firestore Admin IAM permissions are required to persist snapshots server-side.',
        });
      }
      return res.status(201).json({ snapshotId, coilId });
    }
  );

  app.post(
    '/api/coils/seed',
    strictOriginCheck,
    requireAuth,
    apiMutateLimiter,
    requireRole(['engineer', 'admin']),
    async (req: AuthenticatedRequest, res) => {
      if (skipFirestore || !req.authUser) {
        return res.json({ seeded: false });
      }
      const seeded = await seedFleetIfEmptyAdmin(req.authUser.uid, req.authUser.email);
      return res.json({ seeded });
    }
  );

  app.post(
    '/api/admin/users/:targetUid/role',
    strictOriginCheck,
    requireAuth,
    apiMutateLimiter,
    requireRole(['admin']),
    async (req: AuthenticatedRequest, res) => {
      const targetUid = req.params.targetUid;
      if (!ID_PATTERN.test(targetUid)) {
        return res.status(400).json({ error: 'Invalid target user identifier' });
      }
      const parsed = RoleUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid role assignment',
        });
      }

      if (req.authUser && targetUid === req.authUser.uid) {
        return res.status(403).json({
          error: 'Forbidden: Administrators cannot modify or demote their own role',
        });
      }

      if (skipFirestore || !req.authUser) {
        return res.json({ ok: true, uid: targetUid, role: parsed.data.role });
      }

      try {
        const result = await stampUserRoleAndAuditAdmin({
          targetUid,
          newRole: parsed.data.role,
          coilId: engine.listCoils()[0]?.coilId ?? 'bay-01-3t-neuro',
          actorUid: req.authUser.uid,
          actorEmail: req.authUser.email,
        });
        return res.json({ ok: true, uid: targetUid, role: parsed.data.role, ...result });
      } catch (err) {
        if (isPermissionDeniedError(err)) {
          return res.status(503).json({
            error:
              'Firebase Admin IAM permissions (roles/firebaseauth.admin and roles/datastore.user) are required to stamp custom claims.',
          });
        }
        return res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to update user role claims',
        });
      }
    }
  );

  // Unknown API routes return clean JSON 404 (never fall through to SPA HTML)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // ---------------------------------------------------------------------------
  // Vite Dev Middleware or Production Static Bundle
  // ---------------------------------------------------------------------------
  if (attachFrontend) {
    const isProd = process.env.NODE_ENV === 'production';
    if (!isProd) {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true, allowedHosts: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distDir = path.resolve(process.cwd(), 'dist');
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  // ---------------------------------------------------------------------------
  // HTTP + Authenticated WebSocket Server (/ws)
  // ---------------------------------------------------------------------------
  const server = http.createServer(app);
  const wss = new WebSocketServer({
    noServer: true,
    handleProtocols: (protocols) => (protocols.has('coilguard-ws') ? 'coilguard-ws' : false),
  });

  server.on('upgrade', async (req, socket, head) => {
    const url = new URL(req.url || '/ws', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname !== '/ws') {
      socket.destroy();
      return;
    }

    // Check Origin header when supplied by browser clients
    if (req.headers.origin) {
      const forwardedHost = req.headers['x-forwarded-host'] || req.headers.host;
      const originCheck = isAllowedOrigin(req.headers.origin, forwardedHost);
      if (!originCheck.allowed) {
        socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
        socket.destroy();
        return;
      }
    }

    // Extract Firebase ID token from Authorization header, subprotocol, or query param
    let token: string | null = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice('Bearer '.length).trim();
    } else if (req.headers['sec-websocket-protocol']) {
      const parts = String(req.headers['sec-websocket-protocol'])
        .split(',')
        .map((s) => s.trim());
      if (parts[0] === 'coilguard-ws' && parts[1]) {
        token = parts[1];
      }
    } else if (url.searchParams.get('token')) {
      token = url.searchParams.get('token');
    }

    if (!token) {
      socket.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }

    try {
      await verifyToken(token);
    } catch {
      socket.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '/ws', `http://${req.headers.host || 'localhost'}`);
    const requestedCoil = url.searchParams.get('coilId') || 'bay-01-3t-neuro';
    const coilId =
      ID_PATTERN.test(requestedCoil) && engine.hasCoil(requestedCoil)
        ? requestedCoil
        : 'bay-01-3t-neuro';

    let room = subscribers.get(coilId);
    if (!room) {
      room = new Set();
      subscribers.set(coilId, room);
    }
    room.add(ws);

    const initial = engine.getSnapshot(coilId);
    if (initial && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'telemetry:frame', payload: initial }));
    }

    ws.on('close', () => {
      room?.delete(ws);
      if (room && room.size === 0) {
        subscribers.delete(coilId);
      }
    });

    ws.on('error', () => {
      room?.delete(ws);
    });
  });

  let streamTimer: ReturnType<typeof setInterval> | null = null;
  let snapshotTimer: ReturnType<typeof setInterval> | null = null;

  if (enableBackgroundTimers) {
    if (!skipFirestore) {
      void loadHydrationStateFromFirestore().then(({ coils, thresholds, hydratedFromFirestore }) => {
        if (hydratedFromFirestore && (coils.length > 0 || Object.keys(thresholds).length > 0)) {
          engine.hydrateFromRecords(coils, thresholds);
        }
      });
    }

    // Broadcast fresh 20 kHz DSP frames every 1 second to connected rooms
    streamTimer = setInterval(() => {
      const frames = engine.tickAll();
      for (const frame of frames) {
        broadcastCoilFrame(frame.coilId, frame);
      }
    }, 1000);

    // Persist 1-minute downsampled longitudinal metrics per coil into Firestore
    if (!skipFirestore) {
      snapshotTimer = setInterval(() => {
        for (const coil of engine.listCoils()) {
          const snap = engine.getSnapshot(coil.coilId);
          if (!snap) continue;
          void writeLongitudinalSnapshotAdmin({
            coilId: coil.coilId,
            healthIndex: snap.metrics.healthIndex,
            reconstructionError: snap.metrics.ewmaResidual,
            rmsAccelX: snap.metrics.rmsX,
            rmsAccelY: snap.metrics.rmsY,
            rmsAccelZ: snap.metrics.rmsZ,
            coolantDeltaC: snap.metrics.coolantDeltaC,
            fbgStrainMicro: snap.metrics.fbgStrainMicro,
            recordedByUid: 'system_telemetry_engine',
            writeAudit: false,
          });
        }
      }, 60_000);
    }
  }

  function stopTimers() {
    if (streamTimer) {
      clearInterval(streamTimer);
      streamTimer = null;
    }
    if (snapshotTimer) {
      clearInterval(snapshotTimer);
      snapshotTimer = null;
    }
  }

  server.on('close', stopTimers);

  return { app, server, wss, engine, stopTimers };
}

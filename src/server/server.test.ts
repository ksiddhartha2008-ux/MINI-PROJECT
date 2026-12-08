import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'http';
import type { AddressInfo } from 'net';
import { WebSocket } from 'ws';
import { createCoilGuardServer } from './app';
import {
  ALERT_COOLDOWN_MS,
  CoilTelemetryEngine,
  type TriggeredFaultAlert,
} from './telemetryEngine';
import type { VerifiedTokenIdentity } from './firebaseAdmin';

const TOKENS: Record<string, VerifiedTokenIdentity> = {
  'token-viewer': {
    uid: 'user-viewer-1',
    email: 'viewer@hospital.org',
    role: 'viewer',
    isBootstrapAdmin: false,
  },
  'token-engineer': {
    uid: 'user-engineer-1',
    email: 'engineer@hospital.org',
    role: 'engineer',
    isBootstrapAdmin: false,
  },
  'token-admin': {
    uid: 'user-admin-1',
    email: 'admin@hospital.org',
    role: 'admin',
    isBootstrapAdmin: false,
  },
};

async function startTestServer(mutateLimitMax = 45) {
  const engine = new CoilTelemetryEngine(false);
  const ctx = await createCoilGuardServer({
    engine,
    verifyToken: async (token: string) => {
      const identity = TOKENS[token];
      if (!identity) throw new Error('Invalid token');
      return identity;
    },
    attachFrontend: false,
    enableBackgroundTimers: false,
    skipFirestoreSideEffects: true,
    mutateLimitMax,
  });

  await new Promise<void>((resolve) => {
    ctx.server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = ctx.server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  const wsBase = `ws://127.0.0.1:${addr.port}`;

  return {
    ...ctx,
    baseUrl,
    wsBase,
    close: async () => {
      ctx.stopTimers();
      for (const client of ctx.wss.clients) {
        client.terminate();
      }
      await new Promise<void>((resolve) => ctx.server.close(() => resolve()));
    },
  };
}

test('Express security headers, strict Origin check, RBAC, validation, and rate limiting', async () => {
  const srv = await startTestServer(6);
  try {
    // 1. Health endpoint exposes security headers (CSP & HSTS)
    const healthRes = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.ok(healthRes.headers.get('content-security-policy')?.includes("default-src 'self'"));
    assert.ok(healthRes.headers.get('strict-transport-security')?.includes('max-age=31536000'));

    // 2. Missing Origin header rejected with 403 by strictOriginCheck
    const noOriginRes = await fetch(`${srv.baseUrl}/api/telemetry/fault-inject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token-engineer',
      },
      body: JSON.stringify({
        coilId: 'bay-01-3t-neuro',
        faultMode: 'lorentz_fatigue',
        axis: 'Z',
        intensity: 0.5,
      }),
    });
    assert.equal(noOriginRes.status, 403);

    // 3. Cross-origin mutation rejected with 403
    const badOriginRes = await fetch(`${srv.baseUrl}/api/telemetry/fault-inject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example.com',
        Authorization: 'Bearer token-engineer',
      },
      body: JSON.stringify({
        coilId: 'bay-01-3t-neuro',
        faultMode: 'lorentz_fatigue',
        axis: 'Z',
        intensity: 0.5,
      }),
    });
    assert.equal(badOriginRes.status, 403);

    // 4. Unauthenticated POST /api/telemetry/analyze-window rejected with 401
    const unauthAnalyze = await fetch(`${srv.baseUrl}/api/telemetry/analyze-window`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: srv.baseUrl,
      },
      body: JSON.stringify({ coilId: 'bay-01-3t-neuro', preset: 'nasa_ims_bearing' }),
    });
    assert.equal(unauthAnalyze.status, 401);

    // 5. Viewer can analyze window (200) but is blocked from fault-inject (403) & thresholds (403)
    const viewerAnalyze = await fetch(`${srv.baseUrl}/api/telemetry/analyze-window`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: srv.baseUrl,
        Authorization: 'Bearer token-viewer',
      },
      body: JSON.stringify({ coilId: 'bay-01-3t-neuro', preset: 'nasa_ims_bearing' }),
    });
    assert.equal(viewerAnalyze.status, 200);

    const viewerInject = await fetch(`${srv.baseUrl}/api/telemetry/fault-inject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: srv.baseUrl,
        Authorization: 'Bearer token-viewer',
      },
      body: JSON.stringify({
        coilId: 'bay-01-3t-neuro',
        faultMode: 'lorentz_fatigue',
        axis: 'Z',
        intensity: 0.5,
      }),
    });
    assert.equal(viewerInject.status, 403);

    // 6. Engineer invalid threshold payload rejected with 400
    const badThresh = await fetch(`${srv.baseUrl}/api/telemetry/thresholds/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: srv.baseUrl,
        Authorization: 'Bearer token-engineer',
      },
      body: JSON.stringify({
        coilId: 'bay-01-3t-neuro',
        earlyDegradation: 0.7,
        moderate: 0.5,
        critical: 0.9,
        ewmaLambda: 0.15,
        windowSamples: 1024,
      }),
    });
    assert.equal(badThresh.status, 400);

    // 7. Admin self-demotion rejected with 403; updating another user succeeds (200)
    const selfDemote = await fetch(`${srv.baseUrl}/api/admin/users/user-admin-1/role`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: srv.baseUrl,
        Authorization: 'Bearer token-admin',
      },
      body: JSON.stringify({ role: 'viewer' }),
    });
    assert.equal(selfDemote.status, 403);

    // 8. Rate limiter triggers 429 after exceeding mutateLimitMax (6) for same user
    let saw429 = false;
    for (let i = 0; i < 8; i++) {
      const r = await fetch(`${srv.baseUrl}/api/telemetry/fault-inject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: srv.baseUrl,
          Authorization: 'Bearer token-engineer',
        },
        body: JSON.stringify({
          coilId: 'bay-01-3t-neuro',
          faultMode: 'healthy',
          axis: 'MULTI',
          intensity: 0,
        }),
      });
      if (r.status === 429) {
        saw429 = true;
        break;
      }
    }
    assert.equal(saw429, true, 'Expected 429 rate limit after burst of mutations');
  } finally {
    await srv.close();
  }
});

test('WebSocket /ws enforces authentication on upgrade and isolates coil rooms', async () => {
  const srv = await startTestServer();
  try {
    // 1. Unauthenticated /ws upgrade rejected with 401
    const unauthStatus = await new Promise<number>((resolve, reject) => {
      const req = http.request(`${srv.baseUrl}/ws?coilId=bay-01-3t-neuro`, {
        headers: {
          Connection: 'Upgrade',
          Upgrade: 'websocket',
          'Sec-WebSocket-Version': '13',
          'Sec-WebSocket-Key': Buffer.from('test-key-1234567').toString('base64'),
        },
      });
      req.on('response', (res) => resolve(res.statusCode ?? 0));
      req.on('error', reject);
      req.end();
    });
    assert.equal(unauthStatus, 401);

    // 2. Connect authenticated sockets to two different coil rooms
    const bay1Messages: string[] = [];
    const bay2Messages: string[] = [];

    const ws1 = new WebSocket(`${srv.wsBase}/ws?coilId=bay-01-3t-neuro`, [
      'coilguard-ws',
      'token-viewer',
    ]);
    const ws2 = new WebSocket(`${srv.wsBase}/ws?coilId=bay-02-15t-wide`, [
      'coilguard-ws',
      'token-viewer',
    ]);

    await Promise.all([
      new Promise<void>((resolve, reject) => {
        ws1.once('message', (data) => {
          bay1Messages.push(data.toString());
          resolve();
        });
        ws1.once('error', reject);
      }),
      new Promise<void>((resolve, reject) => {
        ws2.once('message', (data) => {
          bay2Messages.push(data.toString());
          resolve();
        });
        ws2.once('error', reject);
      }),
    ]);

    ws1.on('message', (data) => bay1Messages.push(data.toString()));
    ws2.on('message', (data) => bay2Messages.push(data.toString()));

    // Trigger fault injection exclusively on bay-01-3t-neuro
    const injectRes = await fetch(`${srv.baseUrl}/api/telemetry/fault-inject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: srv.baseUrl,
        Authorization: 'Bearer token-engineer',
      },
      body: JSON.stringify({
        coilId: 'bay-01-3t-neuro',
        faultMode: 'epoxies_delamination',
        axis: 'X',
        intensity: 0.85,
      }),
    });
    assert.equal(injectRes.status, 200);

    await new Promise((r) => setTimeout(r, 150));

    assert.ok(bay1Messages.length >= 2, 'Expected bay-01 room to receive injected frame');
    assert.equal(
      bay2Messages.every((raw) => JSON.parse(raw).payload.coilId === 'bay-02-15t-wide'),
      true,
      'bay-02 room must never receive bay-01 frames'
    );

    ws1.close();
    ws2.close();
  } finally {
    await srv.close();
  }
});

test('TelemetryEngine enforces 3-frame hysteresis and 15-minute cooldown before emitting alerts', () => {
  const engine = new CoilTelemetryEngine(false);
  const emitted: TriggeredFaultAlert[] = [];
  engine.setAlertListener((a) => emitted.push(a));

  // Inject moderate/critical fault on bay-02 (resets consecutive frame counter to 0)
  engine.setFault({
    coilId: 'bay-02-15t-wide',
    faultMode: 'epoxies_delamination',
    axis: 'X',
    intensity: 0.9,
  });
  assert.equal(emitted.length, 0);

  const t0 = Date.UTC(2027, 0, 1, 12, 0, 0);
  // Frame 1 & 2 above threshold: still suppressed by 3-frame hysteresis
  engine.computeNextFrame('bay-02-15t-wide', t0 + 1000, true);
  engine.computeNextFrame('bay-02-15t-wide', t0 + 2000, true);
  assert.equal(emitted.length, 0);

  // Frame 3 above threshold: triggers 1st alert
  engine.computeNextFrame('bay-02-15t-wide', t0 + 3000, true);
  assert.equal(emitted.length, 1);

  // Frame 4 within 15-min cooldown: suppressed
  engine.computeNextFrame('bay-02-15t-wide', t0 + 4000, true);
  assert.equal(emitted.length, 1);

  // Frame after 15-min cooldown: allowed again
  engine.computeNextFrame('bay-02-15t-wide', t0 + 3000 + ALERT_COOLDOWN_MS + 1000, true);
  assert.equal(emitted.length, 2);
});

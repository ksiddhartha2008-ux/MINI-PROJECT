import { useEffect, useRef, useState } from 'react';
import type { z } from 'zod';
import { auth } from './firebase';
import type {
  BenchmarkAnalyzeSchema,
  FaultInjectionInput,
  SnapshotCreateInput,
  TelemetryFrame,
  ThresholdInput,
  UserRole,
} from '../shared/schemas';
import type { LongitudinalPoint } from '../shared/dsp';

async function authHeaders(): Promise<HeadersInit> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const msg = typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export async function fetchSnapshotFromServer(coilId: string): Promise<TelemetryFrame> {
  const res = await fetch(`/api/coils/${encodeURIComponent(coilId)}/telemetry/snapshot`);
  return parseJsonResponse<TelemetryFrame>(res);
}

export async function fetchHistoryFromServer(
  coilId: string,
  range: '24H' | '7D' | '30D' | '90D'
): Promise<{ coilId: string; range: string; series: LongitudinalPoint[] }> {
  const res = await fetch(
    `/api/coils/${encodeURIComponent(coilId)}/history?range=${encodeURIComponent(range)}`
  );
  return parseJsonResponse(res);
}

export async function injectFaultOnServer(payload: FaultInjectionInput): Promise<TelemetryFrame> {
  const res = await fetch('/api/telemetry/fault-inject', {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<TelemetryFrame>(res);
}

export async function syncThresholdsOnServer(payload: ThresholdInput): Promise<TelemetryFrame> {
  const res = await fetch('/api/telemetry/thresholds/sync', {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<TelemetryFrame>(res);
}

export async function acknowledgeAlertOnServer(
  alertId: string,
  note: string
): Promise<{ ok: boolean; alertId: string }> {
  const res = await fetch(`/api/alerts/${encodeURIComponent(alertId)}/acknowledge`, {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify({ note }),
  });
  return parseJsonResponse(res);
}

export async function saveSnapshotOnServer(
  coilId: string,
  payload: SnapshotCreateInput
): Promise<{ snapshotId: string; coilId: string }> {
  const res = await fetch(`/api/coils/${encodeURIComponent(coilId)}/snapshots`, {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function updateUserRoleOnServer(
  targetUid: string,
  role: UserRole
): Promise<{ ok: boolean; uid: string; role: UserRole }> {
  const res = await fetch(`/api/admin/users/${encodeURIComponent(targetUid)}/role`, {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify({ role }),
  });
  return parseJsonResponse(res);
}

export async function seedFleetOnServer(): Promise<{ seeded: boolean }> {
  const res = await fetch('/api/coils/seed', {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify({}),
  });
  return parseJsonResponse(res);
}

export async function analyzeBenchmarkWindow(
  payload: z.infer<typeof BenchmarkAnalyzeSchema>
): Promise<{
  coilId: string;
  preset: string;
  analysis: {
    rawResidual: number;
    ewmaEquivalentHi: number;
    severity: string;
    latentDistance: number;
    peakAccel: number;
    rmsX: number;
    rmsY: number;
    rmsZ: number;
    coolantDeltaC: number;
    fbgStrainMicro: number;
    acousticDb: number;
    waveform: TelemetryFrame['waveform'];
    fftSpectrum: TelemetryFrame['fftSpectrum'];
  };
}> {
  const res = await fetch('/api/telemetry/analyze-window', {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export function useTelemetryWebSocket(coilId: string, paused: boolean, authenticated: boolean) {
  const [frame, setFrame] = useState<TelemetryFrame | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef<number | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    let active = true;
    let attempt = 0;

    // Fetch immediate HTTP snapshot so initial view renders immediately
    fetchSnapshotFromServer(coilId)
      .then((snap) => {
        if (active && !pausedRef.current) setFrame(snap);
      })
      .catch(() => {
        // Non-fatal fallback
      });

    if (!authenticated) {
      setConnected(false);
      setError(null);
      return () => {
        active = false;
      };
    }

    async function connect() {
      if (!active || !auth.currentUser) return;
      try {
        const token = await auth.currentUser.getIdToken();
        if (!active) return;

        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const url = `${protocol}//${window.location.host}/ws?coilId=${encodeURIComponent(coilId)}`;
        const ws = new WebSocket(url, ['coilguard-ws', token]);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!active) return;
          attempt = 0;
          setConnected(true);
          setError(null);
        };

        ws.onmessage = (event) => {
          if (!active || pausedRef.current) return;
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'telemetry:frame' && msg.payload?.coilId === coilId) {
              setFrame(msg.payload as TelemetryFrame);
            }
          } catch {
            // Ignore malformed frame
          }
        };

        ws.onerror = () => {
          if (!active) return;
          setError('Authenticated telemetry stream interrupted; attempting reconnect.');
        };

        ws.onclose = () => {
          if (!active) return;
          setConnected(false);
          const delay = Math.min(8000, 750 * Math.pow(1.6, attempt));
          attempt += 1;
          retryRef.current = window.setTimeout(() => {
            void connect();
          }, delay);
        };
      } catch {
        if (!active) return;
        setError('Unable to obtain authentication token for telemetry stream.');
      }
    }

    void connect();

    return () => {
      active = false;
      if (retryRef.current !== null) window.clearTimeout(retryRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [coilId, authenticated]);

  return { frame, connected, error, setFrame };
}

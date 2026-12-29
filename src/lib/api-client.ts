import { useEffect, useRef, useState } from 'react';
import type { z } from 'zod';
import { auth } from './firebase';
import type {
  AnomalyAlert,
  AnomalyScorePoint,
  BenchmarkAnalyzeSchema,
  CoilAsset,
  CoilAssetRecord,
  FaultInjectionInput,
  FaultSeverityState,
  SensorChannel,
  SnapshotCreateInput,
  TelemetryFrame,
  ThresholdInput,
  UserRole,
  VibrationReading,
} from '../shared/schemas';
import type { LongitudinalPoint } from '../shared/dsp';
import type { TelemetryWindow } from '../shared/telemetry';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const WS_BASE_URL = (import.meta.env.VITE_WS_URL || '').replace(/\/+$/, '');

function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

function buildWsUrl(coilId: string): string {
  if (WS_BASE_URL) {
    return `${WS_BASE_URL}/ws?coilId=${encodeURIComponent(coilId)}`;
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws?coilId=${encodeURIComponent(coilId)}`;
}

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

export async function fetchScorerHealth(): Promise<{
  status: string;
  engine: string;
  scorerEngine: string;
  isTrainedModel: boolean;
}> {
  const res = await fetch(apiUrl('/api/health'));
  return parseJsonResponse(res);
}

export async function fetchCoilsFromServer(): Promise<{
  coils: CoilAssetRecord[];
  assets: CoilAsset[];
}> {
  const res = await fetch(apiUrl('/api/coils'));
  return parseJsonResponse(res);
}

export async function fetchSnapshotFromServer(
  coilId: string,
  signal?: AbortSignal
): Promise<TelemetryFrame> {
  const res = await fetch(
    apiUrl(`/api/coils/${encodeURIComponent(coilId)}/telemetry/snapshot`),
    { signal }
  );
  return parseJsonResponse<TelemetryFrame>(res);
}

export async function fetchCanonicalWindowFromServer(
  coilId: string,
  signal?: AbortSignal
): Promise<TelemetryWindow> {
  const res = await fetch(
    apiUrl(`/api/coils/${encodeURIComponent(coilId)}/telemetry/window`),
    { signal }
  );
  return parseJsonResponse<TelemetryWindow>(res);
}

export async function fetchCoilChannelsFromServer(
  coilId: string
): Promise<{ coilId: string; channels: SensorChannel[] }> {
  const res = await fetch(apiUrl(`/api/coils/${encodeURIComponent(coilId)}/channels`));
  return parseJsonResponse(res);
}

export async function fetchCoilSeverityFromServer(coilId: string): Promise<FaultSeverityState> {
  const res = await fetch(apiUrl(`/api/coils/${encodeURIComponent(coilId)}/severity`));
  return parseJsonResponse<FaultSeverityState>(res);
}

export async function fetchHistoryFromServer(
  coilId: string,
  range: '24H' | '7D' | '30D' | '90D',
  signal?: AbortSignal
): Promise<{
  coilId: string;
  range: string;
  series: LongitudinalPoint[];
  anomalyScores?: AnomalyScorePoint[];
  readings?: VibrationReading[];
}> {
  const res = await fetch(
    apiUrl(`/api/telemetry/history?coilId=${encodeURIComponent(coilId)}&range=${encodeURIComponent(range)}`),
    { signal }
  );
  return parseJsonResponse(res);
}

export async function fetchAlertsFromServer(
  coilId?: string
): Promise<{ alerts: AnomalyAlert[] }> {
  const qs = coilId ? `?coilId=${encodeURIComponent(coilId)}` : '';
  const res = await fetch(apiUrl(`/api/alerts${qs}`), {
    headers: await authHeaders(),
  });
  return parseJsonResponse(res);
}

export async function injectFaultOnServer(payload: FaultInjectionInput): Promise<TelemetryFrame> {
  const res = await fetch(apiUrl('/api/telemetry/fault-inject'), {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<TelemetryFrame>(res);
}

export async function syncThresholdsOnServer(payload: ThresholdInput): Promise<TelemetryFrame> {
  const res = await fetch(apiUrl('/api/telemetry/thresholds/sync'), {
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
  const res = await fetch(apiUrl(`/api/alerts/${encodeURIComponent(alertId)}/acknowledge`), {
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
  const res = await fetch(apiUrl(`/api/coils/${encodeURIComponent(coilId)}/snapshots`), {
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
  const res = await fetch(apiUrl(`/api/admin/users/${encodeURIComponent(targetUid)}/role`), {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify({ role }),
  });
  return parseJsonResponse(res);
}

export async function seedFleetOnServer(): Promise<{ seeded: boolean }> {
  const res = await fetch(apiUrl('/api/coils/seed'), {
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
    modelEngine?: string;
    sampleRateHz?: number;
    sampleCount?: number;
    unit?: string;
    source?: string;
    singleAxisOnly?: boolean;
    waveform: TelemetryFrame['waveform'];
    fftSpectrum: TelemetryFrame['fftSpectrum'];
  };
}> {
  const res = await fetch(apiUrl('/api/telemetry/analyze-window'), {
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
  const activeCoilRef = useRef(coilId);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    activeCoilRef.current = coilId;
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'subscribe', coilId }));
    }
  }, [coilId]);

  useEffect(() => {
    const controller = new AbortController();
    fetchSnapshotFromServer(coilId, controller.signal)
      .then((snap) => {
        if (!controller.signal.aborted && !pausedRef.current) setFrame(snap);
      })
      .catch(() => {
        // Non-fatal fallback or abort
      });
    return () => {
      controller.abort();
    };
  }, [coilId]);

  useEffect(() => {
    let active = true;
    let attempt = 0;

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

        const url = buildWsUrl(activeCoilRef.current);
        const ws = new WebSocket(url, ['coilguard-ws', token]);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!active) return;
          attempt = 0;
          setConnected(true);
          setError(null);
          ws.send(JSON.stringify({ type: 'subscribe', coilId: activeCoilRef.current }));
        };

        ws.onmessage = (event) => {
          if (!active || pausedRef.current) return;
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'telemetry:frame' && msg.payload?.coilId === activeCoilRef.current) {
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
  }, [authenticated]);

  return { frame, connected, error, setFrame };
}

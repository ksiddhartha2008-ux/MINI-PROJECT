import type {
  AnomalyAlert,
  AnomalyScorePoint,
  CoilAsset,
  CoilAssetRecord,
  FaultAlertRecord,
  FaultSeverityState,
  SensorChannel,
  ServerMessage,
  SeverityTrend,
  TelemetryFrame,
  ThresholdConfigRecord,
  VibrationReading,
} from './schemas';

import { DISPLAY_ACCELERATION_UNIT } from './telemetry';

export interface SeverityMetaInput {
  sinceIso?: string;
  trend?: SeverityTrend;
  lastInspectedIso?: string | null;
  confidence?: number;
}

export function buildCoilChannels(coilId: string): SensorChannel[] {
  return [
    { id: `${coilId}:ch-x`, label: 'X-Axis', unit: DISPLAY_ACCELERATION_UNIT },
    { id: `${coilId}:ch-y`, label: 'Y-Axis', unit: DISPLAY_ACCELERATION_UNIT },
    { id: `${coilId}:ch-z`, label: 'Z-Axis', unit: DISPLAY_ACCELERATION_UNIT },
  ];
}

export function computeSeverityConfidence(
  score: number,
  early: number,
  moderate: number,
  critical: number
): number {
  const boundaries = [early, moderate, critical];
  let minGap = Infinity;
  for (const b of boundaries) {
    const gap = Math.abs(score - b);
    if (gap < minGap) minGap = gap;
  }
  // Confidence scales from 0.65 right at a threshold boundary up to 0.99 when well inside a band
  const raw = 0.65 + Math.min(0.34, minGap * 1.45);
  return Number(Math.max(0.5, Math.min(0.99, raw)).toFixed(3));
}

export function toFaultSeverityState(
  record: CoilAssetRecord,
  frame?: TelemetryFrame | null,
  thresholds?: Pick<ThresholdConfigRecord, 'earlyDegradation' | 'moderate' | 'critical'>,
  meta?: SeverityMetaInput
): FaultSeverityState {
  const early = frame?.thresholds.earlyDegradation ?? thresholds?.earlyDegradation ?? 0.35;
  const moderate = frame?.thresholds.moderate ?? thresholds?.moderate ?? 0.58;
  const critical = frame?.thresholds.critical ?? thresholds?.critical ?? 0.78;
  const score = frame?.metrics.ewmaResidual ?? record.latestResidual;
  const updatedAt = frame?.timestampIso ?? new Date().toISOString();

  return {
    coilId: record.coilId,
    severity: frame?.metrics.severity ?? record.status,
    confidence: meta?.confidence ?? computeSeverityConfidence(score, early, moderate, critical),
    since: meta?.sinceIso ?? updatedAt,
    trend: meta?.trend ?? 'stable',
    currentScore: score,
    stageThresholds: {
      early,
      moderate,
      critical,
    },
    updatedAt,
  };
}

export function toCoilAsset(
  record: CoilAssetRecord,
  frame?: TelemetryFrame | null,
  thresholds?: Pick<ThresholdConfigRecord, 'earlyDegradation' | 'moderate' | 'critical'>,
  meta?: SeverityMetaInput
): CoilAsset {
  return {
    id: record.coilId,
    name: record.name,
    scannerId: record.scannerModel,
    location: record.location,
    lastInspected: meta?.lastInspectedIso ?? null,
    channels: buildCoilChannels(record.coilId),
    status: toFaultSeverityState(record, frame, thresholds, meta),
  };
}

export function toAnomalyAlert(alert: FaultAlertRecord): AnomalyAlert {
  return {
    id: alert.alertId,
    coilId: alert.coilId,
    severity: alert.severity,
    message: alert.message,
    timestamp: alert.createdAtIso ?? new Date().toISOString(),
    acknowledged: alert.acknowledged,
  };
}

export function buildVibrationReadingsFromFrame(frame: TelemetryFrame): VibrationReading[] {
  const latest = frame.waveform[frame.waveform.length - 1];
  if (!latest) return [];
  return [
    { timestamp: frame.timestampIso, channelId: `${frame.coilId}:ch-x`, amplitude: latest.x },
    { timestamp: frame.timestampIso, channelId: `${frame.coilId}:ch-y`, amplitude: latest.y },
    { timestamp: frame.timestampIso, channelId: `${frame.coilId}:ch-z`, amplitude: latest.z },
  ];
}

export function toAnomalyScorePoint(frame: TelemetryFrame): AnomalyScorePoint {
  return {
    timestamp: frame.timestampIso,
    score: frame.metrics.ewmaResidual,
    threshold: frame.thresholds.earlyDegradation,
  };
}

export function frameToServerMessages(
  frame: TelemetryFrame,
  meta?: SeverityMetaInput
): ServerMessage[] {
  const readings = buildVibrationReadingsFromFrame(frame);
  const messages: ServerMessage[] = readings.map((reading) => ({
    type: 'vibration',
    payload: reading,
  }));
  messages.push({
    type: 'anomalyScore',
    payload: toAnomalyScorePoint(frame),
  });
  messages.push({
    type: 'severityUpdate',
    payload: {
      coilId: frame.coilId,
      severity: frame.metrics.severity,
      confidence:
        meta?.confidence ??
        computeSeverityConfidence(
          frame.metrics.ewmaResidual,
          frame.thresholds.earlyDegradation,
          frame.thresholds.moderate,
          frame.thresholds.critical
        ),
      since: meta?.sinceIso ?? frame.timestampIso,
      trend: meta?.trend ?? 'stable',
      currentScore: frame.metrics.ewmaResidual,
      stageThresholds: {
        early: frame.thresholds.earlyDegradation,
        moderate: frame.thresholds.moderate,
        critical: frame.thresholds.critical,
      },
      updatedAt: frame.timestampIso,
    },
  });
  return messages;
}

export function alertToServerMessage(alert: AnomalyAlert): ServerMessage {
  return {
    type: 'alert',
    payload: alert,
  };
}

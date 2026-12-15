import type {
  AnomalyAlert,
  AnomalyScorePoint,
  CoilAsset,
  CoilAssetRecord,
  FaultAlertRecord,
  FaultSeverityState,
  SensorChannel,
  ServerMessage,
  TelemetryFrame,
  ThresholdConfigRecord,
  VibrationReading,
} from './schemas';

export function buildCoilChannels(coilId: string): SensorChannel[] {
  return [
    { id: `${coilId}:ch-x`, label: 'X-Axis', unit: 'm/s²' },
    { id: `${coilId}:ch-y`, label: 'Y-Axis', unit: 'm/s²' },
    { id: `${coilId}:ch-z`, label: 'Z-Axis', unit: 'm/s²' },
  ];
}

export function toFaultSeverityState(
  record: CoilAssetRecord,
  frame?: TelemetryFrame | null,
  thresholds?: Pick<ThresholdConfigRecord, 'earlyDegradation' | 'moderate' | 'critical'>
): FaultSeverityState {
  const early = frame?.thresholds.earlyDegradation ?? thresholds?.earlyDegradation ?? 0.35;
  const moderate = frame?.thresholds.moderate ?? thresholds?.moderate ?? 0.58;
  const critical = frame?.thresholds.critical ?? thresholds?.critical ?? 0.78;
  return {
    coilId: record.coilId,
    severity: frame?.metrics.severity ?? record.status,
    currentScore: frame?.metrics.ewmaResidual ?? record.latestResidual,
    stageThresholds: {
      early,
      moderate,
      critical,
    },
    updatedAt: frame?.timestampIso ?? new Date().toISOString(),
  };
}

export function toCoilAsset(
  record: CoilAssetRecord,
  frame?: TelemetryFrame | null,
  thresholds?: Pick<ThresholdConfigRecord, 'earlyDegradation' | 'moderate' | 'critical'>
): CoilAsset {
  return {
    id: record.coilId,
    name: record.name,
    location: record.location,
    channels: buildCoilChannels(record.coilId),
    status: toFaultSeverityState(record, frame, thresholds),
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

export function frameToServerMessages(frame: TelemetryFrame): ServerMessage[] {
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

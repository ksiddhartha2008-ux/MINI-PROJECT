import { z } from 'zod';
import {
  LegacySingleAxisSamplesSchema,
  TelemetryWindowSchema,
  WindowSizeSchema,
  type CanonicalAccelerationUnit,
  type SupportedWindowSize,
  type TelemetrySchemaVersion,
  type TelemetrySource,
} from './telemetry';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const FIELD_LIMITS = {
  UID_MAX: 128,
  COIL_ID_MIN: 2,
  COIL_ID_MAX: 64,
  DISPLAY_NAME_MAX: 100,
  EMAIL_MAX: 160,
  COIL_NAME_MAX: 120,
  MODEL_MAX: 100,
  VERSION_MAX: 64,
  MESSAGE_MAX: 300,
  NOTE_MAX: 500,
  AUDIT_SUMMARY_MAX: 400,
} as const;

export const BOOTSTRAP_ADMIN_EMAIL = 'ksiddhartha2008@gmail.com';

export type UserRole = 'viewer' | 'engineer' | 'admin';
export type SeverityStage = 'healthy' | 'early_degradation' | 'moderate' | 'critical';
export type CoilAxis = 'X' | 'Y' | 'Z' | 'MULTI';
export type FaultMode =
  | 'healthy'
  | 'epoxies_delamination'
  | 'turn_to_turn_short'
  | 'coolant_cavitation'
  | 'lorentz_fatigue'
  | 'residual_drift';

export type AlertFaultMode = Exclude<FaultMode, 'healthy'>;

export type AuditAction =
  | 'THRESHOLD_UPDATE'
  | 'ALERT_ACKNOWLEDGE'
  | 'FAULT_INJECT'
  | 'ROLE_UPDATE'
  | 'BENCHMARK_RUN'
  | 'SNAPSHOT_SAVE'
  | 'COIL_REGISTER';

export const ThresholdInputSchema = z
  .object({
    coilId: z
      .string()
      .min(FIELD_LIMITS.COIL_ID_MIN)
      .max(FIELD_LIMITS.COIL_ID_MAX)
      .regex(ID_PATTERN, 'Invalid coil identifier'),
    earlyDegradation: z.number().gt(0).lt(1),
    moderate: z.number().gt(0).lt(1),
    critical: z.number().gt(0).lte(1),
    ewmaLambda: z.number().min(0.05).max(0.5),
    windowSamples: WindowSizeSchema,
  })
  .refine((v) => v.earlyDegradation < v.moderate, {
    message: 'Early degradation threshold must be strictly lower than moderate threshold',
    path: ['moderate'],
  })
  .refine((v) => v.moderate < v.critical, {
    message: 'Moderate threshold must be strictly lower than critical threshold',
    path: ['critical'],
  });

export type ThresholdInput = z.infer<typeof ThresholdInputSchema>;

export const FaultInjectionSchema = z.object({
  coilId: z
    .string()
    .min(FIELD_LIMITS.COIL_ID_MIN)
    .max(FIELD_LIMITS.COIL_ID_MAX)
    .regex(ID_PATTERN, 'Invalid coil identifier'),
  faultMode: z.enum([
    'healthy',
    'epoxies_delamination',
    'turn_to_turn_short',
    'coolant_cavitation',
    'lorentz_fatigue',
    'residual_drift',
  ]),
  axis: z.enum(['X', 'Y', 'Z', 'MULTI']),
  intensity: z.number().min(0).max(1),
});

export type FaultInjectionInput = z.infer<typeof FaultInjectionSchema>;

export const AcknowledgeAlertSchema = z.object({
  alertId: z.string().min(2).max(FIELD_LIMITS.UID_MAX).regex(ID_PATTERN),
  note: z.string().trim().min(3, 'Inspection note must be at least 3 characters').max(FIELD_LIMITS.NOTE_MAX),
});

export const BenchmarkAnalyzeSchema = z.object({
  coilId: z
    .string()
    .min(FIELD_LIMITS.COIL_ID_MIN)
    .max(FIELD_LIMITS.COIL_ID_MAX)
    .regex(ID_PATTERN),
  preset: z
    .enum(['nominal_epi', 'nasa_ims_bearing', 'unsw_rtf_stage2', 'hust_delamination'])
    .optional(),
  /** Canonical validated tri-axial vibration window (preferred). */
  telemetryWindow: TelemetryWindowSchema.optional(),
  /** Deprecated legacy 1D array — evaluated strictly as single-axis without fabricating Y/Z axes. */
  customSamples: LegacySingleAxisSamplesSchema.optional(),
});

export const RoleUpdateSchema = z.object({
  role: z.enum(['viewer', 'engineer', 'admin']),
});

export type RoleUpdateInput = z.infer<typeof RoleUpdateSchema>;

export const SnapshotCreateSchema = z.object({
  healthIndex: z.number().min(0).max(1),
  reconstructionError: z.number().min(0).max(10),
  rmsAccelX: z.number().min(0).max(200),
  rmsAccelY: z.number().min(0).max(200),
  rmsAccelZ: z.number().min(0).max(200),
  coolantDeltaC: z.number().min(0).max(40),
  fbgStrainMicro: z.number().min(0).max(5000),
});

export type SnapshotCreateInput = z.infer<typeof SnapshotCreateSchema>;

export interface CoilAssetRecord {
  coilId: string;
  name: string;
  scannerModel: string;
  coilAxisModel: string;
  fieldStrengthTesla: number;
  location: string;
  activeModelVersion: string;
  status: SeverityStage;
  latestHealthIndex: number;
  latestResidual: number;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ThresholdConfigRecord extends ThresholdInput {
  updatedByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaultAlertRecord {
  alertId: string;
  coilId: string;
  axis: CoilAxis;
  severity: Exclude<SeverityStage, 'healthy'>;
  faultMode: AlertFaultMode;
  residualScore: number;
  healthIndex: number;
  message: string;
  acknowledged: boolean;
  acknowledgedByUid?: string | null;
  acknowledgedNote?: string | null;
  createdByUid: string;
  createdAtIso?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  acknowledgedAt?: unknown;
}

export interface LongitudinalSnapshotRecord {
  snapshotId: string;
  coilId: string;
  healthIndex: number;
  reconstructionError: number;
  rmsAccelX: number;
  rmsAccelY: number;
  rmsAccelZ: number;
  coolantDeltaC: number;
  fbgStrainMicro: number;
  recordedByUid: string;
  createdAtIso?: string;
  createdAt?: unknown;
}

export interface AuditLogRecord {
  logId: string;
  coilId: string;
  actorUid: string;
  actorEmail: string;
  action: AuditAction;
  targetId: string;
  summary: string;
  createdAtIso?: string;
  createdAt?: unknown;
}

export interface WaveformPoint {
  sampleIndex: number;
  timeMs: number;
  x: number;
  y: number;
  z: number;
  reconstructed: number;
  residual: number;
}

export interface SpectrumBin {
  freqHz: number;
  magnitudeDb: number;
  baselineDb: number;
  harmonicTag?: string;
}

export interface TelemetryFrame {
  schemaVersion?: TelemetrySchemaVersion;
  windowId?: string;
  deviceId?: string;
  sensorId?: string;
  sessionId?: string;
  unit?: CanonicalAccelerationUnit;
  source?: TelemetrySource;
  coilId: string;
  timestampIso: string;
  sampleRateHz: number;
  windowSamples: number;
  activeFaultMode: FaultMode;
  activeAxis: CoilAxis;
  faultIntensity: number;
  waveform: WaveformPoint[];
  fftSpectrum: SpectrumBin[];
  metrics: {
    healthIndex: number;
    ewmaResidual: number;
    rawResidual: number;
    rmsX: number;
    rmsY: number;
    rmsZ: number;
    peakAccel: number;
    coolantDeltaC: number;
    fbgStrainMicro: number;
    acousticDb: number;
    severity: SeverityStage;
    latentDistance: number;
  };
  thresholds: {
    earlyDegradation: number;
    moderate: number;
    critical: number;
    ewmaLambda: number;
    windowSamples: SupportedWindowSize;
  };
}

// ---------------------------------------------------------------------------
// Normalized Telemetry & WebSocket Spec Contracts
// ---------------------------------------------------------------------------
export type FaultSeverity = SeverityStage;

export interface SensorChannel {
  id: string;
  label: string;
  unit: string;
}

export interface VibrationReading {
  timestamp: string;
  channelId: string;
  amplitude: number;
}

export interface AnomalyScorePoint {
  timestamp: string;
  score: number;
  threshold: number;
}

export type SeverityTrend = 'improving' | 'stable' | 'worsening';

export interface FaultSeverityState {
  coilId: string;
  severity: FaultSeverity;
  confidence: number;
  since: string;
  trend: SeverityTrend;
  currentScore: number;
  stageThresholds: {
    early: number;
    moderate: number;
    critical: number;
  };
  updatedAt: string;
}

export interface CoilAsset {
  id: string;
  name: string;
  scannerId: string;
  location: string;
  lastInspected: string | null;
  channels: SensorChannel[];
  status: FaultSeverityState;
}

export interface AnomalyAlert {
  id: string;
  coilId: string;
  severity: FaultSeverity;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

export type ServerMessage =
  | { type: 'vibration'; payload: VibrationReading }
  | { type: 'anomalyScore'; payload: AnomalyScorePoint }
  | { type: 'severityUpdate'; payload: FaultSeverityState }
  | { type: 'alert'; payload: AnomalyAlert };

export type ClientMessage = {
  type: 'subscribe';
  coilId: string;
  mode?: 'frame' | 'normalized';
};


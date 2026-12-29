import {
  CANONICAL_ACCELERATION_UNIT,
  TELEMETRY_SCHEMA_VERSION,
  convertAxisSamplesToMs2,
  type AccelerationUnitInput,
  type TelemetrySource,
} from './telemetry.constants';
import {
  TelemetryWindowSchema,
  createConfiguredTelemetryWindowSchema,
} from './telemetry.schema';
import type {
  NormalizedReadingWithSource,
  TelemetryWindow,
  TelemetryWindowValidationResult,
  TriAxialSamples,
} from './telemetry.types';

/**
 * Checks whether three axes are element-wise identical (non-trivial) or exact constant multiples
 * of X across an entire window, which indicates fabricated/duplicated tri-axial data.
 */
export function areAxesIdenticalOrScaled(samples: TriAxialSamples, eps = 1e-12): boolean {
  const len = samples.x.length;
  if (len === 0 || samples.y.length !== len || samples.z.length !== len) return false;

  // Allow all-zero calibration windows without falsely flagging them as fabricated duplication
  const hasNonZeroX = samples.x.some((v) => Math.abs(v) > eps);
  if (!hasNonZeroX) return false;

  let yRatio: number | null = null;
  let zRatio: number | null = null;
  let yIsScaled = true;
  let zIsScaled = true;

  for (let i = 0; i < len; i++) {
    const xi = samples.x[i];
    const yi = samples.y[i];
    const zi = samples.z[i];

    if (Math.abs(xi) <= eps) {
      if (Math.abs(yi) > eps) yIsScaled = false;
      if (Math.abs(zi) > eps) zIsScaled = false;
    } else {
      const ry = yi / xi;
      const rz = zi / xi;
      if (yRatio === null) yRatio = ry;
      else if (Math.abs(ry - yRatio) > 1e-9) yIsScaled = false;

      if (zRatio === null) zRatio = rz;
      else if (Math.abs(rz - zRatio) > 1e-9) zIsScaled = false;
    }

    if (!yIsScaled && !zIsScaled) return false;
  }

  return yIsScaled && zIsScaled;
}

/**
 * Explicit runtime guard verifying that X, Y, and Z arrays are independent
 * (not duplicated or globally scalar-multiplied from a single axis).
 */
export function assertIndependentTriAxialSamples(samples: TriAxialSamples): void {
  if (areAxesIdenticalOrScaled(samples)) {
    throw new Error(
      'Tri-axial axis independence violation: Y and Z samples appear duplicated or linearly scaled from X'
    );
  }
}

export interface CreateTelemetryWindowInput {
  windowId: string;
  deviceId: string;
  sensorId: string;
  sessionId: string;
  timestamp: string;
  sampleRateHz: number;
  source: TelemetrySource;
  inputUnit?: AccelerationUnitInput;
  expectedWindowSamples?: number;
  samples: {
    x: readonly number[];
    y: readonly number[];
    z: readonly number[];
  };
  requireIndependentAxes?: boolean;
}

/**
 * Constructs and strictly validates a canonical v1.0.0 TelemetryWindow.
 * Performs explicit unit conversion when inputUnit is 'g'.
 */
export function createTelemetryWindow(input: CreateTelemetryWindowInput): TelemetryWindow {
  const inputUnit = input.inputUnit ?? CANONICAL_ACCELERATION_UNIT;
  const x = convertAxisSamplesToMs2(input.samples.x, inputUnit);
  const y = convertAxisSamplesToMs2(input.samples.y, inputUnit);
  const z = convertAxisSamplesToMs2(input.samples.z, inputUnit);

  if (input.requireIndependentAxes) {
    assertIndependentTriAxialSamples({ x, y, z });
  }

  const candidate = {
    schemaVersion: TELEMETRY_SCHEMA_VERSION,
    windowId: input.windowId,
    deviceId: input.deviceId,
    sensorId: input.sensorId,
    sessionId: input.sessionId,
    timestamp: input.timestamp,
    sampleRateHz: input.sampleRateHz,
    sampleCount: x.length,
    unit: CANONICAL_ACCELERATION_UNIT,
    source: input.source,
    samples: { x, y, z },
  };

  const schema =
    input.expectedWindowSamples !== undefined
      ? createConfiguredTelemetryWindowSchema(input.expectedWindowSamples)
      : TelemetryWindowSchema;

  return schema.parse(candidate);
}

/**
 * Safe validation helper returning structured field errors without throwing.
 */
export function validateTelemetryWindow(
  input: unknown,
  expectedWindowSamples?: number
): TelemetryWindowValidationResult {
  const schema =
    expectedWindowSamples !== undefined
      ? createConfiguredTelemetryWindowSchema(expectedWindowSamples)
      : TelemetryWindowSchema;

  const parsed = schema.safeParse(input);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }
  return {
    ok: false,
    errors: parsed.error.issues.map((issue) => ({
      path: issue.path.join('.') || '<root>',
      message: issue.message,
    })),
  };
}

/**
 * Explicit adapter extracting the final independent X/Y/Z readings from a canonical window
 * while preserving unit, source, and windowId traceability.
 */
export function telemetryWindowToVibrationReadings(
  window: TelemetryWindow
): NormalizedReadingWithSource[] {
  const lastIdx = window.sampleCount - 1;
  const endTimeMs = Date.parse(window.timestamp) + (lastIdx / window.sampleRateHz) * 1000;
  const timestamp = new Date(endTimeMs).toISOString();
  return [
    {
      timestamp,
      channelId: `${window.deviceId}:ch-x`,
      amplitude: window.samples.x[lastIdx],
      unit: window.unit,
      source: window.source,
      windowId: window.windowId,
    },
    {
      timestamp,
      channelId: `${window.deviceId}:ch-y`,
      amplitude: window.samples.y[lastIdx],
      unit: window.unit,
      source: window.source,
      windowId: window.windowId,
    },
    {
      timestamp,
      channelId: `${window.deviceId}:ch-z`,
      amplitude: window.samples.z[lastIdx],
      unit: window.unit,
      source: window.source,
      windowId: window.windowId,
    },
  ];
}

export function isSimulationWindow(window: TelemetryWindow): boolean {
  return window.source === 'simulation';
}

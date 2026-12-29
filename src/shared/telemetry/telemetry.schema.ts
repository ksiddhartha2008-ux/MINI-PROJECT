import { z } from 'zod';
import {
  CANONICAL_ACCELERATION_UNIT,
  ISO_8601_UTC_PATTERN,
  SUPPORTED_SCHEMA_VERSIONS,
  SUPPORTED_WINDOW_SIZES,
  TELEMETRY_ID_MAX_LENGTH,
  TELEMETRY_ID_MIN_LENGTH,
  TELEMETRY_ID_PATTERN,
  TELEMETRY_SOURCES,
} from './telemetry.constants';

function isValidIso8601UtcTimestamp(value: string): boolean {
  const match = ISO_8601_UTC_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);

  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  if (hour < 0 || hour > 23) return false;
  if (minute < 0 || minute > 59) return false;
  if (second < 0 || second > 59) return false;

  const parsedMs = Date.parse(value);
  if (!Number.isFinite(parsedMs)) return false;

  const date = new Date(parsedMs);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day &&
    date.getUTCHours() === hour &&
    date.getUTCMinutes() === minute &&
    date.getUTCSeconds() === second
  );
}

export const TelemetrySchemaVersionSchema = z.enum(SUPPORTED_SCHEMA_VERSIONS);

export const TelemetrySourceSchema = z.enum(TELEMETRY_SOURCES);

export const CanonicalAccelerationUnitSchema = z.literal(CANONICAL_ACCELERATION_UNIT);

export const WindowSizeSchema = z.union([
  z.literal(SUPPORTED_WINDOW_SIZES[0]),
  z.literal(SUPPORTED_WINDOW_SIZES[1]),
  z.literal(SUPPORTED_WINDOW_SIZES[2]),
]);

export const TelemetryIdentifierSchema = z
  .string()
  .min(TELEMETRY_ID_MIN_LENGTH, 'Identifier is too short')
  .max(TELEMETRY_ID_MAX_LENGTH, 'Identifier exceeds maximum length')
  .regex(TELEMETRY_ID_PATTERN, 'Identifier contains disallowed characters');

export const TelemetryUtcTimestampSchema = z
  .string()
  .refine(isValidIso8601UtcTimestamp, 'Timestamp must be a valid ISO-8601 UTC string ending in Z');

export const FiniteSampleArraySchema = z
  .array(z.number().finite('Sample values must be finite numbers (no NaN or Infinity)'))
  .min(1, 'Axis sample array must not be empty');

export const TriAxialSamplesSchema = z
  .object({
    x: FiniteSampleArraySchema,
    y: FiniteSampleArraySchema,
    z: FiniteSampleArraySchema,
  })
  .strict()
  .superRefine((samples, ctx) => {
    const lenX = samples.x.length;
    if (samples.y.length !== lenX) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['y'],
        message: `Y-axis length (${samples.y.length}) must equal X-axis length (${lenX})`,
      });
    }
    if (samples.z.length !== lenX) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['z'],
        message: `Z-axis length (${samples.z.length}) must equal X-axis length (${lenX})`,
      });
    }
  });

/**
 * Authoritative, versioned, strict Zod contract for a tri-axial vibration telemetry window.
 * Structural validation is intentionally separated from domain-specific physical plausibility checks.
 */
export const TelemetryWindowSchema = z
  .object({
    schemaVersion: TelemetrySchemaVersionSchema,
    windowId: TelemetryIdentifierSchema,
    deviceId: TelemetryIdentifierSchema,
    sensorId: TelemetryIdentifierSchema,
    sessionId: TelemetryIdentifierSchema,
    timestamp: TelemetryUtcTimestampSchema,
    sampleRateHz: z.number().finite().positive('sampleRateHz must be strictly positive'),
    sampleCount: z.number().int().positive('sampleCount must be a positive integer'),
    unit: CanonicalAccelerationUnitSchema,
    source: TelemetrySourceSchema,
    samples: TriAxialSamplesSchema,
  })
  .strict()
  .superRefine((win, ctx) => {
    if (win.samples.x.length !== win.sampleCount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sampleCount'],
        message: `sampleCount (${win.sampleCount}) does not match x-axis length (${win.samples.x.length})`,
      });
    }
    if (win.samples.y.length !== win.sampleCount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sampleCount'],
        message: `sampleCount (${win.sampleCount}) does not match y-axis length (${win.samples.y.length})`,
      });
    }
    if (win.samples.z.length !== win.sampleCount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sampleCount'],
        message: `sampleCount (${win.sampleCount}) does not match z-axis length (${win.samples.z.length})`,
      });
    }
  });

/**
 * Validates that a parsed TelemetryWindow also matches an explicitly configured window size.
 */
export function createConfiguredTelemetryWindowSchema(expectedWindowSamples: number) {
  return TelemetryWindowSchema.superRefine((win, ctx) => {
    if (win.sampleCount !== expectedWindowSamples) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sampleCount'],
        message: `sampleCount (${win.sampleCount}) must equal configured windowSamples (${expectedWindowSamples})`,
      });
    }
  });
}

/**
 * Legacy single-axis input schema used exclusively to validate deprecated 1D submissions
 * without allowing them to masquerade as tri-axial TelemetryWindow payloads.
 */
export const LegacySingleAxisSamplesSchema = z
  .array(z.number().finite('Sample values must be finite numbers'))
  .min(64, 'Legacy single-axis array requires at least 64 samples')
  .max(2048, 'Legacy single-axis array exceeds maximum 2048 samples');

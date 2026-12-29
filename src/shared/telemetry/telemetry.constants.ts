/**
 * Authoritative constants for CoilGuard Canonical Tri-Axial Telemetry Contract (v1.0.0).
 * Pure module: no Node.js or DOM globals.
 */

export const TELEMETRY_SCHEMA_VERSION = '1.0.0' as const;
export const SUPPORTED_SCHEMA_VERSIONS = [TELEMETRY_SCHEMA_VERSION] as const;

export const CANONICAL_ACCELERATION_UNIT = 'm/s2' as const;
export const DISPLAY_ACCELERATION_UNIT = 'm/s²' as const;
export const SUPPORTED_INPUT_ACCELERATION_UNITS = [CANONICAL_ACCELERATION_UNIT, 'g'] as const;

/** Standard gravity constant (NIST / ISO 80000-3) used for explicit g -> m/s2 conversion. */
export const STANDARD_GRAVITY_MS2 = 9.80665;

export const TELEMETRY_SOURCES = ['simulation', 'dataset_replay', 'hardware'] as const;

export const SUPPORTED_WINDOW_SIZES = [512, 1024, 2048] as const;

export const DEFAULT_SAMPLE_RATE_HZ = 20000;
export const DEFAULT_WINDOW_SIZE = 2048 as const;

/** Safe identifier pattern: alphanumeric plus dot, underscore, colon, hyphen (no spaces/slashes). */
export const TELEMETRY_ID_MIN_LENGTH = 2;
export const TELEMETRY_ID_MAX_LENGTH = 128;
export const TELEMETRY_ID_PATTERN = /^[a-zA-Z0-9._:-]+$/;

/** Strict ISO-8601 UTC timestamp format (must terminate with Z). */
export const ISO_8601_UTC_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?Z$/;

export type AccelerationUnitInput = (typeof SUPPORTED_INPUT_ACCELERATION_UNITS)[number];
export type CanonicalAccelerationUnit = typeof CANONICAL_ACCELERATION_UNIT;
export type TelemetrySource = (typeof TELEMETRY_SOURCES)[number];
export type TelemetrySchemaVersion = (typeof SUPPORTED_SCHEMA_VERSIONS)[number];
export type SupportedWindowSize = (typeof SUPPORTED_WINDOW_SIZES)[number];

/**
 * Explicit, non-silent conversion from a supported input acceleration unit to canonical m/s2.
 * Throws RangeError on non-finite values or unsupported units.
 */
export function convertAccelerationToMs2(value: number, fromUnit: AccelerationUnitInput): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Acceleration value must be finite, received ${String(value)}`);
  }
  if (fromUnit === CANONICAL_ACCELERATION_UNIT) {
    return value;
  }
  if (fromUnit === 'g') {
    return value * STANDARD_GRAVITY_MS2;
  }
  throw new RangeError(`Unsupported acceleration unit: ${String(fromUnit)}`);
}

/**
 * Explicitly converts an array of samples from a supported unit into canonical m/s2.
 * Never mutates the input array.
 */
export function convertAxisSamplesToMs2(
  samples: readonly number[],
  fromUnit: AccelerationUnitInput
): number[] {
  if (!Array.isArray(samples) || samples.length === 0) {
    throw new RangeError('Axis sample array must be a non-empty array');
  }
  if (fromUnit === CANONICAL_ACCELERATION_UNIT) {
    return samples.map((v, idx) => {
      if (typeof v !== 'number' || !Number.isFinite(v)) {
        throw new RangeError(`Sample at index ${idx} must be a finite number`);
      }
      return v;
    });
  }
  if (fromUnit === 'g') {
    return samples.map((v, idx) => {
      if (typeof v !== 'number' || !Number.isFinite(v)) {
        throw new RangeError(`Sample at index ${idx} must be a finite number`);
      }
      return v * STANDARD_GRAVITY_MS2;
    });
  }
  throw new RangeError(`Unsupported acceleration unit: ${String(fromUnit)}`);
}

/**
 * Formats canonical internal unit string for human-readable UI display.
 */
export function formatAccelerationUnitForDisplay(unit: CanonicalAccelerationUnit): string {
  return unit === CANONICAL_ACCELERATION_UNIT ? DISPLAY_ACCELERATION_UNIT : unit;
}

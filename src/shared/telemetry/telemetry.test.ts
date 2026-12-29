import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_ACCELERATION_UNIT,
  DEFAULT_SAMPLE_RATE_HZ,
  STANDARD_GRAVITY_MS2,
  TELEMETRY_SCHEMA_VERSION,
  TelemetryWindowSchema,
  areAxesIdenticalOrScaled,
  assertIndependentTriAxialSamples,
  convertAccelerationToMs2,
  convertAxisSamplesToMs2,
  createTelemetryWindow,
  isSimulationWindow,
  telemetryWindowToVibrationReadings,
  validateTelemetryWindow,
} from './index';

function buildIndependentAxes(length: number) {
  const x = Array.from({ length }, (_, i) => Math.sin((2 * Math.PI * 600 * i) / DEFAULT_SAMPLE_RATE_HZ));
  const y = Array.from({ length }, (_, i) => 0.8 * Math.cos((2 * Math.PI * 610 * i) / DEFAULT_SAMPLE_RATE_HZ + 0.3));
  const z = Array.from({ length }, (_, i) => 0.7 * Math.sin((2 * Math.PI * 1200 * i) / DEFAULT_SAMPLE_RATE_HZ + 1.1));
  return { x, y, z };
}

function makeValidPayload(sampleCount = 512, source: 'simulation' | 'dataset_replay' | 'hardware' = 'simulation') {
  return {
    schemaVersion: TELEMETRY_SCHEMA_VERSION,
    windowId: 'win-001',
    deviceId: 'bay-01-3t-neuro',
    sensorId: 'accel-xyz-01',
    sessionId: 'sess-2027-01',
    timestamp: '2027-01-15T08:30:00.000Z',
    sampleRateHz: DEFAULT_SAMPLE_RATE_HZ,
    sampleCount,
    unit: CANONICAL_ACCELERATION_UNIT,
    source,
    samples: buildIndependentAxes(sampleCount),
  };
}

test('validates canonical tri-axial windows across all sources and configured window sizes', () => {
  for (const source of ['simulation', 'dataset_replay', 'hardware'] as const) {
    for (const size of [512, 1024, 2048] as const) {
      const win = createTelemetryWindow({
        windowId: `win-${source}-${size}`,
        deviceId: 'bay-01-3t-neuro',
        sensorId: 'accel-xyz-01',
        sessionId: 'sess-001',
        timestamp: '2027-01-15T08:30:00.000Z',
        sampleRateHz: 20000,
        source,
        expectedWindowSamples: size,
        samples: buildIndependentAxes(size),
        requireIndependentAxes: true,
      });

      assert.equal(win.schemaVersion, '1.0.0');
      assert.equal(win.unit, 'm/s2');
      assert.equal(win.source, source);
      assert.equal(win.sampleCount, size);
      assert.equal(win.samples.x.length, size);
      assert.equal(win.samples.y.length, size);
      assert.equal(win.samples.z.length, size);
      assert.equal(isSimulationWindow(win), source === 'simulation');
    }
  }
});

test('performs explicit g -> m/s2 conversion without mutating source arrays', () => {
  assert.equal(convertAccelerationToMs2(1, 'g'), STANDARD_GRAVITY_MS2);
  assert.equal(convertAccelerationToMs2(2.5, 'm/s2'), 2.5);

  const rawG = [0, 1, -1, 0.5];
  const converted = convertAxisSamplesToMs2(rawG, 'g');
  assert.deepEqual(rawG, [0, 1, -1, 0.5]);
  assert.ok(Math.abs(converted[1] - STANDARD_GRAVITY_MS2) < 1e-12);
  assert.ok(Math.abs(converted[2] + STANDARD_GRAVITY_MS2) < 1e-12);
  assert.throws(() => convertAccelerationToMs2(Number.NaN, 'g'), RangeError);
});

test('enforces axis independence and rejects duplicated or scaled single-axis fabrication', () => {
  const base = Array.from({ length: 64 }, (_, i) => Math.sin(i * 0.25) + 0.1 * Math.cos(i * 0.7));
  assert.equal(
    areAxesIdenticalOrScaled({ x: base, y: [...base], z: [...base] }),
    true
  );
  assert.equal(
    areAxesIdenticalOrScaled({
      x: base,
      y: base.map((v) => v * 0.88),
      z: base.map((v) => v * 0.74),
    }),
    true
  );
  assert.throws(
    () =>
      assertIndependentTriAxialSamples({
        x: base,
        y: base.map((v) => v * 0.88),
        z: base.map((v) => v * 0.74),
      }),
    /independence violation/
  );

  const independent = buildIndependentAxes(64);
  assert.equal(areAxesIdenticalOrScaled(independent), false);
  assert.doesNotThrow(() => assertIndependentTriAxialSamples(independent));
});

test('adapter preserves source, unit, and windowId traceability', () => {
  const win = TelemetryWindowSchema.parse(makeValidPayload(512, 'dataset_replay'));
  const readings = telemetryWindowToVibrationReadings(win);
  assert.equal(readings.length, 3);
  assert.deepEqual(
    readings.map((r) => r.channelId),
    ['bay-01-3t-neuro:ch-x', 'bay-01-3t-neuro:ch-y', 'bay-01-3t-neuro:ch-z']
  );
  for (const r of readings) {
    assert.equal(r.unit, 'm/s2');
    assert.equal(r.source, 'dataset_replay');
    assert.equal(r.windowId, 'win-001');
  }
  assert.equal(readings[0].amplitude, win.samples.x[511]);
  assert.equal(readings[1].amplitude, win.samples.y[511]);
  assert.equal(readings[2].amplitude, win.samples.z[511]);
});

test('rejects all 16 invalid canonical telemetry cases via strict Zod schema', () => {
  const cases: Array<{ name: string; payload: unknown; expectedWindow?: number }> = [
    {
      name: '1. missing required top-level field (sessionId)',
      payload: (() => {
        const p = makeValidPayload(64);
        const { sessionId: _omit, ...rest } = p;
        return rest;
      })(),
    },
    {
      name: '2. missing axis array (z)',
      payload: (() => {
        const p = makeValidPayload(64);
        const { z: _omit, ...restAxes } = p.samples;
        return { ...p, samples: restAxes };
      })(),
    },
    {
      name: '3. empty axis array',
      payload: { ...makeValidPayload(64), sampleCount: 0, samples: { x: [], y: [], z: [] } },
    },
    {
      name: '4. unequal axis lengths',
      payload: (() => {
        const p = makeValidPayload(64);
        return { ...p, samples: { ...p.samples, y: p.samples.y.slice(0, 63) } };
      })(),
    },
    {
      name: '5. sampleCount mismatch with actual length',
      payload: { ...makeValidPayload(64), sampleCount: 128 },
    },
    {
      name: '6. mismatch with configured expectedWindowSamples',
      payload: makeValidPayload(512),
      expectedWindow: 2048,
    },
    {
      name: '7. NaN inside samples',
      payload: (() => {
        const p = makeValidPayload(64);
        const x = [...p.samples.x];
        x[10] = Number.NaN;
        return { ...p, samples: { ...p.samples, x } };
      })(),
    },
    {
      name: '8. +Infinity and -Infinity inside samples',
      payload: (() => {
        const p = makeValidPayload(64);
        const y = [...p.samples.y];
        const z = [...p.samples.z];
        y[2] = Number.POSITIVE_INFINITY;
        z[4] = Number.NEGATIVE_INFINITY;
        return { ...p, samples: { ...p.samples, y, z } };
      })(),
    },
    {
      name: '9. non-positive sampleRateHz',
      payload: { ...makeValidPayload(64), sampleRateHz: 0 },
    },
    {
      name: '10. invalid ISO-8601 UTC timestamp (missing Z & impossible Feb 30)',
      payload: { ...makeValidPayload(64), timestamp: '2027-02-30T08:30:00Z' },
    },
    {
      name: '11. unsupported unit (Unicode m/s² or g on canonical wire format)',
      payload: { ...makeValidPayload(64), unit: 'g' },
    },
    {
      name: '12. unsupported source',
      payload: { ...makeValidPayload(64), source: 'synthetic' },
    },
    {
      name: '13. invalid identifier (path traversal)',
      payload: { ...makeValidPayload(64), deviceId: '../admin' },
    },
    {
      name: '14. unsupported schemaVersion',
      payload: { ...makeValidPayload(64), schemaVersion: '2.0.0' },
    },
    {
      name: '15. malformed object with unexpected extra field',
      payload: { ...makeValidPayload(64), apiToken: 'should-not-exist' },
    },
    {
      name: '16. non-numeric sample value (string)',
      payload: (() => {
        const p = makeValidPayload(64);
        const x: unknown[] = [...p.samples.x];
        x[0] = '1.23';
        return { ...p, samples: { ...p.samples, x } };
      })(),
    },
  ];

  for (const tc of cases) {
    const result = validateTelemetryWindow(tc.payload, tc.expectedWindow);
    assert.equal(result.ok, false, `Expected rejection for case: ${tc.name}`);
  }

  // Also ensure non-object primitives and local timezone offsets fail
  assert.equal(validateTelemetryWindow(null).ok, false);
  assert.equal(validateTelemetryWindow('not-an-object').ok, false);
  assert.equal(
    validateTelemetryWindow({ ...makeValidPayload(64), timestamp: '2027-01-15T08:30:00+05:30' }).ok,
    false
  );
});

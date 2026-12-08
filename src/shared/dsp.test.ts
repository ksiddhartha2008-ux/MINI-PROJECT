import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHistoricalSeries,
  classifySeverity,
  computeHannFftSpectrum,
  computeMedianAndMad,
  synthesizeGradientCoilWindow,
  updateEwmaHealthIndex,
} from './dsp';
import { ThresholdInputSchema } from './schemas';

test('computeMedianAndMad handles odd/even arrays and prevents zero MAD', () => {
  const { median, mad } = computeMedianAndMad([1, 2, 3, 100]);
  assert.equal(median, 2.5);
  assert.ok(mad > 0);

  const flat = computeMedianAndMad([5, 5, 5, 5]);
  assert.equal(flat.median, 5);
  assert.ok(flat.mad >= 1e-4);
});

test('classifySeverity enforces monotonic 4-stage boundaries', () => {
  const thresholds = { earlyDegradation: 0.35, moderate: 0.58, critical: 0.78 };
  assert.equal(classifySeverity(0.12, thresholds), 'healthy');
  assert.equal(classifySeverity(0.35, thresholds), 'early_degradation');
  assert.equal(classifySeverity(0.57, thresholds), 'early_degradation');
  assert.equal(classifySeverity(0.58, thresholds), 'moderate');
  assert.equal(classifySeverity(0.78, thresholds), 'critical');
  assert.equal(classifySeverity(1.4, thresholds), 'critical');
});

test('updateEwmaHealthIndex decreases Health Index as reconstruction residual climbs', () => {
  const healthy = updateEwmaHealthIndex(0.08, 0.09, 0.15);
  const degraded = updateEwmaHealthIndex(0.52, 0.92, 0.15);
  assert.ok(healthy.healthIndex > 0.85);
  assert.ok(degraded.ewmaResidual > healthy.ewmaResidual);
  assert.ok(degraded.healthIndex < healthy.healthIndex);
});

test('computeHannFftSpectrum detects injected 1200 Hz harmonic peak', () => {
  const fs = 20000;
  const signal = Array.from({ length: 256 }, (_, i) => 6 * Math.sin((2 * Math.PI * 1200 * i) / fs));
  const spectrum = computeHannFftSpectrum(signal, fs);
  const peak = spectrum.reduce((best, bin) => (bin.magnitudeDb > best.magnitudeDb ? bin : best), spectrum[0]);
  assert.ok(Math.abs(peak.freqHz - 1200) <= 160, `Expected peak near 1200 Hz, got ${peak.freqHz}`);
});

test('synthesizeGradientCoilWindow increases residual under fault injection', () => {
  const baseline = synthesizeGradientCoilWindow({
    coilId: 'bay-01-3t-neuro',
    fieldStrengthTesla: 3.0,
    faultMode: 'healthy',
    axis: 'MULTI',
    intensity: 0,
    tick: 5,
  });
  const faulted = synthesizeGradientCoilWindow({
    coilId: 'bay-01-3t-neuro',
    fieldStrengthTesla: 3.0,
    faultMode: 'epoxies_delamination',
    axis: 'X',
    intensity: 0.85,
    tick: 5,
  });
  const moderate7t = synthesizeGradientCoilWindow({
    coilId: 'bay-03-7t-research',
    fieldStrengthTesla: 7.0,
    faultMode: 'epoxies_delamination',
    axis: 'X',
    intensity: 0.62,
    tick: 5,
  });
  assert.ok(baseline.rawResidual < 0.35, `Expected healthy baseline < 0.35, got ${baseline.rawResidual}`);
  assert.ok(moderate7t.rawResidual >= 0.50, `Expected moderate fault >= 0.50, got ${moderate7t.rawResidual}`);
  assert.ok(faulted.rawResidual > baseline.rawResidual * 2);
  assert.ok(faulted.peakAccel > baseline.peakAccel);
  assert.ok(faulted.fbgStrainMicro > baseline.fbgStrainMicro);
});

test('ThresholdInputSchema rejects inverted threshold bounds', () => {
  const valid = ThresholdInputSchema.safeParse({
    coilId: 'bay-01-3t-neuro',
    earlyDegradation: 0.35,
    moderate: 0.58,
    critical: 0.78,
    ewmaLambda: 0.15,
    windowSamples: 2048,
  });
  assert.equal(valid.success, true);

  const inverted = ThresholdInputSchema.safeParse({
    coilId: 'bay-01-3t-neuro',
    earlyDegradation: 0.65,
    moderate: 0.45,
    critical: 0.78,
    ewmaLambda: 0.15,
    windowSamples: 2048,
  });
  assert.equal(inverted.success, false);
});

test('1024-point Hann FFT resolves +/-180 Hz sidebands and downsamples to <= 128 chart bins', () => {
  const fs = 20000;
  const signal = Array.from({ length: 1024 }, (_, i) => {
    const t = i / fs;
    return (
      4 * Math.sin(2 * Math.PI * 2400 * t) +
      2 * Math.sin(2 * Math.PI * 2220 * t) +
      2 * Math.sin(2 * Math.PI * 2580 * t)
    );
  });
  const chartBins = computeHannFftSpectrum(signal, fs);
  assert.ok(chartBins.length <= 128, `Expected <= 128 bins, got ${chartBins.length}`);
  const peakNear = (targetHz: number) =>
    chartBins
      .filter((b) => Math.abs(b.freqHz - targetHz) <= 30)
      .reduce((best, b) => (!best || b.magnitudeDb > best.magnitudeDb ? b : best), chartBins[0]);

  const centerBin = peakNear(2400);
  const lowerSideband = peakNear(2220);
  const upperSideband = peakNear(2580);
  const valley = chartBins.find((b) => b.freqHz > 2245 && b.freqHz < 2360);
  assert.ok(centerBin.magnitudeDb > 8);
  assert.ok(lowerSideband.magnitudeDb > 2);
  assert.ok(upperSideband.magnitudeDb > 2);
  assert.ok(valley && valley.magnitudeDb < -15);
});

test('buildHistoricalSeries uses live nowMs wall-clock anchor rather than static date', () => {
  const customNow = Date.UTC(2027, 4, 15, 14, 30, 0);
  const series = buildHistoricalSeries('bay-01-3t-neuro', '24H', 0.82, customNow);
  assert.equal(series.length, 24);
  assert.equal(series[series.length - 1].timestampIso, new Date(customNow).toISOString());
});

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

import {
  buildCoilChannels,
  frameToServerMessages,
  toAnomalyAlert,
  toCoilAsset,
  toFaultSeverityState,
} from './contracts';
import { PlaceholderTcnAeScorer } from './tcnAdapter';
import type { CoilAssetRecord, FaultAlertRecord, TelemetryFrame } from './schemas';

test('buildHistoricalSeries uses live nowMs wall-clock anchor rather than static date', () => {
  const customNow = Date.UTC(2027, 4, 15, 14, 30, 0);
  const series = buildHistoricalSeries('bay-01-3t-neuro', '24H', 0.82, customNow);
  assert.equal(series.length, 24);
  assert.equal(series[series.length - 1].timestampIso, new Date(customNow).toISOString());
});

test('normalized contract adapters map CoilAssetRecord, TelemetryFrame, and FaultAlertRecord', () => {
  const channels = buildCoilChannels('bay-01-3t-neuro');
  assert.equal(channels.length, 3);
  assert.deepEqual(
    channels.map((c) => c.id),
    ['bay-01-3t-neuro:ch-x', 'bay-01-3t-neuro:ch-y', 'bay-01-3t-neuro:ch-z']
  );

  const record: CoilAssetRecord = {
    coilId: 'bay-01-3t-neuro',
    name: '3T Neuro Head Coil',
    scannerModel: 'MAGNETOM-3T-01',
    coilAxisModel: 'AS822-XYZ',
    fieldStrengthTesla: 3.0,
    location: 'MRI Suite 1',
    activeModelVersion: 'tcn-ae-v2.1',
    status: 'early_degradation',
    latestHealthIndex: 0.72,
    latestResidual: 0.41,
    ownerUid: 'system_seed',
  };

  const sampleFrame: TelemetryFrame = {
    coilId: 'bay-01-3t-neuro',
    timestampIso: '2027-01-01T00:00:00.000Z',
    sampleRateHz: 20000,
    windowSamples: 1024,
    activeFaultMode: 'lorentz_fatigue',
    activeAxis: 'Z',
    faultIntensity: 0.35,
    metrics: {
      healthIndex: 0.72,
      rawResidual: 0.44,
      ewmaResidual: 0.41,
      rmsX: 2.1,
      rmsY: 1.9,
      rmsZ: 2.8,
      peakAccel: 6.4,
      coolantDeltaC: 2.3,
      fbgStrainMicro: 145,
      acousticDb: 74.2,
      severity: 'early_degradation',
      latentDistance: 1.85,
    },
    thresholds: {
      earlyDegradation: 0.35,
      moderate: 0.58,
      critical: 0.78,
      ewmaLambda: 0.15,
      windowSamples: 1024,
    },
    waveform: [
      {
        sampleIndex: 0,
        timeMs: 0,
        x: 1.1,
        y: -0.4,
        z: 2.2,
        reconstructed: 0.9,
        residual: 0.41,
      },
    ],
    fftSpectrum: [{ freqHz: 1000, magnitudeDb: 4.5, baselineDb: -12 }],
  };

  const sev = toFaultSeverityState(record, sampleFrame, undefined, {
    sinceIso: '2027-01-01T00:00:00.000Z',
    trend: 'worsening',
  });
  assert.equal(sev.coilId, 'bay-01-3t-neuro');
  assert.equal(sev.severity, 'early_degradation');
  assert.equal(sev.currentScore, 0.41);
  assert.equal(sev.stageThresholds.critical, 0.78);
  assert.equal(sev.trend, 'worsening');
  assert.equal(sev.since, '2027-01-01T00:00:00.000Z');
  assert.ok(sev.confidence >= 0.5 && sev.confidence <= 1);

  const asset = toCoilAsset(record, sampleFrame);
  assert.equal(asset.id, 'bay-01-3t-neuro');
  assert.equal(asset.scannerId, 'MAGNETOM-3T-01');
  assert.equal(asset.lastInspected, null);
  assert.equal(asset.channels.length, 3);
  assert.equal(asset.status.severity, 'early_degradation');

  const msgs = frameToServerMessages(sampleFrame);
  assert.equal(msgs.length, 5);
  assert.equal(msgs[0].type, 'vibration');
  assert.equal(msgs[3].type, 'anomalyScore');
  assert.equal(msgs[4].type, 'severityUpdate');

  const alertRecord: FaultAlertRecord = {
    alertId: 'alt-001',
    coilId: 'bay-01-3t-neuro',
    axis: 'Z',
    severity: 'moderate',
    faultMode: 'lorentz_fatigue',
    residualScore: 0.62,
    healthIndex: 0.52,
    message: 'Resonant peak shift detected',
    acknowledged: false,
    createdByUid: 'system_telemetry_engine',
    createdAtIso: '2027-01-01T00:05:00.000Z',
  };
  const normalizedAlert = toAnomalyAlert(alertRecord);
  assert.equal(normalizedAlert.id, 'alt-001');
  assert.equal(normalizedAlert.acknowledged, false);
});

test('PlaceholderTcnAeScorer exposes isTrainedModel=false and scores windows deterministically', () => {
  const scorer = new PlaceholderTcnAeScorer();
  assert.equal(scorer.isTrainedModel, false);
  const template = Array.from({ length: 64 }, (_, i) => Math.sin((2 * Math.PI * 5 * i) / 64));
  const healthy = scorer.scoreWindow({
    xSamples: template,
    ySamples: template,
    zSamples: template,
    healthyTemplate: template,
  });
  const faulted = scorer.scoreWindow({
    xSamples: template.map((v, i) => v + 2.5 * Math.cos(i * 0.9)),
    ySamples: template,
    zSamples: template,
    healthyTemplate: template,
  });
  assert.equal(healthy.engine, 'analytical-tcn-proxy');
  assert.ok(faulted.rawResidual > healthy.rawResidual);
});


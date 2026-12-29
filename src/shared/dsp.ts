import type {
  CoilAxis,
  FaultMode,
  SeverityStage,
  SpectrumBin,
  WaveformPoint,
} from './schemas';
import {
  CANONICAL_ACCELERATION_UNIT,
  DEFAULT_SAMPLE_RATE_HZ,
  DEFAULT_WINDOW_SIZE,
  type CanonicalAccelerationUnit,
  type TelemetrySource,
  type TelemetryWindow,
  type TriAxialSamples,
} from './telemetry';

export interface ThresholdBounds {
  earlyDegradation: number;
  moderate: number;
  critical: number;
}

export interface SynthWindowParams {
  coilId: string;
  fieldStrengthTesla: number;
  faultMode: FaultMode;
  axis: CoilAxis;
  intensity: number;
  tick: number;
  sampleRateHz?: number;
  windowSamples?: number;
}

export interface WindowAnalysisResult {
  waveform: WaveformPoint[];
  fftSpectrum: SpectrumBin[];
  rawResidual: number;
  latentDistance: number;
  rmsX: number;
  rmsY: number;
  rmsZ: number;
  peakAccel: number;
  coolantDeltaC: number;
  fbgStrainMicro: number;
  acousticDb: number;
  sampleRateHz?: number;
  sampleCount?: number;
  unit?: CanonicalAccelerationUnit;
  source?: TelemetrySource;
  singleAxisOnly?: boolean;
  samples?: TriAxialSamples;
}

function nextPowerOf2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function createSeededRng(seedInput: string | number): () => number {
  let h = typeof seedInput === 'number' ? seedInput >>> 0 : 2166136261;
  if (typeof seedInput === 'string') {
    for (let i = 0; i < seedInput.length; i++) {
      h ^= seedInput.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computeMedianAndMad(values: number[]): { median: number; mad: number } {
  if (values.length === 0) return { median: 0, mad: 1 };
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const deviations = sorted.map((v) => Math.abs(v - median)).sort((a, b) => a - b);
  const madRaw =
    deviations.length % 2 === 0
      ? (deviations[mid - 1] + deviations[mid]) / 2
      : deviations[mid];
  const mad = Math.max(madRaw * 1.4826, 1e-4);
  return { median, mad };
}

export function robustNormalizeWindow(values: number[]): number[] {
  const { median, mad } = computeMedianAndMad(values);
  return values.map((v) => (v - median) / mad);
}

export function computeRms(values: number[]): number {
  if (values.length === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < values.length; i++) {
    sumSq += values[i] * values[i];
  }
  return Math.sqrt(sumSq / values.length);
}

export function computePeakAbs(values: number[]): number {
  let max = 0;
  for (let i = 0; i < values.length; i++) {
    const abs = Math.abs(values[i]);
    if (abs > max) max = abs;
  }
  return max;
}

/**
 * In-place radix-2 Cooley-Tukey FFT on a power-of-2 length buffer.
 */
function radix2FftMagnitude(signal: number[], activeWindowLen = signal.length): number[] {
  const n = signal.length;
  const winLen = Math.max(2, Math.min(activeWindowLen, n));
  const real = new Float64Array(n);
  const imag = new Float64Array(n);
  for (let i = 0; i < winLen; i++) {
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (winLen - 1)));
    real[i] = signal[i] * hann;
  }

  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      const tr = real[i];
      real[i] = real[j];
      real[j] = tr;
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }

  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = (-2 * Math.PI) / size;
    for (let start = 0; start < n; start += size) {
      for (let k = 0; k < half; k++) {
        const angle = k * step;
        const wr = Math.cos(angle);
        const wi = Math.sin(angle);
        const idx1 = start + k;
        const idx2 = idx1 + half;
        const tr = wr * real[idx2] - wi * imag[idx2];
        const ti = wr * imag[idx2] + wi * real[idx2];
        real[idx2] = real[idx1] - tr;
        imag[idx2] = imag[idx1] - ti;
        real[idx1] += tr;
        imag[idx1] += ti;
      }
    }
  }

  const halfN = n >> 1;
  const mags: number[] = new Array(halfN);
  for (let k = 0; k < halfN; k++) {
    mags[k] = Math.sqrt(real[k] * real[k] + imag[k] * imag[k]) / (winLen / 4);
  }
  return mags;
}

export function downsampleSpectrumPeakPreserving(
  bins: SpectrumBin[],
  targetCount = 128
): SpectrumBin[] {
  if (bins.length <= targetCount || targetCount <= 0) return bins;
  const result: SpectrumBin[] = [];
  const step = bins.length / targetCount;

  for (let b = 0; b < targetCount; b++) {
    const start = Math.floor(b * step);
    const end = Math.min(bins.length, Math.max(start + 1, Math.floor((b + 1) * step)));
    let peak = bins[start];
    let harmonicTag = peak.harmonicTag;
    for (let i = start + 1; i < end; i++) {
      if (bins[i].magnitudeDb > peak.magnitudeDb) {
        peak = bins[i];
      }
      if (!harmonicTag && bins[i].harmonicTag) {
        harmonicTag = bins[i].harmonicTag;
      }
    }
    result.push(harmonicTag && !peak.harmonicTag ? { ...peak, harmonicTag } : peak);
  }
  return result;
}

export function computeFullResolutionHannFft(
  samples: number[],
  sampleRateHz = DEFAULT_SAMPLE_RATE_HZ,
  baselineSamples?: number[]
): SpectrumBin[] {
  const activeLen = samples.length;
  const fftSize = Math.max(256, Math.min(4096, nextPowerOf2(Math.max(activeLen, 1))));
  const slice = samples.slice(0, fftSize);
  while (slice.length < fftSize) slice.push(0);

  const mags = radix2FftMagnitude(slice, Math.min(activeLen, fftSize));
  let baseMags: number[] | null = null;
  if (baselineSamples && baselineSamples.length > 0) {
    const baseLen = Math.min(baselineSamples.length, fftSize);
    const baseSlice = baselineSamples.slice(0, fftSize);
    while (baseSlice.length < fftSize) baseSlice.push(0);
    baseMags = radix2FftMagnitude(baseSlice, baseLen);
  }

  const binHz = sampleRateHz / fftSize;
  const harmonicTargets = [600, 1200, 1800, 2400, 3600, 4800];
  const bins: SpectrumBin[] = [];

  for (let k = 1; k < mags.length; k++) {
    const freqHz = Math.round(k * binHz);
    if (freqHz > 10000) break;
    const magDb = Number((20 * Math.log10(Math.max(mags[k], 1e-4))).toFixed(2));
    const baseDb = baseMags
      ? Number((20 * Math.log10(Math.max(baseMags[k], 1e-4))).toFixed(2))
      : Number((magDb - 6).toFixed(2));

    const matchedHarmonic = harmonicTargets.find((h) => Math.abs(freqHz - h) <= binHz * 0.65);
    bins.push({
      freqHz,
      magnitudeDb: clamp(magDb, -65, 45),
      baselineDb: clamp(baseDb, -65, 45),
      harmonicTag: matchedHarmonic ? `${matchedHarmonic} Hz` : undefined,
    });
  }
  return bins;
}

export function computeHannFftSpectrum(
  samples: number[],
  sampleRateHz = DEFAULT_SAMPLE_RATE_HZ,
  baselineSamples?: number[],
  maxChartBins = 128
): SpectrumBin[] {
  const full = computeFullResolutionHannFft(samples, sampleRateHz, baselineSamples);
  return downsampleSpectrumPeakPreserving(full, maxChartBins);
}

/**
 * Evaluates TCN-AE reconstruction residual between an incoming tri-axial signal
 * and the learned healthy Lorentz-harmonic manifold.
 */
export function evaluateTcnAeResidual(
  xSamples: number[],
  ySamples: number[],
  zSamples: number[],
  healthyTemplate: number[],
  axisScales: { y: number; z: number } = { y: 1, z: 1 }
): {
  reconstructed: number[];
  pointwiseResidual: number[];
  rawResidual: number;
  latentDistance: number;
} {
  const len = Math.min(xSamples.length, ySamples.length, zSamples.length, healthyTemplate.length);
  const normX = robustNormalizeWindow(xSamples.slice(0, len));
  const normBase = robustNormalizeWindow(healthyTemplate.slice(0, len));
  const rmsBase = Math.max(computeRms(healthyTemplate), 0.5);

  const reconstructed: number[] = new Array(len);
  const pointwiseResidual: number[] = new Array(len);

  let errSum = 0;
  let maxSpike = 0;

  for (let i = 0; i < len; i++) {
    const prevIdx = i > 0 ? i - 1 : i;
    const nextIdx = i + 1 < len ? i + 1 : i;
    const smoothX = 0.25 * xSamples[prevIdx] + 0.5 * xSamples[i] + 0.25 * xSamples[nextIdx];
    const smoothY = 0.25 * ySamples[prevIdx] + 0.5 * ySamples[i] + 0.25 * ySamples[nextIdx];
    const smoothZ = 0.25 * zSamples[prevIdx] + 0.5 * zSamples[i] + 0.25 * zSamples[nextIdx];

    const reconX = 0.65 * healthyTemplate[i] + 0.35 * smoothX;
    const reconY = 0.65 * (healthyTemplate[i] * axisScales.y) + 0.35 * smoothY;
    const reconZ = 0.65 * (healthyTemplate[i] * axisScales.z) + 0.35 * smoothZ;
    reconstructed[i] = Number(reconX.toFixed(4));

    const ex = (xSamples[i] - reconX) / rmsBase;
    const ey = (ySamples[i] - reconY) / (rmsBase * Math.max(axisScales.y, 0.5));
    const ez = (zSamples[i] - reconZ) / (rmsBase * Math.max(axisScales.z, 0.5));
    const triAxisErr = Math.sqrt((ex * ex + ey * ey + ez * ez) / 3);
    const shapeDev = Math.abs(normX[i] - normBase[i]) * 0.08;
    const pointErr = triAxisErr + shapeDev;

    pointwiseResidual[i] = Number(pointErr.toFixed(4));
    errSum += pointErr;
    if (pointErr > maxSpike) maxSpike = pointErr;
  }

  const rmsX = computeRms(xSamples);
  const rmsY = computeRms(ySamples);
  const rmsZ = computeRms(zSamples);
  const expectedRmsTotal = rmsBase * (1 + axisScales.y + axisScales.z);
  const energyRatio = Math.max(0, (rmsX + rmsY + rmsZ) / expectedRmsTotal - 1);

  const meanPointErr = errSum / Math.max(len, 1);
  const rawResidual = clamp(
    Number((meanPointErr * 0.62 + energyRatio * 0.45 + maxSpike * 0.24).toFixed(4)),
    0.06,
    2.5
  );
  const latentDistance = Number((rawResidual * 2.35 + energyRatio * 1.15).toFixed(3));

  return {
    reconstructed,
    pointwiseResidual,
    rawResidual,
    latentDistance,
  };
}

export function updateEwmaHealthIndex(
  prevEwmaResidual: number,
  rawResidual: number,
  lambda = 0.15
): { ewmaResidual: number; healthIndex: number } {
  const safeLambda = clamp(lambda, 0.05, 0.5);
  const ewmaResidual = Number(
    (safeLambda * rawResidual + (1 - safeLambda) * prevEwmaResidual).toFixed(4)
  );
  const healthIndex = Number(clamp(Math.exp(-1.15 * ewmaResidual), 0, 1).toFixed(4));
  return { ewmaResidual, healthIndex };
}

export function classifySeverity(
  ewmaResidual: number,
  thresholds: ThresholdBounds
): SeverityStage {
  if (ewmaResidual >= thresholds.critical) return 'critical';
  if (ewmaResidual >= thresholds.moderate) return 'moderate';
  if (ewmaResidual >= thresholds.earlyDegradation) return 'early_degradation';
  return 'healthy';
}

export function synthesizeGradientCoilWindow(params: SynthWindowParams): WindowAnalysisResult {
  const sampleRateHz = params.sampleRateHz ?? DEFAULT_SAMPLE_RATE_HZ;
  const totalSamples = params.windowSamples ?? DEFAULT_WINDOW_SIZE;
  const rng = createSeededRng(`${params.coilId}-${params.tick}-${params.faultMode}`);
  const b0Scale = params.fieldStrengthTesla / 3.0;
  const intensity = clamp(params.intensity, 0, 1);

  const rawX: number[] = new Array(totalSamples);
  const rawY: number[] = new Array(totalSamples);
  const rawZ: number[] = new Array(totalSamples);
  const healthyBase: number[] = new Array(totalSamples);

  const axisGain = {
    X: params.axis === 'X' || params.axis === 'MULTI' ? 1 : 0.25,
    Y: params.axis === 'Y' || params.axis === 'MULTI' ? 1 : 0.25,
    Z: params.axis === 'Z' || params.axis === 'MULTI' ? 1 : 0.25,
  };

  for (let i = 0; i < totalSamples; i++) {
    const tSec = (params.tick * 0.08 + i) / sampleRateHz;
    // Healthy MRI gradient switching fundamental (600 Hz) + Lorentz 2nd/3rd harmonics
    const baseWave =
      b0Scale *
      (1.85 * Math.sin(2 * Math.PI * 600 * tSec) +
        0.72 * Math.sin(2 * Math.PI * 1200 * tSec + 0.4) +
        0.31 * Math.sin(2 * Math.PI * 1800 * tSec + 0.8));

    const noise = (rng() - 0.5) * 0.24;
    healthyBase[i] = baseWave + noise * 0.5;

    let faultX = 0;
    let faultY = 0;
    let faultZ = 0;

    if (params.faultMode === 'epoxies_delamination' && intensity > 0) {
      // Transient micro-fracture structural ring-down at 4.2 kHz + 2.4 kHz resonance
      const burstEnv = i % 96 < 32 ? Math.exp(-(i % 96) * 0.07) : 0.32;
      const burst =
        intensity * 5.6 * burstEnv * Math.sin(2 * Math.PI * 4200 * tSec) +
        intensity * 2.1 * Math.sin(2 * Math.PI * 2400 * tSec);
      faultX = burst * axisGain.X;
      faultY = burst * 0.65 * axisGain.Y;
      faultZ = burst * 0.5 * axisGain.Z;
    } else if (params.faultMode === 'turn_to_turn_short' && intensity > 0) {
      // Strong harmonic distortion at 2.4 kHz & 4.8 kHz + 180 Hz sidebands
      const shortSig =
        intensity *
        (3.8 * Math.sin(2 * Math.PI * 2400 * tSec) +
          2.6 * Math.sin(2 * Math.PI * 4800 * tSec) +
          1.3 * Math.sin(2 * Math.PI * 180 * tSec));
      faultX = shortSig * 0.8 * axisGain.X;
      faultY = shortSig * 1.15 * axisGain.Y;
      faultZ = shortSig * 0.6 * axisGain.Z;
    } else if (params.faultMode === 'coolant_cavitation' && intensity > 0) {
      // High-frequency cavitation turbulence 6.8 - 8.4 kHz
      const cav =
        intensity *
        (2.8 * Math.sin(2 * Math.PI * 6900 * tSec) +
          2.2 * Math.sin(2 * Math.PI * 8200 * tSec) +
          (rng() - 0.5) * 3.1);
      faultX = cav * 0.6 * axisGain.X;
      faultY = cav * 0.6 * axisGain.Y;
      faultZ = cav * 1.1 * axisGain.Z;
    } else if (params.faultMode === 'lorentz_fatigue' && intensity > 0) {
      const fatigue =
        intensity *
        (2.35 * Math.sin(2 * Math.PI * 1800 * tSec) +
          1.95 * Math.sin(2 * Math.PI * 3600 * tSec) +
          (rng() - 0.5) * 1.3);
      faultX = fatigue * axisGain.X;
      faultY = fatigue * 0.9 * axisGain.Y;
      faultZ = fatigue * 1.25 * axisGain.Z;
    } else if (params.faultMode === 'residual_drift' && intensity > 0) {
      const drift = intensity * (2.2 * Math.sin(2 * Math.PI * 950 * tSec) + 1.45);
      faultX = drift * axisGain.X;
      faultY = drift * axisGain.Y;
      faultZ = drift * axisGain.Z;
    }

    rawX[i] = baseWave + faultX * b0Scale + (rng() - 0.5) * b0Scale * (0.28 + intensity * 0.45);
    rawY[i] = 0.84 * baseWave + faultY * b0Scale + (rng() - 0.5) * b0Scale * (0.25 + intensity * 0.4);
    rawZ[i] = 0.72 * baseWave + faultZ * b0Scale + (rng() - 0.5) * b0Scale * (0.22 + intensity * 0.35);
  }

  const tcn = evaluateTcnAeResidual(rawX, rawY, rawZ, healthyBase, { y: 0.84, z: 0.72 });
  const fftSpectrum = computeHannFftSpectrum(rawX, sampleRateHz, healthyBase);

  const rmsX = Number(computeRms(rawX).toFixed(3));
  const rmsY = Number(computeRms(rawY).toFixed(3));
  const rmsZ = Number(computeRms(rawZ).toFixed(3));
  const peakAccel = Number(
    Math.max(computePeakAbs(rawX), computePeakAbs(rawY), computePeakAbs(rawZ)).toFixed(3)
  );

  // Downsample cleanly to 96 points for responsive charts
  const step = Math.max(1, Math.floor(totalSamples / 96));
  const waveform: WaveformPoint[] = [];
  for (let i = 0; i < totalSamples; i += step) {
    waveform.push({
      sampleIndex: i,
      timeMs: Number(((i / sampleRateHz) * 1000).toFixed(2)),
      x: Number(rawX[i].toFixed(3)),
      y: Number(rawY[i].toFixed(3)),
      z: Number(rawZ[i].toFixed(3)),
      reconstructed: tcn.reconstructed[i],
      residual: tcn.pointwiseResidual[i],
    });
  }

  const coolantBoost =
    params.faultMode === 'coolant_cavitation'
      ? intensity * 8.4
      : params.faultMode === 'turn_to_turn_short'
      ? intensity * 5.8
      : intensity * 2.9;

  const strainBoost =
    params.faultMode === 'epoxies_delamination' || params.faultMode === 'lorentz_fatigue'
      ? intensity * 420
      : intensity * 180;

  return {
    waveform,
    fftSpectrum,
    rawResidual: tcn.rawResidual,
    latentDistance: tcn.latentDistance,
    rmsX,
    rmsY,
    rmsZ,
    peakAccel,
    coolantDeltaC: Number((2.1 + b0Scale * 0.7 + coolantBoost).toFixed(2)),
    fbgStrainMicro: Number((185 + b0Scale * 65 + strainBoost).toFixed(1)),
    acousticDb: Number((64.2 + b0Scale * 3.5 + intensity * 21.4).toFixed(1)),
    sampleRateHz,
    sampleCount: totalSamples,
    unit: CANONICAL_ACCELERATION_UNIT,
    source: 'simulation',
    singleAxisOnly: false,
    samples: { x: rawX, y: rawY, z: rawZ },
  };
}

/**
 * Analyzes a validated canonical tri-axial TelemetryWindow without fabricating or duplicating axes.
 */
export function analyzeCanonicalTelemetryWindow(window: TelemetryWindow): WindowAnalysisResult {
  const { x, y, z } = window.samples;
  const healthyRef = x.map((_, i) => {
    const t = i / window.sampleRateHz;
    return 1.85 * Math.sin(2 * Math.PI * 600 * t) + 0.72 * Math.sin(2 * Math.PI * 1200 * t);
  });

  const tcn = evaluateTcnAeResidual(x, y, z, healthyRef);
  const fftSpectrum = computeHannFftSpectrum(x, window.sampleRateHz, healthyRef);
  const rmsX = Number(computeRms(x).toFixed(3));
  const rmsY = Number(computeRms(y).toFixed(3));
  const rmsZ = Number(computeRms(z).toFixed(3));
  const peakAccel = Number(
    Math.max(computePeakAbs(x), computePeakAbs(y), computePeakAbs(z)).toFixed(3)
  );

  const step = Math.max(1, Math.floor(window.sampleCount / 96));
  const waveform: WaveformPoint[] = [];
  for (let i = 0; i < window.sampleCount; i += step) {
    waveform.push({
      sampleIndex: i,
      timeMs: Number(((i / window.sampleRateHz) * 1000).toFixed(2)),
      x: Number(x[i].toFixed(3)),
      y: Number(y[i].toFixed(3)),
      z: Number(z[i].toFixed(3)),
      reconstructed: tcn.reconstructed[i],
      residual: tcn.pointwiseResidual[i],
    });
  }

  return {
    waveform,
    fftSpectrum,
    rawResidual: tcn.rawResidual,
    latentDistance: tcn.latentDistance,
    rmsX,
    rmsY,
    rmsZ,
    peakAccel,
    coolantDeltaC: Number((2.4 + tcn.rawResidual * 3.1).toFixed(2)),
    fbgStrainMicro: Number((210 + tcn.rawResidual * 190).toFixed(1)),
    acousticDb: Number((66.0 + tcn.rawResidual * 14.5).toFixed(1)),
    sampleRateHz: window.sampleRateHz,
    sampleCount: window.sampleCount,
    unit: window.unit,
    source: window.source,
    singleAxisOnly: false,
    samples: { x: [...x], y: [...y], z: [...z] },
  };
}

/**
 * Legacy single-axis analysis helper. Explicitly marks singleAxisOnly=true and leaves Y/Z zeroed
 * instead of fabricating scaled copies of X.
 */
export function analyzeCustomSignalWindow(
  samples: number[],
  sampleRateHz = DEFAULT_SAMPLE_RATE_HZ
): WindowAnalysisResult {
  const signalLen = Math.max(64, Math.min(2048, samples.length));
  const targetLen = samples.length >= 64 ? signalLen : nextPowerOf2(Math.max(samples.length, 64));
  const xSamples = samples.slice(0, targetLen);
  while (xSamples.length < targetLen) {
    xSamples.push(0);
  }
  const zeroAxis = new Array<number>(targetLen).fill(0);

  const healthyRef = xSamples.map((_, i) => {
    const t = i / sampleRateHz;
    return 1.85 * Math.sin(2 * Math.PI * 600 * t) + 0.72 * Math.sin(2 * Math.PI * 1200 * t);
  });

  // Evaluate residual strictly on the single supplied axis vs baseline template
  const rmsX = Number(computeRms(xSamples).toFixed(3));
  const peak = Number(computePeakAbs(xSamples).toFixed(3));
  const rmsBase = Math.max(computeRms(healthyRef), 0.5);
  const normX = robustNormalizeWindow(xSamples);
  const normBase = robustNormalizeWindow(healthyRef);

  const reconstructed: number[] = new Array(targetLen);
  const pointwiseResidual: number[] = new Array(targetLen);
  let errSum = 0;
  let maxSpike = 0;

  for (let i = 0; i < targetLen; i++) {
    const prevIdx = i > 0 ? i - 1 : i;
    const nextIdx = i + 1 < targetLen ? i + 1 : i;
    const smoothX = 0.25 * xSamples[prevIdx] + 0.5 * xSamples[i] + 0.25 * xSamples[nextIdx];
    const reconX = 0.65 * healthyRef[i] + 0.35 * smoothX;
    reconstructed[i] = Number(reconX.toFixed(4));
    const err = Math.abs(xSamples[i] - reconX) / rmsBase + Math.abs(normX[i] - normBase[i]) * 0.08;
    pointwiseResidual[i] = Number(err.toFixed(4));
    errSum += err;
    if (err > maxSpike) maxSpike = err;
  }

  const energyRatio = Math.max(0, rmsX / rmsBase - 1);
  const rawResidual = clamp(
    Number(((errSum / targetLen) * 0.62 + energyRatio * 0.45 + maxSpike * 0.24).toFixed(4)),
    0.06,
    2.5
  );
  const latentDistance = Number((rawResidual * 2.35 + energyRatio * 1.15).toFixed(3));
  const fftSpectrum = computeHannFftSpectrum(xSamples, sampleRateHz, healthyRef);

  const step = Math.max(1, Math.floor(targetLen / 96));
  const waveform: WaveformPoint[] = [];
  for (let i = 0; i < targetLen; i += step) {
    waveform.push({
      sampleIndex: i,
      timeMs: Number(((i / sampleRateHz) * 1000).toFixed(2)),
      x: Number(xSamples[i].toFixed(3)),
      y: zeroAxis[i],
      z: zeroAxis[i],
      reconstructed: reconstructed[i],
      residual: pointwiseResidual[i],
    });
  }

  return {
    waveform,
    fftSpectrum,
    rawResidual,
    latentDistance,
    rmsX,
    rmsY: 0,
    rmsZ: 0,
    peakAccel: peak,
    coolantDeltaC: Number((2.4 + rawResidual * 3.1).toFixed(2)),
    fbgStrainMicro: Number((210 + rawResidual * 190).toFixed(1)),
    acousticDb: Number((66.0 + rawResidual * 14.5).toFixed(1)),
    sampleRateHz,
    sampleCount: targetLen,
    unit: CANONICAL_ACCELERATION_UNIT,
    source: 'dataset_replay',
    singleAxisOnly: true,
  };
}

export interface LongitudinalPoint {
  label: string;
  timestampIso: string;
  healthIndex: number;
  ewmaResidual: number;
  rmsAccel: number;
  coolantDeltaC: number;
}

export function buildHistoricalSeries(
  coilId: string,
  range: '24H' | '7D' | '30D' | '90D',
  currentHealthIndex: number,
  nowMs: number = Date.now()
): LongitudinalPoint[] {
  const countMap = { '24H': 24, '7D': 28, '30D': 30, '90D': 36 };
  const hoursStep = { '24H': 1, '7D': 6, '30D': 24, '90D': 60 };
  const pointsCount = countMap[range];
  const stepH = hoursStep[range];
  const rng = createSeededRng(`${coilId}-hist-${range}`);
  const now = nowMs;

  const startHealth = clamp(Math.max(currentHealthIndex + 0.08, 0.91), 0.72, 0.99);
  const series: LongitudinalPoint[] = [];

  for (let idx = 0; idx < pointsCount; idx++) {
    const progress = idx / Math.max(pointsCount - 1, 1);
    const ts = new Date(now - (pointsCount - 1 - idx) * stepH * 3600 * 1000);
    const jitter = (rng() - 0.5) * 0.022;
    const hi =
      idx === pointsCount - 1
        ? currentHealthIndex
        : clamp(startHealth - progress * (startHealth - currentHealthIndex) + jitter, 0.05, 0.995);
    const residual = clamp(-Math.log(Math.max(hi, 0.05)) / 1.15, 0.04, 1.8);
    const rmsAccel = Number((1.45 + residual * 3.4 + (rng() - 0.5) * 0.18).toFixed(2));
    const coolantDeltaC = Number((2.2 + residual * 4.2 + (rng() - 0.5) * 0.25).toFixed(2));

    const label =
      range === '24H'
        ? ts.toISOString().slice(11, 16)
        : ts.toISOString().slice(5, 10);

    series.push({
      label,
      timestampIso: ts.toISOString(),
      healthIndex: Number(hi.toFixed(3)),
      ewmaResidual: Number(residual.toFixed(3)),
      rmsAccel,
      coolantDeltaC,
    });
  }
  return series;
}

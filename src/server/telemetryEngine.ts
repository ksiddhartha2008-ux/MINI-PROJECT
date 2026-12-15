import { SEED_ALERTS, SEED_COILS, SEED_THRESHOLDS } from '../data/seedFleet';
import {
  buildCoilChannels,
  buildVibrationReadingsFromFrame,
  toAnomalyAlert,
  toAnomalyScorePoint,
  toCoilAsset,
  toFaultSeverityState,
  type SeverityMetaInput,
} from '../shared/contracts';
import {
  analyzeCustomSignalWindow,
  classifySeverity,
  computeHannFftSpectrum,
  computePeakAbs,
  computeRms,
  synthesizeGradientCoilWindow,
  updateEwmaHealthIndex,
} from '../shared/dsp';
import type {
  AlertFaultMode,
  AnomalyAlert,
  AnomalyScorePoint,
  CoilAsset,
  CoilAssetRecord,
  CoilAxis,
  FaultAlertRecord,
  FaultInjectionInput,
  FaultMode,
  FaultSeverityState,
  SensorChannel,
  SeverityStage,
  SeverityTrend,
  TelemetryFrame,
  ThresholdConfigRecord,
  ThresholdInput,
  VibrationReading,
} from '../shared/schemas';
import { serverTcnAeAdapter } from './onnxAdapter';

export const ALERT_HYSTERESIS_FRAMES = 3;
export const ALERT_COOLDOWN_MS = 15 * 60 * 1000;
const MAX_RING_HISTORY = 120;

export interface TriggeredFaultAlert {
  coilId: string;
  axis: CoilAxis;
  severity: Exclude<SeverityStage, 'healthy'>;
  faultMode: AlertFaultMode;
  residualScore: number;
  healthIndex: number;
  message: string;
}

interface InternalCoilState {
  asset: CoilAssetRecord;
  faultMode: FaultMode;
  activeAxis: CoilAxis;
  faultIntensity: number;
  ewmaResidual: number;
  tick: number;
  consecutiveAlertFrames: number;
  lastAlertAtMs: Map<Exclude<SeverityStage, 'healthy'>, number>;
  thresholds: {
    earlyDegradation: number;
    moderate: number;
    critical: number;
    ewmaLambda: number;
    windowSamples: 512 | 1024 | 2048;
  };
  latestFrame: TelemetryFrame | null;
  severitySinceIso: string;
  lastSeverity: SeverityStage;
  trend: SeverityTrend;
  lastInspectedIso: string | null;
  scoreHistory: AnomalyScorePoint[];
  vibrationHistory: VibrationReading[];
}

export class CoilTelemetryEngine {
  private coils = new Map<string, InternalCoilState>();
  private alerts: FaultAlertRecord[] = SEED_ALERTS.map((a) => ({ ...a }));
  private alertListener: ((alert: TriggeredFaultAlert) => void) | null = null;

  constructor(emitInitialAlerts = false) {
    const nowMs = Date.now();
    for (const seed of SEED_COILS) {
      const thresh = SEED_THRESHOLDS[seed.coilId] ?? SEED_THRESHOLDS['bay-01-3t-neuro'];
      const initialFault: FaultMode =
        seed.coilId === 'bay-03-7t-research'
          ? 'epoxies_delamination'
          : seed.coilId === 'bay-01-3t-neuro'
          ? 'lorentz_fatigue'
          : 'healthy';
      const initialIntensity =
        seed.coilId === 'bay-03-7t-research'
          ? 0.62
          : seed.coilId === 'bay-01-3t-neuro'
          ? 0.42
          : 0;
      const initialAxis: CoilAxis =
        seed.coilId === 'bay-03-7t-research'
          ? 'X'
          : seed.coilId === 'bay-01-3t-neuro'
          ? 'Z'
          : 'MULTI';

      const state: InternalCoilState = {
        asset: { ...seed },
        faultMode: initialFault,
        activeAxis: initialAxis,
        faultIntensity: initialIntensity,
        ewmaResidual: seed.latestResidual,
        tick: 1,
        consecutiveAlertFrames: 0,
        lastAlertAtMs: new Map(),
        thresholds: {
          earlyDegradation: thresh.earlyDegradation,
          moderate: thresh.moderate,
          critical: thresh.critical,
          ewmaLambda: thresh.ewmaLambda,
          windowSamples: thresh.windowSamples,
        },
        latestFrame: null,
        severitySinceIso: new Date(nowMs).toISOString(),
        lastSeverity: seed.status,
        trend: 'stable',
        lastInspectedIso: null,
        scoreHistory: [],
        vibrationHistory: [],
      };
      this.coils.set(seed.coilId, state);
      this.computeNextFrame(seed.coilId, nowMs, emitInitialAlerts);
    }
  }

  public setAlertListener(listener: ((alert: TriggeredFaultAlert) => void) | null) {
    this.alertListener = listener;
  }

  public hydrateFromRecords(
    coils: CoilAssetRecord[],
    thresholds: Record<string, ThresholdConfigRecord>
  ) {
    for (const coil of coils) {
      const existing = this.coils.get(coil.coilId);
      const t = thresholds[coil.coilId];
      if (existing) {
        existing.asset = { ...coil };
        if (t) {
          existing.thresholds = {
            earlyDegradation: t.earlyDegradation,
            moderate: t.moderate,
            critical: t.critical,
            ewmaLambda: t.ewmaLambda,
            windowSamples: t.windowSamples,
          };
        }
      } else {
        const fallbackThresh = t ?? SEED_THRESHOLDS['bay-01-3t-neuro'];
        this.coils.set(coil.coilId, {
          asset: { ...coil },
          faultMode: 'healthy',
          activeAxis: 'MULTI',
          faultIntensity: 0,
          ewmaResidual: coil.latestResidual,
          tick: 1,
          consecutiveAlertFrames: 0,
          lastAlertAtMs: new Map(),
          thresholds: {
            earlyDegradation: fallbackThresh.earlyDegradation,
            moderate: fallbackThresh.moderate,
            critical: fallbackThresh.critical,
            ewmaLambda: fallbackThresh.ewmaLambda,
            windowSamples: fallbackThresh.windowSamples,
          },
          latestFrame: null,
          severitySinceIso: new Date().toISOString(),
          lastSeverity: coil.status,
          trend: 'stable',
          lastInspectedIso: null,
          scoreHistory: [],
          vibrationHistory: [],
        });
        this.computeNextFrame(coil.coilId, Date.now(), false);
      }
    }

    for (const [coilId, t] of Object.entries(thresholds)) {
      const existing = this.coils.get(coilId);
      if (existing) {
        existing.thresholds = {
          earlyDegradation: t.earlyDegradation,
          moderate: t.moderate,
          critical: t.critical,
          ewmaLambda: t.ewmaLambda,
          windowSamples: t.windowSamples,
        };
      }
    }
  }

  public listCoils(): CoilAssetRecord[] {
    return Array.from(this.coils.values()).map((c) => ({
      ...c.asset,
      status: c.latestFrame?.metrics.severity ?? c.asset.status,
      latestHealthIndex: c.latestFrame?.metrics.healthIndex ?? c.asset.latestHealthIndex,
      latestResidual: c.latestFrame?.metrics.ewmaResidual ?? c.asset.latestResidual,
    }));
  }

  public listNormalizedCoils(): CoilAsset[] {
    return Array.from(this.coils.values()).map((c) =>
      toCoilAsset(
        c.asset,
        c.latestFrame,
        {
          earlyDegradation: c.thresholds.earlyDegradation,
          moderate: c.thresholds.moderate,
          critical: c.thresholds.critical,
        },
        {
          sinceIso: c.severitySinceIso,
          trend: c.trend,
          lastInspectedIso: c.lastInspectedIso,
        }
      )
    );
  }

  public getChannels(coilId: string): SensorChannel[] | null {
    if (!this.coils.has(coilId)) return null;
    return buildCoilChannels(coilId);
  }

  public getSeverityMeta(coilId: string): SeverityMetaInput | undefined {
    const state = this.coils.get(coilId);
    if (!state) return undefined;
    return {
      sinceIso: state.severitySinceIso,
      trend: state.trend,
      lastInspectedIso: state.lastInspectedIso,
    };
  }

  public getSeverityState(coilId: string): FaultSeverityState | null {
    const state = this.coils.get(coilId);
    if (!state) return null;
    return toFaultSeverityState(
      state.asset,
      state.latestFrame,
      {
        earlyDegradation: state.thresholds.earlyDegradation,
        moderate: state.thresholds.moderate,
        critical: state.thresholds.critical,
      },
      {
        sinceIso: state.severitySinceIso,
        trend: state.trend,
        lastInspectedIso: state.lastInspectedIso,
      }
    );
  }

  public getRecentAnomalyScores(coilId: string): AnomalyScorePoint[] {
    return this.coils.get(coilId)?.scoreHistory ?? [];
  }

  public getRecentVibrationReadings(coilId: string): VibrationReading[] {
    return this.coils.get(coilId)?.vibrationHistory ?? [];
  }

  public listAlerts(coilId?: string): AnomalyAlert[] {
    const filtered = coilId ? this.alerts.filter((a) => a.coilId === coilId) : this.alerts;
    return filtered.map(toAnomalyAlert);
  }

  public listAlertRecords(coilId?: string): FaultAlertRecord[] {
    return coilId ? this.alerts.filter((a) => a.coilId === coilId) : [...this.alerts];
  }

  public markInspected(coilId: string, nowIso = new Date().toISOString()) {
    const state = this.coils.get(coilId);
    if (state) {
      state.lastInspectedIso = nowIso;
    }
  }

  public acknowledgeAlertInMemory(alertId: string, note: string, actorUid: string): boolean {
    const target = this.alerts.find((a) => a.alertId === alertId);
    if (!target) return false;
    target.acknowledged = true;
    target.acknowledgedNote = note;
    target.acknowledgedByUid = actorUid;
    this.markInspected(target.coilId);
    return true;
  }

  public getScorerMetadata(): { engine: string; isTrainedModel: boolean } {
    return {
      engine: serverTcnAeAdapter.isTrainedModel ? 'onnxruntime-tcn-ae' : 'analytical-tcn-proxy',
      isTrainedModel: serverTcnAeAdapter.isTrainedModel,
    };
  }

  public hasCoil(coilId: string): boolean {
    return this.coils.has(coilId);
  }

  public getSnapshot(coilId: string): TelemetryFrame | null {
    const state = this.coils.get(coilId);
    if (!state) return null;
    if (!state.latestFrame) return this.computeNextFrame(coilId);
    return state.latestFrame;
  }

  private evaluateAlertHysteresis(
    state: InternalCoilState,
    frame: TelemetryFrame,
    nowMs: number
  ): TriggeredFaultAlert | null {
    const sev = frame.metrics.severity;
    if (sev === 'healthy') {
      state.consecutiveAlertFrames = 0;
      return null;
    }

    state.consecutiveAlertFrames += 1;
    if (state.consecutiveAlertFrames < ALERT_HYSTERESIS_FRAMES) {
      return null;
    }

    const lastEmitted = state.lastAlertAtMs.get(sev);
    if (lastEmitted !== undefined && nowMs - lastEmitted < ALERT_COOLDOWN_MS) {
      return null;
    }

    state.lastAlertAtMs.set(sev, nowMs);
    const faultMode: AlertFaultMode =
      state.faultMode === 'healthy' ? 'residual_drift' : state.faultMode;

    return {
      coilId: state.asset.coilId,
      axis: state.activeAxis,
      severity: sev,
      faultMode,
      residualScore: frame.metrics.ewmaResidual,
      healthIndex: frame.metrics.healthIndex,
      message: `Sustained ${sev.replace('_', ' ')} residual (${frame.metrics.ewmaResidual.toFixed(3)}) across ${ALERT_HYSTERESIS_FRAMES} consecutive frames on ${state.activeAxis}-axis.`,
    };
  }

  public computeNextFrame(
    coilId: string,
    nowMs = Date.now(),
    emitAlerts = true
  ): TelemetryFrame | null {
    const state = this.coils.get(coilId);
    if (!state) return null;

    state.tick += 1;
    const analysis = synthesizeGradientCoilWindow({
      coilId,
      fieldStrengthTesla: state.asset.fieldStrengthTesla,
      faultMode: state.faultMode,
      axis: state.activeAxis,
      intensity: state.faultIntensity,
      tick: state.tick,
      sampleRateHz: 20000,
      windowSamples: Math.min(state.thresholds.windowSamples, 1024),
    });

    const prevEwma = state.ewmaResidual;
    const { ewmaResidual, healthIndex } = updateEwmaHealthIndex(
      prevEwma,
      analysis.rawResidual,
      state.thresholds.ewmaLambda
    );
    state.ewmaResidual = ewmaResidual;

    const delta = ewmaResidual - prevEwma;
    state.trend = delta > 0.015 ? 'worsening' : delta < -0.015 ? 'improving' : 'stable';

    const severity = classifySeverity(ewmaResidual, state.thresholds);
    const frameIso = new Date(nowMs).toISOString();
    if (severity !== state.lastSeverity) {
      state.lastSeverity = severity;
      state.severitySinceIso = frameIso;
    }

    const frame: TelemetryFrame = {
      coilId,
      timestampIso: new Date(nowMs).toISOString(),
      sampleRateHz: 20000,
      windowSamples: state.thresholds.windowSamples,
      activeFaultMode: state.faultMode,
      activeAxis: state.activeAxis,
      faultIntensity: state.faultIntensity,
      waveform: analysis.waveform,
      fftSpectrum: analysis.fftSpectrum,
      metrics: {
        healthIndex,
        ewmaResidual,
        rawResidual: analysis.rawResidual,
        rmsX: analysis.rmsX,
        rmsY: analysis.rmsY,
        rmsZ: analysis.rmsZ,
        peakAccel: analysis.peakAccel,
        coolantDeltaC: analysis.coolantDeltaC,
        fbgStrainMicro: analysis.fbgStrainMicro,
        acousticDb: analysis.acousticDb,
        severity,
        latentDistance: analysis.latentDistance,
      },
      thresholds: { ...state.thresholds },
    };

    state.latestFrame = frame;
    state.scoreHistory.push(toAnomalyScorePoint(frame));
    if (state.scoreHistory.length > MAX_RING_HISTORY) {
      state.scoreHistory.shift();
    }
    state.vibrationHistory.push(...buildVibrationReadingsFromFrame(frame));
    if (state.vibrationHistory.length > MAX_RING_HISTORY * 3) {
      state.vibrationHistory.splice(0, state.vibrationHistory.length - MAX_RING_HISTORY * 3);
    }

    if (emitAlerts) {
      const triggered = this.evaluateAlertHysteresis(state, frame, nowMs);
      if (triggered) {
        const record: FaultAlertRecord = {
          alertId: `alt-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
          coilId: triggered.coilId,
          axis: triggered.axis,
          severity: triggered.severity,
          faultMode: triggered.faultMode,
          residualScore: triggered.residualScore,
          healthIndex: triggered.healthIndex,
          message: triggered.message,
          acknowledged: false,
          createdByUid: 'system_telemetry_engine',
          createdAtIso: new Date(nowMs).toISOString(),
        };
        this.alerts.unshift(record);
        if (this.alerts.length > 100) this.alerts.pop();
        if (this.alertListener) {
          this.alertListener(triggered);
        }
      }
    }

    return frame;
  }

  public tickAll(nowMs = Date.now()): TelemetryFrame[] {
    const frames: TelemetryFrame[] = [];
    for (const coilId of this.coils.keys()) {
      const f = this.computeNextFrame(coilId, nowMs, true);
      if (f) frames.push(f);
    }
    return frames;
  }

  public setFault(input: FaultInjectionInput, nowMs = Date.now()): TelemetryFrame | null {
    const state = this.coils.get(input.coilId);
    if (!state) return null;
    state.faultMode = input.faultMode;
    state.activeAxis = input.axis;
    state.faultIntensity = input.faultMode === 'healthy' ? 0 : input.intensity;
    state.consecutiveAlertFrames = 0;

    const preview = synthesizeGradientCoilWindow({
      coilId: input.coilId,
      fieldStrengthTesla: state.asset.fieldStrengthTesla,
      faultMode: state.faultMode,
      axis: state.activeAxis,
      intensity: state.faultIntensity,
      tick: state.tick + 1,
      windowSamples: 1024,
    });
    state.ewmaResidual = 0.65 * preview.rawResidual + 0.35 * state.ewmaResidual;
    return this.computeNextFrame(input.coilId, nowMs, false);
  }

  public updateThresholds(input: ThresholdInput, nowMs = Date.now()): TelemetryFrame | null {
    const state = this.coils.get(input.coilId);
    if (!state) return null;
    state.thresholds = {
      earlyDegradation: input.earlyDegradation,
      moderate: input.moderate,
      critical: input.critical,
      ewmaLambda: input.ewmaLambda,
      windowSamples: input.windowSamples,
    };
    return this.computeNextFrame(input.coilId, nowMs, false);
  }

  public async analyzeBenchmark(
    coilId: string,
    preset: 'nominal_epi' | 'nasa_ims_bearing' | 'unsw_rtf_stage2' | 'hust_delamination',
    customSamples?: number[]
  ) {
    const state = this.coils.get(coilId);
    const thresholds = state?.thresholds ?? {
      earlyDegradation: 0.35,
      moderate: 0.58,
      critical: 0.78,
    };

    let result;
    let modelEngine: 'analytical-tcn-proxy' | 'onnxruntime-tcn-ae' = 'analytical-tcn-proxy';

    if (customSamples && customSamples.length >= 64) {
      const padded = customSamples.slice(0, 1024);
      while (padded.length < 1024) {
        padded.push(padded[padded.length % Math.max(customSamples.length, 1)] ?? 0);
      }
      const healthyRef = padded.map((_, i) => {
        const t = i / 20000;
        return 1.85 * Math.sin(2 * Math.PI * 600 * t) + 0.72 * Math.sin(2 * Math.PI * 1200 * t);
      });
      const adapterOut = await serverTcnAeAdapter.scoreWindow({
        xSamples: padded,
        ySamples: padded,
        zSamples: padded,
        healthyTemplate: healthyRef,
      });
      modelEngine = adapterOut.engine;
      const baseAnalysis = analyzeCustomSignalWindow(customSamples, 20000);
      const fftSpectrum = computeHannFftSpectrum(padded, 20000, healthyRef);
      const rms = Number(computeRms(padded).toFixed(3));
      const peak = Number(computePeakAbs(padded).toFixed(3));
      result = {
        ...baseAnalysis,
        fftSpectrum,
        rawResidual: adapterOut.rawResidual,
        latentDistance: adapterOut.latentDistance,
        rmsX: rms,
        peakAccel: peak,
      };
    } else {
      const presetMap: Record<
        typeof preset,
        { mode: FaultMode; axis: CoilAxis; intensity: number }
      > = {
        nominal_epi: { mode: 'healthy', axis: 'MULTI', intensity: 0 },
        nasa_ims_bearing: { mode: 'lorentz_fatigue', axis: 'Z', intensity: 0.68 },
        unsw_rtf_stage2: { mode: 'turn_to_turn_short', axis: 'Y', intensity: 0.76 },
        hust_delamination: { mode: 'epoxies_delamination', axis: 'X', intensity: 0.92 },
      };
      const cfg = presetMap[preset];
      result = synthesizeGradientCoilWindow({
        coilId,
        fieldStrengthTesla: state?.asset.fieldStrengthTesla ?? 3.0,
        faultMode: cfg.mode,
        axis: cfg.axis,
        intensity: cfg.intensity,
        tick: 42,
        windowSamples: 1024,
      });
    }

    const ewmaEquivalentHi = Number(
      Math.max(0, Math.min(1, Math.exp(-1.15 * result.rawResidual))).toFixed(4)
    );
    const severity = classifySeverity(result.rawResidual, thresholds);

    return {
      ...result,
      ewmaEquivalentHi,
      severity,
      modelEngine,
    };
  }
}

export const telemetryEngine = new CoilTelemetryEngine();

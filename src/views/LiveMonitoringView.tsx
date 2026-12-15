import { useEffect, useState } from 'react';
import { FlaskConical, Pause, Play, Zap } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  CoilAssetRecord,
  CoilAxis,
  FaultMode,
  TelemetryFrame,
  UserRole,
} from '../shared/schemas';
import {
  analyzeBenchmarkWindow,
  fetchScorerHealth,
  injectFaultOnServer,
} from '../lib/api-client';
import {
  FftSpectrumChart,
  ResidualBurstChart,
  TriAxialWaveformChart,
} from '../components/TelemetryCharts';
import { SeverityIndicator, formatFaultModeLabel } from '../components/SeverityIndicator';

interface LiveMonitoringViewProps {
  coil: CoilAssetRecord;
  frame: TelemetryFrame | null;
  paused: boolean;
  onTogglePause: () => void;
  onFrameUpdated: (frame: TelemetryFrame) => void;
  isDark: boolean;
  userRole: UserRole | 'guest';
  userUid: string | null;
  userEmail: string | null;
}

type BenchmarkPreset =
  | 'nominal_epi'
  | 'nasa_ims_bearing'
  | 'unsw_rtf_stage2'
  | 'hust_delamination';

export function LiveMonitoringView({
  coil,
  frame,
  paused,
  onTogglePause,
  onFrameUpdated,
  isDark,
  userRole,
  userUid,
  userEmail,
}: LiveMonitoringViewProps) {
  const { t } = useLanguage();
  const [showAxes, setShowAxes] = useState({ x: true, y: true, z: true, recon: true });
  const [faultMode, setFaultMode] = useState<FaultMode>(frame?.activeFaultMode ?? 'healthy');
  const [faultAxis, setFaultAxis] = useState<CoilAxis>(frame?.activeAxis ?? 'X');
  const [intensity, setIntensity] = useState<number>(frame?.faultIntensity ?? 0.65);
  const [injectStatus, setInjectStatus] = useState<string | null>(null);
  const [injectError, setInjectError] = useState<string | null>(null);
  const [injectBusy, setInjectBusy] = useState(false);

  const [preset, setPreset] = useState<BenchmarkPreset>('nasa_ims_bearing');
  const [customInput, setCustomInput] = useState('');
  const [benchmarkBusy, setBenchmarkBusy] = useState(false);
  const [benchmarkError, setBenchmarkError] = useState<string | null>(null);
  const [benchmarkResult, setBenchmarkResult] = useState<Awaited<
    ReturnType<typeof analyzeBenchmarkWindow>
  > | null>(null);
  const [isTrainedModel, setIsTrainedModel] = useState(false);

  const canOperate = userRole === 'engineer' || userRole === 'admin';

  useEffect(() => {
    fetchScorerHealth()
      .then((h) => setIsTrainedModel(Boolean(h.isTrainedModel)))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (frame && frame.coilId === coil.coilId) {
      setFaultMode(frame.activeFaultMode);
      setFaultAxis(frame.activeAxis);
      setIntensity(frame.faultIntensity > 0 ? frame.faultIntensity : 0.65);
    }
    setInjectError(null);
    setInjectStatus(null);
  }, [coil.coilId, frame?.coilId]);

  async function handleInjectFault(targetMode: FaultMode, targetIntensity: number) {
    setInjectError(null);
    setInjectStatus(null);
    if (!canOperate || !userUid || !userEmail) {
      setInjectError(t.live.signInInjectError);
      return;
    }

    setInjectBusy(true);
    try {
      const updated = await injectFaultOnServer({
        coilId: coil.coilId,
        faultMode: targetMode,
        axis: faultAxis,
        intensity: targetMode === 'healthy' ? 0 : targetIntensity,
      });
      onFrameUpdated(updated);
      setFaultMode(targetMode);

      setInjectStatus(
        targetMode === 'healthy'
          ? t.live.restoredBaseline
          : `${t.live.activeSimPrefix}: ${formatFaultModeLabel(targetMode, t.faultModes)} (${Math.round(targetIntensity * 100)}%).`
      );
    } catch (err) {
      setInjectError(err instanceof Error ? err.message : 'Failed to apply fault simulation.');
    } finally {
      setInjectBusy(false);
    }
  }

  function handleLoadSampleArray() {
    const samples = Array.from({ length: 128 }, (_, i) => {
      const ts = i / 20000;
      const val =
        1.85 * Math.sin(2 * Math.PI * 600 * ts) +
        0.72 * Math.sin(2 * Math.PI * 1200 * ts) +
        1.9 * Math.sin(2 * Math.PI * 4200 * ts);
      return val.toFixed(3);
    });
    setCustomInput(samples.join(', '));
    setBenchmarkError(null);
  }

  async function handleRunBenchmark() {
    setBenchmarkError(null);
    if (!userUid) {
      setBenchmarkError(t.live.signInAnalyzeError);
      return;
    }
    setBenchmarkBusy(true);
    try {
      let customSamples: number[] | undefined;
      if (customInput.trim().length > 0) {
        const parsed = customInput
          .split(/[,\s]+/)
          .map((s) => Number(s.trim()))
          .filter((n) => Number.isFinite(n));
        if (parsed.length < 64) {
          setBenchmarkError(t.live.minSamplesError);
          setBenchmarkBusy(false);
          return;
        }
        customSamples = parsed.slice(0, 2048);
      }

      const res = await analyzeBenchmarkWindow({
        coilId: coil.coilId,
        preset: customSamples ? undefined : preset,
        customSamples,
      });
      setBenchmarkResult(res);
    } catch (err) {
      setBenchmarkError(err instanceof Error ? err.message : 'Benchmark analysis failed.');
    } finally {
      setBenchmarkBusy(false);
    }
  }

  const waveform = frame?.waveform ?? [];
  const spectrum = frame?.fftSpectrum ?? [];

  return (
    <div className="space-y-6">
      {/* Live Stream Ribbon */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              {coil.name} · {t.live.liveDspSuffix}
            </h2>
            {frame && <SeverityIndicator severity={frame.metrics.severity} />}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            fs = {frame?.sampleRateHz ?? 20000} Hz · Window = {frame?.windowSamples ?? 2048} ·{' '}
            {t.live.latentPrefix} = {(frame?.metrics.latentDistance ?? 0.24).toFixed(3)} ·{' '}
            {isTrainedModel ? t.live.scorerBadgeOnnx : t.live.scorerBadgeProxy}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(['x', 'y', 'z', 'recon'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setShowAxes((prev) => ({ ...prev, [key]: !prev[key] }))}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
                showAxes[key]
                  ? 'border-cyan-500/60 bg-cyan-50 dark:bg-cyan-950/30 text-cyan-700 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {key === 'recon' ? t.live.tcnReconBtn : `${key.toUpperCase()}${t.live.axisSuffix}`}
            </button>
          ))}

          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{paused ? t.live.resume : t.live.pause}</span>
          </button>
        </div>
      </div>

      {/* Waveform + FFT Split */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.live.waveformTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.live.waveformSubtitle}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              HI: {(frame?.metrics.healthIndex ?? 0.94).toFixed(3)}
            </span>
          </div>

          <TriAxialWaveformChart waveform={waveform} isDark={isDark} showAxes={showAxes} />

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{t.live.pointResidualLabel}</span>
              <span className="font-mono tabular-nums">
                EWMA: {(frame?.metrics.ewmaResidual ?? 0.12).toFixed(3)}
              </span>
            </div>
            <ResidualBurstChart waveform={waveform} isDark={isDark} />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.live.fftTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.live.fftSubtitle}
                </p>
              </div>
            </div>
            <FftSpectrumChart spectrum={spectrum} isDark={isDark} />
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">
                {t.live.rmsAxesLabel}
              </span>
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {(frame?.metrics.rmsX ?? 0).toFixed(2)} / {(frame?.metrics.rmsY ?? 0).toFixed(2)} /{' '}
                {(frame?.metrics.rmsZ ?? 0).toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">
                {t.live.fbgStrainLabel}
              </span>
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {(frame?.metrics.fbgStrainMicro ?? 0).toFixed(1)} με
              </span>
            </div>
            <div className="text-right">
              <span className="text-slate-500 dark:text-slate-400 block">
                {t.live.acousticLabel}
              </span>
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {(frame?.metrics.acousticDb ?? 0).toFixed(1)} dB
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Fault Injection Console & Benchmark Analyzer */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.live.faultSimTitle}
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {canOperate ? t.live.engineerUnlocked : t.live.requiresEngineer}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="fault-mode-select"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                {t.live.degradationSignature}
              </label>
              <select
                id="fault-mode-select"
                value={faultMode}
                onChange={(e) => setFaultMode(e.target.value as FaultMode)}
                className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
              >
                <option value="healthy">{t.live.faultOptions.healthy}</option>
                <option value="epoxies_delamination">
                  {t.live.faultOptions.epoxies_delamination}
                </option>
                <option value="turn_to_turn_short">{t.live.faultOptions.turn_to_turn_short}</option>
                <option value="coolant_cavitation">{t.live.faultOptions.coolant_cavitation}</option>
                <option value="lorentz_fatigue">{t.live.faultOptions.lorentz_fatigue}</option>
                <option value="residual_drift">{t.live.faultOptions.residual_drift}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="fault-axis-select"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                {t.live.targetAxis}
              </label>
              <select
                id="fault-axis-select"
                value={faultAxis}
                onChange={(e) => setFaultAxis(e.target.value as CoilAxis)}
                className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
              >
                <option value="X">{t.live.axisOptions.X}</option>
                <option value="Y">{t.live.axisOptions.Y}</option>
                <option value="Z">{t.live.axisOptions.Z}</option>
                <option value="MULTI">{t.live.axisOptions.MULTI}</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label
                htmlFor="fault-intensity-range"
                className="font-medium text-slate-600 dark:text-slate-300"
              >
                {t.live.faultIntensity}
              </label>
              <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                {Math.round(intensity * 100)}%
              </span>
            </div>
            <input
              id="fault-intensity-range"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </div>

          {injectError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{injectError}</p>
          )}
          {injectStatus && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">{injectStatus}</p>
          )}

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              disabled={injectBusy}
              onClick={() => handleInjectFault(faultMode, intensity)}
              className="px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {injectBusy ? t.live.applying : t.live.applyFault}
            </button>
            <button
              type="button"
              disabled={injectBusy}
              onClick={() => handleInjectFault('healthy', 0)}
              className="px-4 py-2 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {t.live.resetHealthy}
            </button>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-cyan-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.live.benchmarkTitle}
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t.live.benchmarkSubtitle}
            </span>
          </div>

          <div>
            <label
              htmlFor="benchmark-preset-select"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              {t.live.refBenchmarkLabel}
            </label>
            <select
              id="benchmark-preset-select"
              value={preset}
              onChange={(e) => setPreset(e.target.value as BenchmarkPreset)}
              className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
            >
              <option value="nominal_epi">{t.live.presets.nominal_epi}</option>
              <option value="nasa_ims_bearing">{t.live.presets.nasa_ims_bearing}</option>
              <option value="unsw_rtf_stage2">{t.live.presets.unsw_rtf_stage2}</option>
              <option value="hust_delamination">{t.live.presets.hust_delamination}</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label
                htmlFor="custom-samples-input"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                {t.live.customSamplesLabel}
              </label>
              <button
                type="button"
                onClick={handleLoadSampleArray}
                className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
              >
                {t.live.loadSampleBtn}
              </button>
            </div>
            <textarea
              id="custom-samples-input"
              rows={2}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder={t.live.customSamplesPlaceholder}
              className="w-full text-xs font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
            />
          </div>

          {benchmarkError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{benchmarkError}</p>
          )}

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <button
              type="button"
              disabled={benchmarkBusy}
              onClick={handleRunBenchmark}
              className="px-4 py-2 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap"
            >
              {benchmarkBusy ? t.live.analyzing : t.live.analyzeWindowBtn}
            </button>

            {benchmarkResult && (
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <span>
                  {t.live.residualOut}:{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {benchmarkResult.analysis.rawResidual.toFixed(3)}
                  </strong>
                </span>
                <span>
                  {t.live.hiOut}:{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {benchmarkResult.analysis.ewmaEquivalentHi.toFixed(3)}
                  </strong>
                </span>
                <SeverityIndicator
                  severity={benchmarkResult.analysis.severity as TelemetryFrame['metrics']['severity']}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

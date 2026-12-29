import { useEffect, useState } from 'react';
import {
  Braces,
  Download,
  FlaskConical,
  Pause,
  Play,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  CoilAssetRecord,
  CoilAxis,
  FaultMode,
  TelemetryFrame,
  UserRole,
} from '../shared/schemas';
import {
  DEFAULT_SAMPLE_RATE_HZ,
  formatAccelerationUnitForDisplay,
  type TelemetryWindow,
} from '../shared/telemetry';
import {
  analyzeBenchmarkWindow,
  fetchCanonicalWindowFromServer,
  fetchScorerHealth,
  injectFaultOnServer,
} from '../lib/api-client';
import {
  EASE_CALIBRATED,
  FadeShiftBlock,
  ScrollReveal,
} from '../components/MotionPrimitives';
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

  const [canonicalOpen, setCanonicalOpen] = useState(false);
  const [canonicalLoading, setCanonicalLoading] = useState(false);
  const [canonicalError, setCanonicalError] = useState<string | null>(null);
  const [canonicalWindow, setCanonicalWindow] = useState<TelemetryWindow | null>(null);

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

  useEffect(() => {
    setCanonicalWindow(null);
    setCanonicalError(null);
  }, [coil.coilId]);

  async function handleToggleCanonicalInspector() {
    if (canonicalOpen) {
      setCanonicalOpen(false);
      return;
    }
    setCanonicalOpen(true);
    setCanonicalError(null);
    setCanonicalLoading(true);
    try {
      const win = await fetchCanonicalWindowFromServer(coil.coilId);
      setCanonicalWindow(win);
    } catch (err) {
      setCanonicalError(
        err instanceof Error ? err.message : 'Unable to fetch canonical telemetry window.'
      );
    } finally {
      setCanonicalLoading(false);
    }
  }

  function handleDownloadCanonicalJson() {
    if (!canonicalWindow) return;
    const blob = new Blob([JSON.stringify(canonicalWindow, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `coilguard-window-${coil.coilId}-${canonicalWindow.windowId}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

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
    const fs = frame?.sampleRateHz ?? DEFAULT_SAMPLE_RATE_HZ;
    const samples = Array.from({ length: 128 }, (_, i) => {
      const ts = i / fs;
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

  async function handleAnalyzeCanonicalWindow() {
    setBenchmarkError(null);
    if (!userUid) {
      setBenchmarkError(t.live.signInAnalyzeError);
      return;
    }
    setBenchmarkBusy(true);
    try {
      const telemetryWindow = canonicalWindow ?? (await fetchCanonicalWindowFromServer(coil.coilId));
      setCanonicalWindow(telemetryWindow);
      const res = await analyzeBenchmarkWindow({
        coilId: coil.coilId,
        telemetryWindow,
      });
      setBenchmarkResult(res);
    } catch (err) {
      setBenchmarkError(
        err instanceof Error ? err.message : 'Canonical window analysis failed.'
      );
    } finally {
      setBenchmarkBusy(false);
    }
  }

  const waveform = frame?.waveform ?? [];
  const spectrum = frame?.fftSpectrum ?? [];

  return (
    <FadeShiftBlock key={coil.coilId} className="space-y-6">
      {/* Live Stream Ribbon */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-200/75 dark:border-slate-800/75">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-[22px] font-semibold text-slate-900 dark:text-white">
              {coil.name} · {t.live.liveDspSuffix}
            </h2>
            {frame && <SeverityIndicator severity={frame.metrics.severity} />}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            fs = {frame ? `${frame.sampleRateHz} Hz` : '—'} · Window ={' '}
            {frame ? frame.windowSamples : '—'} · Unit ={' '}
            {formatAccelerationUnitForDisplay(frame?.unit ?? 'm/s2')} · Source:{' '}
            <span className="text-amber-600 dark:text-amber-400 font-semibold">
              {frame?.source ?? 'simulation'}
            </span>{' '}
            · {t.live.latentPrefix} = {(frame?.metrics.latentDistance ?? 0.24).toFixed(3)} ·{' '}
            {isTrainedModel ? t.live.scorerBadgeOnnx : t.live.scorerBadgeProxy}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap xl:flex-nowrap shrink-0">
          {(['x', 'y', 'z', 'recon'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setShowAxes((prev) => ({ ...prev, [key]: !prev[key] }))}
              className={`btn-tactile px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                showAxes[key]
                  ? 'border-cyan-500/55 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                  : 'border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 hover:bg-slate-200/40 dark:hover:bg-slate-800/50'
              }`}
            >
              {key === 'recon' ? t.live.tcnReconBtn : `${key.toUpperCase()}${t.live.axisSuffix}`}
            </button>
          ))}

          <button
            type="button"
            onClick={handleToggleCanonicalInspector}
            className={`btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
              canonicalOpen
                ? 'border-cyan-500/55 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-200/80 dark:border-slate-700/80 bg-white/75 dark:bg-slate-900/65 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80'
            }`}
          >
            <Braces className="w-3.5 h-3.5" />
            <span>{canonicalOpen ? t.live.hideWindowBtn : t.live.inspectWindowBtn}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/75 dark:bg-slate-900/65 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors whitespace-nowrap"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{paused ? t.live.resume : t.live.pause}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Canonical Tri-Axial Window Inspector */}
      <AnimatePresence initial={false}>
        {canonicalOpen && (
          <motion.section
            key="canonical-window-inspector"
            initial={{ opacity: 0, height: 0, scale: 0.99 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.99 }}
            transition={{ duration: 0.3, ease: EASE_CALIBRATED }}
            className="overflow-hidden"
          >
            <div className="luminous-panel rounded-[20px] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Braces className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.live.canonicalWindowTitle}
                  </h3>
                </div>
                {canonicalWindow && (
                  <button
                    type="button"
                    onClick={handleDownloadCanonicalJson}
                    className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/60 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80 whitespace-nowrap self-start sm:self-auto"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.live.downloadJsonBtn}</span>
                  </button>
                )}
              </div>

              {canonicalLoading && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" aria-busy="true">
                  <div className="h-10 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
                  <div className="h-10 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
                  <div className="h-10 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
                  <div className="h-10 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
                </div>
              )}

              {canonicalError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{canonicalError}</p>
              )}

              {canonicalWindow && !canonicalLoading && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-x-5 gap-y-3 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">schemaVersion</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        v{canonicalWindow.schemaVersion}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-slate-500 dark:text-slate-400 block">windowId</span>
                      <span className="font-mono text-slate-800 dark:text-slate-200 truncate block" title={canonicalWindow.windowId}>
                        {canonicalWindow.windowId}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">deviceId</span>
                      <span className="font-mono text-slate-800 dark:text-slate-200 break-all">
                        {canonicalWindow.deviceId}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">sensorId</span>
                      <span className="font-mono text-slate-800 dark:text-slate-200 break-all">
                        {canonicalWindow.sensorId}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">sessionId</span>
                      <span className="font-mono text-slate-800 dark:text-slate-200 break-all">
                        {canonicalWindow.sessionId}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">timestamp</span>
                      <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {canonicalWindow.timestamp}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">sampleRateHz</span>
                      <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {canonicalWindow.sampleRateHz} Hz
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">sampleCount</span>
                      <span className="font-mono tabular-nums font-semibold text-cyan-600 dark:text-cyan-400">
                        {canonicalWindow.sampleCount} (x:{canonicalWindow.samples.x.length} / y:
                        {canonicalWindow.samples.y.length} / z:{canonicalWindow.samples.z.length})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">unit</span>
                      <span className="font-mono text-slate-800 dark:text-slate-200">
                        {formatAccelerationUnitForDisplay(canonicalWindow.unit)} ({canonicalWindow.unit})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">source</span>
                      <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                        {canonicalWindow.source}
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto border-t border-slate-200 dark:border-slate-800 pt-3">
                    <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-1.5 pr-4 font-medium">Index</th>
                          <th className="py-1.5 pr-4 font-medium text-right">X (m/s²)</th>
                          <th className="py-1.5 pr-4 font-medium text-right">Y (m/s²)</th>
                          <th className="py-1.5 font-medium text-right">Z (m/s²)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {canonicalWindow.samples.x.slice(0, 8).map((vx, i) => (
                          <tr key={i}>
                            <td className="py-1.5 pr-4 text-slate-500 dark:text-slate-400">#{i}</td>
                            <td className="py-1.5 pr-4 text-right text-cyan-600 dark:text-cyan-400">
                              {vx.toFixed(4)}
                            </td>
                            <td className="py-1.5 pr-4 text-right text-emerald-600 dark:text-emerald-400">
                              {canonicalWindow.samples.y[i].toFixed(4)}
                            </td>
                            <td className="py-1.5 text-right text-amber-600 dark:text-amber-400">
                              {canonicalWindow.samples.z[i].toFixed(4)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Waveform + FFT Split */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="luminous-panel card-interactive rounded-[20px] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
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

          <div className="pt-2 border-t border-slate-200/75 dark:border-slate-800/75">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{t.live.pointResidualLabel}</span>
              <span className="font-mono tabular-nums">
                EWMA: {(frame?.metrics.ewmaResidual ?? 0.12).toFixed(3)}
              </span>
            </div>
            <ResidualBurstChart waveform={waveform} isDark={isDark} />
          </div>
        </div>

        <div className="luminous-panel card-interactive rounded-[20px] p-5 flex flex-col justify-between space-y-4">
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
      <ScrollReveal delay={0.05} className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="luminous-panel card-interactive rounded-[20px] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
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
                className="w-full text-xs bg-white/75 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100"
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
                className="w-full text-xs bg-white/75 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100"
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

          <AnimatePresence initial={false}>
            {injectError && (
              <motion.p
                key="inject-err"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
                className="text-xs text-rose-600 dark:text-rose-400"
              >
                {injectError}
              </motion.p>
            )}
            {injectStatus && (
              <motion.p
                key="inject-ok"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
                className="text-xs text-emerald-600 dark:text-emerald-400"
              >
                {injectStatus}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              disabled={injectBusy}
              onClick={() => handleInjectFault(faultMode, intensity)}
              className="btn-primary-fluid px-4 py-2 rounded-xl text-white text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
            >
              {injectBusy ? t.live.applying : t.live.applyFault}
            </button>
            <button
              type="button"
              disabled={injectBusy}
              onClick={() => handleInjectFault('healthy', 0)}
              className="btn-tactile px-4 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/65 dark:bg-slate-900/55 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/75 disabled:opacity-50 whitespace-nowrap"
            >
              {t.live.resetHealthy}
            </button>
          </div>
        </div>

        <div className="luminous-panel card-interactive rounded-[20px] p-5 space-y-4">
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
              className="w-full text-xs bg-white/75 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-3.5 py-2 text-slate-900 dark:text-slate-100"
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
                className="btn-tactile text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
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
              className="w-full text-xs font-mono bg-white/75 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-3.5 py-2 text-slate-900 dark:text-slate-100"
            />
          </div>

          <AnimatePresence initial={false}>
            {benchmarkError && (
              <motion.p
                key="bench-err"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
                className="text-xs text-rose-600 dark:text-rose-400"
              >
                {benchmarkError}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={benchmarkBusy}
                onClick={handleRunBenchmark}
                className="btn-tactile px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap"
              >
                {benchmarkBusy ? t.live.analyzing : t.live.analyzeWindowBtn}
              </button>
              <button
                type="button"
                disabled={benchmarkBusy}
                onClick={handleAnalyzeCanonicalWindow}
                className="btn-tactile px-3.5 py-2 rounded-xl bg-white/75 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                {t.live.analyzeCanonicalBtn}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {benchmarkResult && (
                <motion.div
                  key={`${benchmarkResult.analysis.rawResidual}-${benchmarkResult.analysis.sampleCount ?? 0}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_CALIBRATED }}
                  className="flex items-center gap-4 text-xs font-mono tabular-nums flex-wrap pt-2 border-t border-slate-200 dark:border-slate-800 w-full"
                >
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
                  {benchmarkResult.analysis.sampleCount !== undefined && (
                    <span className="text-slate-500 dark:text-slate-400">
                      n={benchmarkResult.analysis.sampleCount}
                    </span>
                  )}
                  {benchmarkResult.analysis.source && (
                    <span className="text-amber-600 dark:text-amber-400">
                      {benchmarkResult.analysis.source}
                    </span>
                  )}
                  {benchmarkResult.analysis.singleAxisOnly && (
                    <span className="text-amber-600 dark:text-amber-400">
                      1-axis (X)
                    </span>
                  )}
                  <SeverityIndicator
                    severity={benchmarkResult.analysis.severity as TelemetryFrame['metrics']['severity']}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </ScrollReveal>
    </FadeShiftBlock>
  );
}

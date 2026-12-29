import { ArrowRight, Info, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  CoilAssetRecord,
  FaultAlertRecord,
  TelemetryFrame,
} from '../shared/schemas';
import type { LongitudinalPoint } from '../shared/dsp';
import { CoilAssemblySchematic } from '../components/CoilAssemblySchematic';
import { AnimatedNumber, FadeShiftBlock, ScrollReveal } from '../components/MotionPrimitives';
import { SeverityIndicator, formatFaultModeLabel } from '../components/SeverityIndicator';
import { HealthTrajectoryChart } from '../components/TelemetryCharts';
import type { NavTab } from '../components/Sidebar';

interface OverviewViewProps {
  coil: CoilAssetRecord;
  frame: TelemetryFrame | null;
  history: LongitudinalPoint[];
  alerts: FaultAlertRecord[];
  isDark: boolean;
  onNavigate: (tab: NavTab) => void;
}

export function OverviewView({
  coil,
  frame,
  history,
  alerts,
  isDark,
  onNavigate,
}: OverviewViewProps) {
  const { t } = useLanguage();
  const metrics = frame?.metrics;
  const healthIndex = metrics?.healthIndex ?? coil.latestHealthIndex;
  const ewmaResidual = metrics?.ewmaResidual ?? coil.latestResidual;
  const severity = metrics?.severity ?? coil.status;
  const peakAccel = metrics?.peakAccel ?? 2.84;
  const coolantDeltaC = metrics?.coolantDeltaC ?? 3.12;
  const rmsX = metrics?.rmsX ?? 1.42;
  const rmsY = metrics?.rmsY ?? 1.19;
  const rmsZ = metrics?.rmsZ ?? 1.04;
  const fbgStrain = metrics?.fbgStrainMicro ?? 245;

  const coilAlerts = alerts.filter((a) => a.coilId === coil.coilId);
  const openAlerts = coilAlerts.filter((a) => !a.acknowledged);
  const guidanceText = t.guidance[severity] ?? t.guidance.healthy;

  return (
    <FadeShiftBlock key={coil.coilId} className="space-y-6">
      {/* Scanner Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 text-balance">
              {coil.name}
            </h2>
            <SeverityIndicator severity={severity} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {coil.scannerModel} · {coil.coilAxisModel} · {coil.location} · {t.overview.modelLabel}{' '}
            <span className="font-mono">{coil.activeModelVersion}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('live')}
          className="btn-tactile group inline-flex items-center gap-2 px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>{t.overview.inspectLive}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Plain-Language Clinical Guidance Strip */}
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg px-4 py-3 flex items-start gap-3 text-xs transition-colors duration-200">
        <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {t.guidance.title}
          </span>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{guidanceText}</p>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.overview.healthIndexTitle}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <AnimatedNumber
              value={healthIndex}
              decimals={3}
              className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100"
            />
            <span className="text-xs font-mono text-slate-400">/ 1.000</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {t.overview.activeMode}:{' '}
            {formatFaultModeLabel(frame?.activeFaultMode ?? 'healthy', t.faultModes)}
          </div>
        </div>

        <div className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.overview.residualTitle}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <AnimatedNumber
              value={ewmaResidual}
              decimals={3}
              className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100"
            />
            <span className="text-xs font-mono text-slate-400">MSE</span>
          </div>
          <div className="mt-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {t.overview.stageBoundsPrefix} {(frame?.thresholds.earlyDegradation ?? 0.35).toFixed(2)} ·{' '}
            {t.overview.critPrefix} {(frame?.thresholds.critical ?? 0.78).toFixed(2)}
          </div>
        </div>

        <div className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.overview.peakAccelTitle}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <AnimatedNumber
              value={peakAccel}
              decimals={2}
              className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100"
            />
            <span className="text-xs font-mono text-slate-400">m/s²</span>
          </div>
          <div className="mt-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {t.overview.acousticLabel}: {(metrics?.acousticDb ?? 67.4).toFixed(1)} dB · 20 kHz
          </div>
        </div>

        <div className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.overview.coolantAlertsTitle}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <AnimatedNumber
              value={coolantDeltaC}
              decimals={2}
              prefix="+"
              className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100"
            />
            <span className="text-xs font-mono text-slate-400">°C</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {openAlerts.length}{' '}
            {openAlerts.length === 1
              ? t.overview.unacknowledgedSingular
              : t.overview.unacknowledgedPlural}
          </div>
        </div>
      </div>

      {/* Main Focal Chart + Lorentz Schematic Split */}
      <ScrollReveal delay={0.04} className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-stretch">
        <div className="card-interactive xl:col-span-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.overview.trajectoryTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.overview.trajectorySubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('trends')}
              className="btn-tactile text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              {t.overview.fullHistory}
            </button>
          </div>
          <HealthTrajectoryChart data={history} isDark={isDark} />
        </div>

        <div className="xl:col-span-1">
          <CoilAssemblySchematic
            coilName={coil.name}
            fieldStrengthTesla={coil.fieldStrengthTesla}
            activeAxis={frame?.activeAxis ?? 'MULTI'}
            severity={severity}
            rmsX={rmsX}
            rmsY={rmsY}
            rmsZ={rmsZ}
            fbgStrainMicro={fbgStrain}
            coolantDeltaC={coolantDeltaC}
          />
        </div>
      </ScrollReveal>

      {/* Active Alert Triage Summary */}
      <ScrollReveal
        delay={0.08}
        className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5"
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.overview.recentEventsTitle} ({coilAlerts.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="btn-tactile text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
          >
            {t.overview.openAlertCenter}
          </button>
        </div>

        {coilAlerts.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.overview.noAlertsMessage}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">{t.overview.colSeverity}</th>
                  <th className="py-2 pr-4 font-medium">{t.overview.colFault}</th>
                  <th className="py-2 pr-4 font-medium">{t.overview.colAxis}</th>
                  <th className="py-2 pr-4 font-medium text-right">{t.overview.colResidual}</th>
                  <th className="py-2 pr-4 font-medium">{t.overview.colSummary}</th>
                  <th className="py-2 font-medium text-right">{t.overview.colStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {coilAlerts.slice(0, 5).map((alert) => (
                  <tr
                    key={alert.alertId}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 pr-4">
                      <SeverityIndicator severity={alert.severity} />
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatFaultModeLabel(alert.faultMode, t.faultModes)}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-slate-600 dark:text-slate-300">
                      {alert.axis}
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-right text-slate-800 dark:text-slate-200">
                      {alert.residualScore.toFixed(3)}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300 max-w-md truncate">
                      {alert.message}
                    </td>
                    <td className="py-2.5 text-right font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {alert.acknowledged ? t.overview.statusAck : t.overview.statusOpen}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ScrollReveal>
    </FadeShiftBlock>
  );
}

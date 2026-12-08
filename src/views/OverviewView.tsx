import { ArrowRight, ShieldAlert } from 'lucide-react';
import type {
  CoilAssetRecord,
  FaultAlertRecord,
  TelemetryFrame,
} from '../shared/schemas';
import type { LongitudinalPoint } from '../shared/dsp';
import { CoilAssemblySchematic } from '../components/CoilAssemblySchematic';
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

  return (
    <div className="space-y-6">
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
            {coil.scannerModel} · {coil.coilAxisModel} · {coil.location} · Model{' '}
            <span className="font-mono">{coil.activeModelVersion}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('live')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>Inspect Live Waveforms</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Health Index (EWMA)
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {healthIndex.toFixed(3)}
            </span>
            <span className="text-xs font-mono text-slate-400">/ 1.000</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Active mode: {formatFaultModeLabel(frame?.activeFaultMode ?? 'healthy')}
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            TCN-AE Reconstruction Residual
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {ewmaResidual.toFixed(3)}
            </span>
            <span className="text-xs font-mono text-slate-400">MSE</span>
          </div>
          <div className="mt-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Stage 1 ≥ {(frame?.thresholds.earlyDegradation ?? 0.35).toFixed(2)} · Crit ≥{' '}
            {(frame?.thresholds.critical ?? 0.78).toFixed(2)}
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Peak Tri-Axial Acceleration
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {peakAccel.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-400">m/s²</span>
          </div>
          <div className="mt-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Acoustic: {(metrics?.acousticDb ?? 67.4).toFixed(1)} dB · 20 kHz
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Coolant ΔT & Open Alerts
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              +{coolantDeltaC.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-400">°C</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {openAlerts.length} unacknowledged alert{openAlerts.length === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {/* Main Focal Chart + Lorentz Schematic Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-stretch">
        <div className="xl:col-span-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                24-Hour Health Index Trajectory
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                EWMA-smoothed coil integrity index against Stage 1 and Critical EVT limits
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('trends')}
              className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              Full history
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
      </div>

      {/* Active Alert Triage Summary */}
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Degradation Events ({coilAlerts.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
          >
            Open Alert Center
          </button>
        </div>

        {coilAlerts.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No degradation alerts recorded for {coil.name}. Coil operating within nominal Lorentz manifold.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">Severity</th>
                  <th className="py-2 pr-4 font-medium">Fault Signature</th>
                  <th className="py-2 pr-4 font-medium">Axis</th>
                  <th className="py-2 pr-4 font-medium text-right">Residual</th>
                  <th className="py-2 pr-4 font-medium">Summary</th>
                  <th className="py-2 font-medium text-right">Status</th>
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
                      {formatFaultModeLabel(alert.faultMode)}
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
                      {alert.acknowledged ? 'Acknowledged' : 'Open'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

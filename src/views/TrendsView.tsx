import { useEffect, useState } from 'react';
import { Camera, Download } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  CoilAssetRecord,
  LongitudinalSnapshotRecord,
  TelemetryFrame,
  ThresholdConfigRecord,
  UserRole,
} from '../shared/schemas';
import { buildHistoricalSeries, type LongitudinalPoint } from '../shared/dsp';
import { fetchHistoryFromServer, saveSnapshotOnServer } from '../lib/api-client';
import type { QueryDocumentSnapshot } from 'firebase/firestore';
import { fetchCoilSnapshotsPage } from '../lib/firestore-service';
import {
  EASE_CALIBRATED,
  FadeShiftBlock,
  SPRING_TACTILE,
  ScrollReveal,
} from '../components/MotionPrimitives';
import {
  HealthTrajectoryChart,
  ResidualComparisonChart,
} from '../components/TelemetryCharts';

interface TrendsViewProps {
  coil: CoilAssetRecord;
  frame: TelemetryFrame | null;
  thresholds: ThresholdConfigRecord;
  isDark: boolean;
  userRole: UserRole | 'guest';
  userUid: string | null;
  userEmail: string | null;
}

function escapeCsvCell(val: string | number): string {
  const str = String(val);
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function TrendsView({
  coil,
  frame,
  thresholds,
  isDark,
  userRole,
  userUid,
  userEmail,
}: TrendsViewProps) {
  const { t } = useLanguage();
  const [range, setRange] = useState<'24H' | '7D' | '30D' | '90D'>('7D');
  const [series, setSeries] = useState<LongitudinalPoint[]>(() =>
    buildHistoricalSeries(coil.coilId, '7D', coil.latestHealthIndex)
  );
  const [snapshots, setSnapshots] = useState<LongitudinalSnapshotRecord[]>([]);
  const [snapshotCursor, setSnapshotCursor] = useState<QueryDocumentSnapshot | null>(null);
  const [hasMoreSnapshots, setHasMoreSnapshots] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const canWrite = userRole === 'engineer' || userRole === 'admin';

  useEffect(() => {
    let active = true;
    fetchHistoryFromServer(coil.coilId, range)
      .then((res) => {
        if (active) setSeries(res.series);
      })
      .catch(() => {
        if (active) {
          setSeries(buildHistoricalSeries(coil.coilId, range, coil.latestHealthIndex));
        }
      });

    if (userUid) {
      fetchCoilSnapshotsPage(coil.coilId, 20)
        .then((page) => {
          if (active) {
            setSnapshots(page.items);
            setSnapshotCursor(page.nextCursor);
            setHasMoreSnapshots(page.hasMore);
          }
        })
        .catch(() => {
          // Index or permission notice handled gracefully
        });
    } else {
      setSnapshots([]);
      setSnapshotCursor(null);
      setHasMoreSnapshots(false);
    }

    return () => {
      active = false;
    };
  }, [coil.coilId, range, userUid]);

  async function handleLoadMoreSnapshots() {
    if (!userUid || !snapshotCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await fetchCoilSnapshotsPage(coil.coilId, 20, snapshotCursor);
      setSnapshots((prev) => [...prev, ...page.items]);
      setSnapshotCursor(page.nextCursor);
      setHasMoreSnapshots(page.hasMore);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load more snapshots.');
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleSaveSnapshot() {
    setErrorMsg(null);
    setStatusMsg(null);
    if (!canWrite || !userUid || !userEmail) {
      setErrorMsg(t.trends.signInSnapshotError);
      return;
    }
    const m = frame?.metrics;
    setSaving(true);
    try {
      await saveSnapshotOnServer(coil.coilId, {
        healthIndex: m?.healthIndex ?? coil.latestHealthIndex,
        reconstructionError: m?.ewmaResidual ?? coil.latestResidual,
        rmsAccelX: m?.rmsX ?? 1.4,
        rmsAccelY: m?.rmsY ?? 1.2,
        rmsAccelZ: m?.rmsZ ?? 1.0,
        coolantDeltaC: m?.coolantDeltaC ?? 3.1,
        fbgStrainMicro: m?.fbgStrainMicro ?? 240,
      });
      const updated = await fetchCoilSnapshotsPage(coil.coilId, 20);
      setSnapshots(updated.items);
      setSnapshotCursor(updated.nextCursor);
      setHasMoreSnapshots(updated.hasMore);
      setStatusMsg(t.trends.snapshotSaved);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save snapshot.');
    } finally {
      setSaving(false);
    }
  }

  function handleExportCsv() {
    const header = [
      'timestamp',
      'coil_id',
      'health_index',
      'ewma_residual',
      'rms_accel_ms2',
      'coolant_delta_c',
    ];
    const rows = series.map((pt) =>
      [
        escapeCsvCell(pt.timestampIso),
        escapeCsvCell(coil.coilId),
        escapeCsvCell(pt.healthIndex),
        escapeCsvCell(pt.ewmaResidual),
        escapeCsvCell(pt.rmsAccel),
        escapeCsvCell(pt.coolantDeltaC),
      ].join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `coilguard-${coil.coilId}-${range.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <FadeShiftBlock key={coil.coilId} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            {t.trends.titlePrefix} · {coil.name}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.trends.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md">
            {(['24H', '7D', '30D', '90D'] as const).map((r) => {
              const active = range === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`relative px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    active
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="trends-range-pill"
                      transition={SPRING_TACTILE}
                      aria-hidden="true"
                      className="absolute inset-0 rounded bg-white dark:bg-slate-800 shadow-xs border border-slate-200/70 dark:border-slate-700/70"
                    />
                  )}
                  <span className="relative z-10">{r}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveSnapshot}
            className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{saving ? t.trends.saving : t.trends.saveSnapshot}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.trends.exportCsv}</span>
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {errorMsg && (
          <motion.p
            key="trends-err"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
            className="text-xs text-rose-600 dark:text-rose-400"
          >
            {errorMsg}
          </motion.p>
        )}
        {statusMsg && (
          <motion.p
            key="trends-ok"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
            className="text-xs text-emerald-600 dark:text-emerald-400"
          >
            {statusMsg}
          </motion.p>
        )}
      </AnimatePresence>

      <ScrollReveal className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            {t.trends.healthCurveTitle} ({range})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            {t.trends.healthCurveSubtitle}
          </p>
          <HealthTrajectoryChart data={series} isDark={isDark} />
        </div>

        <div className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            {t.trends.residualCompareTitle} ({range})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-mono tabular-nums">
            {thresholds.earlyDegradation.toFixed(2)} / {thresholds.moderate.toFixed(2)} /{' '}
            {thresholds.critical.toFixed(2)}
          </p>
          <ResidualComparisonChart
            data={series}
            earlyThreshold={thresholds.earlyDegradation}
            moderateThreshold={thresholds.moderate}
            criticalThreshold={thresholds.critical}
            isDark={isDark}
          />
        </div>
      </ScrollReveal>

      <ScrollReveal
        delay={0.06}
        className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5"
      >
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
          {t.trends.snapshotsTitle}
        </h3>
        {snapshots.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            {userUid ? t.trends.emptySignedIn : t.trends.emptySignedOut}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">{t.trends.colRecordedAt}</th>
                  <th className="py-2 pr-4 font-medium text-right">{t.trends.colHealthIndex}</th>
                  <th className="py-2 pr-4 font-medium text-right">{t.trends.colResidual}</th>
                  <th className="py-2 pr-4 font-medium text-right">{t.trends.colRms}</th>
                  <th className="py-2 pr-4 font-medium text-right">{t.trends.colFbg}</th>
                  <th className="py-2 font-medium text-right">{t.trends.colCoolant}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                {snapshots.map((snap) => (
                  <tr key={snap.snapshotId}>
                    <td className="py-2 pr-4 text-slate-600 dark:text-slate-300">
                      {(snap.createdAtIso || '').replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="py-2 pr-4 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {snap.healthIndex.toFixed(3)}
                    </td>
                    <td className="py-2 pr-4 text-right text-slate-700 dark:text-slate-300">
                      {snap.reconstructionError.toFixed(3)}
                    </td>
                    <td className="py-2 pr-4 text-right text-slate-700 dark:text-slate-300">
                      {snap.rmsAccelX.toFixed(2)} / {snap.rmsAccelY.toFixed(2)} /{' '}
                      {snap.rmsAccelZ.toFixed(2)}
                    </td>
                    <td className="py-2 pr-4 text-right text-slate-700 dark:text-slate-300">
                      {snap.fbgStrainMicro.toFixed(1)} με
                    </td>
                    <td className="py-2 text-right text-slate-700 dark:text-slate-300">
                      +{snap.coolantDeltaC.toFixed(2)} °C
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {hasMoreSnapshots && (
              <div className="pt-3 flex justify-center">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={handleLoadMoreSnapshots}
                  className="btn-tactile px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  {loadingMore ? '...' : t.trends.loadMore}
                </button>
              </div>
            )}
          </div>
        )}
      </ScrollReveal>
    </FadeShiftBlock>
  );
}

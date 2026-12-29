import { useMemo, useState } from 'react';
import { CheckCircle2, Download, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AcknowledgeAlertSchema,
  type CoilAssetRecord,
  type FaultAlertRecord,
  type UserRole,
} from '../shared/schemas';
import { acknowledgeAlertOnServer } from '../lib/api-client';
import { EASE_CALIBRATED, SPRING_TACTILE } from '../components/MotionPrimitives';
import { SeverityIndicator, formatFaultModeLabel } from '../components/SeverityIndicator';

interface AlertsViewProps {
  alerts: FaultAlertRecord[];
  coils: CoilAssetRecord[];
  userRole: UserRole | 'guest';
  userUid: string | null;
  userEmail: string | null;
  onAlertAcknowledged?: (alertId: string, note: string, actorUid: string) => void;
}

type AlertFilter = 'all' | 'open' | 'critical' | 'moderate' | 'early_degradation' | 'acknowledged';

function escapeCsvCell(val: string | number | boolean): string {
  const str = String(val);
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function AlertsView({
  alerts,
  coils,
  userRole,
  userUid,
  userEmail,
  onAlertAcknowledged,
}: AlertsViewProps) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<AlertFilter>('all');
  const [search, setSearch] = useState('');
  const [activeAlertId, setActiveAlertId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canAcknowledge = userRole === 'engineer' || userRole === 'admin';
  const coilMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of coils) map[c.coilId] = c.name;
    return map;
  }, [coils]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((a) => {
      if (filter === 'open' && a.acknowledged) return false;
      if (filter === 'acknowledged' && !a.acknowledged) return false;
      if (
        (filter === 'critical' || filter === 'moderate' || filter === 'early_degradation') &&
        a.severity !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        a.coilId.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        formatFaultModeLabel(a.faultMode, t.faultModes).toLowerCase().includes(q)
      );
    });
  }, [alerts, filter, search, t.faultModes]);

  function handleExportAlertsCsv() {
    const header = [
      'alert_id',
      'coil_id',
      'severity',
      'fault_mode',
      'axis',
      'residual_score',
      'health_index',
      'acknowledged',
      'timestamp',
      'message',
    ];
    const rows = filtered.map((a) =>
      [
        escapeCsvCell(a.alertId),
        escapeCsvCell(a.coilId),
        escapeCsvCell(a.severity),
        escapeCsvCell(a.faultMode),
        escapeCsvCell(a.axis),
        escapeCsvCell(a.residualScore),
        escapeCsvCell(a.healthIndex),
        escapeCsvCell(a.acknowledged),
        escapeCsvCell(a.createdAtIso ?? ''),
        escapeCsvCell(a.message),
      ].join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `coilguard-alerts-${filter}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleSubmitAcknowledge(alert: FaultAlertRecord) {
    setErrorMsg(null);
    if (!canAcknowledge || !userUid || !userEmail) {
      setErrorMsg(t.alerts.signInAckError);
      return;
    }

    const parsed = AcknowledgeAlertSchema.safeParse({ alertId: alert.alertId, note });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid acknowledgement note.');
      return;
    }

    setSubmitting(true);
    try {
      await acknowledgeAlertOnServer(alert.alertId, parsed.data.note);
      onAlertAcknowledged?.(alert.alertId, parsed.data.note, userUid);
      setActiveAlertId(null);
      setNote('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to acknowledge alert.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            {t.alerts.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.alerts.subtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <label htmlFor="alert-search-input" className="sr-only">
              {t.alerts.filterLabel}
            </label>
            <input
              id="alert-search-input"
              data-shortcut-search="true"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.alerts.searchPlaceholder}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
          <button
            type="button"
            onClick={handleExportAlertsCsv}
            className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.alerts.exportCsv}</span>
          </button>
        </div>
      </div>

      {!canAcknowledge && (
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
          {t.alerts.viewerNotice}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-fit max-w-full overflow-x-auto">
        {(
          [
            ['all', t.alerts.filters.all],
            ['open', t.alerts.filters.open],
            ['critical', t.alerts.filters.critical],
            ['moderate', t.alerts.filters.moderate],
            ['early_degradation', t.alerts.filters.early_degradation],
            ['acknowledged', t.alerts.filters.acknowledged],
          ] as const
        ).map(([val, label]) => {
          const active = filter === val;
          return (
            <button
              key={val}
              type="button"
              onClick={() => setFilter(val)}
              className={`relative px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                active
                  ? 'text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="alerts-filter-pill"
                  transition={SPRING_TACTILE}
                  aria-hidden="true"
                  className="absolute inset-0 rounded bg-white dark:bg-slate-800 shadow-xs border border-slate-200/70 dark:border-slate-700/70"
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        {errorMsg && (
          <motion.p
            key="alerts-err"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
            className="text-xs text-rose-600 dark:text-rose-400"
          >
            {errorMsg}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.alerts.emptyFiltered}
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            <AnimatePresence initial={false}>
              {filtered.map((alert) => {
                const isEditing = activeAlertId === alert.alertId;
                return (
                  <motion.div
                    key={alert.alertId}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE_CALIBRATED }}
                    className="p-4 space-y-3 hover:bg-slate-50/60 dark:hover:bg-slate-800/25 transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap text-xs">
                          <SeverityIndicator severity={alert.severity} />
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {coilMap[alert.coilId] ?? alert.coilId}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className="text-slate-600 dark:text-slate-300">
                            {formatFaultModeLabel(alert.faultMode, t.faultModes)} ({alert.axis})
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {t.alerts.residualLabel} {alert.residualScore.toFixed(3)} ·{' '}
                            {t.alerts.hiLabel} {alert.healthIndex.toFixed(3)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300">{alert.message}</p>
                        {alert.acknowledged && alert.acknowledgedNote && (
                          <p className="text-xs text-emerald-700 dark:text-emerald-400">
                            {t.alerts.resolutionNote}: {alert.acknowledgedNote}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {(alert.createdAtIso || '').replace('T', ' ').slice(0, 16)}
                        </span>
                        {alert.acknowledged ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t.alerts.acknowledged}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveAlertId(isEditing ? null : alert.alertId);
                              setErrorMsg(null);
                              setNote('');
                            }}
                            className="btn-tactile px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                          >
                            {isEditing ? t.alerts.cancelBtn : t.alerts.acknowledgeBtn}
                          </button>
                        )}
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {isEditing && (
                        <motion.div
                          key={`ack-editor-${alert.alertId}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: EASE_CALIBRATED }}
                          className="overflow-hidden"
                        >
                          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2.5">
                            <label htmlFor={`ack-note-${alert.alertId}`} className="sr-only">
                              {t.alerts.noteAriaLabel}
                            </label>
                            <input
                              id={`ack-note-${alert.alertId}`}
                              type="text"
                              value={note}
                              onChange={(e) => setNote(e.target.value)}
                              placeholder={t.alerts.notePlaceholder}
                              className="flex-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
                            />
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => handleSubmitAcknowledge(alert)}
                              className="btn-tactile px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
                            >
                              {submitting ? t.alerts.saving : t.alerts.confirmAck}
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

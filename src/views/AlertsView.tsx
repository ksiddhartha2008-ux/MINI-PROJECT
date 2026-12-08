import { useMemo, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import {
  AcknowledgeAlertSchema,
  type CoilAssetRecord,
  type FaultAlertRecord,
  type UserRole,
} from '../shared/schemas';
import { acknowledgeAlertOnServer } from '../lib/api-client';
import { SeverityIndicator, formatFaultModeLabel } from '../components/SeverityIndicator';

interface AlertsViewProps {
  alerts: FaultAlertRecord[];
  coils: CoilAssetRecord[];
  userRole: UserRole | 'guest';
  userUid: string | null;
  userEmail: string | null;
}

type AlertFilter = 'all' | 'open' | 'critical' | 'moderate' | 'early_degradation' | 'acknowledged';

export function AlertsView({
  alerts,
  coils,
  userRole,
  userUid,
  userEmail,
}: AlertsViewProps) {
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
        formatFaultModeLabel(a.faultMode).toLowerCase().includes(q)
      );
    });
  }, [alerts, filter, search]);

  async function handleSubmitAcknowledge(alert: FaultAlertRecord) {
    setErrorMsg(null);
    if (!canAcknowledge || !userUid || !userEmail) {
      setErrorMsg('Sign in with an Engineer or Admin account to acknowledge alerts.');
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
            Alert Triage Center
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Clinical engineering review and auditable acknowledgement of gradient coil anomalies
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <label htmlFor="alert-search-input" className="sr-only">
            Filter alerts
          </label>
          <input
            id="alert-search-input"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scanner, fault mode, or notes…"
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md w-fit max-w-full overflow-x-auto">
        {(
          [
            ['all', 'All'],
            ['open', 'Unacknowledged'],
            ['critical', 'Critical'],
            ['moderate', 'Moderate'],
            ['early_degradation', 'Early'],
            ['acknowledged', 'Resolved'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              filter === val
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {errorMsg && <p className="text-xs text-rose-600 dark:text-rose-400">{errorMsg}</p>}

      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No alerts match the selected filter criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((alert) => {
              const isEditing = activeAlertId === alert.alertId;
              return (
                <div key={alert.alertId} className="p-4 space-y-3">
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
                          {formatFaultModeLabel(alert.faultMode)} ({alert.axis}-Axis)
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          Residual {alert.residualScore.toFixed(3)} · HI {alert.healthIndex.toFixed(3)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{alert.message}</p>
                      {alert.acknowledged && alert.acknowledgedNote && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-400">
                          Resolution note: {alert.acknowledgedNote}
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
                          Acknowledged
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveAlertId(isEditing ? null : alert.alertId);
                            setErrorMsg(null);
                            setNote('');
                          }}
                          className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                        >
                          {isEditing ? 'Cancel' : 'Acknowledge'}
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2.5">
                      <label htmlFor={`ack-note-${alert.alertId}`} className="sr-only">
                        Engineering inspection note
                      </label>
                      <input
                        id={`ack-note-${alert.alertId}`}
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Enter engineering inspection note or corrective action taken…"
                        className="flex-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSubmitAcknowledge(alert)}
                        className="px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
                      >
                        {submitting ? 'Saving…' : 'Confirm Acknowledge'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

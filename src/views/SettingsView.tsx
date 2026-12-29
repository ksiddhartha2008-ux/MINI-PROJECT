import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Save, Search, ShieldCheck, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  ThresholdInputSchema,
  type AuditLogRecord,
  type CoilAssetRecord,
  type TelemetryFrame,
  type ThresholdConfigRecord,
  type UserRole,
} from '../shared/schemas';
import { syncThresholdsOnServer, updateUserRoleOnServer } from '../lib/api-client';
import {
  fetchAllUsersForAdmin,
  type AppUserProfile,
} from '../lib/firestore-service';
import {
  EASE_CALIBRATED,
  FadeShiftBlock,
  ScrollReveal,
} from '../components/MotionPrimitives';

interface SettingsViewProps {
  coil: CoilAssetRecord;
  thresholds: ThresholdConfigRecord;
  auditLogs: AuditLogRecord[];
  userRole: UserRole | 'guest';
  userUid: string | null;
  userEmail: string | null;
  onThresholdsApplied: (frame: TelemetryFrame) => void;
}

export function SettingsView({
  coil,
  thresholds,
  auditLogs,
  userRole,
  userUid,
  userEmail,
  onThresholdsApplied,
}: SettingsViewProps) {
  const { t } = useLanguage();
  const [early, setEarly] = useState(String(thresholds.earlyDegradation));
  const [moderate, setModerate] = useState(String(thresholds.moderate));
  const [critical, setCritical] = useState(String(thresholds.critical));
  const [lambda, setLambda] = useState(String(thresholds.ewmaLambda));
  const [windowSamples, setWindowSamples] = useState<512 | 1024 | 2048>(
    thresholds.windowSamples
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const [users, setUsers] = useState<AppUserProfile[]>([]);
  const [roleMsg, setRoleMsg] = useState<string | null>(null);
  const [auditSearch, setAuditSearch] = useState('');

  const canCalibrate = userRole === 'engineer' || userRole === 'admin';
  const isAdmin = userRole === 'admin';

  useEffect(() => {
    setEarly(String(thresholds.earlyDegradation));
    setModerate(String(thresholds.moderate));
    setCritical(String(thresholds.critical));
    setLambda(String(thresholds.ewmaLambda));
    setWindowSamples(thresholds.windowSamples);
    setFormError(null);
    setFormSuccess(null);
  }, [coil.coilId, thresholds]);

  useEffect(() => {
    if (!isAdmin) {
      setUsers([]);
      return;
    }
    fetchAllUsersForAdmin()
      .then(setUsers)
      .catch(() => setUsers([]));
  }, [isAdmin]);

  const filteredLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (log) =>
        log.actorEmail.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.targetId.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q)
    );
  }, [auditLogs, auditSearch]);

  async function handleSaveThresholds(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const parsed = ThresholdInputSchema.safeParse({
      coilId: coil.coilId,
      earlyDegradation: Number(early),
      moderate: Number(moderate),
      critical: Number(critical),
      ewmaLambda: Number(lambda),
      windowSamples,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Invalid threshold values.');
      return;
    }

    if (!canCalibrate || !userUid || !userEmail) {
      setFormError(t.settings.signInCalibrateError);
      return;
    }

    setSaving(true);
    try {
      const updatedFrame = await syncThresholdsOnServer(parsed.data);
      onThresholdsApplied(updatedFrame);
      setFormSuccess(t.settings.savedSuccess);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to update threshold calibration.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRoleChange(targetUid: string, newRole: UserRole) {
    if (!isAdmin || !userUid || !userEmail) return;
    if (targetUid === userUid) {
      setRoleMsg(t.settings.selfDemoteError);
      return;
    }
    setRoleMsg(null);
    try {
      await updateUserRoleOnServer(targetUid, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.uid === targetUid ? { ...u, role: newRole } : u))
      );
      setRoleMsg(t.settings.roleUpdatedMsg);
    } catch (err) {
      setRoleMsg(err instanceof Error ? err.message : 'Role update failed.');
    }
  }

  return (
    <FadeShiftBlock key={coil.coilId} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          {t.settings.title}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.settings.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Threshold Configuration Form */}
        <form
          onSubmit={handleSaveThresholds}
          className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.settings.thresholdsTitle} · {coil.name}
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {coil.coilId}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="thresh-early"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                {t.settings.earlyLabel}
              </label>
              <input
                id="thresh-early"
                type="number"
                step="0.01"
                value={early}
                onChange={(e) => setEarly(e.target.value)}
                className="w-full font-mono tabular-nums text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="thresh-moderate"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                {t.settings.moderateLabel}
              </label>
              <input
                id="thresh-moderate"
                type="number"
                step="0.01"
                value={moderate}
                onChange={(e) => setModerate(e.target.value)}
                className="w-full font-mono tabular-nums text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="thresh-critical"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                {t.settings.criticalLabel}
              </label>
              <input
                id="thresh-critical"
                type="number"
                step="0.01"
                value={critical}
                onChange={(e) => setCritical(e.target.value)}
                className="w-full font-mono tabular-nums text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="thresh-lambda"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                {t.settings.lambdaLabel}
              </label>
              <input
                id="thresh-lambda"
                type="number"
                step="0.01"
                value={lambda}
                onChange={(e) => setLambda(e.target.value)}
                className="w-full font-mono tabular-nums text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="thresh-window"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                {t.settings.windowLabel}
              </label>
              <select
                id="thresh-window"
                value={windowSamples}
                onChange={(e) => setWindowSamples(Number(e.target.value) as 512 | 1024 | 2048)}
                className="w-full font-mono text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-slate-900 dark:text-slate-100"
              >
                <option value={512}>512 samples (25.6 ms)</option>
                <option value={1024}>1024 samples (51.2 ms)</option>
                <option value={2048}>2048 samples (102.4 ms)</option>
              </select>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {formError && (
              <motion.p
                key="settings-err"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
                className="text-xs text-rose-600 dark:text-rose-400"
              >
                {formError}
              </motion.p>
            )}
            {formSuccess && (
              <motion.p
                key="settings-ok"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
                className="text-xs text-emerald-600 dark:text-emerald-400"
              >
                {formSuccess}
              </motion.p>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={saving}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? t.settings.saving : t.settings.saveThresholds}</span>
          </button>
        </form>

        {/* RBAC Role Governance */}
        <div className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.settings.rbacTitle}
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
              {t.settings.yourRolePrefix}:{' '}
              {userRole === 'guest' ? t.common.guest : t.settings.roles[userRole]}
            </span>
          </div>

          {!isAdmin ? (
            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-2 py-2">
              <p>{t.settings.rbacRestrictedInfo}</p>
              <p>{t.settings.rbacMatrixInfo}</p>
            </div>
          ) : users.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.settings.noUsersLoaded}
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              <AnimatePresence initial={false}>
                {roleMsg && (
                  <motion.p
                    key="role-msg"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
                    className="text-xs text-emerald-600 dark:text-emerald-400"
                  >
                    {roleMsg}
                  </motion.p>
                )}
              </AnimatePresence>
              {users.map((u) => (
                <div
                  key={u.uid}
                  className="flex items-center justify-between gap-3 py-2 border-b border-slate-200 dark:border-slate-800 last:border-0 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {u.displayName}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 truncate">{u.email}</div>
                  </div>
                  <label htmlFor={`role-select-${u.uid}`} className="sr-only">
                    Role for {u.email}
                  </label>
                  <select
                    id={`role-select-${u.uid}`}
                    value={u.role}
                    disabled={u.uid === userUid}
                    title={u.uid === userUid ? t.settings.selfRoleDisabledTitle : undefined}
                    onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 text-xs text-slate-900 dark:text-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="viewer">{t.settings.roles.viewer}</option>
                    <option value="engineer">{t.settings.roles.engineer}</option>
                    <option value="admin">{t.settings.roles.admin}</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Immutable Engineering Audit Log */}
      <ScrollReveal
        delay={0.05}
        className="card-interactive border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.settings.auditTitle}
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <label htmlFor="audit-search-input" className="sr-only">
              {t.settings.auditSearchPlaceholder}
            </label>
            <input
              id="audit-search-input"
              data-shortcut-search="true"
              type="search"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder={t.settings.auditSearchPlaceholder}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
        {filteredLogs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            {t.settings.noAuditLogs}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">{t.settings.colTime}</th>
                  <th className="py-2 pr-4 font-medium">{t.settings.colActor}</th>
                  <th className="py-2 pr-4 font-medium">{t.settings.colAction}</th>
                  <th className="py-2 pr-4 font-medium">{t.settings.colTarget}</th>
                  <th className="py-2 font-medium">{t.settings.colSummary}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.logId}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2 pr-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {(log.createdAtIso || '').replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="py-2 pr-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {log.actorEmail}
                    </td>
                    <td className="py-2 pr-4 font-mono text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-2 pr-4 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {log.targetId}
                    </td>
                    <td className="py-2 text-slate-700 dark:text-slate-300">{log.summary}</td>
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

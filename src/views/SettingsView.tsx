import { useEffect, useState, type FormEvent } from 'react';
import { Save, ShieldCheck, Users } from 'lucide-react';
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
      setFormError('Sign in with an Engineer or Admin account to save threshold changes.');
      return;
    }

    setSaving(true);
    try {
      const updatedFrame = await syncThresholdsOnServer(parsed.data);
      onThresholdsApplied(updatedFrame);
      setFormSuccess('Calibrated thresholds persisted to Firestore and synced to live DSP engine.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to update threshold calibration.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRoleChange(targetUid: string, newRole: UserRole) {
    if (!isAdmin || !userUid || !userEmail) return;
    if (targetUid === userUid) {
      setRoleMsg('Administrators cannot modify or demote their own role.');
      return;
    }
    setRoleMsg(null);
    try {
      await updateUserRoleOnServer(targetUid, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.uid === targetUid ? { ...u, role: newRole } : u))
      );
      setRoleMsg(`Stamped custom claim & updated role to ${newRole}.`);
    } catch (err) {
      setRoleMsg(err instanceof Error ? err.message : 'Role update failed.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Calibration Thresholds & Audit Governance
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Configure TCN-AE progressive severity bounds, manage RBAC permissions, and review immutable audit logs
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Threshold Configuration Form */}
        <form
          onSubmit={handleSaveThresholds}
          className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Severity Thresholds · {coil.name}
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
                Stage 1 Early (95th)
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
                Stage 2 Moderate (99th)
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
                Stage 3 Critical (EVT)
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
                EWMA Smoothing λ (0.05 – 0.50)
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
                TCN-AE Window Size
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

          {formError && <p className="text-xs text-rose-600 dark:text-rose-400">{formError}</p>}
          {formSuccess && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">{formSuccess}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving…' : 'Save & Sync Thresholds'}</span>
          </button>
        </form>

        {/* RBAC Role Governance */}
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Role-Based Access Control (RBAC)
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
              Your role: {userRole}
            </span>
          </div>

          {!isAdmin ? (
            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-2 py-2">
              <p>
                Team role assignment is restricted to verified <strong className="text-slate-700 dark:text-slate-200">Admin</strong> accounts.
              </p>
              <p>
                Viewers may inspect telemetry; Engineers may acknowledge alerts, inject fault scenarios, and calibrate coil thresholds; Admins govern operator permissions.
              </p>
            </div>
          ) : users.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No registered user profiles loaded yet.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {roleMsg && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">{roleMsg}</p>
              )}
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
                    title={u.uid === userUid ? 'Cannot modify your own Admin role' : undefined}
                    onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 text-xs text-slate-900 dark:text-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="viewer">Viewer</option>
                    <option value="engineer">Engineer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Immutable Engineering Audit Log */}
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
          Engineering & Security Audit Trail
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4 font-medium">Timestamp</th>
                <th className="py-2 pr-4 font-medium">Actor</th>
                <th className="py-2 pr-4 font-medium">Action</th>
                <th className="py-2 pr-4 font-medium">Target</th>
                <th className="py-2 font-medium">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {auditLogs.map((log) => (
                <tr key={log.logId}>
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
      </div>
    </div>
  );
}

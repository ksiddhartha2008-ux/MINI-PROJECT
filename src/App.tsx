import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  SEED_ALERTS,
  SEED_AUDIT_LOGS,
  SEED_COILS,
  SEED_THRESHOLDS,
} from './data/seedFleet';
import type {
  AuditLogRecord,
  CoilAssetRecord,
  FaultAlertRecord,
  ThresholdConfigRecord,
  UserRole,
} from './shared/schemas';
import { buildHistoricalSeries, type LongitudinalPoint } from './shared/dsp';
import { auth, googleAuthProvider, testFirestoreConnection } from './lib/firebase';
import {
  subscribeAuditLogs,
  subscribeCoilAssets,
  subscribeFaultAlerts,
  subscribeThresholdConfigs,
  syncUserProfile,
} from './lib/firestore-service';
import {
  fetchCoilsFromServer,
  fetchHistoryFromServer,
  seedFleetOnServer,
  useTelemetryWebSocket,
} from './lib/api-client';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar, type NavTab } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { OverviewView } from './views/OverviewView';

const LiveMonitoringView = lazy(() =>
  import('./views/LiveMonitoringView').then((m) => ({ default: m.LiveMonitoringView }))
);
const TrendsView = lazy(() =>
  import('./views/TrendsView').then((m) => ({ default: m.TrendsView }))
);
const AlertsView = lazy(() =>
  import('./views/AlertsView').then((m) => ({ default: m.AlertsView }))
);
const SettingsView = lazy(() =>
  import('./views/SettingsView').then((m) => ({ default: m.SettingsView }))
);

function CoilGuardWorkspace() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [selectedCoilId, setSelectedCoilId] = useState<string>(SEED_COILS[0].coilId);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [streamPaused, setStreamPaused] = useState(false);
  const [isDark, setIsDark] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [userUid, setUserUid] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | 'guest'>('guest');

  const [coils, setCoils] = useState<CoilAssetRecord[]>(SEED_COILS);
  const [alerts, setAlerts] = useState<FaultAlertRecord[]>(SEED_ALERTS);
  const [thresholdsMap, setThresholdsMap] =
    useState<Record<string, ThresholdConfigRecord>>(SEED_THRESHOLDS);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(SEED_AUDIT_LOGS);
  const [overviewHistory, setOverviewHistory] = useState<LongitudinalPoint[]>(() =>
    buildHistoricalSeries(SEED_COILS[0].coilId, '24H', SEED_COILS[0].latestHealthIndex)
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    let active = true;
    fetchCoilsFromServer()
      .then((res) => {
        if (active && res.coils.length > 0) {
          setCoils(res.coils);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUserUid(null);
        setUserEmail(null);
        setUserRole('guest');
        setCoils(SEED_COILS);
        setAlerts(SEED_ALERTS);
        setThresholdsMap(SEED_THRESHOLDS);
        setAuditLogs(SEED_AUDIT_LOGS);
        setAuthReady(true);
        return;
      }

      try {
        const profile = await syncUserProfile(fbUser);
        setUserUid(profile.uid);
        setUserEmail(profile.email);
        setUserRole(profile.role);
        if (profile.role === 'engineer' || profile.role === 'admin') {
          await seedFleetOnServer().catch(() => undefined);
        }
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to sync user profile.');
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!authReady || !userUid) return;

    const unsubCoils = subscribeCoilAssets((data) => {
      if (data.length > 0) setCoils(data);
    });
    const unsubAlerts = subscribeFaultAlerts((data) => {
      if (data.length > 0) setAlerts(data);
    });
    const unsubThresholds = subscribeThresholdConfigs((map) => {
      if (Object.keys(map).length > 0) setThresholdsMap((prev) => ({ ...prev, ...map }));
    });
    const unsubLogs =
      userRole === 'engineer' || userRole === 'admin'
        ? subscribeAuditLogs((logs) => {
            if (logs.length > 0) setAuditLogs(logs);
          })
        : () => {};

    return () => {
      unsubCoils();
      unsubAlerts();
      unsubThresholds();
      unsubLogs();
    };
  }, [authReady, userUid, userRole]);

  const { frame, connected, error: wsError, setFrame } = useTelemetryWebSocket(
    selectedCoilId,
    streamPaused,
    Boolean(userUid)
  );

  // Reflect live WebSocket telemetry metrics onto active coil summary
  const mergedCoils = useMemo(() => {
    if (!frame) return coils;
    return coils.map((c) =>
      c.coilId === frame.coilId
        ? {
            ...c,
            status: frame.metrics.severity,
            latestHealthIndex: frame.metrics.healthIndex,
            latestResidual: frame.metrics.ewmaResidual,
          }
        : c
    );
  }, [coils, frame]);

  const activeCoil = useMemo(
    () => mergedCoils.find((c) => c.coilId === selectedCoilId) ?? mergedCoils[0] ?? SEED_COILS[0],
    [mergedCoils, selectedCoilId]
  );

  const activeThresholds = useMemo(
    () =>
      thresholdsMap[activeCoil.coilId] ??
      SEED_THRESHOLDS[activeCoil.coilId] ??
      SEED_THRESHOLDS['bay-01-3t-neuro'],
    [thresholdsMap, activeCoil.coilId]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchHistoryFromServer(activeCoil.coilId, '24H', controller.signal)
      .then((res) => {
        if (!controller.signal.aborted && res.series.length > 0) {
          setOverviewHistory(res.series);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setOverviewHistory(
            buildHistoricalSeries(activeCoil.coilId, '24H', activeCoil.latestHealthIndex)
          );
        }
      });
    return () => {
      controller.abort();
    };
  }, [activeCoil.coilId]);

  const openAlertCount = useMemo(
    () => alerts.filter((a) => !a.acknowledged).length,
    [alerts]
  );

  const handleAlertAcknowledged = useCallback(
    (alertId: string, note: string, actorUid: string) => {
      setAlerts((prev) =>
        prev.map((a) =>
          a.alertId === alertId
            ? { ...a, acknowledged: true, acknowledgedNote: note, acknowledgedByUid: actorUid }
            : a
        )
      );
    },
    []
  );

  async function handleSignIn() {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signOut(auth);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-out failed.');
    } finally {
      setAuthBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#07090E] text-slate-900 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        coils={mergedCoils}
        selectedCoilId={activeCoil.coilId}
        onSelectCoil={setSelectedCoilId}
        openAlertCount={openAlertCount}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        userRole={userRole}
        userEmail={userEmail}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          coils={mergedCoils}
          selectedCoilId={activeCoil.coilId}
          onSelectCoil={setSelectedCoilId}
          wsConnected={connected}
          authenticated={Boolean(userUid)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          userEmail={userEmail}
          userRole={userRole}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          authBusy={authBusy}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto space-y-4">
          {authError && (
            <div className="border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs rounded-md px-4 py-2.5 flex items-center justify-between gap-4">
              <span>{authError}</span>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="underline shrink-0"
              >
                {t.common.dismiss}
              </button>
            </div>
          )}

          {wsError && !connected && (
            <div className="border border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs rounded-md px-4 py-2">
              {wsError}
            </div>
          )}

          <Suspense
            fallback={
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4" aria-busy="true">
                <div className="h-28 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] animate-pulse" />
                <div className="h-28 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] animate-pulse" />
                <div className="h-28 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] animate-pulse" />
                <div className="h-28 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] animate-pulse" />
              </div>
            }
          >
            {activeTab === 'overview' && (
              <OverviewView
                coil={activeCoil}
                frame={frame}
                history={overviewHistory}
                alerts={alerts}
                isDark={isDark}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'live' && (
              <LiveMonitoringView
                coil={activeCoil}
                frame={frame}
                paused={streamPaused}
                onTogglePause={() => setStreamPaused((p) => !p)}
                onFrameUpdated={(updated) => setFrame(updated)}
                isDark={isDark}
                userRole={userRole}
                userUid={userUid}
                userEmail={userEmail}
              />
            )}

            {activeTab === 'trends' && (
              <TrendsView
                coil={activeCoil}
                frame={frame}
                thresholds={activeThresholds}
                isDark={isDark}
                userRole={userRole}
                userUid={userUid}
                userEmail={userEmail}
              />
            )}

            {activeTab === 'alerts' && (
              <AlertsView
                alerts={alerts}
                coils={mergedCoils}
                userRole={userRole}
                userUid={userUid}
                userEmail={userEmail}
                onAlertAcknowledged={handleAlertAcknowledged}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                coil={activeCoil}
                thresholds={activeThresholds}
                auditLogs={auditLogs}
                userRole={userRole}
                userUid={userUid}
                userEmail={userEmail}
                onThresholdsApplied={(updated) => setFrame(updated)}
              />
            )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ErrorBoundary>
        <CoilGuardWorkspace />
      </ErrorBoundary>
    </LanguageProvider>
  );
}

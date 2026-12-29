import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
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
  TelemetryFrame,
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
import {
  EASE_CALIBRATED,
  PAGE_SHIFT_VARIANTS,
  ScrollToTopButton,
} from './components/MotionPrimitives';
import { NAV_ORDER, Sidebar, type NavTab } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { OverviewView } from './views/OverviewView';

const loadLiveMonitoring = () => import('./views/LiveMonitoringView');
const loadTrends = () => import('./views/TrendsView');
const loadAlerts = () => import('./views/AlertsView');
const loadSettings = () => import('./views/SettingsView');

const LiveMonitoringView = lazy(() =>
  loadLiveMonitoring().then((m) => ({ default: m.LiveMonitoringView }))
);
const TrendsView = lazy(() => loadTrends().then((m) => ({ default: m.TrendsView })));
const AlertsView = lazy(() => loadAlerts().then((m) => ({ default: m.AlertsView })));
const SettingsView = lazy(() => loadSettings().then((m) => ({ default: m.SettingsView })));

function CoilGuardWorkspace() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [tabDirection, setTabDirection] = useState<number>(1);
  const prevTabRef = useRef<NavTab>('overview');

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

  // Preload lazy route chunks during browser idle time for zero-flash ColorOS tab transitions
  useEffect(() => {
    const prefetch = () => {
      void loadLiveMonitoring();
      void loadTrends();
      void loadAlerts();
      void loadSettings();
    };
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number })
      .requestIdleCallback;
    if (ric) {
      const id = ric(prefetch);
      return () => {
        (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(prefetch, 600);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSelectTab = useCallback((nextTab: NavTab) => {
    const prevIdx = NAV_ORDER.indexOf(prevTabRef.current);
    const nextIdx = NAV_ORDER.indexOf(nextTab);
    if (nextIdx !== prevIdx) {
      setTabDirection(nextIdx > prevIdx ? 1 : -1);
      prevTabRef.current = nextTab;
    }
    setActiveTab(nextTab);
  }, []);

  const handleSelectCoil = useCallback((coilId: string) => {
    setSelectedCoilId(coilId);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setIsDark((d) => !d);
  }, []);

  const handleTogglePause = useCallback(() => {
    setStreamPaused((p) => !p);
  }, []);

  const handleOpenMobileNav = useCallback(() => {
    setMobileNavOpen(true);
  }, []);

  const handleCloseMobileNav = useCallback(() => {
    setMobileNavOpen(false);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Smooth scroll to top when switching tabs
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // Global keyboard shortcuts: 1-5 switch views, Space pauses/resumes live stream, / focuses search
  useEffect(() => {
    const TAB_KEYS: Record<string, NavTab> = {
      '1': 'overview',
      '2': 'live',
      '3': 'trends',
      '4': 'alerts',
      '5': 'settings',
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      const isEditing =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(target?.isContentEditable);
      if (isEditing) return;

      const mappedTab = TAB_KEYS[event.key];
      if (mappedTab) {
        event.preventDefault();
        handleSelectTab(mappedTab);
        return;
      }

      if (event.key === ' ' && activeTab === 'live') {
        event.preventDefault();
        setStreamPaused((p) => !p);
        return;
      }

      if (event.key === '/' && (activeTab === 'alerts' || activeTab === 'settings')) {
        const searchEl = document.querySelector<HTMLInputElement>(
          'input[type="search"], input[data-shortcut-search="true"]'
        );
        if (searchEl) {
          event.preventDefault();
          searchEl.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, handleSelectTab]);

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

    return () => {
      unsubCoils();
      unsubAlerts();
      unsubThresholds();
    };
  }, [authReady, userUid]);

  // Only stream auditLogs when an engineer/admin opens the Settings tab
  useEffect(() => {
    if (!authReady || !userUid || activeTab !== 'settings') return;
    if (userRole !== 'engineer' && userRole !== 'admin') return;

    const unsubLogs = subscribeAuditLogs((logs) => {
      if (logs.length > 0) setAuditLogs(logs);
    });
    return () => {
      unsubLogs();
    };
  }, [authReady, userUid, userRole, activeTab]);

  const { frame, connected, error: wsError, setFrame } = useTelemetryWebSocket(
    selectedCoilId,
    streamPaused,
    Boolean(userUid)
  );

  const handleFrameUpdated = useCallback(
    (updated: TelemetryFrame) => {
      setFrame(updated);
    },
    [setFrame]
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

  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signOut(auth);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-out failed.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex luminous-canvas text-slate-900 dark:text-slate-100">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          coils={mergedCoils}
          selectedCoilId={activeCoil.coilId}
          onSelectCoil={handleSelectCoil}
          openAlertCount={openAlertCount}
          mobileOpen={mobileNavOpen}
          onCloseMobile={handleCloseMobileNav}
          userRole={userRole}
          userEmail={userEmail}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <TopBar
            activeTab={activeTab}
            coils={mergedCoils}
            selectedCoilId={activeCoil.coilId}
            onSelectCoil={handleSelectCoil}
            wsConnected={connected}
            authenticated={Boolean(userUid)}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            onOpenMobileNav={handleOpenMobileNav}
            userEmail={userEmail}
            userRole={userRole}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            authBusy={authBusy}
          />

          <main className="flex-1 p-4 lg:p-7 max-w-[1440px] w-full mx-auto space-y-5 overflow-x-clip">
            <AnimatePresence initial={false}>
              {authError && (
                <motion.div
                  key="auth-error"
                  initial={{ opacity: 0, y: -10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.985 }}
                  transition={{ duration: 0.24, ease: EASE_CALIBRATED }}
                  className="luminous-panel border-rose-500/35 bg-rose-50/85 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 text-xs rounded-2xl px-4 py-3 flex items-center justify-between gap-4"
                >
                  <span>{authError}</span>
                  <button
                    type="button"
                    onClick={() => setAuthError(null)}
                    className="btn-tactile underline shrink-0 font-medium"
                  >
                    {t.common.dismiss}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence initial={false}>
              {wsError && !connected && (
                <motion.div
                  key="ws-error"
                  initial={{ opacity: 0, y: -10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.985 }}
                  transition={{ duration: 0.24, ease: EASE_CALIBRATED }}
                  className="luminous-panel border-amber-500/35 bg-amber-50/85 dark:bg-amber-950/35 text-amber-800 dark:text-amber-300 text-xs rounded-2xl px-4 py-2.5"
                >
                  {wsError}
                </motion.div>
              )}
            </AnimatePresence>

            <Suspense
              fallback={
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4" aria-busy="true">
                  <div className="h-28 rounded-[20px] luminous-panel animate-pulse" />
                  <div className="h-28 rounded-[20px] luminous-panel animate-pulse" />
                  <div className="h-28 rounded-[20px] luminous-panel animate-pulse" />
                  <div className="h-28 rounded-[20px] luminous-panel animate-pulse" />
                </div>
              }
            >
              <AnimatePresence mode="wait" custom={tabDirection} initial={false}>
                <motion.div
                  key={activeTab}
                  custom={tabDirection}
                  variants={PAGE_SHIFT_VARIANTS}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: EASE_CALIBRATED }}
                  className="w-full"
                >
                  {activeTab === 'overview' && (
                    <OverviewView
                      coil={activeCoil}
                      frame={frame}
                      history={overviewHistory}
                      alerts={alerts}
                      isDark={isDark}
                      onNavigate={handleSelectTab}
                    />
                  )}

                  {activeTab === 'live' && (
                    <LiveMonitoringView
                      coil={activeCoil}
                      frame={frame}
                      paused={streamPaused}
                      onTogglePause={handleTogglePause}
                      onFrameUpdated={handleFrameUpdated}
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
                      onThresholdsApplied={handleFrameUpdated}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </Suspense>
          </main>
        </div>

        <ScrollToTopButton />
      </div>
    </MotionConfig>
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

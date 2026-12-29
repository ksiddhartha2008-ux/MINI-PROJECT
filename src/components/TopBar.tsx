import { LogIn, LogOut, Menu, Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import type { CoilAssetRecord, UserRole } from '../shared/schemas';
import { EASE_CALIBRATED, ScrollProgressBar } from './MotionPrimitives';
import type { NavTab } from './Sidebar';

interface TopBarProps {
  activeTab: NavTab;
  coils: CoilAssetRecord[];
  selectedCoilId: string;
  onSelectCoil: (coilId: string) => void;
  wsConnected: boolean;
  authenticated: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileNav: () => void;
  userEmail: string | null;
  userRole: UserRole | 'guest';
  onSignIn: () => void;
  onSignOut: () => void;
  authBusy: boolean;
}

export function TopBar({
  activeTab,
  coils,
  selectedCoilId,
  onSelectCoil,
  wsConnected,
  authenticated,
  isDark,
  onToggleTheme,
  onOpenMobileNav,
  userEmail,
  userRole,
  onSignIn,
  onSignOut,
  authBusy,
}: TopBarProps) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0B0F17]/90 backdrop-blur-md shrink-0 transition-colors duration-200">
      <div className="h-14 px-4 lg:px-6 flex items-center justify-between gap-4">
        {/* Zone 1: Mobile Menu + Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label={t.sidebar.openNav}
            className="lg:hidden btn-tactile p-2 -ml-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 text-sm min-w-0 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h1
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
                className="font-semibold text-slate-900 dark:text-slate-100 truncate"
              >
                {t.tabTitles[activeTab]}
              </motion.h1>
            </AnimatePresence>
          </div>
        </div>

        {/* Zone 2: Active Scanner Context & Live Telemetry State */}
        <div className="hidden md:flex items-center gap-4">
          <label htmlFor="topbar-coil-select" className="sr-only">
            {t.topbar.activeScanner}
          </label>
          <select
            id="topbar-coil-select"
            value={selectedCoilId}
            onChange={(e) => onSelectCoil(e.target.value)}
            className="text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-1.5 text-slate-800 dark:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            {coils.map((coil) => (
              <option key={coil.coilId} value={coil.coilId}>
                {coil.name}
              </option>
            ))}
          </select>

          <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0">
            {wsConnected && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
            )}
            <span>
              {wsConnected
                ? t.topbar.wsLive
                : authenticated
                ? t.topbar.wsReconnecting
                : t.topbar.wsPreview}
            </span>
          </span>
        </div>

        {/* Zone 3: Theme Toggle & Primary Auth Control */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.topbar.lightMode : t.topbar.darkMode}
            className="btn-tactile relative p-2 w-8 h-8 flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors overflow-hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? 'sun' : 'moon'}
                initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
                transition={{ duration: 0.2, ease: EASE_CALIBRATED }}
                className="flex items-center justify-center"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </motion.span>
            </AnimatePresence>
          </button>

          {userEmail ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authBusy}
              className="btn-tactile inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span className="capitalize text-cyan-600 dark:text-cyan-400">
                {userRole === 'guest' ? t.common.guest : t.settings.roles[userRole]}
              </span>
              <span className="hidden sm:inline max-w-[140px] truncate">{userEmail}</span>
              <LogOut className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authBusy}
              className="btn-tactile inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="sm:hidden">
                {authBusy ? t.topbar.signingIn : t.topbar.signInShort}
              </span>
              <span className="hidden sm:inline">
                {authBusy ? t.topbar.signingIn : t.topbar.signIn}
              </span>
            </button>
          )}
        </div>
      </div>
      <ScrollProgressBar />
    </header>
  );
}

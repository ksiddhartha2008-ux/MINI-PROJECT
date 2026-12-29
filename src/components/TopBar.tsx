import { memo, useEffect, useState } from 'react';
import { LogIn, LogOut, Menu, Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import type { CoilAssetRecord, UserRole } from '../shared/schemas';
import { EASE_CALIBRATED, SPRING_TACTILE, ScrollProgressBar } from './MotionPrimitives';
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

export const TopBar = memo(function TopBar({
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 12);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 border-b luminous-chrome shrink-0 ${
        scrolled ? 'shadow-[0_10px_28px_-18px_rgba(15,23,42,0.22)] dark:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.65)]' : ''
      }`}
    >
      <div
        className={`px-4 lg:px-6 flex items-center justify-between gap-4 transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled ? 'h-13' : 'h-15'
        }`}
      >
        {/* Zone 1: Mobile Menu + Fluid Breadcrumb Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label={t.sidebar.openNav}
            className="lg:hidden btn-tactile p-2 -ml-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/60"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 text-sm min-w-0 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h1
                key={activeTab}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.22, ease: EASE_CALIBRATED }}
                className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white truncate"
              >
                {t.tabTitles[activeTab]}
              </motion.h1>
            </AnimatePresence>
          </div>
        </div>

        {/* Zone 2: Active Scanner Context & Fluid Connection State */}
        <div className="hidden md:flex items-center gap-4">
          <label htmlFor="topbar-coil-select" className="sr-only">
            {t.topbar.activeScanner}
          </label>
          <select
            id="topbar-coil-select"
            value={selectedCoilId}
            onChange={(e) => onSelectCoil(e.target.value)}
            className="text-xs font-medium bg-white/75 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-3 py-1.5 text-slate-800 dark:text-slate-100"
          >
            {coils.map((coil) => (
              <option key={coil.coilId} value={coil.coilId}>
                {coil.name}
              </option>
            ))}
          </select>

          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={wsConnected ? 'ws-live' : authenticated ? 'ws-retry' : 'ws-preview'}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_CALIBRATED }}
              className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0"
            >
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
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Zone 3: Fluid Theme Toggle & Primary Auth Control */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.topbar.lightMode : t.topbar.darkMode}
            className="btn-tactile relative p-2 w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 overflow-hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? 'sun' : 'moon'}
                initial={{ opacity: 0, rotate: -75, scale: 0.65 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 75, scale: 0.65 }}
                transition={SPRING_TACTILE}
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
              className="btn-tactile inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/75 dark:bg-slate-900/65 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80 whitespace-nowrap shrink-0"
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
              className="btn-primary-fluid inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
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
});

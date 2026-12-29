import { memo } from 'react';
import {
  Activity,
  Bell,
  Languages,
  LayoutDashboard,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_LABELS, type AppLanguage } from '../i18n/translations';
import type { CoilAssetRecord, UserRole } from '../shared/schemas';
import { EASE_CALIBRATED, SPRING_FLUID, SPRING_TACTILE } from './MotionPrimitives';
import { SeverityIndicator } from './SeverityIndicator';

export type NavTab = 'overview' | 'live' | 'trends' | 'alerts' | 'settings';

export const NAV_ORDER: NavTab[] = ['overview', 'live', 'trends', 'alerts', 'settings'];

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  coils: CoilAssetRecord[];
  selectedCoilId: string;
  onSelectCoil: (coilId: string) => void;
  openAlertCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  userRole: UserRole | 'guest';
  userEmail: string | null;
}

const NAV_IDS: { id: NavTab; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', icon: LayoutDashboard },
  { id: 'live', icon: Activity },
  { id: 'trends', icon: TrendingUp },
  { id: 'alerts', icon: Bell },
  { id: 'settings', icon: SlidersHorizontal },
];

const LANGUAGES: AppLanguage[] = ['en', 'hi', 'te', 'ta', 'es'];

export const Sidebar = memo(function Sidebar({
  activeTab,
  onSelectTab,
  coils,
  selectedCoilId,
  onSelectCoil,
  openAlertCount,
  mobileOpen,
  onCloseMobile,
  userRole,
  userEmail,
}: SidebarProps) {
  const { language, setLanguage, t } = useLanguage();

  const renderSidebarBody = (scope: 'desktop' | 'mobile') => (
    <div className="flex flex-col h-full w-[272px] luminous-chrome border-r">
      <div className="px-5 py-5 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between">
        <div>
          <span className="text-[17px] font-bold tracking-tight text-slate-900 dark:text-white block">
            CoilGuard
          </span>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t.brandSubtitle}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.sidebar.closeNav}
          className="lg:hidden btn-tactile p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="px-3 py-4 space-y-1" aria-label="Primary navigation">
        {NAV_IDS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`group relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13px] font-medium whitespace-nowrap transition-colors duration-200 ${
                isActive
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/45 dark:hover:bg-slate-800/45 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={`sidebar-nav-indicator-${scope}`}
                  transition={SPRING_TACTILE}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl fluid-segment-thumb"
                />
              )}
              <span className="relative z-10 flex items-center gap-3 truncate">
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 transition-all duration-200 group-hover:scale-105 ${
                    isActive
                      ? 'text-cyan-600 dark:text-cyan-400'
                      : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                  }`}
                />
                <span className="truncate">{t.nav[item.id]}</span>
              </span>
              {item.id === 'alerts' && openAlertCount > 0 && (
                <span className="relative z-10 text-xs font-mono tabular-nums font-semibold text-rose-600 dark:text-rose-400">
                  {openAlertCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-3.5 py-3 border-t border-slate-200/70 dark:border-slate-800/70 flex-1 overflow-y-auto">
        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 px-1 mb-2.5">
          {t.sidebar.monitoredScanners} ({coils.length})
        </div>
        <div className="space-y-2">
          {coils.map((coil) => {
            const active = coil.coilId === selectedCoilId;
            return (
              <button
                key={coil.coilId}
                type="button"
                onClick={() => {
                  onSelectCoil(coil.coilId);
                  onCloseMobile();
                }}
                className={`relative w-full text-left p-3 rounded-2xl border transition-all duration-200 ${
                  active
                    ? 'border-transparent'
                    : 'border-slate-200/70 dark:border-slate-800/70 hover:bg-slate-200/35 dark:hover:bg-slate-800/35'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`sidebar-coil-indicator-${scope}`}
                    transition={SPRING_FLUID}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl border border-cyan-500/55 bg-cyan-500/10 dark:bg-cyan-400/10 shadow-[0_6px_20px_-10px_rgba(6,182,212,0.45),inset_0_1px_0_rgba(255,255,255,0.18)]"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {coil.name}
                  </span>
                  <span className="text-xs font-mono tabular-nums font-medium text-slate-700 dark:text-slate-200 shrink-0">
                    {coil.latestHealthIndex.toFixed(3)}
                  </span>
                </div>
                <div className="relative z-10 flex items-center justify-between gap-2 mt-1.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {coil.fieldStrengthTesla.toFixed(1)}T · {coil.coilId}
                  </span>
                  <SeverityIndicator severity={coil.status} compact />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Language Switcher */}
      <div className="px-4 py-3.5 border-t border-slate-200/70 dark:border-slate-800/70 space-y-2">
        <label
          htmlFor={`sidebar-language-select-${scope}`}
          className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400"
        >
          <Languages className="w-3.5 h-3.5 shrink-0" />
          <span>{t.sidebar.language}</span>
        </label>
        <select
          id={`sidebar-language-select-${scope}`}
          data-testid={scope === 'desktop' ? 'language-select' : 'language-select-mobile'}
          value={language}
          onChange={(e) => setLanguage(e.target.value as AppLanguage)}
          className="w-full text-xs font-medium bg-white/75 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {LANGUAGE_LABELS[lang].native} ({LANGUAGE_LABELS[lang].name})
            </option>
          ))}
        </select>
      </div>

      <div className="px-4 py-3.5 border-t border-slate-200/70 dark:border-slate-800/70 text-xs">
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          {t.sidebar.sessionAccess}
        </div>
        <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 capitalize truncate">
          {userRole === 'guest'
            ? t.sidebar.readOnlyPreview
            : `${t.settings.roles[userRole]} · ${userEmail ?? ''}`}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen z-20">
        {renderSidebarBody('desktop')}
      </aside>
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: EASE_CALIBRATED }}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: -272, opacity: 0.85 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -272, opacity: 0.85 }}
              transition={SPRING_FLUID}
              className="relative z-10 h-full shadow-2xl"
            >
              {renderSidebarBody('mobile')}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
});

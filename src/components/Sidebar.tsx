import {
  Activity,
  Bell,
  Languages,
  LayoutDashboard,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_LABELS, type AppLanguage } from '../i18n/translations';
import type { CoilAssetRecord, UserRole } from '../shared/schemas';
import { SeverityIndicator } from './SeverityIndicator';

export type NavTab = 'overview' | 'live' | 'trends' | 'alerts' | 'settings';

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

const LANGUAGES: AppLanguage[] = ['en', 'hi', 'te'];

export function Sidebar({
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

  const sidebarBody = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0B0F17] border-r border-slate-200 dark:border-slate-800 w-64">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 block">
            CoilGuard
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {t.brandSubtitle}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.sidebar.closeNav}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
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
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.nav[item.id]}</span>
              </span>
              {item.id === 'alerts' && openAlertCount > 0 && (
                <span className="text-xs font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold">
                  {openAlertCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex-1 overflow-y-auto">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
          {t.sidebar.monitoredScanners} ({coils.length})
        </div>
        <div className="space-y-1.5">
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
                className={`w-full text-left p-2.5 rounded-md border transition-colors ${
                  active
                    ? 'border-cyan-500/60 bg-cyan-50/50 dark:bg-cyan-950/20'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {coil.name}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 shrink-0">
                    {coil.latestHealthIndex.toFixed(3)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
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
      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Languages className="w-3.5 h-3.5 shrink-0" />
          <span>{t.sidebar.language}</span>
        </div>
        <div
          className="grid grid-cols-3 gap-1 p-1 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          role="group"
          aria-label={t.sidebar.language}
        >
          {LANGUAGES.map((lang) => {
            const active = language === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                aria-pressed={active}
                data-testid={`lang-btn-${lang}`}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {LANGUAGE_LABELS[lang].native}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 text-xs">
        <div className="text-slate-500 dark:text-slate-400">{t.sidebar.sessionAccess}</div>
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
      <aside className="hidden lg:block shrink-0">{sidebarBody}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}

import { memo } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import type { SeverityStage } from '../shared/schemas';

const SEVERITY_META: Record<
  SeverityStage,
  { glyph: string; className: string }
> = {
  healthy: {
    glyph: '●',
    className: 'text-emerald-600 dark:text-emerald-400',
  },
  early_degradation: {
    glyph: '▲',
    className: 'text-amber-600 dark:text-amber-400',
  },
  moderate: {
    glyph: '◆',
    className: 'text-orange-600 dark:text-orange-400',
  },
  critical: {
    glyph: '✖',
    className: 'text-rose-600 dark:text-rose-400',
  },
};

export const SeverityIndicator = memo(function SeverityIndicator({
  severity,
  compact = false,
}: {
  severity: SeverityStage;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const meta = SEVERITY_META[severity] ?? SEVERITY_META.healthy;
  const label =
    compact && severity === 'early_degradation'
      ? t.severity.early_compact
      : t.severity[severity] ?? t.severity.healthy;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${meta.className}`}
    >
      <span aria-hidden="true" className="text-[11px] leading-none">
        {meta.glyph}
      </span>
      <span>{label}</span>
    </span>
  );
});

export function formatFaultModeLabel(
  mode: string,
  faultModes?: {
    epoxies_delamination: string;
    turn_to_turn_short: string;
    coolant_cavitation: string;
    lorentz_fatigue: string;
    residual_drift: string;
    healthy: string;
  }
): string {
  if (faultModes) {
    switch (mode) {
      case 'epoxies_delamination':
        return faultModes.epoxies_delamination;
      case 'turn_to_turn_short':
        return faultModes.turn_to_turn_short;
      case 'coolant_cavitation':
        return faultModes.coolant_cavitation;
      case 'lorentz_fatigue':
        return faultModes.lorentz_fatigue;
      case 'residual_drift':
        return faultModes.residual_drift;
      case 'healthy':
        return faultModes.healthy;
    }
  }
  switch (mode) {
    case 'epoxies_delamination':
      return 'Epoxy Delamination';
    case 'turn_to_turn_short':
      return 'Turn-to-Turn Short';
    case 'coolant_cavitation':
      return 'Coolant Cavitation';
    case 'lorentz_fatigue':
      return 'Lorentz Fatigue';
    case 'residual_drift':
      return 'Residual Drift';
    case 'healthy':
      return 'Nominal Baseline';
    default:
      return mode;
  }
}

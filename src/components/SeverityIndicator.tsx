import type { SeverityStage } from '../shared/schemas';

const SEVERITY_META: Record<
  SeverityStage,
  { label: string; glyph: string; className: string }
> = {
  healthy: {
    label: 'Healthy',
    glyph: '●',
    className: 'text-emerald-600 dark:text-emerald-400',
  },
  early_degradation: {
    label: 'Early Degradation',
    glyph: '▲',
    className: 'text-amber-600 dark:text-amber-400',
  },
  moderate: {
    label: 'Moderate',
    glyph: '◆',
    className: 'text-orange-600 dark:text-orange-400',
  },
  critical: {
    label: 'Critical',
    glyph: '✖',
    className: 'text-rose-600 dark:text-rose-400',
  },
};

export function SeverityIndicator({
  severity,
  compact = false,
}: {
  severity: SeverityStage;
  compact?: boolean;
}) {
  const meta = SEVERITY_META[severity] ?? SEVERITY_META.healthy;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${meta.className}`}
    >
      <span aria-hidden="true" className="text-[11px] leading-none">
        {meta.glyph}
      </span>
      <span>{compact && severity === 'early_degradation' ? 'Early' : meta.label}</span>
    </span>
  );
}

export function formatFaultModeLabel(mode: string): string {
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

import { memo } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import type { CoilAxis, SeverityStage } from '../shared/schemas';

interface CoilAssemblySchematicProps {
  coilName: string;
  fieldStrengthTesla: number;
  activeAxis: CoilAxis;
  severity: SeverityStage;
  rmsX: number;
  rmsY: number;
  rmsZ: number;
  fbgStrainMicro: number;
  coolantDeltaC: number;
}

function axisStroke(axis: 'X' | 'Y' | 'Z', activeAxis: CoilAxis, severity: SeverityStage): string {
  const isTargeted = activeAxis === 'MULTI' || activeAxis === axis;
  if (!isTargeted || severity === 'healthy') return '#06B6D4';
  if (severity === 'early_degradation') return '#F59E0B';
  if (severity === 'moderate') return '#F97316';
  return '#EF4444';
}

export const CoilAssemblySchematic = memo(function CoilAssemblySchematic({
  coilName,
  fieldStrengthTesla,
  activeAxis,
  severity,
  rmsX,
  rmsY,
  rmsZ,
  fbgStrainMicro,
  coolantDeltaC,
}: CoilAssemblySchematicProps) {
  const { t } = useLanguage();
  const xColor = axisStroke('X', activeAxis, severity);
  const yColor = axisStroke('Y', activeAxis, severity);
  const zColor = axisStroke('Z', activeAxis, severity);

  return (
    <div
      className="luminous-panel card-interactive flex flex-col justify-between h-full rounded-[20px] p-5"
      data-testid="coil-schematic"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.schematic.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {coilName} · <span className="whitespace-nowrap">B₀ = {fieldStrengthTesla.toFixed(1)} T</span> ·{' '}
            <span className="whitespace-nowrap">F = J × B₀</span>
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
          {t.schematic.activePrefix}: {activeAxis}
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center py-2">
        <svg
          viewBox="0 0 360 210"
          className="w-full max-w-[340px] h-auto"
          role="img"
          aria-label={`${t.schematic.ariaPrefix} ${coilName}`}
        >
          {/* Outer cryostat bore housing */}
          <circle
            cx="140"
            cy="105"
            r="84"
            fill="none"
            className="stroke-slate-300 dark:stroke-slate-700"
            strokeWidth="2"
          />
          <circle
            cx="140"
            cy="105"
            r="72"
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="1"
            strokeDasharray="4 3"
          />

          {/* Z-axis solenoidal rings */}
          <circle
            cx="140"
            cy="105"
            r="60"
            fill="none"
            stroke={zColor}
            strokeWidth="3"
            strokeOpacity="0.85"
            className="transition-[stroke] duration-300"
          />

          {/* X-axis Golay saddle arcs */}
          <path
            d="M 96 68 A 56 56 0 0 1 184 68"
            fill="none"
            stroke={xColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            className="transition-[stroke] duration-300"
          />
          <path
            d="M 96 142 A 56 56 0 0 0 184 142"
            fill="none"
            stroke={xColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            className="transition-[stroke] duration-300"
          />

          {/* Y-axis saddle arcs */}
          <path
            d="M 92 78 A 52 52 0 0 0 92 132"
            fill="none"
            stroke={yColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            className="transition-[stroke] duration-300"
          />
          <path
            d="M 188 78 A 52 52 0 0 1 188 132"
            fill="none"
            stroke={yColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            className="transition-[stroke] duration-300"
          />

          {/* Patient bore center */}
          <circle
            cx="140"
            cy="105"
            r="32"
            fill="none"
            className="stroke-slate-300 dark:stroke-slate-700"
            strokeWidth="1.5"
          />
          <text
            x="140"
            y="102"
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
          >
            {t.schematic.bore}
          </text>
          <text
            x="140"
            y="116"
            textAnchor="middle"
            className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono font-semibold"
          >
            60 cm
          </text>

          {/* FBG Optical Sensor Nodes */}
          <circle cx="140" cy="45" r="4" fill={xColor} className="transition-[fill] duration-300" />
          <circle cx="200" cy="105" r="4" fill={yColor} className="transition-[fill] duration-300" />
          <circle cx="140" cy="165" r="4" fill={zColor} className="transition-[fill] duration-300" />

          {/* Right telemetry callout column */}
          <line x1="202" y1="54" x2="238" y2="54" stroke={xColor} strokeWidth="1" className="transition-[stroke] duration-300" />
          <text x="244" y="51" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
            {t.schematic.xSaddle}
          </text>
          <text
            x="244"
            y="65"
            className="fill-slate-900 dark:fill-slate-100 text-[11px] font-mono font-semibold tabular-nums"
          >
            {rmsX.toFixed(2)} m/s²
          </text>

          <line x1="204" y1="105" x2="238" y2="105" stroke={yColor} strokeWidth="1" className="transition-[stroke] duration-300" />
          <text x="244" y="102" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
            {t.schematic.ySaddle}
          </text>
          <text
            x="244"
            y="116"
            className="fill-slate-900 dark:fill-slate-100 text-[11px] font-mono font-semibold tabular-nums"
          >
            {rmsY.toFixed(2)} m/s²
          </text>

          <line x1="202" y1="156" x2="238" y2="156" stroke={zColor} strokeWidth="1" className="transition-[stroke] duration-300" />
          <text x="244" y="153" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
            {t.schematic.zSolenoid}
          </text>
          <text
            x="244"
            y="167"
            className="fill-slate-900 dark:fill-slate-100 text-[11px] font-mono font-semibold tabular-nums"
          >
            {rmsZ.toFixed(2)} m/s²
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
        <div>
          <span className="text-slate-500 dark:text-slate-400 block">{t.schematic.fbgStrain}</span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
            {fbgStrainMicro.toFixed(1)} με
          </span>
        </div>
        <div className="text-right">
          <span className="text-slate-500 dark:text-slate-400 block">
            {t.schematic.coolantDelta}
          </span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
            +{coolantDeltaC.toFixed(2)} °C
          </span>
        </div>
      </div>
    </div>
  );
});

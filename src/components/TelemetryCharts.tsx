import { memo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '../i18n/LanguageContext';
import type { SpectrumBin, WaveformPoint } from '../shared/schemas';
import type { LongitudinalPoint } from '../shared/dsp';

function chartColors(isDark: boolean) {
  return {
    grid: isDark ? '#1E293B' : '#E2E8F0',
    axis: isDark ? '#94A3B8' : '#64748B',
    tooltipBg: isDark ? '#0F172A' : '#FFFFFF',
    tooltipBorder: isDark ? '#334155' : '#CBD5E1',
    tooltipText: isDark ? '#F1F5F9' : '#0F172A',
  };
}

export const HealthTrajectoryChart = memo(function HealthTrajectoryChart({
  data,
  isDark,
}: {
  data: LongitudinalPoint[];
  isDark: boolean;
}) {
  const { t } = useLanguage();
  const c = chartColors(isDark);
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="hiFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
          <XAxis
            dataKey="label"
            stroke={c.axis}
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            width={38}
            domain={[0, 1]}
            stroke={c.axis}
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => Number(v).toFixed(2)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: c.tooltipBg,
              borderColor: c.tooltipBorder,
              color: c.tooltipText,
              fontSize: '12px',
              fontFamily: 'JetBrains Mono, monospace',
              borderRadius: '6px',
            }}
          />
          <ReferenceLine
            y={0.75}
            stroke="#F59E0B"
            strokeDasharray="4 4"
            label={{
              value: t.charts.stage1Limit,
              position: 'insideBottomRight',
              fill: '#F59E0B',
              fontSize: 10,
            }}
          />
          <ReferenceLine
            y={0.5}
            stroke="#EF4444"
            strokeDasharray="4 4"
            label={{
              value: t.charts.criticalLimit,
              position: 'insideBottomRight',
              fill: '#EF4444',
              fontSize: 10,
            }}
          />
          <Area
            type="monotone"
            dataKey="healthIndex"
            name={t.charts.healthIndex}
            stroke="#06B6D4"
            strokeWidth={2}
            fill="url(#hiFill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});

export const TriAxialWaveformChart = memo(function TriAxialWaveformChart({
  waveform,
  isDark,
  showAxes,
}: {
  waveform: WaveformPoint[];
  isDark: boolean;
  showAxes: { x: boolean; y: boolean; z: boolean; recon: boolean };
}) {
  const { t } = useLanguage();
  const c = chartColors(isDark);
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={waveform} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
          <XAxis
            dataKey="timeMs"
            stroke={c.axis}
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}ms`}
          />
          <YAxis width={36} stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: c.tooltipBg,
              borderColor: c.tooltipBorder,
              color: c.tooltipText,
              fontSize: '12px',
              fontFamily: 'JetBrains Mono, monospace',
              borderRadius: '6px',
            }}
          />
          {showAxes.x && (
            <Line
              type="monotone"
              dataKey="x"
              name={t.charts.xAxisSeries}
              stroke="#06B6D4"
              strokeWidth={1.75}
              dot={false}
              isAnimationActive={false}
            />
          )}
          {showAxes.y && (
            <Line
              type="monotone"
              dataKey="y"
              name={t.charts.yAxisSeries}
              stroke="#3B82F6"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          )}
          {showAxes.z && (
            <Line
              type="monotone"
              dataKey="z"
              name={t.charts.zAxisSeries}
              stroke="#10B981"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          )}
          {showAxes.recon && (
            <Line
              type="monotone"
              dataKey="reconstructed"
              name={t.charts.tcnReconSeries}
              stroke="#F59E0B"
              strokeDasharray="4 3"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

export const ResidualBurstChart = memo(function ResidualBurstChart({
  waveform,
  isDark,
}: {
  waveform: WaveformPoint[];
  isDark: boolean;
}) {
  const { t } = useLanguage();
  const c = chartColors(isDark);
  return (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={waveform} margin={{ top: 6, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
          <XAxis
            dataKey="timeMs"
            stroke={c.axis}
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}ms`}
          />
          <YAxis width={38} stroke={c.axis} fontSize={10} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: c.tooltipBg,
              borderColor: c.tooltipBorder,
              color: c.tooltipText,
              fontSize: '12px',
              fontFamily: 'JetBrains Mono, monospace',
              borderRadius: '6px',
            }}
          />
          <Bar
            dataKey="residual"
            name={t.charts.pointResidualSeries}
            fill="#F59E0B"
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});

export const FftSpectrumChart = memo(function FftSpectrumChart({
  spectrum,
  isDark,
}: {
  spectrum: SpectrumBin[];
  isDark: boolean;
}) {
  const { t } = useLanguage();
  const c = chartColors(isDark);
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={spectrum} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="fftFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
          <XAxis
            dataKey="freqHz"
            stroke={c.axis}
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${(Number(v) / 1000).toFixed(1)}k`}
          />
          <YAxis
            width={48}
            domain={[-65, 25]}
            stroke={c.axis}
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${Math.round(Number(v))}dB`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: c.tooltipBg,
              borderColor: c.tooltipBorder,
              color: c.tooltipText,
              fontSize: '12px',
              fontFamily: 'JetBrains Mono, monospace',
              borderRadius: '6px',
            }}
          />
          <Area
            type="monotone"
            dataKey="magnitudeDb"
            name={t.charts.livePsdSeries}
            stroke="#38BDF8"
            strokeWidth={2}
            fill="url(#fftFill)"
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="baselineDb"
            name={t.charts.healthyBaselineSeries}
            stroke="#64748B"
            strokeDasharray="4 4"
            strokeWidth={1.25}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});

export const ResidualComparisonChart = memo(function ResidualComparisonChart({
  data,
  earlyThreshold,
  moderateThreshold,
  criticalThreshold,
  isDark,
}: {
  data: LongitudinalPoint[];
  earlyThreshold: number;
  moderateThreshold: number;
  criticalThreshold: number;
  isDark: boolean;
}) {
  const { t } = useLanguage();
  const c = chartColors(isDark);
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
          <XAxis
            dataKey="label"
            stroke={c.axis}
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis width={38} stroke={c.axis} fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: c.tooltipBg,
              borderColor: c.tooltipBorder,
              color: c.tooltipText,
              fontSize: '12px',
              fontFamily: 'JetBrains Mono, monospace',
              borderRadius: '6px',
            }}
          />
          <ReferenceLine y={earlyThreshold} stroke="#F59E0B" strokeDasharray="3 3" />
          <ReferenceLine y={moderateThreshold} stroke="#F97316" strokeDasharray="3 3" />
          <ReferenceLine y={criticalThreshold} stroke="#EF4444" strokeDasharray="3 3" />
          <Line
            type="monotone"
            dataKey="ewmaResidual"
            name={t.charts.ewmaResidualSeries}
            stroke="#06B6D4"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="rmsAccel"
            name={t.charts.rmsAccelSeries}
            stroke="#64748B"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

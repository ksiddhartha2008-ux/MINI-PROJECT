 'use client';
import { memo } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AnomalyScorePoint, VibrationReading } from '@/types';
function timeLabel(value: string) { return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
export const VibrationChart = memo(function VibrationChart({ data, channelId }: { data: VibrationReading[]; channelId: string }) {
  const rows = data.filter(d => d.channelId === channelId).slice(-120);
  return <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={rows} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
    <CartesianGrid strokeDasharray="3 5" stroke="var(--grid)" /><XAxis dataKey="timestamp" tickFormatter={timeLabel} minTickGap={38} tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
    <YAxis tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip labelFormatter={(v) => timeLabel(String(v))} contentStyle={{ background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 10 }} />
    <Line type="monotone" dataKey="amplitude" stroke="#5eead4" strokeWidth={1.7} dot={false} isAnimationActive={false} />
  </LineChart></ResponsiveContainer></div>;
});
export const AnomalyChart = memo(function AnomalyChart({ data }: { data: AnomalyScorePoint[] }) {
  return <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
    <CartesianGrid strokeDasharray="3 5" stroke="var(--grid)" /><XAxis dataKey="timestamp" tickFormatter={timeLabel} minTickGap={38} tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
    <YAxis domain={[0, 1]} tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip labelFormatter={(v) => timeLabel(String(v))} contentStyle={{ background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 10 }} />
    <ReferenceLine y={0.48} stroke="#f59e0b" strokeDasharray="5 5" label={{ value: 'Threshold', fill: '#fbbf24', fontSize: 10, position: 'insideTopRight' }} />
    <Line type="monotone" dataKey="score" stroke="#a78bfa" strokeWidth={2} dot={false} isAnimationActive={false} />
  </LineChart></ResponsiveContainer></div>;
});

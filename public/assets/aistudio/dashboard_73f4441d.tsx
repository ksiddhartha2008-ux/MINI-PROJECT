 'use client';
import { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Clock3, Gauge, RefreshCw, Check, ChevronDown, Sun, Moon, Radio, Search, Bell, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDashboard } from '@/hooks/use-dashboard';
import { useRealtimeStatus } from '@/hooks/use-realtime';
import { useUIStore } from '@/store/ui-store';
import { SeverityBadge } from './severity-badge';
import { AnomalyChart, VibrationChart } from './charts';
import { api } from '@/lib/api';
import { severityLabel } from '@/lib/severity';
import type { FaultSeverity, ThresholdSettings } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const severitySteps: FaultSeverity[] = ['healthy', 'early_degradation', 'moderate', 'critical'];
const settingsSchema = z.object({ warning: z.number().min(0.01).max(1), moderate: z.number().min(0.02).max(1), critical: z.number().min(0.03).max(1) }).refine(v => v.warning < v.moderate && v.moderate < v.critical, { message: 'Thresholds must increase from warning to critical.' });
type Page = 'overview' | 'monitoring' | 'trends' | 'alerts' | 'settings';
export function Dashboard() {
  const { data, isLoading, isError, refetch } = useDashboard();
  const connected = useRealtimeStatus();
  const { selectedCoilId, setCoil, activePage, darkMode, toggleTheme } = useUIStore();
  const [channel, setChannel] = useState('x');
  const [range, setRange] = useState('1h');
  const [filter, setFilter] = useState('all');
  const [notice, setNotice] = useState('');
  const [thresholds, setThresholds] = useState<ThresholdSettings>({ warning: 0.3, moderate: 0.48, critical: 0.72 });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ThresholdSettings>({ resolver: zodResolver(settingsSchema), defaultValues: thresholds });
  useEffect(() => { document.body.classList.toggle('light', !darkMode); }, [darkMode]);
  const snapshot = data;
  const selectedCoil = snapshot?.coils.find(c => c.id === selectedCoilId) ?? snapshot?.coils[0];
  const alerts = useMemo(() => (snapshot?.alerts ?? []).filter(a => filter === 'all' || a.severity === filter), [snapshot?.alerts, filter]);
  if (isLoading && !snapshot) return <div className="loading-screen"><div className="loader"/><span>Connecting to diagnostic data stream…</span></div>;
  if (isError || !snapshot) return <div className="error-panel"><AlertTriangle/><h2>Dashboard data unavailable</h2><p>The data service did not respond. Existing data has not been modified.</p><button className="button primary" onClick={() => refetch()}><RefreshCw size={15}/> Retry connection</button></div>;
  const activeAlerts = snapshot.alerts.filter(a => !a.acknowledged).length;
  const score = snapshot.anomalyScores.at(-1)?.score ?? 0;
  const pageTitle: Record<Page, string> = { overview: 'System overview', monitoring: 'Live monitoring', trends: 'Historical trends', alerts: 'Alert center', settings: 'Detection settings' };
  const pageSubtitle: Record<Page, string> = { overview: 'Operational status across monitored gradient coil assemblies.', monitoring: 'Inspect tri-axial vibration and reconstruction-error signals.', trends: 'Review the recent anomaly trajectory for the selected asset.', alerts: 'Review and acknowledge model-generated anomaly events.', settings: 'Configure anomaly thresholds used by the demo decision layer.' };
  async function acknowledge(id: string) { try { await api.acknowledgeAlert(id); await refetch(); setNotice('Alert acknowledged.'); } catch { setNotice('Could not acknowledge alert. Try again.'); } }
  async function saveThresholds(values: ThresholdSettings) { try { const saved = await api.updateThresholds(values); setThresholds(saved); setNotice('Threshold configuration saved.'); } catch { setNotice('Threshold update failed. Previous values retained.'); } }
  return <div className="app-shell">
    <header className="topbar"><div className="mobile-brand"><div className="brand-mark"><Activity size={18}/></div><b>COILGUARD</b></div><div className="breadcrumbs">Diagnostics <span>/</span> <b>{pageTitle[activePage as Page] ?? 'System overview'}</b></div>
      <div className="top-actions"><label className="coil-select"><span>ASSET</span><select value={selectedCoilId} onChange={e => setCoil(e.target.value)} aria-label="Select gradient coil">{snapshot.coils.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><ChevronDown size={14}/></label>
      <div className="connection"><i className={connected ? 'online' : 'offline'}/><span>{connected ? 'LIVE' : 'POLLING'}</span></div>
      <button className="icon-button" aria-label="Toggle color theme" onClick={toggleTheme}>{darkMode ? <Sun size={17}/> : <Moon size={17}/>}</button><button className="icon-button" aria-label="Notifications"><Bell size={17}/><em/></button><div className="avatar">SE</div></div>
    </header>
    <div className="workspace"><div className="main-content">
      <div className="page-heading"><div><div className="eyebrow">MRI CONDITION MONITORING / {selectedCoil?.scannerId}</div><h1>{pageTitle[activePage as Page] ?? 'System overview'}</h1><p>{pageSubtitle[activePage as Page] ?? pageSubtitle.overview}</p></div><div className="heading-meta"><span className="asset-chip"><Radio size={14}/>{selectedCoil?.location}</span><span className="updated"><Clock3 size={14}/> Updated {new Date(snapshot.lastUpdated).toLocaleTimeString()}</span></div></div>
      {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification">×</button></div>}
      {(activePage === 'overview' || activePage === 'monitoring') && <>
        <div className="kpi-grid">
          <Kpi title="CURRENT CONDITION" value={severityLabel[snapshot.severityState.severity]} detail={`Confidence ${(snapshot.severityState.confidence * 100).toFixed(0)}%`} icon={<Activity/>} tone={snapshot.severityState.severity}/>
          <Kpi title="ANOMALY SCORE" value={score.toFixed(3)} detail={`Decision threshold ${thresholds.moderate.toFixed(2)}`} icon={<Gauge/>} tone="purple"/>
          <Kpi title="SIGNAL TREND" value="Worsening" detail="Compared with recent baseline" icon={<ArrowUpRight/>} tone="orange"/>
          <Kpi title="ACTIVE ALERTS" value={String(activeAlerts)} detail="Awaiting technician review" icon={<AlertTriangle/>} tone="red"/>
        </div>
        <div className="content-grid">
          <section className="panel waveform-panel"><div className="panel-head"><div><div className="panel-kicker">SENSOR TELEMETRY</div><h2>Vibration waveform</h2></div><div className="segmented">{snapshot.channels.map(c => <button key={c.id} className={channel === c.id ? 'selected' : ''} onClick={() => setChannel(c.id)}>{c.label.replace('-Axis','')}</button>)}</div></div><div className="chart-legend"><span><i className="legend-line teal"/>Acceleration · g</span><span>Last 3 minutes</span></div><VibrationChart data={snapshot.vibrationData} channelId={channel}/><div className="chart-foot"><span>CHANNEL {channel.toUpperCase()} · TRI-AXIAL SENSOR</span><span>1 Hz demo refresh</span></div></section>
          <section className="panel score-panel"><div className="panel-head"><div><div className="panel-kicker">MODEL INFERENCE</div><h2>Anomaly score timeline</h2></div><span className="live-tag"><i/> LIVE</span></div><div className="chart-legend"><span><i className="legend-line purple"/>TCN-AE reconstruction error</span><span><i className="legend-line amber dashed"/>Threshold</span></div><AnomalyChart data={snapshot.anomalyScores}/><div className="score-summary"><div><small>CURRENT SCORE</small><b>{score.toFixed(3)}</b></div><div><small>THRESHOLD</small><b>{thresholds.moderate.toFixed(2)}</b></div><div><small>MODEL</small><b>TCN-AE v0.1</b></div></div></section>
        </div>
        <section className="panel progression-panel"><div className="panel-head"><div><div className="panel-kicker">CONDITION CLASSIFICATION</div><h2>Progressive severity grading</h2></div><span className="muted-label">Current stage highlighted</span></div><div className="severity-track">{severitySteps.map((step, i) => <div key={step} className={`severity-step ${severitySteps.indexOf(snapshot.severityState.severity) >= i ? `reached step-${step}` : ''} ${snapshot.severityState.severity === step ? 'current' : ''}`}><div className="step-node">{i + 1}</div><div><b>{severityLabel[step]}</b><small>{['Within baseline envelope','Deviation is persistent','Elevated deviation detected','Sustained high anomaly score'][i]}</small></div></div>)}</div><div className="disclaimer">Severity represents anomaly-score bands in this demonstration. It is not a confirmed diagnosis of physical coil damage.</div></section>
      </>}
      {(activePage === 'trends') && <section className="panel full-panel"><div className="panel-head"><div><div className="panel-kicker">LONGITUDINAL ANALYSIS</div><h2>Degradation trajectory</h2></div><select className="range-select" value={range} onChange={e => setRange(e.target.value)}><option value="1h">Last 1 hour</option><option value="24h">Last 24 hours</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option></select></div><AnomalyChart data={snapshot.anomalyScores}/><p className="disclaimer">Mock dataset only. Historical range selection is a UI control; connect the API adapter to retrieve actual range-specific history.</p></section>}
      {(activePage === 'alerts') && <section className="panel full-panel"><div className="panel-head"><div><div className="panel-kicker">EVENT MANAGEMENT</div><h2>Detected events</h2></div><select className="range-select" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All severities</option>{severitySteps.map(s => <option key={s} value={s}>{severityLabel[s]}</option>)}</select></div><AlertList alerts={alerts} coils={snapshot.coils} onAcknowledge={acknowledge}/></section>}
      {(activePage === 'settings') && <section className="panel full-panel settings-panel"><div className="panel-kicker">MODEL DECISION CONFIGURATION</div><h2>Anomaly thresholds</h2><p className="muted-copy">Thresholds are applied to the normalized demonstration score. Production thresholds must be calibrated on held-out healthy data and validated fault data.</p><form onSubmit={handleSubmit(saveThresholds)} className="threshold-form"><label>Early degradation threshold<input type="number" step="0.01" {...register('warning', { valueAsNumber: true })}/>{errors.warning && <small className="form-error">{errors.warning.message}</small>}</label><label>Moderate threshold<input type="number" step="0.01" {...register('moderate', { valueAsNumber: true })}/>{errors.moderate && <small className="form-error">{errors.moderate.message}</small>}</label><label>Critical threshold<input type="number" step="0.01" {...register('critical', { valueAsNumber: true })}/>{errors.critical && <small className="form-error">{errors.critical.message}</small>}</label><button className="button primary" disabled={isSubmitting}>Save threshold configuration</button></form>{errors.root && <p className="form-error">{errors.root.message}</p>}</section>}
      <footer className="footer"><span>COILGUARD DIAGNOSTICS <b>·</b> FRONTEND PROTOTYPE</span><span>Data mode: {process.env.NEXT_PUBLIC_DATA_MODE ?? 'mock'} · Not for clinical or safety decisions</span></footer>
    </div></div>
  </div>;
}
function Kpi({ title, value, detail, icon, tone }: { title: string; value: string; detail: string; icon: React.ReactNode; tone: string }) {
  return <motion.div className="panel kpi-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}><div className="kpi-top"><span>{title}</span><div className={`kpi-icon ${tone}`}>{icon}</div></div><strong className="kpi-value">{value}</strong><small>{detail}</small></motion.div>;
}
function AlertList({ alerts, coils, onAcknowledge }: { alerts: import('@/types').AnomalyAlert[]; coils: import('@/types').CoilAsset[]; onAcknowledge: (id: string) => void }) {
  if (!alerts.length) return <div className="empty-state"><Check size={24}/><h3>No matching events</h3><p>Try changing the severity filter.</p></div>;
  return <div className="alert-list">{alerts.map(alert => <div className={`alert-row alert-${alert.severity}`} key={alert.id}><div className="alert-icon"><AlertTriangle size={17}/></div><div className="alert-body"><div className="alert-title"><SeverityBadge severity={alert.severity}/><b>{coils.find(c => c.id === alert.coilId)?.name ?? alert.coilId}</b></div><p>{alert.message}</p><small>{new Date(alert.timestamp).toLocaleString()}</small></div>{alert.acknowledged ? <span className="acknowledged"><Check size={14}/> Acknowledged</span> : <button className="button subtle" onClick={() => onAcknowledge(alert.id)}>Acknowledge</button>}</div>)}</div>;
}

 'use client';
import { Activity, Bell, ChartNoAxesCombined, LayoutDashboard, Settings2, ShieldCheck, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useState } from 'react';
import { useUIStore } from '@/store/ui-store';
const links = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'monitoring', label: 'Live monitoring', icon: Activity },
  { id: 'trends', label: 'Historical trends', icon: ChartNoAxesCombined },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings2 }
];
export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { activePage, setPage } = useUIStore();
  return <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
    <div className="side-brand"><div className="brand-mark"><Activity size={19}/></div>{!collapsed && <div><strong>COILGUARD</strong><small>DIAGNOSTICS PLATFORM</small></div>}</div>
    <div className="side-label">{!collapsed && 'WORKSPACE'}</div>
    <nav aria-label="Main navigation">{links.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${activePage === id ? 'active' : ''}`} onClick={() => setPage(id)} aria-current={activePage === id ? 'page' : undefined} title={collapsed ? label : undefined}><Icon size={18}/>{!collapsed && <span>{label}</span>}{id === 'alerts' && !collapsed && <b className="nav-count">2</b>}</button>)}</nav>
    <div className="side-bottom"><div className="system-card"><ShieldCheck size={17}/>{!collapsed && <span>System integrity<br/><b>All services nominal</b></span>}</div><button className="collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <PanelLeftOpen size={18}/> : <PanelLeftClose size={18}/>}</button></div>
  </aside>;
}

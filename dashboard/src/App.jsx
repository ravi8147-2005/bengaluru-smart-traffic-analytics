import React, { useState } from 'react';
import {
  LayoutGrid,
  ShieldAlert,
  FileWarning,
  BarChart3,
  ShieldCheck,
  Compass,
  Map as MapIcon,
  Calendar,
  MapPin,
  Database,
  Menu,
  X,
} from 'lucide-react';
import data from './data/trafficData.json';
import OverviewView from './views/OverviewView';
import RoadSafetyView from './views/RoadSafetyView';
import ViolationsView from './views/ViolationsView';
import CongestionView from './views/CongestionView';
import EnforcementView from './views/EnforcementView';
import DecisionView from './views/DecisionView';
import CityMapView from './views/CityMapView';

const NAV_ITEMS = [
  { id: 'overview', code: '01', label: 'Overview', icon: LayoutGrid, desc: 'Command summary' },
  { id: 'citymap', code: '02', label: 'Live City Map', icon: MapIcon, desc: 'Where, why & how' },
  { id: 'safety', code: '03', label: 'Road Safety', icon: ShieldAlert, desc: 'Crash hotspots' },
  { id: 'violations', code: '04', label: 'Violations', icon: FileWarning, desc: 'Offences & DUI' },
  { id: 'congestion', code: '05', label: 'Congestion', icon: BarChart3, desc: '16 roads & areas' },
  { id: 'enforcement', code: '06', label: 'Enforcement', icon: ShieldCheck, desc: '2011–2025 shift' },
  { id: 'decision', code: '07', label: 'Govt Action Plan', icon: Compass, desc: 'Priority & targets' },
];

const YEARS = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [year, setYear] = useState(2025);
  const [zone, setZone] = useState('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeMeta = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-[#F6F7F9] text-[#141A23]">
      {/* Minimalist Traffic-Command Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col justify-between border-r border-[#243040] bg-[#141A23] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="border-b border-white/10 px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {/* Traffic Signal / Roadway Emblem */}
                <div className="flex h-9 w-9 flex-col items-center justify-center gap-0.5 rounded bg-[#1E293B] border border-white/15 p-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B91C1C]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white">Bengaluru</p>
                  <p className="text-[10.5px] font-medium text-[#94A3B8]">Traffic Control BI</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded p-1 text-[#94A3B8] lg:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <nav className="space-y-1 p-2.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded border-l-[3px] px-3 py-2 text-left transition ${
                    isActive
                      ? 'border-l-[#D97706] bg-white/10 text-white'
                      : 'border-l-transparent text-[#9AA5B1] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#F59E0B]' : 'text-[#64748B]'}`} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">
                      <span className="mr-1.5 font-mono-num text-[10px] text-[#64748B]">{item.code}</span>
                      {item.label}
                    </p>
                    <p className="truncate text-[10px] text-[#7B8794]">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Dataset Scope Footer */}
        <div className="m-3 rounded border border-white/10 bg-[#1B232E] p-3 text-[10.5px] text-[#9AA5B1]">
          <div className="mb-1.5 flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#E2E8F0]">
            <Database className="h-3 w-3 text-[#F59E0B]" />
            Verified Datasets
          </div>
          <div className="space-y-0.5 font-mono-num">
            <p>Crashes: {data.metadata.crashRows} rows (2018–25)</p>
            <p>Offences: {data.metadata.offenceRows} rows (2018–25)</p>
            <p>Enforcement: {data.metadata.enforcementRows} yrs (2011–25)</p>
            <p>Congestion: {data.metadata.congestionRows.toLocaleString()} obs</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Crisp Top Signal-Amber Rule + Institutional Header */}
        <header className="sticky top-0 z-30 border-t-[3px] border-t-[#D97706] border-b border-b-[#DFE3E8] bg-white px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded border border-[#CBD2D9] p-1.5 text-[#323F4B] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight text-[#141A23] sm:text-lg">
                    Bengaluru Smart Traffic Analytics
                  </h1>
                  <span className="rounded border border-[#CBD2D9] bg-[#F6F7F9] px-2 py-0.5 font-mono-num text-[10.5px] font-semibold text-[#323F4B]">
                    {activeMeta.code} / {activeMeta.label.toUpperCase()}
                  </span>
                </div>
                <p className="text-[11px] text-[#616E7C]">
                  Municipal Road Safety, Violations, Congestion &amp; Decision Intelligence
                </p>
              </div>
            </div>

            {/* Global Controls */}
            <div className="no-print flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 rounded border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#323F4B]">
                <Calendar className="h-3.5 w-3.5 text-[#52606D]" />
                <span className="text-[#7B8794]">Year:</span>
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  disabled={activeTab === 'congestion'}
                  className="bg-transparent font-mono-num font-bold text-[#141A23] focus:outline-none disabled:opacity-45"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5 rounded border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#323F4B]">
                <MapPin className="h-3.5 w-3.5 text-[#52606D]" />
                <span className="text-[#7B8794]">Zone:</span>
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  disabled={activeTab === 'violations' || activeTab === 'congestion' || activeTab === 'enforcement'}
                  className="bg-transparent font-bold text-[#141A23] focus:outline-none disabled:opacity-45"
                >
                  <option value="All">All Zones</option>
                  {data.metadata.zones.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-5">
          {activeTab === 'overview' && (
            <OverviewView year={year} zone={zone} onNavigate={setActiveTab} />
          )}
          {activeTab === 'citymap' && <CityMapView year={year} zone={zone} />}
          {activeTab === 'safety' && <RoadSafetyView year={year} zone={zone} />}
          {activeTab === 'violations' && <ViolationsView year={year} />}
          {activeTab === 'congestion' && <CongestionView />}
          {activeTab === 'enforcement' && <EnforcementView year={year} />}
          {activeTab === 'decision' && <DecisionView year={year} zone={zone} />}
        </main>
      </div>
    </div>
  );
}

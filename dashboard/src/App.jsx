import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  LayoutGrid,
  ShieldAlert,
  FileWarning,
  BarChart3,
  ShieldCheck,
  Compass,
  Map as MapIcon,
  Lightbulb,
  BookOpen,
  Calendar,
  MapPin,
  Database,
  Menu,
  X,
  RotateCcw,
  Info,
} from 'lucide-react';
import data from './data/trafficData.json';
import OverviewView from './views/OverviewView';

const CityMapView = lazy(() => import('./views/CityMapView'));
const RoadSafetyView = lazy(() => import('./views/RoadSafetyView'));
const ViolationsView = lazy(() => import('./views/ViolationsView'));
const CongestionView = lazy(() => import('./views/CongestionView'));
const EnforcementView = lazy(() => import('./views/EnforcementView'));
const DecisionView = lazy(() => import('./views/DecisionView'));
const ExecutiveInsightsView = lazy(() => import('./views/ExecutiveInsightsView'));
const DataSourcesView = lazy(() => import('./views/DataSourcesView'));

const NAV_ITEMS = [
  { id: 'overview', code: '01', label: 'Overview', icon: LayoutGrid, desc: 'Summary & trends' },
  { id: 'citymap', code: '02', label: 'Traffic & Safety Map', icon: MapIcon, desc: 'GIS & site profiles' },
  { id: 'safety', code: '03', label: 'Road Safety', icon: ShieldAlert, desc: 'Crash hotspots' },
  { id: 'violations', code: '04', label: 'Violations', icon: FileWarning, desc: 'Offences & DUI' },
  { id: 'congestion', code: '05', label: 'Congestion', icon: BarChart3, desc: 'Historical 2022–24' },
  { id: 'enforcement', code: '06', label: 'Enforcement', icon: ShieldCheck, desc: '2011–2025 shift' },
  { id: 'decision', code: '07', label: 'Govt Action Plan', icon: Compass, desc: 'Priority & scenarios' },
  { id: 'insights', code: '08', label: 'Executive Insights', icon: Lightbulb, desc: 'Findings & actions' },
  { id: 'sources', code: '09', label: 'Sources & Methods', icon: BookOpen, desc: 'Audit & about project' },
];

const YEARS = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [year, setYear] = useState(2025);
  const [zone, setZone] = useState('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cross-view drilldown targets from Executive Insights
  const [safetyStationPreset, setSafetyStationPreset] = useState(null);
  const [congestionAreaPreset, setCongestionAreaPreset] = useState('All');
  const [mapItemPreset, setMapItemPreset] = useState(null);

  const activeMeta = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  useEffect(() => {
    document.title = `${activeMeta.label} | Bengaluru Smart Traffic Analytics`;
  }, [activeMeta.label]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNavigateWithFilter = useCallback((target) => {
    if (!target || !target.tab) return;
    if (target.station) setSafetyStationPreset(target.station);
    if (target.area) setCongestionAreaPreset(target.area);
    if (target.item) setMapItemPreset(target.item);
    setActiveTab(target.tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const yearDisabled = activeTab === 'congestion' || activeTab === 'sources';
  const zoneDisabled =
    activeTab === 'violations' ||
    activeTab === 'congestion' ||
    activeTab === 'enforcement' ||
    activeTab === 'sources';

  const getFilterNotice = () => {
    if (activeTab === 'congestion') {
      return `Global Year (${year}) & Zone (${zone}) filters do not apply here: Historical Congestion data covers Jan 2022 – Aug 9, 2024.`;
    }
    if (activeTab === 'citymap') {
      return `Year (${year}) & Zone (${zone}) apply to Police Station Crash markers only; Corridor markers span historical Jan 2022 – Aug 2024.`;
    }
    if ((activeTab === 'violations' || activeTab === 'enforcement') && zone !== 'All') {
      return `Zone filter (${zone}) applies to Crash/Safety station tables only — Violations & Enforcement are citywide totals.`;
    }
    if (activeTab === 'insights') {
      return `Insights integrate ${year} (${zone === 'All' ? 'All Zones' : zone}) safety/violation figures with historical 2022–2024 congestion.`;
    }
    return null;
  };

  const filterNotice = getFilterNotice();
  const isGlobalModified = year !== 2025 || zone !== 'All';

  return (
    <div className="flex min-h-screen bg-[#F6F7F9] text-[#141A23]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#141A23] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:ring-2 focus:ring-[#F59E0B]"
      >
        Skip to main content
      </a>
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Dark Civic Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col justify-between border-r border-[#243040] bg-[#141A23] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="border-b border-white/10 px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  aria-hidden="true"
                  className="flex h-9 w-9 flex-col items-center justify-center gap-0.5 rounded-md border border-white/15 bg-[#1E293B] p-1"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B91C1C]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white">Bengaluru</p>
                  <p className="text-[10.5px] font-medium text-[#CBD5E1]">Traffic Analytics BI</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded p-1 text-[#CBD5E1] hover:bg-white/10 lg:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <nav className="space-y-0.5 p-2.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-md border-l-[3px] px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                    isActive
                      ? 'border-l-[#D97706] bg-white/10 text-white'
                      : 'border-l-transparent text-[#CBD5E1] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#F59E0B]' : 'text-[#94A3B8]'}`} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">
                      <span className="mr-1.5 font-mono-num text-[10px] text-[#94A3B8]">{item.code}</span>
                      {item.label}
                    </p>
                    <p className="truncate text-[11px] text-[#CBD5E1]/80">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Dataset Scope Footer */}
        <div className="m-3 rounded-lg border border-white/10 bg-[#1B232E] p-3 text-[10.5px] text-[#CBD5E1]">
          <div className="mb-1.5 flex items-center gap-1.5 font-bold uppercase tracking-wider text-white">
            <Database className="h-3 w-3 text-[#F59E0B]" />
            Verified Datasets
          </div>
          <div className="space-y-0.5 font-mono-num">
            <p>Crashes: {data.metadata.crashRows} rows (2018–25)</p>
            <p>Offences: {data.metadata.offenceRows} rows (2018–25)</p>
            <p>Enforcement: {data.metadata.enforcementRows} yrs (2011–25)</p>
            <p>Congestion: {data.metadata.congestionRows.toLocaleString()} (2022–24)</p>
          </div>
          <p className="mt-2 border-t border-white/10 pt-1.5 text-[10px] text-[#94A3B8]">
            Independent analytics prototype
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Institutional Header */}
        <header className="sticky top-0 z-30 border-t-[3px] border-t-[#D97706] border-b border-b-[#DFE3E8] bg-white px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-[#CBD2D9] p-1.5 text-[#334155] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight text-[#141A23] sm:text-lg">
                    Bengaluru Smart Traffic Analytics
                  </h1>
                  <span className="rounded-md border border-[#CBD2D9] bg-[#F6F7F9] px-2 py-0.5 font-mono-num text-[10.5px] font-semibold text-[#334155]">
                    {activeMeta.code} / {activeMeta.label.toUpperCase()}
                  </span>
                </div>
                <p className="text-[11px] text-[#475569]">
                  {activeTab === 'citymap'
                    ? 'Interactive Traffic & Safety Map (Station & Historical Corridor References)'
                    : 'Independent Road Safety, Violations, Historical Congestion & Decision-Support Prototype'}
                </p>
              </div>
            </div>

            {/* Global Controls */}
            <div className="no-print flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#334155]">
                <Calendar className="h-3.5 w-3.5 text-[#475569]" />
                <span className="text-[#64748B]">Year:</span>
                <select
                  aria-label="Global reporting year filter"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  disabled={yearDisabled}
                  className="bg-transparent font-mono-num font-bold text-[#141A23] focus:outline-none disabled:opacity-45"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#334155]">
                <MapPin className="h-3.5 w-3.5 text-[#475569]" />
                <span className="text-[#64748B]">Zone:</span>
                <select
                  aria-label="Global traffic zone filter"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  disabled={zoneDisabled}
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

              {isGlobalModified && (
                <button
                  type="button"
                  onClick={() => {
                    setYear(2025);
                    setZone('All');
                  }}
                  title="Reset global filters to 2025 and All Zones"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-white px-2.5 py-1 text-xs font-semibold text-[#334155] hover:bg-[#F8F9FB]"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              )}
            </div>
          </div>

          {filterNotice && (
            <div
              role="status"
              className="mt-2 flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-[11px] text-[#334155]"
            >
              <Info className="h-3.5 w-3.5 shrink-0 text-[#2B5B84]" />
              <span>{filterNotice}</span>
            </div>
          )}
        </header>

        <main id="main-content" className="mx-auto w-full max-w-[1720px] flex-1 p-4 sm:p-5 lg:p-6">
          <Suspense
            fallback={
              <div className="rounded-xl border border-[#DFE3E8] bg-white p-8 text-center text-xs font-semibold text-[#475569]">
                Loading analytics module…
              </div>
            }
          >
            {activeTab === 'overview' && (
              <OverviewView year={year} zone={zone} onNavigate={setActiveTab} />
            )}
            {activeTab === 'citymap' && (
              <CityMapView year={year} zone={zone} initialItem={mapItemPreset} />
            )}
            {activeTab === 'safety' && (
              <RoadSafetyView year={year} zone={zone} initialStation={safetyStationPreset} />
            )}
            {activeTab === 'violations' && <ViolationsView year={year} />}
            {activeTab === 'congestion' && (
              <CongestionView initialArea={congestionAreaPreset} />
            )}
            {activeTab === 'enforcement' && <EnforcementView year={year} />}
            {activeTab === 'decision' && <DecisionView year={year} zone={zone} />}
            {activeTab === 'insights' && (
              <ExecutiveInsightsView
                year={year}
                zone={zone}
                onNavigateWithFilter={handleNavigateWithFilter}
              />
            )}
            {activeTab === 'sources' && <DataSourcesView />}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { RotateCcw, Layers } from 'lucide-react';
import { formatIN } from '../utils/formatters';

function getStationColor(val, maxVal) {
  const ratio = maxVal > 0 ? val / maxVal : 0;
  if (ratio >= 0.72) return '#B91C1C';
  if (ratio >= 0.48) return '#D97706';
  if (ratio >= 0.25) return '#2B5B84';
  return '#15803D';
}

function getCorridorColor(avgCongestion) {
  if (avgCongestion >= 88) return '#B91C1C';
  if (avgCongestion >= 75) return '#D97706';
  if (avgCongestion >= 65) return '#2B5B84';
  return '#15803D';
}

export default function BengaluruMap({
  stations = [],
  corridors = [],
  roadCoords = {},
  showStations = true,
  showCorridors = false,
  metric = 'total',
  selectedItem = null,
  onSelectStation,
  onSelectCorridor,
  onResetSelection,
  heightClass = 'h-[310px]',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const [tileMode, setTileMode] = useState('clean'); // clean | streets
  const [clusterNearby, setClusterNearby] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(11);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [12.9716, 77.5946],
      zoom: 11,
      minZoom: 10,
      maxZoom: 16,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom());
    });

    mapRef.current = map;
    layerGroupRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);
  }, [tileMode]);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (showStations && stations.length) {
      const maxVal = Math.max(
        ...stations.map((s) => (metric === 'fatal' ? s.fatal : s.total)),
        1
      );

      // Lightweight grid-based clustering when zoomed out (zoom <= 11) and Cluster Nearby is enabled
      const shouldCluster = clusterNearby && zoomLevel <= 11;
      if (shouldCluster) {
        const cellSizeDeg = 0.032; // ~3.5 km spatial grid
        const buckets = new Map();
        stations.forEach((s) => {
          if (s.lat == null || s.lng == null) return;
          const isSel = selectedItem?.kind === 'station' && selectedItem?.name === s.station;
          if (isSel) {
            buckets.set(`sel-${s.station}`, [s]);
            return;
          }
          const key = `${Math.round(s.lat / cellSizeDeg)}_${Math.round(s.lng / cellSizeDeg)}`;
          if (!buckets.has(key)) buckets.set(key, []);
          buckets.get(key).push(s);
        });

        buckets.forEach((items) => {
          if (items.length === 1) {
            const s = items[0];
            const val = metric === 'fatal' ? s.fatal : s.total;
            const ratio = val / maxVal;
            const color = getStationColor(val, maxVal);
            const isSelected =
              selectedItem?.kind === 'station' && selectedItem?.name === s.station;
            const marker = L.circleMarker([s.lat, s.lng], {
              radius: isSelected ? 11 : 5 + ratio * 7.5,
              fillColor: color,
              color: isSelected ? '#141A23' : '#FFFFFF',
              weight: isSelected ? 3 : 1.5,
              opacity: 1,
              fillOpacity: isSelected ? 1 : 0.85,
            });
            const share = s.total > 0 ? ((100 * s.fatal) / s.total).toFixed(1) : '0.0';
            marker.bindTooltip(
              `<div style="font-family:'IBM Plex Sans',sans-serif;font-size:11.5px;line-height:1.4">
                <strong>${s.station}</strong> <span style="color:#64748B">(${s.zone} Zone • Approx. station ref)</span><br/>
                Total: <strong>${formatIN(s.total)}</strong> &bull; Fatal: <strong style="color:#B91C1C">${formatIN(
                s.fatal
              )}</strong> (${share}%)
              </div>`,
              { direction: 'top', offset: [0, -6] }
            );
            marker.on('click', () => onSelectStation?.(s.station));
            marker.addTo(group);
          } else {
            const avgLat = items.reduce((a, b) => a + b.lat, 0) / items.length;
            const avgLng = items.reduce((a, b) => a + b.lng, 0) / items.length;
            const sumTotal = items.reduce((a, b) => a + b.total, 0);
            const sumFatal = items.reduce((a, b) => a + b.fatal, 0);
            const icon = L.divIcon({
              className: 'station-cluster-badge',
              html: `<div style="
                width:28px;height:28px;border-radius:9999px;
                background:#1E293B;color:#FFFFFF;border:2px solid #FFFFFF;
                display:flex;align-items:center;justify-content:center;
                font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:700;
                box-shadow:0 2px 6px rgba(15,23,42,0.35);
              ">${items.length}</div>`,
              iconSize: [28, 28],
              iconAnchor: [14, 14],
            });
            const clusterMarker = L.marker([avgLat, avgLng], { icon });
            clusterMarker.bindTooltip(
              `<div style="font-family:'IBM Plex Sans',sans-serif;font-size:11.5px;line-height:1.4">
                <strong>${items.length} Police Stations (Cluster)</strong><br/>
                Combined Total: <strong>${formatIN(sumTotal)}</strong> &bull; Fatal: <strong style="color:#B91C1C">${formatIN(
                sumFatal
              )}</strong><br/>
                <span style="color:#64748B">Click to zoom in and inspect individual stations</span>
              </div>`,
              { direction: 'top', offset: [0, -8] }
            );
            clusterMarker.on('click', () => {
              map.flyTo([avgLat, avgLng], 13, { duration: 0.45 });
            });
            clusterMarker.addTo(group);
          }
        });
      } else {
        stations.forEach((s) => {
          if (s.lat == null || s.lng == null) return;
          const val = metric === 'fatal' ? s.fatal : s.total;
          const ratio = val / maxVal;
          const color = getStationColor(val, maxVal);
          const isSelected =
            selectedItem?.kind === 'station' && selectedItem?.name === s.station;

          const marker = L.circleMarker([s.lat, s.lng], {
            radius: isSelected ? 11 : 5 + ratio * 7.5,
            fillColor: color,
            color: isSelected ? '#141A23' : '#FFFFFF',
            weight: isSelected ? 3 : 1.5,
            opacity: 1,
            fillOpacity: isSelected ? 1 : 0.85,
          });

          const share = s.total > 0 ? ((100 * s.fatal) / s.total).toFixed(1) : '0.0';
          marker.bindTooltip(
            `<div style="font-family:'IBM Plex Sans',sans-serif;font-size:11.5px;line-height:1.4">
              <strong>${s.station}</strong> <span style="color:#64748B">(${s.zone} Zone • Approx. station ref)</span><br/>
              Total: <strong>${formatIN(s.total)}</strong> &bull; Fatal: <strong style="color:#B91C1C">${formatIN(
              s.fatal
            )}</strong> (${share}%)
            </div>`,
            { direction: 'top', offset: [0, -6] }
          );

          marker.on('click', () => {
            onSelectStation?.(s.station);
          });

          marker.addTo(group);
        });
      }
    }

    if (showCorridors && corridors.length) {
      corridors.forEach((c) => {
        const coords = roadCoords[c.road];
        if (!coords) return;
        const [lat, lng] = coords;
        const color = getCorridorColor(c.avgCongestion);
        const isSelected =
          selectedItem?.kind === 'corridor' && selectedItem?.name === c.road;

        const icon = L.divIcon({
          className: 'custom-corridor-pin',
          html: `<div style="
            width:${isSelected ? 16 : 12}px;
            height:${isSelected ? 16 : 12}px;
            background:${color};
            border:${isSelected ? '2.5px solid #141A23' : '1.5px solid #FFFFFF'};
            transform:rotate(45deg);
            box-shadow:0 1px 4px rgba(0,0,0,0.4);
            border-radius:2px;
          "></div>`,
          iconSize: [isSelected ? 16 : 12, isSelected ? 16 : 12],
          iconAnchor: [isSelected ? 8 : 6, isSelected ? 8 : 6],
        });

        const marker = L.marker([lat, lng], { icon });
        marker.bindTooltip(
          `<div style="font-family:'IBM Plex Sans',sans-serif;font-size:11.5px;line-height:1.4">
            <strong>${c.road}</strong> <span style="color:#64748B">(${c.area} • Historical 2022–24)</span><br/>
            Congestion: <strong>${c.avgCongestion}</strong> &bull; Speed: <strong>${c.avgSpeed} km/h</strong> &bull; ${c.atCapPct}% at cap
          </div>`,
          { direction: 'top', offset: [0, -6] }
        );

        marker.on('click', () => {
          onSelectCorridor?.(c.road);
        });

        marker.addTo(group);
      });
    }
  }, [
    stations,
    corridors,
    roadCoords,
    showStations,
    showCorridors,
    metric,
    selectedItem,
    clusterNearby,
    zoomLevel,
    onSelectStation,
    onSelectCorridor,
  ]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedItem) return;

    if (selectedItem.kind === 'station') {
      const st = stations.find((s) => s.station === selectedItem.name);
      if (st?.lat && st?.lng) {
        map.flyTo([st.lat, st.lng], Math.max(map.getZoom(), 12), { duration: 0.45 });
      }
    } else if (selectedItem.kind === 'corridor') {
      const coords = roadCoords[selectedItem.name];
      if (coords) {
        map.flyTo(coords, Math.max(map.getZoom(), 13), { duration: 0.45 });
      }
    }
  }, [selectedItem, stations, roadCoords]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (map) {
      map.flyTo([12.9716, 77.5946], 11, { duration: 0.45 });
    }
    onResetSelection?.();
  };

  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-[#DFE3E8] bg-[#EEF1F5] ${
        tileMode === 'clean' ? 'clean-map-tiles' : ''
      }`}
    >
      <div
        ref={containerRef}
        className={`${heightClass} w-full z-0`}
        role="region"
        aria-label="Interactive geographic map of Bengaluru traffic stations and corridors"
      />

      {/* Top-Right Map Controls */}
      <div className="absolute right-2.5 top-2.5 z-[400] flex flex-wrap items-center gap-1.5">
        {showStations && (
          <button
            type="button"
            onClick={() => setClusterNearby((v) => !v)}
            aria-pressed={clusterNearby}
            title="Toggle spatial clustering of nearby stations when zoomed out"
            className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[10.5px] font-semibold shadow-sm backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84] ${
              clusterNearby
                ? 'border-[#141A23] bg-[#141A23] text-white'
                : 'border-[#CBD2D9] bg-white/95 text-[#323F4B]'
            }`}
          >
            <Layers className="h-3 w-3" />
            {clusterNearby ? 'Clustered' : 'All Pins'}
          </button>
        )}

        <div className="flex rounded border border-[#CBD2D9] bg-white/95 p-0.5 text-[10.5px] font-semibold shadow-sm backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setTileMode('clean')}
            className={`rounded px-2 py-0.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84] ${
              tileMode === 'clean' ? 'bg-[#141A23] text-white' : 'text-[#52606D]'
            }`}
          >
            Clean Map
          </button>
          <button
            type="button"
            onClick={() => setTileMode('streets')}
            className={`rounded px-2 py-0.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84] ${
              tileMode === 'streets' ? 'bg-[#141A23] text-white' : 'text-[#52606D]'
            }`}
          >
            Streets
          </button>
        </div>

        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset map zoom and center"
          title="Reset map zoom and center"
          className="inline-flex items-center gap-1 rounded border border-[#CBD2D9] bg-white/95 px-2 py-1 text-[10.5px] font-semibold text-[#323F4B] shadow-sm backdrop-blur-sm hover:bg-[#F8F9FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84]"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Bottom-Left Legend + Reference Disclaimer */}
      <div className="absolute bottom-2.5 left-2.5 z-[400] max-w-[calc(100%-5rem)] rounded border border-[#DFE3E8] bg-white/95 px-2.5 py-1.5 text-[10px] text-[#3E4C59] shadow-sm backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {showStations && (
            <span className="inline-flex items-center gap-1 font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B91C1C]" /> Station Ref
            </span>
          )}
          {showCorridors && (
            <span className="inline-flex items-center gap-1 font-semibold">
              <span className="h-2.5 w-2.5 rotate-45 rounded-[1px] bg-[#D97706]" /> Corridor Ref
            </span>
          )}
          <span className="text-[#CBD2D9]">|</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#B91C1C]" /> Critical
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#D97706]" /> High
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#2B5B84]" /> Moderate
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#15803D]" /> Low
          </span>
        </div>
        <p className="mt-0.5 text-[9.5px] text-[#616E7C]">
          Approx. station/corridor coordinates — not exact individual crash spots.
        </p>
      </div>
    </div>
  );
}

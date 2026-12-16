import data from '../data/trafficData.json';

export const DEFAULT_STATION_WEIGHTS = {
  fatalCount: 40,
  totalCount: 25,
  recurrence: 20,
  fatalRate: 15,
};

export const DEFAULT_CORRIDOR_WEIGHTS = {
  congestion: 35,
  speedDeficit: 25,
  incidents: 20,
  capRate: 20,
};

export function getCrashSummary(year, zone = 'All') {
  const currRows = data.crashes.filter(
    (r) => r.year === year && (zone === 'All' || r.zone === zone)
  );
  const prevRows = data.crashes.filter(
    (r) => r.year === year - 1 && (zone === 'All' || r.zone === zone)
  );

  const sumRows = (rows) => {
    const total = rows.reduce((acc, r) => acc + r.total, 0);
    const fatal = rows.reduce((acc, r) => acc + r.fatal, 0);
    const nonFatal = rows.reduce((acc, r) => acc + r.nonFatal, 0);
    const fatalSharePct = total > 0 ? (100 * fatal) / total : 0;
    return { total, fatal, nonFatal, fatalSharePct, stations: rows.length };
  };

  const curr = sumRows(currRows);
  const prev = prevRows.length ? sumRows(prevRows) : null;

  const pctDelta = (c, p) => (p && p > 0 ? ((c - p) / p) * 100 : null);

  return {
    ...curr,
    prevStations: prev ? prev.stations : null,
    coverageChanged: prev ? prev.stations !== curr.stations : false,
    totalDeltaPct: prev ? pctDelta(curr.total, prev.total) : null,
    fatalDeltaPct: prev ? pctDelta(curr.fatal, prev.fatal) : null,
    nonFatalDeltaPct: prev ? pctDelta(curr.nonFatal, prev.nonFatal) : null,
    fatalShareDeltaPp: prev ? curr.fatalSharePct - prev.fatalSharePct : null,
    rows: currRows,
  };
}

export function getZoneBreakdown(year) {
  const zones = ['North', 'East', 'West', 'South'];
  return zones.map((zone) => {
    const rows = data.crashes.filter((r) => r.year === year && r.zone === zone);
    const total = rows.reduce((s, r) => s + r.total, 0);
    const fatal = rows.reduce((s, r) => s + r.fatal, 0);
    const nonFatal = rows.reduce((s, r) => s + r.nonFatal, 0);
    return {
      zone,
      stations: rows.length,
      total,
      fatal,
      nonFatal,
      fatalSharePct: total > 0 ? Number(((100 * fatal) / total).toFixed(2)) : 0,
    };
  });
}

export function aggregateCongestion({ year = 'All', area = 'All', dayType = 'All' }) {
  const filtered = data.congestionRoadSlices.filter((s) => {
    if (year !== 'All' && s.year !== Number(year)) return false;
    if (area !== 'All' && s.area !== area) return false;
    if (dayType !== 'All' && s.dayType !== dayType) return false;
    return true;
  });

  const combine = (items) => {
    const obs = items.reduce((a, b) => a + b.observations, 0);
    if (!obs) return null;
    const sumCong = items.reduce((a, b) => a + b.sumCong, 0);
    const sumSpeed = items.reduce((a, b) => a + b.sumSpeed, 0);
    const sumTTI = items.reduce((a, b) => a + b.sumTTI, 0);
    const sumVol = items.reduce((a, b) => a + b.sumVol, 0);
    const sumCap = items.reduce((a, b) => a + b.sumCap, 0);
    const atCapCount = items.reduce((a, b) => a + b.atCapCount, 0);
    const ttiAtCapCount = items.reduce((a, b) => a + (b.ttiAtCapCount || 0), 0);
    const totalIncidents = items.reduce((a, b) => a + b.totalIncidents, 0);
    return {
      observations: obs,
      avgCongestion: Number((sumCong / obs).toFixed(2)),
      avgSpeed: Number((sumSpeed / obs).toFixed(2)),
      avgTTI: Number((sumTTI / obs).toFixed(2)),
      avgVolume: Math.round(sumVol / obs),
      avgCapacity: Number((sumCap / obs).toFixed(1)),
      atCapCount,
      atCapPct: Number(((100 * atCapCount) / obs).toFixed(1)),
      ttiAtCapCount,
      ttiAtCapPct: Number(((100 * ttiAtCapCount) / obs).toFixed(1)),
      totalIncidents,
    };
  };

  const summary = combine(filtered);

  const areaGroups = new Map();
  filtered.forEach((s) => {
    if (!areaGroups.has(s.area)) areaGroups.set(s.area, []);
    areaGroups.get(s.area).push(s);
  });
  const byArea = Array.from(areaGroups.entries())
    .map(([areaName, items]) => ({ area: areaName, ...combine(items) }))
    .sort((a, b) => b.avgCongestion - a.avgCongestion);

  const roadGroups = new Map();
  filtered.forEach((s) => {
    const key = `${s.area}||${s.road}`;
    if (!roadGroups.has(key)) roadGroups.set(key, { area: s.area, road: s.road, items: [] });
    roadGroups.get(key).items.push(s);
  });
  const byRoad = Array.from(roadGroups.values())
    .map(({ area: areaName, road, items }) => ({
      area: areaName,
      road,
      ...combine(items),
    }))
    .sort((a, b) => b.avgCongestion - a.avgCongestion);

  const mFiltered = data.congestionMonthlySlices.filter((s) => {
    if (year !== 'All' && s.year !== Number(year)) return false;
    if (area !== 'All' && s.area !== area) return false;
    if (dayType !== 'All' && s.dayType !== dayType) return false;
    return true;
  });
  const mGroups = new Map();
  mFiltered.forEach((s) => {
    if (!mGroups.has(s.ym)) mGroups.set(s.ym, []);
    mGroups.get(s.ym).push(s);
  });
  const monthly = Array.from(mGroups.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([ym, items]) => {
      const obs = items.reduce((a, b) => a + b.observations, 0);
      const sumCong = items.reduce((a, b) => a + b.sumCong, 0);
      const sumSpeed = items.reduce((a, b) => a + b.sumSpeed, 0);
      const sumVol = items.reduce((a, b) => a + b.sumVol, 0);
      const incidents = items.reduce((a, b) => a + b.incidents, 0);
      const atCapCount = items.reduce((a, b) => a + b.atCapCount, 0);
      return {
        ym,
        observations: obs,
        avgCongestion: Number((sumCong / obs).toFixed(2)),
        avgSpeed: Number((sumSpeed / obs).toFixed(2)),
        avgVolume: Math.round(sumVol / obs),
        incidents,
        atCapPct: Number(((100 * atCapCount) / obs).toFixed(1)),
      };
    });

  return { summary, byArea, byRoad, monthly };
}

export function computeStationPriorities(weights, year = 2025, zone = 'All') {
  const rows = data.crashes.filter(
    (r) => r.year === year && (zone === 'All' || r.zone === zone)
  );
  if (!rows.length) return [];

  const recTotalMap = new Map(data.recurringTotal.map((r) => [r.station, r.appearances]));
  const recFatalMap = new Map(data.recurringFatal.map((r) => [r.station, r.appearances]));

  const maxTotal = Math.max(...rows.map((r) => r.total || 0), 1);
  const maxFatal = Math.max(...rows.map((r) => r.fatal || 0), 1);
  const maxShare = Math.max(
    ...rows.map((r) => (r.total > 0 ? (100 * (r.fatal || 0)) / r.total : 0)),
    1
  );

  const totalW =
    weights.fatalCount + weights.totalCount + weights.recurrence + weights.fatalRate;

  return rows
    .map((r) => {
      const fatal = r.fatal ?? 0;
      const total = r.total ?? 0;
      const fatalSharePct = total > 0 ? (100 * fatal) / total : 0;
      const recTot = recTotalMap.get(r.station) || 0;
      const recFat = recFatalMap.get(r.station) || 0;
      const sRec = Math.min(100, ((recTot + recFat) / 6) * 100);

      const sFatal = (fatal / maxFatal) * 100;
      const sTotal = (total / maxTotal) * 100;
      const sShare = (fatalSharePct / maxShare) * 100;

      const priorityScore =
        totalW > 0
          ? (sFatal * weights.fatalCount +
              sTotal * weights.totalCount +
              sRec * weights.recurrence +
              sShare * weights.fatalRate) /
            totalW
          : 0;

      let archetype = 'Balanced Monitoring';
      let intervention = 'Routine patrol, signage audit & quarterly crash review';
      let kpi = 'Quarterly crash & fatal-share audit';

      if (fatalSharePct >= 22 && fatal >= 20) {
        archetype = 'High-Severity Corridor';
        intervention =
          'Speed enforcement cameras, street-lighting & pedestrian refuge audit, heavy-vehicle calming';
        kpi = 'Fatal crashes / quarter & fatal share (%) vs 3-yr baseline';
      } else if (total >= 160 && recTot >= 2) {
        archetype = 'Recurring Volume Hotspot';
        intervention =
          'Junction geometry review, peak-hour signal phase tuning, curb no-parking enforcement';
        kpi = 'Total crashes / year & Top-10 recurrence exit rate';
      } else if (fatalSharePct >= 20) {
        archetype = 'Severity Outlier';
        intervention = 'Targeted speed & night DUI checks + blackspot road-safety engineering audit';
        kpi = 'Fatal crash share reduction (benchmark: <16.5%)';
      } else if (total >= 120) {
        archetype = 'Urban Conflict Zone';
        intervention = 'Bus-bay demarcation, pedestrian crossing synchronization, signal & helmet ANPR';
        kpi = 'Non-fatal collision frequency & observed compliance rate';
      }

      return {
        ...r,
        fatalSharePct: Number(fatalSharePct.toFixed(2)),
        recTotalYrs: recTot,
        recFatalYrs: recFat,
        components: {
          sFatal: Number(sFatal.toFixed(1)),
          sTotal: Number(sTotal.toFixed(1)),
          sRec: Number(sRec.toFixed(1)),
          sShare: Number(sShare.toFixed(1)),
        },
        priorityScore: Number(priorityScore.toFixed(1)),
        archetype,
        intervention,
        kpi,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore || a.station.localeCompare(b.station))
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
      tier:
        idx < 8 || item.priorityScore >= 65
          ? 'Tier 1: Critical'
          : idx < 18 || item.priorityScore >= 45
          ? 'Tier 2: High'
          : 'Tier 3: Monitor',
    }));
}

export function computeCorridorPriorities(weights, roads) {
  if (!roads || !roads.length) return [];
  const maxCong = Math.max(...roads.map((r) => r.avgCongestion), 1);
  const maxInc = Math.max(...roads.map((r) => r.totalIncidents), 1);
  const maxCap = Math.max(...roads.map((r) => r.atCapPct), 1);
  const minSpeed = Math.min(...roads.map((r) => r.avgSpeed));
  const maxSpeed = Math.max(...roads.map((r) => r.avgSpeed));
  const speedSpan = Math.max(maxSpeed - minSpeed, 1);

  const totalW = weights.congestion + weights.speedDeficit + weights.incidents + weights.capRate;

  return roads
    .map((r) => {
      const sCong = (r.avgCongestion / maxCong) * 100;
      const sSpeed = ((maxSpeed - r.avgSpeed) / speedSpan) * 100;
      const sInc = (r.totalIncidents / maxInc) * 100;
      const sCap = (r.atCapPct / maxCap) * 100;

      const score =
        totalW > 0
          ? (sCong * weights.congestion +
              sSpeed * weights.speedDeficit +
              sInc * weights.incidents +
              sCap * weights.capRate) /
            totalW
          : 0;

      let action = 'Maintain baseline signal timing & rapid incident dispatch';
      let evalMetric = 'Mean corridor speed (km/h) & TTI trend';
      if (r.atCapPct >= 55) {
        action = 'Evaluate Adaptive Traffic Control (ATCS), curb no-parking zones & transit priority';
        evalMetric = 'Share of days below 100 cap & mean speed recovery (+km/h)';
      } else if (r.avgCongestion >= 75) {
        action = 'Junction bottleneck audit, turn-pocket optimization & dynamic diversion alerts';
        evalMetric = 'TTI trend toward 1.25 & incident clearance time';
      }

      return {
        ...r,
        priorityScore: Number(score.toFixed(1)),
        action,
        evalMetric,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore || a.road.localeCompare(b.road))
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
      tier: idx < 4 ? 'Tier 1: Saturated' : idx < 9 ? 'Tier 2: Elevated' : 'Tier 3: Moderate',
    }));
}

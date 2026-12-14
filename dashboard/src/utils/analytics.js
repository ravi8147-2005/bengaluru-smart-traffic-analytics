import data from '../data/trafficData.json';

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
    const totalIncidents = items.reduce((a, b) => a + b.totalIncidents, 0);
    return {
      observations: obs,
      avgCongestion: Number((sumCong / obs).toFixed(2)),
      avgSpeed: Number((sumSpeed / obs).toFixed(2)),
      avgTTI: Number((sumTTI / obs).toFixed(2)),
      avgVolume: Math.round(sumVol / obs),
      avgCapacity: Number((sumCap / obs).toFixed(1)),
      atCapPct: Number(((100 * atCapCount) / obs).toFixed(1)),
      totalIncidents,
    };
  };

  const summary = combine(filtered);

  // Group by Area
  const areaGroups = new Map();
  filtered.forEach((s) => {
    if (!areaGroups.has(s.area)) areaGroups.set(s.area, []);
    areaGroups.get(s.area).push(s);
  });
  const byArea = Array.from(areaGroups.entries())
    .map(([areaName, items]) => ({ area: areaName, ...combine(items) }))
    .sort((a, b) => b.avgCongestion - a.avgCongestion);

  // Group by Road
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

  // Monthly Series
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

  const maxTotal = Math.max(...rows.map((r) => r.total), 1);
  const maxFatal = Math.max(...rows.map((r) => r.fatal), 1);
  const maxShare = Math.max(...rows.map((r) => (r.total > 0 ? (100 * r.fatal) / r.total : 0)), 1);

  const totalW =
    weights.fatalCount + weights.totalCount + weights.recurrence + weights.fatalRate || 1;

  return rows
    .map((r) => {
      const fatalSharePct = r.total > 0 ? (100 * r.fatal) / r.total : 0;
      const recTot = recTotalMap.get(r.station) || 0;
      const recFat = recFatalMap.get(r.station) || 0;
      const recScore = Math.min(100, ((recTot + recFat) / 6) * 100);

      const sFatal = (r.fatal / maxFatal) * 100;
      const sTotal = (r.total / maxTotal) * 100;
      const sShare = (fatalSharePct / maxShare) * 100;

      const priorityScore =
        (sFatal * weights.fatalCount +
          sTotal * weights.totalCount +
          recScore * weights.recurrence +
          sShare * weights.fatalRate) /
        totalW;

      let archetype = 'Balanced Monitoring';
      let intervention = 'Routine patrol & signage verification';
      let kpi = 'Quarterly crash & fatal-share audit';

      if (fatalSharePct >= 22 && r.fatal >= 20) {
        archetype = 'High-Severity Corridor';
        intervention =
          'Automated speed cameras, street-lighting & pedestrian refuge islands, heavy-vehicle speed calming';
        kpi = 'Fatal crashes / quarter & fatal share (%) vs 3-yr baseline';
      } else if (r.total >= 160 && recTot >= 2) {
        archetype = 'Recurring Volume Hotspot';
        intervention =
          'Junction geometry redesign, peak-hour signal phase tuning, wrong-parking tow enforcement';
        kpi = 'Total crashes / year & Top-10 recurrence exit rate';
      } else if (fatalSharePct >= 20) {
        archetype = 'Severity Outlier';
        intervention = 'Targeted speed & drunk-driving night checks + blackspot road-safety audit';
        kpi = 'Fatal-to-total ratio reduction (target: <16.5%)';
      } else if (r.total >= 120) {
        archetype = 'Urban Conflict Zone';
        intervention = 'Bus-bay demarcation, pedestrian crossing synchronization, helmet/signal ANPR';
        kpi = 'Non-fatal collision frequency & signal compliance rate';
      }

      return {
        ...r,
        fatalSharePct: Number(fatalSharePct.toFixed(2)),
        recTotalYrs: recTot,
        recFatalYrs: recFat,
        priorityScore: Number(priorityScore.toFixed(1)),
        archetype,
        intervention,
        kpi,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
      tier: idx < 8 || item.priorityScore >= 65 ? 'Tier 1: Critical' : idx < 18 || item.priorityScore >= 45 ? 'Tier 2: High' : 'Tier 3: Monitor',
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

  const totalW = weights.congestion + weights.speedDeficit + weights.incidents + weights.capRate || 1;

  return roads
    .map((r) => {
      const sCong = (r.avgCongestion / maxCong) * 100;
      const sSpeed = ((maxSpeed - r.avgSpeed) / speedSpan) * 100;
      const sInc = (r.totalIncidents / maxInc) * 100;
      const sCap = (r.atCapPct / maxCap) * 100;

      const score =
        (sCong * weights.congestion +
          sSpeed * weights.speedDeficit +
          sInc * weights.incidents +
          sCap * weights.capRate) /
        totalW;

      let action = 'Maintain baseline signal timing & incident dispatch';
      let evalMetric = 'Mean corridor speed (km/h) & TTI trend';
      if (r.atCapPct >= 55) {
        action = 'Deploy Adaptive Traffic Control (ATCS), curb no-parking zones & transit priority lanes';
        evalMetric = 'Share of days below cap (<100) & speed recovery (+km/h)';
      } else if (r.avgCongestion >= 75) {
        action = 'Junction bottleneck clearance, turn-pocket optimization & dynamic diversion alerts';
        evalMetric = 'TTI reduction toward 1.25 & incident clearance count';
      }

      return {
        ...r,
        priorityScore: Number(score.toFixed(1)),
        action,
        evalMetric,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
      tier: idx < 4 ? 'Tier 1: Saturated' : idx < 9 ? 'Tier 2: Elevated' : 'Tier 3: Moderate',
    }));
}

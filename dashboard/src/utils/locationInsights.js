import { formatIN } from './formatters.js';

/**
 * Structured 5-part location intelligence:
 * 1. Verified Observations
 * 2. Potential Contributing Factors Requiring Investigation
 * 3. Recommended Site-Level Investigations
 * 4. Possible Interventions
 * 5. Evaluation KPIs
 *
 * Strictly distinguishes observed counts from hypothesized causes.
 */

const STATION_CORRIDOR_CONTEXT = {
  'Int. Aiport': 'Approximate reference near NH-44 Airport Expressway & KIA approach',
  Devanahalli: 'Approximate reference near NH-44 Northern Corridor',
  Chikkajala: 'Approximate reference near NH-44 Yelahanka–Devanahalli stretch',
  Yalahanka: 'Approximate reference near NH-44 / Doddaballapur Road junction',
  Yelahanka: 'Approximate reference near NH-44 / Doddaballapur Road junction',
  Hebbala: 'Approximate reference near Hebbal Flyover (ORR × NH-44)',
  'K R Puram': 'Approximate reference near Old Madras Road (NH-75) × ORR East',
  'K.R.Pura': 'Approximate reference near Old Madras Road (NH-75) × ORR East',
  Whitefield: 'Approximate reference near Whitefield / ITPL road network',
  Mahadevapura: 'Approximate reference near Outer Ring Road East corridor',
  Bellanduru: 'Approximate reference near Outer Ring Road Southeast stretch',
  'HSR Layout': 'Approximate reference near Outer Ring Road South / 27th Main',
  'Electronic City': 'Approximate reference near Elevated Hosur Road (NH-44)',
  Madivala: 'Approximate reference near Silk Board – Hosur Road corridor',
  Kengeri: 'Approximate reference near Mysuru Road (NH-275) × NICE Road',
  Kamakshipalya: 'Approximate reference near Magadi Road / ORR West junction',
  Peenya: 'Approximate reference near Tumkur Road (NH-48) industrial belt',
  Jnanabharathi: 'Approximate reference near Mysuru Road / Nagarabhavi Ring Road',
  Bytarayanapura: 'Approximate reference near Mysuru Road inner arterial',
  Thalagattapura: 'Approximate reference near Kanakapura Road southern arterial',
  Hulimavu: 'Approximate reference near Bannerghatta Road corridor',
  Indiranagar: 'Approximate reference near 100 Feet Road & CMH Road grid',
  'Cubbon Park': 'Approximate reference near Central Business District (CBD)',
  Jayanagar: 'Approximate reference near South Bengaluru arterial grid',
  Yeshwanthpur: 'Approximate reference near Tumkur Road rail/APMC hub',
  Yashawanthapura: 'Approximate reference near Tumkur Road rail/APMC hub',
};

export function getStationWhereWhyHow(
  stationRow,
  avgCityFatalShare = 16.5,
  recTotalYrs = 0,
  recFatalYrs = 0
) {
  if (!stationRow) return null;
  const fatalShare = stationRow.total > 0 ? (100 * stationRow.fatal) / stationRow.total : 0;
  const corridor =
    STATION_CORRIDOR_CONTEXT[stationRow.station] ||
    `Approximate station-jurisdiction centroid (${stationRow.zone} Traffic Zone)`;

  const isHighSeverity = fatalShare >= 20 || stationRow.fatal >= 30;
  const isHighVolume = stationRow.total >= 150;
  const isHighwayLike = [
    'Int. Aiport',
    'Devanahalli',
    'Chikkajala',
    'Yalahanka',
    'Yelahanka',
    'Electronic City',
    'Kengeri',
    'K R Puram',
    'Peenya',
    'Thalagattapura',
    'Hebbala',
  ].includes(stationRow.station);

  // 1. Verified Observations
  const verifiedObservations = [
    `Recorded ${formatIN(stationRow.total)} total crashes in ${stationRow.year}: ${formatIN(
      stationRow.fatal
    )} fatal crashes (${fatalShare.toFixed(2)}% fatal share vs ${avgCityFatalShare.toFixed(
      2
    )}% citywide) and ${formatIN(stationRow.nonFatal)} non-fatal crashes.`,
    stationRow.killed !== null
      ? `Station dataset records ${formatIN(stationRow.killed)} people killed and ${formatIN(
          stationRow.injured
        )} people injured in ${stationRow.year}.`
      : `People killed and injured fields are unreported (NULL) in ${stationRow.year} station extracts; fatal count reflects fatal crash incidents only.`,
  ];
  if (recTotalYrs >= 2 || recFatalYrs >= 2) {
    verifiedObservations.push(
      `Appeared in Bengaluru's Top-10 stations across 2023–2025: ${recTotalYrs}/3 years for total crashes and ${recFatalYrs}/3 years for fatal crashes.`
    );
  }

  // 2. Potential Contributing Factors Requiring Investigation (never claimed as proven)
  const potentialFactors = [];
  if (isHighwayLike && isHighSeverity) {
    potentialFactors.push(
      `Potential speed differentials between highway/freight vehicles and local two-wheelers or pedestrians (hypothesis informed by ${fatalShare.toFixed(
        1
      )}% fatal share along a major arterial).`
    );
  } else if (isHighSeverity) {
    potentialFactors.push(
      `Elevated fatal share (${fatalShare.toFixed(
        1
      )}%) may indicate higher impact speeds, nighttime visibility gaps, or unprotected crossings — requires crash-microdata verification.`
    );
  }
  if (isHighVolume) {
    potentialFactors.push(
      `High incident volume (${formatIN(
        stationRow.total
      )} crashes) may reflect large traffic exposure, multi-lane merging friction, or bus/auto stop conflicts rather than higher per-vehicle risk alone.`
    );
  }
  if (!potentialFactors.length) {
    potentialFactors.push(
      `Moderate crash counts (${formatIN(
        stationRow.total
      )}) may stem from localized turning conflicts, roadside parking friction, or signal compliance gaps.`
    );
  }

  // 3. Recommended Site-Level Investigations
  const siteInvestigations = [
    `Geocode exact FIR crash coordinates inside ${stationRow.station} jurisdiction to isolate specific blackspot stretches (this map plots station-level aggregates only).`,
    isHighSeverity
      ? `Conduct nighttime lighting, speed-profile, and pedestrian-crossing audits at arterial conflict points.`
      : `Audit peak-hour junction turning conflicts, bus-bay encroachment, and signage visibility.`,
    `Measure traffic volume exposure (AADT / vehicle-km) so raw counts can be normalized into true crash rates.`,
  ];

  // 4. Possible Interventions
  const possibleInterventions = isHighSeverity
    ? [
        `Test automated speed enforcement and speed-calming treatments on high-severity arterial segments.`,
        `Upgrade pedestrian refuge islands, guardrails, and high-mast illumination where foot traffic crosses fast lanes.`,
      ]
    : isHighVolume
    ? [
        `Re-engineer conflict geometry, separate turning movements, and enforce tow-away buffers near intersections.`,
        `Synchronize signal phases and demarcate dedicated bus/auto pick-up bays.`,
      ]
    : [
        `Maintain periodic road-marking refreshes, intersection visibility trimming, and targeted helmet/signal checks.`,
      ];

  // 5. Evaluation KPIs
  const evaluationKpis = [
    `Quarterly fatal crashes and fatal crash share (%) compared against ${stationRow.station}'s 2023–2025 baseline.`,
    `Before-vs-after comparison against untreated control stations in ${stationRow.zone} Zone (accounting for station boundary stability).`,
  ];

  return {
    kind: 'station',
    title: stationRow.station,
    subtitle: `${stationRow.zone} Traffic Zone • ${stationRow.year} (Station Aggregate)`,
    where: corridor,
    verifiedObservations,
    potentialFactors,
    siteInvestigations,
    possibleInterventions,
    evaluationKpis,
    peopleAdvisory: isHighSeverity
      ? `Commuters: Strict helmet & seatbelt compliance and heightened caution at arterial crossings; station records show an elevated share of fatal collisions.`
      : `Commuters: Expect turning/merge friction near busy intersections; allow buffer around peak hours.`,
    businessAdvisory: isHighVolume
      ? `Fleet & Logistics: High crash-volume jurisdiction can disrupt delivery SLAs; enforce driver speed/helmet telemetry and stagger shift shuttles.`
      : `Fleet & Logistics: Standard defensive-driving protocols and peak-hour route buffers recommended.`,
    fatalShare: Number(fatalShare.toFixed(2)),
    recTotalYrs,
    recFatalYrs,
  };
}

const ROAD_CORRIDOR_CONTEXT = {
  'Sony World Junction': 'Approximate pin for Koramangala Inner Ring Road × 80 Feet Road junction',
  'Sarjapur Road': 'Approximate pin for Sarjapur Road corridor (Koramangala–ORR link)',
  'Anil Kumble Circle': 'Approximate pin for M.G. Road × Queen’s Road CBD circle',
  'Trinity Circle': 'Approximate pin for M.G. Road eastern junction',
  'CMH Road': 'Approximate pin for Indiranagar CMH Road commercial corridor',
  '100 Feet Road': 'Approximate pin for Indiranagar 100 Feet Road arterial',
  'Hebbal Flyover': 'Approximate pin for Hebbal Flyover interchange (ORR × NH-44)',
  'Ballari Road': 'Approximate pin for Ballari Road (NH-44) arterial',
  'South End Circle': 'Approximate pin for Jayanagar South End Circle',
  'Jayanagar 4th Block': 'Approximate pin for Jayanagar 4th Block commercial hub',
  'ITPL Main Road': 'Approximate pin for Whitefield ITPL Main Road corridor',
  'Marathahalli Bridge': 'Approximate pin for Marathahalli Bridge (ORR × Old Airport Rd)',
  'Yeshwanthpur Circle': 'Approximate pin for Yeshwanthpur Circle (Tumkur Rd)',
  'Tumkur Road': 'Approximate pin for Tumkur Road (NH-48) corridor',
  'Hosur Road': 'Approximate pin for Hosur Road (NH-44) Electronic City stretch',
  'Silk Board Junction': 'Approximate pin for Silk Board Junction (ORR × Hosur Rd)',
};

export function getCorridorWhereWhyHow(roadRow) {
  if (!roadRow) return null;
  const where = ROAD_CORRIDOR_CONTEXT[roadRow.road] || `Approximate reference for ${roadRow.area} corridor`;
  const isSaturated = roadRow.atCapPct >= 55;
  const extraMinutesPer30 = Math.round((roadRow.avgTTI - 1) * 30);

  const verifiedObservations = [
    `Historical dataset average (Jan 2022–Aug 9, 2024, ${formatIN(
      roadRow.observations
    )} daily-area-road records): Congestion Index ${roadRow.avgCongestion}, Avg Speed ${
      roadRow.avgSpeed
    } km/h, Travel Time Index ${roadRow.avgTTI}x.`,
    `Hits the ceiling cap (congestion_level = 100) on ${roadRow.atCapPct}% of observed records; cumulative dataset incident_reports field: ${formatIN(
      roadRow.totalIncidents
    )} (not equivalent to police crash records).`,
    `Average traffic volume metric in dataset: ${formatIN(roadRow.avgVolume)} (observation interval/units unverified; no time-of-day field).`,
  ];

  const potentialFactors = [
    isSaturated
      ? `Frequent cap-100 readings (${roadRow.atCapPct}%) suggest demand routinely meets or exceeds the model ceiling, potentially masking even sharper peak delays.`
      : `Moderate-to-high congestion (${roadRow.avgCongestion}) with ${formatIN(
          roadRow.totalIncidents
        )} dataset incident reports may reflect intersection queue spillback or curb-side friction.`,
    `Because the dataset lacks hourly timestamps, morning/evening rush-hour peaks cannot be inferred or separated from off-peak periods.`,
  ];

  const siteInvestigations = [
    `Collect 15-minute / hourly speed and queue-length telemetry along ${roadRow.road} to verify true peak windows and uncapped travel times.`,
    `Audit curb parking, bus-bay blockages, and signal cycle saturation at bottleneck intersections.`,
  ];

  const possibleInterventions = isSaturated
    ? [
        `Pilot Adaptive Traffic Signal Control (ATCS), strict no-parking enforcement near junctions, and dedicated transit/bus bays.`,
        `Pre-stage rapid incident recovery units nearby to minimize secondary queue spillback.`,
      ]
    : [
        `Optimize turn-pocket signal phasing, clear roadside encroachments, and publish dynamic route advisories.`,
      ];

  const evaluationKpis = [
    `Reduction in share of days hitting the 100 congestion cap (baseline: ${roadRow.atCapPct}%) and lift in mean speed (+km/h from ${roadRow.avgSpeed}).`,
    `Sustained Travel Time Index reduction toward 1.25x paired with hourly peak-hour monitoring.`,
  ];

  return {
    kind: 'corridor',
    title: roadRow.road,
    subtitle: `${roadRow.area} • Historical Corridor (Jan 2022–Aug 2024)`,
    where,
    verifiedObservations,
    potentialFactors,
    siteInvestigations,
    possibleInterventions,
    evaluationKpis,
    peopleAdvisory: `Commuters: In this historical dataset, a 30-min free-flow trip scales to ~${
      30 + extraMinutesPer30
    } min at TTI ${roadRow.avgTTI}x; metro or off-peak travel helps avoid chronic bottlenecks.`,
    businessAdvisory: `Fleet & Employers: ${
      isSaturated
        ? `High saturation (${roadRow.atCapPct}% capped days) creates delivery variance; consider staggered office shifts and early-morning commercial dispatch.`
        : `Factor +${Math.round((roadRow.avgTTI - 1) * 100)}% travel-time buffer into ${
            roadRow.area
          } logistics SLAs.`
    }`,
    extraMinutesPer30,
  };
}

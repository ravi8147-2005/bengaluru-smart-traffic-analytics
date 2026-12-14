/**
 * Evidence-grounded Where / What / Why / How intelligence for Bengaluru traffic locations.
 * Keeps police-station crash metrics strictly separate from corridor congestion metrics.
 */

const STATION_CORRIDOR_CONTEXT = {
  'Int. Aiport': 'NH-44 Airport Expressway & Kempegowda International Airport approach',
  Devanahalli: 'NH-44 Northern Peri-Urban Freight & Airport Corridor',
  Chikkajala: 'NH-44 High-Speed Airport Arterial & Yelahanka-Devanahalli Stretch',
  'Yalahanka': 'NH-44 / Doddaballapur Road Junction & Northern Urban Gateway',
  'Yelahanka': 'NH-44 / Doddaballapur Road Junction & Northern Urban Gateway',
  Hebbala: 'Hebbal Flyover Interchange (ORR × NH-44 Ballari Road)',
  'K R Puram': 'Old Madras Road (NH-75) × Outer Ring Road Eastern Bottleneck',
  'K.R.Pura': 'Old Madras Road (NH-75) × Outer Ring Road Eastern Bottleneck',
  Whitefield: 'ITPL Main Road & Whitefield Tech-Park Employment Belt',
  Mahadevapura: 'Outer Ring Road East IT Corridor & Marathahalli-KR Puram Link',
  Bellanduru: 'Outer Ring Road Southeast Tech Hub & Sarjapur-Ecospace Stretch',
  'HSR Layout': 'Outer Ring Road South & 27th Main Commercial/Residential Grid',
  'Electronic City': 'Elevated Hosur Road (NH-44) & Southern Industrial/IT Hub',
  Madivala: 'Silk Board – Hosur Road Junction & Intercity Bus Transit Gate',
  Kengeri: 'Mysuru Road (NH-275) × NICE Road Western Entry Corridor',
  Kamakshipalya: 'Magadi Road / Outer Ring Road West Dense Mixed-Traffic Hub',
  Peenya: 'Tumkur Road (NH-48) & Peenya Industrial Freight Estate',
  Jnanabharathi: 'Mysuru Road / Nagarabhavi University & Ring Road West Corridor',
  Bytarayanapura: 'Mysuru Road Inner Arterial & Satellite Bus Terminal Stretch',
  Thalagattapura: 'Kanakapura Road Southern Metro & Peripheral Arterial',
  Hulimavu: 'Bannerghatta Road Southern Residential & Commercial Corridor',
  Indiranagar: '100 Feet Road & CMH Road Metro/Commercial Grid',
  'Cubbon Park': 'Central Business District (CBD) & Vidhana Soudha Civic Core',
  Jayanagar: 'South Bengaluru Planned Grid & Metro Interchange',
  Yeshwanthpur: 'Tumkur Road Rail/APMC Freight & Metro Multimodal Hub',
  Yashawanthapura: 'Tumkur Road Rail/APMC Freight & Metro Multimodal Hub',
};

export function getStationWhereWhyHow(stationRow, avgCityFatalShare = 16.5, recTotalYrs = 0, recFatalYrs = 0) {
  if (!stationRow) return null;
  const fatalShare = stationRow.total > 0 ? (100 * stationRow.fatal) / stationRow.total : 0;
  const corridor =
    STATION_CORRIDOR_CONTEXT[stationRow.station] ||
    `${stationRow.zone} Zone urban arterial & neighborhood road network`;

  const isHighSeverity = fatalShare >= 20 || stationRow.fatal >= 30;
  const isHighVolume = stationRow.total >= 150;
  const isHighwayLike = [
    'Int. Aiport', 'Devanahalli', 'Chikkajala', 'Yalahanka', 'Yelahanka',
    'Electronic City', 'Kengeri', 'K R Puram', 'Peenya', 'Thalagattapura', 'Hebbala',
  ].includes(stationRow.station);

  // WHY (grounded in crash profile + corridor typology)
  const whyReasons = [];
  if (isHighwayLike && isHighSeverity) {
    whyReasons.push(
      `High-speed highway & freight traffic mixes with local two-wheelers and crossing pedestrians (${fatalShare.toFixed(1)}% fatal share vs ${avgCityFatalShare.toFixed(1)}% city avg).`
    );
  } else if (isHighSeverity) {
    whyReasons.push(
      `Elevated crash severity (${fatalShare.toFixed(1)}% fatal share) indicates high impact speeds, vulnerable road-user exposure, or nighttime visibility gaps.`
    );
  }
  if (isHighVolume) {
    whyReasons.push(
      `High conflict density (${stationRow.total} crashes in ${stationRow.year}) driven by multi-lane merges, bus/auto stops, and peak commuter volume.`
    );
  }
  if (recTotalYrs >= 2 || recFatalYrs >= 2) {
    whyReasons.push(
      `Structural recurring hotspot: appeared in Bengaluru's Top 10 across ${Math.max(recTotalYrs, recFatalYrs)} of 3 years (2023–2025), showing persistent road-design issues rather than one-off spikes.`
    );
  }
  if (!whyReasons.length) {
    whyReasons.push(
      `Moderate urban collision pattern (${stationRow.total} crashes, ${fatalShare.toFixed(1)}% fatal share) linked to routine intersection turning conflicts and parking friction.`
    );
  }

  // HOW IT AFFECTS PEOPLE
  const peopleImpact = isHighSeverity
    ? `Elevated life-safety risk for two-wheeler riders and pedestrians along ${corridor}. Strict helmet use, avoiding heavy-vehicle blind spots, and using signalized crossings/footbridges are essential.`
    : `Commuters face frequent minor-collision delays and unpredictable lane blockages around busy turns. Expect sudden braking near bus bays and un-channelized merges.`;

  // HOW IT AFFECTS BUSINESSES
  const businessImpact = isHighVolume
    ? `High crash disruption risk causes unscheduled employee shuttle delays and last-mile SLA misses. Logistics fleets should enforce speed limiters, route outside peak shift-change hours, and audit driver safety.`
    : `Moderate incident risk for local deliveries; schedule fleet dispatch with buffer around evening peak hours and enforce helmet/seatbelt compliance for field staff.`;

  // HOW GOVERNMENT CAN CONTROL IT
  const govtAction = isHighSeverity
    ? `Deploy automated speed cameras, raised pedestrian crossings, high-mast street lighting, and heavy-vehicle speed calming across ${stationRow.station} blackspots.`
    : isHighVolume
    ? `Re-engineer junction geometry, enforce tow-away no-parking buffers near turns, and optimize signal phasing to cut side-swipe conflicts.`
    : `Maintain quarterly blackspot reviews, clear signage/road markings, and targeted helmet & signal-jump camera enforcement.`;

  return {
    kind: 'station',
    title: stationRow.station,
    subtitle: `${stationRow.zone} Traffic Police Zone • ${stationRow.year}`,
    where: corridor,
    why: whyReasons,
    peopleImpact,
    businessImpact,
    govtAction,
    fatalShare: Number(fatalShare.toFixed(2)),
    recTotalYrs,
    recFatalYrs,
  };
}

const ROAD_CORRIDOR_CONTEXT = {
  'Sony World Junction': 'Koramangala Inner Ring Road × 80 Feet Road 4-way convergence',
  'Sarjapur Road': 'Southeast IT-Park & residential feeder linking ORR (Iblur) to Koramangala',
  'Anil Kumble Circle': 'Central M.G. Road × Queen’s Road CBD civic & metro intersection',
  'Trinity Circle': 'M.G. Road eastern gateway feeding Indiranagar, Ulsoor & Halasuru',
  'CMH Road': 'Indiranagar commercial spine beneath Namma Metro Purple Line',
  '100 Feet Road': 'Indiranagar high-density retail, dining & cross-city arterial',
  'Hebbal Flyover': 'Northern ORR × NH-44 Airport highway multi-ramp bottleneck',
  'Ballari Road': 'NH-44 Airport–CBD high-volume express arterial',
  'South End Circle': 'Jayanagar 6-way radial junction & Metro Green Line hub',
  'Jayanagar 4th Block': 'South Bengaluru major shopping complex & BMTC bus hub',
  'ITPL Main Road': 'Whitefield tech-campus spine connecting Hoodi, Hope Farm & EPIP',
  'Marathahalli Bridge': 'Outer Ring Road × Old Airport Road major east-side choke point',
  'Yeshwanthpur Circle': 'Tumkur Road (NH-48) × Rail Terminal & APMC freight gateway',
  'Tumkur Road': 'Northwest NH-48 industrial & intercity freight arterial',
  'Hosur Road': 'Southeast NH-44 corridor connecting Silk Board to Electronic City',
  'Silk Board Junction': 'ORR × Hosur Road major southern interchange & transit bottleneck',
};

export function getCorridorWhereWhyHow(roadRow) {
  if (!roadRow) return null;
  const where = ROAD_CORRIDOR_CONTEXT[roadRow.road] || `${roadRow.area} urban arterial corridor`;
  const isSaturated = roadRow.atCapPct >= 55;
  const isElevated = roadRow.avgCongestion >= 75;

  const extraMinutesPer30 = Math.round((roadRow.avgTTI - 1) * 30);

  const why = [];
  if (isSaturated) {
    why.push(
      `Hits the dataset ceiling (congestion index = 100) on ${roadRow.atCapPct}% of observed days, showing chronic demand exceeding road width and signal capacity.`
    );
  }
  if (roadRow.avgVolume >= 30000) {
    why.push(
      `Heavy daily volume (${Math.round(roadRow.avgVolume).toLocaleString('en-IN')} vehicles/day) compresses average speeds down to ${roadRow.avgSpeed} km/h.`
    );
  } else {
    why.push(
      `Average congestion of ${roadRow.avgCongestion} with ${roadRow.totalIncidents.toLocaleString('en-IN')} logged incidents creates recurring stop-and-go queues (${roadRow.avgSpeed} km/h avg).`
    );
  }

  const peopleImpact = `A trip that takes 30 min in free flow averages ~${30 + extraMinutesPer30} min here (TTI ${roadRow.avgTTI}x). ${
    isSaturated
      ? 'Use Namma Metro or shift discretionary trips outside core daytime windows, as even weekends stay heavily congested.'
      : 'Plan +10–15 min buffer around peak office movement and watch for incident slowdowns.'
  }`;

  const businessImpact = `${
    isSaturated
      ? `Severe reliability risk for deliveries, field service & office shuttles (${roadRow.atCapPct}% capped days). Businesses should stagger employee shift timings (pre-8:30 AM / post-10:30 AM), promote WFH/shuttle pooling, and dispatch commercial freight early morning.`
      : `Moderate travel-time variance (TTI ${roadRow.avgTTI}x). Build +${Math.round(
          (roadRow.avgTTI - 1) * 100
        )}% time slack into delivery SLAs along ${roadRow.area}.`
  }`;

  const govtAction = isSaturated
    ? `Deploy Adaptive Traffic Signals (ATCS), enforce strict curb no-parking zones, create dedicated bus-bay pockets, and pre-stage tow/breakdown recovery teams.`
    : isElevated
    ? `Optimize turning-pocket signal phases, clear roadside encroachments, and add hourly sensor granularity to pinpoint peak-hour triggers.`
    : `Preserve corridor flow with dynamic diversion alerts and rapid incident clearance.`;

  return {
    kind: 'corridor',
    title: roadRow.road,
    subtitle: `${roadRow.area} • Congestion Corridor (2022–Aug 2024)`,
    where,
    why,
    peopleImpact,
    businessImpact,
    govtAction,
    extraMinutesPer30,
  };
}

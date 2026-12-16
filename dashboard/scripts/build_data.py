import csv
import json
import collections
import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "Bengaluru_SQL_Project_Step6" / "data"
OUT_PATH = ROOT / "dashboard" / "src" / "data" / "trafficData.json"
OUT_PATH.parent.mkdir(parents=True, exist_ok=True)


def to_int(val):
    return int(val) if val not in (None, "") else None


def to_float(val):
    return float(val) if val not in (None, "") else None


# Approximate geographic coordinates (lat, lng) within Bengaluru for schematic hotspot mapping
STATION_LATLNG = {
    # North Zone
    "Int. Aiport": (13.1986, 77.7066),
    "Devanahalli": (13.2473, 77.7126),
    "Chikkajala": (13.1490, 77.6380),
    "Chikjala": (13.1490, 77.6380),
    "Yalahanka": (13.1007, 77.5963),
    "Yelahanka": (13.1007, 77.5963),
    "Hebbala": (13.0354, 77.5988),
    "Kodigehalli": (13.0620, 77.5880),
    "Hennuru": (13.0445, 77.6435),
    "Jalahalli": (13.0466, 77.5477),
    "Chikkabanavara": (13.0811, 77.5023),
    "Peenya": (13.0285, 77.5197),
    "Yashawanthapura": (13.0250, 77.5468),
    "Y.Pura": (13.0250, 77.5468),
    "R T Nagar": (13.0205, 77.5965),
    "RT Nagar": (13.0205, 77.5965),
    "Malleshwaram": (13.0055, 77.5692),
    "Malleswaram": (13.0055, 77.5692),
    "Rajajinagar": (12.9982, 77.5530),
    # East Zone
    "K R Puram": (13.0075, 77.6959),
    "K.R.Pura": (13.0075, 77.6959),
    "Whitefield": (12.9698, 77.7499),
    "White Field": (12.9698, 77.7499),
    "Mahadevapura": (12.9912, 77.6873),
    "Banasawadi": (13.0142, 77.6518),
    "K G Halli": (13.0226, 77.6248),
    "Indiranagar": (12.9784, 77.6408),
    "Halasooru": (12.9817, 77.6285),
    "Ulsoor": (12.9817, 77.6285),
    "Pulikeshinagar": (12.9998, 77.6147),
    "F.Town": (12.9998, 77.6147),
    "Shivajinagar": (12.9857, 77.6057),
    "S.S.Nagar": (12.9857, 77.6057),
    "Cubbon Park": (12.9763, 77.5929),
    "H.Grounds": (12.9875, 77.5877),
    "Ashokanagar": (12.9665, 77.6032),
    "U.Gate": (12.9685, 77.5900),
    "W.Garden": (12.9592, 77.5925),
    "Airport": (12.9595, 77.6650),
    # South Zone
    "Bellanduru": (12.9279, 77.6762),
    "HSR Layout": (12.9121, 77.6446),
    "Electronic City": (12.8452, 77.6602),
    "Madivala": (12.9226, 77.6174),
    "Micolayout": (12.9056, 77.6095),
    "Mico layout": (12.9056, 77.6095),
    "Adugodi": (12.9428, 77.6085),
    "Hulimavu": (12.8780, 77.6040),
    "HuliMavu": (12.8780, 77.6040),
    "JP Nagar": (12.9063, 77.5857),
    "Jayanagar": (12.9299, 77.5824),
    "Basavanagudi": (12.9406, 77.5738),
    "Banashankari": (12.9255, 77.5468),
    "K S Layout": (12.9070, 77.5625),
    "K.Swamy Lyt.": (12.9070, 77.5625),
    "Thalagattapura": (12.8665, 77.5405),
    "VV Puram": (12.9525, 77.5762),
    # West Zone
    "Kamakshipalya": (12.9840, 77.5230),
    "Kengeri": (12.9077, 77.4820),
    "Jnanabharathi": (12.9410, 77.5030),
    "Bytarayanapura": (12.9555, 77.5390),
    "B.Pura": (12.9555, 77.5390),
    "Vijayanagar": (12.9719, 77.5331),
    "Magadi Road": (12.9765, 77.5540),
    "Chamarajpet": (12.9570, 77.5620),
    "Chamarajapet": (12.9570, 77.5620),
    "City Market": (12.9630, 77.5765),
    "Chickpet": (12.9690, 77.5760),
    "Sheshadripuram/Chickpet": (12.9885, 77.5760),
    "Upparpet": (12.9750, 77.5730),
}

OFFENCE_GROUPS = {
    "Rider- without Helmet": "Helmet & Safety Gear",
    "Pillion Rider- without Helmet": "Helmet & Safety Gear",
    "Without Safety belt": "Helmet & Safety Gear",
    "Triple riding": "Helmet & Safety Gear",
    "Wrong parking": "Parking & Obstruction",
    "Footpath parking": "Parking & Obstruction",
    "Parked at Intersection": "Parking & Obstruction",
    "Parked at BMTC bus stop": "Parking & Obstruction",
    "Jumping traffic signal": "Signals, Lane & Entry",
    "No Entry": "Signals, Lane & Entry",
    "Lane discipline": "Signals, Lane & Entry",
    "Over taking by left": "Signals, Lane & Entry",
    "HTV prohibited": "Signals, Lane & Entry",
    "Riding on Footpath": "Signals, Lane & Entry",
    "Over speeding": "Speed, Reckless & DUI",
    "Reckless driving": "Speed, Reckless & DUI",
    "Drunken driving": "Speed, Reckless & DUI",
    "Using Mobile phone": "Speed, Reckless & DUI",
    "Zig Zag Driving": "Speed, Reckless & DUI",
    "Racing and trials of speed": "Speed, Reckless & DUI",
}


def get_offence_group(name):
    return OFFENCE_GROUPS.get(name, "Vehicle, Docs & Compliance")


def build():
    # 1. Crashes
    crashes = []
    with open(DATA_DIR / "crashes.csv", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            lat, lng = STATION_LATLNG.get(row["police_station"], (None, None))
            crashes.append({
                "year": int(row["year"]),
                "zone": row["zone"],
                "subDivision": row["sub_division"] or None,
                "station": row["police_station"],
                "fatal": to_int(row["fatal_crashes"]) or 0,
                "killed": to_int(row["people_killed"]),
                "nonFatal": to_int(row["non_fatal_crashes"]) or 0,
                "injured": to_int(row["people_injured"]),
                "total": to_int(row["total_crashes"]) or 0,
                "lat": lat,
                "lng": lng,
            })

    # Yearly crash aggregates
    yr_map = collections.defaultdict(lambda: {
        "stations": 0, "total": 0, "fatal": 0, "nonFatal": 0,
        "killed": 0, "killedKnown": False, "injured": 0, "injuredKnown": False
    })
    for c in crashes:
        m = yr_map[c["year"]]
        m["stations"] += 1
        m["total"] += c["total"]
        m["fatal"] += c["fatal"]
        m["nonFatal"] += c["nonFatal"]
        if c["killed"] is not None:
            m["killed"] += c["killed"]
            m["killedKnown"] = True
        if c["injured"] is not None:
            m["injured"] += c["injured"]
            m["injuredKnown"] = True

    crash_yearly = []
    for y in sorted(yr_map):
        m = yr_map[y]
        crash_yearly.append({
            "year": y,
            "stations": m["stations"],
            "total": m["total"],
            "fatal": m["fatal"],
            "nonFatal": m["nonFatal"],
            "fatalSharePct": round(100.0 * m["fatal"] / m["total"], 2) if m["total"] else 0,
            "killed": m["killed"] if m["killedKnown"] else None,
            "injured": m["injured"] if m["injuredKnown"] else None,
        })

    # Recurring Top-10 stations (2023-2025) matching SQL ROW_NUMBER tie-break
    rec_total_map = collections.defaultdict(list)
    rec_fatal_map = collections.defaultdict(list)
    for y in (2023, 2024, 2025):
        yr_rows = [c for c in crashes if c["year"] == y]
        for rk, c in enumerate(sorted(yr_rows, key=lambda x: (-x["total"], x["station"]))[:10], 1):
            rec_total_map[c["station"]].append({"year": y, "rank": rk, "value": c["total"], "zone": c["zone"]})
        for rk, c in enumerate(sorted(yr_rows, key=lambda x: (-x["fatal"], x["station"]))[:10], 1):
            rec_fatal_map[c["station"]].append({"year": y, "rank": rk, "value": c["fatal"], "zone": c["zone"]})

    # Full 3-year (2023-2025) crash sums per station for verified totals
    station_3yr_total = collections.defaultdict(int)
    station_3yr_fatal = collections.defaultdict(int)
    for c in crashes:
        if 2023 <= c["year"] <= 2025:
            station_3yr_total[c["station"]] += c["total"]
            station_3yr_fatal[c["station"]] += c["fatal"]

    recurring_total = [
        {
            "station": st,
            "zone": vals[-1]["zone"],
            "appearances": len(vals),
            "years": [v["year"] for v in vals],
            "details": vals,
            "sumCrashes": sum(v["value"] for v in vals),
            "full3YrTotal": station_3yr_total[st],
        }
        for st, vals in rec_total_map.items() if len(vals) >= 2
    ]
    recurring_total.sort(key=lambda x: (-x["appearances"], -x["sumCrashes"], x["station"]))

    recurring_fatal = [
        {
            "station": st,
            "zone": vals[-1]["zone"],
            "appearances": len(vals),
            "years": [v["year"] for v in vals],
            "details": vals,
            "sumFatal": sum(v["value"] for v in vals),
            "full3YrFatal": station_3yr_fatal[st],
        }
        for st, vals in rec_fatal_map.items() if len(vals) >= 2
    ]
    recurring_fatal.sort(key=lambda x: (-x["appearances"], -x["sumFatal"], x["station"]))

    # 2. Offences & Totals
    offences = []
    with open(DATA_DIR / "offences.csv", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            offences.append({
                "year": int(row["year"]),
                "offence": row["offence"],
                "cases": to_int(row["cases"]),
                "group": get_offence_group(row["offence"]),
            })

    offence_totals = []
    with open(DATA_DIR / "offence_totals.csv", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            y = int(row["year"])
            rec = int(row["recorded_cases"])
            yr_offs = [o for o in offences if o["year"] == y]
            summed = sum(o["cases"] for o in yr_offs if o["cases"] is not None)
            missing_cnt = sum(1 for o in yr_offs if o["cases"] is None)
            offence_totals.append({
                "year": y,
                "recordedCases": rec,
                "summedCategories": summed,
                "difference": rec - summed,
                "missingCategories": missing_cnt,
            })

    # 3. Enforcement
    enforcement = []
    with open(DATA_DIR / "enforcement.csv", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            tot = int(row["total_cases_booked"])
            fine = float(row["total_fine_collected"])
            auto = int(row["automation_cases"])
            enforcement.append({
                "year": int(row["year"]),
                "totalCases": tot,
                "fineCollected": fine,
                "fineCrores": round(fine / 1e7, 2),
                "automationCases": auto,
                "manualCases": tot - auto,
                "automationSharePct": round(100.0 * auto / tot, 2) if tot else 0,
                "avgFinePerCase": round(fine / tot, 2) if tot else 0,
            })

    # 4. Drink & Drive
    drink_drive = []
    with open(DATA_DIR / "drink_drive.csv", encoding="utf-8") as f:
        for idx, row in enumerate(csv.DictReader(f), 1):
            drink_drive.append({
                "monthIndex": idx,
                "month": row["month"],
                "shortMonth": row["month"][:3],
                "y2016": to_int(row["cases_2016"]),
                "y2017": to_int(row["cases_2017"]),
                "y2018": to_int(row["cases_2018"]),
            })

    # 5. Congestion (aggregated cleanly for instant interactive slicing)
    cong_rows = []
    with open(DATA_DIR / "congestion.csv", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            d = datetime.date.fromisoformat(row["obs_date"])
            cong_rows.append({
                "date": row["obs_date"],
                "year": d.year,
                "ym": row["obs_date"][:7],
                "dayType": "Weekend" if d.weekday() >= 5 else "Weekday",
                "area": row["area"],
                "road": row["road"],
                "volume": float(row["traffic_volume"]),
                "speed": float(row["average_speed"]),
                "tti": float(row["travel_time_index"]),
                "congestion": float(row["congestion_level"]),
                "capacity": float(row["capacity_utilization"]),
                "incidents": int(row["incident_reports"]),
            })

    def agg_cong(rows):
        n = len(rows)
        if not n:
            return None
        at_cap = sum(1 for r in rows if r["congestion"] == 100.0)
        tti_cap = sum(1 for r in rows if r["tti"] == 1.5)
        return {
            "observations": n,
            "avgCongestion": round(sum(r["congestion"] for r in rows) / n, 2),
            "avgSpeed": round(sum(r["speed"] for r in rows) / n, 2),
            "avgTTI": round(sum(r["tti"] for r in rows) / n, 3),
            "avgVolume": round(sum(r["volume"] for r in rows) / n, 0),
            "avgCapacity": round(sum(r["capacity"] for r in rows) / n, 2),
            "totalIncidents": sum(r["incidents"] for r in rows),
            "atCapCount": at_cap,
            "atCapPct": round(100.0 * at_cap / n, 1),
            "ttiAtCapCount": tti_cap,
            "ttiAtCapPct": round(100.0 * tti_cap / n, 1),
        }

    road_meta_buckets = collections.defaultdict(list)
    monthly_area_day = collections.defaultdict(list)
    for r in cong_rows:
        road_meta_buckets[(r["year"], r["area"], r["road"], r["dayType"])].append(r)
        monthly_area_day[(r["ym"], r["area"], r["dayType"])].append(r)

    cong_road_slices = []
    for (year, area, road, day_type), rows in sorted(road_meta_buckets.items()):
        s = agg_cong(rows)
        cong_road_slices.append({
            "year": year,
            "area": area,
            "road": road,
            "dayType": day_type,
            "sumCong": sum(r["congestion"] for r in rows),
            "sumSpeed": sum(r["speed"] for r in rows),
            "sumTTI": sum(r["tti"] for r in rows),
            "sumVol": sum(r["volume"] for r in rows),
            "sumCap": sum(r["capacity"] for r in rows),
            "ttiAtCapCount": sum(1 for r in rows if r["tti"] == 1.5),
            **s,
        })

    cong_monthly_slices = []
    for (ym, area, day_type), rows in sorted(monthly_area_day.items()):
        n = len(rows)
        cong_monthly_slices.append({
            "ym": ym,
            "year": int(ym[:4]),
            "area": area,
            "dayType": day_type,
            "observations": n,
            "sumCong": round(sum(r["congestion"] for r in rows), 2),
            "sumSpeed": round(sum(r["speed"] for r in rows), 2),
            "sumTTI": round(sum(r["tti"] for r in rows), 3),
            "sumVol": round(sum(r["volume"] for r in rows), 1),
            "incidents": sum(r["incidents"] for r in rows),
            "atCapCount": sum(1 for r in rows if r["congestion"] == 100.0),
        })

    ROAD_LATLNG = {
        "Sony World Junction": (12.9362, 77.6285),
        "Sarjapur Road": (12.9255, 77.6510),
        "Anil Kumble Circle": (12.9760, 77.5998),
        "Trinity Circle": (12.9730, 77.6170),
        "CMH Road": (12.9788, 77.6435),
        "100 Feet Road": (12.9735, 77.6410),
        "Hebbal Flyover": (13.0358, 77.5970),
        "Ballari Road": (13.0460, 77.5930),
        "South End Circle": (12.9368, 77.5795),
        "Jayanagar 4th Block": (12.9295, 77.5835),
        "ITPL Main Road": (12.9850, 77.7365),
        "Marathahalli Bridge": (12.9569, 77.7011),
        "Yeshwanthpur Circle": (13.0238, 77.5504),
        "Tumkur Road": (13.0320, 77.5350),
        "Hosur Road": (12.8650, 77.6550),
        "Silk Board Junction": (12.9177, 77.6238),
    }

    payload = {
        "metadata": {
            "generatedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "crashRows": len(crashes),
            "offenceRows": len(offences),
            "enforcementRows": len(enforcement),
            "drinkDriveRows": len(drink_drive),
            "congestionRows": len(cong_rows),
            "congestionDateRange": ["2022-01-01", "2024-08-09"],
            "areas": sorted({r["area"] for r in cong_rows}),
            "zones": sorted({c["zone"] for c in crashes}),
            "roadCoords": ROAD_LATLNG,
        },
        "crashes": crashes,
        "crashYearly": crash_yearly,
        "recurringTotal": recurring_total,
        "recurringFatal": recurring_fatal,
        "offences": offences,
        "offenceTotals": offence_totals,
        "enforcement": enforcement,
        "drinkDrive": drink_drive,
        "congestionSummary": agg_cong(cong_rows),
        "congestionRoadSlices": cong_road_slices,
        "congestionMonthlySlices": cong_monthly_slices,
    }

    OUT_PATH.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {OUT_PATH} ({OUT_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    build()

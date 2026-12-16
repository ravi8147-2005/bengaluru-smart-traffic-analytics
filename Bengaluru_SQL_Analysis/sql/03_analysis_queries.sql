-- STEP 6: PostgreSQL analytical queries
-- 1. Import checks (expected rows are in README).
SELECT 'crashes' dataset, COUNT(*) rows FROM traffic.crashes
UNION ALL SELECT 'offences',COUNT(*) FROM traffic.offences
UNION ALL SELECT 'offence_totals',COUNT(*) FROM traffic.offence_totals
UNION ALL SELECT 'enforcement',COUNT(*) FROM traffic.enforcement
UNION ALL SELECT 'drink_drive',COUNT(*) FROM traffic.drink_drive
UNION ALL SELECT 'congestion',COUNT(*) FROM traffic.congestion;

-- 2. Crash year totals; 2018–2025 station coverage changes.
SELECT year, COUNT(*) stations, SUM(total_crashes) total_crashes,
 SUM(fatal_crashes) fatal_crashes, SUM(people_killed) people_killed
FROM traffic.crashes GROUP BY year ORDER BY year;

-- 3. Top ten police stations for total crashes in 2025.
SELECT police_station, total_crashes, fatal_crashes
FROM traffic.crashes WHERE year=2025
ORDER BY total_crashes DESC, police_station LIMIT 10;

-- 4. Recurring high-count stations: top ten per year, 2023–2025.
WITH ranks AS (
 SELECT year, police_station, total_crashes,
 ROW_NUMBER() OVER(PARTITION BY year ORDER BY total_crashes DESC, police_station) rn
 FROM traffic.crashes WHERE year BETWEEN 2023 AND 2025
)
SELECT police_station, COUNT(*) top_ten_appearances,
 STRING_AGG(year::text, ', ' ORDER BY year) years
FROM ranks WHERE rn <= 10 GROUP BY police_station
HAVING COUNT(*) >= 2 ORDER BY top_ten_appearances DESC, police_station;

-- 5. Repeat for fatal crashes, keeping metric distinct from deaths.
WITH ranks AS (
 SELECT year, police_station, fatal_crashes,
 ROW_NUMBER() OVER(PARTITION BY year ORDER BY fatal_crashes DESC, police_station) rn
 FROM traffic.crashes WHERE year BETWEEN 2023 AND 2025
)
SELECT police_station, COUNT(*) top_ten_appearances,
 STRING_AGG(year::text, ', ' ORDER BY year) years
FROM ranks WHERE rn <= 10 GROUP BY police_station
HAVING COUNT(*) >= 2 ORDER BY top_ten_appearances DESC, police_station;

-- 6. Verify annual offence category totals (NULL means unknown, not zero).
SELECT t.year, t.recorded_cases, SUM(o.cases) summed_categories,
 t.recorded_cases-SUM(o.cases) difference,
 COUNT(*) FILTER (WHERE o.cases IS NULL) missing_categories
FROM traffic.offence_totals t JOIN traffic.offences o USING(year)
GROUP BY t.year,t.recorded_cases ORDER BY t.year;

-- 7. Top 2025 offence types.
SELECT offence, cases,
 ROUND(100.0*cases/NULLIF((SELECT recorded_cases FROM traffic.offence_totals WHERE year=2025),0),2) share_pct
FROM traffic.offences WHERE year=2025 AND cases IS NOT NULL
ORDER BY cases DESC LIMIT 10;

-- 8. Area congestion ranking: descriptive dataset averages only.
SELECT area, COUNT(*) observations,
 ROUND(AVG(congestion_level),2) avg_congestion,
 ROUND(AVG(average_speed),2) avg_speed,
 ROUND(100.0*COUNT(*) FILTER(WHERE congestion_level=100)/COUNT(*),2) pct_at_cap
FROM traffic.congestion GROUP BY area ORDER BY avg_congestion DESC;

-- 9. Congestion year comparison (2024 partial year).
SELECT EXTRACT(YEAR FROM obs_date)::int year, COUNT(*) observations,
 ROUND(AVG(congestion_level),2) avg_congestion
FROM traffic.congestion GROUP BY 1 ORDER BY 1;

-- 10. Check if a location/date appears more than once.
SELECT obs_date,area,road,COUNT(*) records FROM traffic.congestion
GROUP BY obs_date,area,road HAVING COUNT(*)>1;

-- DO NOT join police-station crash counts to area congestion by names.
-- These sources have different geographic definitions and time granularity.

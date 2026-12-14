--SQL Exploratory Data Analysis (EDA)

--Which police stations recorded the most crashes in 2025?
SELECT 
      police_station,
	  total_crashes,
	  fatal_crashes
FROM traffic.crashes
WHERE year= 2025
ORDER BY total_crashes DESC
LIMIT 10;

--How have Bengaluru's crashes changed over time?
SELECT year,
      SUM(total_crashes) AS Total_crashes,
	  SUM(fatal_crashes) AS Fatal_crashes,
	  SUM(non_fatal_crashes) AS Non_fatal_crashes
FROM traffic.crashes
GROUP BY year
ORDER BY year;
--Finding Bengaluru recorded 4,890 crashes in 2025, compared with 4,800 in 2024. That's an increase of approximately 1.88%.However, reporting-station coverage changed over time, so this comparison needs caution.

--Which police stations repeatedly recorded high crash counts?

WITH ranked_crashes AS (
SELECT year,
       police_station,
       total_crashes,
	   ROW_NUMBER () OVER (PARTITION BY year 
	                 ORDER BY total_crashes DESC,police_station
					) AS crash_rnk
	   FROM traffic.crashes
	   WHERE year BETWEEN 2023 AND 2025
)

SELECT 
      police_station,
	  COUNT(*) AS year_in_top_10,
	  SUM(total_crashes) AS crashes_in_top_10_year
FROM ranked_crashes
WHERE crash_rnk<=10
GROUP BY police_station
HAVING COUNT(*) = 3
ORDER BY crashes_in_top_10_year DESC;

--Top 10 traffic violations in 2025
SELECT offence,cases
from traffic.offences
WHERE year=2025
ORDER BY cases DESC NULLS LAST
LIMIT 10;
-- Key Findings
---Finding 1: Riding without a helmet was the most frequently recorded violation, with over 20 lakh cases.

---Finding 2: Helmet-related violations (rider and pillion) totalled 31,61,183 cases, representing approximately 45.2% of the 69,88,400 recorded cases in 2025.

---Finding 3: Wrong parking was the third-most frequently recorded violation. These findings suggest helmet compliance and parking enforcement deserve further investigation. However, enforcement counts do not directly measure the true frequency of unsafe behaviour




--Calculate Each Violation's Percentage
SELECT offence,
       CASES,
	   ROUND( cases*100.0/
	   NULLIF(SUM(cases) OVER (PARTITION BY year),0),
	   2
	   ) AS percentage_of_total
FROM traffic.offences
WHERE year=2025
ORDER BY cases DESC NULLS LAST
LIMIT 10;


--Analysis 6: Which Bengaluru areas have the highest congestion?
SELECT 
      area,
	  COUNT(*) AS total_observation,
	  ROUND(AVG(congestion_level),2) AS avg_congestion,
	  ROUND(AVG(average_speed),2) AS avg_speed,
	  ROUND(AVG(travel_time_index),2) AS avg_travel_time
FROM traffic.congestion
GROUP BY area
ORDER BY avg_congestion DESC;
---Key findings
--Finding 1: Koramangala has the highest average congestion value (93.99) among the eight areas represented in our dataset.
--Finding 2: Electronic City has the lowest average congestion value (54.45) among these areas.
--Finding 3: Areas with higher average congestion generally show lower average speeds in these results. These are descriptive findings from our dataset, not independently verified rankings of current Bengaluru traffic conditions.



--Most Congested Roads and Intersections
SELECT
    road AS Road_Intersection,
    COUNT(*) AS total_observations,
    ROUND(AVG(congestion_level), 2) AS avg_congestion,
    ROUND(AVG(average_speed), 2) AS avg_speed,
    ROUND(AVG(travel_time_index), 2) AS avg_travel_time_index
FROM traffic.congestion
GROUP BY road
ORDER BY avg_congestion DESC;
---Key Findings
--Sony World Junction has the highest average congestion value (94.13) among the 16 locations.
--Sarjapur Road ranks second with 93.85.
--Both locations also have relatively low average speeds compared with the other roads in this dataset. These are dataset-based rankings, not independently verified current traffic conditions.



---Congestion Trends by Year
SELECT 
      EXTRACT (YEAR FROM obs_date):: INT AS year,
	  COUNT(*) AS total_observation,
	  ROUND(AVG(congestion_level),2) AS avg_congestion,
	  ROUND(AVG(average_speed),2) AS avg_speed,
	  ROUND(AVG(travel_time_index),2) AS avg_travel_time
FROM traffic.congestion
GROUP BY EXTRACT(YEAR FROM obs_date)
ORDER BY YEAR;
---Key Finding
--Average congestion remained relatively stable across the three years, ranging from 80.36 to 81.13.
--Average speed also remained relatively stable, ranging from 39.36 to 39.52
--The dataset contains fewer observations in 2024 because it only covers January through August 9.
--Important: These results describe our dataset, not necessarily actual citywide congestion trends. The data also contains potentially capped congestion measurements.

SELECT current_user;
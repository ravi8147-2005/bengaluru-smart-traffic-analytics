
CREATE SCHEMA IF NOT EXISTS traffic;
CREATE TABLE IF NOT EXISTS traffic.crashes (
 year INTEGER NOT NULL, zone TEXT, sub_division TEXT, police_station TEXT NOT NULL,
 fatal_crashes INTEGER, people_killed INTEGER, non_fatal_crashes INTEGER,
 people_injured INTEGER, total_crashes INTEGER,
 CONSTRAINT uq_crash_station_year UNIQUE(year, police_station));
CREATE TABLE IF NOT EXISTS traffic.offences (
 year INTEGER NOT NULL, offence TEXT NOT NULL, cases BIGINT,
 PRIMARY KEY(year, offence));
CREATE TABLE IF NOT EXISTS traffic.offence_totals (
 year INTEGER PRIMARY KEY, recorded_cases BIGINT);
CREATE TABLE IF NOT EXISTS traffic.enforcement (
 year INTEGER PRIMARY KEY, total_cases_booked BIGINT,
 total_fine_collected NUMERIC(18,2), automation_cases BIGINT);
CREATE TABLE IF NOT EXISTS traffic.drink_drive (
 month TEXT PRIMARY KEY, cases_2016 INTEGER, cases_2017 INTEGER, cases_2018 INTEGER);
CREATE TABLE IF NOT EXISTS traffic.congestion (
 obs_date DATE NOT NULL, area TEXT NOT NULL, road TEXT NOT NULL,
 traffic_volume NUMERIC, average_speed NUMERIC, travel_time_index NUMERIC,
 congestion_level NUMERIC, capacity_utilization NUMERIC, incident_reports INTEGER,
 PRIMARY KEY(obs_date, area, road));

SELECT
    table_name
FROM information_schema.tables
WHERE table_schema = 'traffic'
ORDER BY table_name;

SELECT COUNT(*) AS total_records
FROM traffic.crashes;

Select * from traffic.crashes limit 10;

SELECT 'Crashes' AS  table_name,COUNT(*) AS records
FROM traffic.crashes;

UNION ALL
SELECT 'Offences' AS table_name,COUNT(*) 
FROM traffic.offences;

SELECT 'Offences_total' AS table_name , COUNT(*) 
FROM traffic.offence_totals;

SELECT 'Enforcement' AS table_name ,COUNT(*)
FROM traffic.enforcement;

SELECT 'Drink_drive' AS table_name,COUNT(*)
FROM traffic.drink_drive;

SELECT 'Congestion' AS table_name,COUNT(*)
FROM traffic.congestion;

SELECT * FROM traffic.congestion;
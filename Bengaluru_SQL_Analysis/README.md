# Bengaluru Smart Traffic Analytics — 

## Expected row counts
- `crashes`: 371
- `offences`: 320
- `offence_totals`: 8
- `enforcement`: 15
- `drink_drive`: 12
- `congestion`: 8,936


## Source & limitations
- `crashes.csv`: corrected station-level data, excluding aggregate/subtotal rows. Fatal crashes and people killed are different fields. Station counts and boundaries may change by year.
- `offences.csv`, `offence_totals.csv`, `enforcement.csv`, `drink_drive.csv`: derived from the uploaded traffic-violations analysis workbook. Missing cells are kept as SQL NULL. The source drink-and-drive total row is excluded; its 2016 total differs from the sum of monthly figures by 100 cases.
- `congestion.csv`: uploaded Bangalore Traffic Pulse CSV. No time-of-day; high fractions of congestion=100 and travel_time_index=1.5 suggest possible capping. Units/provenance need validation. It should not be represented as verified live traffic.
- No spatial joins are attempted between police stations and congestion areas.
- Historical CMP 2020 is excluded until manual extraction QA is completed.

The ranking query uses ROW_NUMBER with alphabetical tie-breaks; different tie policies may affect borderline top-ten membership.

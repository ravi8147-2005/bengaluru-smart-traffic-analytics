-- Execute these commands in psql, NOT pgAdmin Query Tool.
-- Replace /ABSOLUTE/PATH with the directory containing this package.
-- Import into EMPTY tables. Running twice will cause duplicate-key errors.
\copy traffic.crashes FROM '/ABSOLUTE/PATH/data/crashes.csv' WITH (FORMAT csv, HEADER true, NULL '', ENCODING 'UTF8');
\copy traffic.offences FROM '/ABSOLUTE/PATH/data/offences.csv' WITH (FORMAT csv, HEADER true, NULL '', ENCODING 'UTF8');
\copy traffic.offence_totals FROM '/ABSOLUTE/PATH/data/offence_totals.csv' WITH (FORMAT csv, HEADER true, NULL '', ENCODING 'UTF8');
\copy traffic.enforcement FROM '/ABSOLUTE/PATH/data/enforcement.csv' WITH (FORMAT csv, HEADER true, NULL '', ENCODING 'UTF8');
\copy traffic.drink_drive FROM '/ABSOLUTE/PATH/data/drink_drive.csv' WITH (FORMAT csv, HEADER true, NULL '', ENCODING 'UTF8');
\copy traffic.congestion FROM '/ABSOLUTE/PATH/data/congestion.csv' WITH (FORMAT csv, HEADER true, NULL '', ENCODING 'UTF8');

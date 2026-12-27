-- Aggregate only. The primary key distinguishes namesakes in different regions.
CREATE TABLE IF NOT EXISTS cities (
  country TEXT NOT NULL,
  region TEXT NOT NULL,
  city TEXT NOT NULL,
  lat REAL NOT NULL,
  lon REAL NOT NULL,
  visits INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (country, region, city)
) WITHOUT ROWID;

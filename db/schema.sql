-- Minimal TravelMate persistent schema (4 tables, no users table required)

CREATE TABLE IF NOT EXISTS trips (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  destination TEXT NOT NULL,
  depart_date TEXT NOT NULL,
  return_date TEXT NOT NULL,
  duration INTEGER NOT NULL,
  currency TEXT NOT NULL,
  budget REAL NOT NULL,
  traveller_type TEXT NOT NULL,
  traveller_count INTEGER NOT NULL,
  styles TEXT NOT NULL,          -- JSON array of travel style preferences
  accommodation TEXT NOT NULL,
  pace TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS itinerary (
  id TEXT PRIMARY KEY,
  trip_id TEXT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  day INTEGER NOT NULL,
  city TEXT NOT NULL,
  hotel TEXT NOT NULL,
  mood TEXT,
  activities TEXT NOT NULL       -- JSON object { morning, afternoon, evening }
);

CREATE TABLE IF NOT EXISTS packing (
  id TEXT PRIMARY KEY,
  trip_id TEXT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  items TEXT NOT NULL            -- JSON array of { id, name, cat, done }
);

CREATE TABLE IF NOT EXISTS budget (
  id TEXT PRIMARY KEY,
  trip_id TEXT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  amount REAL NOT NULL
);

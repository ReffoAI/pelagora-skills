"use strict";
/** Reverse Auction Skill — Database Migrations */
Object.defineProperty(exports, "__esModule", { value: true });
exports.migrate = migrate;
function migrate(db) {
    db.exec(`
    CREATE TABLE IF NOT EXISTS wants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      subcategory TEXT NOT NULL DEFAULT '',
      max_price REAL NOT NULL,
      price_currency TEXT NOT NULL DEFAULT 'USD',
      condition TEXT,
      attributes TEXT,
      status TEXT NOT NULL DEFAULT 'active'
        CHECK(status IN ('active', 'fulfilled', 'cancelled')),
      location_city TEXT,
      location_state TEXT,
      location_country TEXT,
      search_radius_miles INTEGER,
      beacon_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_wants_status ON wants(status);
    CREATE INDEX IF NOT EXISTS idx_wants_category ON wants(category);
    CREATE INDEX IF NOT EXISTS idx_wants_beacon ON wants(beacon_id);

    CREATE TABLE IF NOT EXISTS bids (
      id TEXT PRIMARY KEY,
      want_id TEXT NOT NULL,
      want_name TEXT NOT NULL DEFAULT '',
      ref_id TEXT NOT NULL DEFAULT '',
      ref_name TEXT NOT NULL DEFAULT '',
      buyer_beacon_id TEXT NOT NULL,
      seller_beacon_id TEXT NOT NULL,
      price REAL NOT NULL,
      price_currency TEXT NOT NULL DEFAULT 'USD',
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending'
        CHECK(status IN ('pending', 'accepted', 'rejected', 'countered', 'withdrawn', 'sold')),
      role TEXT NOT NULL CHECK(role IN ('buyer', 'seller')),
      counter_price REAL,
      response_message TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_bids_want ON bids(want_id);
    CREATE INDEX IF NOT EXISTS idx_bids_role ON bids(role);
    CREATE INDEX IF NOT EXISTS idx_bids_status ON bids(status);
  `);
}
//# sourceMappingURL=migrate.js.map
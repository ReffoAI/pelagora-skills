"use strict";
/** Reverse Auction Skill — SQLite Query Helpers */
Object.defineProperty(exports, "__esModule", { value: true });
exports.BidQueries = exports.WantQueries = void 0;
const uuid_1 = require("uuid");
function rowToWant(row) {
    return {
        id: row.id,
        name: row.name,
        description: row.description,
        category: row.category,
        subcategory: row.subcategory,
        maxPrice: row.max_price,
        priceCurrency: row.price_currency,
        condition: row.condition,
        attributes: row.attributes ? JSON.parse(row.attributes) : undefined,
        status: row.status,
        locationCity: row.location_city,
        locationState: row.location_state,
        locationCountry: row.location_country,
        searchRadiusMiles: row.search_radius_miles,
        beaconId: row.beacon_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}
function rowToBid(row) {
    return {
        id: row.id,
        wantId: row.want_id,
        wantName: row.want_name,
        refId: row.ref_id,
        refName: row.ref_name,
        buyerBeaconId: row.buyer_beacon_id,
        sellerBeaconId: row.seller_beacon_id,
        price: row.price,
        priceCurrency: row.price_currency,
        message: row.message,
        status: row.status,
        role: row.role,
        counterPrice: row.counter_price,
        responseMessage: row.response_message,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}
class WantQueries {
    db;
    constructor(db) {
        this.db = db;
    }
    list(status, category) {
        let sql = 'SELECT * FROM wants';
        const conditions = [];
        const params = [];
        if (status) {
            conditions.push('status = ?');
            params.push(status);
        }
        if (category) {
            conditions.push('category = ?');
            params.push(category);
        }
        if (conditions.length > 0) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }
        sql += ' ORDER BY created_at DESC';
        const rows = this.db.prepare(sql).all(...params);
        return rows.map(rowToWant);
    }
    get(id) {
        const row = this.db.prepare('SELECT * FROM wants WHERE id = ?').get(id);
        return row ? rowToWant(row) : undefined;
    }
    create(data, beaconId) {
        const id = (0, uuid_1.v4)();
        const now = new Date().toISOString();
        this.db.prepare(`
      INSERT INTO wants (id, name, description, category, subcategory, max_price, price_currency,
        condition, attributes, status, location_city, location_state, location_country,
        search_radius_miles, beacon_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?)
    `).run(id, data.name, data.description || '', data.category || '', data.subcategory || '', data.maxPrice, data.priceCurrency || 'USD', data.condition || null, data.attributes ? JSON.stringify(data.attributes) : null, data.locationCity || null, data.locationState || null, data.locationCountry || null, data.searchRadiusMiles ?? null, beaconId, now, now);
        return this.get(id);
    }
    update(id, data) {
        const existing = this.get(id);
        if (!existing)
            return undefined;
        const fields = [];
        const values = [];
        if (data.name !== undefined) {
            fields.push('name = ?');
            values.push(data.name);
        }
        if (data.description !== undefined) {
            fields.push('description = ?');
            values.push(data.description);
        }
        if (data.category !== undefined) {
            fields.push('category = ?');
            values.push(data.category);
        }
        if (data.subcategory !== undefined) {
            fields.push('subcategory = ?');
            values.push(data.subcategory);
        }
        if (data.maxPrice !== undefined) {
            fields.push('max_price = ?');
            values.push(data.maxPrice);
        }
        if (data.priceCurrency !== undefined) {
            fields.push('price_currency = ?');
            values.push(data.priceCurrency);
        }
        if (data.condition !== undefined) {
            fields.push('condition = ?');
            values.push(data.condition);
        }
        if (data.attributes !== undefined) {
            fields.push('attributes = ?');
            values.push(JSON.stringify(data.attributes));
        }
        if (data.locationCity !== undefined) {
            fields.push('location_city = ?');
            values.push(data.locationCity);
        }
        if (data.locationState !== undefined) {
            fields.push('location_state = ?');
            values.push(data.locationState);
        }
        if (data.locationCountry !== undefined) {
            fields.push('location_country = ?');
            values.push(data.locationCountry);
        }
        if (data.searchRadiusMiles !== undefined) {
            fields.push('search_radius_miles = ?');
            values.push(data.searchRadiusMiles);
        }
        if (fields.length === 0)
            return existing;
        fields.push("updated_at = datetime('now')");
        values.push(id);
        this.db.prepare(`UPDATE wants SET ${fields.join(', ')} WHERE id = ?`).run(...values);
        return this.get(id);
    }
    cancel(id) {
        const existing = this.get(id);
        if (!existing)
            return undefined;
        this.db.prepare("UPDATE wants SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?").run(id);
        return this.get(id);
    }
    fulfill(id) {
        const existing = this.get(id);
        if (!existing)
            return undefined;
        this.db.prepare("UPDATE wants SET status = 'fulfilled', updated_at = datetime('now') WHERE id = ?").run(id);
        return this.get(id);
    }
    listActive() {
        const rows = this.db.prepare("SELECT * FROM wants WHERE status = 'active' ORDER BY created_at DESC").all();
        return rows.map(rowToWant);
    }
}
exports.WantQueries = WantQueries;
class BidQueries {
    db;
    constructor(db) {
        this.db = db;
    }
    list(role, wantId) {
        let sql = 'SELECT * FROM bids';
        const conditions = [];
        const params = [];
        if (role) {
            conditions.push('role = ?');
            params.push(role);
        }
        if (wantId) {
            conditions.push('want_id = ?');
            params.push(wantId);
        }
        if (conditions.length > 0) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }
        sql += ' ORDER BY created_at DESC';
        const rows = this.db.prepare(sql).all(...params);
        return rows.map(rowToBid);
    }
    get(id) {
        const row = this.db.prepare('SELECT * FROM bids WHERE id = ?').get(id);
        return row ? rowToBid(row) : undefined;
    }
    create(data) {
        const now = new Date().toISOString();
        this.db.prepare(`
      INSERT INTO bids (id, want_id, want_name, ref_id, ref_name, buyer_beacon_id, seller_beacon_id,
        price, price_currency, message, status, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)
    `).run(data.id, data.wantId, data.wantName, data.refId, data.refName, data.buyerBeaconId, data.sellerBeaconId, data.price, data.priceCurrency || 'USD', data.message || '', data.role, now, now);
        return this.get(data.id);
    }
    updateStatus(id, status, counterPrice, responseMessage) {
        const existing = this.get(id);
        if (!existing)
            return undefined;
        if (counterPrice !== undefined) {
            this.db.prepare("UPDATE bids SET status = ?, counter_price = ?, response_message = ?, updated_at = datetime('now') WHERE id = ?")
                .run(status, counterPrice, responseMessage || null, id);
        }
        else {
            this.db.prepare("UPDATE bids SET status = ?, response_message = ?, updated_at = datetime('now') WHERE id = ?")
                .run(status, responseMessage || null, id);
        }
        return this.get(id);
    }
    /** Reject all pending bids for a want (except the accepted one) */
    rejectOthers(wantId, acceptedBidId) {
        this.db.prepare("UPDATE bids SET status = 'rejected', response_message = 'Another bid was accepted', updated_at = datetime('now') WHERE want_id = ? AND id != ? AND status IN ('pending', 'countered')").run(wantId, acceptedBidId);
    }
    listPendingForWant(wantId) {
        const rows = this.db.prepare("SELECT * FROM bids WHERE want_id = ? AND status IN ('pending', 'countered') ORDER BY price ASC").all(wantId);
        return rows.map(rowToBid);
    }
}
exports.BidQueries = BidQueries;
//# sourceMappingURL=queries.js.map
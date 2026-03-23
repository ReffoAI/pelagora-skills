"use strict";
/** Reverse Auction Skill — Express Routes */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRouter = createRouter;
const express_1 = require("express");
const protocol_1 = require("@pelagora/pim-protocol");
const queries_1 = require("./queries");
const uuid_1 = require("uuid");
function createRouter(ctx) {
    const router = (0, express_1.Router)();
    const wants = new queries_1.WantQueries(ctx.db);
    const bids = new queries_1.BidQueries(ctx.db);
    // ── Wants (buyer side) ───────────────────────────────────────
    // GET /wants — list wants
    router.get('/wants', (req, res) => {
        const status = req.query.status;
        const category = req.query.category;
        res.json(wants.list(status, category));
    });
    // GET /wants/:id — get a single want
    router.get('/wants/:id', (req, res) => {
        const want = wants.get(req.params.id);
        if (!want) {
            res.status(404).json({ error: 'Want not found' });
            return;
        }
        res.json(want);
    });
    // POST /wants — create a want and broadcast via DHT
    router.post('/wants', (req, res) => {
        const { name, description, category, subcategory, maxPrice, priceCurrency, condition, attributes, locationCity, locationState, locationCountry, searchRadiusMiles } = (0, protocol_1.sanitizeObject)(req.body);
        if (!name || maxPrice == null) {
            res.status(400).json({ error: 'name and maxPrice are required' });
            return;
        }
        const want = wants.create({
            name, description, category, subcategory, maxPrice, priceCurrency,
            condition, attributes, locationCity, locationState, locationCountry,
            searchRadiusMiles,
        }, ctx.beaconId);
        // Broadcast the want to the DHT network
        ctx.dht.broadcastMessage({
            type: 'want_announce',
            wants: [{
                    id: want.id,
                    name: want.name,
                    description: want.description,
                    category: want.category,
                    subcategory: want.subcategory,
                    maxPrice: want.maxPrice,
                    priceCurrency: want.priceCurrency,
                    condition: want.condition,
                    locationCity: want.locationCity,
                    locationState: want.locationState,
                    locationCountry: want.locationCountry,
                    searchRadiusMiles: want.searchRadiusMiles,
                }],
        });
        res.status(201).json(want);
    });
    // PATCH /wants/:id — update a want
    router.patch('/wants/:id', (req, res) => {
        const want = wants.update(req.params.id, (0, protocol_1.sanitizeObject)(req.body));
        if (!want) {
            res.status(404).json({ error: 'Want not found' });
            return;
        }
        res.json(want);
    });
    // DELETE /wants/:id — cancel a want
    router.delete('/wants/:id', (req, res) => {
        const want = wants.cancel(req.params.id);
        if (!want) {
            res.status(404).json({ error: 'Want not found' });
            return;
        }
        res.json(want);
    });
    // ── Bids (seller side) ──────────────────────────────────────
    // GET /bids — list bids
    router.get('/bids', (req, res) => {
        const role = req.query.role;
        const wantId = req.query.wantId;
        res.json(bids.list(role, wantId));
    });
    // GET /bids/:id — get a single bid
    router.get('/bids/:id', (req, res) => {
        const bid = bids.get(req.params.id);
        if (!bid) {
            res.status(404).json({ error: 'Bid not found' });
            return;
        }
        res.json(bid);
    });
    // POST /bids — seller sends a bid on a want, delivered via DHT
    router.post('/bids', (req, res) => {
        const { wantId, wantName, refId, refName, buyerBeaconId, price, priceCurrency, message } = (0, protocol_1.sanitizeObject)(req.body);
        if (!wantId || !buyerBeaconId || price == null) {
            res.status(400).json({ error: 'wantId, buyerBeaconId, and price are required' });
            return;
        }
        const bidId = (0, uuid_1.v4)();
        const bid = bids.create({
            id: bidId,
            wantId,
            wantName: wantName || '',
            refId: refId || '',
            refName: refName || '',
            buyerBeaconId,
            sellerBeaconId: ctx.beaconId,
            price,
            priceCurrency,
            message,
            role: 'seller',
        });
        // Send bid to buyer via DHT
        const payload = {
            type: 'bid',
            bidId,
            wantId,
            wantName: wantName || '',
            refId: refId || '',
            refName: refName || '',
            price,
            priceCurrency: priceCurrency || 'USD',
            message: message || '',
        };
        ctx.dht.sendMessage(buyerBeaconId, payload);
        res.status(201).json(bid);
    });
    // PATCH /bids/:id/respond — buyer accepts/rejects/counters a bid
    router.patch('/bids/:id/respond', (req, res) => {
        const { status, counterPrice, responseMessage } = (0, protocol_1.sanitizeObject)(req.body);
        if (!status || !['accepted', 'rejected', 'countered'].includes(status)) {
            res.status(400).json({ error: 'status must be accepted, rejected, or countered' });
            return;
        }
        const bid = bids.get(req.params.id);
        if (!bid) {
            res.status(404).json({ error: 'Bid not found' });
            return;
        }
        const updated = bids.updateStatus(req.params.id, status, counterPrice, responseMessage);
        // If accepted, reject all other pending bids for this want
        if (status === 'accepted') {
            bids.rejectOthers(bid.wantId, bid.id);
        }
        // Send response to seller via DHT
        const payload = {
            type: 'bid_response',
            bidId: bid.id,
            status,
            counterPrice,
            responseMessage,
        };
        ctx.dht.sendMessage(bid.sellerBeaconId, payload);
        res.json(updated);
    });
    // PATCH /bids/:id/withdraw — seller withdraws their bid
    router.patch('/bids/:id/withdraw', (req, res) => {
        const bid = bids.get(req.params.id);
        if (!bid) {
            res.status(404).json({ error: 'Bid not found' });
            return;
        }
        const updated = bids.updateStatus(req.params.id, 'withdrawn');
        // Notify buyer of withdrawal
        const payload = {
            type: 'bid_response',
            bidId: bid.id,
            status: 'withdrawn',
        };
        ctx.dht.sendMessage(bid.buyerBeaconId, payload);
        res.json(updated);
    });
    // PATCH /bids/:id/mark-sold — buyer marks as sold, fulfills the want
    router.patch('/bids/:id/mark-sold', (req, res) => {
        const bid = bids.get(req.params.id);
        if (!bid) {
            res.status(404).json({ error: 'Bid not found' });
            return;
        }
        // Mark bid as sold
        const updated = bids.updateStatus(req.params.id, 'sold');
        // Fulfill the want
        wants.fulfill(bid.wantId);
        // Reject remaining bids
        bids.rejectOthers(bid.wantId, bid.id);
        // Notify seller
        const payload = {
            type: 'bid_response',
            bidId: bid.id,
            status: 'sold',
        };
        ctx.dht.sendMessage(bid.sellerBeaconId, payload);
        res.json(updated);
    });
    return router;
}
//# sourceMappingURL=router.js.map
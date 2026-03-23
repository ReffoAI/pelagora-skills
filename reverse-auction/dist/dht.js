"use strict";
/** Reverse Auction Skill — DHT Message Handlers */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerDht = registerDht;
const protocol_1 = require("@pelagora/pim-protocol");
const queries_1 = require("./queries");
function registerDht(ctx) {
    const wants = new queries_1.WantQueries(ctx.db);
    const bids = new queries_1.BidQueries(ctx.db);
    // Handle incoming want announcements from buyers
    ctx.dht.onMessage('want_announce', (fromBeaconId, payload) => {
        const data = (0, protocol_1.sanitizeObject)(payload);
        console.log(`[ReverseAuction] Received ${data.wants?.length || 0} want(s) from ${fromBeaconId.slice(0, 8)}...`);
        // Want announcements are informational — sellers can query the buyer's beacon
        // to get full details and send bids
    });
    // Handle incoming bid from a seller
    ctx.dht.onMessage('bid', (fromBeaconId, payload) => {
        const data = (0, protocol_1.sanitizeObject)(payload);
        console.log(`[ReverseAuction] Received bid from ${fromBeaconId.slice(0, 8)}... for want ${data.wantId}`);
        // Verify the want exists and is active
        const want = wants.get(data.wantId);
        if (!want || want.status !== 'active') {
            console.log(`[ReverseAuction] Ignoring bid — want ${data.wantId} not active`);
            return;
        }
        // Create the bid record on the buyer's side
        bids.create({
            id: data.bidId,
            wantId: data.wantId,
            wantName: data.wantName || want.name,
            refId: data.refId,
            refName: data.refName,
            buyerBeaconId: ctx.beaconId,
            sellerBeaconId: fromBeaconId,
            price: data.price,
            priceCurrency: data.priceCurrency,
            message: data.message,
            role: 'buyer',
        });
    });
    // Handle bid response from buyer (on seller's side)
    ctx.dht.onMessage('bid_response', (fromBeaconId, payload) => {
        const data = (0, protocol_1.sanitizeObject)(payload);
        console.log(`[ReverseAuction] Received bid response from ${fromBeaconId.slice(0, 8)}... — ${data.status}`);
        const bid = bids.get(data.bidId);
        if (!bid || bid.role !== 'seller') {
            console.log(`[ReverseAuction] Unknown or invalid bid: ${data.bidId}`);
            return;
        }
        bids.updateStatus(data.bidId, data.status, data.counterPrice, data.responseMessage);
    });
}
//# sourceMappingURL=dht.js.map
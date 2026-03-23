/** Reverse Auction Skill — SQLite Query Helpers */
import type { Want, WantStatus, Bid, BidStatus, BidRole } from './types';
type Db = any;
export declare class WantQueries {
    private db;
    constructor(db: Db);
    list(status?: WantStatus, category?: string): Want[];
    get(id: string): Want | undefined;
    create(data: {
        name: string;
        description?: string;
        category?: string;
        subcategory?: string;
        maxPrice: number;
        priceCurrency?: string;
        condition?: string;
        attributes?: Record<string, unknown>;
        locationCity?: string;
        locationState?: string;
        locationCountry?: string;
        searchRadiusMiles?: number;
    }, beaconId: string): Want;
    update(id: string, data: {
        name?: string;
        description?: string;
        category?: string;
        subcategory?: string;
        maxPrice?: number;
        priceCurrency?: string;
        condition?: string;
        attributes?: Record<string, unknown>;
        locationCity?: string;
        locationState?: string;
        locationCountry?: string;
        searchRadiusMiles?: number;
    }): Want | undefined;
    cancel(id: string): Want | undefined;
    fulfill(id: string): Want | undefined;
    listActive(): Want[];
}
export declare class BidQueries {
    private db;
    constructor(db: Db);
    list(role?: BidRole, wantId?: string): Bid[];
    get(id: string): Bid | undefined;
    create(data: {
        id: string;
        wantId: string;
        wantName: string;
        refId: string;
        refName: string;
        buyerBeaconId: string;
        sellerBeaconId: string;
        price: number;
        priceCurrency?: string;
        message?: string;
        role: BidRole;
    }): Bid;
    updateStatus(id: string, status: BidStatus, counterPrice?: number, responseMessage?: string): Bid | undefined;
    /** Reject all pending bids for a want (except the accepted one) */
    rejectOthers(wantId: string, acceptedBidId: string): void;
    listPendingForWant(wantId: string): Bid[];
}
export {};
//# sourceMappingURL=queries.d.ts.map
/** Reverse Auction Skill — Types */
export type WantStatus = 'active' | 'fulfilled' | 'cancelled';
export interface Want {
    id: string;
    name: string;
    description: string;
    category: string;
    subcategory: string;
    maxPrice: number;
    priceCurrency: string;
    condition?: string;
    attributes?: Record<string, unknown>;
    status: WantStatus;
    locationCity?: string;
    locationState?: string;
    locationCountry?: string;
    searchRadiusMiles?: number;
    beaconId: string;
    createdAt: string;
    updatedAt: string;
}
export type BidStatus = 'pending' | 'accepted' | 'rejected' | 'countered' | 'withdrawn' | 'sold';
export type BidRole = 'buyer' | 'seller';
export interface Bid {
    id: string;
    wantId: string;
    wantName: string;
    refId: string;
    refName: string;
    buyerBeaconId: string;
    sellerBeaconId: string;
    price: number;
    priceCurrency: string;
    message: string;
    status: BidStatus;
    role: BidRole;
    counterPrice?: number;
    responseMessage?: string;
    createdAt: string;
    updatedAt: string;
}
/** DHT payload types */
export interface WantAnnouncePayload {
    type: 'want_announce';
    wants: Array<{
        id: string;
        name: string;
        description: string;
        category: string;
        subcategory: string;
        maxPrice: number;
        priceCurrency: string;
        condition?: string;
        locationCity?: string;
        locationState?: string;
        locationCountry?: string;
        searchRadiusMiles?: number;
    }>;
}
export interface BidPayload {
    type: 'bid';
    bidId: string;
    wantId: string;
    wantName: string;
    refId: string;
    refName: string;
    price: number;
    priceCurrency: string;
    message: string;
}
export interface BidResponsePayload {
    type: 'bid_response';
    bidId: string;
    status: BidStatus;
    counterPrice?: number;
    responseMessage?: string;
}
//# sourceMappingURL=types.d.ts.map
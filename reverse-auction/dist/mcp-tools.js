"use strict";
/** Reverse Auction Skill — MCP Tool Definitions */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMcpTools = getMcpTools;
function getMcpTools() {
    return [
        // ── Buyer tools ────────────────────────────────────────────
        {
            name: 'create_want',
            description: 'Post a new want — describe what you want to buy with a maximum budget. This broadcasts to the P2P network so sellers can compete.',
            schema: {
                type: 'object',
                properties: {
                    name: { type: 'string', description: 'What you want (e.g. "2025 Tesla Model 3")' },
                    description: { type: 'string', description: 'Detailed description of requirements' },
                    category: { type: 'string', description: 'Category (e.g. "Vehicles")' },
                    subcategory: { type: 'string', description: 'Subcategory (e.g. "Cars")' },
                    maxPrice: { type: 'number', description: 'Maximum budget' },
                    priceCurrency: { type: 'string', description: 'Currency code (default: USD)' },
                    condition: { type: 'string', description: 'Desired condition' },
                    locationCity: { type: 'string', description: 'Preferred city' },
                    locationState: { type: 'string', description: 'Preferred state' },
                    searchRadiusMiles: { type: 'number', description: 'Search radius in miles' },
                },
                required: ['name', 'maxPrice'],
            },
            handler: async (params, beaconUrl) => {
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/wants`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(params),
                });
                return res.json();
            },
        },
        {
            name: 'list_wants',
            description: 'List your posted wants. Filter by status (active/fulfilled/cancelled) or category.',
            schema: {
                type: 'object',
                properties: {
                    status: { type: 'string', enum: ['active', 'fulfilled', 'cancelled'], description: 'Filter by status' },
                    category: { type: 'string', description: 'Filter by category' },
                },
            },
            handler: async (params, beaconUrl) => {
                const qs = new URLSearchParams();
                if (params.status)
                    qs.set('status', params.status);
                if (params.category)
                    qs.set('category', params.category);
                const query = qs.toString();
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/wants${query ? `?${query}` : ''}`);
                return res.json();
            },
        },
        {
            name: 'get_want',
            description: 'Get details of a specific want by ID.',
            schema: {
                type: 'object',
                properties: {
                    id: { type: 'string', description: 'Want ID' },
                },
                required: ['id'],
            },
            handler: async (params, beaconUrl) => {
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/wants/${params.id}`);
                return res.json();
            },
        },
        {
            name: 'update_want',
            description: 'Update a want. Only include fields you want to change.',
            schema: {
                type: 'object',
                properties: {
                    id: { type: 'string', description: 'Want ID' },
                    name: { type: 'string' },
                    description: { type: 'string' },
                    category: { type: 'string' },
                    subcategory: { type: 'string' },
                    maxPrice: { type: 'number' },
                    condition: { type: 'string' },
                },
                required: ['id'],
            },
            handler: async (params, beaconUrl) => {
                const { id, ...updates } = params;
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/wants/${id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updates),
                });
                return res.json();
            },
        },
        {
            name: 'cancel_want',
            description: 'Cancel a want. It will no longer accept bids.',
            schema: {
                type: 'object',
                properties: {
                    id: { type: 'string', description: 'Want ID' },
                },
                required: ['id'],
            },
            handler: async (params, beaconUrl) => {
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/wants/${params.id}`, { method: 'DELETE' });
                return res.json();
            },
        },
        // ── Seller tools ───────────────────────────────────────────
        {
            name: 'search_wants',
            description: 'Search active wants on a peer beacon. Use this to find buyers looking for items you can sell.',
            schema: {
                type: 'object',
                properties: {
                    beaconUrl: { type: 'string', description: 'Target beacon URL to search (default: local beacon)' },
                    category: { type: 'string', description: 'Filter by category' },
                },
            },
            handler: async (params, beaconUrl) => {
                const target = params.beaconUrl || beaconUrl;
                const qs = new URLSearchParams();
                qs.set('status', 'active');
                if (params.category)
                    qs.set('category', params.category);
                const res = await fetch(`${target}/skills/reverse-auction/wants?${qs.toString()}`);
                return res.json();
            },
        },
        {
            name: 'send_bid',
            description: 'Send a bid on a buyer\'s want. Include your price and a message explaining your offer.',
            schema: {
                type: 'object',
                properties: {
                    wantId: { type: 'string', description: 'ID of the want you\'re bidding on' },
                    wantName: { type: 'string', description: 'Name of the want' },
                    buyerBeaconId: { type: 'string', description: 'Beacon ID of the buyer' },
                    refId: { type: 'string', description: 'Your inventory item ID (if applicable)' },
                    refName: { type: 'string', description: 'Name of your item' },
                    price: { type: 'number', description: 'Your bid price' },
                    priceCurrency: { type: 'string', description: 'Currency (default: USD)' },
                    message: { type: 'string', description: 'Message to the buyer' },
                },
                required: ['wantId', 'buyerBeaconId', 'price'],
            },
            handler: async (params, beaconUrl) => {
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/bids`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(params),
                });
                return res.json();
            },
        },
        {
            name: 'list_bids',
            description: 'List bids. Filter by role (buyer sees incoming bids, seller sees outgoing bids).',
            schema: {
                type: 'object',
                properties: {
                    role: { type: 'string', enum: ['buyer', 'seller'], description: 'Filter by role' },
                    wantId: { type: 'string', description: 'Filter by want ID' },
                },
            },
            handler: async (params, beaconUrl) => {
                const qs = new URLSearchParams();
                if (params.role)
                    qs.set('role', params.role);
                if (params.wantId)
                    qs.set('wantId', params.wantId);
                const query = qs.toString();
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/bids${query ? `?${query}` : ''}`);
                return res.json();
            },
        },
        {
            name: 'get_bid',
            description: 'Get details of a specific bid by ID.',
            schema: {
                type: 'object',
                properties: {
                    id: { type: 'string', description: 'Bid ID' },
                },
                required: ['id'],
            },
            handler: async (params, beaconUrl) => {
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/bids/${params.id}`);
                return res.json();
            },
        },
        {
            name: 'respond_to_bid',
            description: 'Respond to a bid — accept, reject, or counter with a new price.',
            schema: {
                type: 'object',
                properties: {
                    id: { type: 'string', description: 'Bid ID' },
                    status: { type: 'string', enum: ['accepted', 'rejected', 'countered'], description: 'Response' },
                    counterPrice: { type: 'number', description: 'Counter price (when status is countered)' },
                    responseMessage: { type: 'string', description: 'Message to the seller' },
                },
                required: ['id', 'status'],
            },
            handler: async (params, beaconUrl) => {
                const { id, ...body } = params;
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/bids/${id}/respond`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body),
                });
                return res.json();
            },
        },
        {
            name: 'withdraw_bid',
            description: 'Withdraw a bid you sent as a seller.',
            schema: {
                type: 'object',
                properties: {
                    id: { type: 'string', description: 'Bid ID' },
                },
                required: ['id'],
            },
            handler: async (params, beaconUrl) => {
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/bids/${params.id}/withdraw`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({}),
                });
                return res.json();
            },
        },
        {
            name: 'mark_bid_sold',
            description: 'Mark a bid as sold — completes the transaction and fulfills the want.',
            schema: {
                type: 'object',
                properties: {
                    id: { type: 'string', description: 'Bid ID' },
                },
                required: ['id'],
            },
            handler: async (params, beaconUrl) => {
                const res = await fetch(`${beaconUrl}/skills/reverse-auction/bids/${params.id}/mark-sold`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({}),
                });
                return res.json();
            },
        },
    ];
}
//# sourceMappingURL=mcp-tools.js.map
"use strict";
/** Reverse Auction Skill — Cross-Platform Distribution Artifacts */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDistribution = getDistribution;
function getDistribution(manifest) {
    return {
        clawHubSkillMd: generateClawHubSkillMd(manifest),
        openApiSpec: generateOpenApiSpec(manifest),
        claudePluginManifest: generateClaudePluginManifest(manifest),
    };
}
function generateClawHubSkillMd(manifest) {
    return `---
name: pelagora-${manifest.id}
description: ${manifest.description}
author: ${manifest.author}
version: ${manifest.version}
tags: [commerce, auction, buyer, seller, p2p]
requires:
  - pelagora-mcp-server
---

# ${manifest.name}

This skill enables reverse auctions on the Reffo peer-to-peer marketplace.

## As a Buyer

Use \`create_want\` to post what you're looking for with your maximum budget.
The want will be broadcast to the P2P network so sellers can see it and compete.

### Workflow
1. \`create_want\` — Describe what you want and set your max price
2. \`list_bids\` (role=buyer) — Review incoming bids from sellers
3. \`respond_to_bid\` — Accept the best bid, reject others, or counter
4. \`mark_bid_sold\` — Complete the transaction

### Available Tools
- \`create_want\` — Post a new want with budget
- \`list_wants\` — View your posted wants
- \`get_want\` — Get want details
- \`update_want\` — Modify a want
- \`cancel_want\` — Cancel a want

## As a Seller

Use \`search_wants\` to find active wants that match your inventory, then
send competitive bids.

### Workflow
1. \`search_wants\` — Browse active buyer wants
2. \`send_bid\` — Submit your price and item details
3. \`list_bids\` (role=seller) — Track your bid statuses
4. Wait for buyer response — accepted, rejected, or countered

### Available Tools
- \`search_wants\` — Find active wants
- \`send_bid\` — Submit a bid on a want
- \`list_bids\` — View your sent bids
- \`get_bid\` — Get bid details
- \`respond_to_bid\` — Handle counter-offers
- \`withdraw_bid\` — Withdraw a sent bid
- \`mark_bid_sold\` — Confirm sale completion

## Prompts

- **post-a-want** — Guided buyer workflow: describe → post → review bids → accept
- **fulfill-a-want** — Guided seller workflow: browse wants → match inventory → bid → complete
`;
}
function generateOpenApiSpec(manifest) {
    return {
        openapi: '3.0.3',
        info: {
            title: `Reffo ${manifest.name}`,
            description: manifest.description,
            version: manifest.version,
            contact: { name: manifest.author },
        },
        servers: [
            {
                url: '{beaconUrl}',
                description: 'Reffo Beacon instance',
                variables: {
                    beaconUrl: {
                        default: 'https://your-beacon-url.example.com',
                        description: 'The URL of your Reffo Beacon',
                    },
                },
            },
        ],
        paths: {
            '/skills/reverse-auction/wants': {
                get: {
                    operationId: 'listWants',
                    summary: 'List wants',
                    parameters: [
                        { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'fulfilled', 'cancelled'] } },
                        { name: 'category', in: 'query', schema: { type: 'string' } },
                    ],
                    responses: { '200': { description: 'Array of wants' } },
                },
                post: {
                    operationId: 'createWant',
                    summary: 'Create a want',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['name', 'maxPrice'],
                                    properties: {
                                        name: { type: 'string' },
                                        description: { type: 'string' },
                                        category: { type: 'string' },
                                        subcategory: { type: 'string' },
                                        maxPrice: { type: 'number' },
                                        priceCurrency: { type: 'string' },
                                        condition: { type: 'string' },
                                        locationCity: { type: 'string' },
                                        locationState: { type: 'string' },
                                        searchRadiusMiles: { type: 'number' },
                                    },
                                },
                            },
                        },
                    },
                    responses: { '201': { description: 'Created want' } },
                },
            },
            '/skills/reverse-auction/wants/{id}': {
                get: {
                    operationId: 'getWant',
                    summary: 'Get a want by ID',
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    responses: { '200': { description: 'Want details' } },
                },
                patch: {
                    operationId: 'updateWant',
                    summary: 'Update a want',
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    requestBody: { content: { 'application/json': { schema: { type: 'object' } } } },
                    responses: { '200': { description: 'Updated want' } },
                },
                delete: {
                    operationId: 'cancelWant',
                    summary: 'Cancel a want',
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    responses: { '200': { description: 'Cancelled want' } },
                },
            },
            '/skills/reverse-auction/bids': {
                get: {
                    operationId: 'listBids',
                    summary: 'List bids',
                    parameters: [
                        { name: 'role', in: 'query', schema: { type: 'string', enum: ['buyer', 'seller'] } },
                        { name: 'wantId', in: 'query', schema: { type: 'string' } },
                    ],
                    responses: { '200': { description: 'Array of bids' } },
                },
                post: {
                    operationId: 'sendBid',
                    summary: 'Send a bid on a want',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['wantId', 'buyerBeaconId', 'price'],
                                    properties: {
                                        wantId: { type: 'string' },
                                        wantName: { type: 'string' },
                                        buyerBeaconId: { type: 'string' },
                                        refId: { type: 'string' },
                                        refName: { type: 'string' },
                                        price: { type: 'number' },
                                        priceCurrency: { type: 'string' },
                                        message: { type: 'string' },
                                    },
                                },
                            },
                        },
                    },
                    responses: { '201': { description: 'Created bid' } },
                },
            },
            '/skills/reverse-auction/bids/{id}': {
                get: {
                    operationId: 'getBid',
                    summary: 'Get a bid by ID',
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    responses: { '200': { description: 'Bid details' } },
                },
            },
            '/skills/reverse-auction/bids/{id}/respond': {
                patch: {
                    operationId: 'respondToBid',
                    summary: 'Respond to a bid (accept/reject/counter)',
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['status'],
                                    properties: {
                                        status: { type: 'string', enum: ['accepted', 'rejected', 'countered'] },
                                        counterPrice: { type: 'number' },
                                        responseMessage: { type: 'string' },
                                    },
                                },
                            },
                        },
                    },
                    responses: { '200': { description: 'Updated bid' } },
                },
            },
            '/skills/reverse-auction/bids/{id}/withdraw': {
                patch: {
                    operationId: 'withdrawBid',
                    summary: 'Withdraw a bid',
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    responses: { '200': { description: 'Withdrawn bid' } },
                },
            },
            '/skills/reverse-auction/bids/{id}/mark-sold': {
                patch: {
                    operationId: 'markBidSold',
                    summary: 'Mark a bid as sold (completes transaction)',
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    responses: { '200': { description: 'Sold bid' } },
                },
            },
        },
    };
}
function generateClaudePluginManifest(manifest) {
    return {
        schema_version: '1.0',
        name: `pelagora-${manifest.id}`,
        display_name: manifest.name,
        description: manifest.description,
        version: manifest.version,
        author: manifest.author,
        mcp_server: {
            package: '@pelagora/mcp',
            description: 'Reffo Beacon MCP Server — provides tools for the reverse auction skill',
        },
        tools: [
            'create_want', 'list_wants', 'get_want', 'update_want', 'cancel_want',
            'search_wants', 'send_bid', 'list_bids', 'get_bid',
            'respond_to_bid', 'withdraw_bid', 'mark_bid_sold',
        ],
        prompts: ['post-a-want', 'fulfill-a-want'],
        categories: ['commerce', 'marketplace', 'p2p'],
        documentation_url: 'https://github.com/ReffoAI/pelagora-skills',
    };
}
//# sourceMappingURL=distribution.js.map
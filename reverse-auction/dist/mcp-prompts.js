"use strict";
/** Reverse Auction Skill — MCP Prompt Definitions */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMcpPrompts = getMcpPrompts;
function getMcpPrompts() {
    return [
        {
            name: 'post-a-want',
            description: 'Guided workflow: post what you want to buy with a budget, then review and accept the best bid',
            arguments: [
                {
                    name: 'itemDescription',
                    description: 'Describe what you want to buy (e.g. "2025 Tesla Model 3 under $42k")',
                    required: true,
                },
            ],
            template: (args) => `I want to find and buy something using Reffo's reverse auction system. Here's what I'm looking for:

${args.itemDescription}

Please help me by following these steps:

1. First, use get_taxonomy to find the best category for what I want
2. Use create_want to post my want with:
   - A clear, descriptive name
   - Detailed description of what I need
   - The right category and subcategory
   - My maximum budget
   - My location preferences if relevant
3. After posting, periodically check for bids using list_bids with role="buyer"
4. When bids come in, present them in a table showing: seller, price, item offered, message
5. Help me respond to bids:
   - Use respond_to_bid with status="accepted" for the best offer
   - Use respond_to_bid with status="rejected" for others
   - Use respond_to_bid with status="countered" and a counterPrice if I want to negotiate
6. Once I've agreed on a deal, use mark_bid_sold to complete the transaction

Tips:
- The lower the bid, the better the deal for me
- Wait for multiple bids before accepting
- Sellers must be online on the DHT network to receive my want announcement`,
        },
        {
            name: 'fulfill-a-want',
            description: 'Guided workflow: browse active wants, match with your inventory, and send competitive bids',
            arguments: [
                {
                    name: 'category',
                    description: 'Category to browse (optional, e.g. "Vehicles", "Electronics")',
                    required: false,
                },
            ],
            template: (args) => `I want to sell items by responding to buyer wants using Reffo's reverse auction system.${args.category ? ` I'm interested in the "${args.category}" category.` : ''}

Please help me by following these steps:

1. First, check my inventory using list_items to see what I have available
2. Search for active wants using search_wants${args.category ? ` with category="${args.category}"` : ''}
3. Present the wants in a table showing: want name, description, max budget, category, buyer location
4. For wants that match my inventory:
   - Use send_bid with my competitive price (must be at or below the buyer's maxPrice)
   - Include a helpful message describing my item and why it's a good match
   - Reference my inventory item using refId and refName if applicable
5. Monitor bid responses using list_bids with role="seller"
6. If a buyer counters, help me decide whether to accept or re-bid

Tips:
- Price competitively — the buyer will likely accept the best value bid
- Write clear messages explaining your item's condition, features, and why it's worth the price
- Include your inventory item reference so the buyer can see details
- Check back regularly for new wants`,
        },
    ];
}
//# sourceMappingURL=mcp-prompts.js.map
---
name: pelagora-reverse-auction
description: Post what you want to buy with a budget. Sellers compete in a reverse auction to win your business.
author: reffo
version: 1.0.0
tags: [commerce, auction, buyer, seller, p2p]
requires:
  - pelagora-mcp-server
---

# Reverse Auction

This skill enables reverse auctions on the Pelagora peer-to-peer marketplace.

## As a Buyer

Use `create_want` to post what you're looking for with your maximum budget.
The want will be broadcast to the P2P network so sellers can see it and compete.

### Workflow
1. `create_want` — Describe what you want and set your max price
2. `list_bids` (role=buyer) — Review incoming bids from sellers
3. `respond_to_bid` — Accept the best bid, reject others, or counter
4. `mark_bid_sold` — Complete the transaction

### Available Tools
- `create_want` — Post a new want with budget
- `list_wants` — View your posted wants
- `get_want` — Get want details
- `update_want` — Modify a want
- `cancel_want` — Cancel a want

## As a Seller

Use `search_wants` to find active wants that match your inventory, then
send competitive bids.

### Workflow
1. `search_wants` — Browse active buyer wants
2. `send_bid` — Submit your price and item details
3. `list_bids` (role=seller) — Track your bid statuses
4. Wait for buyer response — accepted, rejected, or countered

### Available Tools
- `search_wants` — Find active wants
- `send_bid` — Submit a bid on a want
- `list_bids` — View your sent bids
- `get_bid` — Get bid details
- `respond_to_bid` — Handle counter-offers
- `withdraw_bid` — Withdraw a sent bid
- `mark_bid_sold` — Confirm sale completion

## Prompts

- **post-a-want** — Guided buyer workflow: describe → post → review bids → accept
- **fulfill-a-want** — Guided seller workflow: browse wants → match inventory → bid → complete

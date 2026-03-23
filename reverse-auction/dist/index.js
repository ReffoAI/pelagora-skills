"use strict";
/** Reverse Auction Skill — Entry Point */
Object.defineProperty(exports, "__esModule", { value: true });
const migrate_1 = require("./migrate");
const router_1 = require("./router");
const dht_1 = require("./dht");
const mcp_tools_1 = require("./mcp-tools");
const mcp_prompts_1 = require("./mcp-prompts");
const distribution_1 = require("./distribution");
const reverseAuctionSkill = {
    manifest: {
        id: 'reverse-auction',
        name: 'Reverse Auction',
        version: '1.0.0',
        description: 'Post what you want to buy with a budget. Sellers compete in a reverse auction to win your business.',
        author: 'pelagora',
        icon: '🔄',
        tags: ['commerce', 'auction', 'buyer', 'seller', 'p2p'],
    },
    migrate: migrate_1.migrate,
    createRouter: router_1.createRouter,
    registerDht: dht_1.registerDht,
    getMcpTools: mcp_tools_1.getMcpTools,
    getMcpPrompts: mcp_prompts_1.getMcpPrompts,
    getDistribution() {
        return (0, distribution_1.getDistribution)(this.manifest);
    },
};
exports.default = reverseAuctionSkill;
module.exports = reverseAuctionSkill;
//# sourceMappingURL=index.js.map
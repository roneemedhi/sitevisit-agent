# SiteVisit Reactivation Agent

Reactivates consented dormant leads, qualifies budget, area and timeline, and books confirmed site visits.

🚀 **Live Interactive Demo:** [Launch App](https://sitevisit.productbyronee.me)  
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

- Proposed repo: `roneemedhi/sitevisit-agent` (not created yet)
- Buyer: Boutique brokerages and channel partners
- Pricing: ₹19,999 / 30-day pilot, then ₹24,999/mo
- Kill criteria: Kill if 30 owner conversations yield fewer than 2 paid pilots, or show rate is under 20% over 50 visits.
- Status: local simulated demo, enquiry-only, no payments, no live messaging, no hardcoded password. Enquiries save to browser localStorage only; admin inbox exports JSON.

## Run locally
`npm run serve` then open http://localhost:8801

## Test
`npm test`

## Publish (only after Ronee approval)
Create public repo `roneemedhi/sitevisit-agent`, push this folder, deploy Cloudflare Workers static assets with the included `wrangler.jsonc` (custom domain `sitevisit.productbyronee.me`), verify title, footer, demo and `/health.json` in a fresh tab.

© Ronee Medhi · [productbyronee.me](https://productbyronee.me) · [LinkedIn](https://www.linkedin.com/in/roneemedhi)

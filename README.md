# SiteVisit — Consented Enquiries, Qualified Visits

> Your dormant leads already know your project. The work is knowing which ones to call first.

A premium simulated demo for boutique brokerages: consented enquiries qualified on WhatsApp by budget, area and timeline, scored with reasons, and coordinated into confirmed visits for your team.

🚀 **Live Interactive Demo:** [Launch App](https://sitevisit.productbyronee.me)  
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

![SiteVisit Reactivation Agent home screen, labelled simulated demo and enquiry only, with the pilot offer below the hero](docs/preview-desktop.jpg)

![Phone preview](docs/preview-phone.jpg)

## Who it is for

Boutique brokerages and channel partners sitting on consented leads that went quiet, who need a fair order to work them in rather than a louder blast.

## Overview

SiteVisit works a brokerage's consented enquiries Monday to Saturday, 10am to 7pm IST. It asks budget, area and timeline once, scores the lead with plain-language reasons, offers a confirmed visit slot, sends reminders, and hands anything complex to a human with a broker summary. This page is a simulated demo with fictional data and no live messaging. It is enquiry-only and takes no payments.

Pilot offer: three pilot places for boutique brokerages, up to 300 consented enquiries, ₹19,999 plus GST if applicable for 30 days, then ₹24,999/month plus GST if applicable only if both sides agree. No visit or sales guarantee. Reply for a 15-minute call. Invoice details are confirmed before any payment.

## Key Capabilities

- Hero journey console with replay: enquiry, qualification, score with reasons, visit slot, reminder, broker summary
- Lead scorer covering budget in ₹ lakh, six demo areas plus other, timeline, illustrative currency conversion (INR, USD, AED, GBP, labelled not a live rate) and buyer timezone conversion (IST, Dubai, London, New York, Singapore)
- Consent and STOP opt-out toggles that block or suppress the lead with no score and no pitch
- Simulated WhatsApp phone whose script follows the scorer choices, with typing indicator and human handoff line
- Visit pipeline board with four stages, advance buttons and live counts, using fictional buyers
- Visit slot picker with confirmation card and T-24h, T-2h and no-show reminder timeline
- Area and budget filters over three curated fictional residences, each with match reasons
- Daily report dashboard preview with clearly labelled illustrative sample numbers
- Demo vs Premium comparison, locked premium cards, and a simulated locked admin preview behind central auth
- Working FAQ accordion and an enquiry builder with copy button and mailto link, with no fake submission claim
- Light and dark themes with a saved choice, system preference on first visit, WCAG AA text and 48px controls in both themes. Budget and enquiry volume are limited to 0 to 1,000,000 with a plain-English note when changed. No 3D walkthrough: this is lead qualification and the residences are fictional text cards with no floorplan data, so a spatial tour would invent detail.

## What to try first

1. Replay the hero journey, then change budget, area and timeline in the scorer to see the score, reasons and next step change.
2. Turn consent off, then switch on STOP, and watch scoring and the pitch get blocked.
3. Advance a card on the pipeline board, pick a visit slot, and read the pilot terms in full.

## Status

Simulated demo, enquiry only. No payments, no live messaging, no real client data, and nothing you type leaves your browser. Booking a real visit, messaging leads and updating a CRM are the pilot workflow shown on the page, they are not connected in this demo.

## Demo vs Premium

The demo runs entirely in the browser with fictional data. Premium capabilities, including client WhatsApp and CRM connection, real consented lead import, team inbox, analytics, multi-city and global coverage, roles and audit log, are gated after registration and payment. There is no client-side payment gate, and administration is verified server-side through central auth at auth.productbyronee.me, fail-closed.

## Safeguards

- Consented enquiries only, STOP opt-outs suppressed before any scoring or pitch
- Working hours Monday to Saturday, 10am to 7pm IST
- Complex or sensitive cases handed to the brokerage team with a summary
- No invented clients, metrics, logos or endorsements anywhere on the page
- Sample report numbers are labelled illustrative sample, not results
- Enquiry-only, no payments taken on the page, invoice details confirmed before any payment

## Run locally

```bash
npm test          # run the logic tests
npm run serve     # serve locally on http://localhost:8801
```

Then open http://localhost:8801 in a browser. Everything works offline apart from the central-auth admin check script and outbound footer and email links.

## Tech stack

- Static HTML, CSS and vanilla JavaScript modules, no build step and no dependencies
- System fonts only (Georgia serif plus system sans), original inline SVG art, no external CDN, fonts or images
- Pure logic in `src/logic.js`, tested with the Node test runner in `tests/logic.test.mjs`
- Cloudflare Workers static assets via the included `wrangler.jsonc`

## Contributing

Issues and suggestions are welcome. Keep changes focused, run `npm test`, and never commit secrets or real lead data. There is no CONTRIBUTING file in this repository yet.

## Licence

No licence is stated in this repository. The code is public to read and evaluate, but no reuse rights are granted until a licence is added.

Footer: © Ronee Medhi · productbyronee.me · LinkedIn

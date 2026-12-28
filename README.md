# SiteVisit Reactivation Agent

> Your dormant leads already know your project. The work is knowing which ones to call first.

A simulated demo for reactivating consented real estate leads. Score a dormant lead on budget, timeline and preferred area, and get a clear next step, from offering a confirmed site visit to parking the lead for a later recheck.

🚀 **Live Interactive Demo:** [Launch App](https://sitevisit.productbyronee.me)  
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

![SiteVisit Reactivation Agent home screen, labelled simulated demo and enquiry only, with the pilot offer below the hero](docs/preview-desktop.jpg)

## Who it is for

Boutique brokerages and channel partners sitting on consented leads that went quiet, who need a fair order to work them in rather than a louder blast.

## What it does

- Scores a lead out of 100 from three inputs you can change, budget in lakh, buying timeline and preferred area.
- Labels the lead Hot, Warm or Cold, with the next step attached, offer a confirmed site visit, nurture with matching listings, or park and recheck in 90 days.
- Shows the pilot workflow end to end, import consented leads, suppress opt-outs, qualify, offer visit slots with human approval before sends, then reminders and a daily report.
- Keeps the enquiry form honest for a demo, entries save in your browser only, and the admin inbox can export them as JSON.
- Light and dark themes, and the whole demo runs on the page with no account and no uploads.

## What to try first

1. Run the demo with the sample lead, then drop the budget and stretch the timeline to see the score and next step change.
2. Clear the preferred area and watch what that alone does to the label.
3. Read the pilot offer and the kill criteria, they are the terms a real pilot would be judged on.

## Status

Simulated demo, enquiry only. No payments, no live messaging, no real client data, and nothing you type leaves your browser. Booking a real visit, messaging leads and updating a CRM are the pilot workflow shown on the page, they are not connected in this demo. Pilot pricing is shown on the live page, enquire there for current terms.

## Run locally

```bash
npm run serve
# open http://localhost:8801
npm test
```

## Tech stack

Plain HTML, CSS and JavaScript modules, no build step and no dependencies. Scoring logic sits in `src/logic.js` with tests in `tests/logic.test.mjs`.

## Contributing

Issues and suggestions are welcome. Keep changes focused, run `npm test`, and never commit secrets or real lead data. There is no CONTRIBUTING file in this repository yet.

## Licence

No licence is stated in this repository. The code is public to read and evaluate, but no reuse rights are granted until a licence is added.

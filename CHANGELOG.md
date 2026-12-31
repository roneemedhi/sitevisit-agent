# Changelog

## 2.1.0, 2026-12-31 (prepared, not deployed)

- Dark theme added alongside the original ivory design, same layout and structure, pre-paint external theme.js, saved choice over prefers-color-scheme, WCAG AA text, 48px controls, no overlap or horizontal overflow from 320px to 2560px.
- Decorative hero console tilt removed so it cannot overlap neighbouring text. No interactive 3D walkthrough added: SiteVisit is lead qualification, and its residences are fictional text cards with no floorplan or spatial data to explore, so a walkthrough would invent detail.
- Budget and enquiry volume limited to 0 to 1,000,000 with plain-English notes, text fields capped, invalid visit dates fall back safely, never NaN or Infinity.
- New CSP, edge-case and theme-contrast tests. Test script now runs the whole tests folder.

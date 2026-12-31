// Pure, testable logic for the SiteVisit simulated demo.
// No network, no storage, no live messaging. All figures are illustrative.

const KNOWN_AREAS = [
  'Baner, Pune', 'Whitefield, Bengaluru', 'Gurugram', 'Powai, Mumbai',
  'Jubilee Hills, Hyderabad', 'Alwarpet, Chennai',
];

export function clampNumber(value, min = 0, max = 1000000, fallback = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function scoreLead({ budgetLakh = 0, timeline = 'exploring', area = '', consent = false, optOut = false } = {}) {
  if (optOut) {
    return {
      blocked: true, suppressed: true, score: null, label: 'Suppressed — do not contact',
      reasons: ['This person has opted out (STOP). Suppression comes before any scoring or pitch.'],
      next: 'Suppress permanently, log the opt-out, and send nothing further.',
    };
  }
  if (!consent) {
    return {
      blocked: true, suppressed: false, score: null, label: 'Blocked — no consent',
      reasons: ['No recorded consent to be contacted. Consented enquiries only.'],
      next: 'Do not message. Only proceed if the person enquires and consents first.',
    };
  }
  const budget = clampNumber(budgetLakh, 0, 1000000, 0);
  const reasons = [];
  let score = 0;
  if (budget >= 200) { score += 40; reasons.push(`Budget ₹${budget} lakh sits in the premium band for a curated shortlist.`); }
  else if (budget >= 120) { score += 35; reasons.push(`Budget ₹${budget} lakh is a clear, workable band for boutique listings.`); }
  else if (budget >= 80) { score += 28; reasons.push(`Budget ₹${budget} lakh is stated and realistic for selected residences.`); }
  else if (budget >= 50) { score += 18; reasons.push(`Budget ₹${budget} lakh is stated, though options will be narrower.`); }
  else if (budget > 0) { score += 8; reasons.push(`Budget ₹${budget} lakh is low for the areas covered, so expectations need care.`); }
  else { reasons.push('No budget shared yet, so fit cannot be judged.'); }

  const t = String(timeline).toLowerCase();
  if (t === 'now' || t === 'immediate') { score += 35; reasons.push('Timeline is immediate, so a visit slot is worth offering now.'); }
  else if (t === '30d') { score += 28; reasons.push('Timeline is within about 30 days, close enough to plan visits.'); }
  else if (t === '90d') { score += 16; reasons.push('Timeline is within about 90 days, so gentle nurturing fits better than pressure.'); }
  else { score += 6; reasons.push('Timeline is exploratory, so this is a keep-warm conversation.'); }

  const a = String(area || '').trim();
  if (KNOWN_AREAS.includes(a)) { score += 25; reasons.push(`${a} is a specific area, so a curated match is possible.`); }
  else if (a && a.toLowerCase() !== 'other') { score += 18; reasons.push(`${a} is named, though it sits outside the demo areas.`); }
  else if (a.toLowerCase() === 'other') { score += 12; reasons.push('Area is still open, which widens the search and slows matching.'); }
  else { reasons.push('No preferred area shared yet.'); }
  reasons.push('Consent is recorded and no opt-out is in place.');

  const label = score >= 75 ? 'Hot' : score >= 45 ? 'Warm' : 'Cold';
  const next = label === 'Hot'
    ? 'Offer a confirmed visit slot, then send the broker a summary with these reasons.'
    : label === 'Warm'
      ? 'Share a short curated match, ask one clarifying question, and offer a visit window.'
      : 'Keep warm with occasional relevant updates. Recheck budget, area and timeline later.';
  return { blocked: false, suppressed: false, score, label, reasons, next };
}

// Illustrative fixed rates only. These are NOT live exchange rates.
const ILLUSTRATIVE_RATES = { INR: 1, USD: 0.012, AED: 0.044, GBP: 0.0095 };
const CURRENCY_LOCALES = { INR: 'en-IN', USD: 'en-US', AED: 'en-AE', GBP: 'en-GB' };

export function convertBudget(lakh, currency = 'INR') {
  const code = String(currency).toUpperCase();
  const safeCode = ILLUSTRATIVE_RATES[code] ? code : 'INR';
  const amount = clampNumber(lakh, 0, 1000000, 0) * 100000 * ILLUSTRATIVE_RATES[safeCode];
  const formatted = new Intl.NumberFormat(CURRENCY_LOCALES[safeCode], {
    style: 'currency', currency: safeCode, maximumFractionDigits: 0,
  }).format(amount);
  return {
    amount: Math.round(amount), currency: safeCode, formatted,
    note: 'Illustrative conversion only, not a live rate. Confirm the actual rate before any decision.',
  };
}

const TZ_MAP = {
  IST: 'Asia/Kolkata', 'Asia/Kolkata': 'Asia/Kolkata',
  Dubai: 'Asia/Dubai', 'Asia/Dubai': 'Asia/Dubai',
  London: 'Europe/London', 'Europe/London': 'Europe/London',
  NY: 'America/New_York', 'New York': 'America/New_York', 'America/New_York': 'America/New_York',
  Singapore: 'Asia/Singapore', 'Asia/Singapore': 'Asia/Singapore',
};

// Default slot: an illustrative Saturday 11:00 IST visit.
export function formatVisitTime(tz = 'IST', slotISO = '2027-01-09T11:00:00+05:30') {
  const zone = TZ_MAP[tz] || 'Asia/Kolkata';
  const when = new Date(slotISO);
  const safeWhen = Number.isNaN(when.getTime()) ? new Date('2027-01-09T11:00:00+05:30') : when;
  const text = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, weekday: 'short', day: 'numeric', month: 'short',
    hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(safeWhen);
  return `${text} (${tz})`;
}

export function enquiryText({ name = '', firm = '', city = '', volume = '' } = {}) {
  name = String(name).slice(0, 120); firm = String(firm).slice(0, 120); city = String(city).slice(0, 120);
  const volumeNumber = Number(String(volume).replace(/[^0-9.]/g, ''));
  volume = String(volume).trim() && Number.isFinite(volumeNumber) ? String(clampNumber(volumeNumber, 0, 1000000, 0)) : '';
  const who = String(name).trim()
    ? `I am ${String(name).trim()}${String(firm).trim() ? ` from ${String(firm).trim()}` : ''}.`
    : 'Hello,';
  const lines = [
    'Hello Ronee,', '',
    `${who} I would like to enquire about one of the three SiteVisit pilot places for boutique brokerages.`,
  ];
  if (String(city).trim()) lines.push(`We mainly work in ${String(city).trim()}.`);
  if (String(volume).trim()) lines.push(`We handle roughly ${String(volume).trim()} consented enquiries a month.`);
  lines.push(
    '',
    'I understand the pilot is ₹19,999 plus GST if applicable for 30 days, for up to 300 consented enquiries,',
    'Monday to Saturday, 10am to 7pm IST, and that there is no visit or sales guarantee.',
    '',
    'Please could we have a 15-minute call to check fit? I understand invoice details are confirmed before any payment.',
    '', 'Thanks,', String(name).trim() || '[Your name]',
  );
  return lines.join('\n');
}

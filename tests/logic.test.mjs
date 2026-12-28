import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreLead, convertBudget, formatVisitTime, enquiryText } from '../src/logic.js';

test('hot lead: premium budget, ready now, specific area, consent', () => {
  const r = scoreLead({ budgetLakh: 260, timeline: 'now', area: 'Powai, Mumbai', consent: true, optOut: false });
  assert.equal(r.blocked, false);
  assert.equal(r.label, 'Hot');
  assert.ok(r.score >= 75);
  assert.ok(r.reasons.length >= 3);
  assert.match(r.next, /visit/i);
});

test('warm lead: mid budget, 90 days, specific area', () => {
  const r = scoreLead({ budgetLakh: 90, timeline: '90d', area: 'Baner, Pune', consent: true, optOut: false });
  assert.equal(r.label, 'Warm');
  assert.ok(r.score >= 45 && r.score < 75);
});

test('cold lead: low budget, exploring, other area', () => {
  const r = scoreLead({ budgetLakh: 30, timeline: 'exploring', area: 'other', consent: true, optOut: false });
  assert.equal(r.label, 'Cold');
  assert.ok(r.score < 45);
});

test('blocked without consent: no score, no pitch', () => {
  const r = scoreLead({ budgetLakh: 300, timeline: 'now', area: 'Gurugram', consent: false, optOut: false });
  assert.equal(r.blocked, true);
  assert.equal(r.score, null);
  assert.match(r.label, /no consent/i);
});

test('opt-out suppresses even a perfect lead, and beats consent', () => {
  const r = scoreLead({ budgetLakh: 300, timeline: 'now', area: 'Gurugram', consent: true, optOut: true });
  assert.equal(r.blocked, true);
  assert.equal(r.suppressed, true);
  assert.equal(r.score, null);
  assert.match(r.next, /send nothing/i);
});

test('currency conversion is illustrative and labelled not a live rate', () => {
  const inr = convertBudget(140, 'INR');
  assert.equal(inr.amount, 14000000);
  assert.match(inr.note, /not a live rate/i);
  const usd = convertBudget(100, 'USD');
  assert.equal(usd.currency, 'USD');
  assert.ok(usd.amount > 0 && usd.amount < 10000000);
  for (const code of ['AED', 'GBP']) {
    const c = convertBudget(100, code);
    assert.equal(c.currency, code);
    assert.ok(c.formatted.length > 0);
  }
  assert.equal(convertBudget(100, 'XXX').currency, 'INR');
});

test('visit time converts across buyer timezones', () => {
  assert.match(formatVisitTime('IST'), /11:00\s?am \(IST\)/i);
  assert.match(formatVisitTime('Dubai'), /9:30\s?am \(Dubai\)/i);
  assert.match(formatVisitTime('Singapore'), /1:30\s?pm \(Singapore\)/i);
  assert.ok(formatVisitTime('London').includes('(London)'));
  assert.ok(formatVisitTime('NY').includes('(NY)'));
});

test('enquiry text carries exact pilot terms and the 15-minute ask', () => {
  const text = enquiryText({ name: 'Priya Nair', firm: 'Nair Estates', city: 'Bengaluru', volume: '180' });
  assert.match(text, /Priya Nair/);
  assert.match(text, /Nair Estates/);
  assert.match(text, /₹19,999 plus GST if applicable/);
  assert.match(text, /300 consented enquiries/);
  assert.match(text, /Monday to Saturday, 10am to 7pm IST/);
  assert.match(text, /no visit or sales guarantee/);
  assert.match(text, /15-minute call/);
  assert.match(text, /invoice details are confirmed before any payment/i);
});

test('enquiry text still composes with empty fields', () => {
  const text = enquiryText({});
  assert.match(text, /SiteVisit pilot/);
  assert.match(text, /\[Your name\]/);
});

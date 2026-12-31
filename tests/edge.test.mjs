import test from 'node:test';
import assert from 'node:assert/strict';
import { clampNumber, scoreLead, convertBudget, enquiryText, formatVisitTime } from '../src/logic.js';
test('numeric inputs clamp to 0..1,000,000 and never NaN', () => {
  assert.equal(clampNumber(2000000), 1000000);
  assert.equal(clampNumber(-50), 0);
  assert.equal(clampNumber('nope'), 0);
  const lead = scoreLead({ budgetLakh: 2000000, timeline: 'now', area: 'Whitefield, Bengaluru', consent: true });
  assert.ok(lead.score <= 100);
  assert.match(lead.reasons.join(' '), /1000000/);
  assert.ok(Number.isFinite(convertBudget(2000000, 'USD').amount));
  assert.ok(Number.isFinite(convertBudget(-50, 'USD').amount));
});
test('enquiry volume and text capped, invalid date falls back', () => {
  const text = enquiryText({ name: 'x'.repeat(500), volume: '2000000' });
  assert.match(text, /1000000 consented enquiries/);
  assert.ok(!text.includes('x'.repeat(121)));
  assert.match(formatVisitTime('IST', 'not-a-date'), /IST/);
});

import { scoreLead, convertBudget, formatVisitTime, enquiryText, clampNumber } from './logic.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion ? 0 : ms));

/* Scroll reveal */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.08 });
$$('.reveal').forEach((el) => io.observe(el));

/* 1. Hero journey replay */
const steps = $$('#journeySteps li');
const ring = $('#scoreRing');
const CIRC = 314;
async function replayJourney() {
  const btn = $('#replayJourney');
  btn.disabled = true;
  steps.forEach((s) => s.classList.remove('active'));
  ring.style.strokeDashoffset = CIRC;
  $('#heroScore').textContent = '0';
  const labels = ['Enquiry received, consent checked.', 'Budget, area and timeline qualified.', 'Scored 88, with reasons your team can read.', 'Saturday 11am IST confirmed with the buyer.', 'Reminders set for T-24h and T-2h.', 'Broker summary ready. Complex? A human steps in.'];
  for (let i = 0; i < steps.length; i++) {
    steps[i].classList.add('active');
    $('#journeyStatus').textContent = labels[i];
    if (i === 2) {
      ring.style.strokeDashoffset = String(CIRC * (1 - 0.88));
      for (let n = 0; n <= 88; n += 4) { $('#heroScore').textContent = String(Math.min(n, 88)); await wait(28); }
    }
    await wait(620);
  }
  $('#journeyStatus').textContent = 'Journey complete. Fictional example, no message was sent.';
  btn.disabled = false;
}
$('#replayJourney').addEventListener('click', replayJourney);

/* No decorative tilt: flat console cannot overlap neighbouring text. */

/* 3. Scorer + chat simulator */
const fields = {
  range: $('#budgetRange'), budget: $('#budgetInput'), area: $('#areaSelect'),
  timeline: $('#timelineSelect'), currency: $('#currencySelect'), tz: $('#tzSelect'),
  consent: $('#consentToggle'), optOut: $('#optOutToggle'),
};
const timelineWords = { now: 'ready to move now', '30d': 'hoping to move within about a month', '90d': 'planning over the next three months', exploring: 'just exploring for now' };

function currentLead() {
  return {
    budgetLakh: clampNumber(fields.budget.value, 0, 1000000, 0),
    area: fields.area.value, timeline: fields.timeline.value,
    consent: fields.consent.checked, optOut: fields.optOut.checked,
  };
}

function renderScore() {
  const lead = currentLead();
  const result = scoreLead(lead);
  const conv = convertBudget(lead.budgetLakh, fields.currency.value);
  const visit = formatVisitTime(fields.tz.value);
  const box = $('#scoreResult');
  if (result.blocked) {
    box.innerHTML = `
      <div class="score-head"><span class="score-label label-blocked">${esc(result.label)}</span></div>
      <ul class="reasons">${result.reasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      <p class="next-step"><strong>Next step:</strong> ${esc(result.next)}</p>
      <p class="converted">No score and no pitch are produced ${result.suppressed ? 'after an opt-out' : 'without consent'}. That is deliberate.</p>`;
    return result;
  }
  box.innerHTML = `
    <div class="score-head"><span class="score-num">${result.score}</span>
      <span class="score-label label-${result.label.toLowerCase()}">${result.label}</span>
      <span class="converted">out of 100, with reasons</span></div>
    <ul class="reasons">${result.reasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    <p class="next-step"><strong>Next step:</strong> ${esc(result.next)}</p>
    <p class="converted">Budget shown as <strong>${esc(conv.formatted)}</strong>. ${esc(conv.note)}</p>
    <p class="converted">Example Saturday 11:00am IST visit in the buyer's timezone: <strong>${esc(visit)}</strong>.</p>`;
  return result;
}

function chatScript() {
  const lead = currentLead();
  const result = scoreLead(lead);
  const areaWord = lead.area === 'other' ? 'an area we are still deciding on' : lead.area;
  if (result.suppressed) {
    return [
      { who: 'buyer', text: 'STOP' },
      { who: 'system', text: 'Opt-out recorded. This buyer is suppressed and receives nothing further.' },
      { who: 'system', text: 'No score, no pitch, no follow-up. The suppression is logged for your team.' },
    ];
  }
  if (result.blocked) {
    return [
      { who: 'system', text: 'No recorded consent for this enquiry.' },
      { who: 'system', text: 'SiteVisit does not message first. The conversation only begins after the buyer enquires and consents.' },
    ];
  }
  const visit = formatVisitTime(fields.tz.value);
  return [
    { who: 'assistant', text: 'Hello, and thank you for your enquiry. May I ask three quick questions so we only show you homes that fit?' },
    { who: 'buyer', text: `Of course. We are looking in ${areaWord}, around ₹${lead.budgetLakh} lakh, ${timelineWords[lead.timeline]}.` },
    { who: 'assistant', text: `Thank you. Based on that, you are a ${result.label.toLowerCase()} match for a curated shortlist, and I can explain why to the broker in plain words.` },
    { who: 'assistant', text: `Would a first visit on ${visit} suit you? I can also offer a later slot the same day.` },
    { who: 'buyer', text: 'That works. Please confirm it.' },
    { who: 'assistant', text: 'Confirmed. You will get a reminder a day before and again two hours before. Reply STOP at any time to opt out.' },
    { who: 'system', text: 'Broker summary sent to your team: budget, area, timeline, score with reasons, confirmed slot.' },
    { who: 'assistant', text: 'One last thing. If anything needs a human, negotiation, documents, a difficult question, I hand over to the team straight away.' },
  ];
}

let chatToken = 0;
function resetChat(message) {
  chatToken++;
  $('#chatBody').innerHTML = `<p class="msg system">${esc(message || 'Press play. The script follows your scorer choices on the left.')}</p>`;
}
async function playChat() {
  const token = ++chatToken;
  const body = $('#chatBody');
  body.innerHTML = '';
  for (const line of chatScript()) {
    if (token !== chatToken) return;
    if (line.who === 'assistant') {
      const typing = document.createElement('div');
      typing.className = 'typing'; typing.setAttribute('aria-label', 'Assistant is typing');
      typing.innerHTML = '<i></i><i></i><i></i>';
      body.appendChild(typing); body.scrollTop = body.scrollHeight;
      await wait(750);
      if (token !== chatToken) return;
      typing.remove();
    } else {
      await wait(520);
      if (token !== chatToken) return;
    }
    const p = document.createElement('p');
    p.className = `msg ${line.who}`; p.textContent = line.text;
    body.appendChild(p); body.scrollTop = body.scrollHeight;
  }
}
$('#playChat').addEventListener('click', playChat);
$('#resetChat').addEventListener('click', () => resetChat());

fields.range.addEventListener('input', () => { fields.budget.value = fields.range.value; renderScore(); });
fields.budget.addEventListener('input', () => {
  const raw = Number(fields.budget.value);
  const limited = clampNumber(fields.budget.value, 0, 1000000, 0);
  const note = $('#budgetNote');
  if (Number.isFinite(raw) && limited !== raw) {
    fields.budget.value = String(limited);
    if (note) note.textContent = `Budget is limited to 1,000,000 lakh, so ${raw.toLocaleString('en-GB')} was changed to ${limited.toLocaleString('en-GB')}. The slider covers 25 to 400 lakh.`;
  } else if (note) {
    note.textContent = 'Budget is limited to 0 to 1,000,000 lakh. The slider covers 25 to 400 lakh.';
  }
  fields.range.value = Math.min(400, Math.max(25, limited || 25));
  renderScore();
});
[fields.area, fields.timeline, fields.currency, fields.tz, fields.consent, fields.optOut]
  .forEach((el) => el.addEventListener('change', () => { renderScore(); resetChat('Choices changed. Press play to hear the updated conversation.'); }));
renderScore();
resetChat();

/* 4a. Pipeline board */
const STAGES = ['New', 'Qualifying', 'Visit offered', 'Confirmed / Handoff'];
let leads = [
  { id: 1, name: 'Fictional buyer A', detail: 'Whitefield · ₹140 lakh · 30 days', stage: 0 },
  { id: 2, name: 'Fictional buyer B', detail: 'Baner, Pune · ₹95 lakh · exploring', stage: 0 },
  { id: 3, name: 'Fictional buyer C', detail: 'Powai, Mumbai · ₹260 lakh · ready now', stage: 1 },
  { id: 4, name: 'Fictional buyer D', detail: 'Gurugram · ₹180 lakh · 90 days', stage: 1 },
  { id: 5, name: 'Fictional buyer E', detail: 'Jubilee Hills · ₹320 lakh · 30 days', stage: 2 },
  { id: 6, name: 'Fictional buyer F', detail: 'Alwarpet · ₹210 lakh · ready now', stage: 3 },
];
function renderBoard() {
  $('#pipelineBoard').innerHTML = STAGES.map((stage, i) => {
    const cards = leads.filter((l) => l.stage === i);
    return `<div class="column"><h3>${esc(stage)} <span class="count">${cards.length}</span></h3>
      ${cards.map((l) => `<article class="lead-card"><b>${esc(l.name)}</b><p>${esc(l.detail)}</p>
        <p>${i === 3 ? 'With your team, summary attached.' : 'Consent recorded · in hours'}</p>
        <button type="button" data-advance="${l.id}" ${i === 3 ? 'disabled' : ''}>${i === 3 ? 'Handed over' : `Advance to ${esc(STAGES[i + 1])}`}</button>
      </article>`).join('') || '<p class="fineprint">No fictional buyers here right now.</p>'}
    </div>`;
  }).join('');
  $$('[data-advance]').forEach((btn) => btn.addEventListener('click', () => {
    const lead = leads.find((l) => l.id === Number(btn.dataset.advance));
    if (lead && lead.stage < 3) { lead.stage++; renderBoard(); }
  }));
}
renderBoard();

/* 4b. Slot picker */
const DAYS = [
  { label: 'Fri 8 Jan', iso: '2027-01-08' }, { label: 'Sat 9 Jan', iso: '2027-01-09' },
  { label: 'Mon 11 Jan', iso: '2027-01-11' }, { label: 'Tue 12 Jan', iso: '2027-01-12' },
];
const TIMES = ['10:30am', '11:00am', '2:00pm', '4:00pm', '6:00pm'];
const TIME_24 = { '10:30am': '10:30', '11:00am': '11:00', '2:00pm': '14:00', '4:00pm': '16:00', '6:00pm': '18:00' };
let chosenDay = DAYS[1]; let chosenTime = '11:00am';
function renderSlots() {
  $('#slotDays').innerHTML = DAYS.map((d) =>
    `<button type="button" class="slot-btn" data-day="${d.iso}" aria-pressed="${d.iso === chosenDay.iso}">${d.label}</button>`).join('');
  $('#slotTimes').innerHTML = TIMES.map((t) =>
    `<button type="button" class="slot-btn" data-time="${t}" aria-pressed="${t === chosenTime}">${t} IST</button>`).join('');
  $$('#slotDays .slot-btn').forEach((b) => b.addEventListener('click', () => { chosenDay = DAYS.find((d) => d.iso === b.dataset.day); renderSlots(); }));
  $$('#slotTimes .slot-btn').forEach((b) => b.addEventListener('click', () => { chosenTime = b.dataset.time; renderSlots(); }));
  const slotISO = `${chosenDay.iso}T${TIME_24[chosenTime]}:00+05:30`;
  const buyerTime = formatVisitTime(fields.tz.value, slotISO);
  $('#slotConfirmation').innerHTML = `
    <div class="confirmation">
      <h4>Visit confirmed, in this simulation</h4>
      <p><strong>${esc(chosenDay.label)} at ${esc(chosenTime)} IST</strong><br>Shown to the buyer as <strong>${esc(buyerTime)}</strong>.</p>
      <ul class="reminders">
        <li><strong>T-24h:</strong> a calm reminder with the address and who will meet them.</li>
        <li><strong>T-2h:</strong> a short check-in, with an easy reschedule option.</li>
        <li><strong>No-show:</strong> one polite follow-up, then the broker decides. No chasing.</li>
      </ul>
    </div>`;
}
renderSlots();
fields.tz.addEventListener('change', renderSlots);

/* 4c. Curated fictional residences + filters */
const RESIDENCES = [
  { name: 'The Courtyard Residence (fictional)', area: 'Whitefield, Bengaluru', lakh: 138, note: 'Three bedrooms around a planted court, morning light, quiet street.', match: 'Matches a ₹140 lakh budget and a 30-day timeline.' },
  { name: 'Baner Hill View Flat (fictional)', area: 'Baner, Pune', lakh: 92, note: 'Two bedrooms, hill-facing balcony, walkable to daily needs.', match: 'Sits under a ₹1 crore cap with room to negotiate.' },
  { name: 'Powai Lake Apartment (fictional)', area: 'Powai, Mumbai', lakh: 245, note: 'Four bedrooms, lake aspect, concierge building.', match: 'Premium band, suited to a ready-now buyer.' },
];
function renderResidences() {
  const area = $('#filterArea').value;
  const cap = Number($('#filterBudget').value);
  const shown = RESIDENCES.filter((r) => (area === 'all' || r.area === area) && r.lakh <= cap);
  $('#residenceList').innerHTML = shown.length
    ? shown.map((r) => `<article class="residence"><b>${esc(r.name)}</b>
        <p>${esc(r.area)} · ₹${r.lakh} lakh</p><p>${esc(r.note)}</p>
        <p class="match">Why it matches: ${esc(r.match)}</p></article>`).join('')
    : '<p class="fineprint">No fictional residence fits those filters. Widen the area or the budget cap, as a broker would.</p>';
}
$('#filterArea').addEventListener('change', renderResidences);
$('#filterBudget').addEventListener('change', renderResidences);
renderResidences();

/* 5. Daily report sample */
const REPORTS = [
  { contacted: 42, qualified: 17, visits: 6, showed: 4, note: 'Sample day one. Invented numbers showing format only, never a promise of your results.' },
  { contacted: 35, qualified: 12, visits: 4, showed: 3, note: 'Sample day two. A quieter invented day, reported just as plainly. Honest reporting includes slow days.' },
  { contacted: 51, qualified: 23, visits: 9, showed: 7, note: 'Sample day three. A busier invented day. Your pilot report would carry your real numbers instead.' },
];
function renderReport() {
  const r = REPORTS[Number($('#reportDate').value)] || REPORTS[0];
  const rows = [['Contacted', r.contacted], ['Qualified', r.qualified], ['Visits booked', r.visits], ['Showed up', r.showed]];
  $('#reportStats').innerHTML = rows.map(([label, v]) =>
    `<div class="stat"><strong>${v}</strong><span>${label} (sample)</span></div>`).join('');
  const max = Math.max(...rows.map(([, v]) => v));
  $('#reportChart').innerHTML = rows.map(([label, v]) => `
    <div class="bar-row"><span>${label}</span>
      <span class="bar-track"><span class="bar-fill" style="display:block;width:${Math.round((v / max) * 100)}%"></span></span>
      <strong>${v}</strong></div>`).join('');
  $('#reportNote').textContent = `${r.note} Illustrative sample, not results.`;
}
$('#reportDate').addEventListener('change', renderReport);
renderReport();

/* 6. Locked premium cards */
const LOCKED = [
  ['Your WhatsApp and CRM, connected', 'Qualification inside the tools your team already uses, with consent and opt-out state kept in sync.'],
  ['Real consented lead import', 'Bring the enquiries you already hold. Suppression lists are honoured before anything is sent.'],
  ['Team inbox', 'Every conversation, handoff and summary in one place your brokers can actually read.'],
  ['Analytics that stay honest', 'Contacted, qualified, visits and show rate from your own log. No vanity charts.'],
  ['Multi-city and global buyers', 'Timezones, currencies and areas beyond the demo set, for NRI and relocating buyers.'],
  ['Roles and audit log', 'Who saw what, who approved what, and when. Calm governance for a boutique firm.'],
];
$('#lockedGrid').innerHTML = LOCKED.map(([title, body]) => `
  <article class="locked-card"><span class="gate">Premium · gated</span>
    <h3>${esc(title)}</h3><p>${esc(body)}</p>
    <p class="gate">After registration and payment</p>
    <button class="btn btn-brass" type="button" data-enquire>Enquire</button>
  </article>`).join('');
$$('[data-enquire]').forEach((btn) => btn.addEventListener('click', () => {
  document.getElementById('enquiry').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
}));

/* 7a. FAQ accordion */
$$('.faq-item > button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const body = btn.nextElementSibling;
    const open = btn.getAttribute('aria-expanded') === 'true';
    $$('.faq-item > button').forEach((b) => { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; });
    if (!open) { btn.setAttribute('aria-expanded', 'true'); body.hidden = false; }
  });
});

/* 7b. Enquiry builder */
const enq = { name: $('#enqName'), firm: $('#enqFirm'), city: $('#enqCity'), volume: $('#enqVolume') };
function renderEnquiry() {
  const text = enquiryText({ name: enq.name.value, firm: enq.firm.value, city: enq.city.value, volume: enq.volume.value });
  $('#enquiryPreview').textContent = text;
  $('#mailtoEnquiry').href = `mailto:roneemedhi@gmail.com?subject=${encodeURIComponent('SiteVisit pilot enquiry')}&body=${encodeURIComponent(text)}`;
  return text;
}
Object.values(enq).forEach((el) => el.addEventListener('input', renderEnquiry));
enq.volume.addEventListener('change', () => {
  const raw = Number(enq.volume.value.replace(/[^0-9.]/g, ''));
  const note = $('#volumeNote');
  if (enq.volume.value.trim() && Number.isFinite(raw)) {
    const limited = clampNumber(raw, 0, 1000000, 0);
    if (limited !== raw) {
      enq.volume.value = String(limited);
      if (note) note.textContent = `Volume is limited to 1,000,000, so ${raw.toLocaleString('en-GB')} was changed to ${limited.toLocaleString('en-GB')}.`;
    }
  }
  renderEnquiry();
});
renderEnquiry();
$('#copyEnquiry').addEventListener('click', async () => {
  const text = renderEnquiry();
  try {
    await navigator.clipboard.writeText(text);
    $('#copyStatus').textContent = 'Copied. Paste it into email or WhatsApp whenever you are ready. Nothing has been sent from this page.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('#enquiryPreview'));
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
    $('#copyStatus').textContent = 'Clipboard was unavailable, so the enquiry is selected. Press copy, then paste it where you like.';
  }
});
$('#enquiryForm').addEventListener('submit', (e) => e.preventDefault());
$('#scorerForm').addEventListener('submit', (e) => e.preventDefault());

const $ = id => document.getElementById(id);
const node = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
let reloadRequested = false;
let busy = false, journeys = [], testEnabled = false;
const duration = seconds => seconds < 60 ? seconds + 's' : Math.floor(seconds / 60) + 'm ' + seconds % 60 + 's';
function renderJourneys() {
  const opened = new Set([...$('journeys').querySelectorAll('details[open]')].map(el=>el.dataset.id));
  const query = $('journey-search').value.toLowerCase();
  $('journeys').replaceChildren();
  for (const visit of journeys.filter(v=>JSON.stringify(v).toLowerCase().includes(query))) {
    const detail = node('details', undefined, 'journey'); detail.dataset.id = visit.id; detail.open = opened.has(visit.id);
    const heading = node('summary', visit.id.slice(0,8) + ' · ' + visit.source + ' · ' + new Date(visit.firstSeen).toLocaleString() + ' · ' + duration(visit.visibleSeconds) + ' visible');
    detail.append(heading);
    const facts = node('dl', undefined, 'visit-facts');
    for (const [label, value] of [['Traffic',visit.isTest?'Admin test':'Visitor'],['Source',visit.source],['Referring host',visit.referrer],['Medium',visit.medium],['Campaign',visit.campaign],['Content label',visit.content],['Device',visit.device],['Browser',visit.browser],['Operating system',visit.os],['Language',visit.language],['Browser time zone',visit.timezone],['Entry',visit.entry],['Last viewed',visit.lastViewed],['Last activity',new Date(visit.lastSeen).toLocaleString()],['Deepest scroll',visit.maxScroll+'%']]) {
      facts.append(node('dt',label),node('dd',value || 'Unknown'));
    }
    detail.append(facts);
    const timeline = node('ol',undefined,'timeline');
    for (const event of visit.activity) timeline.append(node('li',new Date(event.time).toLocaleTimeString()+' · '+event.kind+' · '+event.target));
    detail.append(timeline); $('journeys').append(detail);
  }
  if (!$('journeys').children.length) $('journeys').append(node('p','No matching visits in this period.'));
}
async function load() {
  if (busy) { reloadRequested = true; return; } busy = true;
  $('status').textContent = 'Loading analytics...';
  try {
    const response = await fetch('/admin/api/summary?days=' + $('period').value + '&test=' + ($('traffic').value === 'test'), { cache: 'no-store' });
    if (response.status === 401) { $('dashboard').hidden = true; $('logout').hidden = true; $('login').hidden = false; $('status').textContent = ''; return; }
    if (!response.ok) throw Error('Analytics could not be loaded. Please try again.');
    const data = await response.json();
    const modeResponse = await fetch('/admin/api/test-mode', {cache:'no-store'});
    if (modeResponse.ok) testEnabled = (await modeResponse.json()).enabled;
    $('test-mode').textContent = testEnabled ? 'Disable my test browsing' : 'Enable my test browsing';
    $('test-mode').setAttribute('aria-pressed',String(testEnabled));
    $('test-status').textContent = testEnabled ? 'Test mode is on. Browse the portfolio in another tab, then view My test traffic here. Do Not Track, GPC, and content blockers still apply.' : 'Test mode is off. Your signed-in browsing is excluded.';
    $('health').textContent = data.lastReceived ? 'Last activity received: '+new Date(data.lastReceived).toLocaleString() : 'No activity has been received in this period. Try test mode, or use a separate browser where you are not signed in.';
    $('login').hidden = true; $('dashboard').hidden = false; $('logout').hidden = false;
    if (data.collectionLimited) $('health').textContent += ' Daily storage limit reached; additional events are being dropped until the next UTC day.';
    $('metrics').replaceChildren();
    for (const [label, count] of [['Visits', data.visits], ['Page views', data.pageViews], ['Card opens', data.detailOpens], ['Link clicks', data.linkClicks], ['Avg visible time', duration(data.averageVisibleSeconds)], ['Visits with resume clicks', data.resumeVisits], ['Resume link rate', data.resumeRate+'%'], ['Visits with email / LinkedIn clicks', data.contactVisits], ['Contact click rate', (data.visits ? (100 * data.contactVisits / data.visits).toFixed(1) : '0.0') + '%']]) {
      const item = node('div', undefined, 'metric'); item.append(node('span', label), node('strong', typeof count === 'number' ? count.toLocaleString() : count)); $('metrics').append(item);
    }
    $('daily').replaceChildren(); const max = Math.max(1, ...data.daily.map(d => d.count));
    for (const day of data.daily) { const bar = node('div', undefined, 'bar'); bar.style.height = Math.max(2, day.count / max * 140) + 'px'; bar.title = day.label + ': ' + day.count + ' visits'; bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', bar.title); $('daily').append(bar); }
    $('breakdowns').replaceChildren();
    for (const [title, rows] of [['Referral sources', data.sources], ['Sections viewed', data.sections], ['Cards opened', data.details], ['Links clicked', data.links], ['Devices', data.devices], ['Browser time zones', data.timezones], ['Browsers',data.browsers], ['Operating systems',data.operatingSystems], ['Languages',data.languages], ['Campaigns',data.campaigns], ['Campaign mediums',data.mediums], ['Visits reaching scroll depth',data.scrollDepth], ['Visible time by section / card',data.engagement.map(e=>({label:e.label,count:duration(e.seconds)}))]]) {
      const panel = node('section', undefined, 'panel'); panel.append(node('h2', title));
      if (!rows.length) panel.append(node('p', 'No activity recorded in this period.'));
      for (const row of rows) { const item = node('div', undefined, 'row'); item.append(node('span', row.label || 'Unknown'), node('strong', typeof row.count === 'number' ? row.count.toLocaleString() : row.count)); panel.append(item); }
      $('breakdowns').append(panel);
    }
    journeys = data.journeys; renderJourneys();
    $('recent').replaceChildren();
    for (const e of data.recent) { const row = node('tr'); for (const value of [new Date(e.time).toISOString().slice(0,19).replace('T',' '), e.visit.slice(0,8), e.kind, e.target, e.source || e.referrer]) row.append(node('td', value)); $('recent').append(row); }
    $('updated').textContent = 'Updated ' + new Date(data.generatedAt).toLocaleTimeString();
    $('status').textContent = data.visits ? '' : data.test ? 'No test visits yet. Enable test browsing and open the portfolio in another tab.' : 'No visitor activity in this period. Signed-in admin browsing is excluded from visitor totals.';
  } catch (error) { $('status').textContent = error.message; } finally { busy = false; if (reloadRequested) { reloadRequested = false; void load(); } }
}
$('login-form').addEventListener('submit', async event => {
  event.preventDefault(); const form = event.currentTarget, button = form.querySelector('button'); button.disabled = true;
  try {
    const response = await fetch('/admin/login', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({username:form.elements.username.value, password:form.elements.password.value}) });
    if (!response.ok) { let message = response.status === 429 ? 'Too many attempts. Try again in five minutes.' : 'Sign in failed.'; try { message = (await response.json()).error || message; } catch {} throw Error(message); }
    form.reset(); await load();
  } catch(error) { $('status').textContent = error.message; } finally { button.disabled = false; }
});
$('logout').addEventListener('click', async () => { try { const r = await fetch('/admin/logout', {method:'POST'}); if (!r.ok) throw Error(); location.reload(); } catch { $('status').textContent = 'Sign out failed. Please try again.'; } });
$('refresh').addEventListener('click', load); $('period').addEventListener('change', load); $('traffic').addEventListener('change',load);
$('journey-search').addEventListener('input',renderJourneys);
$('test-mode').addEventListener('click',async () => {
  $('test-mode').disabled = true;
  try {
    const response = await fetch('/admin/api/test-mode',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled:!testEnabled})});
    if (!response.ok) throw Error('Could not change test mode. Please sign in again and retry.');
    testEnabled = !testEnabled; $('traffic').value = testEnabled ? 'test' : 'visitors'; await load();
  } catch(error) { $('test-status').textContent = error.message; } finally { $('test-mode').disabled = false; }
});
$('campaign-form').addEventListener('submit',event => {
  event.preventDefault(); const form = event.currentTarget, url = new URL('https://www.zacklacanna.dev/');
  for (const field of ['source','medium','campaign']) if (form.elements[field].value.trim()) url.searchParams.set('utm_'+field,form.elements[field].value.trim());
  $('campaign-url').value = url.href; $('campaign-status').textContent = 'Link ready to share.';
});
$('copy-link').addEventListener('click',async () => {
  if (!$('campaign-url').value) return;
  try { await navigator.clipboard.writeText($('campaign-url').value); $('campaign-status').textContent = 'Link copied.'; }
  catch { $('campaign-url').select(); $('campaign-status').textContent = 'Select and copy the URL above.'; }
});
setInterval(()=>{if(!document.hidden && !$('dashboard').hidden) void load();},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden && !$('dashboard').hidden) void load();});
load();

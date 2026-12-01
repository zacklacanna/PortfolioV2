const $ = id => document.getElementById(id);
const node = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
let busy = false;
async function load() {
  if (busy) return; busy = true;
  $('status').textContent = 'Loading analytics...';
  try {
    const response = await fetch('/admin/api/summary?days=' + $('period').value, { cache: 'no-store' });
    if (response.status === 401) { $('dashboard').hidden = true; $('logout').hidden = true; $('login').hidden = false; $('status').textContent = ''; return; }
    if (!response.ok) throw Error('Analytics could not be loaded. Please try again.');
    const data = await response.json();
    $('login').hidden = true; $('dashboard').hidden = false; $('logout').hidden = false;
    $('metrics').replaceChildren();
    for (const [label, count] of [['Visits', data.visits], ['Page views', data.pageViews], ['Card opens', data.detailOpens], ['Link clicks', data.linkClicks]]) {
      const item = node('div', undefined, 'metric'); item.append(node('span', label), node('strong', count.toLocaleString())); $('metrics').append(item);
    }
    $('daily').replaceChildren(); const max = Math.max(1, ...data.daily.map(d => d.count));
    for (const day of data.daily) { const bar = node('div', undefined, 'bar'); bar.style.height = Math.max(2, day.count / max * 140) + 'px'; bar.title = day.label + ': ' + day.count + ' visits'; bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', bar.title); $('daily').append(bar); }
    $('breakdowns').replaceChildren();
    for (const [title, rows] of [['Referral sources', data.sources], ['Sections viewed', data.sections], ['Cards opened', data.details], ['Links clicked', data.links], ['Devices', data.devices], ['Browser time zones', data.timezones]]) {
      const panel = node('section', undefined, 'panel'); panel.append(node('h2', title));
      if (!rows.length) panel.append(node('p', 'No activity recorded in this period.'));
      for (const row of rows) { const item = node('div', undefined, 'row'); item.append(node('span', row.label || 'Unknown'), node('strong', row.count.toLocaleString())); panel.append(item); }
      $('breakdowns').append(panel);
    }
    $('recent').replaceChildren();
    for (const e of data.recent) { const row = node('tr'); for (const value of [new Date(e.time).toISOString().slice(0,19).replace('T',' '), e.visit.slice(0,8), e.kind, e.target, e.source || e.referrer]) row.append(node('td', value)); $('recent').append(row); }
    $('updated').textContent = 'Updated ' + new Date(data.generatedAt).toLocaleTimeString();
    $('status').textContent = data.visits ? '' : 'No visits recorded yet. Traffic will appear after visitors use the updated portfolio.';
  } catch (error) { $('status').textContent = error.message; } finally { busy = false; }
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
$('refresh').addEventListener('click', load); $('period').addEventListener('change', load); load();

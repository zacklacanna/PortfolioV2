// Anonymous browser-tab sessions; no persistent identifier or fingerprint.
let session = '';
try { session = sessionStorage.getItem('portfolio-visit') || crypto.randomUUID(); sessionStorage.setItem('portfolio-visit', session); } catch { /* Analytics is optional. */ }
const sent = new Set<string>();
export function browserProfile(ua: string, language: string) {
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Other';
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  return { browser, os, language: language.split('-')[0].slice(0, 12) };
}
export function track(kind: 'page' | 'section' | 'detail' | 'link' | 'engagement' | 'scroll', target: string, once = false, seconds = 0, scroll = 0) {
  if (!session || navigator.doNotTrack === '1' || (navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl) return;
  const eventKey = kind + target;
  if (once && sent.has(eventKey)) return;
  if (once) sent.add(eventKey);
  try {
    const params = new URLSearchParams(location.search);
    // Only these public campaign labels are sent, never arbitrary URL parameters.
    const source = params.get('utm_source') || '', medium = params.get('utm_medium') || '', campaign = params.get('utm_campaign') || '', content = params.get('utm_content') || '';
    const profile = browserProfile(navigator.userAgent, navigator.language);
    const referrer = document.referrer ? new URL(document.referrer).origin : '';
    void fetch('/api/telemetry', {method:'POST', credentials:'same-origin', keepalive:true, headers:{'Content-Type':'application/json'}, body:JSON.stringify({session,kind,target,referrer,source:source.slice(0,60),medium:medium.slice(0,60),campaign:campaign.slice(0,60),content:content.slice(0,60),...profile,seconds,scroll,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,device:innerWidth<600?'Mobile':innerWidth<1000?'Tablet':'Desktop'})})
      .then(response => { if (!response.ok && once) sent.delete(eventKey); }).catch(()=> { if (once) sent.delete(eventKey); });
  } catch { if (once) sent.delete(eventKey); }
}
export function observePortfolio() {
  const landing = ['#about','#experience','#education','#projects','#contact'].includes(location.hash) ? location.hash : '';
  const project = /^\/v3\/projects\/(produce|awayplan|workwins|vigil)\.html$/.exec(location.pathname);
  track('page', project ? 'project:' + project[1] : 'portfolio' + landing, true);
  const sections = [...document.querySelectorAll<HTMLElement>('main > section[id]')];
  const timers = new Map<Element, ReturnType<typeof setTimeout>>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && !document.hidden) {
        if (!timers.has(entry.target)) timers.set(entry.target, setTimeout(()=> { if (!document.hidden) track('section',entry.target.id,true); },1500));
      } else { clearTimeout(timers.get(entry.target)); timers.delete(entry.target); }
    }
  }, {rootMargin:'0px 0px -20% 0px',threshold:0});
  sections.forEach(el=>observer.observe(el));
  let last = performance.now(), visibleSeconds = 0, target = 'about', maxDepth = 0;
  let wasVisible = !document.hidden;
  const flush = () => { const seconds = Math.floor(visibleSeconds); if (seconds > 0) track('engagement',target,false,seconds,maxDepth); visibleSeconds = 0; };
  const tick = () => {
    const now = performance.now();
    if (wasVisible && !document.hidden) {
      const dialog = document.querySelector<HTMLDialogElement>('.detail-dialog[open]');
      const next = dialog ? 'detail:' + dialog.dataset.entryId : sections.filter(el=>el.getBoundingClientRect().top <= innerHeight*.4).at(-1)?.id || 'about';
      if (next !== target) { flush(); target = next; }
      visibleSeconds += Math.min(1.5, (now-last)/1000);
      if (visibleSeconds >= 15) flush();
    }
    last = now; wasVisible = !document.hidden;
  };
  const visibility = () => { if (document.hidden) flush(); last = performance.now(); wasVisible = !document.hidden; };
  const depth = () => {
    const total = document.documentElement.scrollHeight;
    const value = Math.min(100,Math.floor(((scrollY+innerHeight)/Math.max(total,1))*4)*25);
    if (value > maxDepth) { maxDepth = value; track('scroll','portfolio',false,0,maxDepth); }
  };
  const interval = setInterval(tick,1000);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',flush);
  window.addEventListener('scroll',depth,{passive:true});
  const click = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a'); if (!link) return;
    const url = new URL(link.href, location.href);
    let target = '';
    if (url.hostname === 'resume.zacklacanna.dev') target = 'resume';
    else if (url.hostname === 'github.com') target = url.pathname.startsWith('/zacklacanna/AwayPlan') ? 'github-awayplan' : url.pathname === '/zacklacanna/PortfolioV2' ? 'github-portfolio' : 'github';
    else if (url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com')) target = 'linkedin';
    else if (url.protocol === 'mailto:') target = 'email';
    else if (url.origin === location.origin && url.hash) target = url.hash;
    else if (url.protocol === 'https:' && url.origin !== location.origin) target = url.hostname;
    if (target) track('link',target);
  };
  document.addEventListener('click',click);
  return () => { flush(); clearInterval(interval); observer.disconnect(); timers.forEach(clearTimeout); document.removeEventListener('click',click); document.removeEventListener('visibilitychange',visibility); window.removeEventListener('pagehide',flush); window.removeEventListener('scroll',depth); };
}

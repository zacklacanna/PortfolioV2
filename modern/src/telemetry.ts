// Anonymous per-tab visit ID. No persistent visitor cookie or fingerprint.
let session = '';
try { session = sessionStorage.getItem('portfolio-visit') || crypto.randomUUID(); sessionStorage.setItem('portfolio-visit', session); } catch { /* Analytics is optional. */ }
const sent = new Set<string>();
export function track(kind: 'page' | 'section' | 'detail' | 'link', target: string, once = false) {
  if (!session || navigator.doNotTrack === '1' || (navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl) return;
  if (once && sent.has(kind + target)) return;
  if (once) sent.add(kind + target);
  try {
    const source = new URLSearchParams(location.search).get('utm_source') || '';
    void fetch('/api/telemetry', {method:'POST', credentials:'same-origin', keepalive:true, headers:{'Content-Type':'application/json'}, body:JSON.stringify({session,kind,target,referrer:document.referrer,source,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,device:innerWidth<600?'Mobile':innerWidth<1000?'Tablet':'Desktop'})}).catch(()=>{});
  } catch { /* Telemetry must never block the portfolio. */ }
}
export function observePortfolio() {
  track('page', 'portfolio', true);
  const timers = new Map<Element, ReturnType<typeof setTimeout>>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) { if (!timers.has(entry.target)) timers.set(entry.target, setTimeout(()=>track('section',entry.target.id,true),1500)); }
      else { clearTimeout(timers.get(entry.target)); timers.delete(entry.target); }
    }
  }, {rootMargin:'0px 0px -20% 0px',threshold:0});
  document.querySelectorAll('main > section[id]').forEach(el=>observer.observe(el));
  const click = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a'); if (!link) return;
    const url = new URL(link.href, location.href);
    let target = '';
    if (url.hostname === 'resume.zacklacanna.dev') target = 'resume';
    else if (url.hostname === 'github.com') target = 'github';
    else if (url.hostname.endsWith('linkedin.com')) target = 'linkedin';
    else if (url.protocol === 'mailto:') target = 'email';
    else if (url.origin === location.origin && url.hash) target = url.hash;
    else if (url.protocol === 'https:') target = url.hostname;
    if (target) track('link',target);
  };
  document.addEventListener('click',click);
  return () => { observer.disconnect(); timers.forEach(clearTimeout); document.removeEventListener('click',click); };
}

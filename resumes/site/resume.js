const base = location.pathname.startsWith('/resumes/') ? '/resumes/' : '/';
const $ = id => document.getElementById(id);
const status = $('status');
const pages = $('resume-preview');
const picker = $('version-select');
let selected, fit = 'page', theme = 'dark';
try { fit = localStorage.getItem('resume-fit') === 'width' ? 'width' : 'page'; theme = localStorage.getItem('portfolio-theme') === 'light' ? 'light' : 'dark'; } catch { /* Preferences are optional. */ }
function setTheme(value) {
  theme = value; document.documentElement.dataset.theme = value;
  $('theme-toggle').setAttribute('aria-label', `Switch to ${value === 'dark' ? 'light' : 'dark'} theme`);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', value === 'dark' ? '#141414' : '#faf9f7');
  try { localStorage.setItem('portfolio-theme',value); } catch {}
}
function sizePreview() {
  const headerHeight = document.querySelector('.site-header').getBoundingClientRect().height;
  const toolbarHeight = document.querySelector('.toolbar').getBoundingClientRect().height;
  document.documentElement.style.setProperty('--available-height', Math.max(220,innerHeight-headerHeight-toolbarHeight-94)+'px');
}
function setFit(value) {
  fit = value; pages.dataset.fit = value;
  $('fit-page').setAttribute('aria-pressed',String(value === 'page'));
  $('fit-width').setAttribute('aria-pressed',String(value === 'width'));
  try { localStorage.setItem('resume-fit',value); } catch {}
  sizePreview();
}
$('theme-toggle').addEventListener('click',()=>setTheme(theme === 'dark' ? 'light' : 'dark'));
$('fit-page').addEventListener('click',()=>setFit('page'));
$('fit-width').addEventListener('click',()=>setFit('width'));
window.addEventListener('resize',sizePreview,{passive:true});
if (typeof ResizeObserver !== 'undefined') { const observer = new ResizeObserver(sizePreview); observer.observe(document.querySelector('.toolbar')); }
setTheme(theme);setFit(fit);
for (const id of ['open-pdf','download-pdf','fallback-pdf','latest-link']) $(id).href = `${base}latest.pdf`;
async function loadVersions() {
  const response = await fetch(`${base}catalog.json`, { cache:'no-cache' });
  if (!response.ok) throw Error('Resume versions could not be loaded. You can still open or download the latest PDF.');
  const catalog = await response.json();
  const latest = catalog.versions.find(version=>version.id === catalog.latest);
  if (!latest) throw Error('The latest resume is unavailable. Please open the PDF directly.');
  const requested = new URL(location.href).searchParams.get('version');
  function select(version,updateUrl=true) {
    selected = version; picker.value = version.id;
    const pdf = `${base}versions/${encodeURIComponent(version.id)}.pdf`;
    pages.replaceChildren();
    $('preview-label').textContent = version.label;
    $('page-count').textContent = `${version.pages} ${version.pages === 1 ? 'page' : 'pages'}`;
    $('version-badge').textContent = version.id === catalog.latest ? 'Latest' : 'Archive';
    $('open-pdf').href = pdf; $('fallback-pdf').href = pdf;
    $('download-pdf').href = `${base}download/${encodeURIComponent(version.id)}`;
    $('download-pdf').download = `Zack_LaCanna_Resume_${version.id}.pdf`;
    status.textContent = '';
    for(let page=1;page<=version.pages;page++) {
      const figure = document.createElement('figure');figure.className='page';
      const image = document.createElement('img');
      image.alt = `Zack LaCanna resume, ${version.label}, page ${page}. Open PDF for selectable text.`;
      image.loading = page === 1 ? 'eager' : 'lazy';
      image.addEventListener('load',()=>{ if(image.naturalWidth && image.naturalHeight) figure.style.setProperty('--page-ratio',String(image.naturalWidth/image.naturalHeight)); });
      image.addEventListener('error',()=>{ if(selected.id !== version.id) return; const error=document.createElement('p');error.className='image-error';error.textContent='This page preview could not be loaded. Use Open PDF to view the document.';figure.replaceChildren(error);status.textContent='Preview unavailable. The PDF links are still available.'; });
      image.src = `/resumes/previews/${encodeURIComponent(version.id)}-${page}.png`;
      figure.append(image);
      if(version.pages>1) { const caption=document.createElement('figcaption');caption.textContent=`Page ${page} of ${version.pages}`;figure.append(caption); }
      pages.append(figure);
    }
    if(updateUrl) {
      const url=new URL(location.href);
      if(version.id===catalog.latest) url.searchParams.delete('version'); else url.searchParams.set('version',version.id);
      history.replaceState(null,'',url);
      // One document scroll position; no nested document or history scrollbars.
      window.scrollTo({top:0,behavior:'instant'});
    }
    sizePreview();
  }
  picker.replaceChildren();
  for(const version of catalog.versions) {
    const option=document.createElement('option');option.value=version.id;
    option.textContent=`${version.label}${version.id===catalog.latest ? ' · Latest' : ''}`;picker.append(option);
  }
  picker.disabled=false;
  picker.addEventListener('change',()=>{ const version=catalog.versions.find(v=>v.id===picker.value);if(version) select(version); });
  select(catalog.versions.find(version=>version.id===requested)||latest,false);
  if(requested && !catalog.versions.some(version=>version.id===requested)) status.textContent='That archived version was not found. Showing the latest resume.';
}
loadVersions().catch(error=>{status.textContent=error.message;});

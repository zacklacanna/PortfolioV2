const base = location.pathname.startsWith('/resumes/') ? '/resumes/' : '/';
const versionsContainer = document.querySelector('#versions');
const status = document.querySelector('#status');
async function loadVersions() {
  const response = await fetch(`${base}catalog.json`, { cache: 'no-cache' });
  if (!response.ok) throw new Error('Resume versions are temporarily unavailable. You can still open or download the latest PDF.');
  const catalog = await response.json();
  const requested = new URL(location.href).searchParams.get('version');
  const buttons = new Map();
  function select(version, updateUrl = true) {
    const pdf = `${base}versions/${encodeURIComponent(version.id)}.pdf`;
    const pages = document.querySelector('#resume-preview');
    pages.replaceChildren();
    for (let page = 1; page <= version.pages; page++) {
      const image = document.createElement('img');
      image.src = `/resumes/previews/${encodeURIComponent(version.id)}-${page}.png`;
      image.alt = `Zack LaCanna resume, ${version.label}, page ${page}. Open the PDF for selectable text.`;
      image.loading = page === 1 ? 'eager' : 'lazy';
      pages.append(image);
    }
    document.querySelector('#preview-label').textContent = `${version.label}${version.id === catalog.latest ? ' · Latest' : ''}`;
    document.querySelector('#open-pdf').href = pdf;
    document.querySelector('#fallback-pdf').href = pdf;
    document.querySelector('#download-pdf').href = `${base}download/${encodeURIComponent(version.id)}`;
    document.querySelector('#download-pdf').download = `Zack_LaCanna_Resume_${version.id}.pdf`;
    for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === version.id));
    if (updateUrl) {
      const url = new URL(location.href);
      if (version.id === catalog.latest) url.searchParams.delete('version');
      else url.searchParams.set('version', version.id);
      history.replaceState(null, '', url);
    }
  }
  for (const version of catalog.versions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'version';
    button.setAttribute('aria-pressed', 'false');
    const label = document.createElement('strong');
    label.textContent = version.label;
    const detail = document.createElement('span');
    detail.textContent = version.id === catalog.latest ? 'Latest version' : 'Previous version';
    if (version.id === catalog.latest) detail.className = 'badge';
    button.append(label, detail);
    button.addEventListener('click', () => select(version));
    buttons.set(version.id, button);
    versionsContainer.append(button);
  }
  const latest = catalog.versions.find(version => version.id === catalog.latest);
  select(catalog.versions.find(version => version.id === requested) || latest, false);
  document.querySelector('#latest-link').href = `${base}latest.pdf`;
  status.textContent = '';
}
loadVersions().catch(error => { status.textContent = error.message; });

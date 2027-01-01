import { Architecture, Demonstration } from './CaseStudy';
import { base, metadata, projectPath } from './metadata';
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { education, email, experiences, github, linkedin, portrait, projects, resume, type Entry } from './data';
import './styles.css';
import { observePortfolio, track } from './telemetry';

type IconName = 'arrow' | 'search' | 'grid' | 'list' | 'github' | 'linkedin' | 'file' | 'pin' | 'plus' | 'close' | 'sun' | 'moon' | 'menu' | 'copy' | 'check';
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <path d="M4 12h16m-7-7 7 7-7 7" />,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    grid: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
    list: <path d="M4 6h2m3 0h11M4 12h2m3 0h11M4 18h2m3 0h11" />,
    github: <><path d="M9 19c-4 1-4-2-6-2m12 5v-4a3.4 3.4 0 0 0-1-2.7c3.3-.4 6.7-1.6 6.7-7.3a5.7 5.7 0 0 0-1.5-4 5.3 5.3 0 0 0-.1-4S17.8-.4 15 1.5a13.7 13.7 0 0 0-6 0C6.2-.4 4.9 0 4.9 0a5.3 5.3 0 0 0-.1 4 5.7 5.7 0 0 0-1.5 4c0 5.7 3.4 6.9 6.7 7.3A3.4 3.4 0 0 0 9 18v4" transform="translate(0 1) scale(.94)" /></>,
    linkedin: <><rect x="3" y="8" width="4" height="13" rx="1" /><path d="M11 21V8h4v2c2-3 6-2 6 2v9m-6 0v-7" /><circle cx="5" cy="3.5" r="1.5" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 0v6h6M8 13h8m-8 4h6" /></>,
    pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
    moon: <path d="M21 13A9 9 0 0 1 11 3 9 9 0 1 0 21 13Z" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    copy: <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Tags({ tags }: { tags: string[] }) {
  return <div className="tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>;
}

function DetailDialog({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const isProject = projects.includes(entry);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    element.removeAttribute('open');
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      element.close();
      const origin = document.querySelector<HTMLElement>((isProject ? '.project-' : '.experience-') + entry.id);
      if (origin) requestAnimationFrame(() => origin.focus({ preventScroll: true }));
      else previousFocus?.focus();
    };
  }, []);
  return <dialog open data-entry-id={entry.id} ref={dialog} className="detail-dialog" aria-labelledby="detail-title" onCancel={onClose} onClick={event => {
    if (event.target === dialog.current) {
      const bounds = dialog.current.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
    }
  }}>
    <div className="dialog-top"><span className="eyebrow">{entry.category}</span><button className="icon-button" onClick={onClose} autoFocus aria-label="Close details"><Icon name="close" /></button></div>
    <div className="dialog-body">
      <h2 id="detail-title">{entry.title}</h2>
      {!isProject && <>
        <p className="dialog-subtitle">{entry.subtitle}</p>
        <div className="dialog-meta"><span>{entry.date}</span><span>{entry.location}</span></div>
      </>}
      <p className="dialog-description">{entry.description}</p>
      {isProject && <Demonstration entry={entry} />}
      {entry.flow && <Architecture flow={entry.flow} />}
      <section className="dialog-decision">
        <h3>Design decision</h3>
        <p className="decision-title">{entry.decision.title}</p>
        <dl>
          <div><dt>Why</dt><dd>{entry.decision.why}</dd></div>
          <div><dt>How</dt><dd>{entry.decision.how}</dd></div>
          {entry.decision.tradeoff && <div><dt>Tradeoff</dt><dd>{entry.decision.tradeoff}</dd></div>}
        </dl>
      </section>
      {entry.result && <details className="dialog-notes"><summary>Performance measurements</summary><p>{entry.result}</p></details>}
      {entry.highlights && <section className="dialog-notes"><h3>Engineering contributions</h3>
        <ul>{entry.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
      </section>}
      <h3>Tools & technologies</h3><Tags tags={entry.tags} />
      {entry.links.length > 0 && <div className="dialog-links">{entry.links.map(link => <a className="button button-primary" key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>)}</div>}
      {entry.gallery && <div className="gallery"><h3>Screenshots</h3>{entry.gallery.map(({ src, caption }) => <figure key={src}>
        <a href={src} target="_blank" rel="noreferrer"><img src={src} alt={`Open full-size image. ${caption}`} loading="lazy" /></a>
        <figcaption>{caption}</figcaption>
      </figure>)}</div>}
      {isProject && <nav className="case-links" aria-label="Contact Zack">
        <a href={resume} target="_blank" rel="noreferrer">View resume</a>
        <a href={resume + 'latest.pdf'} target="_blank" rel="noreferrer">PDF</a>
        <a href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        <a href={`mailto:${email}`}>Email Zack</a>
      </nav>}
    </div>
  </dialog>;
}

const images = import.meta.glob<string>('./assets/generated/*.webp', { eager: true, import: 'default' });
function responsiveImage(name: string) {
  const file = (width: number) => images[`./assets/generated/${name}-${width}.webp`];
  return {
    src: file(800),
    width: 800,
    height: name === 'georgia-tech-campus' ? 600 : name === 'asu-campus' ? 334 : 533,
    srcSet: [480, 800, 1200].map(width => `${file(width)} ${width}w`).join(', '),
    sizes: 'auto, (max-width: 600px) 100vw, (max-width: 1300px) 50vw, 610px',
  };
}

export function App({ initial }: { initial?: Entry }) {
  useEffect(observePortfolio, []);
  const [category, setCategory] = useState('All');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('default');
  const search = query.trim().toLowerCase();
  const matches = projects.filter(project =>
    [project.title, project.category, project.location, project.summary, ...project.tags]
      .some(value => value.toLowerCase().includes(search)));
  const visible = matches.filter(project => category === 'All' || project.category === category);
  if (sort !== 'default') visible.sort((a, b) => a.title.localeCompare(b.title, 'en') * (sort === 'asc' ? 1 : -1));
  const [selected, setSelected] = useState<Entry | null>(initial ?? null);
  useEffect(() => {
    const restore = () => setSelected(projects.find(p => projectPath(p) === location.pathname) ?? null);
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  const closeDetails = () => {
    if (history.state?.portfolioDialog) return history.back();
    if (selected && projects.includes(selected)) {
      history.replaceState(null, '', location.origin === base ? '/#projects' : '/v3/#projects');
      document.querySelector('.project-' + selected.id)?.scrollIntoView({ behavior: 'instant', block: 'center' });
    }
    setSelected(null);
  };
  useEffect(() => {
    if (selected) track('detail', selected.id);
    const { title, url, description, image, schema } = metadata(selected && projects.includes(selected) ? selected : undefined);
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    for (const [key, value] of Object.entries({ title, url, description, image: base + '/v3/' + image })) {
      document.querySelector(`meta[property="og:${key}"]`)?.setAttribute('content', value);
    }
    const json = document.querySelector('script[type="application/ld+json"]');
    if (json) json.textContent = JSON.stringify(schema);
  }, [selected]);
  const [active, setActive] = useState('about');
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [theme, setTheme] = useState('dark');
  useEffect(() => {
    try { if (localStorage.getItem('portfolio-theme') === 'light') setTheme('light'); } catch { /* Storage is optional. */ }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#141414' : '#faf9f7');
    try { localStorage.setItem('portfolio-theme', theme); } catch { /* Storage is optional. */ }
  }, [theme]);
  useEffect(() => {
    // Honor shared section links after React has rendered their targets.
    const section = document.getElementById(window.location.hash.slice(1));
    if (section?.matches('main > section[id]')) section.scrollIntoView({ behavior: 'instant' });
  }, []);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]'));
    let frame = 0;
    const updateActiveSection = () => {
      frame = 0;
      const marker = Math.min(window.innerHeight * 0.3, 240);
      const current = sections.filter(section => section.getBoundingClientRect().top <= marker).at(-1);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      setActive(atEnd ? 'contact' : current?.id ?? 'about');
    };
    const queueUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActiveSection);
    };
    updateActiveSection();
    window.addEventListener('scroll', queueUpdate, { passive: true });
    window.addEventListener('resize', queueUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queueUpdate);
      window.removeEventListener('resize', queueUpdate);
    };
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);
  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timeout);
  }, [copied]);
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(email); track('link', 'email-copy'); setCopied(true); setCopyError(false); }
    catch { setCopyError(true); }
  };

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header">
      <a href="#about" className="wordmark" aria-label="zL, Zack LaCanna home">zL</a>
      <nav id="main-navigation" className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
        {['about', 'experience', 'projects', 'education', 'contact'].map(section => <a key={section} href={`#${section}`} className={active === section ? 'active' : ''} aria-current={active === section ? 'location' : undefined} onClick={() => { setActive(section); setMenuOpen(false); }}>{{ about: 'About me', experience: 'Experience', education: 'Education', projects: 'Projects', contact: 'Contact' }[section]}</a>)}
      </nav>
      <div className="header-actions">
        <button className="icon-button theme-toggle" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><Icon name={theme === 'dark' ? 'sun' : 'moon'} /></button>
        <a className="header-resume" href={resume} target="_blank" rel="noreferrer">Resume <Icon name="file" size={17} /></a>
        <button className="icon-button menu-toggle" aria-expanded={menuOpen} aria-controls="main-navigation" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
      </div>
    </header>

    <main id="main">
      <section id="about" className="hero section-shell">
        <div className="hero-copy">
          <p className="eyebrow intro-label">Software Engineer II at Northrop Grumman</p>
          <h1>Zack LaCanna<span>.</span></h1>
          <p className="hero-description">At Northrop Grumman, I led the development of a search system for engineering documents. Before that, I built software for 50+ driving ranges, and my backend services handled 50% more active machines on the same infrastructure.</p>
          <div className="hero-buttons">
            <a href="#experience" className="button button-primary">View experience</a>
            <a href={resume} className="button button-secondary" target="_blank" rel="noreferrer"><Icon name="file" size={18} /> View resume</a>
          </div>
          <div className="hero-footnote">
            <span><Icon name="pin" size={16} /> Scottsdale, Arizona</span>
            <a href={resume + 'latest.pdf'} target="_blank" rel="noreferrer">Resume PDF</a>
            <a href={github} target="_blank" rel="noreferrer"><Icon name="github" size={17} /> GitHub</a>
            <a href={linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" size={17} /> LinkedIn</a>
          </div>
        </div>
        <div className="portrait-card">
          <div className="portrait-window"><img width="512" height="512" src={portrait} alt="Zack LaCanna in Seattle with the Space Needle in the background" fetchPriority="high" /></div>
        </div>
      </section>

      <section id="experience" className="experience section-shell section-space">
        <div className="section-heading"><h2>Experience</h2></div>
        <div className="experience-grid">{experiences.map(entry => <button key={entry.id} className={`experience-card experience-${entry.id}`} onClick={() => setSelected(entry)} aria-haspopup="dialog">
          <span className="job-heading">
            <img src={entry.image} alt="" loading="lazy" />
            <span><span className="card-date">{entry.date}</span><strong>{entry.title}</strong><span className="role">{entry.subtitle}</span></span>
          </span>
          <span className="job-summary">{entry.summary}</span>
          {entry.cardPoints && <span className="job-points">{entry.cardPoints.map(point => <span key={point}>{point}</span>)}</span>}
          <span className="card-bottom"><span>{entry.tags.slice(0, 4).join(' · ')}</span><span className="detail-label">View details <Icon name="plus" size={16} /></span></span>
        </button>)}</div>
        <div className="toolkit">
          <h3>Technical skills</h3>
          <dl>
            <div><dt>Languages</dt><dd>Go, Python, C#, Java, Swift, TypeScript</dd></div>
            <div><dt>Backend & cloud</dt><dd>ASP.NET, AWS Lambda, DynamoDB, WebSockets</dd></div>
            <div><dt>Infrastructure</dt><dd>Linux, Docker, Ansible, GitLab CI/CD</dd></div>
            <div><dt>Data & machine learning</dt><dd>Qdrant, TensorFlow, OpenCV, PyTorch</dd></div>
          </dl>
        </div>
      </section>

      <section id="projects" className="projects section-shell section-space">
        <div className="section-heading"><h2>Projects</h2><a className="source-link" href={github + '/PortfolioV2'} target="_blank" rel="noreferrer" aria-label="Portfolio source on GitHub"><Icon name="github" /><span>Portfolio source ↗</span></a></div>
        <div className="project-tools">
          <div className="project-filters" role="group" aria-label="Filter projects">
            {['All', ...new Set(projects.map(project => project.category))].map(label =>
              <button key={label} aria-pressed={category === label} onClick={() => setCategory(label)}>
                {label} <span>{label === 'All' ? matches.length : matches.filter(project => project.category === label).length}</span>
              </button>)}
          </div>
          <label className="project-search">
            <Icon name="search" size={17} />
            <input type="search" aria-label="Search projects" placeholder="Search projects" value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <select aria-label="Sort projects" value={sort} onChange={event => setSort(event.target.value)}>
            <option value="default">Featured</option>
            <option value="asc">A to Z</option>
            <option value="desc">Z to A</option>
          </select>
          <div className="layout-switch" role="group" aria-label="Project layout">
            {(['grid', 'list'] as const).map(mode => <button key={mode} aria-label={mode === 'grid' ? 'Grid view' : 'List view'} title={mode === 'grid' ? 'Grid view' : 'List view'} aria-pressed={layout === mode} onClick={() => setLayout(mode)}><Icon name={mode} /></button>)}
          </div>
        </div>
        {!visible.length && <div className="project-empty">
          <p role="status">No projects match your filters.</p>
          <button onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</button>
        </div>}
        <div className={`project-grid layout-${layout}`}>{visible.map(entry => <a href={projectPath(entry)} aria-label={`Read ${entry.title} case study`} className={`project-card project-${entry.id}`} key={entry.id} onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          history.pushState({ portfolioDialog: true }, '', projectPath(entry));
          setSelected(entry);
        }}>
          <div className="project-art"><img {...responsiveImage(entry.image)} alt="" loading="lazy" /></div>
          <div className="project-copy">
            <span className="eyebrow">{layout === 'grid' ? entry.category : entry.location}</span>
            <h3>{entry.title}</h3>
            <p>{entry.summary}</p>
            <div className="project-footer">
              <Tags tags={entry.tags.slice(0, 3)} />
              <span className="project-detail"><Icon name="arrow" size={22} /></span>
            </div>
          </div>
        </a>)}</div>
      </section>

      <section id="education" className="education section-shell section-space" aria-labelledby="education-title">
        <div className="section-heading"><h2 id="education-title">Education</h2></div>
        <div className="education-grid">{education.map(entry => <article key={entry.id} className={`education-card education-${entry.id}`} aria-labelledby={`education-${entry.id}`}>
          <div className="education-media">
            <div className="education-photo"><img {...responsiveImage(entry.image)} alt={entry.imageAlt} loading="lazy" /></div>
            <span className={`education-status${entry.status === 'In progress' ? ' in-progress' : ''}`}>{entry.status}</span>
            <div className="school-logo"><img width={entry.logoWidth} height={entry.logoHeight} src={entry.logo} alt={`${entry.school} logo`} loading="lazy" /></div>
          </div>
          <div className="education-info">
            <h3 id={`education-${entry.id}`}>{entry.school}</h3>
            <p className="education-degree">{entry.degree}</p>
          </div>
        </article>)}</div>
      </section>

      <section id="contact" className="contact section-shell section-space">
        <div className="contact-copy"><h2>Contact</h2><p>If you’d like to talk about a role or a project, email me or reach out on LinkedIn.</p><div className="contact-email"><a href={`mailto:${email}`}>{email}</a><button className="icon-button" onClick={copyEmail} aria-label="Copy email address"><Icon name={copied ? 'check' : 'copy'} size={18} /></button></div><p className="copy-status" role="status">{copied ? 'Email copied to clipboard.' : copyError ? 'You can select the email address above to copy it.' : ''}</p></div>
        <div className="contact-links">{([{ name: 'GitHub', label: 'Source code', url: github, icon: 'github' }, { name: 'LinkedIn', label: 'Professional profile', url: linkedin, icon: 'linkedin' }, { name: 'Resume', label: 'Experience and education', url: resume, icon: 'file' }] as const).map(link => <a key={link.name} href={link.url} target="_blank" rel="noreferrer"><span className="contact-link-icon"><Icon name={link.icon} size={24} /></span><div><strong>{link.name}</strong><span>{link.label}</span></div><Icon name="plus" size={18} /></a>)}</div>
      </section>
    </main>
    <footer className="site-footer section-shell"><a href="#about" className="wordmark" aria-label="zL, back to top">zL</a><p>© {import.meta.env.VITE_BUILD_YEAR} Zack LaCanna</p><a href="/privacy.html" className="privacy-link">Privacy</a><a className="credits-link" href="/image-credits.html" target="_blank" rel="noreferrer">Image credits</a><a href="#about">Back to top</a></footer>
    {selected && <DetailDialog entry={selected} onClose={closeDetails} />}
  </>;
}

if (!import.meta.env.SSR) {
  const root = document.getElementById('root')!;
  const initial = projects.find(entry => projectPath(entry) === location.pathname);
  const app = <StrictMode><App initial={initial} /></StrictMode>;
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

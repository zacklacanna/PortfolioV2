import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { education, email, experiences, github, linkedin, portrait, projects, resume, type Entry } from './data';
import './styles.css';

type IconName = 'code' | 'github' | 'linkedin' | 'mail' | 'file' | 'pin' | 'plus' | 'close' | 'sun' | 'moon' | 'menu' | 'copy' | 'check';
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    code: <><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18" /></>,
    github: <><path d="M9 19c-4 1-4-2-6-2m12 5v-4a3.4 3.4 0 0 0-1-2.7c3.3-.4 6.7-1.6 6.7-7.3a5.7 5.7 0 0 0-1.5-4 5.3 5.3 0 0 0-.1-4S17.8-.4 15 1.5a13.7 13.7 0 0 0-6 0C6.2-.4 4.9 0 4.9 0a5.3 5.3 0 0 0-.1 4 5.7 5.7 0 0 0-1.5 4c0 5.7 3.4 6.9 6.7 7.3A3.4 3.4 0 0 0 9 18v4" transform="translate(0 1) scale(.94)" /></>,
    linkedin: <><rect x="3" y="8" width="4" height="13" rx="1" /><path d="M11 21V8h4v2c2-3 6-2 6 2v9m-6 0v-7" /><circle cx="5" cy="3.5" r="1.5" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m3 6 9 7 9-7" /></>,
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
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      element.close();
      previousFocus?.focus();
    };
  }, []);
  return <dialog ref={dialog} className="detail-dialog" aria-labelledby="detail-title" onCancel={onClose} onClick={event => {
    if (event.target === dialog.current) {
      const bounds = dialog.current.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
    }
  }}>
    <div className="dialog-top"><span className="eyebrow">A closer look</span><button className="icon-button" onClick={onClose} autoFocus aria-label="Close details"><Icon name="close" /></button></div>
    <div className="dialog-body">
      <p className="eyebrow accent">{entry.category}</p>
      <h2 id="detail-title">{entry.title}</h2>
      <p className="dialog-subtitle">{entry.subtitle}</p>
      <div className="dialog-meta"><span>{entry.date}</span><span>{entry.location}</span></div>
      <p className="dialog-description">{entry.description}</p>
      <h3>Tools & technologies</h3><Tags tags={entry.tags} />
      {entry.links.length > 0 && <div className="dialog-links">{entry.links.map(link => <a className="button button-primary" key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>)}</div>}
      {entry.gallery && <div className="gallery"><h3>Inside the work</h3>{entry.gallery.map((src, index) => <img key={src} src={src} alt={`${entry.title} application screenshot ${index + 1}`} loading="lazy" />)}</div>}
    </div>
  </dialog>;
}

function App() {
  const [selected, setSelected] = useState<Entry | null>(null);
  const [active, setActive] = useState('about');
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState('All projects');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('portfolio-theme') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
  });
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
      setActive(current?.id ?? 'about');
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
    try { await navigator.clipboard.writeText(email); setCopied(true); setCopyError(false); }
    catch { setCopyError(true); }
  };
  const shownProjects = projects.filter(project => filter === 'All projects' || project.category === filter);
  const projectFilters = ['All projects', ...new Set(projects.map(project => project.category))];

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header">
      <a href="#about" className="wordmark" aria-label="Zack LaCanna home">zl<span>.</span></a>
      <nav id="main-navigation" className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
        {['about', 'experience', 'education', 'projects', 'contact'].map(section => <a key={section} href={`#${section}`} className={active === section ? 'active' : ''} aria-current={active === section ? 'location' : undefined} onClick={() => { setActive(section); setMenuOpen(false); }}>{{ about: 'About me', experience: 'Experience', education: 'Education', projects: 'Projects', contact: 'Contact' }[section]}</a>)}
      </nav>
      <div className="header-actions">
        <button className="icon-button theme-toggle" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><Icon name={theme === 'dark' ? 'sun' : 'moon'} /></button>
        <a className="header-contact" href={`mailto:${email}`}>Let’s talk <Icon name="mail" size={17} /></a>
        <button className="icon-button menu-toggle" aria-expanded={menuOpen} aria-controls="main-navigation" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
      </div>
    </header>

    <main id="main">
      <section id="about" className="hero section-shell">
        <div className="hero-copy">
          <p className="eyebrow intro-label">Software engineer. Curious by default.</p>
          <h1>Thoughtful code.<br /><span>Practical impact.</span></h1>
          <p className="hero-description">I’m Zack LaCanna, a software engineer who loves technology and learning. I bring ideas to life through full-stack development, automation, and machine learning.</p>
          <div className="hero-buttons"><a href="#projects" className="button button-primary">Explore my work <Icon name="code" size={18} /></a><a href={resume} className="button button-secondary" target="_blank" rel="noreferrer"><Icon name="file" size={18} /> View resume</a></div>
          <div className="hero-footnote"><span><Icon name="pin" size={16} /> Scottsdale, Arizona</span><span className="footnote-divider" /><span>Currently at Northrop Grumman</span></div>
        </div>
        <div className="portrait-composition">
          <div className="portrait-outline" />
          <div className="portrait-window"><img src={portrait} alt="Zack LaCanna in Seattle with the Space Needle in the background" fetchPriority="high" /><div className="portrait-caption"><span>Exploring Seattle.</span><span>Seattle, WA</span></div></div>
          <div className="portrait-note"><Icon name="code" size={24} /><div><strong>Always building.</strong><span>From cloud systems to side projects.</span></div></div>
          <div className="portrait-spark" aria-hidden="true">✳</div>
        </div>
      </section>

      <div className="toolkit section-shell"><span className="eyebrow">My everyday toolkit</span><div>{['Go', 'Python', 'Full-stack', 'Automation', 'CI/CD', 'Machine learning'].map((tool, index) => <span key={tool}>{index > 0 && <i aria-hidden="true">/</i>}{tool}</span>)}</div></div>

      <section id="experience" className="experience section-shell section-space">
        <div className="section-heading"><div><p className="eyebrow accent">Growing through engineering</p><h2>Building software.<br />Expanding possibilities.</h2></div><p>Hands-on work across cloud platforms,<br />automation, and applied machine learning.</p></div>
        <div className="experience-grid">{experiences.map(entry => <button key={entry.id} className={`experience-card experience-${entry.id}`} onClick={() => setSelected(entry)} aria-label={`View ${entry.title} experience`}>
          <div className="experience-art"><img src={entry.image} alt="" loading="lazy" /><span className="card-category">{entry.category}</span><span className="expand-icon"><Icon name="plus" /></span></div>
          <div className="experience-info"><p className="card-date">{entry.date}{entry.date.endsWith('Present') && <span className="current-label">Current</span>}</p><h3>{entry.title}</h3><p className="role">{entry.subtitle}</p><div className="card-bottom"><span>{entry.tags.slice(0, 3).join(' · ')}</span><span className="detail-label">View details</span></div></div>
        </button>)}</div>
      </section>

      <section id="education" className="education section-shell section-space" aria-labelledby="education-title">
        <div className="section-heading"><div><p className="eyebrow accent">Always learning</p><h2 id="education-title">Education.</h2></div><p>Building on a foundation in computer science.</p></div>
        <div className="education-grid">{education.map(entry => <article key={entry.id} className={`education-card education-${entry.id}`} aria-labelledby={`education-${entry.id}`}>
          <div className="education-media">
            <div className="education-photo"><img src={entry.image} alt={entry.imageAlt} loading="lazy" /></div>
            <span className={`education-status${entry.status === 'In progress' ? ' in-progress' : ''}`}>{entry.status}</span>
            <div className="school-logo"><img src={entry.logo} alt={`${entry.school} logo`} loading="lazy" /></div>
          </div>
          <div className="education-info">
            <h3 id={`education-${entry.id}`}>{entry.school}</h3>
            <p className="education-degree">{entry.degree}</p>
            <p className="education-photo-credit"><a href={entry.photoSource} target="_blank" rel="noreferrer" title="Photo resized to WebP and cropped responsively">Photo: {entry.photoCredit}</a>{entry.photoLicense && <a href={entry.photoLicense.url} target="_blank" rel="noreferrer">{entry.photoLicense.label}</a>}</p>
          </div>
        </article>)}</div>
      </section>

      <section id="projects" className="projects section-shell section-space">
        <div className="section-heading"><div><p className="eyebrow accent">Explore. Learn. Create.</p><h2>Ideas, made real.</h2></div><p>Personal projects. New possibilities.<br />Learning by building with technology I love.</p></div>
        <div className="project-filters" role="group" aria-label="Filter projects">{projectFilters.map(value => <button key={value} className={filter === value ? 'selected' : ''} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value}</button>)}</div>
        <div className="project-grid">{shownProjects.map(entry => <button className={`project-card project-${entry.id}`} key={entry.id} onClick={() => setSelected(entry)} aria-label={`View ${entry.title} project`}>
          <div className="project-art"><img src={entry.image} alt={`${entry.title} concept artwork`} loading="lazy" /><span className="project-image-label">{entry.category}</span><span className="expand-icon"><Icon name="plus" size={22} /></span></div>
          <div className="project-copy"><span className="eyebrow">{entry.location}</span><h3>{entry.title}</h3><p>{entry.summary}</p><Tags tags={entry.tags.slice(0, 3)} /><span className="project-detail">Explore project <Icon name="plus" size={16} /></span></div>
        </button>)}</div>
      </section>

      <section className="about-note section-shell"><div className="note-symbol" aria-hidden="true">✳</div><p>Every project is a chance to learn and create.<br /><span>I’m excited by what technology makes possible.</span></p><span className="eyebrow">Curiosity in action</span></section>

      <section id="contact" className="contact section-shell section-space">
        <div className="contact-copy"><p className="eyebrow accent">Let’s share ideas</p><h2>Let’s build<br />together<span>.</span></h2><p>I enjoy connecting with people who are excited about software, automation, and machine learning. Let’s talk about what we can create together.</p><div className="contact-email"><a href={`mailto:${email}`}>{email}</a><button className="icon-button" onClick={copyEmail} aria-label="Copy email address"><Icon name={copied ? 'check' : 'copy'} size={18} /></button></div><p className="copy-status" role="status">{copied ? 'Email copied to clipboard.' : copyError ? 'You can select the email address above to copy it.' : ''}</p></div>
        <div className="contact-links">{([{ name: 'GitHub', label: 'Code & side projects', url: github, icon: 'github' }, { name: 'LinkedIn', label: 'Let’s connect', url: linkedin, icon: 'linkedin' }, { name: 'Resume', label: 'The full background', url: resume, icon: 'file' }] as const).map(link => <a key={link.name} href={link.url} target="_blank" rel="noreferrer"><span className="contact-link-icon"><Icon name={link.icon} size={24} /></span><div><strong>{link.name}</strong><span>{link.label}</span></div><Icon name="plus" size={18} /></a>)}</div>
      </section>
    </main>
    <footer className="site-footer section-shell"><a href="#about" className="wordmark" aria-label="Back to top">zl<span>.</span></a><p>© {new Date().getFullYear()} Zack LaCanna</p><span>Built with care. And a little curiosity.</span><a href="#about">Back to top</a></footer>
    {selected && <DetailDialog entry={selected} onClose={() => setSelected(null)} />}
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

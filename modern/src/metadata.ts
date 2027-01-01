import { github, linkedin, type Entry } from './data';

export const base = 'https://www.zacklacanna.dev';
export const projectPath = (entry: Entry) => `/v3/projects/${entry.id}.html`;

export function metadata(project?: Entry) {
  const url = base + (project ? projectPath(project) : '/');
  const title = project ? project.title + ' · Zack LaCanna' : 'Zack LaCanna · Software Engineer';
  const description = project?.summary ?? 'Software Engineer II at Northrop Grumman. Explore my work in document retrieval, infrastructure automation and real-time equipment control.';
  const image = project ? 'projects/' + project.id + '.jpg' : 'portfolio.jpg';
  const schema = project ? { '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: project.title, description, url, author: { '@type': 'Person', name: 'Zack LaCanna' } }
    : { '@context': 'https://schema.org', '@type': 'Person', name: 'Zack LaCanna', jobTitle: 'Software Engineer II', url, sameAs: [github, linkedin] };
  return { url, title, description, image, schema };
}

import { renderToString } from 'react-dom/server';
import { App, projectPath } from './main';
import { projects, portrait, github, linkedin, type Entry } from './data';

export { projects, portrait, github, linkedin, projectPath };
export function render(initial?: Entry) {
  return renderToString(<App initial={initial} />);
}

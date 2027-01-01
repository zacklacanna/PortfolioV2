import { renderToString } from 'react-dom/server';
import { App } from './main';
import { projects, portrait, type Entry } from './data';

export { projects, portrait };
export { base, metadata, projectPath } from './metadata';
export function render(initial?: Entry) {
  return renderToString(<App initial={initial} />);
}

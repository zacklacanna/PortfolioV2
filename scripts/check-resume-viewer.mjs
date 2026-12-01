import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const html=await readFile(new URL('../resumes/site/index.html',import.meta.url),'utf8');
const script=await readFile(new URL('../resumes/site/resume.js',import.meta.url),'utf8');
const css=await readFile(new URL('../resumes/site/resume.css',import.meta.url),'utf8');
const catalog=JSON.parse(await readFile(new URL('../resumes/catalog.json',import.meta.url),'utf8'));
class Element {
  children=[];listeners={};attributes={};dataset={};value='';disabled=false;textContent='';
  style={values:{},setProperty(key,value){this.values[key]=value;}};
  append(...nodes){this.children.push(...nodes);}replaceChildren(...nodes){this.children=[...nodes];}
  setAttribute(key,value){this.attributes[key]=value;}
  addEventListener(key,callback){this.listeners[key]=callback;}
  getBoundingClientRect(){return {height:76};}
}
async function viewer({path='/',query='',ok=true,stored={}}={}) {
  const elements=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
  const root=new Element(),meta=new Element(),header=new Element(),toolbar=new Element();toolbar.getBoundingClientRect=()=>({height:86});
  const prefs=new Map(Object.entries(stored));let replaced,scrolled;
  const context={document:{getElementById:id=>elements[id],documentElement:root,createElement:()=>new Element(),querySelector:s=>s==='.site-header'?header:s==='.toolbar'?toolbar:meta},localStorage:{getItem:key=>prefs.get(key),setItem:(key,value)=>prefs.set(key,value)},innerHeight:800,window:{addEventListener(){},scrollTo(value){scrolled=value;}},location:{pathname:path,href:'https://resume.example'+path+query},URL,encodeURIComponent,Math,String,Error,ResizeObserver:class{observe(){}},history:{replaceState:(_a,_b,url)=>{replaced=url;}},fetch:async()=>({ok,json:async()=>catalog})};
  vm.runInNewContext(script,context);await new Promise(setImmediate);
  return {elements,root,prefs,get replaced(){return replaced;},get scrolled(){return scrolled;}};
}
const v=await viewer();const e=v.elements;
assert.equal(e['version-select'].children.length,catalog.versions.length);
assert.equal(e['version-select'].value,catalog.latest);
assert.equal(e['version-select'].disabled,false);
assert.equal(e['resume-preview'].children.length,1);
assert.match(e['download-pdf'].href,new RegExp('/download/'+catalog.latest+'$'));
assert.equal(e['resume-preview'].dataset.fit,'page');assert.equal(e['fit-page'].attributes['aria-pressed'],'true');
assert.equal(v.root.style.values['--available-height'],'544px');
const image=e['resume-preview'].children[0].children[0];image.naturalWidth=1273;image.naturalHeight=1800;image.listeners.load();
assert.equal(e['resume-preview'].children[0].style.values['--page-ratio'],String(1273/1800));
e['fit-width'].listeners.click();assert.equal(e['resume-preview'].dataset.fit,'width');assert.equal(v.prefs.get('resume-fit'),'width');
e['theme-toggle'].listeners.click();assert.equal(v.root.dataset.theme,'light');assert.equal(e['theme-toggle'].attributes['aria-label'],'Switch to dark theme');
const older=catalog.versions.at(-1);e['version-select'].value=older.id;e['version-select'].listeners.change();
assert.equal(e['version-badge'].textContent,'Archive');assert(v.replaced.searchParams.get('version')===older.id);assert.equal(v.scrolled.top,0);
assert.match(e['open-pdf'].href,new RegExp('/versions/'+older.id+'\\.pdf$'));assert.match(e['download-pdf'].download,new RegExp(older.id+'\\.pdf$'));
image.listeners.error();assert.equal(e.status.textContent,'','A stale image failure must not overwrite the selected version');
e['resume-preview'].children[0].children[0].listeners.error();assert.match(e.status.textContent,/Preview unavailable/);
const local=await viewer({path:'/resumes/',query:'?version='+older.id});assert.equal(local.elements['open-pdf'].href,'/resumes/versions/'+older.id+'.pdf');
const bad=await viewer({query:'?version=missing'});assert.equal(bad.elements['version-select'].value,catalog.latest);assert.match(bad.elements.status.textContent,/not found/);
const failure=await viewer({ok:false});assert.match(failure.elements.status.textContent,/could not be loaded/);assert.equal(failure.elements['open-pdf'].href,'/latest.pdf');
const saved=await viewer({stored:{'resume-fit':'width','portfolio-theme':'light'}});assert.equal(saved.root.dataset.theme,'light');assert.equal(saved.elements['resume-preview'].dataset.fit,'width');
assert(!html.includes('<aside'),'Version history must not reintroduce a scrolling sidebar');
assert(!/overflow(?:-y)?:\s*(?:auto|scroll)/.test(css),'The viewer must use one document scroll rather than nested scrolling panels');
console.log('PASS: latest/archive selection, direct and local URLs, download links, fit controls and sizing, theme persistence, keyboard-native version picker, stale-image failures, catalog failures, and single-scroll layout rules.');

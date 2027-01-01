import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import vm from 'node:vm';
const require=createRequire(new URL('../modern/package.json',import.meta.url));
const ts=require('typescript');
const source=await readFile(new URL('../modern/src/telemetry.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function collector({dnt='0',gpc=false}={}) {
  let now=0; const events=[], listeners={}, timeouts=[], intervals=[];
  const doc={hidden:false,referrer:'https://www.linkedin.com/private?secret=hidden',querySelectorAll:()=>[{id:'about',getBoundingClientRect:()=>({top:0})}],querySelector:()=>null,documentElement:{scrollHeight:2000},addEventListener:(name,fn)=>{listeners[name]=fn;},removeEventListener:()=>{}};
  const context={exports:{},crypto:{randomUUID:()=> '00000000-0000-0000-0000-000000000001'},sessionStorage:{getItem:()=>null,setItem:()=>{}},navigator:{doNotTrack:dnt,globalPrivacyControl:gpc,userAgent:'Mozilla/5.0 (Windows NT 10.0) Chrome/130.0 Safari/537.36 Edg/130.0',language:'en-US'},URL,URLSearchParams,location:{search:'?utm_source=linkedin&utm_medium=social&utm_campaign=launch&secret=hidden',href:'https://www.zacklacanna.dev/',origin:'https://www.zacklacanna.dev'},innerWidth:1280,innerHeight:800,scrollY:0,Intl,performance:{now:()=>now},fetch:(_url,options)=>{events.push(JSON.parse(options.body));return Promise.resolve({ok:true});},setTimeout:fn=>{timeouts.push(fn);return timeouts.length;},clearTimeout:()=>{},setInterval:fn=>{intervals.push(fn);return intervals.length;},clearInterval:()=>{},IntersectionObserver:class{observe(){}disconnect(){}},window:{addEventListener:(name,fn)=>{listeners[name]=fn;},removeEventListener:()=>{}}};
  context.document=doc;vm.runInNewContext(js,context);
  return {context,events,doc,listeners,run:()=>context.exports.observePortfolio(),tick:()=>{now+=1000;intervals.forEach(fn=>fn());}};
}
const direct=collector();
direct.context.location.pathname='/v3/projects/awayplan.html';
direct.run();
assert.equal(direct.events[0].target,'project:awayplan');
const c=collector();const cleanup=c.run();
assert.equal(c.events[0].browser,'Edge');assert.equal(c.events[0].os,'Windows');assert.equal(c.events[0].language,'en');
assert.equal(c.events[0].referrer,'https://www.linkedin.com');assert.equal(c.events[0].campaign,'launch');
assert(!JSON.stringify(c.events).includes('secret'));assert(!JSON.stringify(c.events).includes('Chrome/130'));
for(const [path, expected] of [['/zacklacanna','github'],['/zacklacanna/AwayPlan','github-awayplan']]) {
  c.listeners.click({target:{closest:()=>({href:'https://github.com'+path})}});
  assert.equal(c.events.at(-1).target,expected);
}
for(let i=0;i<15;i++)c.tick();assert.equal(c.events.find(e=>e.kind==='engagement').seconds,15);
c.doc.hidden=true;c.listeners.visibilitychange();const before=c.events.length;
for(let i=0;i<30;i++)c.tick();assert.equal(c.events.length,before,'Hidden tabs must not accrue time');
c.doc.hidden=false;c.listeners.visibilitychange();for(let i=0;i<3;i++)c.tick();c.listeners.pagehide();
assert.equal(c.events.at(-1).seconds,3);c.context.scrollY=1200;c.listeners.scroll();assert.equal(c.events.at(-1).scroll,100);cleanup();
for(const options of [{dnt:'1'},{gpc:true}]) {const blocked=collector(options);blocked.run();for(let i=0;i<20;i++)blocked.tick();assert.equal(blocked.events.length,0);}

class Element {
  constructor(){this.children=[];this.hidden=false;this.value='';this.dataset={};this.listeners={};this.attributes={};this.style={};}
  append(...nodes){this.children.push(...nodes);}replaceChildren(...nodes){this.children=[...nodes];}
  addEventListener(name,fn){this.listeners[name]=fn;}setAttribute(k,v){this.attributes[k]=v;}
  querySelectorAll(){return [];}select(){}
}
const html=await readFile(new URL('../Admin/index.html',import.meta.url),'utf8');
const elements=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
elements.period.value='30';elements.traffic.value='visitors';
const sample={days:30,lastReceived:'2026-11-30T12:00:00Z',generatedAt:'2026-11-30T12:00:01Z',visits:1,pageViews:1,detailOpens:1,linkClicks:1,averageVisibleSeconds:45,resumeVisits:1,contactVisits:0,resumeRate:100,daily:[{label:'2026-11-30',count:1}],sources:[],sections:[],details:[],links:[],devices:[],timezones:[],browsers:[],operatingSystems:[],languages:[],campaigns:[],mediums:[],scrollDepth:[],engagement:[],recent:[],journeys:[{id:'1234567890',firstSeen:'2026-11-30T12:00:00Z',lastSeen:'2026-11-30T12:01:00Z',source:'linkedin',visibleSeconds:45,maxScroll:75,activity:[{time:'2026-11-30T12:00:01Z',kind:'detail',target:'workwins'}]}]};
let refreshes=0,mode=false;const timers=[];
const admin={document:{hidden:false,getElementById:id=>elements[id],createElement:()=>new Element(),addEventListener:()=>{}},URL,Date,Set,JSON,Math,String,Error,navigator:{clipboard:{writeText:async()=>{}}},setInterval:(fn,ms)=>{assert.equal(ms,15000);timers.push(fn);},location:{reload(){}},fetch:async(url,options)=>{
  if(url.includes('/api/test-mode')){if(options?.method==='POST')mode=JSON.parse(options.body).enabled;return {ok:true,json:async()=>({enabled:mode})};}
  refreshes++;return {ok:true,status:200,json:async()=>({...sample,test:url.includes('test=true')})};
}};
vm.runInNewContext(await readFile(new URL('../Admin/app.js',import.meta.url),'utf8'),admin);
await new Promise(setImmediate);assert.equal(elements.metrics.children.length,9);assert.equal(elements.journeys.children.length,1);
assert.match(elements.health.textContent,/Last activity received/);
await elements['test-mode'].listeners.click();assert.equal(elements.traffic.value,'test');assert.match(elements['test-status'].textContent,/Test mode is on/);
const initial=refreshes;timers[0]();await new Promise(setImmediate);assert(refreshes>initial,'Auto refresh should fetch fresh analytics');
admin.document.hidden=true;const hiddenRefreshes=refreshes;timers[0]();await new Promise(setImmediate);assert.equal(refreshes,hiddenRefreshes);
console.log('PASS: campaign minimization, browser families, DNT/GPC, visible-time and scroll measurement, dashboard rendering, test-mode switch, and visible-tab automatic refresh.');

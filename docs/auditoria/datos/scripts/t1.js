const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D='/home/claude/correr/dist';
const srv=http.createServer((q,r)=>{let p=path.join(D,decodeURIComponent(q.url.split('?')[0]));try{if(fs.statSync(p).isDirectory())p+='/index.html';r.writeHead(200,{'content-type':{'.html':'text/html;charset=utf-8'}[path.extname(p)]||'application/octet-stream'});r.end(fs.readFileSync(p))}catch(e){r.writeHead(404);r.end()}}).listen(8133);
const U='http://localhost:8133/',K='bdp.save.v1',wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const mk=async()=>{const c=await b.newContext({locale:'es-CO',viewport:{width:390,height:844},serviceWorkers:'block'});const p=await c.newPage();await p.goto(U+'?qa=1');await wait(500);return [c,p]};
const crear=async p=>{await p.click('#cvNew');await p.fill('#crName','Kai');await p.click('#crGo');await wait(800)};
const read=p=>p.evaluate(K=>{const s=window.__bdp?__bdp.C.deserialize(localStorage.getItem(K)):null;return s&&{poder:__bdp.C.poder(s),oro:s.oro,pend:s.pend&&s.pend.r,tours:s.cnt.tours,name:s.name}},K);
// A: cerrar durante la Noche
let [c,p]=await crear0();
async function crear0(){const [c,p]=await mk();await crear(p);return [c,p]}
await p.evaluate(()=>{const S=__bdp.S;S.stats={fue:3000,tec:3000,esp:3000};S.cnt.tours=3;__bdp.C.setPend(S,100)});
await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
console.log('A antes de recargar',await read(p)); await p.reload(); await wait(500); await p.click('#cvCont').catch(async()=>{const t=await p.$$eval('button',a=>a.map(x=>x.id+':'+x.textContent));console.log('botones',t)}); await wait(800); console.log('A después',await read(p)); await c.close();
// B: partida corrupta
[c,p]=await crear0(); await p.close(); p=await c.newPage(); await p.goto(U+'?qa=1'); await wait(300);
await p.evaluate(K=>{const v=localStorage.getItem(K);localStorage.setItem(K,v.slice(0,200));window.addEventListener('pagehide',e=>e.stopImmediatePropagation(),true)},K);
await p.reload(); await wait(500); console.log('B portada con guardado dañado:',(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,300)); await c.close();
// C: dos pestañas
[c,p]=await crear0(); const p2=await c.newPage(); await p2.goto(U+'?qa=1'); await wait(500); await p2.click('#cvCont').catch(()=>{}); await wait(500);
await p.evaluate(()=>{__bdp.S.oro=5000}); await p.evaluate(()=>window.dispatchEvent(new Event('pagehide'))); console.log('C pestaña 1 gana oro y guarda',await read(p));
await p2.evaluate(()=>window.dispatchEvent(new Event('pagehide'))); console.log('C pestaña 2 guarda después',await read(p2)); await c.close();
// D: almacenamiento lleno
[c,p]=await crear0(); await p.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')};__bdp.S.oro=999;window.dispatchEvent(new Event('pagehide'))}); await wait(300); console.log('D avisos visibles al fallar el guardado:',await p.evaluate(()=>/guard|espacio|lleno/i.test(document.body.innerText))); await c.close();
await b.close();srv.close()})();

const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D='/home/claude/correr/dist';
const srv=http.createServer((q,r)=>{let p=path.join(D,decodeURIComponent(q.url.split('?')[0]));try{if(fs.statSync(p).isDirectory())p+='/index.html';r.writeHead(200,{'content-type':{'.html':'text/html;charset=utf-8'}[path.extname(p)]||'application/octet-stream'});r.end(fs.readFileSync(p))}catch(e){r.writeHead(404);r.end()}}).listen(8134);
const U='http://localhost:8134/',K='bdp.save.v1',wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const mk=async()=>{const c=await b.newContext({locale:'es-CO',viewport:{width:390,height:844},serviceWorkers:'block'});const p=await c.newPage();await p.goto(U+'?qa=1');await wait(500);return [c,p]};
const crear=async p=>{await p.click('#cvNew');await p.fill('#crName','Kai');await p.click('#crGo');await wait(800)};
const read=p=>p.evaluate(K=>{const s=window.__bdp?__bdp.C.deserialize(localStorage.getItem(K)):null;return s&&{poder:__bdp.C.poder(s),oro:s.oro,pend:s.pend&&s.pend.r,tours:s.cnt.tours,name:s.name}},K);
async function crear0(){const [c,p]=await mk();await crear(p);return [c,p]}
for(const seg of [2,15,35,65]){let [c,p]=await crear0();await p.evaluate(()=>{const S=__bdp.S;S.stats={fue:3000,tec:3000,esp:3000};S.cnt.tours=3;for(let i=0;i<40&&__bdp.dlg;i++)__bdp.dlgNext();__bdp.go('coliseo')});await wait(400);
await p.evaluate(()=>{for(let i=0;i<40&&__bdp.dlg;i++)__bdp.dlgNext();__bdp.ts=4;__bdp.tourStart('bronce')});
for(let k=0;k<80;k++){await wait(300);const t=await p.evaluate(()=>{for(let i=0;i<20&&__bdp.dlg;i++)__bdp.dlgNext();const o=document.querySelector('#ov');if(o&&!o.hidden){const b=o.querySelector('button:not(.x)');if(b)b.click()}if(__bdp.P)__bdp.P.hp=1e12;return __bdp.TR?__bdp.TR.t:0});if(t>=seg)break}
const antes=await p.evaluate(()=>({t:Math.round(__bdp.TR.t),modo:__bdp.mode,poder:__bdp.C.poder(__bdp.S)}));await p.reload();await wait(500);await p.click('#cvCont');await wait(800);
const d=await read(p);console.log('cierre a los',antes.t,'s de la Noche (',antes.modo,') poder',antes.poder,'→',d.poder,'(pierde',Math.round(100-d.poder/antes.poder*100),'%)');await c.close()}
await b.close();srv.close()})();

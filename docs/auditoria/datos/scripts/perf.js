const { chromium } = require('playwright'), http=require('http'), fs=require('fs'), path=require('path');
const DIST='/home/claude/correr/dist', O='/home/claude/out/datos';
const M={'.html':'text/html; charset=utf-8','.png':'image/png','.js':'text/javascript','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{let f=path.join(DIST,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':M[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const zz=ms=>new Promise(r=>setTimeout(r,ms));
const fpsFn=ms=>new Promise(res=>{const t=[];let last=performance.now();const t0=last;(function f(){const n=performance.now();t.push(n-last);last=n;if(n-t0<ms)requestAnimationFrame(f);else{t.shift();const s=t.slice().sort((a,b)=>a-b);const med=s[s.length>>1];const k=Math.max(1,Math.floor(s.length/100));const worst=s.slice(-k).reduce((a,b)=>a+b,0)/k;res({frames:s.length,fpsMed:+(1000/med).toFixed(1),fps1low:+(1000/worst).toFixed(1),fpsAvg:+(1000*s.length/s.reduce((a,b)=>a+b,0)).toFixed(1)})}})()});
(async()=>{await new Promise(r=>srv.listen(0,r));const U='http://localhost:'+srv.address().port+'/';
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info']});
const out={};
for(const cpu of [1,4]) for(const view of ['2d','3d']){
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();const s=await c.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate:cpu});
 const r={};
 let t0=Date.now();await p.goto(U+'?qa=1');await p.waitForSelector('#cvNew');r.portadaMs=Date.now()-t0;
 await p.click('#cvNew');await p.fill('#crName','Perf');await p.click('#crGo');await zz(600);
 await p.evaluate(()=>{while(__bdp.dlg)__bdp.dlgNext();__bdp.S.niv.v=100;for(let i=1;i<7;i++)__bdp.S.tips['acto'+i]=1;__bdp.S.stats.fue+=600;__bdp.save()});
 if(view==='2d'){
  for(const z of ['plaza','tierras']){await p.evaluate(z=>{__bdp.go(z)},z);await zz(1200);await p.evaluate(()=>{while(__bdp.dlg)__bdp.dlgNext();__bdp.close()});await p.keyboard.down('d');r[z]=await p.evaluate(fpsFn,8000);await p.keyboard.up('d')}
  await p.evaluate(()=>{__bdp.go('coliseo')});await zz(500);await p.evaluate(()=>{while(__bdp.dlg)__bdp.dlgNext();__bdp.tourStart()});await zz(300);await p.click('#ov [data-a="cineOk"]');await zz(1500);r.noche=await p.evaluate(fpsFn,8000);
 }else{
  t0=Date.now();await p.goto(U+'3d/?qa=1');await p.waitForFunction(()=>window.__bdp3d);r.portada3dMs=Date.now()-t0;await p.evaluate(()=>{__bdp3d.start()});await zz(3000);await p.evaluate(()=>{for(let i=0;i<30&&__bdp3d.dlg;i++)__bdp3d.dlgNext();__bdp3d.quiet=true});
  r.listo3dMs=Date.now()-t0;await p.keyboard.down('w');r.mundo=await p.evaluate(fpsFn,10000);await p.keyboard.up('w');
 }
 out[view+'_cpu'+cpu]=r;console.log(view,cpu,JSON.stringify(r));await c.close();
}
// perfil de CPU 2D: cinco funciones con más tiempo propio
for(const view of ['2d','3d']){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();
 await p.goto(U+'?qa=1');await p.click('#cvNew');await p.fill('#crName','Perf');await p.click('#crGo');await zz(600);await p.evaluate(()=>{while(__bdp.dlg)__bdp.dlgNext();__bdp.S.niv.v=100;__bdp.save()});
 if(view==='3d'){await p.goto(U+'3d/?qa=1');await p.waitForFunction(()=>window.__bdp3d);await p.evaluate(()=>__bdp3d.start());await zz(2500);await p.evaluate(()=>{for(let i=0;i<30&&__bdp3d.dlg;i++)__bdp3d.dlgNext()})}else{await p.evaluate(()=>{__bdp.S.stats.fue+=600;__bdp.go('tierras')});await zz(1000);await p.evaluate(()=>{while(__bdp.dlg)__bdp.dlgNext()})}
 const s=await c.newCDPSession(p);await s.send('Profiler.enable');await s.send('Profiler.start');await p.keyboard.down(view==='2d'?'d':'w');await zz(10000);const {profile}=await s.send('Profiler.stop');
 const self={},dt=profile.timeDeltas,id2=new Map(profile.nodes.map(n=>[n.id,n]));let tot=0;profile.samples.forEach((i,k)=>{const n=id2.get(i),key=n.callFrame.functionName+':'+n.callFrame.lineNumber;self[key]=(self[key]||0)+dt[k];tot+=dt[k]});
 out['perfil_'+view]=Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>[k,+(100*v/tot).toFixed(1)]);console.log('perfil',view,JSON.stringify(out['perfil_'+view]));await c.close()}
fs.writeFileSync(O+'/rendimiento.json',JSON.stringify(out,null,1));await b.close();srv.close()})();

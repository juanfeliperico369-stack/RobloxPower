require('/home/claude/correr/src/core.js'); const C=globalThis.BDP;
for (const sk of [0.2,0.5,0.8]) { const R=C.mulberry?C.mulberry(9):Math.random; let l=[],N=20000;
 const s=C.newState({name:'K',seed:3}); s.stats={fue:600,tec:600,esp:600}; s.cnt.tours=1;
 for(let i=0;i<N;i++) l.push(C.lossPct(C.tourneySim(s,Math.random,sk,'bronce'))); l.sort((a,b)=>a-b);
 console.log('destreza',sk,'pérdida mediana',l[N/2]+'%','media',(l.reduce((a,b)=>a+b)/N).toFixed(1)+'%','pierde ≥50%:',(l.filter(x=>x>=50).length/N*100).toFixed(0)+'%','gana:',(l.filter(x=>x===0).length/N*100).toFixed(1)+'%');}
const s=C.newState({name:'K',seed:3}); console.log('tamaño partida nueva (bytes):',C.serialize(s).length);

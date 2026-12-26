require('/home/claude/correr/src/core.js'); const C=globalThis.BDP||require('/home/claude/correr/src/core.js');
let s=C.newState({name:'Kai',origin:'discipulo',el:'fuego',seed:1});
s.stats={fue:3000,tec:3000,esp:3000}; s.cnt.tours=3; C.setPend(s,100);
const s2=C.deserialize(C.serialize(s)); console.log('antes: poder',C.poder(s2),'pend',s2.pend.r);
C.applyTour(s2,s2.pend.r); console.log('tras reabrir (abandono en la Noche): poder',C.poder(s2),'stats',JSON.stringify(s2.stats),'legado',s2.legado);
// partida editada / compartida
let t=C.newState({name:'Ana',seed:2}); t.compras.completo=1; t.gemas=1e15; t.oro=1e300; const t2=C.deserialize(C.serialize(t));
console.log('importada: compras',JSON.stringify(t2.compras),'gemas',t2.gemas,'oro',t2.oro);
console.log('archivo corrupto ->',C.deserialize(C.serialize(t).slice(0,500)),' · sin nombre ->',C.deserialize('{"stats":{}}'));
console.log('cleanName Sexto/Marcus/Computadora:',['Sexto','Essex','Calculo','Putaendo','Maricarmen','sh1t','p.u.t.a','h i t l e r','Basil'].map(n=>n+'='+JSON.stringify(C.cleanName(n))).join(' '));

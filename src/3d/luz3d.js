/* BRAZALETES DEL PODER · TALLER DE LUZ
   Render por pasadas en WebGL 1, sin librerías ni imágenes: todo se calcula al abrir el juego.
   Regla de arte: cada técnica se traduce a tinta. La luz cae en tres bandas, el brillo es una mancha con borde y la línea negra manda.
   Orden del cuadro: cielo panorámico → mapa de sombras → reflejo del agua → escena (rango alto) → aire (oclusión, haces, niebla) → resplandor → revelado.
   LUX: 0 ligera (dibujo directo, como siempre) · 1 media · 2 alta. */
var LUX = 0, GRAF = { q: 'auto', h: 'ciclo' }, LZ = null;
try { var gr0 = JSON.parse(localStorage.getItem('bdp.graf')); if (gr0 && /^(auto|0|1|2)$/.test(gr0.q) && /^(ciclo|dia|tarde|noche)$/.test(gr0.h)) GRAF = { q: gr0.q, h: gr0.h, a: gr0.a }; } catch (e) { }
function grafSave() { try { localStorage.setItem('bdp.graf', JSON.stringify(GRAF)); } catch (e) { } }

/* ---------------- la hora: colores de cada momento ---------------- */
/* h: hora · ci: cenit · ho: horizonte · so: luz del sol o la luna · sb: tinte de la sombra · ex: exposición · no: cuánto es de noche */
var HORAS = [
  { h: 0,    ci: [0.05, 0.07, 0.2],   ho: [0.13, 0.17, 0.34], so: [0.56, 0.66, 1.0],  sb: [0.25, 0.26, 0.5],  ex: 1.12, no: 1 },
  { h: 5,    ci: [0.1, 0.13, 0.32],   ho: [0.42, 0.32, 0.5],  so: [0.62, 0.64, 0.95], sb: [0.3, 0.29, 0.53],  ex: 1.1,  no: 0.8 },
  { h: 6.6,  ci: [0.3, 0.45, 0.68],   ho: [1.0, 0.66, 0.5],   so: [1.12, 0.84, 0.66], sb: [0.44, 0.38, 0.64], ex: 1.03, no: 0.15 },
  { h: 9,    ci: [0.3, 0.62, 0.8],    ho: [0.97, 0.86, 0.66], so: [1.08, 1.0, 0.9],   sb: [0.5, 0.47, 0.7],   ex: 1,    no: 0 },
  { h: 14.5, ci: [0.34, 0.65, 0.78],  ho: [0.99, 0.84, 0.6],  so: [1.08, 1.02, 0.93], sb: [0.5, 0.46, 0.7],   ex: 1,    no: 0 },
  { h: 17.2, ci: [0.34, 0.42, 0.64],  ho: [1.0, 0.6, 0.36],   so: [1.2, 0.84, 0.56],  sb: [0.46, 0.35, 0.62], ex: 1.02, no: 0.1 },
  { h: 18.8, ci: [0.15, 0.15, 0.38],  ho: [0.68, 0.33, 0.42], so: [0.76, 0.62, 0.86], sb: [0.32, 0.27, 0.54], ex: 1.08, no: 0.7 },
  { h: 20.5, ci: [0.05, 0.07, 0.2],   ho: [0.14, 0.17, 0.36], so: [0.56, 0.66, 1.0],  sb: [0.25, 0.26, 0.5],  ex: 1.12, no: 1 },
  { h: 24,   ci: [0.05, 0.07, 0.2],   ho: [0.13, 0.17, 0.34], so: [0.56, 0.66, 1.0],  sb: [0.25, 0.26, 0.5],  ex: 1.12, no: 1 }
];
function mez(a, b, k) { return a.map ? a.map(function (v, i) { return v + (b[i] - v) * k; }) : a + (b - a) * k; }
/* un día dura 12 minutos y la noche ocupa la cuarta parte; el reloj es el mismo para todos los jugadores */
function horaDe(ms) { var u = ms / 720000 % 1; return u < 0.75 ? 5.6 + u / 0.75 * 13.4 : (19 + (u - 0.75) / 0.25 * 10.6) % 24; }
function cielo(h) {
  var i = 0; while (i < HORAS.length - 2 && HORAS[i + 1].h <= h) i++;
  var a = HORAS[i], b = HORAS[i + 1], k = (h - a.h) / (b.h - a.h), o = { h: h }; ['ci', 'ho', 'so', 'sb', 'ex', 'no'].forEach(function (q) { o[q] = mez(a[q], b[q], k); });
  var dia = h > 5.6 && h < 18.9, an = dia ? (h - 5.6) / 13.3 * Math.PI : ((h - 18.9 + 24) % 24) / 10.7 * Math.PI, x = Math.cos(an) * 0.85, y = Math.sin(an);
  o.L = nor([x, Math.max(0.42, y * 0.95), 0.42]); o.V = nor([x, Math.max(0.05, y * 0.62), 0.42]); /* la que alumbra y la que se ve */
  o.fu = Math.min(1, Math.max(0, Math.sin(an) * 4.5)) * (dia ? 1 : 0.8); /* al cambiar de sol a luna no hay sombra, así no saltan */
  return o;
}

/* ---------------- piezas comunes de los sombreadores ---------------- */
var P_AL = 'precision highp float;\n';
var G_RU = 'uniform sampler2D uRu;float az(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
  'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return texture2D(uRu,(i+f+0.5)/256.0).r;}';
var G_CO = 'vec3 dec(vec4 e){return e.rgb*e.rgb*4.0;}vec4 enc(vec3 c,float a){return vec4(sqrt(clamp(c,0.0,4.0)*0.25),a);}';
/* panorama: x = rumbo, y = altura (más detalle cerca del horizonte) */
var G_PA = 'uniform sampler2D uPan;uniform sampler2D uPa2;uniform float uPaK;vec2 pauv(vec3 r){return vec2(atan(r.x,r.z)/6.2831853+0.5,clamp(sqrt(max(r.y,0.0)),0.004,0.996));}' +
  'vec4 pano(vec3 r){vec2 u=pauv(r);return mix(texture2D(uPan,u),texture2D(uPa2,u),uPaK);}';
var VQ = 'attribute vec3 aP;varying vec2 vU;void main(){vU=aP.xy*0.5+0.5;gl_Position=vec4(aP.xy,0.0,1.0);}';

/* ---------------- texturas PBR: relieve (rg), rugosidad (b) y oclusión (a) de los 16 materiales en una sola lámina ---------------- */
var F_PBR = P_AL + 'varying vec2 vU;' +
  'float hz(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
  'float pn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);vec2 a=mod(i,n),b=mod(i+1.0,n);return mix(mix(hz(a),hz(vec2(b.x,a.y)),f.x),mix(hz(vec2(a.x,b.y)),hz(b),f.x),f.y);}' +
  'float fb(vec2 t,float n){return pn(t*n,n)*0.5+pn(t*n*2.0+3.0,n*2.0)*0.28+pn(t*n*4.0+7.0,n*4.0)*0.22;}' +
  'float bi(vec2 c,vec2 g){vec2 f=abs(fract(c)-0.5);vec2 e=smoothstep(vec2(0.0),g,0.5-f);return e.x*e.y;}' + /* bisel de una pieza */
  'float al(float m,vec2 t){vec2 c;' +
    'if(m<0.5)return fb(t,8.0)*0.3;' +
    'if(m<1.5)return pn(t*vec2(48.0,24.0),24.0)*0.6+fb(t,6.0)*0.5;' +
    'if(m<2.5){c=t*2.0;c.x+=mod(floor(c.y),2.0)*0.5;return bi(c,vec2(0.07))*0.75+fb(t,10.0)*0.3-smoothstep(0.05,0.0,abs(fb(t,5.0)-0.5))*0.18;}' +
    'if(m<3.5){c=vec2(t.x*4.0,0.5);return smoothstep(0.0,0.12,0.5-abs(fract(c.x)-0.5))*0.6+pn(vec2(t.x*64.0,t.y*4.0),64.0)*0.22+fb(t,4.0)*0.12;}' +
    'if(m<4.5)return fb(t,6.0);' +
    'if(m<5.5){c=t*2.0;c.x+=mod(floor(c.y),2.0)*0.5;return bi(c,vec2(0.05,0.12))*0.8+fb(t,14.0)*0.25;}' +
    'if(m<6.5){c=t*2.0;float x=fract(c.x+mod(floor(c.y),2.0)*0.5)-0.5;c.y+=x*x*4.0*0.45;return (1.0-fract(c.y))*0.55+sqrt(max(0.0,0.25-x*x))*0.9;}' +
    'if(m<7.5)return fb(t,7.0)*0.7+smoothstep(0.62,0.8,pn(t*18.0,18.0))*0.4;' +
    'if(m<8.5){c=t*2.0;c.x+=mod(floor(c.y),2.0)*0.5;vec2 f=fract(c)-0.5;return smoothstep(0.62,0.1,length(f+vec2(0.0,0.2)))*0.6+pn(t*24.0,24.0)*0.35;}' +
    'if(m<9.5)return 0.0;' +
    'if(m<10.5)return pn(vec2(t.x*4.0,t.y*96.0),96.0)*0.12+fb(t,7.0)*0.45;' +
    'if(m<11.5)return 0.0;' +
    'if(m<12.5){c=t*12.0;float w=sin(c.x*6.2832)*cos(floor(c.y)*3.14159);return abs(w)*0.25+abs(sin(c.y*6.2832))*0.2+fb(t,5.0)*0.25;}' +
    'if(m<13.5){float a=1.0-abs(fb(t,5.0)*2.0-1.0);return a*a*0.9+fb(t+0.3,12.0)*0.35;}' +
    'if(m<14.5)return (0.5+0.5*sin((t.y*8.0+fb(t,4.0)*1.6)*6.2832))*0.3+pn(t*64.0,64.0)*0.22;' +
    'return abs(fb(t,5.0)-0.5)*2.0;}' +
  'float rg(float m){return m<0.5?0.62:m<1.5?0.95:m<2.5?0.46:m<3.5?0.66:m<4.5?0.06:m<5.5?0.78:m<6.5?0.4:m<7.5?0.96:m<8.5?0.7:m<9.5?1.0:m<10.5?0.2:m<11.5?0.58:m<12.5?0.9:m<13.5?0.8:m<14.5?0.88:0.5;}' +
  'void main(){vec2 u=vU*4.0,c=floor(u),t=fract(u);float m=c.x+c.y*4.0,e=1.0/256.0,h=al(m,t),x=al(m,fract(t+vec2(e,0.0)))-h,y=al(m,fract(t+vec2(0.0,e)))-h;' +
    'vec2 n=clamp(vec2(x,y)*(m>5.5&&m<6.5?5.0:9.0),-1.0,1.0);gl_FragColor=vec4(n*0.5+0.5,clamp(rg(m)+(0.5-h)*0.3,0.03,1.0),clamp(0.45+h*0.75,0.0,1.0));}';
var F_RUI = P_AL + 'varying vec2 vU;float hz(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){vec2 p=floor(vU*256.0);gl_FragColor=vec4(hz(p),hz(p+300.0),hz(p+700.0),hz(p+1100.0));}';

/* ---------------- cielo panorámico de alto rango: dispersión atmosférica y nubes con volumen (se renueva por franjas) ---------------- */
var F_CIE = P_AL + G_RU + G_CO + 'varying vec2 vU;uniform vec3 uCie,uSky,uSol,uSb,uVe;uniform float uT,uNo;' +
  'float den(vec3 p){vec2 q=p.xz*1.1+vec2(uT*0.012,uT*0.004);float a=ru(q*1.6+p.y*1.7)*0.52+ru(q*3.7-p.y*2.3+11.0)*0.27+ru(q*8.3+p.y*4.0+uT*0.01)*0.14+ru(q*17.0)*0.07;' +
    'float g=1.0-abs(p.y-0.45)*1.7;return clamp((a-0.5)*4.2,0.0,1.0)*clamp(g,0.0,1.0);}' +
  'void main(){float el=vU.y*vU.y,az1=(vU.x-0.5)*6.2831853,ho=sqrt(max(0.0,1.0-el*el));vec3 r=vec3(sin(az1)*ho,el,cos(az1)*ho);float mu=dot(r,uVe);' +
    'float ray=0.75*(1.0+mu*mu),mie=0.028/pow(max(1.0+0.74-1.72*mu,0.02),1.5),op=1.0/(el+0.12);' + /* Rayleigh y Mie */
    'vec3 c=mix(uSky,uCie,1.0-exp(-el*3.4));c*=0.92+0.09*ray;c+=uSol*mie*min(op,4.5)*(1.0-0.75*uNo);c=mix(c,uSky*1.05,exp(-el*16.0)*0.55);' +
    'float ac=0.0,lu=0.0,tr=1.0;if(el>0.015){float s0=1.0/(el+0.16),ds=0.11;' +
      'for(int i=0;i<9;i++){vec3 p=vec3(r.x*s0,float(i)*ds,r.z*s0)*vec3(1.0+float(i)*0.03,1.0,1.0+float(i)*0.03);float d=den(p);if(d>0.01){float so=den(p+uVe*vec3(0.22,0.3,0.22))+den(p+uVe*vec3(0.5,0.62,0.5))*0.6;float b=exp(-so*1.7);float a=1.0-exp(-d*0.75);lu+=tr*a*b;tr*=1.0-a;}}' +
      'ac=1.0-tr;lu=ac>0.001?lu/ac:0.0;lu=mix(lu,floor(lu*3.0+0.5)/3.0,0.65);' +
      'vec3 nu=mix(mix(uSb,uSky,0.5),mix(vec3(1.0,0.97,0.91),uSol,0.4)*(1.12-0.62*uNo),lu)+uSol*pow(max(mu,0.0),14.0)*(1.0-ac*0.6)*0.8*(1.0-uNo);c=mix(c,nu,smoothstep(0.1,0.34,ac)*smoothstep(0.015,0.09,el)*0.95);}' +
    'gl_FragColor=enc(c,ac);}';

/* ---------------- sombra: profundidad vista desde el sol ---------------- */
var V_SOM = 'attribute vec3 aP;uniform mat4 uVP;uniform mat4 uM;void main(){gl_Position=uVP*(uM*vec4(aP,1.0));}', F_SOM = 'precision mediump float;void main(){gl_FragColor=vec4(1.0);}';

/* ---------------- escena ---------------- */
var VL = P_AL + 'attribute vec3 aP;attribute vec3 aN;attribute vec3 aS;attribute vec4 aC;uniform mat4 uVP;uniform mat4 uM;uniform vec3 uT;uniform vec3 uCam;uniform float uModo;uniform float uGrow;varying vec3 vN;varying vec3 vO;varying vec3 vC;varying vec3 vP;varying float vD;varying float vM;' +
  'void main(){vec4 w=uM*vec4(aP,1.0);vN=aN;vO=aP;vC=aC.rgb*uT;vM=floor(aC.a*255.0+0.5);vD=distance(w.xyz,uCam);' +
  'if(uModo>0.5&&uModo<1.5){vec3 s=mat3(uM)*aS;float l=length(s);if(l>0.0001)w.xyz+=s/l*uGrow*(0.45+vD*0.05);}' +
  'vP=w.xyz;gl_Position=uVP*w;if(uModo>2.5)gl_Position=gl_Position.xyww;}';
var FL = P_AL + G_RU + G_CO + G_PA + 'uniform mat4 uM;uniform sampler2D uMat;uniform sampler2D uSm;uniform sampler2D uRef;uniform mat4 uSV;uniform vec3 uL,uSky,uCie,uF,uCam,uSol,uSb,uVe;uniform float uModo,uGlow,uTime,uPx,uSK,uNo,uDin,uRy,uFi;uniform vec2 uRes;uniform vec4 uN;uniform vec4 uAg[4];uniform vec4 uFa[4];' +
  'varying vec3 vN;varying vec3 vO;varying vec3 vC;varying vec3 vP;varying float vD;varying float vM;' +
  'float li(float v,float a,float s){float d=abs(fract(v+0.5)-0.5);return 1.0-smoothstep(a,a+s,d);}' +
  'float punto(float r){vec2 q=gl_FragCoord.xy/uPx;q=mat2(0.7071,0.7071,-0.7071,0.7071)*q;return step(length(fract(q)-0.5),r);}' +
  /* sombra direccional suave: dieciséis comparaciones con peso, borde limpio y sin grano */
  'float sq(vec2 u,float z){return step(z,texture2D(uSm,u).r);}' +
  'float som(vec3 n){vec4 q=uSV*vec4(vP+n*0.08,1.0);vec3 p=q.xyz*0.5+0.5;vec2 b=abs(p.xy-0.5);float fu=smoothstep(0.5,0.42,max(b.x,b.y));if(fu<=0.0||p.z>=1.0)return 1.0;float z=p.z-0.0011,s=0.0;vec2 c=p.xy*1024.0-0.5,f=fract(c);c=(floor(c)+0.5)/1024.0;' +
    'for(int j=0;j<4;j++){float y=float(j)-1.0,wy=j==0?1.0-f.y:j==3?f.y:1.0;vec2 e=c+vec2(-1.0,y)/1024.0;s+=wy*(sq(e,z)*(1.0-f.x)+sq(e+vec2(1.0/1024.0,0.0),z)+sq(e+vec2(2.0/1024.0,0.0),z)+sq(e+vec2(3.0/1024.0,0.0),z)*f.x);}return mix(1.0,s/9.0,fu*uSK);}' +
  'float caus(vec2 p){float a=1.0-abs(ru(p*1.3+vec2(uTime*0.35,uTime*0.2))*2.0-1.0),b=1.0-abs(ru(p*1.7-vec2(uTime*0.28,uTime*0.33)+5.0)*2.0-1.0);return smoothstep(0.62,0.95,min(a,b)*1.12);}' +
  'float cumb(float a,float f,float s){return ru(vec2(a*f,s))*0.6+ru(vec2(a*f*2.7,s+4.0))*0.28+ru(vec2(a*f*7.0,s+9.0))*0.12;}' +
  'void main(){vec3 rv=normalize(vP-uCam);float fog=max(clamp((vD-uF.x)/uF.y,0.0,uF.z),uN.w*clamp((distance(vP.xz,uN.xy)-uN.z)/2.5,0.0,1.0));' +
  'float mie=pow(max(dot(rv,uVe),0.0),7.0)*(1.0-uN.w);vec3 fc=uSky+uSol*mie*0.28*(1.0-uNo*0.7);' + /* el aire se enciende hacia el sol */
  'if(uModo>2.5){if(uN.w>0.5){gl_FragColor=enc(uSky,1.0);return;}vec3 r=rv;float h=max(r.y,0.0);vec4 P=pano(vec3(r.x,h,r.z));vec3 c=dec(P);float mu=dot(r,uVe);' +
    'if(uNo>0.05){vec2 q=r.xz/(r.y+0.35)*46.0;vec2 i=floor(q);float e=step(0.94,az(i))*step(length(fract(q)-0.5-(vec2(az(i+3.0),az(i+7.0))-0.5)*0.5),0.05+0.11*az(i+1.0));c+=vec3(1.5,1.45,1.2)*e*uNo*(1.0-P.a)*step(0.05,r.y)*(0.6+0.4*sin(uTime*2.0+az(i)*40.0));}' +
    'float ds=mix(0.9925,0.9945,uNo),so=step(ds,mu)*(1.0-smoothstep(0.2,0.6,P.a));if(uNo>0.6)so*=1.0-step(0.9948,dot(r,normalize(uVe+vec3(0.045,0.03,0.0))));c=mix(c,mix(vec3(3.2,2.6,1.7),vec3(1.7,1.75,1.9),uNo),so);c=mix(c,uSol*1.1+0.1,step(ds-0.0022,mu)*(1.0-step(ds,mu))*(1.0-P.a)*(1.0-uNo)*0.6);' +
    'c=mix(c,uCie*0.6,(1.0-smoothstep(0.0,0.02,abs(P.a-0.22)))*smoothstep(0.05,0.14,r.y)*0.42);' + /* tinta de las nubes */
    'float a=atan(r.x,r.z)+3.1416;for(int k=0;k<3;k++){float f=float(k),y=0.085-f*0.024,cu=y*(0.3+(1.0-abs(cumb(a,4.0+f*2.6,f*17.0+2.0)*2.0-1.0))*0.95)*smoothstep(0.0,0.35,min(a,6.2832-a)+0.12);vec3 mo=mix(mix(uSb*0.75+uCie*0.18,vec3(0.2,0.36,0.3),0.35*(1.0-uNo)),fc,0.66-f*0.17);mo*=mix(1.0,0.86,step(0.0,cumb(a+0.012,4.0+f*2.6,f*17.0+2.0)-cumb(a,4.0+f*2.6,f*17.0+2.0))*smoothstep(cu*0.35,cu*0.8,r.y));float w=0.0018;c=mix(c,mo,1.0-smoothstep(cu-w,cu,r.y));c=mix(c,mo*0.45,(1.0-smoothstep(w*0.6,w*1.5,abs(r.y-cu)))*0.75);}' + /* cordilleras */
    'if(r.y<0.0)c=fc;gl_FragColor=enc(c,1.0);return;}' +
  'if(uModo>0.5){gl_FragColor=enc(mix(vec3(0.043,0.043,0.06),fc,fog),uDin);return;}' +
  'float m=floor(vM+0.5);vec3 no=normalize(vN);vec3 g3=mat3(uM)*no;float gy=normalize(g3).y;vec3 tx=vec3(1.0,0.0,0.0),ty=vec3(0.0,1.0,0.0);vec2 uv=vO.xy;if(abs(no.y)>0.75){ty=vec3(0.0,0.0,1.0);uv=vO.xz;}else if(abs(no.x)>abs(no.z)){tx=vec3(0.0,0.0,1.0);uv=vO.zy;}' +
  'float q=1.0,l=0.0,bl=0.0,fu=0.55,s=0.004+vD*0.0016,fa=clamp(1.35-vD/36.0,0.0,1.0),fz=clamp(1.25-vD/30.0,0.0,1.0);vec2 p=vO.xz,k=uv*0.5;' +
  'if(m<0.5){fu=0.2;}' +
  'else if(m<1.5){float a=ru(p*0.33),b=ru(p*1.4+7.0);q=(a>0.52?1.07:0.95)*(b>0.6?0.94:1.0);vec2 c=p*1.5;vec2 i=floor(c),f=fract(c)-0.5;float o=(az(i)-0.5)*0.6;l=step(0.5,az(i+3.0))*(1.0-smoothstep(0.03,0.05+s,abs(abs(f.x-o)-(f.y+0.2)*0.35)))*step(abs(f.y),0.2)*0.3;fu=0.28;}' +
  'else if(m<2.5){vec2 c=uv/1.25;k=c*0.5;c.x+=mod(floor(c.y),2.0)*0.5;vec2 i=floor(c);q=0.93+0.13*az(i);l=max(li(c.x,0.018,s),li(c.y,0.018,s))*0.6;q*=ru(uv*3.0)>0.68?0.95:1.0;fu=0.7;}' +
  'else if(m<3.5){vec2 c=vec2(uv.x/0.36,uv.y/2.4+az(vec2(floor(uv.x/0.36),2.0)));k=vec2(c.x*0.25,uv.y/2.4);q=0.88+0.2*az(floor(c));l=max(li(c.x,0.045,s*2.0),li(c.y,0.008,s))*0.65;l=max(l,li(uv.x*9.0+ru(uv*vec2(3.0,0.7))*2.5,0.08,0.1)*0.16);fu=0.6;}' +
  'else if(m<4.5){float a=ru(p*0.8+vec2(uTime*0.35,uTime*0.2)),b=ru(p*1.7-vec2(uTime*0.3,0.0));if(abs(no.y)<0.6)a=ru(vec2(uv.x*3.0,uv.y*0.7+uTime*2.2));q=a>0.55?1.08:0.94;bl=(1.0-smoothstep(0.02,0.035+s,abs(a*0.65+b*0.35-0.5)))*0.75;k=p*0.16+vec2(uTime*0.02,uTime*0.013);fu=0.35;}' +
  'else if(m<5.5){vec2 c=uv/vec2(0.78,0.34);k=c*0.5;c.x+=mod(floor(c.y),2.0)*0.5;q=0.9+0.18*az(floor(c));l=max(li(c.x,0.025,s),li(c.y,0.05,s*2.0))*0.5;fu=0.75;}' +
  'else if(m<6.5){vec2 c=vec2(uv.x/0.42,(abs(no.y)>0.75?uv.y:uv.y*1.5)/0.4);k=c*0.5;float f=abs(fract(c.x+mod(floor(c.y),2.0)*0.5)-0.5)*2.0;c.y+=f*f*0.45;q=0.9+0.16*az(floor(vec2(c.x+mod(floor(c.y),2.0)*0.5,c.y)));l=li(c.y,0.07,s*2.0)*0.7;fu=0.6;}' +
  'else if(m<7.5){float a=ru(p*0.5),b=ru(p*2.1);q=(a>0.5?1.05:0.94)*(b>0.62?0.93:1.0);vec2 c=p*0.9;vec2 i=floor(c),f=fract(c)-0.5-(vec2(az(i),az(i+5.0))-0.5)*0.6;float r=0.05+az(i+9.0)*0.07;l=step(0.6,az(i+1.0))*(1.0-smoothstep(0.0,0.02+s,abs(length(f)-r)))*0.4;}' +
  'else if(m<8.5){vec2 c=vec2(uv.x,vO.y+uv.y*0.2)*2.6;k=c*0.5;c.x+=mod(floor(c.y),2.0)*0.5;vec2 f=fract(c)-0.5;float r=length(f+vec2(0.0,0.25));q=(ru(p*1.5+vO.y)>0.5?1.09:0.93);l=(1.0-smoothstep(0.03,0.05+s*2.0,abs(r-0.42)))*step(0.0,f.y+0.2)*0.22;fu=0.3;}' +
  'else if(m<9.5)fu=0.0;' +
  'else if(m<10.5){k=uv*1.3;fu=0.3;}' +
  'else if(m<11.5)fu=0.0;' +
  'else if(m<12.5){k=uv*1.6;fu=0.4;}' +
  'else if(m<13.5){float a=ru(uv*vec2(0.9,2.2));q=a>0.55?1.08:0.93;l=(1.0-smoothstep(0.008,0.02+s,abs(ru(uv*1.3+3.0)-0.5)))*0.4;k=uv*0.4;fu=0.8;}' +
  'else if(m<14.5){q=az(floor(p*9.0))>0.93?0.88:(ru(p*0.6)>0.5?1.03:0.97);}' +
  'else{float a=ru(p*1.6+uTime*0.3);bl=step(0.56,a)*0.5;q=1.05;}' +
  'q=mix(1.0,q,fa);l*=fa;bl*=fa;' +
  /* mapas: relieve, rugosidad y oclusión */
  'vec2 ce=vec2(mod(m,4.0),floor(m/4.0+0.01));vec4 T=texture2D(uMat,(ce+clamp(fract(k),0.004,0.996))/4.0);vec2 dn=T.rg*2.0-1.0;' +
  'if(m>3.5&&m<4.5){vec4 T2=texture2D(uMat,(ce+clamp(fract(p*0.27-vec2(uTime*0.024,-uTime*0.017)),0.004,0.996))/4.0);dn=(dn+T2.rg*2.0-1.0)*0.6*clamp(1.25-vD/42.0,0.1,1.0);}' +
  'no=normalize(no-(tx*dn.x+ty*dn.y)*fu*fz);vec3 n=normalize(mat3(uM)*no),v=-rv;float ro=mix(0.75,T.b,fz),ao=mix(1.0,T.a,fz*step(0.01,fu));' +
  'float g=(m==9.0||m>14.5)?1.0:uGlow,d=dot(n,uL),sb=g>0.5?1.0:som(normalize(g3));' +
  /* dispersión bajo la superficie: la piel y las hojas dejan pasar luz */
  'bool pi=m>10.5&&m<11.5,ho=m>7.5&&m<8.5;float dw=pi?(d+0.3)/1.3:ho?(d+0.4)/1.4:d;' +
  'float w=0.02+vD*0.0006,t=0.62+0.22*smoothstep(0.1-w,0.1+w,dw)+0.16*smoothstep(0.5-w,0.5+w,dw);if(!pi&&vD<45.0&&uPx>2.0){if(dw>0.5&&dw<0.64)t=mix(1.0,0.84,punto((0.64-dw)*3.2));else if(dw>0.1&&dw<0.26)t=mix(0.84,0.62,punto((0.26-dw)*3.0));}' +
  'float pe=smoothstep(0.12,0.88,sb);t=mix(0.6,t,pe);' +
  'vec3 c=vC*q;c=mix(c,vec3(0.05,0.04,0.08),l);c=mix(c,vec3(1.0),bl*(1.0-uNo*0.55));vec3 ba=c;' +
  'vec3 lu=mix(uSb,uSol,(t-0.4)/0.6);lu+=uCie*0.1*max(n.y,0.0)*(1.0-t)*2.0;lu*=mix(vec3(0.66,0.6,0.76),vec3(1.0),smoothstep(0.35,0.8,ao));' +
  /* faroles: pozos de luz cálida al caer la noche */
  'if(uNo>0.05&&uN.w<0.5)for(int i=0;i<4;i++){vec3 f=uFa[i].xyz-vP;float r=length(f);if(r<9.0){float b=clamp(1.0-r/9.0,0.0,1.0)*(0.35+0.65*max(dot(n,f/r),0.0));b=b*b*1.8;b=mix(b,floor(b*4.0+0.5)/4.0,0.5);lu+=vec3(1.0,0.66,0.3)*b*uNo*uFa[i].w;}}' +
  'c*=mix(lu,vec3(1.06),g);' +
  'if(pi)c+=ba*vec3(0.42,0.1,0.05)*smoothstep(0.0,0.25,dw)*(1.0-smoothstep(0.3,0.62,dw))*(1.0-uNo*0.6);' +
  'if(ho)c+=ba*uSol*vec3(0.95,1.05,0.3)*(pow(max(dot(rv,uL),0.0),3.0)*0.9+max(-d,0.0)*0.22)*pe*(1.0-uNo*0.6);' +
  /* brillo: distribución GGX recortada como mancha de tinta clara */
  'vec3 hh=normalize(uL+v);float nh=max(dot(n,hh),0.0),a2=ro*ro*ro*ro,D=a2/pow(nh*nh*(a2-1.0)+1.0,2.0)*a2;float nv=max(dot(n,v),0.0),fr=pow(1.0-nv,5.0);bool me=m>9.5&&m<10.5,ag=m>3.5&&m<4.5;' +
  'c+=smoothstep(0.42,0.56,D)*(1.0-ro)*(me?ba*1.7+0.25:vec3(0.62))*uSol*pe*(1.0-g)*step(0.0,d);' +
  'if(g<0.5&&!ag&&ro<0.62){vec3 e=dec(pano(reflect(rv,n)));c=mix(c,e*(me?ba*1.5:vec3(1.0)),clamp((me?0.34:(0.04+0.5*fr)*(1.0-ro)),0.0,0.6)*(1.0-uN.w));}' +
  /* agua: reflejo plano de la escena, o el cielo si no hay */
  'if(ag&&gy>0.6&&uN.w<0.5){vec3 wn=normalize(vec3(dn.x*0.5,1.0,dn.y*0.5));float ff=0.12+0.72*pow(1.0-max(dot(wn,v),0.0),3.0);vec3 e=dec(pano(reflect(rv,wn)));if(uRy>-90.0&&abs(vP.y-uRy)<0.16){vec4 R=texture2D(uRef,gl_FragCoord.xy/uRes*vec2(1.0,-1.0)+vec2(0.0,1.0)+dn*0.035);e=mix(e,R.rgb*mix(vec3(1.0),uSol,0.6)*mix(1.0,0.5,uNo),R.a);ff=max(ff,0.3);}c=mix(c,e,ff*(1.0-bl));c+=uSol*smoothstep(0.6,0.75,pow(max(dot(reflect(rv,normalize(vec3(dn.x*0.9,1.0,dn.y*0.9))),uVe),0.0),40.0))*0.9*pe;}' +
  /* cáustica: la luz que devuelve el agua sobre orillas y piedras */
  'if(!ag&&g<0.5&&uN.w<0.5&&vD<40.0){float ca=smoothstep(-0.25,-0.8,vP.y)*(1.0-smoothstep(-1.5,-1.9,-abs(vP.y)-0.0));for(int i=0;i<4;i++){vec4 A=uAg[i];float r=distance(vP.xz,A.xy);ca=max(ca,(1.0-smoothstep(A.z,A.z+1.8,r))*(1.0-smoothstep(0.6,2.6,abs(vP.y-A.w))));}if(ca>0.01)c+=ba*uSol*caus((vP.xz+vP.y*0.6)*1.5)*ca*0.75*(1.0-uNo*0.5);}' +
  /* luz de borde fría */
  'float rim=1.0-nv;if(m!=1.0&&!ag&&g<0.5&&n.y<0.95)c+=mix(vec3(1.0),uCie*1.5+0.1,0.6)*smoothstep(0.7,0.76,rim)*(0.12+0.1*uNo)*step(-0.35,d);' +
  'if(m==9.0)c=ba*(1.25+1.15*uNo)*mix(vec3(1.0),vec3(1.2,0.86,0.5),uNo*step(0.72,min(ba.r,min(ba.g,ba.b))));else if(m>14.5)c=ba*(1.5+bl);else if(uGlow>0.5)c=ba*1.12;' + /* resplandor emisivo */
  'gl_FragColor=enc(mix(c,fc,fog),uDin);}';

/* ---------------- partículas del ambiente y chispas de los golpes ---------------- */
var V_PAR = P_AL + 'attribute vec3 aP;attribute vec4 aC;uniform mat4 uVP;uniform vec3 uO,uCam;uniform float uT,uTi,uH,uAm;varying vec4 vK;varying float vR;varying float vT;' +
  'void main(){vec3 w;float z=1.0;vT=uTi;vR=0.0;if(uTi>8.5){w=aP;z=aC.a*0.32;vK=vec4(aC.rgb,1.0);}else{vec3 B=vec3(30.0,9.0,30.0),V=uTi<0.5?vec3(0.9,-0.75,0.4):uTi<1.5?vec3(0.25,1.25,0.1):uTi<2.5?vec3(0.18,0.1,-0.14):uTi<3.5?vec3(1.5,0.12,0.5):vec3(0.5,-0.6,-0.5);' +
    'vec3 q=aP*B+V*(0.6+aC.r*0.8)*uT;q.x+=sin(uT*(0.7+aC.g)+aC.b*40.0)*0.7;q.y+=uTi>1.5&&uTi<2.5?sin(uT*0.9+aC.r*30.0)*0.6:0.0;w=mod(q-uO+B*0.5,B)-B*0.5+uO;w.y=mod(q.y,B.y)+0.1;z=(0.09+aC.a*0.1)*(uTi<0.5||uTi>3.5?1.35:uTi<1.5?0.7:uTi<2.5?0.8:0.55);' +
    'vec3 e=abs(w-uO)/(B*0.5);z*=smoothstep(1.0,0.8,max(e.x,e.z))*smoothstep(0.0,0.08,w.y/B.y)*smoothstep(1.0,0.85,w.y/B.y)*uAm;vR=uT*(1.0+aC.g*2.0)+aC.b*20.0;vK=vec4(aC.rgb,0.55+0.45*sin(uT*(1.5+aC.g*2.0)+aC.b*50.0));}' +
  'gl_Position=uVP*vec4(w,1.0);gl_PointSize=clamp(z*uH/max(gl_Position.w,0.1),0.0,uTi>8.5?48.0:uH*0.022);if(z<0.004||(uTi<8.5&&gl_Position.w<2.5))gl_Position=vec4(9.0,9.0,9.0,1.0);}';
var F_PAR = P_AL + G_CO + 'uniform vec3 uSol;uniform float uNo;varying vec4 vK;varying float vR;varying float vT;' +
  'void main(){vec2 p=gl_PointCoord*2.0-1.0;float a=1.0;vec3 c;if(vT>8.5){float d=abs(p.x)+abs(p.y);if(d>1.0)discard;c=d>0.72?vec3(0.05,0.04,0.07):vK.rgb*2.1;}' +
  'else if(vT>0.5&&vT<2.5){float d=length(p);if(d>1.0)discard;c=(vT<1.5?vec3(2.8,1.15,0.35):vec3(1.7,2.3,0.8))*(d<0.5?1.0:0.6);a=(d<0.5?1.0:0.35)*(vT<1.5?0.9:vK.a);}' +
  'else if(vT>2.5&&vT<3.5){float d=length(p);if(d>1.0)discard;c=vec3(0.95,0.86,0.72)*uSol;a=0.4;}' +
  'else{float s=sin(vR),k=cos(vR);p=vec2(p.x*k-p.y*s,(p.x*s+p.y*k)*(1.5+0.9*sin(vR*0.7)));float d=length(vec2(p.x*(1.15+p.y*0.5),p.y));if(d>0.9)discard;c=d>0.68?vec3(0.16,0.06,0.1):mix(vec3(1.0,0.62,0.72),vec3(1.0,0.84,0.87),vK.r)*uSol*(1.0-uNo*0.3);if(vT>3.5&&d<=0.68)c=mix(vec3(0.86,0.5,0.2),vec3(0.5,0.62,0.25),vK.r)*uSol;}' +
  'gl_FragColor=enc(c,a);}';

/* ---------------- el aire: oclusión ambiental, haces de luz y niebla con volumen, a media resolución ---------------- */
var G_PZ = 'uniform sampler2D uDe;uniform vec3 uCam,uFw,uRi,uUp;float pz(vec2 u){return 126.0/(420.0-texture2D(uDe,u).r*419.7);}'; /* cerca 0,3 · lejos 420 */
var F_AIR = P_AL + G_RU + G_PZ + 'uniform sampler2D uSm;uniform mat4 uSV;uniform vec3 uVe;uniform float uTime,uNi,uAO;uniform vec2 uRes;varying vec2 vU;' +
  'void main(){vec2 c0=mod(floor(gl_FragCoord.xy),2.0),u0=(floor(vU*uRes)+0.5)/uRes;float z=pz(u0),iz=1.0/z,o=0.0,j=(c0.x*2.0+abs(c0.x-c0.y)+0.5)/4.0;' +
    'if(z<48.0){float rr=clamp(0.62/z,0.004,0.12);for(int i=0;i<4;i++){float a=(float(i)+j)*0.7854,r=rr*(0.35+0.65*fract(float(i)*0.618+j));vec2 d=vec2(cos(a),sin(a)*uRes.x/uRes.y)*r;d=floor(d*uRes+0.5)/uRes;float A=1.0/pz(u0+d),B=1.0/pz(u0-d),h=((A+B)*0.5-iz)*z*z;' +
      'o+=smoothstep(0.05,0.42,h)*(1.0-smoothstep(0.8,1.7,h));}o*=smoothstep(48.0,26.0,z);}' +
    'vec3 ry=uFw+uRi*(vU.x*2.0-1.0)+uUp*(vU.y*2.0-1.0);float D=min(z,46.0),st=D/12.0,li=0.0,ni=0.0;vec3 p=uCam+ry*st*j,dp=ry*st;' +
    'for(int i=0;i<12;i++){float de=exp(-max(p.y,0.0)*0.42)*(0.45+0.9*ru(p.xz*0.17+vec2(uTime*0.12,uTime*0.05)))+0.07;vec4 s=uSV*vec4(p,1.0);vec3 q=s.xyz*0.5+0.5;float l=(max(abs(q.x-0.5),abs(q.y-0.5))>0.49)?0.75:step(q.z-0.002,texture2D(uSm,q.xy).r);li+=de*l;ni+=de;p+=dp;}' +
    'float es=st*0.02*uNi;gl_FragColor=vec4(clamp(1.0-o*0.2*uAO,0.0,1.0),clamp(li*es,0.0,1.0),clamp(1.0-exp(-ni*es*0.62),0.0,1.0),1.0);}';
var F_BRI = P_AL + G_CO + 'uniform sampler2D uEs;uniform vec2 uPa;varying vec2 vU;void main(){vec3 c=dec(texture2D(uEs,vU+uPa))+dec(texture2D(uEs,vU-uPa))+dec(texture2D(uEs,vU+uPa*vec2(1.0,-1.0)))+dec(texture2D(uEs,vU+uPa*vec2(-1.0,1.0)));c*=0.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=enc(c*smoothstep(1.18,1.7,l),1.0);}';
var F_BOR = P_AL + G_CO + 'uniform sampler2D uEs;uniform vec2 uPa;varying vec2 vU;void main(){vec3 c=dec(texture2D(uEs,vU))*0.2;for(int i=1;i<5;i++){float f=float(i),w=0.16-0.032*(f-1.0);c+=(dec(texture2D(uEs,vU+uPa*f*1.4))+dec(texture2D(uEs,vU-uPa*f*1.4)))*w*0.9;}gl_FragColor=enc(c,1.0);}';
/* ---------------- revelado: bordes limpios, desenfoque de movimiento, aire, resplandor, tono ACES y etalonaje ---------------- */
var F_REV = P_AL + G_RU + G_CO + G_PZ + 'uniform sampler2D uEs;uniform sampler2D uAi;uniform sampler2D uBl;uniform mat4 uPV;uniform vec3 uVe,uSol,uSky,uGa,uSo2;uniform vec2 uPa,uPh;uniform float uMo,uEx,uNo,uFx,uAl,uPi,uTo;varying vec2 vU;' +
  'float lum(vec3 c){return dot(c,vec3(0.3,0.59,0.11));}' +
  'vec3 limpio(vec2 u){vec3 M=texture2D(uEs,u).rgb;if(uFx<0.5)return M*M*4.0;float a=lum(texture2D(uEs,u-uPa).rgb),b=lum(texture2D(uEs,u+uPa*vec2(1.0,-1.0)).rgb),c=lum(texture2D(uEs,u+uPa*vec2(-1.0,1.0)).rgb),d=lum(texture2D(uEs,u+uPa).rgb),m=lum(M),mi=min(m,min(min(a,b),min(c,d))),mx=max(m,max(max(a,b),max(c,d)));' +
    'if(mx-mi<0.035)return M*M*4.0;vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*0.03,0.008)),-6.0,6.0)*uPa;vec3 A=0.5*(texture2D(uEs,u-g/6.0).rgb+texture2D(uEs,u+g/6.0).rgb),B=A*0.5+0.25*(texture2D(uEs,u-g*0.5).rgb+texture2D(uEs,u+g*0.5).rgb);float l=lum(B);vec3 r=(l<mi||l>mx)?A:B;return r*r*4.0;}' +
  'vec3 aces(vec3 x){return clamp(x*(2.51*x+0.03)/(x*(2.43*x+0.59)+0.14),0.0,1.0);}' +
  'void main(){vec3 c=limpio(vU);float z=pz(vU);vec3 ry=uFw+uRi*(vU.x*2.0-1.0)+uUp*(vU.y*2.0-1.0);' +
    'if(uMo>0.0&&texture2D(uEs,vU).a>0.5){vec4 q=uPV*vec4(uCam+ry*z,1.0);vec2 ve=(vU-(q.xy/q.w*0.5+0.5))*uMo;float k=length(ve);if(k>0.0012){ve*=min(1.0,0.022/k);vec3 s=c;float n=1.0;for(int i=1;i<6;i++){vec4 e=texture2D(uEs,vU-ve*float(i)/5.0);if(e.a>0.5){s+=dec(e);n+=1.0;}}c=s/n;}}' +
    'if(uAl>0.5){vec4 A=vec4(0.0);float W=0.0;for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.0:1.0,i<2?-1.0:1.0)*uPh*0.5;float w=1.0/(0.05+abs(pz(vU+o)-z)/z);A+=texture2D(uAi,vU+o)*w;W+=w;}A/=W;' +
      'float ao=smoothstep(0.0,1.0,A.r);c*=mix(vec3(0.52,0.46,0.58),vec3(1.0),ao);float mu=max(dot(normalize(ry),uVe),0.0);c=mix(c,mix(uSky,uSol*uSky*1.15,0.5),A.b*0.5);c+=uSol*A.g*(0.08+0.62*pow(mu,5.0))*(1.0-uNo*0.55);}' +
    'c+=dec(texture2D(uBl,vU))*(0.55+0.35*uNo);c*=uEx;' +
    'vec3 L=pow(max(c,0.0),vec3(2.2));vec3 T=pow(aces(L*0.92),vec3(1.0/2.2));c=mix(min(c,1.0),T,uTo);' + /* ACES */
    'float y=lum(c);c=mix(vec3(y),c,1.14);c=pow(max(c,0.0),uGa);c=c+uSo2*(1.0-smoothstep(0.0,0.45,y))*0.05;c=mix(c,c*c*(3.0-2.0*c),0.08);' + /* etalonaje */
    'vec2 o=vU-0.5;c*=1.0-dot(o,o)*0.26;c+=(az(gl_FragCoord.xy)-0.5)/255.0;gl_FragColor=vec4(c,1.0);}';

/* ---------------- montaje ---------------- */
function progr(v, f, us) {
  var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
  ['aP', 'aN', 'aS', 'aC'].forEach(function (k, i) { gl.bindAttribLocation(p, i, k); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('programa ' + gl.getProgramInfoLog(p));
  var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); }
  gl.useProgram(p); [['uRu', 0], ['uMat', 1], ['uSm', 2], ['uPan', 3], ['uPa2', 4], ['uRef', 5], ['uDe', 6], ['uEs', 7], ['uAi', 1], ['uBl', 5]].forEach(function (t) { if (u[t[0]]) gl.uniform1i(u[t[0]], t[1]); });
  return { p: p, U: u };
}
function usa(q) { gl.useProgram(q.p); U = q.U; }
function tex(w, h, o) { o = o || {}; var t = gl.createTexture(), f = o.near ? gl.NEAREST : gl.LINEAR, r = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
  if (o.de) gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.rep === 1 ? gl.REPEAT : gl.CLAMP_TO_EDGE); return t; }
/* lienzo fuera de pantalla: d = 1 con profundidad que se puede leer, 2 solo para ordenar */
function lienzo(w, h, d, o) {
  var q = { w: w, h: h, t: tex(w, h, o), f: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0);
  if (d === 1) { q.d = tex(w, h, { de: 1, near: 1 }); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, q.d, 0); }
  else if (d === 2) { q.r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, q.r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, q.r); }
  var ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (!ok) throw new Error('lienzo'); return q;
}
function suelta(q) { if (!q) return; gl.deleteTexture(q.t); if (q.d) gl.deleteTexture(q.d); if (q.r) gl.deleteRenderbuffer(q.r); gl.deleteFramebuffer(q.f); }
function ata(i, t) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }
function sobre(q) { gl.bindFramebuffer(gl.FRAMEBUFFER, q ? q.f : null); gl.viewport(0, 0, q ? q.w : cv.width, q ? q.h : cv.height); }
function plano() { bind(LZ.quad); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); DRAWS++; }
function esLento() { /* dibujo por programa, sin tarjeta gráfica: se queda en la calidad ligera */
  try { var x = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); return /swiftshader|llvmpipe|software|basic render/i.test(n); } catch (e) { return false; }
}
/* devuelve true si este equipo puede con las pasadas; si algo falla, el juego sigue con el dibujo directo */
function luzMonta() {
  if (LZ !== null) return !!LZ; LZ = false;
  try {
    var hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!hp || hp.precision < 23 || !gl.getExtension('WEBGL_depth_texture') || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 8) return false;
    var z = { ver: 0 }; LZ = z; var g = geo(); quad(g, [-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, 0, 1]); z.quad = malla(pon(obra(), g, null, [1, 1, 1], 0, 0));
    z.pbr = progr(VQ, F_PBR); z.rui = progr(VQ, F_RUI); z.cie = progr(VQ, F_CIE); z.som = progr(V_SOM, F_SOM); z.esc = progr(VL, FL); z.par = progr(V_PAR, F_PAR); z.air = progr(VQ, F_AIR); z.bri = progr(VQ, F_BRI); z.bor = progr(VQ, F_BOR); z.rev = progr(VQ, F_REV);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    z.tRu = lienzo(256, 256, 0, { rep: 1 }); sobre(z.tRu); usa(z.rui); plano(); z.tMa = lienzo(1024, 1024, 0); sobre(z.tMa); usa(z.pbr); plano();
    z.sm = lienzo(1024, 1024, 1, { near: 1 }); z.pa = [0, 1, 2].map(function () { return lienzo(1024, 256, 0, { rep: 2 }); }); z.fr = 0; z.pk = 0; z.lleno = 0;
    /* partículas del ambiente: sin cálculo por cuadro en el procesador */
    var o = obra(), i; for (i = 0; i < 260; i++) { o.v.push(az01(i), az01(i + 500), az01(i + 900)); o.n.push(0, 0, 0); o.s.push(0, 0, 0); o.c.push(az01(i + 40), az01(i + 41.5), az01(i + 77), Math.floor(az01(i + 99) * 255)); } z.pts = malla(o); z.pts.n = 260;
    z.raf = new ArrayBuffer(200 * 24); z.rf = new Float32Array(z.raf); z.ru8 = new Uint8Array(z.raf); z.rb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, z.rb); gl.bufferData(gl.ARRAY_BUFFER, z.raf, gl.DYNAMIC_DRAW); VISTO = null;
    z.amb = 0; z.am = 0; z.ag = AGUAS(); z.fa = FAROLES();
    if (gl.getError()) throw new Error('gl'); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); sobre(null); usa(P0);
  } catch (e) { if (QA) console.warn('luz: ' + e.message); LZ = false; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); usa(P0); VISTO = null; }
  return !!LZ;
}
function AGUAS() { return W.PIEZAS.filter(function (p) { return p.m === 'agua' && p.f === 'cil' && !p.rx; }).map(function (p) { return [p.p[0], p.p[2], p.s[0], p.p[1] + p.s[1]]; }); }
function FAROLES() { var f = []; W.PIEZAS.forEach(function (p) { if (p.m !== 'neon' || p.p[1] < 1 || p.p[1] > 6) return; if (f.some(function (q) { return Math.hypot(q[0] - p.p[0], q[2] - p.p[2]) < 2.5; })) return; f.push([p.p[0], p.p[1] + p.s[1] / 2, p.p[2], 1]); }); return f; }
function cerca4(l, vacio) { var a = l.map(function (q) { return [Math.hypot(q[0] - PL.x, (q.length > 3 && q[3] === 1 && l === LZ.fa ? q[2] : q[1]) - PL.z), q]; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, 4), o = []; for (var i = 0; i < 4; i++) o = o.concat(a[i] ? a[i][1] : vacio); return o; }
function tamanos(w, h) {
  if (LZ.w === w && LZ.h === h && LZ.lx === LUX) return; LZ.w = w; LZ.h = h; LZ.lx = LUX; ['es', 'ai', 'b1', 'b2', 'b3', 're'].forEach(function (k) { suelta(LZ[k]); LZ[k] = null; });
  var m = Math.max, f = Math.floor; LZ.es = lienzo(w, h, 1); LZ.b1 = lienzo(m(2, f(w / 4)), m(2, f(h / 4)), 0); LZ.b2 = lienzo(m(2, f(w / 8)), m(2, f(h / 8)), 0); LZ.b3 = lienzo(m(2, f(w / 8)), m(2, f(h / 8)), 0);
  if (LUX > 1) { LZ.ai = lienzo(m(2, f(w / 2)), m(2, f(h / 2)), 0); LZ.re = lienzo(512, 512, 2); }
}
/* qué nivel toca en este cuadro */
function nivel() { if (LENTA === null) LENTA = esLento(); var q = GRAF.q === 'auto' ? (LENTA ? 0 : QUAL > 0.9 ? 2 : QUAL > 0.6 ? 1 : 0) : +GRAF.q; if (PIX) q = Math.min(q, 1); LUX = q && luzMonta() ? q : 0; return LUX; }

/* ---------------- antes de dibujar: cielo, sombras y reflejo ---------------- */
function luzAntes(a) { /* a: { w, h, eye, VP, pitch, dist, noche, bos } */
  var z = LZ, C0 = a.noche ? cielo(12) : a.ci; tamanos(a.w, a.h); z.a = a; z.C = C0; gl.disable(gl.BLEND); ata(0, z.tRu.t);
  /* cielo: una franja por cuadro; al completarlo, se funde con el anterior */
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); usa(z.cie); sobre(z.pa[2]); gl.uniform3fv(U.uCie, C0.ci); gl.uniform3fv(U.uSky, C0.ho); gl.uniform3fv(U.uSol, C0.so); gl.uniform3fv(U.uSb, C0.sb); gl.uniform3fv(U.uVe, C0.V); gl.uniform1f(U.uNo, C0.no);
  if (!z.lleno || (z.lh !== undefined && Math.abs(z.lh - C0.h) > 0.8)) { gl.uniform1f(U.uT, time); z.pa.forEach(function (p) { sobre(p); plano(); }); z.lleno = 1; z.fr = 0; z.pt = time; }
  else { gl.uniform1f(U.uT, z.pt); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, z.fr * 8, 1024, 8); plano(); gl.disable(gl.SCISSOR_TEST); if (++z.fr > 31) { z.fr = 0; z.pt = time; z.pa.push(z.pa.shift()); } }
  z.lh = C0.h; gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  /* sombras: lo quieto que está cerca y lo que se movió en el cuadro anterior */
  var R = 17 + a.dist * 0.55, tx = R * 2 / 1024, L = C0.L, cx = PL.x + MIRA[0] * R * 0.3, cz = PL.z + MIRA[2] * R * 0.3, Vw = look([L[0] * 60, L[1] * 60, L[2] * 60], [0, 0, 0]), ox = Vw[0] * cx + Vw[8] * cz, oy = Vw[1] * cx + Vw[9] * cz; ox = Math.round(ox / tx) * tx; oy = Math.round(oy / tx) * tx;
  var SV = mul([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 85, 0, -ox / R, -oy / R, (Vw[2] * cx + Vw[10] * cz + Vw[14]) / 85, 1], Vw); z.SV = SV;
  usa(z.som); sobre(z.sm); gl.colorMask(false, false, false, false); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.uVP, false, SV); gl.uniformMatrix4fv(U.uM, false, MI); gl.disable(gl.CULL_FACE);
  if (!a.noche) { STAT.forEach(function (q) { if (q.r < 900 && Math.hypot(q.x - cx, q.z - cz) < R * 1.45 + q.r) { bind(q.m); pinta(q.m); DRAWS++; } }); LANT.forEach(function (x) { if (x[2]) { bind(x[0]); gl.uniformMatrix4fv(U.uM, false, x[1]); pinta(x[0]); DRAWS++; } }); }
  gl.enable(gl.CULL_FACE); gl.colorMask(true, true, true, true);
  /* reflejo plano: el mundo visto desde debajo del agua más cercana */
  z.ry = -99;
  if (LUX > 1 && !a.noche) {
    var be = 1e9, y = -99; z.ag.forEach(function (g) { var d = Math.hypot(g[0] - PL.x, g[1] - PL.z) - g[2]; if (d < 13 && d < be && g[3] < 2) { be = d; y = g[3]; } }); if (y < -90 && Math.hypot(PL.x, PL.z) > 40) y = -1.55;
    if (y > -90) {
      z.ry = y; usa(P0); sobre(z.re); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.frontFace(gl.CW);
      gl.uniformMatrix4fv(U.uVP, false, mul(a.VP, [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * y, 0, 1])); gl.uniform3f(U.uCam, a.eye[0], 2 * y - a.eye[1], a.eye[2]); gl.uniform3fv(U.uL, L); gl.uniform3fv(U.uSky, C0.ho); gl.uniform3fv(U.uCie, C0.ci); gl.uniform3f(U.uF, 60, 90, 0.8); gl.uniform4f(U.uN, 0, 0, 0, 0); gl.uniform1f(U.uDet, 0); gl.uniform1f(U.uPx, 1); gl.uniform1f(U.uTime, time % 600); gl.uniform1f(U.uCor, y + 0.02); gl.uniform1f(U.uGlow, 0); gl.uniform3fv(U.uT, BL); modo(0); gl.uniformMatrix4fv(U.uM, false, MI);
      STAT.forEach(function (q) { if (q.r < 900 && Math.hypot(q.x - PL.x, q.z - PL.z) < 34 + q.r && seVe(q.x, q.z, q.r)) { bind(q.m); pinta(q.m); DRAWS++; } }); LANT.forEach(function (x) { bind(x[0]); gl.uniformMatrix4fv(U.uM, false, x[1]); pinta(x[0]); DRAWS++; });
      gl.uniform1f(U.uCor, -99); gl.frontFace(gl.CCW);
    }
  }
  LANT.length = 0;
  /* a la escena */
  sobre(z.es); usa(z.esc); ata(1, z.tMa.t); ata(2, z.sm.d); ata(3, z.pa[0].t); ata(4, z.pa[1].t); ata(5, z.re ? z.re.t : z.tRu.t);
  gl.uniform1f(U.uPaK, (z.fr + 1) / 33); gl.uniformMatrix4fv(U.uSV, false, SV); gl.uniform3fv(U.uL, L); gl.uniform3fv(U.uVe, C0.V); gl.uniform3fv(U.uSol, C0.so); gl.uniform3fv(U.uSb, C0.sb); gl.uniform1f(U.uNo, C0.no); gl.uniform1f(U.uSK, a.noche ? 0 : C0.fu); gl.uniform1f(U.uRy, z.ry); gl.uniform2f(U.uRes, a.w, a.h);
  gl.uniform4fv(U.uAg, cerca4(z.ag, [999, 999, 0, 0])); gl.uniform4fv(U.uFa, cerca4(z.fa, [0, -999, 0, 0]));
}
var LENTA = null, LANT = []; /* lo móvil del cuadro: malla, matriz y si da sombra */
var CHI = [];
function chispas(x, y, z, c, n) { if (!LUX) return; for (var i = 0; i < (n || 14) && CHI.length < 200; i++) { var a = Math.random() * 6.28, v = 2 + Math.random() * 4; CHI.push({ x: x, y: y, z: z, vx: Math.sin(a) * v, vy: 1.5 + Math.random() * 4, vz: Math.cos(a) * v, l: 0.35 + Math.random() * 0.4, c: c, s: 0.35 + Math.random() * 0.65 }); } }
var AMB = { plaza: 0, dojo: 0, villa: 0, forja: 1, tierras: 1, bosque: 2, coliseo: 3, huertos: 4, '': 3 };
function particulas(dt) {
  var z = LZ, a = z.a, t = z.C.no > 0.55 && !{ forja: 1, tierras: 1 }[zonaAct] ? 2 : AMB[zonaAct] === undefined ? 3 : AMB[zonaAct]; if (a.noche) t = 1;
  z.am += ((t === z.amb ? 1 : 0) - z.am) * Math.min(1, dt * 2.5); if (t !== z.amb && z.am < 0.05) z.amb = t;
  usa(z.par); gl.uniformMatrix4fv(U.uVP, false, a.VP); gl.uniform3f(U.uO, PL.x, 0, PL.z); gl.uniform1f(U.uT, time % 900); gl.uniform1f(U.uH, a.h * 1.1); gl.uniform1f(U.uAm, z.am); gl.uniform3fv(U.uSol, z.C.so); gl.uniform1f(U.uNo, z.C.no);
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false);
  gl.uniform1f(U.uTi, z.amb); bind(z.pts); if (!(S && S.cfg && S.cfg.calm)) { gl.drawArrays(gl.POINTS, 0, Math.min(z.pts.u, LUX > 1 ? 260 : 130)); DRAWS++; }
  CHI = CHI.filter(function (c) { c.l -= dt; c.vy -= 12 * dt; c.x += c.vx * dt; c.y = Math.max(0.12, c.y + c.vy * dt); c.z += c.vz * dt; return c.l > 0; });
  if (CHI.length) { CHI.forEach(function (c, i) { z.rf[i * 6] = c.x; z.rf[i * 6 + 1] = c.y; z.rf[i * 6 + 2] = c.z; for (var k = 0; k < 3; k++) z.ru8[i * 24 + 20 + k] = c.c[k] * 255; z.ru8[i * 24 + 23] = 255 * Math.min(1, c.l * 3) * c.s; });
    bind({ b: z.rb }); gl.bufferSubData(gl.ARRAY_BUFFER, 0, z.raf); gl.uniform1f(U.uTi, 9); gl.drawArrays(gl.POINTS, 0, CHI.length); DRAWS++; VISTO = null; }
  gl.depthMask(true); gl.disable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}
/* ---------------- después de la escena: aire, resplandor y revelado ---------------- */
function camara(a) { var t = Math.tan(0.45), f = nor([a.at[0] - a.eye[0], a.at[1] - a.eye[1], a.at[2] - a.eye[2]]), r = nor(cruz(f, [0, 1, 0])), u = cruz(r, f), as = a.w / a.h; gl.uniform3fv(U.uCam, a.eye); gl.uniform3fv(U.uFw, f); gl.uniform3fv(U.uRi, [r[0] * t * as, r[1] * t * as, r[2] * t * as]); gl.uniform3fv(U.uUp, [u[0] * t, u[1] * t, u[2] * t]); }
function luzDespues() {
  var z = LZ, a = z.a, C0 = z.C, calmo = S && S.cfg && S.cfg.calm; particulas(DT);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); ata(0, z.tRu.t); ata(6, z.es.d); ata(7, z.es.t);
  if (LUX > 1) { usa(z.air); sobre(z.ai); camara(a); gl.uniformMatrix4fv(U.uSV, false, z.SV); gl.uniform1f(U.uTime, time % 600); gl.uniform1f(U.uNi, a.noche ? 0 : 0.55 + a.bos * 1.6 + C0.no * 0.5 + (C0.h > 5.6 && C0.h < 8 ? 0.6 : 0)); gl.uniform1f(U.uAO, 1); gl.uniform2f(U.uRes, a.w, a.h); plano(); }
  usa(z.bri); sobre(z.b1); gl.uniform2f(U.uPa, 1 / a.w, 1 / a.h); plano();
  usa(z.bor); ata(7, z.b1.t); sobre(z.b2); gl.uniform2f(U.uPa, 1 / z.b2.w, 0); plano(); ata(7, z.b2.t); sobre(z.b3); gl.uniform2f(U.uPa, 0, 1 / z.b2.h); plano();
  usa(z.rev); sobre(null); ata(7, z.es.t); ata(1, z.ai ? z.ai.t : z.tRu.t); ata(5, z.b3.t); camara(a);
  gl.uniformMatrix4fv(U.uPV, false, z.PV || a.VP); gl.uniform1f(U.uMo, LUX > 1 && !calmo && z.PV ? Math.min(0.9, 0.0125 / Math.max(DT, 0.006)) : 0); gl.uniform3fv(U.uVe, C0.V); gl.uniform3fv(U.uSol, C0.so); gl.uniform3fv(U.uSky, C0.ho); gl.uniform2f(U.uPa, 1 / a.w, 1 / a.h); gl.uniform2f(U.uPh, 2 / a.w, 2 / a.h);
  gl.uniform1f(U.uEx, C0.ex); gl.uniform1f(U.uNo, C0.no); gl.uniform1f(U.uFx, PIX ? 0 : 1); gl.uniform1f(U.uAl, LUX > 1 ? 1 : 0); gl.uniform1f(U.uTo, 0.42);
  var ta = C0.no > 0.5 ? [1.04, 1, 0.94] : C0.h > 15.5 && !a.noche ? [0.95, 1, 1.07] : [0.98, 1, 1.03]; gl.uniform3fv(U.uGa, ta); gl.uniform3fv(U.uSo2, C0.sb); plano();
  z.PV = a.VP; gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); VISTO = null;
}

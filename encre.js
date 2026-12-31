// Moteur de peinture : chaque plan est stocké en lumières séparées et en couleur, rallumées en direct
const Encre=(()=>{
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D A,B,C,D,F,G;uniform float mixe,t,asp,noir,neige,coup,flou;uniform vec3 lum;uniform vec2 oeil,foc;uniform vec4 bra;uniform vec2 bc[3];uniform float cass;uniform float zoom,haut,dur,doux,gel,sale;
const vec3 LW=vec3(.2126,.7152,.0722);
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
// une image = trois lumières en gris (feu, lune, douce) et une couleur : on rallume tout en direct
vec3 li(vec3 a){a=min(a,.995);return -log(1.-a*a)/1.5;}
vec3 peint(sampler2D X,sampler2D Y,vec2 u){vec3 a=li(textureLod(X,u,flou).rgb),c=pow(textureLod(Y,u,max(0.,flou-.4)).rgb,vec3(2.2));c/=max(dot(c,LW),.02);
 return (a.r*lum.x*vec3(1.45,.93,.52)+a.g*lum.y*vec3(.52,.86,1.75)+a.b*lum.z)*c;}
void main(){
 vec2 u=v-.5;float a=asp/.6;if(a<1.)u.x*=a;else u.y/=a;u=(u-foc)/zoom+foc;u.y-=haut;u+=coup*vec2(sin(t*91.),cos(t*77.))*.012;u+=.5;u.y=1.-u.y;
 float d=mix(texture(B,u).g,texture(D,u).g,mixe);vec2 w=clamp(u+oeil*(d-.45)*.05,.002,.998);
 // ce qui vit : les gens respirent, les flammes montent. Teryel, elle, ne respire pas
 vec3 m=mix(texture(B,w).rgb,texture(D,w).rgb,mixe);
 float vi=smoothstep(.60,.97,m.b);w.y+=vi*sin(t*1.35+w.x*4.)*.0011*(1.-doux*.6);w.x+=vi*sin(t*.6+w.y*3.)*.0007;
 float fe=mix(textureLod(B,w,3.).r,textureLod(D,w,3.).r,mixe);if(fe>.01){vec2 z=w*vec2(26.,34.);w+=fe*(1.-.5*doux)*vec2(n(vec2(z.x,z.y+t*3.1))-.5,(n(vec2(z.x+9.,z.y+t*2.4))-.5)*1.5)*.020;}
 // seul le contour de Teryel tremble, et seulement les premières secondes (sale)
 if(sale>.01){float og=smoothstep(.20,.42,m.b)*(1.-smoothstep(.52,.62,m.b)),f=floor(t*5.);w+=og*(1.-smoothstep(.44,.50,m.b)*.8)*sale*(vec2(n(w*vec2(26.,34.)+f*7.),n(w*vec2(26.,34.)+f*5.+40.))-.5)*.006;}
 w=clamp(w,.002,.998);vec2 q=w*vec2(720.,1200.);
 vec3 x=mixe<=0.?peint(A,F,w):mixe>=1.?peint(C,G,w):mix(peint(A,F,w),peint(C,G,w),mixe);
 if(bra.w>0.){vec2 ax=normalize(bc[2]-bc[0]),pe=vec2(-ax.y,ax.x),r=q-bc[1];float s=dot(r,ax),l=length(bc[2]-bc[0])*.25,dd=abs(dot(r,pe));int id=s>l?2:s<-l?0:1;float f=id==0?bra.x:id==1?bra.y:bra.z,k=smoothstep(78.,62.,dd)*smoothstep(3.1*l,2.7*l,abs(s));
  x*=mix(1.,mix(.55,1.55,f),k);if(id==int(cass)){vec2 g=q-bc[id];float a=dot(g,ax),z=abs(fract(dot(g,pe)/24.)*2.-1.)*15.-7.5;x=mix(x,vec3(.004),k*(1.-smoothstep(2.4,4.6,abs(a-z))));}}
 // quand elle approche, les couleurs meurent une par une : jaune, bleu, orange. Il ne reste que le rouge
 float y=dot(x,LW),mx=max(x.r,max(x.g,x.b))+1e-5,mo=clamp(dur,0.,1.);
 float rg=1.-smoothstep(.07,.17,max(x.g,x.b)/max(x.r,1e-5)),bl=smoothstep(.0,.35,(x.b-x.r)/mx),ja=smoothstep(.30,.55,x.g/max(x.r,1e-5))*(1.-bl);
 float g1=mix(mix(1.-smoothstep(.55,.95,mo),1.-smoothstep(.05,.50,mo),ja),1.-smoothstep(.28,.72,mo),bl);
 x=mix(y*vec3(.94,.98,1.06),x,max(g1,rg*(1.-.25*mo)));
 vec2 z=v-.5;x*=1.-.66*pow(clamp((length(z*vec2(1.05,1.))-.30)/.42,0.,1.),1.5);
 x=max(x,0.)*.70;x/=1.+.42*x;
 // les ombres ne bougent pas, les clairs plafonnent en douceur, les couleurs vives s'apaisent
 float hi=max(x.r,max(x.g,x.b))+1e-5,ho=hi>.30?.30+.44*(1.-exp((.30-hi)/.44)):hi;x*=ho/hi;float hl=dot(x,LW);x=mix(vec3(hl),x,1.-.10*clamp((.75-hl/ho)/.5,0.,1.)*clamp(ho/.3,0.,1.));vec3 c=pow(max(x,0.),vec3(1./2.2));
 float gp=n(q*.62)*.4+n(q*1.35+9.)*.35+n(q*2.6+4.)*.25;c*=1.+(gp-.5)*(.05+.75*sale);c=mix(c,vec3(dot(c,LW)),.25*sale);
 c=max(c,vec3(.040,.036,.042));c*=1.-.10*doux;
 if(neige>0.)for(int i=0;i<4;i++){float f=float(i),s=9.+f*7.;vec2 e=v*vec2(asp,1.)*s+vec2(sin(t*.35+f)*.5+t*.12,t*(1.5+f*.35));vec2 id=floor(e),r=fract(e)-.5;float X=h(id+f*17.);r+=vec2(X-.5,h(id+3.)-.5)*.6;c=mix(c,vec3(.80,.86,.96),.75*neige*step(.62,X)*smoothstep(.10,.06,length(r)));}
 if(gel>0.){// givre : des cristaux droits qui poussent depuis les bords
  vec3 pa=vec3(.74,.84,.97);vec2 bo=abs(v-.5)*2.;float d0=pow(pow(bo.x,5.)+pow(bo.y,7.),.18);if(d0>.80-gel*.52){vec2 s=v*vec2(asp,1.)*7.,g0=floor(s);float m1=9.,m2=9.;vec2 id=g0,ct=s;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=g0+vec2(x,y),q=g+vec2(h(g+.31),h(g+7.17));float l=length((q-s)*vec2(1.,.8));if(l<m1){m2=m1;m1=l;id=g;ct=q;}else if(l<m2)m2=l;}
  vec2 r=s-ct;float an=h(id+3.7)*6.283;vec2 u=vec2(cos(an),sin(an));float lo=dot(r,u),la=dot(r,vec2(-u.y,u.x)),br=abs(la);float ne=.25+.5*smoothstep(.15,1.,n(vec2((lo+br*.9)*11.,lo*3.+id.x*5.+id.y*9.)));
  float dd=d0+(h(id+2.3)-.5)*.42+(ne-.5)*.16;float f=smoothstep(1.10-gel*.52,1.20-gel*.46,dd);float ar=smoothstep(.0,.10,m2-m1);c=mix(c,pa*(.16+.55*ne+.15*(1.-ar)),f*(.35+.55*ne+.10*(1.-ar)));}}
 o=vec4(mix(c,vec3(.040,.036,.042),noir),1.);}`;
const BRA=[[0.3888, 0.7297], [0.477, 0.7224], [0.5626, 0.7154]];
let gl,pr,U={},tx={},cv,cur=null,nxt=null;
const E={lampe:.85,lune:.8,amb:.32,rouge:1,noir:1,neige:0,zoom:1.06,coup:0,flou:.4,souffle:1,fx:0,fy:0,haut:0,dur:0,doux:0,gel:0,b0:0,b1:0,b2:0,bra:0,cass:-1,x:0,y:0,tx:0,ty:0};
const cible={};
function init(c){cv=c;gl=c.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl)throw Error('webgl2');
 const s=(t,x)=>{const q=gl.createShader(t);gl.shaderSource(q,x);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q};
 const mk=()=>{pr=gl.createProgram();gl.attachShader(pr,s(gl.VERTEX_SHADER,VS));gl.attachShader(pr,s(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  for(const n of['A','B','C','D','F','G','mixe','t','asp','noir','neige','coup','flou','lum','oeil','zoom','foc','haut','bra','bc','cass','dur','doux','gel','sale'])U[n]=gl.getUniformLocation(pr,n);['A','B','C','D','F','G'].forEach((n,i)=>gl.uniform1i(U[n],i));gl.uniform2fv(U.bc,BRA.flatMap(([x,y])=>[x*720,y*1200]))};mk();
 c.addEventListener('webglcontextlost',e=>e.preventDefault());c.addEventListener('webglcontextrestored',()=>{mk();for(const k in tx)tx[k].t=[]})}
function up(im){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
// un fichier qui ne répond pas est redemandé, sans abandonner la première demande
const img=u=>new Promise((r,j)=>{let n=0,ko=0,z=0;const va=()=>{const i=new Image();n++;i.onload=()=>{clearInterval(z);r(i)};i.onerror=()=>{if(++ko>=n){clearInterval(z);j(Error(u))}};i.src=n>1?u+'?'+n:u};va();z=setInterval(()=>n<4?va():clearInterval(z),15000)});
// Le téléphone ne garde que les plans récents dans sa carte graphique ; les suivants montent un par un, sans à-coup
const CAP=9;let hor=0,file=[],bat=0;
const pousse=n=>{const x=tx[n];if(!x)return true;x.u=++hor;if(x.t.length<3)x.t.push(up(x.im[x.t.length]));return x.t.length>2};
const vide=()=>{const l=Object.keys(tx).filter(k=>tx[k].t.length&&k!==cur&&k!==nxt);if(l.length<CAP)return;const k=l.sort((a,b)=>tx[a].u-tx[b].u)[0];tx[k].t.forEach(t=>gl.deleteTexture(t));tx[k].t=[]};
const prete=n=>{while(!pousse(n));return tx[n].t};
// une seule image par nom en mémoire ; libere() rend la mémoire du téléphone entre deux nuits
// quatre scènes à la fois, dans l'ordre où on les demande ; une scène pressée passe devant tout le monde
const att={};let rang=[],enc=0;
const lit1=q=>{enc++;Promise.all(['a','b','c'].map(k=>img(`img/${q.n}_${k}.jpg`))).then(im=>{tx[q.n]={im,t:[],u:0};if(file.length<CAP-3)file.push(q.n);delete att[q.n];q.ok()},e=>{delete att[q.n];q.ko(e)}).finally(()=>{enc--;suit()})},suit=()=>{while(enc<4&&rang.length)lit1(rang.shift())};
function charge(n,vite){if(tx[n])return Promise.resolve();vite=vite===true;const i=rang.findIndex(q=>q.n==n);if(att[n]){if(vite&&i>=0)lit1(rang.splice(i,1)[0]);return att[n]}let q;const p=att[n]=new Promise((ok,ko)=>{q={n,ok,ko}});if(vite)lit1(q);else{rang.push(q);suit()}return p}
const ordre=l=>{const r=q=>{const i=l.indexOf(q.n);return i<0?999:i};rang.sort((a,b)=>r(a)-r(b))};
// une scène demandée trop tôt : on garde l'image d'avant, et jeu.js arrête le temps jusqu'à ce qu'elle arrive
let manque=null;
function libere(garde){rang=rang.filter(q=>garde.includes(q.n)||(delete att[q.n],false));for(const k in tx)if(!garde.includes(k)&&k!==cur&&k!==nxt){tx[k].t.forEach(t=>gl.deleteTexture(t));delete tx[k]}}
// le grain monte quand elle approche, puis s'en va tout seul : jamais plus de quelques secondes
let sale=0,pres=99;const salit=dt=>{if(E.dur<.5)pres=-1;else if(pres<0&&E.dur>.6)pres=0;if(pres>=0)pres+=dt;const c=E.doux?0:pres>=0&&pres<4.5?1:0;sale+=(c-sale)*Math.min(1,dt*(c?3:.9))};
// Les vraies clignent des yeux et bougent les lèvres. Celle qui a pris leur place ne cligne jamais
const VARI={gros1:'cp',gros3:'cp',gros5:'cp',gros4:'p',gros6:'p',gros7:'p',depart1:'p',depart2:'p'};
let parole=false,cli=3,clt=0,bou=0,bt=0,bv=0;
function visage(dt){const l=VARI[cur];if(!l||nxt)return[null,0];
 if(parole&&tx[cur+'p']?.t.length>2){bt-=dt;if(bt<=0){bt=.09+Math.random()*.13;bv=bv>.5?Math.random()*.3:.6+Math.random()*.4}bou+=(bv-bou)*Math.min(1,dt*16);return[cur+'p',bou]}
 if(bou>.02&&tx[cur+'p']?.t.length>2){bou*=Math.max(0,1-dt*12);return[cur+'p',bou]}bou=0;
 if(tx[cur+'c']?.t.length>2){cli-=dt;if(cli<=0){clt+=dt;const p=clt/.24;if(p>=1){clt=0;cli=Math.random()<.18?.12:2.2+Math.random()*3.6}return[cur+'c',Math.sin(Math.min(1,p)*Math.PI)]}}return[null,0]}
let mt=0,md=.6;const plan=n=>/^(gros|depart|tresse|bols)/.test(n)?n.replace(/^(tresse|bols|depart)\d$/,'$1'):n.replace(/\d+e?$/,'');
function montre(n,duree=.6){if(!tx[n]&&cur){manque={n,duree};charge(n,true).catch(()=>{});return}manque=null;if(cur===n&&!nxt)return;if(nxt){cur=nxt}if(!cur){cur=n;return}if(cur===n){nxt=null;return}nxt=n;mt=0;md=Math.max(.01,duree)}
function vers(o,d=1){for(const k in o)cible[k]={a:E[k],b:o[k],t:0,d:Math.max(.001,d)}}
function image(dt,t){if(manque&&tx[manque.n])montre(manque.n,manque.duree);for(const k in cible){const c=cible[k];c.t+=dt;const p=Math.min(1,c.t/c.d);E[k]=c.a+(c.b-c.a)*p*p*(3-2*p);if(p>=1)delete cible[k]}
 if(nxt){mt+=dt/md;if(mt>=1){cur=nxt;nxt=null}}E.x+=(E.tx-E.x)*Math.min(1,dt*3);E.y+=(E.ty-E.y)*Math.min(1,dt*3);E.coup=Math.max(0,E.coup-dt*2.6);salit(dt);if(!cur||!tx[cur])return;
 const ms=performance.now()-(cv.t0||0);cv.t0=performance.now();if(ms>4&&ms<200){cv.lent=(cv.lent||16)*.97+ms*.03;if(cv.lent>27&&(cv.def||1)>.6){cv.def=(cv.def||1)*.8;cv.lent=16}}
 const R=Math.min(devicePixelRatio||1,1080/Math.max(cv.clientWidth,1)*(innerWidth>innerHeight?2:1),3)*(cv.def||1),w=Math.round(cv.clientWidth*R),h=Math.round(cv.clientHeight*R);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);
 if(++bat%3==0){vide();if(!nxt){const l=[...(VARI[cur]||'')].map(k=>cur+k).find(k=>tx[k]&&tx[k].t.length<3);if(l)pousse(l);else if(file.length&&pousse(file[0]))file.shift()}}
 const c=prete(cur),[vn,va]=visage(dt),b=(i,x)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)},q=tx[nxt]?prete(nxt):vn?prete(vn):c;b(0,c[0]);b(1,c[1]);b(2,q[0]);b(3,q[1]);b(4,c[2]);b(5,q[2]);
 const fl=1+(E.doux?.4:1)*(.07*Math.sin(t*2.3)*Math.sin(t*.9)+.025*Math.sin(t*5.1)),f=(k,x)=>gl.uniform1f(U[k],x);
 // même plan : fondu. Autre plan : on passe par le noir, sinon les visages flottent sur l'image suivante
 const coupe=nxt&&plan(nxt)!=plan(cur);f('mixe',!nxt?va:coupe?+(mt>=.5):mt*mt*(3-2*mt));const nuit=coupe?Math.min(1,(1-Math.abs(2*mt-1))*1.5):0;f('t',t);f('asp',w/h);f('noir',1-(1-E.noir)*(1-nuit*nuit*(3-2*nuit)));f('neige',E.neige);f('dur',E.dur);f('doux',E.doux);f('gel',E.gel);f('sale',sale);f('coup',E.coup*(E.doux?.3:1));f('flou',E.flou);f('zoom',E.zoom+.012*Math.sin(t*.55)*E.souffle);gl.uniform3f(U.lum,E.lampe*fl,E.lune,E.amb);gl.uniform2f(U.oeil,E.x+.12*Math.sin(t*.31),E.y+.08*Math.sin(t*.43));const mz=.49-.5/(E.zoom-.012);f('haut',Math.max(-Math.max(0,mz),Math.min(Math.max(0,mz),E.haut)));gl.uniform4f(U.bra,E.b0,E.b1,E.b2,E.bra);f('cass',E.cass);gl.uniform2f(U.foc,E.fx,E.fy);gl.drawArrays(gl.TRIANGLES,0,3)}
const ou=(ix,iy)=>{const w=cv.clientWidth,h=cv.clientHeight,a=w/h/.6;let x=(ix-.5-E.fx)*E.zoom+E.fx,y=(.5-iy-E.fy)*E.zoom+E.fy;if(a<1)x/=a;else y*=a;return[(.5+x)*w,(.5-y)*h]};
return{VARI,bientot:l=>{file=l.filter(n=>tx[n]&&tx[n].t.length<3).slice(0,CAP-4)},dit:v=>{parole=v},ou,init,charge,ordre,libere,get manque(){return manque&&manque.n},a:n=>!!tx[n],montre,vers,image,E,get sale(){return sale},get vue(){return nxt||cur}}})();

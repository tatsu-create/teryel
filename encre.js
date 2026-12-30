// Moteur d'encre : les décors sont stockés en lumières séparées, peintes en direct
const Encre=(()=>{
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D A,B,C,D;uniform float mixe,t,asp,noir,rouge,neige,coup,flou,pxl;uniform vec3 lum;uniform vec2 oeil,foc;uniform vec4 bra;uniform float cass;uniform float zoom,haut,dur,doux,gel,sale;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float L(vec3 c){return dot(c,lum);}
float S(vec2 u,float b){return mix(L(textureLod(A,u,b).rgb),L(textureLod(C,u,b).rgb),mixe);}
void main(){
 vec2 u=v-.5;float a=asp/.6;if(a<1.)u.x*=a;else u.y/=a;u=(u-foc)/zoom+foc;u.y-=haut;u+=coup*vec2(sin(t*91.),cos(t*77.))*.012;u+=.5;u.y=1.-u.y;
 float d=mix(texture(B,u).g,texture(D,u).g,mixe);vec2 w=u+oeil*(d-.45)*.05;
 // seul le contour de Teryel tremble, et seulement les premières secondes (sale)
 if(sale>.01){float mo=mix(texture(B,clamp(w,.002,.998)).b,texture(D,clamp(w,.002,.998)).b,mixe);float og=smoothstep(.28,.42,mo)*(1.-smoothstep(.58,.70,mo)),f=floor(t*5.);w+=og*sale*(vec2(n(w*vec2(26.,34.)+f*7.),n(w*vec2(26.,34.)+f*5.+40.))-.5)*.0055;}
 w=clamp(w,.002,.998);
 vec2 q=w*vec2(720.,1200.);
 float l=pow(clamp(S(w,flou),0.,1.),.62),g=pow(clamp(S(w,5.2),0.,1.),.62);
 float k=clamp(l+.6*(l-g),0.,1.);
 vec2 e=vec2(2.2/720.,2.2/1200.);float ed=abs(S(w+vec2(e.x,0),.6)-S(w-vec2(e.x,0),.6))+abs(S(w+vec2(0,e.y),.6)-S(w-vec2(0,e.y),.6));
 // lavis d'encre : des gris posés par couches, des contours, aucun trait répété (les rayures font mal aux yeux)
 // (chaque image a son propre masque : mélanger les masques abîmerait les visages pendant un fondu)
 vec2 mk=vec2(texture(B,w).b,texture(D,w).b),pq=smoothstep(.62,.92,mk);float pe=mix(pq.x,pq.y,mixe);
 float a0=pow(clamp(S(w,max(.55,flou)),0.,1.),.70),a1=pow(clamp(S(w,3.4),0.,1.),.70),T=clamp(a0+.45*(a0-a1),0.,1.);
 float la=max(pow(clamp(S(w,max(.3,flou-.2)),0.,2.),.90)*1.16-.02,0.);float hl=max(la-.42,0.);la=min(la,.42)+hl/(1.+1.9*hl);// la peau ne brille jamais autant que la neige
 T=mix(T,clamp(la,0.,1.),pe*.9);float co=smoothstep(.13,.42,ed)*step(.06,a1)*(1.-.75*pe);
 float gp=n(q*.62)*.4+n(q*1.35+9.)*.35+n(q*2.6+4.)*.25,eau;{vec2 r1=mat2(.8,.6,-.6,.8)*q,r2=mat2(.6,-.8,.8,.6)*q;eau=n(r1*.0062+5.)*.45+n(r2*.013+r1.yx*.002)*.3+n(r1*.029+n(r2*.02)*1.4)*.17+n(r2*.07)*.08;}T-=.10*smoothstep(.55,1.,T);
 float th=.5+(gp-.5)*1.9,gs=mix(T,smoothstep(th-.42,th+.42,T),.62*(1.-.75*pe));// le grain, quand elle est tout près
 float co5=T*5.+(eau-.5)*.8,f5=fract(co5);T=mix(T,(floor(co5)+smoothstep(.22,.78,f5))/5.,.42*(1.-pe));T*=1.-.13*(1.-smoothstep(.0,.30,abs(f5-.30)))*(1.-pe)*smoothstep(.1,.3,T);
 T*=.94+.12*eau;T+=(gp-.5)*.085*(1.-.6*pe)*smoothstep(.0,.12,T);T=mix(T,gs,sale);
 float ink=clamp(T*(1.-.78*co),0.,1.)*.92*(1.-.12*dur);
 if(neige>0.)for(int i=0;i<4;i++){float f=float(i),s=9.+f*7.;vec2 c=v*vec2(asp,1.)*s+vec2(sin(t*.35+f)*.5+t*.12,t*(1.5+f*.35));vec2 id=floor(c),r=fract(c)-.5;float x=h(id+f*17.);r+=vec2(x-.5,h(id+3.)-.5)*.6;ink=max(ink,.8*neige*step(.62,x)*smoothstep(.10,.07,length(r)));}
 vec3 pa=vec3(.88,.85,.78)*(1.-.12*doux)*(.97+.06*n(q*.9)),en=mix(vec3(.062,.058,.060),vec3(.040,.038,.041),dur);vec3 c=mix(en,pa,ink);
 float m=clamp(mix(texture(B,w).r,texture(D,w).r,mixe)*1.15-.08,0.,1.)*rouge;vec3 rg=vec3(.83,.07,.055)*(.55+.65*k);
 if(bra.w>0.){vec2 ax=normalize(vec2(37.8,-67.9)),pe=vec2(-ax.y,ax.x);float s=dot(q-vec2(494.8,775.1),ax);int id=s>38.9?0:s<-38.9?2:1;float f=id==0?bra.x:id==1?bra.y:bra.z;rg=mix(vec3(.30,.05,.045)*(.5+.6*k),vec3(1.,.16,.12)*(.62+.6*k),f);
  if(id==int(cass)){vec2 r=q-(id==0?vec2(532.7,707.0):id==1?vec2(494.8,775.1):vec2(457.1,842.9));float a=dot(r,ax),z=abs(fract(a/22.)*2.-1.)*13.-6.;rg=mix(en,rg,smoothstep(4.,6.,abs(dot(r,pe)-z)));}}
 c=mix(c,rg,m);
 vec2 z=v-.5;float vi=smoothstep(.95,.35,length(z*vec2(1.05,1.)));c=mix(en,c,vi);
 if(gel>0.){// givre : des cristaux droits qui poussent depuis les bords
  vec2 bo=abs(v-.5)*2.;float d0=pow(pow(bo.x,5.)+pow(bo.y,7.),.18);if(d0>.80-gel*.52){vec2 s=v*vec2(asp,1.)*7.,g0=floor(s);float m1=9.,m2=9.;vec2 id=g0,ct=s;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=g0+vec2(x,y),q=g+vec2(h(g+.31),h(g+7.17));float l=length((q-s)*vec2(1.,.8));if(l<m1){m2=m1;m1=l;id=g;ct=q;}else if(l<m2)m2=l;}
  vec2 r=s-ct;float an=h(id+3.7)*6.283;vec2 u=vec2(cos(an),sin(an));float lo=dot(r,u),la=dot(r,vec2(-u.y,u.x)),br=abs(la);float ne=.25+.5*smoothstep(.15,1.,n(vec2((lo+br*.9)*11.,lo*3.+id.x*5.+id.y*9.)));
  float dd=d0+(h(id+2.3)-.5)*.42+(ne-.5)*.16;float f=smoothstep(1.10-gel*.52,1.20-gel*.46,dd);float ar=smoothstep(.0,.10,m2-m1);c=mix(c,pa*(.20+.62*ne+.18*(1.-ar)),f*(.35+.55*ne+.10*(1.-ar)));}}
 o=vec4(mix(c,en,noir),1.);}`;
let gl,pr,U={},tx={},cv,cur=null,nxt=null;
const E={lampe:.85,lune:.8,amb:.32,rouge:1,noir:1,neige:0,zoom:1.06,coup:0,flou:.4,souffle:1,fx:0,fy:0,haut:0,dur:0,doux:0,gel:0,b0:0,b1:0,b2:0,bra:0,cass:-1,x:0,y:0,tx:0,ty:0};
const cible={};
function init(c){cv=c;gl=c.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl)throw Error('webgl2');
 const s=(t,x)=>{const q=gl.createShader(t);gl.shaderSource(q,x);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q};
 const mk=()=>{pr=gl.createProgram();gl.attachShader(pr,s(gl.VERTEX_SHADER,VS));gl.attachShader(pr,s(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  for(const n of['A','B','C','D','mixe','t','asp','noir','rouge','neige','coup','flou','pxl','lum','oeil','zoom','foc','haut','bra','cass','dur','doux','gel','sale'])U[n]=gl.getUniformLocation(pr,n);['A','B','C','D'].forEach((n,i)=>gl.uniform1i(U[n],i))};mk();
 c.addEventListener('webglcontextlost',e=>e.preventDefault());c.addEventListener('webglcontextrestored',()=>{mk();for(const k in tx)tx[k].forEach(o=>o.t=up(o.im))})}
function up(im){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
const img=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error(u));i.src=u});
// une seule image par nom en mémoire ; libere() rend la mémoire du téléphone entre deux nuits
const att={};const charge=n=>tx[n]?Promise.resolve():att[n]??=Promise.all(['a','b'].map(k=>img(`img/${n}_${k}.jpg`))).then(([a,b])=>{tx[n]=[{im:a,t:up(a)},{im:b,t:up(b)}]}).finally(()=>delete att[n]);
function libere(garde){for(const k in tx)if(!garde.includes(k)&&k!==cur&&k!==nxt){tx[k].forEach(o=>gl.deleteTexture(o.t));delete tx[k]}}
// le grain monte quand elle approche, puis s'en va tout seul : jamais plus de quelques secondes
let sale=0,pres=99;const salit=dt=>{if(E.dur<.5)pres=-1;else if(pres<0&&E.dur>.6)pres=0;if(pres>=0)pres+=dt;const c=E.doux?0:pres>=0&&pres<4.5?1:0;sale+=(c-sale)*Math.min(1,dt*(c?3:.9))};
let mt=0,md=.6;const plan=n=>/^gros/.test(n)?n:n.replace(/\d+$/,'');
function montre(n,duree=.6){if(cur===n&&!nxt)return;if(nxt){cur=nxt}if(!cur){cur=n;return}if(cur===n){nxt=null;return}nxt=n;mt=0;md=Math.max(.01,duree)}
function vers(o,d=1){for(const k in o)cible[k]={a:E[k],b:o[k],t:0,d:Math.max(.001,d)}}
function image(dt,t){for(const k in cible){const c=cible[k];c.t+=dt;const p=Math.min(1,c.t/c.d);E[k]=c.a+(c.b-c.a)*p*p*(3-2*p);if(p>=1)delete cible[k]}
 if(nxt){mt+=dt/md;if(mt>=1){cur=nxt;nxt=null}}E.x+=(E.tx-E.x)*Math.min(1,dt*3);E.y+=(E.ty-E.y)*Math.min(1,dt*3);E.coup=Math.max(0,E.coup-dt*2.6);salit(dt);if(!cur||!tx[cur])return;
 const R=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*R),h=Math.round(cv.clientHeight*R);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);
 const b=(i,x)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x.t)},c=tx[cur],q=tx[nxt]||c;b(0,c[0]);b(1,c[1]);b(2,q[0]);b(3,q[1]);
 const fl=1+.06*Math.sin(t*2.3)*Math.sin(t*.9)+.02*Math.sin(t*5.1),f=(k,x)=>gl.uniform1f(U[k],x);
 // même plan : fondu. Autre plan : on passe par le noir, sinon les visages flottent sur l'image suivante
 const coupe=nxt&&plan(nxt)!=plan(cur);f('mixe',!nxt?0:coupe?+(mt>=.5):mt*mt*(3-2*mt));const nuit=coupe?Math.min(1,(1-Math.abs(2*mt-1))*1.5):0;f('t',t);f('asp',w/h);f('noir',1-(1-E.noir)*(1-nuit*nuit*(3-2*nuit)));f('rouge',E.rouge);f('neige',E.neige);f('dur',E.dur);f('doux',E.doux);f('gel',E.gel);f('sale',sale);f('coup',E.coup*(E.doux?.3:1));f('flou',E.flou);f('pxl',Math.max(0,1200/h-.6));f('zoom',E.zoom+.012*Math.sin(t*.55)*E.souffle);gl.uniform3f(U.lum,E.lampe*fl,E.lune,E.amb);gl.uniform2f(U.oeil,E.x+.12*Math.sin(t*.31),E.y+.08*Math.sin(t*.43));const mz=.49-.5/(E.zoom-.012);f('haut',Math.max(-Math.max(0,mz),Math.min(Math.max(0,mz),E.haut)));gl.uniform4f(U.bra,E.b0,E.b1,E.b2,E.bra);f('cass',E.cass);gl.uniform2f(U.foc,E.fx,E.fy);gl.drawArrays(gl.TRIANGLES,0,3)}
const ou=(ix,iy)=>{const w=cv.clientWidth,h=cv.clientHeight,a=w/h/.6;let x=(ix-.5-E.fx)*E.zoom+E.fx,y=(.5-iy-E.fy)*E.zoom+E.fy;if(a<1)x/=a;else y*=a;return[(.5+x)*w,(.5-y)*h]};
return{ou,init,charge,libere,a:n=>!!tx[n],montre,vers,image,E,get sale(){return sale},get vue(){return nxt||cur}}})();

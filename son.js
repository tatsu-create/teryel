// Son en trois dimensions. Repère : la porte est au nord, le feu au sud, la fenêtre à l'est
const Son=(()=>{
let C,M,dehors,filtre,dedans,bijou,buf={},an;const L={},P=[];
const SONS='vent siffle feu jedda peur pas0 pas1 pas2 pas3 pas4 pas5 coup0 coup1 coup2 frappe grince porte barre loquet griffe sursaut chien ogre gorge coeur clair0 clair1 clair2 fele0 fele1 fele2 rafale eteint givre toit neige court hurle0 hurle1 hurle2 choc os allume acouphene flaire dort grenouilles oiseaux flamme'.split(' ');
const LIEU={porte:[0,0,-2],fen:[2.4,.2,-.4],feu:[0,-.4,2.2],toit:[.6,2.6,.6],mur:[-3.2,.3,.4],maman:[1.1,-.2,1.7],tiziri:[.1,-.2,2.6],jedda:[-1,-.2,1.6],bras:[.2,-.2,-.6]};
const G=(v=1,d)=>{const g=C.createGain();g.gain.value=v;g.connect(d);return g};
function init(){C=new(window.AudioContext||window.webkitAudioContext)();const co=C.createDynamicsCompressor();co.threshold.value=-9;co.ratio.value=8;co.attack.value=.002;co.release.value=.18;an=C.createAnalyser();an.fftSize=2048;M=G(1,co);co.connect(an);an.connect(C.destination);
 filtre=C.createBiquadFilter();filtre.type='lowpass';filtre.frequency.value=1500;filtre.Q.value=.3;filtre.connect(M);dehors=G(1,filtre);dedans=G(1,M);const fb=C.createBiquadFilter();fb.type='lowpass';fb.frequency.value=6000;fb.connect(M);bijou=G(1,fb)}
// De quoi commencer. Les autres sons arrivent pendant qu'on joue, les plus courts d'abord
const DEBUT=SONS.filter(n=>/^(vent|feu|jedda|pas\d|coup\d|frappe|grince|porte|barre|loquet|sursaut|coeur|clair\d|fele\d|neige)$/.test(n)),LONGS=/^(siffle|peur|dort|grenouilles|oiseaux)$/;
const voulu={},prevu={};let suite=null,fini=false;
const reste=()=>suite??=(async()=>{const l=SONS.filter(n=>!DEBUT.includes(n)).sort((a,b)=>LONGS.test(a)-LONGS.test(b)),un=async()=>{while(l.length)await prend([l.shift()],()=>{})};await charge(()=>{});await Promise.all([un(),un()]);fini=true})().catch(e=>{suite=null;throw e});
const charge=f=>prend(DEBUT,f);
async function prend(l,f){await Promise.all(l.map(async n=>{if(buf[n])return f();const lis=async q=>{const r=await fetch(`snd/${n}.mp3${q}`);if(!r.ok)throw Error(n);return r.arrayBuffer()},a=await new Promise((o,k)=>{let n=1,ko=0,z=0;const va=q=>lis(q).then(b=>{clearInterval(z);o(b)},e=>{if(++ko>=n){clearInterval(z);k(e)}});va('');z=setInterval(()=>n<4?va('?'+ ++n):clearInterval(z),15000)});buf[n]=await new Promise((o,k)=>C.decodeAudioData(a,o,k));if(prevu[n])nappe(n,prevu[n]);f()}))}
const place=(p,d)=>{const q=C.createPanner();q.panningModel='HRTF';q.distanceModel='inverse';q.refDistance=1.6;q.rolloffFactor=1.1;pos(q,p);q.connect(d);return q};
const pos=(q,p,t)=>{if(q.positionX){const n=C.currentTime;['X','Y','Z'].forEach((k,i)=>t?q['position'+k].linearRampToValueAtTime(p[i],n+t):q['position'+k].setValueAtTime(p[i],n))}else q.setPosition(...p)};
function joue(n,o={}){if(!C||!buf[n])return{};const s=C.createBufferSource();s.buffer=buf[n];s.playbackRate.value=o.v||1;const bus=o.bus||(o.hors?dehors:dedans),g=G(o.g??1,o.p?place(o.p,bus):bus);s.connect(g);s.start(C.currentTime+(o.d||0),o.a||0);P.push(s);s.onended=()=>{const i=P.indexOf(s);if(i>=0)P.splice(i,1)};return{s,g,stop:(d=.05)=>{g.gain.setTargetAtTime(0,C.currentTime,d/3);try{s.stop(C.currentTime+d*2)}catch{}}}}
// Les cris ne passent pas par le compresseur : ils partent du silence, et leur crête est déjà plafonnée dans le fichier
const cri=(n,doux,g=1)=>joue(n,{bus:an,g:g*(doux?.22:1)});
function nappe(n,o={}){if(L[n])return;if(!buf[n]){prevu[n]=o;return}const s=C.createBufferSource();s.buffer=buf[n];s.loop=true;s.loopStart=.12;s.loopEnd=buf[n].duration-.12;const bus=o.hors?dehors:dedans,g=G(0,o.p?place(o.p,bus):bus);s.connect(g);s.start(0,.12+Math.random()*2);L[n]={s,g};if(voulu[n])niv(n,voulu[n],1)}
const niv=(n,v,d=1)=>{voulu[n]=v;const l=L[n];if(!l)return;const p=l.g.gain,t=C.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v,t+Math.max(.02,d))};
const regarde=v=>{const a={porte:0,dessous:0,fen:Math.PI/2,foyer:Math.PI,dos:Math.PI,fixe:Math.PI,bras:0,cercle:Math.PI,gros:Math.PI,cri:Math.PI,main:Math.PI,brule:Math.PI}[v]??0,l=C.listener,x=Math.sin(a),z=-Math.cos(a),t=C.currentTime+.25;if(l.forwardX){l.forwardX.linearRampToValueAtTime(x,t);l.forwardZ.linearRampToValueAtTime(z,t)}else l.setOrientation(x,0,z,0,1,0)};
// Écouter : la porte devient transparente, la maison se tait
const oreille=on=>{const t=C.currentTime;filtre.frequency.setTargetAtTime(on?9000:1500,t,.12);dehors.gain.setTargetAtTime(on?1.9:1,t,.15);bijou.gain.setTargetAtTime(on?1.5:1,t,.15);dedans.gain.setTargetAtTime(on?.35:1,t,.15)};
// Chaque bracelet étouffe le précédent : sinon sa résonance cache le bracelet fêlé
let der=null;const bracelets=(m,o={})=>{m.forEach((f,i)=>{const d=i*(o.pas||.75),r=joue((f?'fele':'clair')+i%3,{g:.9*(o.g||1),d,p:o.p,bus:o.hors?bijou:dedans}),t=C.currentTime+d;if(i==0&&der)der(t);der=x=>{r.g?.gain.setTargetAtTime(0,x,.03)};if(i<m.length-1)r.g?.gain.setTargetAtTime(0,t+(o.pas||.75)-.12,.03)})};
const bavard=()=>{const a=new Float32Array(2048);an.getFloatTimeDomainData(a);let s=0;for(const x of a)s+=x*x;return 10*Math.log10(s/2048+1e-12)};
const silence=()=>{for(const s of[...P])try{s.stop()}catch{}for(const n in voulu)niv(n,0,.05)};
return{init,charge,reste,joue,cri,nappe,niv,regarde,oreille,bracelets,silence,LIEU,NB:DEBUT.length,bavard,place,pos,get fini(){return fini},get C(){return C}}})();

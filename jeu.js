// Le moteur, et la nuit 1. Les nuits 2 et 3 sont dans nuit2.js et nuit3.js (mêmes fonctions)
const $=i=>document.getElementById(i),E=Encre.E;
const lit=(k,d)=>{try{return JSON.parse(localStorage.getItem('laporte.'+k))??d}catch{return d}},ecrit=(k,v)=>{try{localStorage.setItem('laporte.'+k,JSON.stringify(v))}catch{}};
let lg=lit('langue','en');if(!LANGUES[lg])lg='en';
const O={visuel:lit('visuel',false),vibre:lit('vibre',true),confort:lit('confort',false),doux:lit('doux',false)},T=k=>TEXTES[lg][k]??k;
const vib=m=>{if(O.vibre)try{navigator.vibrate?.(m)}catch{}};
// ---------- langue
const etiq=e=>{const s=e.lastChild;s.textContent=T(e.dataset.k);if(e.dataset.s){const p=document.createElement('small');p.textContent=T(e.dataset.s);s.append(p)}};
let dits={bruit:null,voix:null},boutons=[];
function traduit(){document.documentElement.lang=lg;document.documentElement.dir=lg=='ar'?'rtl':'ltr';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(e.dataset.t));$('men').setAttribute('aria-label',T('pause'));document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',T(e.dataset.a)));$('lgc').textContent=lg.toUpperCase();for(const k in dits)if(dits[k])ecrisDit(k);document.querySelectorAll('#bas [data-k],#bra [data-k],#pad [data-k]').forEach(b=>etiq(b));$('lg2').value=lg;finTexte?.();if(typeof App!='undefined')App.dis()}
for(const i of['lg2']){$(i).innerHTML=Object.entries(LANGUES).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');$(i).onchange=e=>{lg=e.target.value;ecrit('langue',lg);traduit()}}
let finTexte=null;
// ---------- temps du jeu (s'arrête en pause)
let now=0,pause=true,vitesse=1,att=[],run=0,der=0;
const STOP={};
const attends=s=>{const r=run;return new Promise((ok,ko)=>att.push({t:now+s,r,ok,ko}))};
function bat(ms){const dt=Math.min(.1,(ms-der)/1000||0);der=ms;const q=!pause&&Encre.manque;fige(dt,q);if(!pause||!$('acc').hidden){if(!q)now+=dt*vitesse;Encre.image(q?0:pause?dt:dt*Math.min(vitesse,20),ms/1000)}
 const f=att.filter(a=>a.r!==run||a.t<=now);if(f.length){att=att.filter(a=>!f.includes(a));for(const a of f)a.r===run?a.ok():a.ko(STOP)}tient(q?0:dt*vitesse);requestAnimationFrame(bat)}
// Une image n'est pas encore là : le temps s'arrête, rien n'est sauté. Après une seconde, on le dit
let gt=0,gd=0,gk=0,gv=false,gl1=false;
function fige(dt,q){if(!q){if(gv)ecrisDit('voix');gv=false;gt=gd=gk=0;return}gt+=dt;if(gt>.9&&!gv){gv=true;const d=dits.voix;dits.voix={k:'charge'};ecrisDit('voix');dits.voix=d}
 if(!gl1&&gt-gd>1.5){gd=gt;gl1=true;Encre.charge(q,true).catch(()=>{gk++}).finally(()=>{gl1=false})}if(gk>3){gk=0;pret=false;accueil();bouton('echec')}}
const differe=()=>{let ok,ko;const p=new Promise((a,b)=>{ok=a;ko=b});p.catch(()=>{});return{p,ok,ko}};
let cours=[];const attente=()=>{const d=differe();cours.push(d);return d};
const nouveau=()=>{run++;for(const d of cours)d.ko(STOP);cours=[]};
const seul=f=>f().catch(e=>{if(e!==STOP)console.error(e)});
// ---------- sous-titres
function ecrisDit(q){const p=$(q),d=dits[q];p.classList.toggle('v',!!d);if(d){const s=p.firstChild;s.textContent='';p.classList.toggle('elle',!!d.c);if(d.w){const b=document.createElement('b');b.textContent=T(d.w)+' : ';s.append(b)}s.append(T(d.k).replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'))}}
let nd={bruit:0,voix:0};
// Quand on voit son visage, ses lèvres bougent
const LEVRES={j:['gros1','gros7'],m:['gros3','gros4'],t:['gros5','gros6','depart1','depart2']};
function mets(q,k,w,c){nd[q]++;dits[q]=k?{k,w,c}:null;ecrisDit(q);if(q=='voix')Encre.dit(!!k&&!!LEVRES[w]?.includes(Encre.vue))}
const duree=k=>Math.max(1.9,1.1+T(k).length*.058);
async function dire(w,k,plus=0,c){mets('voix',k,w,c);const n=nd.voix;await attends(duree(k)+plus);if(nd.voix===n)mets('voix')}
function bruit(k,d=2.6){mets('bruit',k);const n=nd.bruit;attends(d).then(()=>{if(nd.bruit===n)mets('bruit')},()=>{})}
// ---------- boutons
let tenu=null;
function tient(dt){if(!tenu)return;if(pause){return}tenu.t+=dt;if(tenu.b.duree){const p=Math.min(1,tenu.t/tenu.b.duree);tenu.el.firstChild.style.transform=`scaleX(${p})`;if(p>=1){const b=tenu.b;lache(true);b.f()}}}
function lache(fini){if(!tenu)return;const{b,el}=tenu;tenu=null;el.classList.remove('on');el.firstChild.style.transform='';b.fin?.(fini)}
function actions(l){lache();boutons=l;$('act').replaceChildren(...l.map(b=>{const e=document.createElement('button');e.className='b'+(b.r?' r':'')+(b.l?' l':'');e.dataset.k=b.k;if(b.s)e.dataset.s=b.s;e.innerHTML='<i></i><span></span>';etiq(e);e.disabled=!!b.off;
 if(b.tenir){const d=ev=>{if(ev.type=='keydown'&&(ev.repeat||!/^( |Enter)$/.test(ev.key)))return;ev.preventDefault();if(pause||tenu)return;tenu={b,el:e,t:0};if(!b.duree)e.classList.add('on');b.debut?.()};e.addEventListener('pointerdown',ev=>{try{e.setPointerCapture(ev.pointerId)}catch{}d(ev)});e.addEventListener('keydown',d);for(const k of['pointerup','pointercancel','lostpointercapture','keyup','blur'])e.addEventListener(k,()=>tenu?.el===e&&lache());e.addEventListener('contextmenu',v=>v.preventDefault())}
 else e.onclick=()=>{if(!pause)b.f()};return e}))}
// Un choix : le temps qui reste se voit. Ne rien dire est aussi une réponse
async function choix(l,sec=14){const f=attente();actions(l.map(b=>({l:1,...b,f:()=>f.ok(b.v)})));const z=document.createElement('div'),i=document.createElement('i');z.id='tps';z.append(i);$('act').prepend(z);
 seul(async()=>{const t=now;while(z.isConnected){await attends(.1);const u=(now-t)/sec;i.style.transform=`scaleX(${Math.max(0,1-u)})`;if(u>=1)return f.ok(null)}});const v=await f.p;actions([]);return v}
// ---------- lieux
let S={},libre=false;
const LUM={cercle:{lampe:.74,lune:.35,amb:.14},gros:{lampe:1,lune:.34,amb:.22},cri:{lampe:.7,lune:.35,amb:.2},main:{lampe:.8,lune:.6,amb:.25},brule:{lampe:.95,lune:.3,amb:.2},dos:{lampe:.5,lune:.5,amb:.08},fixe:{lampe:.74,lune:.35,amb:.14},chene:{lampe:1.9,lune:.7,amb:2.6},porte:{lampe:.85,lune:.75,amb:.22},foyer:{lampe:.72,lune:.35,amb:.14},fen:{lampe:.4,lune:.62,amb:0},dessous:{lampe:.45,lune:.95,amb:.3},bras:{lampe:.75,lune:.3,amb:.22},tresse:{lampe:.8,lune:.3,amb:.25},bols:{lampe:.85,lune:.4,amb:.25},depart:{lampe:.85,lune:.62,amb:.24},ouvert:{lampe:.8,lune:.62,amb:.2}};
function va(n,d=.6){const z=n.replace(/\d+[cpe]?$/,''),l={...LUM[z]||LUM.porte};if(S.noir){const d=nuit==2;l.lampe*=d?.24:.22;l.lune*=1.05;l.amb*=d?1.9:1.5}if(S.jour){l.lampe=.5;l.lune=.9;l.amb=2.3}if(S.ete)l.lune*=.6;l.lampe*=(S.br??1)*[1,.78,.6][S.err||0];if(S.err)l.gel=Math.max(S.gel||0,[0,.16,.28][S.err]);l.neige=/fen|ouvert|traces|depart/.test(z)&&!S.ete?(S.jour?.3:.6):0;l.flou=.4;l.haut=0;Encre.vers({dur:z=='fen'&&S.fen?Math.max(S.du||0,.95):S.du||0},z=='fen'&&S.fen?.25:d);Encre.montre(n,d);Encre.vers(l,d);Son.regarde(z)}
const foyer=()=>'foyer'+((S.jedda?1:0)|(S.maman?2:0)|(S.tiziri?4:0))+(S.noir?'e':'');
// moment rare : au plus un par nuit, une nuit sur huit environ. Il ne change jamais un indice
const rare=k=>S.rare==k&&S.raOn;
const fenetre=()=>'fen'+(S.fen||(rare('main')?4:rare('chien')?5:0));
// Traits durs : la gravure redevient noire et blanche quand il approche
const dur=(v,d=2)=>{S.du=v;Encre.vers({dur:v},d)};
// Pour le bilan du matin : les fois où il t'a regardée, et celles où tu l'as vu
const note=(l,k)=>{(S[l]??=[]).includes(k)||S[l].push(k)},regarde=k=>note('reg',k),apercu=k=>note('vus',k);
const quitte=(n,d=.6)=>(async()=>{Encre.vers({noir:1},d);await attends(d+.1);va(n,.01);Encre.vers({noir:0},1.2);await attends(1)})();
function lieux(on,ici='porte'){libre=on;S.ici=ici;$('lieu').replaceChildren(...(on?['fen','porte','feu']:[]).map(k=>{const e=document.createElement('button');e.className='b'+(k==ici?' on':'');e.dataset.k=k;e.innerHTML='<i></i><span></span>';e.lastChild.textContent=T(k);e.onclick=()=>{if(pause)return;S.ici=k;voir();document.querySelectorAll('#lieu .b').forEach(b=>b.classList.toggle('on',b.dataset.k==k));S.vu?.(k)};return e}));if(on)voir()}
const voir=()=>{if(S.ici=='fen'&&S.fen)apercu('fen'+S.fen);va(S.ici=='porte'?(rare('jarre')?'porte4':'porte0'):S.ici=='feu'?foyer():fenetre(),.5)};
// ---------- sons composés
const P=Son.LIEU;
const ambiance=(o,d=2)=>{for(const k in o)Son.niv(k,k=='feu'?o[k]*[1,.75,.55][S.err||0]:o[k],d)};
const CALME={vent:.36,siffle:.3,feu:.75,jedda:.6,peur:0};
async function pas(n,o={}){for(let i=0;i<n;i++){const u=i/(n-1||1),a=(o.de||[0,0,-14]),b=(o.a||[0,0,-2.2]),p=o.tour?[Math.sin(o.tour[0]+(o.tour[1]-o.tour[0])*u)*5.5,-.6,-Math.cos(o.tour[0]+(o.tour[1]-o.tour[0])*u)*5.5]:a.map((x,k)=>x+(b[k]-x)*u);Son.joue('pas'+(i*5+(i>>1))%6,{hors:1,p,g:(o.g||1.5)*(.85+Math.random()*.3),v:(o.v||1)*(.95+Math.random()*.1)});await attends((o.dt||.62)*(.92+Math.random()*.16))}}
async function coups(n,o={}){bruit('s_coup',2);for(let i=0;i<n;i++){Son.joue(o.fort?'frappe':'coup'+i%3,{p:P.porte,g:o.g||.9,v:(o.v||1)*(.97+Math.random()*.06)});if(o.fort){E.coup=.7;vib(60)}await attends(o.dt||.42)}}
// On voit toujours combien de bracelets sonnent, et quand. L'option montre aussi lequel est fêlé
function tinte(m,o={}){const e=o.pas||.75;Son.bracelets(m,{p:P.porte,hors:1,g:1.5,...o});if(o.muet)return;const a=$('ann');a.innerHTML=m.map((_,i)=>`<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="22"/><text x="27" y="34">${i+1}</text></svg>`).join('');a.classList.add('v');const n=++tn;m.forEach((f,i)=>attends(.02+i*e).then(()=>{if(n==tn)a.children[i]?.setAttribute('class',f&&O.visuel?'f':'c')},()=>{}));attends(m.length*e+1.6).then(()=>n==tn&&a.classList.remove('v'),()=>{})}
let tn=0;
let batt=0;function coeur(v){batt=v}
(async()=>{let p=0;setInterval(()=>{if(pause||!batt)return;const t=performance.now();if(t-p>60000/(62+58*batt)){p=t;Son.joue('coeur',{g:.05+.42*batt*batt});if(batt>.5)vib(22)}},40)})();
// ---------- une visite
async function visite(v){dur(v.du??.6,1.2);let prem=true;const pr=k=>{if(prem){prem=false;(S.hab??={})[k]=(S.hab[k]||0)+1}};
 const f=attente();let motif=v.motif,dem=0,bas=false,ecoute=false;
 const dit=async()=>{if(v.mots)await dire('x',v.mots,0,v.elle)};const frapper=i=>v.signe?frappe(v.signe,{p:P.porte,g:v.gk||.9,v:v.vk}):coups(v.coups||3,{fort:v.fort&&i>1,v:v.vk,g:v.gk,dt:v.dt});
 let clos=false;const menu=()=>{if(clos)return;bas=false;va(S.retour||'porte1',.35);Encre.vers({haut:-.07,zoom:1.17},.7);actions([
  {k:'ecouter',tenir:1,debut:()=>{pr('ecouter');ecoute=true;Son.oreille(true);Encre.vers({flou:2.2,zoom:1.32},.8);coeur(.35);if(v.souffle){const s=Son.joue('peur',{hors:1,p:P.porte,g:.8,v:v.souffle,a:.3});S.son=s;bruit('s_souffle',3)}},fin:()=>{ecoute=false;Son.oreille(false);S.son?.stop?.(.2);Encre.vers({flou:.4,zoom:1.17},.5);coeur(v.peur||0)}},
  {k:'demander',f:async()=>{pr('demander');dem++;if(!motif){bruit('s_rien');Encre.vers({lampe:.6},.5);await attends(2.2);if(clos)return;if(v.rien)await dire('x',v.rien);else dit();return}if(dem>4){mets('voix','assez');attends(2).then(()=>mets('voix'),()=>{});return}bruit(v.nom||'s_trois',2.6);tinte(motif,{pas:v.pas})}},
  {k:'dessous',f:async()=>{pr('dessous');if(!v.dessous){mets('voix','neige');const n=nd.voix;attends(3).then(()=>nd.voix===n&&mets('voix'),()=>{});return}bas=true;va(v.dessous,.35);actions([{k:'relever',f:menu}]);if(v.vois)attends(.7).then(()=>bas&&!clos&&dire(null,v.vois,.6)).catch(()=>{});if(v.oeil){coeur(.8);const r=run;await attends(3.1);if(!bas)return;fait();Encre.montre('dessous3',.02);Son.cri('choc',O.doux,.8);cogne(1,[30,40,160]);apercu('oeil');dur(1,.1);await attends(1.5);if(bas)menu()}}},
  {k:'ouvrir',tenir:1,duree:2.4,debut:()=>{S.bar=Son.joue('barre',{p:P.bras,g:.8,v:.8});coeur(1);dur(.95,2.2);Encre.vers({zoom:1.42},2.4)},fin:ok=>{if(!ok){S.bar?.stop?.(.05);coeur(v.peur||0);dur(v.du??.6,.6);Encre.vers({zoom:1.17},.4)}},f:()=>f.ok('ouvert')},
  {k:'taire',r:1,f:()=>f.ok('refus')}].filter(b=>!v.sans?.includes(b.k)).map(b=>b.k==perdu()?{...b,off:1}:b).concat((v.plus||[]).map(b=>({k:b.k,f:()=>b.f?b.f():f.ok(b.k)}))))};
 v.prend?.(menu);menu();
 seul(async()=>{const r=v.tours||4;for(let i=0;i<r&&!clos;i++){if(v.signe){await frapper(i);if(clos)return;await attends(.6);if(clos)return}if(v.mots&&!bas){await dit();if(clos)return}if(!v.signe)await frapper(i);if(clos)return;if(motif&&!v.discret){await attends(.8);if(clos)return;bruit(v.nom||'s_trois',2.6);tinte(motif,{pas:v.pas})}else if(!v.mots&&!v.signe&&i==0)await dire(null,'t0');await attends(v.pause||7);if(clos)return}if(!clos)f.ok('refus')});
 const c=await f.p;clos=true;sn++;$('sig').classList.remove('v');actions([]);dur(0,1.8);mets('voix');Son.oreille(false);S.son?.stop?.(.1);Encre.vers({flou:.4,zoom:1.06},.3);return c}
async function ouvre(n,lent){Son.joue('loquet',{p:P.bras});await attends(.35);Son.joue(lent?'grince':'porte',{p:P.porte,g:.9});va(n,.9);Son.niv('vent',1.1,.6)}
async function ferme(){Son.joue('porte',{p:P.porte,g:.7,v:1.25,a:.2});await attends(.5);Son.joue('barre',{p:P.bras,g:.8});Son.niv('vent',CALME.vent,.8)}
const cil=async(n,o)=>{E.noir=1;Encre.montre(n,.01);Object.assign(E,o);await attends(.14);E.noir=0};
// ---------- le signe : un rythme frappé, gardé comme une liste d'intervalles
let sn=0;const cumul=s=>s.reduce((a,d)=>[...a,a[a.length-1]+d],[0]);
function sigle(s,vide){const c=vide?[]:cumul(s),L=Math.max(2.2,c[c.length-1]||0);$('sig').innerHTML=c.map(x=>`<i style="left:${(x/L*100).toFixed(1)}%"></i>`).join('');$('sig').classList.add('v')}
async function frappe(s,o={}){const n=++sn,z=$('sig'),c=cumul(s);bruit(o.nom||'s_coup',2.4);if(!o.muet)sigle(s);for(let i=0;i<c.length;i++){if(i)await attends(s[i-1]*(o.lent||1));if(n!=sn)return;Son.joue('coup'+i%3,{p:o.p||P.porte,g:(o.g||.9)*(.93+Math.random()*.14),v:(o.v||1)*(.98+Math.random()*.04),hors:o.hors});if(!o.muet)z.children[i]?.classList.add('c')}attends(1.8).then(()=>{if(n==sn)z.classList.remove('v')},()=>{})}
const pareil=(a,b)=>{if(a.length!=b.length)return false;const x=a.reduce((p,c)=>p+c),y=b.reduce((p,c)=>p+c);return a.length<2?Math.max(x/y,y/x)<1.8:a.every((d,i)=>Math.abs(d/x-b[i]/y)<.13)};
async function saisie(){const z=$('pad'),f=attente();let t=[];sn++;sigle([],true);z.hidden=false;const iv=()=>t.slice(1).map((x,i)=>Math.min(1.4,Math.max(.12,x-t[i])));
 const tape=e=>{if(e.type=='keydown'&&(e.repeat||!/^( |Enter)$/.test(e.key)))return;e.preventDefault();if(pause||t.length>5||(t.length&&now-t[t.length-1]<.09))return;t.push(now);Son.joue('coup'+t.length%3,{p:P.bras,g:.75});vib(18);sigle(iv());[...$('sig').children].forEach(i=>i.classList.add('c'));z.classList.add('on');attends(.1).then(()=>z.classList.remove('on'),()=>{})};
 z.addEventListener('pointerdown',tape);z.addEventListener('keydown',tape);
 seul(async()=>{for(;;){await attends(.05);const d=now-(t[t.length-1]??now);if((t.length>5&&d>.5)||(t.length>1&&d>1.5))return f.ok();if(t.length==1&&d>3){t=[];sigle([],true)}}});
 try{await f.p}finally{z.hidden=true;z.removeEventListener('pointerdown',tape);z.removeEventListener('keydown',tape);$('sig').classList.remove('v')}return iv()}
// ---------- la leçon : on voit, on touche et on entend chaque bracelet
const CTR=[[0.3888, 0.7297], [0.477, 0.7224], [0.5626, 0.7154]];
async function lecon(m,f){const z=$('bra');let montre=true,test=false,seq=0,fin=false;
 z.innerHTML=[0,1,2].map(i=>`<button data-b="${i}" aria-label="${i+1}"><b>${i+1}</b><span></span></button>`).join('');const B=[...z.children];
 const place=()=>B.forEach((b,i)=>{const[x,y]=Encre.ou(...CTR[i]);b.style.left=x-32+'px';b.style.top=y-150+'px'});
 const mots=()=>{B.forEach((b,i)=>{const s=b.lastChild;s.dataset.k=m[i]?'s_fele':'s_clair';s.textContent=T(s.dataset.k);b.classList.toggle('fe',montre&&!!m[i]&&b.classList.contains('fe'));if(!montre)b.classList.remove('dit')});place()};
 const un=i=>{Son.bracelets([m[i]],{p:P.bras,g:1});const n=++seq;for(let k=0;k<3;k++)E['b'+k]=k==i?1:0;B.forEach((b,k)=>{b.classList.toggle('on',k==i);b.classList.toggle('dit',k==i&&montre)});if(montre&&m[i]){E.cass=i;B[i].classList.add('fe');E.coup=.45;vib([25,30,25,30,25])}attends(1.15).then(()=>{if(n==seq){Encre.vers({b0:.35,b1:.35,b2:.35},.2);B.forEach(b=>b.classList.remove('on'))}},()=>{})};
 let tour=0;const tout=async()=>{const n=++tour;for(let i=0;i<3&&n==tour;i++){un(i);await attends(1.15)}};
 const q=()=>{tour++;montre=false;test=true;E.cass=-1;mots();actions([{k:'secouer',f:()=>seul(tout)}]);mets('voix','quel','j')};
 const apprend=()=>{montre=true;test=false;mots();actions([{k:'secouer',f:()=>seul(tout)},{k:'retenu',r:1,f:q}])};
 B.forEach((b,i)=>b.onclick=()=>{if(pause||!pret2)return;tour++;if(!test)return un(i);if(fin)return;if(m[i]){fin=montre=true;un(i);f.ok()}else{un(i);mets('voix','non','j');attends(1.5).then(()=>{if(fin)return;apprend();seul(tout)},()=>{})}});let pret2=false;
 z.hidden=false;try{place();E.bra=1;E.b0=E.b1=E.b2=.35;mots();mets('voix','p4','j');await attends(1.6);await tout();await attends(.3);pret2=true;mets('voix','touche');apprend();addEventListener('resize',place);await f.p;actions([]);await attends(1.2);await dire('j','oui')}finally{removeEventListener('resize',place);z.hidden=true;E.bra=0}}
// ---------- la nuit
// À voix haute, dehors, on t'entend. Tout bas, une seule personne le sait
// Tendre l'oreille pendant qu'il se passe quelque chose dehors
const tendre=(l=[])=>actions([{k:'ecouter',tenir:1,debut:()=>{Son.oreille(true);Encre.vers({flou:1.8},.5)},fin:()=>{Son.oreille(false);Encre.vers({flou:.4},.4)}},...l]);
// Remettre du bois, une fois. Sans geste, la nuit continue
async function nourrir(d=8){mets('voix','froid');const f=attente();actions([{k:'bois',f:()=>f.ok()}]);attends(d).then(()=>f.ok(),()=>{});await f.p;actions([]);mets('voix');Son.joue('barre',{p:P.feu,g:.5,v:1.5});Son.niv('feu',.9,.5);Encre.vers({lampe:.95},.6);await attends(1.4)}
const dehorsEcoute=async()=>{Son.joue('neige',{p:[-2,0,-3],hors:1,g:1.3,v:.8});dur(.45,.6);bruit('entendu',3.2);await attends(2.6);dur(0,1.5)};
const vrais=()=>[0,1,2].map(i=>i==S.fele),mot=()=>'mot'+(S.motn||0);
const plan=async(n,z=1.12)=>{va(n,.5);Encre.vers({zoom:1.06},.5);await attends(.55);Encre.vers({zoom:z},9)};
// La tresse : un doigt à gauche, un doigt à droite
async function tresse(n,k0){let k=k0,cote=0,x0=null;const f=attente(),fin=k0+n,passe=d=>{if(pause||(cote&&d==cote)||k>=fin)return;cote=d;k++;Son.joue('neige',{p:[d*.4,-.2,-.5],g:.22,v:1.5});Encre.vers({fx:d*.12,zoom:1.13},.25);va('tresse'+Math.min(4,k>>1),.3);if(k>=fin)f.ok()};
 const bas=e=>{x0=e.clientX},bouge=e=>{if(x0===null)return;const d=e.clientX-x0;if(Math.abs(d)>34){passe(Math.sign(d));x0=e.clientX}},haut=()=>{x0=null};
 cv.addEventListener('pointerdown',bas);addEventListener('pointermove',bouge);addEventListener('pointerup',haut);addEventListener('pointercancel',haut);actions([{k:'gauche',f:()=>passe(-1)},{k:'droite',f:()=>passe(1)}]);$('act').style.direction='ltr';
 attends(16).then(()=>f.ok(),()=>{});try{await f.p}finally{cv.removeEventListener('pointerdown',bas);removeEventListener('pointermove',bouge);removeEventListener('pointerup',haut);removeEventListener('pointercancel',haut);$('act').style.direction='';actions([])}Encre.vers({fx:0},.5)}
const CH=[
// 0. On rit, on tresse. Et on frappe
async function veillee(){S.jedda=S.tiziri=true;ambiance(CALME,2);va('tresse0',.01);Encre.vers({noir:0,zoom:1.12},1.6);await attends(1.2);mets('voix','g_tresse');await tresse(2,0);mets('voix');dire('t','v1a').catch(()=>{});await tresse(2,2);await attends(1.4);
 await plan('gros1');await dire('j','v1b');await plan('gros8');await dire('t','v1c',.3);await plan('gros1');await dire('j','v1d',.2);va('tresse2',.5);await attends(.5);await tresse(3,4);
 // les rires s'arrêtent
 Son.niv('jedda',0,.1);Son.niv('feu',.35,.3);va('porte1',.3);coups(2,{g:1.1}).catch(()=>{});coeur(.3);await attends(1.9);await plan('gros9');await attends(.9);await plan('gros1');await dire('j','p1a',.2);await dire('j','p1b',.2);coeur(0);
 attends(13).then(()=>S.lec&&dire('j','p1c')).catch(()=>{});S.lec=1;const r=await visite({du:.15,coups:2,motif:[0,0],nom:'s_deux',pas:.75,tours:3,pause:5.5,g:.7,souffle:.95,sans:['dessous','taire']});S.lec=0;if(r!='ouvert')await dire('j','p1c');
 S.maman=true;await ouvre('ouvert1');await attends(.5);await dire('m','p1d',.2);Encre.vers({noir:1},.4);await attends(.5);await ferme()},
// 1. Les trois bracelets, puis le bol de papa
async function bracelets(){S.jedda=S.tiziri=S.maman=true;ambiance(CALME,1);dur(0,.5);va('gros5',.01);Encre.vers({noir:0,zoom:1.1},1);await attends(.7);await dire('t','b1a',.2);const m=vrais(),f=attente();E.cass=-1;E.bra=0;va('bras0',.7);await attends(.36);E.fx=-.046;E.fy=-.34;E.zoom=1.5;Encre.vers({zoom:2,b0:1,b1:1,b2:1},.8);await attends(.9);await lecon(m,f);E.cass=-1;Encre.vers({noir:1},.3);await attends(.35);E.fx=E.fy=0;va('gros5',.01);Encre.vers({noir:0,zoom:1.06},.4);
 await plan('gros5');await dire('t','b1b');await plan('gros1');await attends(.5);Son.niv('jedda',0,.05);await dire('j','b1c',.6);await dire(null,'b1d',.4);Son.niv('jedda',.6,2);
 await plan('bols1',1.2);await dire(null,'pa0');const c=await choix([{k:'pa_h',s:'haute',v:'h'},{k:'pa_b',s:'basse',v:'b'}]);S.papa=c;
 if(c=='h'){await dire('toi','pa_h');await plan('gros3');await attends(.5);await dire('m','pa1',.3);await plan('gros8');await dire('t','pa2');va('bras0',.5);await attends(.5);tinte(m,{p:P.tiziri,hors:0,g:1});await attends(3);va('porte2',.6);await attends(.5);await dehorsEcoute()}
 else if(c=='b'){await dire('toi','pa_b');await plan('gros3');await attends(.4);await dire('m','pa3',.3);await plan('gros9');await dire('t','pa4',.2)}
 else{va('bols2',.6);Son.joue('coup2',{p:P.bras,g:.12,v:1.6});await dire(null,'pa5',.3)}},
// 2. Trois coups, et personne
async function personne(){S.jedda=S.tiziri=S.maman=true;ambiance(CALME,1);va('foyer8',.5);Encre.vers({noir:0},.5);await attends(1.2);va('porte1',.35);await coups(3,{dt:.8,g:1.1});ambiance({jedda:0,feu:.4},.4);coeur(.25);await plan('gros3');await dire('m','v2a');await plan('gros1');await dire('j','v2b');
 const r=await visite({du:.45,coups:3,dt:.8,tours:2,pause:5,sans:['dessous'],peur:.25});
 if(r=='ouvert'){S.ouvert2=true;await ouvre('ouvert14');await attends(1.4);await dire(null,'v2c',.4);Son.joue('rafale',{g:.9});Son.joue('eteint',{p:P.feu,g:.7});ambiance({feu:.12},.4);E.coup=.3;Encre.vers({lampe:.2},.6);await attends(1.6);Encre.vers({noir:1},.3);await attends(.4);await ferme()}
 else{va('porte0',.5);await attends(.6);bruit('s_loin');await pas(4,{de:[0,0,-2.5],a:[-3,0,-11],dt:.6})}
 regarde('fen');va('fen0',.5);Encre.vers({noir:0,zoom:1.12},.6);await attends(.8);await dire(null,'v2d',.4);coeur(0)},
// 3. Maman sort. Puis Tiziri. Le châle, et le mot
async function depart(){S.jedda=S.tiziri=true;S.maman=true;ambiance(CALME,1);dur(0,.5);va('gros3',.4);Encre.vers({noir:0,zoom:1.1},.5);await attends(.6);await dire('m','d1a');await ouvre('ouvert5');await attends(1.6);S.maman=false;Encre.vers({noir:1},.4);await attends(.5);await ferme();
 S.br=S.ouvert2?.4:.6;va('foyer5',.01);Encre.vers({noir:0},.8);await attends(.8);Son.niv('feu',.3,.5);const n=S.ouvert2?3:2;mets('voix','froid');for(let i=0;i<n;i++){const f=attente();actions([{k:'bois',f:()=>f.ok()}]);attends(8).then(()=>f.ok(),()=>{});await f.p;actions([]);Son.joue('barre',{p:P.feu,g:.5,v:1.5});S.br=Math.min(1,S.br+.22);Encre.vers({lampe:LUM.foyer.lampe*S.br},.6);Son.niv('feu',.4+.3*i,.6);await attends(.7)}S.br=1;mets('voix');
 await plan('gros9');await dire('t','d1b');await ouvre('depart1');Son.niv('vent',.6,.5);await attends(.5);await dire('t','d1c',.2);await dire('j','ch_q');
 S.chale=await choix([{k:'ch_oui',v:1},{k:'ch_non',v:0}])==1;if(S.chale){Son.joue('neige',{p:P.bras,g:.3,v:1.4});va('depart2',.5);await attends(.6)}await dire('t',S.chale?'ch_1':'ch_2',.2);
 await dire('t','mo_q');S.motn=await choix([0,1,2].map(i=>({k:'mot'+i,v:i})))??Math.floor(Math.random()*3);mets('voix',mot(),'toi');S.mot=await choix([{k:'mo_h',v:'h'},{k:'mo_b',v:'b'}])||'b';mets('voix');
 if(S.mot=='h'){await dire('toi',mot(),.3);await plan('gros1');await dire('j','mo_h1');va('porte2',.5);await attends(.4);await dehorsEcoute()}else await dire('t','mo_b1',.2);
 Encre.vers({noir:1},.4);await attends(.5);S.tiziri=false;await ferme();va('porte0',.01);Encre.vers({noir:0},.5);await attends(.6);bruit('s_trois',3);tinte(vrais(),{g:1.5});await attends(3.4);bruit('s_loin');await pas(6,{de:[0,0,-2.5],a:[-3,0,-13],dt:.42})},
// 4. La garde : nourrir le feu, surveiller la vitre. Et Jedda murmure
async function guet(){S.jedda=true;ambiance(CALME,1);let feu=.8,fini=false,occ=false,mur=false,jo=0,t1=0;S.br=.9;S.raOn=true;lieux(true,'feu');Encre.vers({noir:0},.8);
 const maj=()=>{if(!occ)actions([...(S.ici=='feu'?[{k:'bois',r:feu<.35,f:()=>{if(now-t1<.5)return;t1=now;feu=Math.min(1,feu+.34);Son.joue('barre',{p:P.feu,g:.5,v:1.4});maj()}}]:[]),...(mur&&!S.ouiza?[{k:'approcher',f:()=>seul(approche)}]:[])])};
 // chaque fois que tu détournes les yeux, elle est plus près
 let st=1,la=false,dv=0;S.vu=k=>{if(k=='fen'){if(S.fen){la=true;if(dv<S.fen){dv=S.fen;coeur(.3*dv);dire(null,'loin'+dv).catch(()=>{})}}}else if(la){la=false;st++;S.fen=st==2?2:0;coeur(0)}maj()};
 // Le secret de Jedda : garder le doigt posé, et laisser le feu baisser
 const approche=async()=>{if(occ)return;occ=true;actions([]);lieux(false);await plan('gros2',1.25);const f=attente();let tenu=false,vu=-1;const l=['jo1','jo2','jo3'];actions([{k:'jo_e',tenir:1,debut:()=>{tenu=true},fin:()=>{tenu=false}},{k:'revenir',f:()=>f.ok()}]);Son.niv('jedda',.2,.5);
  seul(async()=>{let r=1;for(;;){await attends(.1);if(!occ)return;if(tenu)jo+=.1;const i=Math.floor(jo/3.2);if(tenu&&i!=vu&&i<3){vu=i;mets('voix',l[i],'j')}if(jo>=9.6){S.ouiza=true;return f.ok()}}});
  await f.p;mets('voix');occ=false;Son.niv('jedda',.6,1);S.ici='feu';lieux(true,'feu');maj()};
 seul(async()=>{let bas=false;while(!fini){await attends(.25);feu=Math.max(0,feu-.25/(S.chale?19:30));S.br=.35+.65*Math.sqrt(feu);S.gel=feu<=0?Math.min(.45,(S.gel||0)+.012):Math.max(0,(S.gel||0)-.03);Encre.vers({gel:Math.max(S.gel,[0,.16,.28][S.err||0]),...(S.ici=='feu'&&!occ?{lampe:LUM.foyer.lampe*S.br*[1,.78,.6][S.err||0]}:{})},.25);Son.niv('feu',.15+.65*feu,.25);if(feu<.35&&!bas){bas=true;if(!occ){dire(null,'froid').catch(()=>{});maj()}}if(feu>.5)bas=false}});
 maj();await dire(null,S.mot=='h'?'ga_h':'garde');await attends(3);S.fen=1;regarde('fen1');if(S.ici=='fen'){voir();S.vu('fen')}bruit('s_pas',3);await pas(4,{de:[4,0,-14],a:[2,0,-8],dt:.8,v:.8});mur=true;maj();Son.niv('jedda',.95,1);await attends(7);bruit('s_chien',3);Son.joue('chien',{hors:1,p:[9,0,-12],g:2.2});await attends(9);
 bruit('s_tour',4);await pas(8,{tour:[-2.2,1.9],v:.8,g:1.6,dt:.8});await attends(6);while(occ)await attends(.3);fini=true;S.vu=null;S.fen=0;S.raOn=false;S.br=1;S.gel=0;actions([]);mets('voix');lieux(false);coeur(0);Encre.vers({gel:[0,.16,.28][S.err||0]},2)},
// 5. Maman, la vraie
async function mere(){S.jedda=true;ambiance(CALME,1);va('porte0',.5);Encre.vers({noir:0},.6);bruit('s_pas');await pas(7,{dt:.5});const r=await visite({du:.35,coups:2,motif:[0,0],nom:'s_deux',dessous:'dessous1',pas:.75,tours:3,pause:6.5,g:.7,souffle:.95});S.maman=true;
 if(r=='ouvert'){await ouvre('ouvert1');await dire(null,'m0');await dire('m','m1',.2);Encre.vers({noir:1},.4);await attends(.5);await ferme()}else{Encre.vers({noir:1},.5);await attends(.7);await ferme();va('gros3',.01);Encre.vers({noir:0},.8);await dire(null,'m4');await dire('m','m1');Encre.vers({noir:1},.3);await attends(.4)}
 va('bols1',.01);Encre.vers({noir:0,zoom:1.15},.8);await attends(.6);await dire(null,'m1b',.2);await plan('gros3');await dire('m','m2')},
// 6. Le chien se tait, et les couleurs s'en vont. Le seul long silence de la nuit
async function approche(){S.jedda=S.maman=true;ambiance(CALME,.8);dur(0,.5);S.fen=2;regarde('fen2');lieux(true,'feu');Encre.vers({noir:0},.8);await attends(2.5);const c=Son.joue('chien',{hors:1,p:[6,0,-9],g:2.6});bruit('s_chien',2);await attends(2.35);c.stop?.(.02);mets('bruit');await attends(.4);bruit('s_net',3);Son.niv('siffle',0,.6);Son.niv('vent',.12,3);await attends(2.2);
 bruit('s_tour',4);coeur(.25);dur(.7,8);await pas(9,{tour:[-2.2,1.2],v:.72,g:2,dt:.85});S.fen=0;if(S.ici=='fen')voir();Son.niv('feu',.25,2);await pas(4,{tour:[1.2,.05],v:.70,g:2.3,dt:.95});ambiance({vent:0,feu:0,jedda:0},.9);coeur(0);dur(1,3);bruit('s_silence',3);await attends(5)},
// 7. Elle dit une phrase que tu as dite
async function ogre(){S.jedda=S.maman=true;lieux(false);ambiance({vent:0,siffle:0,feu:0,jedda:0,peur:.12},2);dur(1,.6);regarde('porte');va('porte2',.5);Encre.vers({noir:0},.5);await attends(1.6);coeur(.35);
 const k=S.papa=='h'?'op':S.mot=='h'?mot():'o0';await dire('x',k,1,1);await dire(null,k=='o0'?'o_rien':'o_tes',.3);
 S.retour='porte2';const r=await visite({du:1,mots:k,elle:1,coups:3,vk:.8,gk:1.1,dt:.95,dessous:'dessous2',oeil:arme('oeil'),souffle:.62,pause:5.5,tours:2,peur:.4});S.retour=null;if(r=='ouvert')await mort('i_rien');
 dur(1,.5);va('porte3',.6);coeur(.8);mets('voix',S.papa=='h'?'mp':'m5','m');const f=attente();let tenuT=0,fini=false,mal=false;
 S.ret=false;actions([{k:'retenir',tenir:1,r:1,debut:()=>{S.ret=true},fin:()=>{S.ret=false}}]);
 seul(async()=>{let i=0;while(!fini){await coups(2,{fort:1,dt:mal?.38:.55,g:1});if(i++==1)mets('voix',k,'x',1);await attends(mal?.5:.9)}});
 seul(async()=>{let lib=0;while(!fini){await attends(.1);mal=!S.ret&&lib>1.6;if(S.ret){tenuT+=.1;Encre.vers({zoom:1.06+.06*tenuT/6},.1)}else{lib+=.1;Encre.vers({zoom:1.06},.2)}if(tenuT>6)f.ok(1);if(lib>6.5)f.ok(0)}});
 const ok=await f.p;fini=true;actions([]);mets('voix');if(!ok){Son.joue('loquet',{p:P.porte});await attends(.3);Son.joue('grince',{p:P.porte,g:1});Son.niv('vent',1.1,.4);await attends(1.6);Son.joue('eteint',{p:P.bras,g:.8});await mort('f_mort2',{q:'noir'})}
 Encre.vers({zoom:1.06},1);coeur(.4);await attends(1);coeur(0);Son.niv('peur',0,.3);bruit('s_silence',3);await attends(2.6);dur(0,3);await plan('gros3');await dire('m','m6');Son.joue('griffe',{hors:1,p:P.porte,g:.9,v:.8});await attends(1.6);bruit('s_loin');await pas(4,{de:[0,0,-2.4],a:[4,0,-13],v:.72,dt:.8,g:2})},
// 8. La lampe s'éteint
async function noir(){S.jedda=S.maman=true;S.noir=false;lieux(false);ambiance({vent:.25,siffle:.2,feu:.35,jedda:.2,peur:.2},1.5);coeur(.15);va('porte0',.4);Encre.vers({noir:0},.6);await attends(.9);S.noir=true;Son.joue('gorge',{p:[.5,0,1],g:.25,v:.6});Encre.vers({lampe:.04},.6);await dire(null,'lampe');S.fen=2;regarde('fen2');dur(.3,3);ambiance({feu:0,vent:.15,siffle:0},2);lieux(true,'porte');
 let vu=false;S.vu=k=>{if(k=='fen'&&S.fen==2&&!vu){vu=true;coeur(.9);vib(80);attends(2.1).then(()=>{S.fen=0;if(S.ici=='fen'){Encre.vers({noir:1},.07);attends(.35).then(()=>{va('fen0',.01);Encre.vers({noir:0},.12);vitre()},()=>{})}coeur(.3)},()=>{})}};if(!S.chale)await dire(null,'neige',.4);else await attends(2);await attends(7);if(vu)await attends(3.5);S.vu=null;S.fen=0},
()=>visiteur(0),()=>visiteur(1),
async function aube(){dur(0,1);actions([]);lieux(false);coeur(0);Encre.vers({noir:1},1);ambiance({vent:.4,siffle:.25,feu:0,jedda:0,peur:0},2);await attends(1.8);S.noir=false;
 // Ouiza : ceux qui ont écouté Jedda comprennent
 const oz=async()=>{if(!S.ouiza)return;ambiance({vent:.2,feu:.5,siffle:0},1);va('gros1',.01);Encre.vers({noir:0},1.4);await attends(1.2);await dire(null,'oz1',.4);await dire('j','oz2',1.4);Encre.vers({noir:1},.8);await attends(1)};
 if(S.soeur){await dire(null,'a1');Encre.montre('traces0',.01);Encre.vers({haut:0,lampe:0,lune:.78,amb:.1,neige:.25,zoom:1.2},.01);Encre.vers({noir:0},2);Encre.vers({zoom:1.04},7);await attends(2);await dire(null,'a2',.6);ambiance({vent:0,siffle:0},1.2);await dire(null,'a3',.8);Encre.vers({noir:1},.12);await attends(.9);await oz();const s=Son.joue('peur',{p:[0,2.2,1],g:1.3,v:.5});await attends(3.6);s.stop?.(.05);await attends(1.2);throw{fin:'vie'}}
 await dire(null,'a1');Encre.montre('ouvert4',.01);Encre.vers({haut:0,lampe:0,lune:.95,amb:.25,neige:.6,zoom:1.45},.01);E.fx=.6;E.fy=-.06;Encre.vers({noir:0},2);await attends(2);await dire(null,'c1');tinte(vrais(),{pas:.95,g:1,muet:1});Encre.vers({zoom:2.0},5);await attends(3.2);await dire(null,'c2',1);Encre.vers({noir:1},1);await attends(1.1);E.fx=E.fy=0;await oz();ambiance({vent:0,siffle:0,feu:0},1.5);await attends(1.4);throw{fin:'perte'}}];
// Si Jedda veille, elle te rattrape une fois. Une seule
async function rattrape(){if(S.mot!='h'||S.sauvee)return false;S.sauvee=true;coeur(1);Son.joue('sursaut',{g:.35});E.coup=.6;vib([60,40,60]);va('gros1',.12);await attends(.3);await dire('j','sauve',.4);coeur(.3);return true}
async function visiteur(i){S.jedda=S.maman=true;S.noir=true;lieux(false);ambiance({vent:.12,siffle:0,feu:0,jedda:0,peur:.3},1);coeur(.3);const q=S.ordre[i],m=vrais(),su=S.mot;
 if(i&&S.tiziri){va(foyer(),.5);Encre.vers({noir:0},.6);await attends(1.8)}else{va('porte0',.5);Encre.vers({noir:0},.6);await attends(1)}
 // le mot : une preuve si tu l'as dit tout bas ; dehors, on l'a entendu si tu l'as dit à voix haute
 const demande=su?[{k:'le_mot',f:()=>seul(async()=>{const r=run;if(q=='t'||su=='h'){await dire('x',mot(),.2);if(su=='h'&&r==run)await dire(null,'mot_f')}else await dire('x','mot_x',.3)})}]:[];
 const vois=S.chale?{dessous:q=='t'?'dessous7':'dessous1',vois:q=='t'?'frange':'sansch'}:{};
 for(;;){if(q=='t'){bruit('s_pas');await pas(7,{dt:.5,g:1.5,v:1.05});va('porte1',.4);const r=await visite({du:.5,coups:2,motif:m,souffle:1.0,gk:.6,peur:.3,pas:.72,pause:7,tours:3,plus:demande,...vois});
  if(r=='ouvert'){S.soeur=S.tiziri=true;await ouvre(S.chale?'ouvert13':'ouvert2',1);await attends(.8);await dire('t','t1');Encre.vers({noir:1},.4);await attends(.5);await ferme();va('gros9',.01);Encre.vers({noir:0},.8);await attends(.7);await dire('t','t2',.6)}
  else{if(await rattrape())continue;va('porte0',1);await attends(1.2);bruit('s_loin',4);tinte(m,{p:[1,0,-9],g:1.6,pas:.8});await pas(6,{de:[0,0,-2.4],a:[-2,0,-13],dt:.8,g:1.2});await attends(1.6)}return}
 const d=S.tiziri;regarde('seuil');bruit('s_pas');await pas(7,{dt:d?.7:.5,g:1.5,v:d?.88:1.05});va('porte1',.4);
 const r=await visite({du:.5,mots:d?'o3':0,coups:d?3:2,vk:d?.9:1,gk:d?1:.6,motif:S.faux,souffle:1,peur:d?.45:.3,pas:d?.82:.72,fort:d,pause:7,tours:3,plus:demande,...vois});if(r=='ouvert'){if(await rattrape())continue;await mort('i_mort')}
 if(!d)await dire('x','o2',.4,1);va('porte0',.6);dur(.9,.4);await attends(.8);Son.joue('griffe',{hors:1,p:P.porte,g:1.1,v:.75});await attends(2.6);ambiance({peur:0,vent:0},.6);coeur(0);bruit('s_silence',3);dur(.3,2);await attends(2.4);return}}
// ---------- lancement
let cp=0,memo=null;
const tirage=()=>{const n=lit('nuits',0),f=Math.floor(Math.random()*3),a=[1,2].map(d=>(f+d)%3),c=Math.floor(Math.random()*3);return{fele:f,faux:c==2?[0,0,0]:[0,1,2].map(k=>k==a[c]),ordre:n==0||Math.random()<.5?['t','o']:['o','t']}};
// Ce qu'on garde d'un chapitre à l'autre, et quand on ferme le jeu
const PASSAGER=['lec','gel','err','comptee','vu','bar','son','retour','ret','noir','fen','ici','raOn','du','br','jour','ete'],copie=()=>JSON.parse(JSON.stringify(S,(k,v)=>PASSAGER.includes(k)?undefined:v));
const NUITS={1:CH},SCENES={1:s=>'tresse0 tresse1 tresse2 tresse3 tresse4 porte0 porte1 porte2 porte3 foyer1 foyer3 foyer5 foyer7 foyer8 foyer3e foyer7e fen0 fen1 fen2 gros1 gros2 gros3 gros5 gros8 gros9 depart1 depart2 bols1 bols2 dessous1 dessous2 dessous3 dessous7 bras0 ouvert1 ouvert2 ouvert3 ouvert4 ouvert5 ouvert10 ouvert13 ouvert14 dos1 dos2 mue1 mue2 mue3 traces0'.split(' ')};
const RARES={1:['jarre','chien'],2:['jarre','main','chien']},RIMG={jarre:'porte4',main:'fen4',chien:'fen5'};
const TIRE={1:()=>tirage()};
// partie : nuit la plus loin atteinte, état au début de chaque nuit, chapitre en cours
const partie=lit('partie',null)||{n:1,deb:{},memo:null};if(partie.n==1&&!partie.deb[2]&&lit('fins',[]).includes('vie')){partie.n=2;partie.deb[2]={fele:0,tiziri:true,hab:{}}}
// une partie commencée avec l'ancienne nuit 1 : on garde la nuit atteinte, pas le chapitre
if(partie.v!=2){partie.v=2;partie.memo=null;partie.err=null}
const garde=()=>ecrit('partie',partie);
let nuit=1;
function debut(n){const d=JSON.parse(JSON.stringify(partie.deb[n]||{}));Object.assign(d,TIRE[n](d));d.reg=[];d.vus=[];const r=RARES[n];d.choc=tireChoc(n);d.rare=r&&Math.random()<1/8?r[Math.floor(Math.random()*r.length)]:null;return d}
const liste=(n,s)=>[...SCENES[n](s).flatMap(x=>[x,...[...(Encre.VARI[x]||'')].map(k=>x+k)]),...(s.choc=='vitre'?['fen6']:s.choc=='fixe'?[s.tiziri?'fixe1':'fixe2']:[]),...(s.rare?[RIMG[s.rare]]:[])];
// La nuit commence dès que ses premières scènes sont là ; les autres arrivent dans l'ordre où on les voit
const ORDRE={1:["tresse0 tresse1 tresse2 gros1 gros8 tresse3 porte1 gros9 ouvert1", "gros5 bras0 gros1 bols1 bols2 gros3 gros8 gros9 porte2", "foyer8 porte1 gros3 gros1 porte0 fen0", "gros3 ouvert5 foyer5 gros9 depart1 porte0 depart2 gros1 porte2", "foyer1 fen0 porte0 fen5 fen1 porte4 fen2 gros2", "porte0 porte1 dessous1 ouvert1 bols1 gros3", "foyer3 fen2 porte0 fen0", "porte2 dessous2 porte3 dessous3 gros3 ouvert10 porte0 dos1 dos2 mue3", "porte0 foyer3e fen2 fen0", "porte0 porte1 ouvert2 dessous1 dessous7 gros9 ouvert10 ouvert13 dos1 dos2 mue3", "foyer7e porte1 porte0 ouvert2 ouvert10 dessous1 gros9 dos1 dos2 mue3", "traces0 gros1"],
 2:["foyer7 main1 gros9 foyer3 gros1 gros5", "foyer7 foyer3 foyer7e foyer3e gros3 gros1 porte0 ouvert5", "porte0 fen0 porte4 foyer5e foyer1e fen3", "porte0 porte1 porte2 dessous5 foyer5e foyer1e dessous6 ouvert11 ouvert12 foyer1 mue3", "foyer5e porte2 foyer1e foyer1 gros9 gros1 dessous2 porte0 mue4 mue5 mue3", "porte0 porte1 dessous1 dessous2 ouvert6 foyer5e foyer3 foyer3e mue4 mue5 mue3", "foyer3 fen0 porte0 porte1 foyer5e dessous1 dessous2 ouvert10 ouvert6 dos1 foyer7e dos2 foyer7 mue3", "foyer7 foyer3"],
 3:["foyer7 foyer3 gros1 main1 gros2 gros3 tresse1 tresse2 tresse3 gros8", "porte0 porte1 main1 ouvert10 dos1 dos2 mue3", "porte0 cercle4 cercle2 cercle3 gros3 gros4 cercle1 cercle5 gros5 gros7 gros6 gros1 fixe1 fixe2", "cercle4 cercle2 cercle3 gros2 gros7 cercle1 cercle5 gros1 gros3 gros4 cri4 gros5 gros6 cri1 cri5 cri2 cri3", "porte1 cercle4 cercle2 cercle3 cercle1 cercle5 dessous1 ouvert9 ouvert1 gros6 gros7 gros4 ouvert2 mue1 mue6 mue4 mue2 mue7 mue5 brule1 mue3", "foyer7 foyer3 chene1 chene2 porte2 gros1 ouvert14"]};
const scenes=(n,s,i)=>{const l=liste(n,s);return(ORDRE[n][i]||'').split(' ').filter(x=>l.includes(x))};
const besoin=(n,s,i)=>['porte0',...scenes(n,s,i).slice(0,i?4:3)];
const suivantes=(n,s,i)=>{const l=liste(n,s),r=[];for(let k=i;k<ORDRE[n].length;k++){const c=scenes(n,s,k);r.push(...c,...c.flatMap(x=>[...(Encre.VARI[x]||'')].map(v=>x+v)).filter(x=>l.includes(x)))}return[...new Set([...besoin(n,s,i),...r,...l])]};
async function prepare(n,s,f,i=0,avec){const l=suivantes(n,s,i);Encre.libere([...l,'porte0','porte2']);Encre.ordre(l);await Promise.all([...besoin(n,s,i).map(x=>Encre.charge(x,true).then(f)),avec]);for(const x of l)Encre.charge(x).catch(()=>{});Encre.ordre(l)}
// entre deux chapitres, dans le noir, on attend les scènes du suivant
const complet=async(n,s,i)=>{const l=scenes(n,s,i),son=Son.reste();son.catch(()=>{});if(l.every(Encre.a)&&Son.fini)return;const r=run;mets('voix','charge');for(let k=0;;k++)try{await Promise.all([...l.map(x=>Encre.charge(x,true)),Son.reste()]);break}catch(e){if(k>2)throw e;await new Promise(r=>setTimeout(r,1500))}if(r===run)mets('voix')};
let prochain=null;const prevoir=(n,neuf)=>{const m=partie.memo;prochain=!neuf&&m?.n==n&&m.i>0?{n,i:m.i,s:m.s}:{n,i:0,s:debut(n)}};
async function joue(n=nuit,de=0,etat,apres){nouveau();nuit=n;cp=de;if(!de)partie.err={n,c:0};lache();sn++;tn++;$('ann').classList.remove('v');$('sig').classList.remove('v');E.bra=0;E.cass=-1;$('bra').hidden=$('pad').hidden=true;$('acc').hidden=$('fin').hidden=$('opt').hidden=true;$('bas').hidden=$('men').hidden=false;pause=false;finTexte=null;mets('voix');mets('bruit');S={};actions([]);lieux(false);coeur(0);Son.silence();Son.oreille(false);Object.assign(E,{noir:1,rouge:1,zoom:1.06,flou:.4,fx:0,fy:0,coup:0,neige:0,haut:0,dur:0,gel:0,souffle:1});Encre.vers({noir:1,rouge:1,zoom:1.06,flou:.4,haut:0,dur:0,gel:0},.001);
 S=etat?JSON.parse(JSON.stringify(etat)):debut(n);const r=run,C=NUITS[n];if(besoin(n,S,de).some(x=>!Encre.a(x))||(de&&!Son.fini)){mets('voix','charge');try{await prepare(n,S,null,de,de?Son.reste():null)}catch(e){console.error(e);if(r===run){accueil();bouton('echec')}return}if(r!==run)return;mets('voix')}else prepare(n,S,null,de).catch(()=>{});
 S.err=Math.min(2,erreurs(n));if(apres)ruse();partie.memo=memo={n,i:de,s:copie()};garde();
 try{if(!de){await attends(.6);await dire(null,'regle',.8)}else await rappel();for(cp=de;cp<C.length;cp++){if(cp>de){try{await complet(n,S,cp)}catch(e){console.error(e);if(r===run){accueil();bouton('echec')}return}if(r!==run)return}memo={n,i:cp,s:copie()};partie.memo=memo;garde();await C[cp]()}}catch(e){if(e===STOP||r!==run)return;if(e.fin)finit(e.fin);else{console.error(e);throw e}}}
// ---------- le matin : bilan, ou fin
const hab1=h=>['ecouter','demander','dessous'].filter(k=>h?.[k]).sort((a,b)=>h[b]-h[a])[0]||null;
const FINS={vie:['f_vie','a3'],perte:['f_perte','c2'],n2:['f_n2','n2_vie'],seuil:['f_seuil','p_seuil'],chene:['f_chene','p_chene'],vide:['f_vide','p_chene'],visage:['f_visage','p_visage'],i_froid:['f_froid','i_froid']};
// Ce que tes choix laissent aux nuits suivantes
const garder=s=>({papa:s.papa||null,chale:!!s.chale,mot:s.mot||null,motn:s.motn||0,ouiza:!!s.ouiza,dit:!!s.dit});
function finit(k){const perte=!FINS[k]||k=='i_froid';if(perte)faute();const nb=erreurs(nuit),trois=perte&&nb>=3;Son.silence();coeur(0);pause=true;$('bas').hidden=$('men').hidden=$('pad').hidden=true;$('fin').hidden=false;E.noir=1;const n=nuit,m=memo,mrt=!FINS[k]||k=='i_froid',suite=!mrt&&n<3,s=copie(),F=new Set(lit('fins4',[]));
 if(!mrt){partie.memo=null;partie.err=null}if(!suite)F.add(mrt?'mort':k);ecrit('fins4',[...F]);
 if(n==1&&!mrt){ecrit('nuits',lit('nuits',0)+1);ecrit('fins',[...new Set([...lit('fins',[]),k])]);const z={fele:s.fele,tiziri:!!s.soeur,hab:s.hab||{},...garder(s)};partie.deb[2]=z;if(partie.deb[3])Object.assign(partie.deb[3],garder(s),{fele:z.fele,tiziri:z.tiziri})}
 if(n==2&&!mrt)partie.deb[3]={fele:s.fele,tiziri:!!s.tiziri,hab:s.hab||{},dette:!!s.dette,s2:s.s2,...garder(s)};
 if(suite)partie.n=Math.max(partie.n,n+1);garde();
 const[t,p]=FINS[k]||['f_mort',k];
 finTexte=()=>{$('ft').textContent=T(t);$('fp').textContent=T(p);const l=[];if(suite){l.push(`${T('vu_il')} : ${s.reg.length}`,`${T('vu_toi')} : ${s.vus.length}`);const h=hab1(s.hab);if(h)l.push(T('h_'+h));if(n==1){if(s.papa=='h')l.push(T('ent_papa'));if(s.mot=='h')l.push(T('ent_mot'));if(s.papa!='h'&&s.mot!='h')l.push(T('ent_rien'));if(s.sauvee)l.push(T('sauvee'))}}else if(mrt)l.push(`${T('erreurs')} : ${nb}/3`,T(trois?'recom3':nb==2?'er2':'regle'));else l.push(`${T('fins')} : ${F.size}/5`,`${T('cree')} Gueche Mustapha (tatsu)`);$('fc').replaceChildren(...l.map(x=>{const e=document.createElement('span');e.textContent=x;return e}));$('f1').lastChild.textContent=T(trois?'recom':mrt?'reprise':suite?'suivante':'rejouer');$('f2').hidden=trois||(!mrt&&!suite)};finTexte();
 if(suite){prevoir(n+1,true);prepare(n+1,prochain.s).catch(()=>{})}const q=prochain;
 $('f1').onclick=()=>trois?joue(n):mrt?joue(m.n,m.i,m.s,true):suite?joue(n+1,0,q.s):joue(n);$('f2').onclick=()=>joue(n);$('f3').onclick=()=>accueil()}
function accueil(){nouveau();$('bra').hidden=$('pad').hidden=true;E.bra=0;Son.silence();coeur(0);pause=true;$('bas').hidden=$('men').hidden=$('opt').hidden=$('fin').hidden=true;$('acc').hidden=false;S={};
 finTexte=()=>{$('nu').replaceChildren(...[1,2,3].map(n=>{const b=document.createElement('button');b.className=n==nuit?'on':'';b.textContent=n;b.setAttribute('aria-label',T('nuit'+n));b.setAttribute('aria-pressed',n==nuit);b.disabled=n>partie.n;b.onclick=()=>{if(n!=nuit){nuit=n;prevoir(n);finTexte();if(pret||!audio)charge()}};return b}));$('sou').textContent=T('nuit'+nuit);$('re').hidden=!prochain?.i;if(pret)bouton(prochain?.i?'reprend':'jouer')};
 Object.assign(E,{noir:0,rouge:1,zoom:1.1,flou:.4,neige:0,fx:0,fy:0,haut:0,dur:0,gel:0,souffle:1});porteMenu(.01);nuit=partie.memo?.n||partie.n;prevoir(nuit);finTexte();if(pret){if(besoin(nuit,prochain.s,prochain.i).some(x=>!Encre.a(x)))charge();else prepare(nuit,prochain.s,null,prochain.i).catch(()=>{})}seul(vieMenu)}
const suspend=on=>{pause=on;const c=Son.C;if(c)on?c.suspend():c.resume()};
$('men').onclick=()=>{suspend(true);lache();options('pause')};
// les mêmes réglages, ouverts depuis la nuit ou depuis l'accueil
const options=k=>{const m=k!='pause';for(const[e,t]of[[$('ot'),k],[$('rep').firstChild,m?'retour':'reprendre']]){e.dataset.t=t;e.textContent=T(t)}$('qui').hidden=m;$('opt').hidden=false;$('rep').focus()};$('reg').onclick=()=>{Son.C?.resume();options('reglages')};
$('rep').onclick=()=>{$('opt').hidden=true;if($('acc').hidden)suspend(false);else $('reg').focus()};$('qui').onclick=()=>{Son.C?.resume();accueil()};
const OP=[['vis','visuel'],['vib','vibre'],['conf','confort'],['sd','doux']];for(const[i,k]of OP){$(i).checked=O[k];$(i).onchange=e=>{O[k]=e.target.checked;ecrit(k,O[k]);for(const[j,q]of OP)$(j).checked=O[q];E.doux=O.confort?1:0}}E.doux=O.confort?1:0;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!pause)$('men').click();else if(!$('acc').hidden)document.hidden?Son.C?.suspend():touche&&Son.C?.resume()});
// le navigateur interdit le son avant le premier geste : dès qu'on touche l'accueil, on entend dehors
let touche=false;for(const e of['pointerdown','click'])addEventListener(e,()=>{touche=true;if(!$('acc').hidden)Son.C?.resume()});
addEventListener('keydown',e=>{if(e.key!='Escape'||App.ferme())return;if(!$('opt').hidden)$('rep').click();else if(!$('men').hidden)$('men').click()});
const cv=$('cv');addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();E.tx=((e.clientX-r.left)/r.width-.5)*1.1;E.ty=((e.clientY-r.top)/r.height-.5)*.6});
// ---------- chargement
let pret=false,audio=null,tour=0;
const bouton=k=>{$('go').firstChild.dataset.t=k;$('go').firstChild.textContent=T(k);$('go').disabled=k=='charge'};
async function charge(){const n=++tour;pret=false;bouton('charge');let fait=0;$('prog').style.visibility='visible';const{n:pn,s:ps,i:pi}=prochain,l=besoin(pn,ps,pi),tot=l.length+(audio?0:Son.NB),av=()=>{if(n==tour)$('prog').firstChild.style.width=100*++fait/tot+'%'};
 try{const son=audio||Son.charge(av).then(()=>{audio=true});await prepare(pn,ps,av,pi,pn>1||pi?Promise.all([son,Son.reste()]):son);if(n!=tour)return;Son.reste().catch(()=>{});pret=true;$('prog').style.visibility='hidden';for(const[k,o]of[['vent',{hors:1}],['siffle',{hors:1,p:P.fen}],['feu',{p:P.feu}],['jedda',{p:P.jedda}],['peur',{}],['dort',{p:P.maman}],['grenouilles',{}],['oiseaux',{hors:1}]])Son.nappe(k,o);bouton(prochain.i?'reprend':'jouer')}catch(e){console.error(e);if(n==tour)bouton('echec')}}
$('go').onclick=()=>{if(!pret)return charge();Son.C.resume();const q=prochain;seul(()=>joue(q.n,q.i,q.s))};
$('re').onclick=()=>{if(!pret)return;Son.C.resume();seul(()=>joue(nuit))};
// appelé par index.html, quand les trois nuits sont lues
function lance(){traduit();try{Encre.init(cv);Son.init();requestAnimationFrame(bat);nuit=partie.memo?.n||partie.n;prevoir(nuit);Promise.all(['porte0','porte2'].map(Encre.charge)).then(()=>{accueil();charge();App.ouvre()},e=>{console.error(e);bouton('echec');App.ouvre()})}catch(e){console.error(e);bouton('echec');App.ouvre()}}
window.LaPorte={get S(){return S},get E(){return E},get ch(){return cp},get temps(){return now},set vitesse(v){vitesse=v},get nuit(){return nuit},partie,joue,debut,charge,Son};

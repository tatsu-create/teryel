// Nuit 2 : elle te connaît. Elle copie ton signe, et elle a préparé l'indice que tu regardes toujours en premier
const gel=(v,d=2)=>{S.gel=v;Encre.vers({gel:Math.max(v,[0,.16,.28][S.err||0])},d)};
const FAUX_M={o:'ouvert7',a:'mue4',b:'mue5'},FAUX_J={q:'vieille'};
const HIVER={vent:.5,siffle:.4,feu:0,jedda:.35,peur:0};
const allume=(on,d=1.5)=>{S.feu2=on;S.noir=!on;Son.niv('feu',on?.75:0,d)};
// Le foyer éteint reste lisible : le clair de lune entre par le toit
const piece2=()=>ambiance(S.feu2?CALME:HIVER,2);
// Elle attend à la fenêtre jusqu'à ce que tu la voies, puis elle n'y est plus
function guette(n){S.fen=n;regarde('fen'+n);let vu=false;S.vu=k=>{if(k!='fen'||S.fen!=n||vu)return;vu=true;coeur(.9);vib(80);attends(2.2).then(()=>{S.fen=0;if(S.ici=='fen'&&libre){Encre.vers({noir:1},.07);attends(.35).then(()=>{if(S.ici=='fen')va('fen0',.01);Encre.vers({noir:0},.12);vitre()},()=>{})}coeur(.25)},()=>{})};if(S.ici=='fen'){voir();S.vu('fen')}}
// La maison gèle : pas de monstre, seulement le silence
async function gele(){actions([]);lieux(false);if(S.feu2){va(foyer(),.6);await attends(.9);Son.joue('eteint',{p:P.feu,g:.9});allume(false,.4);va(foyer(),.3);await dire(null,'ge1',.4)}gel(1,5);coeur(.3);ambiance({vent:.7,siffle:.6,feu:0,jedda:0,peur:0},3);Son.joue('givre',{g:1});va(foyer(),.8);await attends(3.4);coeur(0);Encre.vers({noir:1},2.5);ambiance({vent:0,siffle:0},3);await attends(3.6);await mort('i_froid',{q:'noir',...FAUX_M})}
async function toit(n){bruit('s_toit',4);for(let i=0;i<n;i++){const u=i/(n-1||1);Son.joue('toit',{p:[2.4-4.8*u,2.4,-1+1.6*u],g:1.3*(.85+Math.random()*.3),v:.85+Math.random()*.12});if(i%2)E.coup=Math.max(E.coup,.12);if(i==2)Son.joue('neige',{p:[1,1.5,-1.8],hors:1,g:1});await attends(.95+Math.random()*.25)}}
// Laisser l'ambiance s'installer : du calme, avec de petits bruits de maison qui font douter. Aucun n'est un indice.
// Une nuit déjà finie va un peu plus vite
const BRUITS=[()=>Son.joue('givre',{p:P.fen,g:.35,v:.8+Math.random()*.3}),()=>Son.joue('neige',{p:[1.5,2.2,-1.5],hors:1,g:.7,v:.8}),()=>Son.joue('grince',{p:P.porte,g:.07,v:.62}),()=>Son.joue('chien',{hors:1,p:[14,0,-22],g:1,v:.9}),()=>Son.joue('coup2',{p:[-2.6,1.8,1.6],g:.10,v:.55})];
const connue=()=>nuit<partie.n||(nuit==3&&lit('fins4',[]).some(k=>k!='mort'));
// Sans rien à faire, jamais plus de sept secondes. Avec un geste ou un lieu à choisir, on peut durer un peu
async function calme(d){d=libre||boutons.some(b=>!b.off)?d*.55:Math.min(6,d*.5);if(connue())d*=.7;let b=-1;while(d>0){const p=Math.min(d,5+Math.random()*4);await attends(p);d-=p;if(d>2){let k;do k=Math.floor(Math.random()*BRUITS.length);while(k==b);b=k;BRUITS[k]()}}}
const CH2=[
async function conte(){S.jedda=S.maman=true;S.perdue=!S.tiziri;allume(true);ambiance({...CALME,jedda:0},2.5);const F=foyer();
 if(S.perdue){va('main1',.01);Encre.vers({noir:0,zoom:1.12},3);await attends(2);await dire(null,'q0');await dire(null,'q1');await dire(null,'q2',.4);await quitte(F)}
 else{va(F,.01);Encre.vers({noir:0},3);await attends(1.6);await dire(null,'q0',.2)}
 await attends(.8);
 // hier compte encore
 if(S.tiziri){if(S.chale){await quitte('gros5');Son.joue('neige',{p:P.bras,g:.3,v:1.4});await dire('t','c2a',.4)}
  else{await quitte('gros9');mets('voix','c2b');const f=attente();actions([{k:'couvrir',tenir:1,duree:1.6,debut:()=>{Encre.vers({zoom:1.2},1.6);Son.joue('neige',{p:P.bras,g:.4,v:1.4})},f:()=>f.ok()}]);attends(9).then(()=>f.ok(),()=>{});await f.p;actions([]);await dire('t','c2c',.4)}
  if(S.papa=='b'){va(S.chale?'gros5':'gros9',.3);await dire('t','pp1');const c=await choix([{k:'pp_o',v:1},{k:'pp_n',v:0}]);S.dit=c==1;va('gros9',.4);await attends(.4);await dire('t',S.dit?'pp2':'pp3',.5)}}
 await quitte('gros1');Encre.vers({zoom:1.2},50);await attends(.6);await dire('j','q31',.5);await dire('j','q32',.5);await dire('j','q33',.5);await dire('j','q34',.6);await dire('j','co_q');
 const c=await choix([{k:'co_2',v:0},{k:'co_1',v:1}]);if(c!=null)await dire('j',c?'co_3':'co_4',.3);if(!c)await dire('j','q3',.4);Son.niv('grenouilles',.4,1.4);Son.niv('vent',.08,1.4);await dire('j','q4',.8);Son.niv('grenouilles',0,.12);Son.niv('vent',.36,2);await attends(.7);await dire('j','q5',.7);await dire('j','q6',.8);
 await quitte(F);Son.niv('feu',.45,4);await nourrir()},
async function signe(){S.jedda=S.maman=true;allume(true,.5);ambiance({...CALME,jedda:0},1);lieux(false);va(foyer(),.01);Encre.vers({noir:0},1);Son.niv('vent',.75,2);await attends(2);
 bruit('s_vent',3);Son.joue('rafale',{g:1.2});Son.niv('vent',1.3,1.2);Encre.vers({neige:.7},1);await attends(1.5);Son.joue('eteint',{p:P.feu,g:.9});Son.niv('feu',0,.6);Encre.vers({lampe:.04},1.1);E.coup=.35;await attends(1.4);allume(false);S.du=.1;va(foyer(),.8);Son.niv('vent',.22,5);await attends(1);gel(.12,10);await calme(5);
 await plan('gros3');await dire('m','e1',.4);await dire('m','e2',.4);await plan('gros1');await dire('j','e3',.4);await dire('j','e4',.2);va('porte0',.7);await attends(.8);S.s1=await saisie();await attends(.5);await dire('m','e5',.2);
 ambiance({vent:.08,siffle:0,jedda:0},1.2);await attends(3.5);regarde('mur');dur(.85,.5);coeur(.6);if(S.mot=='h'){await dire('x','mot'+S.motn,.6,1);await dire(null,'ent_mot',.4)}await frappe(S.s1,{p:P.mur,g:1.1,v:.94,nom:'s_mur'});await attends(2);
 await dire('j','e6');await dire('j','e7');let pres=true,pris=null;const f=attente();
 const propose=()=>actions([{k:'nouveau',r:1,f:()=>{pris=pres;f.ok()}}]);propose();
 seul(async()=>{for(let t=0;!pris&&pris!==false;t++){pres=true;dur(.85,1);coeur(.6);bruit('s_pres',5);await pas(6,{tour:[-1.4,-.2],v:.74,g:2.3,dt:.85});if(pris!==null)return;bruit('s_ecart',9);pres=false;dur(.2,1.6);coeur(.15);await pas(7,{de:[-7,0,-9],a:[8,0,-15],v:.74,g:.9,dt:.95});await attends(2.4);if(pris!==null)return}});
 await f.p;const su=pris;actions([]);dur(su?.85:.2,.5);for(;;){S.s2=await saisie();if(!pareil(S.s1,S.s2))break;await dire('j','e8')}S.su=!!su;await attends(.7);
 if(su){Son.joue('coup1',{p:P.mur,g:1.1,v:.94});bruit('s_un',3);dur(1,.2);vib(40);await attends(2.6);await dire('j','e9')}else await dire('j','e10');dur(.1,2);coeur(0);await dire('j','e11',.4);await dire('m','e12',.2);
 Son.joue('loquet',{p:P.bras});await attends(.35);Son.joue('porte',{p:P.porte,g:.8});va('ouvert5',.7);Son.niv('vent',1.1,.6);await attends(1.2);pas(8,{de:[0,0,-2.6],a:[2,0,-13],dt:.5}).catch(()=>{});Encre.vers({zoom:1.2},7);await attends(5.5);S.maman=false;Encre.vers({noir:1},.6);await attends(.7);Son.joue('porte',{p:P.porte,g:.7,v:1.25,a:.2});await attends(.5);Son.joue('barre',{p:P.bras,g:.8});piece2();await attends(4)},
async function attendre(){S.jedda=true;S.maman=false;allume(false,.3);piece2();S.du=.1;gel(S.gel||.12,.5);S.raOn=true;lieux(true,'porte');Encre.vers({noir:0},1.4);await attends(.8);await dire(null,'w0',.4);
 // le froid pousse ; souffler le fait reculer un peu
 let souffle=false,fini=false,contre=false,rs=null;
 // Écouter le mur : presque toujours rien. Puis, une fois, quelqu'un respire de l'autre côté
 actions([{k:'souffler',tenir:1,debut:()=>{souffle=true;Son.joue('peur',{g:.35,v:1.15,a:.2})},fin:()=>{souffle=false}},{k:'ecouter',tenir:1,debut:()=>{Son.oreille(true);Encre.vers({flou:1.8},.6);if(contre){rs=Son.joue('peur',{hors:1,p:P.mur,g:1,v:.6,a:.3});bruit('s_souffle',3);coeur(.6);dur(.7,.6);regarde('contre')}},fin:()=>{Son.oreille(false);Encre.vers({flou:.4},.5);rs?.stop?.(.15);rs=null}}]);
 seul(async()=>{while(!fini){await attends(.25);S.gel=Math.min(.55,Math.max(.10,S.gel+(souffle?-.035:.0028)));Encre.vers({gel:S.gel},.25)}});
 Son.joue('givre',{p:P.fen,g:.8});await calme(24);await dire(null,'w2',.4);await calme(14);S.raOn=false;if(S.rare&&S.ici!='feu')voir();
 // des pas arrivent. Maman ? Ils s'arrêtent, et ne repartent pas
 bruit('s_pas',4);await pas(9,{de:[1,0,-15],a:[0,0,-4],dt:.62,g:1.3});bruit('s_arret',3);dur(.3,2);await attends(5);await dire(null,'w3',.6);contre=true;await calme(20);contre=false;coeur(0);dur(.1,3);Son.niv('vent',.12,4);await calme(13);
 dur(.45,3);coeur(.25);await toit(6);await attends(3);if(S.tiziri)await dire('t','w1');await attends(3);guette(3);bruit('s_flaire',3);Son.joue('flaire',{p:P.fen,hors:1,g:1.5});await attends(9);dur(.3,3);await toit(3);await attends(3);S.fen=0;S.vu=null;if(S.ici=='fen')voir();coeur(0);bruit('s_loin',3);await pas(6,{de:[3,0,-3],a:[7,0,-13],v:.74,g:1.6,dt:.9});dur(.1,3);piece2();await calme(16);fini=true;actions([]);lache();await attends(1)},
async function vieille(){S.jedda=true;S.maman=false;allume(false,.3);lieux(false);piece2();gel(Math.max(.35,S.gel||0),4);va('porte0',.6);Encre.vers({noir:0},.8);await attends(1);Son.niv('vent',.15,2);regarde('vieille');tendre();
 bruit('s_pas',3);await pas(7,{dt:.95,v:.9,g:1.1});va('porte1',.4);await attends(.6);await coups(2,{g:.55,dt:.8,v:1.1});await attends(.8);await dire('x','vi1',.3);await dire('j','vi2');await attends(.5);dur(.8,.4);coeur(.5);await dire('x','vi3',.5);
 S.retour='porte2';const r=await visite({du:.75,mots:'vi1',coups:2,gk:.55,dt:.8,vk:1.1,dessous:'dessous5',souffle:.72,peur:.35,pause:9,tours:3,sans:['demander'],plus:[{k:'braise'}]});S.retour=null;
 if(r=='ouvert')await mort('i_vieille',FAUX_J);
 if(r=='braise'){S.dette=true;dur(1,.5);coeur(.8);va('dessous6',.5);Son.joue('griffe',{p:[0,-1.2,-1.6],g:.7,v:.8});await attends(2.6);await dire('x','vi4',.6);coeur(.2);dur(.2,2);await quitte(foyer());Son.joue('flamme',{p:P.feu,g:.35,v:1.2});allume(true);va(foyer(),1.6);gel(.08,5);await attends(1.6);await dire(null,'vi5',.6)}
 else{await dire('x','vi6',.5);Son.joue('givre',{g:1});gel(.6,3);await attends(2.4);va(foyer(),.7);await attends(.7);await dire('j','vi7',.4)}
 bruit('s_loin');await pas(5,{de:[0,0,-2.5],a:[-4,0,-13],dt:.95,v:.9,g:1.1});coeur(0);await attends(2.5)},
// La voix de papa. Elle ne sait que ce que tu as dit à voix haute
async function papa(){S.nom=false;S.jedda=true;S.maman=false;lieux(false);piece2();va(foyer(),.5);Encre.vers({noir:0},.8);await attends(.6);Son.niv('vent',.1,2);tendre();bruit('s_pas',3);await pas(6,{dt:.8,v:.76,g:1.7});va('porte2',.4);dur(.9,.6);coeur(.4);await coups(3,{dt:.8,v:.85,g:1});await attends(.5);regarde('papa');
 const k=S.papa=='h'?'pv1':'pv0';await dire('x',k,.6,1);if(S.tiziri){await plan('gros9');coeur(.7);await dire('t','pv_t',.1)}await plan('gros1');await dire('j','pv_j');
 S.retour='porte2';const r=await visite({du:.8,mots:k,elle:1,coups:3,vk:.85,gk:1,dt:.8,dessous:'dessous2',souffle:.6,peur:.35,pause:6,tours:3,plus:[{k:'nom',f:()=>seul(async()=>{const q=run;S.nom=true;await dire('x','pv_n',.5,1);if(q==run)await dire(null,'pv_f',.4)})}]});S.retour=null;
 if(r=='ouvert')await mort('i_papa',{q:'noir',...FAUX_M});
 va('porte0',.6);dur(1,.3);Son.joue('griffe',{hors:1,p:P.porte,g:1.1,v:.7});cogne(.4,60);await attends(2.4);dur(.1,2);coeur(0);bruit('s_loin',3);await pas(4,{de:[0,0,-2.5],a:[-5,0,-13],v:.72,dt:.8,g:2});if(S.tiziri&&!S.nom){await plan('gros9');await dire(null,'pv_f',.5)}},
()=>deux(0),()=>deux(1),
async function comptes(){S.jedda=S.maman=true;allume(true,.5);S.du=0;gel(0,3);ambiance({...CALME,jedda:0},1.5);lieux(false);const F=foyer();va(F,.01);Encre.vers({noir:0},1.6);await attends(2.2);await attends(1);await dire('j','d1',.6);await calme(5);Son.niv('feu',.12,5);Son.niv('vent',.12,5);Encre.vers({lampe:.05,lune:.12,amb:.03},4);await attends(2.4);await dire(null,'d2',.4);Encre.vers({noir:1},2);await attends(2.2);ambiance({feu:0,vent:0,siffle:0},1);
 const q=[['j',P.jedda,.72,1.1],['m',P.maman,.95,.9],...(S.tiziri?[['t',P.tiziri,1.15,.9]]:[])],a=$('ann');a.innerHTML=q.map((_,i)=>rond(i+1)).join('');const n=++tn;a.classList.add('v');
 const un=async(i,p,v,g,d)=>{a.children[i].setAttribute('class','c');const s=Son.joue('peur',{p,v,g,a:.3});await attends(d);s.stop?.(.25);await attends(.5)};
 for(let i=0;i<q.length;i++){mets('voix',q[i][0]);await un(i,q[i][1],q[i][2],q[i][3],2.3)}mets('voix');await attends(2.6);
 a.insertAdjacentHTML('beforeend',rond(q.length+1));vib(60);await un(q.length,[.25,.5,-.45],.52,1.7,3.6);await dire(null,'d3',1.2);if(n==tn)a.classList.remove('v');await attends(1.6);throw{fin:'n2'}}];
const rond=i=>`<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="22"/><text x="27" y="34">${i}</text></svg>`;
// Deux fois, la voix de maman. Lui : ancien signe (ou le nouveau s'il l'a entendu), trois bracelets, souffle trop lent, pieds d'ogre.
// L'indice que tu vérifies toujours en premier, il l'a préparé : celui-là est parfait. Les autres restent vrais
async function deux(i){S.jedda=true;S.maman=!!S.rentree;if(S.rentree)S.feu2=true;allume(!!S.feu2,.4);const q=S.o2[i],h=S.appris;lieux(false);piece2();if(!S.feu2)gel(Math.max(.4,S.gel||0),3);else gel(Math.min(.1,S.gel||0),2);
 S.ici=i&&S.rentree?'feu':'porte';if(i){lieux(true,S.ici);Encre.vers({noir:0},.8);await calme(20);lieux(false);if(S.ici!='porte')va('porte0',.6);Son.niv('vent',.1,3);await attends(4)}else{va('porte0',.6);Encre.vers({noir:0},.8);tendre();await calme(9);await coupPorte()}
 if(!i&&h){await dire('j','e11');await attends(1)}
 bruit('s_pas',3);await pas(9,{dt:.55,g:1.5,v:.96});va('porte1',.4);Son.niv('vent',.12,1);
 if(q=='m'){const v={signe:S.s2,mots:'x1',motif:[0,0],nom:'s_trois',discret:1,dessous:'dessous1',souffle:.95,pas:.75,peur:.3,pause:9,tours:3,du:.6,plus:[{k:'revoir',f:revoit}]};let r=await visite(v);
  if(r!='ouvert'){va('porte0',.8);await attends(1);bruit('s_loin',3);await pas(6,{de:[0,0,-2.5],a:[2,0,-11],dt:.8,g:1.2});gel(.8,4);Son.joue('givre',{g:1});await attends(4);bruit('s_pas',3);await pas(6,{de:[2,0,-11],a:[0,0,-2.3],dt:1,g:1,v:.92});va('porte1',.4);
   r=await visite({...v,signe:S.s2.map(x=>x*1.35),mots:'x3',gk:.5,tours:2,pause:8});if(r!='ouvert')await gele()}
  await ouvre('ouvert6');S.rentree=S.maman=true;await attends(.6);await dire('m','x4',.3);Encre.vers({noir:1},.5);await attends(.6);await ferme();va(foyer(),.01);allume(true);Son.joue('flamme',{p:P.feu,g:.35,v:1.2});va(foyer(),.01);gel(0,5);Encre.vers({noir:0},1.4);await attends(1.6);await dire('m','x5',.6);await attends(4)}
 else{regarde('mere');const r=await visite({signe:S.su?S.s2:S.s1,vk:.97,mots:S.rentree?'x2':'x1',motif:h=='demander'?[0,0]:[0,0,0],nom:'s_trois',discret:1,dessous:h=='dessous'?'dessous1':'dessous2',souffle:h=='ecouter'?.95:.6,pas:.75,peur:.3,pause:9,tours:3,du:.6,plus:[{k:'revoir',f:revoit}]});
  if(r=='ouvert')await mort(S.su?'i_su':'i_signe',FAUX_M);
  va('porte0',.8);await attends(1.2);dur(.9,.5);if(h)await dire('x','k_'+h,.6);Son.joue('griffe',{hors:1,p:P.porte,g:1.1,v:.75});coeur(.4);await attends(3.4);dur(.1,2);coeur(0);bruit('s_loin',3);await pas(6,{de:[0,0,-2.4],a:[-4,0,-13],v:.72,dt:.85,g:2});await attends(2.5)}}
function revoit(){seul(()=>frappe(S.s2,{p:P.bras,g:.3,nom:'z_rappel'}))}
NUITS[2]=CH2;TIRE[2]=d=>({fele:d.fele??0,tiziri:d.tiziri??true,hab:d.hab||{},appris:hab1(d.hab),o2:Math.random()<.5?['m','f']:['f','m'],...garder(d)});
SCENES[2]=s=>['porte0','porte1','porte2','fen0','fen3','dessous1','dessous2','dessous5','dessous6','ouvert5','ouvert6','ouvert7','ouvert10','ouvert11','ouvert12','dos1','dos2','mue3','mue4','mue5','gros1','gros3',...(s.tiziri?['gros5','gros9','foyer5','foyer7','foyer5e','foyer7e']:['main1','foyer1','foyer3','foyer1e','foyer3e'])];

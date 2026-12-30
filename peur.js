// La punition : trois erreurs par nuit. Chaque mort est différente, puis Teryel prend ta voix
const hasard=(a,b)=>a+Math.random()*(b-a),FAIBLE=()=>S.err||0;
const erreurs=n=>partie.err?.n==n?partie.err.c:0;
// Comptée dès le début de la mort : fermer le jeu ne l'efface pas
function faute(){if(S.comptee)return;S.comptee=true;partie.err={n:nuit,c:erreurs(nuit)+1};if(lit('visage',0)<1)ecrit('visage',1);if(partie.err.c>=3)partie.memo=null;garde()}
// Après deux erreurs, un indice est perdu. Jamais le seul qui permet de savoir
const perdu=()=>FAIBLE()<2?null:nuit==2&&S.appris=='ecouter'?'dessous':'ecouter';
// Après une erreur, elle change de ruse : apprendre par coeur ne sert à rien
function ruse(){if(nuit==1){const l=[[0,0,0],...[0,1,2].filter(k=>k!=S.fele).map(k=>[0,1,2].map(i=>i==k))].filter(m=>m.map(Number).join()!=S.faux.map(Number).join());S.faux=l[Math.floor(Math.random()*l.length)];if(cp<7&&Math.random()<.5)S.ordre=[...S.ordre].reverse()}
 if(nuit==2){if(S.appris){const l=['ecouter','demander','dessous'].filter(k=>k!=S.appris);S.appris=l[Math.floor(Math.random()*l.length)]}if(cp<5&&Math.random()<.5)S.o2=[...S.o2].reverse()}}
async function rappel(){const c=FAIBLE();if(!c)return;await attends(.8);await dire(null,c>1?'er_'+perdu():nuit<3?'er1':'er1b',.6);if(c>1)await dire(null,'er2',.6)}
const noirNet=v=>{E.noir=v;Encre.vers({noir:v},.001)};
const muet=(d=.12)=>{ambiance({vent:0,siffle:0,feu:0,jedda:0,peur:0,dort:0},d);coeur(0)};
const cogne=(c,v)=>{if(O.doux)c*=.25;else if(v)vib(v);E.coup=Math.max(E.coup,c)};
// Le hurlement. Silence, puis elle est sur toi. Le moment change à chaque fois
async function bond(i=Math.floor(Math.random()*3)){muet(.05);const sou=E.souffle||1;E.souffle=0;noirNet(1);Encre.montre('mue3',.01);Object.assign(E,{fx:.04,fy:-.045,neige:0,haut:0});Encre.vers({fx:.04,fy:-.045,neige:0,haut:0,zoom:1.05,gel:0,flou:.4},.001);await attends(hasard(.25,1.7));
 Encre.vers({lampe:1.2,lune:.7,amb:.4},.03);await attends(.05);noirNet(0);Son.cri('hurle'+i,O.doux);cogne(1.8,[250,40,500]);
 if(O.doux){Encre.vers({zoom:1.25},1.4);await attends(1.5)}
 else{Encre.vers({zoom:1.5},.24);await attends(.45);if(i==1){noirNet(1);await attends(.16);E.zoom=2.1;noirNet(0);cogne(1.6)}Encre.vers({zoom:i==1?8:6.5},.5);cogne(1.4);await attends(.5)}
 noirNet(1);E.souffle=sou;await attends(i==1?1.7:1.2);Son.joue('acouphene',{g:1});await attends(2.6)}
// ---------- comment on meurt
const MORT={
 // Personne dehors. Tu refermes. Et ça sonne derrière toi
 async vide(){Son.joue('loquet',{p:P.bras});await attends(.35);Son.joue('grince',{p:P.porte,g:.9});S.noir=false;va('ouvert10',.9);Son.niv('vent',.45,.8);Encre.vers({noir:0},.5);await attends(2.4);await dire(null,'v_vide',.8);Encre.vers({zoom:1.3},4);await attends(1.8);
  Encre.vers({noir:1},.5);await attends(.5);Son.joue('porte',{p:P.porte,g:.7,v:1.25,a:.2});await attends(.5);Son.joue('barre',{p:P.bras,g:.8});va('porte0',.01);Encre.vers({lampe:.3,lune:.5,noir:0},.8);Son.niv('vent',.1,1.5);await attends(hasard(2.6,5.5));
  muet(.4);E.souffle=0;await attends(1.7);Son.bracelets([0,0,0],{p:[.35,-.1,1.3],g:1.2,pas:.62});bruit('s_derriere',2.6);await attends(3.1);
  noirNet(1);Encre.montre('dos1',.01);Son.regarde('dos');Encre.vers({lampe:.10,lune:.5,amb:.05,zoom:1.04,haut:0,neige:0,flou:.4},.001);await attends(.35);Encre.vers({noir:0},1.1);Encre.vers({lampe:.55,zoom:1.12},2.4);await attends(hasard(1.6,3));
  noirNet(1);await attends(hasard(.3,.9));Son.joue('os',{p:[0,.3,1],g:1});Encre.montre('dos2',.01);Encre.vers({lampe:.6,lune:.5,amb:.08,zoom:1.05},.001);await attends(.1);noirNet(0);await attends(hasard(.7,1.5))},
 // Elle est là, elle sourit. Le visage se décroche
 async seuil({a,b,o}){Son.joue('loquet',{p:P.bras});await attends(.3);Son.joue('grince',{p:P.porte,g:.9});muet(.3);S.noir=false;E.souffle=0;E.fx=0;E.fy=.12;Encre.montre(o,.9);Encre.vers({lampe:.62,lune:.55,amb:.12,noir:0,neige:.6,zoom:1.04,haut:0},.9);await attends(1.2);Encre.vers({zoom:1.22},2.6);await attends(1.9);
  await cil(a,{fx:0,fy:0,zoom:1.02,lampe:.24,lune:.6,amb:.1,neige:0});Encre.vers({zoom:1.12,neige:0,lampe:.5,lune:.6,amb:.1},1.7);await attends(hasard(1.6,2.8));
  Son.joue('gorge',{g:1,v:.55});Son.joue('os',{g:1});await cil(b,{lampe:.75});Encre.vers({zoom:1.26,lampe:1},.7);cogne(.35,[30,60,30,60]);await attends(.85)},
 // La vieille : une braise dans la paume, puis la main se referme sur toi
 async vieille(){Son.joue('loquet',{p:P.bras});await attends(.35);Son.joue('grince',{p:P.porte,g:.9});S.noir=false;va('ouvert11',.9);Encre.vers({noir:0,gel:.1},.6);Son.niv('vent',.5,.8);await attends(2);await dire('pres','vd1',.5);Object.assign(E,{fx:-.05,fy:-.06});Encre.vers({zoom:1.75},3.2);await attends(1.9);muet(.5);await attends(hasard(1,2.2));
  E.fx=-.21;E.fy=-.15;await cil('ouvert12',{zoom:1.1,lampe:.9,lune:.6,amb:.2,neige:0});Son.cri('choc',O.doux);cogne(1.5,[180,40,120]);Encre.vers({zoom:O.doux?1.6:4.5},.55);await attends(.55);noirNet(1);Son.joue('griffe',{p:P.porte,g:.8,v:1.3});await attends(.7);Son.joue('frappe',{p:[0,0,1.6],g:1.2,v:.8});cogne(.8,90);await attends(.4);Son.joue('barre',{p:[0,-.1,1.7],g:.7});Son.niv('vent',.9,.5);Son.niv('siffle',.7,.5);await attends(1.4);await dire(null,'vd2',1);muet(.08);await attends(1.2)},
 // Noir complet. Un souffle. Deux allumettes
 async noir({a,b}){muet(.6);Encre.vers({noir:1},.5);await attends(2.8);E.souffle=0;const s=Son.joue('peur',{p:[.32,.12,.12],g:1.7,v:.55});bruit('s_oreille',3);await attends(3.6);s.stop?.(.1);await attends(1);
  const l=async(n,z,d)=>{Encre.montre(n,.01);Object.assign(E,{fx:0,fy:0});Encre.vers({lampe:0,lune:0,amb:0,zoom:z,neige:0,haut:0,gel:0,flou:.4},.001);Son.joue('allume',{p:[0,-.1,-.4],g:1.3});await attends(.2);noirNet(0);Encre.vers({lampe:.62},.35);await attends(d);Encre.vers({lampe:0},.25);await attends(.3);noirNet(1)};
  await l(a,1.3,hasard(1.7,2.6));await attends(hasard(1,2));Son.joue('os',{p:[0,0,-.4],g:1});await attends(1.3);await l(b,1.5,hasard(.8,1.4))}};
// La deuxième fois, « vide » devient « seuil » : on ne revoit pas deux fois la même mort
async function mort(k,{q='vide',a='mue1',b='mue2',o='ouvert3'}={}){faute();dur(1,1.5);actions([]);lieux(false);mets('voix');mets('bruit');coeur(0);const c=partie.err.c;if(q=='vide'&&c==2)q='seuil';const sou=E.souffle||1;await MORT[q]({a,b,o});E.souffle=sou;await bond(c-1);await prise(k);throw{fin:k}}
// ---------- la voix volée : tu es dehors, elle rentre à ta place
async function prise(k){const c=partie.err.c,w=S.tiziri&&S.f3!='t'?'t':S.maman&&S.f3!='m'&&k!='f_mort2'?'m':'j',vue=async()=>{Encre.montre('porte0',.01);Object.assign(E,{fx:0,fy:0});Encre.vers({lampe:.16,lune:.42,amb:.03,zoom:1.1,neige:0,haut:0,flou:.4,gel:0,dur:0},.001);await attends(.1);Encre.vers({noir:0},2.2);Encre.vers({zoom:1.3},14)},entre=async()=>{Son.joue('barre',{p:P.bras,g:.9});await attends(1.6);Son.joue('loquet',{p:P.bras});await attends(.7);Son.joue('grince',{p:P.porte,g:1});await attends(1.1)};
 mets('voix');await attends(1);
 // le froid t'a prise : cette fois, c'est la vraie qui rentre
 if(k=='i_froid'){Son.niv('vent',.2,2);await vue();await attends(1.6);await frappe(S.s2||[.4,.8],{p:P.porte,g:.8});await attends(1.2);await dire('m','v_ma',1);await attends(1.6);await dire('toi','v_en',1.4);Son.joue('loquet',{p:P.porte});await attends(.7);Son.joue('grince',{p:P.porte,g:1});await attends(1);noirNet(1);muet(.05);return attends(1.6)}
 if(c<3){Son.niv('vent',.16,2.5);Son.niv('feu',.18,2.5);await vue();await attends(1.4);if(c==1)await dire(null,'v_dans',1);await attends(1);await frappe(S.s2||[.95,.95],{p:P.porte,g:.85,v:.94});await attends(1.6);await dire(w,'v_q'+c,1.6);if(c==2)await attends(1);await dire('toi','v_r'+c,1.8);await entre()}
 else{Son.niv('feu',.25,2.5);await attends(1.4);Son.joue('grince',{p:P.porte,g:.9});await attends(2.4);await dire('toi','v_r3',1.4);await dire(w,'v_q3',2);await attends(.8);Son.bracelets([0,1,2].map(i=>i==S.fele),{p:[0,-.1,.8],g:.6,pas:.5});await attends(2.4);await dire(null,'v_n3',1.2)}
 noirNet(1);muet(.05);await attends(1.8)}
// ---------- un seul gros sursaut par nuit, jamais au même endroit que la nuit d'avant
const CHOCS={1:['oeil','vitre'],2:['vitre','porte'],3:['fixe','porte']};
const tireChoc=n=>{const l=CHOCS[n],d=lit('choc'+n,null),r=l.filter(k=>k!=d);return r[Math.floor(Math.random()*r.length)]};
const arme=k=>S.choc==k&&!S.chocFait,fait=()=>{S.chocFait=true;ecrit('choc'+nuit,S.choc)};
// Il n'y a plus personne à la fenêtre. Tu respires. Et elle est contre la vitre
function vitre(){if(!arme('vitre'))return;attends(hasard(1.4,3.2)).then(async()=>{if(S.ici!='fen'||!libre||!arme('vitre'))return;fait();apercu('vitre');const d=S.du||0;Encre.montre('fen6',.01);Encre.vers({lampe:.4,lune:.85,amb:.1,noir:0},.001);Son.cri('choc',O.doux);Son.joue('frappe',{p:P.fen,g:1.2,v:1.2});cogne(1.3,[120,30,160]);dur(1,.05);E.fx=.47;E.fy=.18;Encre.vers({zoom:1.7},.5);await attends(1.15);noirNet(1);E.fx=E.fy=0;coeur(.9);await attends(.5);Encre.vers({zoom:1.06},.001);if(S.ici=='fen')va('fen0',.01);Encre.vers({noir:0},.5);dur(d,4);await attends(5);coeur(.25)}).catch(()=>{})}
// Un seul coup, énorme, dans le plus grand silence
async function coupPorte(){if(!arme('porte'))return;fait();const d=S.du||0;muet(.8);await attends(hasard(3,5.5));Son.cri('choc',O.doux,.7);Son.joue('frappe',{p:P.porte,g:1.5});cogne(1.6,[200]);dur(1,.05);coeur(.9);bruit('s_coup',2);await attends(4);dur(d,3);coeur(.2);piece2();await attends(4)}
// Le feu s'éteint. Quand il revient, tout le monde te regarde
async function fixe(){if(!arme('fixe'))return;fait();muet(.4);Son.joue('eteint',{p:P.feu,g:.8});Encre.vers({lampe:0,lune:.05,amb:0,noir:.96},.7);await attends(hasard(3.4,5));noirNet(1);Encre.montre(S.tiziri?'fixe1':'fixe2',.01);Encre.vers({lampe:.95,lune:.4,amb:.12,zoom:1.06},.001);E.fx=0;E.fy=-.2;await attends(.1);noirNet(0);Son.cri('choc',O.doux,.75);cogne(.9,[90,30,90]);dur(1,.02);Encre.vers({zoom:1.24},1.6);await attends(1.6);noirNet(1);E.fy=0;dur(0,.5);Encre.vers({zoom:1.06},.01);await attends(2.2);Son.joue('flamme',{p:P.feu,g:.4});ambiance({feu:.7,vent:.15,siffle:.1,jedda:.4},2);va(cercle3(),.01);Encre.vers({noir:0},2);coeur(.5);await attends(6);coeur(0)}
// ---------- l'accueil : on frappe, et parfois quelqu'un d'autre est là
const porteMenu=(d=1.2,n='porte2')=>{$('acc').classList.remove('nuit');Object.assign(E,{fx:0,fy:0,souffle:1});Encre.montre(n,.01);Encre.vers({lampe:.5,lune:1,amb:.05,zoom:1.32,haut:.12,neige:0,dur:.7,gel:0,flou:.4,noir:0},d)};
const bruitMenu=(d=2)=>{Son.niv('vent',.3,d);Son.niv('siffle',.14,d);Son.niv('feu',.12,d)};
async function vieMenu(){Son.regarde('porte');let vu=false;
 // après la première mort, on est sûr de la voir une fois. Ensuite, c'est rare
 if(lit('visage',0)==1){bruitMenu();await attends(hasard(3.5,6));vu=await visageMenu()}
 for(let i=0;;i++){bruitMenu();if(i||vu){await attends(hasard(8,15));bruitMenu();for(let k=0;k<5;k++){Son.joue('pas'+k,{p:[0,-.6,-9+k*1.5],hors:1,g:1.3,v:.86});await attends(.8)}Encre.montre('porte2',1.2);await attends(hasard(1.5,3))}else await attends(hasard(3,5));
  for(let r=0,n=Math.random()<.5?2:1;r<n;r++){const g=r?.5:.85;for(let k=0;k<3;k++){Son.joue('coup'+k,{p:P.porte,g});E.coup=Math.max(E.coup,O.doux?.08:.3*g);await attends(r?.62:.95)}await attends(hasard(3,6))}
  Encre.montre('porte0',1.6);await attends(hasard(4,8));if(!vu&&lit('visage',0)>1&&Math.random()<.35)vu=await visageMenu()}}
// La lumière baisse, le titre s'efface. Aucun cri : elle regarde, c'est tout
async function visageMenu(){if(!$('opt').hidden||!$('cre').hidden||!$('app').hidden)return false;try{await Encre.charge('dos2')}catch{return false}await attends(.05);
 $('acc').classList.add('nuit');for(const n of['vent','siffle','feu'])Son.niv(n,0,1.6);Encre.vers({noir:1},1.7);await attends(3.1);if(!Encre.a('dos2')||!$('opt').hidden){porteMenu(1.2,'porte0');return false}
 ecrit('visage',2);Encre.montre('dos2',.01);Object.assign(E,{fx:0,fy:0,souffle:.4});Encre.vers({lampe:.05,lune:.3,amb:.02,zoom:1.06,haut:0,dur:0},.001);Son.niv('peur',.22,3);await attends(.15);Encre.vers({noir:0},2.6);Encre.vers({lampe:.42,lune:.55,zoom:1.16},4.6);await attends(hasard(4.8,6.2));
 noirNet(1);Son.niv('peur',0,.05);await attends(1.5);porteMenu(1.8,'porte0');bruitMenu(3);return true}

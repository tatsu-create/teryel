// Écran d'ouverture, crédits, installation sur le téléphone, jeu sans réseau
const App=(()=>{
const UA=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(UA)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1,android=/Android/.test(UA);
const reseau=/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Bytedance|Snapchat|Line\//.test(UA);// ces applications ouvrent les liens dans un navigateur qui ne sait pas installer
let cadre=true;try{cadre=window.top!==window}catch{}
const installe=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true;
const auMenu=()=>!$('acc').hidden&&$('opt').hidden&&$('cre').hidden&&$('app').hidden;
// ---------- écran d'ouverture : il s'en va quand la porte est prête, jamais avant deux secondes
function ouvre(){const d=$('deb');if(!d||d.dataset.fin)return;d.dataset.fin=1;setTimeout(()=>{d.classList.add('fin');setTimeout(()=>d.remove(),1300)},Math.max(0,2200-performance.now()))}
// ---------- installer
let offre=null;const montre=()=>{$('ins').hidden=cadre||installe()||!(offre||ios||android)};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();offre=e;montre()});
addEventListener('appinstalled',()=>{offre=null;$('ins').hidden=true;$('app').hidden=true;tout()});
const PART='<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>',PLUS='<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 8v8M8 12h8"/></svg>',MENU='<svg viewBox="0 0 24 24"><path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="4" stroke-linecap="round"/></svg>',PORTE='<svg viewBox="0 0 24 24"><rect x="5" y="2.5" width="14" height="19"/><path d="M12 2.5v19M8 12h1M15 12h1"/></svg>';
function etapes(){const l=reseau?[[MENU,'i_nav']]:ios?[[PART,'i_part'],[PLUS,'i_ecran'],[PORTE,'i_ouvre']]:[[MENU,'i_menu'],[PLUS,'i_inst'],[PORTE,'i_ouvre']];
 $('eta').replaceChildren(...l.map(([s,k])=>{const e=document.createElement('li'),p=document.createElement('span');e.innerHTML=s;p.dataset.t=k;p.textContent=T(k);e.append(p);return e}));$('cop').hidden=!reseau}
$('ins').onclick=async()=>{Son.C?.resume();if(offre){const o=offre;offre=null;o.prompt();try{await o.userChoice}catch{}montre();return}etapes();$('app').hidden=false;$('apr').focus()};
$('apr').onclick=()=>{$('app').hidden=true;$('ins').focus()};
$('cop').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(location.href.split('#')[0])}catch{ok=false}const s=$('cop').firstChild;s.textContent=ok?T('copie'):location.href;setTimeout(()=>s.textContent=T(s.dataset.t),4000)};
// ---------- crédits
$('bcr').onclick=()=>{$('cre').hidden=false;$('cre').scrollTop=0;$('crr').focus()};$('crr').onclick=()=>{$('cre').hidden=true;$('bcr').focus()};
const ferme=()=>{for(const[p,b]of[['cre','crr'],['app','apr']])if(!$(p).hidden){$(b).click();return true}return false};
// ---------- sans réseau : installé, le jeu se télécharge en entier. Dans le navigateur, il ne prend que ce qu'il montre
let etat=null;const dis=()=>{$('hl').textContent=etat==null?'':etat>=1?T('hl_ok'):etat<0?T('hl_non'):T('hl')+' '+Math.floor(etat*100)+' %'};
async function tout(){if(cadre||!('serviceWorker'in navigator))return;try{navigator.storage?.persist?.();const r=await navigator.serviceWorker.ready;r.active.postMessage('tout')}catch{}}
if(!cadre&&'serviceWorker'in navigator&&isSecureContext){const sw=navigator.serviceWorker,avait=!!sw.controller;let neuf=false;
 sw.addEventListener('message',e=>{if(e.data?.n!=null){etat=e.data.n<0?-1:e.data.n/e.data.tot;dis()}});
 sw.addEventListener('controllerchange',()=>{if(avait)neuf=true});
 sw.register('sw.js',{updateViaCache:'none'}).then(r=>{if(installe())tout();
  // une nouvelle version n'arrive qu'à l'accueil, jamais au milieu d'une nuit
  setInterval(()=>{if(!auMenu())return;if(neuf)location.reload();else if(r.waiting&&avait)r.waiting.postMessage('maj')},2500)}).catch(()=>{})}
// ---------- on joue avec les oreilles : l'écran ne doit pas s'éteindre pendant une nuit
let veille=null;setInterval(async()=>{if(pause||document.hidden){veille?.release().catch(()=>{});veille=null}else if(!veille&&navigator.wakeLock)try{veille=await navigator.wakeLock.request('screen');veille.addEventListener('release',()=>veille=null)}catch{}},3000);
montre();return{ouvre,ferme,dis,etapes}})();

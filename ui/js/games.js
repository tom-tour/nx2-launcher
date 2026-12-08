// Games page: the list, the game being played, and under each game what the reports say of each emulator.
// Time played and last game, as NX2 Launcher counts them.
function durHtml(s){const m=Math.round(s/60);if(m<1)return'<span>moins d\'une minute</span>';const h=Math.floor(m/60),r=m%60;return`<span translate="no">${h?h+' h'+(r?' '+String(r).padStart(2,'0'):''):r+' min'}</span>`}
function agoHtml(t){const d=new Date(t*1000),day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate());const n=Math.round((day(new Date())-day(d))/864e5);if(n<=0)return'<span>aujourd\'hui</span>';if(n==1)return'<span>hier</span>';if(n<30)return`<span>il y a ${n} jours</span>`;return`<span translate="no">${esc(d.toLocaleDateString(lang=='fr'?'fr-FR':lang,{day:'numeric',month:'short',year:'numeric'}))}</span>`}
const CLOCK='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
// Always one line, even before the first game, so that every card lines up.
function playHtml(g){return g.played?`<p class="muted small playt" title="Temps de jeu · Dernière partie">${CLOCK}${durHtml(g.played)} · ${agoHtml(g.last)}</p>`:`<p class="muted small playt">${CLOCK}<span>Pas encore lancé</span></p>`}
function renderGames(){const missing=[];if(!S.keys)missing.push('les clés');if(!S.firmware)missing.push('le firmware');if(!S.emulators.some(e=>e.present))missing.push('un émulateur');
$('setupBar').innerHTML=sessionHtml()+voteHtml()+(missing.length?`<div class="card row between"><div><b>Il manque ${missing.join(', ')}.</b><p class="muted small">L'installation guidée aide à tout préparer.</p></div><button class="btn primary" onclick="openWizard()">Installation guidée</button></div>`:'');
gameTools();renderGameList()}
let COMPAT=null,VOTE=null;
// After a long enough game: how did it go ? The vote counts in NX2 Compat with the build, the card maker and the system.
function voteHtml(){if(!VOTE||SESSION)return'';const b=(Verdict.buildKey(VOTE.build)||[]).join('.')||VOTE.build;
  return `<div class="card vote"><div><b>Comment s'est passé ${esc(VOTE.game)} avec ${esc(VOTE.forkName)}${b?' '+esc(b):''} ?</b>
  <p class="muted small">Le vote est envoyé anonymement à NX2 Compat, avec seulement le build, la marque de la carte graphique et le système. Il aide les autres joueurs à choisir. Désactivable dans Réglages.</p></div>
  <div class="row"><button class="btn" onclick="sendVote('good')"><i class="emdot works"></i>Bien</button><button class="btn" onclick="sendVote('mid')"><i class="emdot mixed"></i>Bof</button><button class="btn" onclick="sendVote('bad')"><i class="emdot fails"></i>Ne marche pas</button><button class="btn" onclick="skipVote()">Plus tard</button></div></div>`}
async function loadVote(){try{VOTE=(await call('vote_pending')).ask||null}catch(e){VOTE=null}renderGames()}
async function sendVote(r){if(await act('vote',{result:r})){VOTE=null;renderGames()}}
async function skipVote(){await act('vote_skip');VOTE=null;renderGames()}
let SESSION=null,OTHER=false,CLOSING=null,sessionTick=0,IMGFILE='',IMGNAME='';
function sessionHtml(){if(!SESSION||SESSION.file)return OTHER&&!SESSION?'<div class="card muted">Un émulateur est ouvert hors de NX2 Launcher.</div>':'';return `<div class="card row between"><div><b>Émulateur ouvert :</b> <span translate="no">${esc(SESSION.emu)}</span></div>${closeBtn()}</div>`}
// One button per game, as in Steam: Jouer, Lancement..., Arrêter, Fermeture..., then Forcer la fermeture if the emulator does not close.
const ICO={play:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',stop:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor"/></svg>',wait:'<svg class="ico spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg>',x:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'};
let LAUNCHING=null;
function closeBtn(){const late=CLOSING&&Date.now()-CLOSING>8000;return late?`<button class="btn force" onclick="forceClose(this)">${ICO.x}Forcer la fermeture</button>`:CLOSING?`<button class="btn wait" aria-disabled="true">${ICO.wait}Fermeture...</button>`:`<button class="btn stop" onclick="closeGame()">${ICO.stop}Arrêter</button>`}
function gameAction(g,f){if(SESSION&&SESSION.file==g.file)return closeBtn();if(LAUNCHING&&LAUNCHING.file==g.file)return `<button class="btn wait" aria-disabled="true">${ICO.wait}Lancement...</button>`;return `<button class="btn play" onclick="play('${f}')">${ICO.play}Jouer</button>`}
// On the cover of the game being played: since when. Updated in place, so that the page does not move.
const liveMin=()=>SESSION&&SESSION.start?Math.max(0,Math.floor((Date.now()/1000-SESSION.start)/60)):null;
function liveHtml(g){if(!SESSION||SESSION.file!=g.file)return'';const m=liveMin();return `<span class="live"><i></i><span>En cours</span>${m===null?'':` · <span translate="no" class="lm">${m} min</span>`}</span>`}
function tickLive(){const m=liveMin();if(m!==null)document.querySelectorAll('.live .lm').forEach(e=>{const t=m+' min';if(e.textContent!=t)e.textContent=t})}
async function closeGame(){if(CLOSING)return;CLOSING=Date.now();renderGames();if(await act('game_close',{force:false}))setTimeout(()=>{if(CLOSING)renderGames()},8200);else{CLOSING=null;renderGames()}}
async function forceClose(b){if(armFirst(b,'Confirmer : une partie non sauvegardée sera perdue'))return;if(await act('game_close',{force:true})){CLOSING=null;pollSession()}}
async function pollSession(){try{sessionTick++;const r=await call('game_session',{other:sessionTick%5==1});const before=JSON.stringify([SESSION,OTHER]);const ended=SESSION&&SESSION.file&&!r.session;const wasOther=OTHER;SESSION=r.session||null;if(LAUNCHING&&((SESSION&&SESSION.file==LAUNCHING.file)||Date.now()-LAUNCHING.t>60000))LAUNCHING=null;if(ended)refresh().then(loadVote);if(r.other!==undefined&&r.other!==null)OTHER=r.other;if((ended||(wasOther&&!OTHER))&&CTL)ctlReload();if(!SESSION)CLOSING=null;if(!ended&&before!=JSON.stringify([SESSION,OTHER]))renderGames();else tickLive()}catch(e){}}
// Not while NX2 Launcher is minimized: it looks again as soon as it is shown.
setInterval(()=>{if(!document.hidden)pollSession()},3000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pollSession()});
async function loadCompat(){try{COMPAT=await call('compat');renderGames();renderCatalogue()}catch(e){COMPAT=null}loadVote()}
// Under each game: one pastille per emulator the reports count, worked out for this player's build and hardware (verdict.js).
// Green playable, orange not sure yet, grey too few reports, red does not work. A click opens the Reports tab of the game, which says why.
// A game without an emulator of its own (none chosen, and no default in the settings) is played with the one its
// reports rate best on this PC, among those NX2 Launcher knows; nothing is chosen when no report says one works.
function emuSuggest(g){const l=verdictsOf(g);if(!l)return'';const m=COMPAT.mine||{};const x=l.find(x=>x.verdict=='works'&&m[x.fork]);return x?m[x.fork].emu:''}
function emuSelect(g){const f=attr(g.file.replace(/\\/g,'\\\\').replace(/'/g,"\\'")),sug=g.emu?'':emuSuggest(g);
  const head=`<option value="" ${g.emu?'':'selected'}>${g.emu?'Selon les rapports':sug?`${esc(sug)} · selon les rapports`:'Choisir un émulateur'}</option>`;
  return`<select onchange="setEmu('${f}',this.value).then(refresh)">${head}${S.emulators.map(e=>`<option value="${attr(e.name)}" ${e.name==g.emu?'selected':''}>${esc(e.name)}</option>`).join('')}</select>`}
// Worked out once per game and per reading of the reports: the list is drawn again often (search, session, votes).
const VCACHE=new WeakMap();
function verdictsOf(g){if(!COMPAT||!COMPAT.stats||!COMPAT.stats.games)return null;let m=VCACHE.get(COMPAT);if(!m){m=new Map();VCACHE.set(COMPAT,m)}const k=g.file+'|'+g.name;if(!m.has(k))m.set(k,verdictsNow(g));return m.get(k)}
function verdictsNow(g){const c=(COMPAT.games||{})[g.file]||{};const game=Verdict.findGame(COMPAT.stats,c.ids,c.name||g.name);if(!game)return [];const builds={};for(const[f,m]of Object.entries(COMPAT.mine||{}))if(m.installed&&m.build)builds[f]=m.build;return Verdict.forGame(COMPAT.stats,game,COMPAT.hw||{},builds)}
const VK={works:['Jouable','ok','works'],mixed:['Pas encore sûr','warn','mixed'],few:['Trop peu de rapports','','few'],fails:['Ne marche pas','bad','fails'],unknown:['Aucun rapport','','few']};
const pctOf=v=>Math.round(100*v);
function chipHtml(g,x){const m=(COMPAT.mine||{})[x.fork];return `<span class="emchip${m&&m.emu==g.emu?' cur':''}"><i class="emdot ${VK[x.verdict][2]}"></i><span translate="no">${esc(x.name)} ${x.n?pctOf(x.share)+' %':'?'}</span></span>`}
function hwText(x){const h=COMPAT.hw||{};if(x.level=='all')return '<span>tous les matériels</span>';return `<span translate="no">${esc(x.level=='card+system'?h.gpu+' + '+h.os:x.level=='card'?h.gpu:h.os)}</span>`}
function emRowHtml(g,x){const m=(COMPAT.mine||{})[x.fork],v=VK[x.verdict];
  const btn=m?(m.emu==g.emu?'':(m.installed?`<button class="btn" data-file="${attr(g.file)}" data-emu="${attr(m.emu)}" onclick="recUse(this)">Utiliser</button>`:`<button class="btn" data-name="${attr(m.emu)}" onclick="recInstall(this)">Installer</button>`)):(((COMPAT.stats.emulators||{})[x.fork]||{}).repos||[''])[0].startsWith('https://github.com/')?`<button class="btn" data-name="${attr(x.name)}" data-repo="${attr(COMPAT.stats.emulators[x.fork].repos[0])}" onclick="recAdd(this)">Ajouter</button>`:'';
  return `<div class="emrow"><div class="l"><p><i class="emdot ${v[2]}"></i><b translate="no">${esc(x.name)}</b> <span class="pill ${v[1]}">${v[0]}</span>${m&&m.emu==g.emu?' <span class="pill">Choisi pour ce jeu</span>':''}</p>
  <p class="muted small">${x.n?`<span>Jouable ou parfait :</span> <span translate="no">${pctOf(x.share)} % (${pctOf(x.low)}–${pctOf(x.high)} %) · ${x.n}</span> <span>rapport(s)</span>`:'<span>Aucun rapport</span>'}</p>
  <p class="muted small"><span>Matériel :</span> ${hwText(x)}${x.build?` · <span>${x.mine?'Build utilisé':'Dernier build'}</span> <span translate="no">${esc((Verdict.buildKey(x.build)||[]).join('.')||x.build)}</span>`:''}</p>
  ${x.builds.length?`<p class="muted small"><span>Jouables par build :</span> <span translate="no">${x.builds.map(b=>`${esc(b.build)} : ${b.good}/${b.n}`).join(' · ')}</span></p>`:''}</div>${btn?`<div class="v">${btn}</div>`:''}</div>`}
function recHtml(g){const l=verdictsOf(g);if(l===null)return '';if(!l.length)return '<p class="emdots muted small">Pas de données pour ce jeu</p>';
  return `<button class="emdots" title="Ce que disent les rapports" data-file="${attr(g.file)}" data-name="${attr(g.name)}" onclick="openSheet(this.dataset.file,this.dataset.name,'rep')">${l.slice(0,4).map(x=>chipHtml(g,x)).join('')}${l.length>4?`<span translate="no">+${l.length-4}</span>`:''}</button>`}
setInterval(()=>{if(COMPAT)loadCompat()},3600e3);
async function recUse(b){await act('set_game_emu',{file:b.dataset.file,emu:b.dataset.emu});await refresh();toast('Émulateur changé pour ce jeu.')}
async function recInstall(b){if(await act('emu_install',{name:b.dataset.name},b.dataset.name+' : préparation...')){await refresh();loadCompat()}}
async function recAdd(b){const name=b.dataset.name.replace(/[^A-Za-z0-9 ._-]/g,'').replace(/\s+/g,' ').trim().slice(0,40);if(await act('emu_add_github',{name,repo:b.dataset.repo,filter:''},'Vérification du dépôt...')){await refresh();await loadCompat();const e=$('emus');if(e&&e.innerHTML)loadEmus()}}
function renderCatalogue(){const el=$('catalogue');if(!el||!COMPAT)return;const list=COMPAT.catalogue||[];el.innerHTML=!list.length?'':`<div class="card"><h2 style="margin:0">Autres émulateurs</h2><p class="muted small">Ceux dont NX2 Compat compte les rapports, et qui ne sont pas encore dans la liste.</p>${list.map(f=>`<div class="row between" style="margin-top:12px"><b translate="no">${esc(f.name)}</b><button class="btn" data-name="${attr(f.name)}" data-repo="${attr(f.repo)}" onclick="recAdd(this)">Ajouter</button></div>`).join('')}</div>`}

// --- Search and sort of the list ---
let GQ='',GSORT='name';try{GSORT=localStorage.getItem('gameSort')||'name'}catch(e){}
const fold=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function gameTools(){const el=$('gameTools');if(!el)return;if(S.games.length<2){el.innerHTML='';return}
  if(!$('gameSearch'))el.innerHTML=`<div class="gtools"><input type="text" id="gameSearch" placeholder="Rechercher un jeu" aria-label="Rechercher un jeu" autocomplete="off" oninput="GQ=this.value;clearTimeout(GQT);GQT=setTimeout(renderGameList,120)" onkeydown="if(event.key=='Escape'&&this.value){event.stopPropagation();this.value='';GQ='';renderGameList()}"><div class="seg small" id="gameSort"></div></div>`;
  $('gameSort').innerHTML=[['name','Nom'],['last','Dernière partie'],['played','Temps de jeu']].map(([k,t])=>`<button class="${GSORT==k?'on':''}" onclick="setGameSort('${k}')">${t}</button>`).join('')}
let GQT=0;
function setGameSort(k){GSORT=k;try{localStorage.setItem('gameSort',k)}catch(e){}gameTools();renderGameList()}
// Every word typed must be in the name, accents aside. The list comes sorted by name from NX2 Launcher.
function shownGames(){const words=fold(GQ).split(/\s+/).filter(Boolean);const list=S.games.filter(g=>{const n=fold(g.name);return words.every(w=>n.includes(w))});
  if(GSORT=='last')list.sort((a,b)=>(b.last||0)-(a.last||0));else if(GSORT=='played')list.sort((a,b)=>(b.played||0)-(a.played||0));return list}
function renderGameList(){const list=shownGames();
  $('games').innerHTML=!S.games.length?`<div class="card muted">Aucun jeu pour l'instant : ajouter le dossier où ils se trouvent depuis la page Réglages, ou les placer dans le dossier des jeux de NX2 Launcher.</div>`:!list.length?'<div class="card muted">Aucun jeu ne correspond à la recherche.</div>':list.map(g=>`<div class="game${SESSION&&SESSION.file==g.file?' on':''}" data-file="${attr(g.file)}"><div class="cover" style="${g.cover?`background-image:url('${attr(g.cover)}')`:''}">${g.cover?'':esc(g.name[0]||'?')}<button class="gear" title="Fiche du jeu" aria-label="Fiche du jeu" data-file="${attr(g.file)}" data-name="${attr(g.name)}" onclick="openSheetFrom(this)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.900 4.900 7 7M17 17l2.100 2.100M2 12h3M19 12h3M4.900 19.100 7 17M17 7l2.100-2.100"/></svg>${g.own?'<i></i>':''}</button>${liveHtml(g)}</div><div class="b"><div class="hd"><b title="${attr(g.name)}">${esc(g.name)}</b>${playHtml(g)}</div>${recHtml(g)}${emuSelect(g)}${gameAction(g,attr(g.file.replace(/\\/g,'\\\\').replace(/'/g,"\\'")))}</div></div>`).join('')}
document.addEventListener('keydown',e=>{if((e.ctrlKey&&e.key.toLowerCase()=='f')&&$('p-games').classList.contains('on')&&$('gameSearch')){e.preventDefault();$('gameSearch').focus();$('gameSearch').select()}});

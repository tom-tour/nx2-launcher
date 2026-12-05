// Controller and arrow keys.
function padArea(){if($('imgBox').style.display=='block')return[$('panel')];const w=$('wiz');if(w.style.display=='block')return[w];const p=document.querySelector('.page.on');return[document.querySelector('aside'),p]}
function padItems(){return padArea().flatMap(a=>[...a.querySelectorAll('button,select,input,textarea,summary,a[href]')]).filter(e=>!e.disabled&&e.offsetParent!==null)}
// Up and down go to the next row, in reading order, and stay in the menu or in the page. Left and right
// keep to the same line when they can. With nothing further, the page itself scrolls, so that text without buttons is seen too.
function padScroller(el){for(let e=el;e&&e!=document.body;e=e.parentElement){const o=getComputedStyle(e).overflowY;if((o=='auto'||o=='scroll')&&e.scrollHeight>e.clientHeight+2)return e}return document.scrollingElement}
function padMove(dir){const items=padItems();if(!items.length)return;const cur=document.activeElement;if(!items.includes(cur)){items[0].focus();items[0].scrollIntoView({block:'nearest'});return}
  const vert=dir=='up'||dir=='down',area=vert?padArea().find(x=>x.contains(cur)):null;
  const a=cur.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;
  // Up and down count only what lies wholly above or below the current button: a button of the same line, a little
  // taller or lower (a card whose reports take two lines, a switch beside a list), is not the next row.
  const c=items.filter(e=>e!=cur&&(!area||area.contains(e))).map(e=>{const b=e.getBoundingClientRect();return{e,b,dx:b.left+b.width/2-ax,dy:b.top+b.height/2-ay}})
    .map(x=>({...x,along:{up:a.top-x.b.bottom,down:x.b.top-a.bottom,left:-x.dx,right:x.dx}[dir]})).filter(x=>vert?x.along>-4:x.along>4);
  let best=null;
  // The next row is the one of the nearest button; in it, the button most under or over the current one, else the closest beside.
  if(vert){const near=c.reduce((m,x)=>!m||x.along<m.along?x:m,null);if(near){const row=c.filter(x=>x.b.top<near.b.bottom-2&&x.b.bottom>near.b.top+2);
    const score=x=>{const o=Math.min(a.right,x.b.right)-Math.max(a.left,x.b.left);return o>0?-o:-o+Math.abs(x.dx)/1e4};best=row.reduce((m,x)=>!m||score(x)<score(m)?x:m,null)}}
  else{const line=c.filter(x=>x.b.top<a.bottom-2&&x.b.bottom>a.top+2),pool=line.length?line:c;let bs=1e9;for(const x of pool){const s=x.along+(line.length?0:Math.abs(x.dy)*2);if(s<bs){bs=s;best=x}}}
  if(vert){const sc=padScroller(cur),view=sc==document.scrollingElement?{top:0,bottom:innerHeight}:sc.getBoundingClientRect(),step=Math.round((view.bottom-view.top)*.6);
    // A button far beyond the screen: the page scrolls first, so that what is between them can be read.
    const far=best&&(dir=='down'?best.b.top>view.bottom+step*.5:best.b.bottom<view.top-step*.5);
    if(!best||far){sc.scrollBy({top:dir=='down'?step:-step,behavior:'smooth'});return}}
  if(best){best.e.focus();best.e.scrollIntoView({block:'nearest'})}}
// A list is opened with A before its choice moves, so that going past it changes nothing.
// Its choice is kept with A and put back with B, or when the list loses the focus.
let PADSEL=null;
function padSelOpen(sel){PADSEL={sel,was:sel.selectedIndex};sel.classList.add('padedit');$('statusText').textContent='Gauche ou droite pour choisir, A pour garder, B pour annuler.'}
function padSelClose(keep){const p=PADSEL;if(!p)return;PADSEL=null;p.sel.classList.remove('padedit');$('statusText').textContent='Prêt.';if(!keep)p.sel.selectedIndex=p.was;else if(p.sel.selectedIndex!=p.was)p.sel.dispatchEvent(new Event('change',{bubbles:true}))}
function padCycle(sel,d){const n=sel.selectedIndex+d;if(n<0||n>=sel.options.length)return;sel.selectedIndex=n}
document.addEventListener('focusout',e=>{if(PADSEL&&e.target==PADSEL.sel)padSelClose(false)});
function padPage(d){if($('wiz').style.display=='block')return;const i=pages.findIndex(([p])=>$('p-'+p).classList.contains('on'));const n=(i+d+pages.length)%pages.length;go(pages[n][0]);const b=$('n-'+pages[n][0]);b.focus()}
window.padAction=name=>{document.documentElement.dataset.pad='1';const cur=document.activeElement;if(PADSEL&&PADSEL.sel!=cur)padSelClose(false);if(PADSEL){if(name=='a'||name=='b')return padSelClose(name=='a');if(name=='left'||name=='up')return padCycle(cur,-1);if(name=='right'||name=='down')return padCycle(cur,1);return}if(['up','down','left','right'].includes(name))return padMove(name);if(name=='a'){if(cur&&cur.tagName=='SELECT'&&padItems().includes(cur))return padSelOpen(cur);if(cur&&padItems().includes(cur))cur.click();else padMove('down');return}if(name=='y'){const g=cur&&cur.closest&&cur.closest('.game');if(g)g.querySelector('.gear').click();return}if(name=='b'){if($('imgBox').style.display=='block')return closeBox();if($('wiz').style.display=='block'){if(wi>0)wiz(-1);return}const n=document.querySelector('nav button.on');if(n)n.focus();return}if(name=='lb')padPage(-1);if(name=='rb')padPage(1)};
let padHeld={},padSeen=false;
// The controllers are read by NX2 Launcher itself (SDL), the same on every system: one reading for the whole page,
// every 45 ms while the page moves with the controller or shows the Controller page. The page moves with its own
// controls from the Controller page, player 1's until they are set apart: A in NX2 Launcher is then the button that
// is A in the games. When the controller of those controls is not plugged in, the first one plugged in is used with
// the controls it gets when chosen. The controllers are let go while a game runs and while NX2 Launcher is not in front.
const NAV_CTL={up:'button_dup',down:'button_ddown',left:'button_dleft',right:'button_dright',a:'button_a',b:'button_b',y:'button_y',lb:'button_l',rb:'button_r'};
let PADSTATES=[],padBusy=false,padAt=0,padSeq=0,navCtlAt=0,navHeld=false;
function navFree(){return document.hasFocus()&&!SESSION&&!OTHER&&!(window.NAVPAUSE>Date.now())}
function padRead(now){if(padBusy||now-padAt<45)return;padBusy=true;padAt=now;
  if(!CTL&&now-navCtlAt>5000){navCtlAt=now;call('controls_get').then(c=>{if(!CTL)CTL=c}).catch(()=>{})}
  call('controls_states',{},2000).then(s=>{PADSTATES=s;padSeq++;navHeld=true;padStatesRead()}).catch(()=>{PADSTATES=[]}).finally(()=>{padBusy=false})}
function navRelease(){PADSTATES=[];if(!navHeld)return;navHeld=false;if(!$('p-pad').classList.contains('on')||!document.hasFocus())call('controls_release').catch(()=>{})}
// Who uses each new reading: the Controller page lights up what is pressed.
function padStatesRead(){if(typeof ctlStatesRead=='function')ctlStatesRead()}
// The controls a set of controls stands for now: themselves when their controller is plugged in, else those the first
// controller plugged in gets when chosen (asked once per controller; null until the answer comes).
let PADFALLBACK={};
function padPlugged(t){const p=pParse(t);return p.engine=='sdl'&&!!padState(p)}
function padControlsNow(c){if(!PADSTATES.length)return null;if(Object.values(c.buttons).some(padPlugged)||Object.values(c.sticks).some(padPlugged))return c;
  const d=PADSTATES[0],key=d.guid+':'+d.port,f=PADFALLBACK[key];if(f===undefined){PADFALLBACK[key]=null;call('controls_defaults',{device:{guid:d.guid,port:d.port}}).then(m=>{PADFALLBACK[key]={buttons:m.buttons||{},sticks:m.sticks||{},motions:{}}}).catch(()=>{})}return f||null}
// What the controller presses now for the page, worked out once per reading.
let navOn=null,navSeq=-1;
function navFromSdl(){if(navSeq==padSeq)return navOn;navSeq=padSeq;navOn=null;if(!CTL)return null;const c=padControlsNow(navPlayer().controls);if(!c)return null;
  // Only the controller: keys set in these controls are the keyboard's, which moves the page by itself.
  const pad=t=>pParse(t).engine=='sdl';
  const on={};for(const n in NAV_CTL)if(pad(c.buttons[NAV_CTL[n]])&&ctlActive(c.buttons[NAV_CTL[n]]))on[n]=1;
  const pos=pad(c.sticks.lstick)?ctlStickPos(c.sticks.lstick):null;if(pos){if(pos[0]<-.6)on.left=1;if(pos[0]>.6)on.right=1;if(pos[1]>.6)on.up=1;if(pos[1]<-.6)on.down=1}return navOn=on}
// While a control or a shortcut waits for a press, the buttons held are only noted: the press that sets it is still
// held when the wait ends, and acts on the page only once let go and pressed again.
function padPoll(now){const pageOn=$('p-pad').classList.contains('on'),free=navFree();
  if(document.hasFocus()&&(free||pageOn))padRead(now);else navRelease();
  const on=window.PADFAKE?PADFAKE():free?navFromSdl():null;
  if(window.PADHOLD){padHeld={};if(on)for(const n in on)padHeld[n]={t:Infinity,r:true};requestAnimationFrame(padPoll);return}
  if(on){if(!padSeen&&Object.keys(on).length){padSeen=true;$('padHint').textContent='A / B / Y / L / R';}for(const n in on){const h=padHeld[n];const move=['up','down','left','right'].includes(n);if(!h||(move&&now-h.t>(h.r?140:420))){padAction(n);padHeld[n]={t:now,r:!!h}}}for(const n in padHeld)if(!on[n])delete padHeld[n]}else padHeld={};
  requestAnimationFrame(padPoll)}
// Controls changed in an emulator's own window are read again when NX2 Launcher comes back in front.
window.addEventListener('focus',()=>{if(!$('p-pad').classList.contains('on'))call('controls_get').then(c=>{CTL=c}).catch(()=>{})});
requestAnimationFrame(padPoll);
// The mouse takes over again once it really moves: the page scrolling under a still pointer also sends mousemove, at the same place.
let padMouse=null;
document.addEventListener('mousemove',e=>{const at=e.screenX+','+e.screenY;if(padMouse!==null&&at!=padMouse)delete document.documentElement.dataset.pad;padMouse=at},{passive:true});
document.addEventListener('keydown',e=>{if(e.key=='F11'){e.preventDefault();return toggleFs()}if(e.key=='Escape'&&!PADSEL&&$('imgBox').style.display=='block')return closeBox();const t=e.target;if(t&&(t.tagName=='TEXTAREA'||(t.tagName=='INPUT'&&t.type!='checkbox'&&t.type!='radio')))return;if(t&&t.tagName=='SELECT'&&(e.key=='Enter'||(PADSEL&&e.key=='Escape'))){e.preventDefault();e.stopPropagation();return padAction(e.key=='Enter'?'a':'b')}const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(!m)return;e.preventDefault();padAction(m)});

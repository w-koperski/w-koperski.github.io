import type { Direction, Game } from './game';

const loaders=import.meta.glob<{create:()=>Game}>('./{snake,packet,stack}.ts');

const root=document.querySelector<HTMLElement>('#arcade')!;
const library=root.querySelector<HTMLElement>('.library')!;
const panel=root.querySelector<HTMLElement>('.play')!;
const message=library.querySelector('p')!;
const status=panel.querySelector<HTMLElement>('[role=status]')!;
const toggle=panel.querySelector<HTMLButtonElement>('.toggle')!;
const restart=panel.querySelector<HTMLButtonElement>('.restart')!;
const canvas=panel.querySelector('canvas')!;
let ctx:CanvasRenderingContext2D;
const [score,record]=panel.querySelectorAll('b');
const pl=document.documentElement.lang==='pl';
const labels=pl
  ? {ready:'Start',playing:'Pauza',paused:'Wznów',lost:'Koniec gry',won:'Wygrana!'}
  : {ready:'Start',playing:'Pause',paused:'Resume',lost:'Game over',won:'You win!'};
let origin:HTMLButtonElement | undefined;
let create:()=>Game;
let game:Game;
let timer:number;
let state:keyof typeof labels='ready';
let best=0;
let storageKey='';

function setState(next:typeof state){
  clearTimeout(timer);
  state=next;
  panel.dataset.state=state;
  const finished=state==='lost'||state==='won';
  status.textContent=finished?labels[state]:state==='paused'?(pl?'Wstrzymano':'Paused'):'';
  toggle.textContent=finished?(pl?'Zagraj ponownie':'Play again'):labels[state];
  restart.hidden=finished||state==='ready';
  if(state==='playing')schedule();
}

function draw(){
  ctx.clearRect(0,0,game.width,game.height);
  game.draw(ctx);
  score.textContent=String(game.score);
  if(game.score>best){
    best=game.score;
    try {sessionStorage.setItem(storageKey,String(best))} catch { /* Storage disabled */ }
  }
  record.textContent=String(best);
  if(game.result!=='playing')setState(game.result);
}

function schedule(){
  timer=window.setTimeout(()=>{
    game.tick();
    draw();
    if(state==='playing')schedule();
  },game.delay);
}

function start(ready=false){
  game=create();
  canvas.width=game.width*16;
  canvas.height=game.height*16;
  ctx.scale(16,16);
  canvas.style.width=`${game.width*24}px`;
  canvas.style.setProperty('--ratio',String(game.width/game.height));
  setState(ready?'ready':'playing');
  draw();
  toggle.focus();
}

library.querySelectorAll<HTMLButtonElement>('[data-game]').forEach(icon=>{
  icon.onclick=async()=>{
    origin=icon;
    message.textContent=pl?'Wczytywanie…':'Loading…';
    const id=icon.dataset.game!;
    try {
      const module=await loaders[`./${id}.ts`]();
      if(origin!==icon)return;
      const context=canvas.getContext('2d');
      if(!context)throw new Error('Canvas unavailable');
      ctx=context;
      create=module.create;
    } catch {
      if(origin===icon)message.textContent=pl?'Nie udało się wczytać gry. Spróbuj ponownie.':'Could not load game. Try again.';
      return;
    }
    message.textContent='';
    storageKey='arcade-'+id;
    best=0;
    try {best=Number(sessionStorage.getItem(storageKey))||0} catch { /* Storage disabled */ }
    library.hidden=true;
    panel.hidden=false;
    canvas.setAttribute('aria-label',icon.textContent!.trim());
    panel.querySelector('h2')!.textContent=icon.textContent!.trim();
    panel.querySelector('p')!.textContent=icon.dataset.hint!;
    start(true);
  };
});

function reset(){
  clearTimeout(timer);
  delete panel.dataset.state;
  library.hidden=false;
  panel.hidden=true;
  message.textContent='';
  origin=undefined;
}
function back(){
  const icon=origin;
  const playing=!panel.hidden;
  reset();
  if(playing)icon?.focus();
  else root.dispatchEvent(new Event('leave'));
}
root.addEventListener('reset',reset);
root.addEventListener('back',back);
root.querySelectorAll('button.back').forEach(button=>button.addEventListener('click',back));
toggle.onclick=()=>{
  if(game.result!=='playing')start();
  else setState(state==='playing'?'paused':'playing');
};
restart.onclick=()=>start();
function input(key:Direction){
  if(state==='ready')setState('playing');
  if(state!=='playing')return;
  game.input(key);
  draw();
}
panel.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(key=>{
  key.onclick=()=>input(key.dataset.key as Direction);
});
const arrows:Record<string,Direction>={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right'};
panel.addEventListener('keydown',event=>{
  if(state!=='ready'&&state!=='playing')return;
  if(event.ctrlKey||event.metaKey||event.altKey||!Object.hasOwn(arrows,event.key))return;
  event.preventDefault();
  input(arrows[event.key]);
});
function pause(){if(!panel.hidden&&state==='playing')setState('paused')}
panel.addEventListener('focusout',event=>{
  if(!(event.relatedTarget instanceof Node)||!panel.contains(event.relatedTarget))pause();
});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

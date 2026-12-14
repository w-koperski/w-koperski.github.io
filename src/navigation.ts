const still = matchMedia('(prefers-reduced-motion: reduce)');

export async function toTop() {
  const start = scrollY;
  if (!start) return;
  if (still.matches) return window.scrollTo(0,0);
  const duration = Math.min(470,180+start*.12);
  const began = performance.now();
  await new Promise<void>(resolve=>{
    function step(now:number) {
      const t=Math.min(1,Math.max(0,(now-began)/duration));
      window.scrollTo(0,start*(1-t)**3);
      if (t===1) resolve();
      else requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

export function dismissSample(panel:HTMLElement) {
  return panel.animate([{opacity:1},{opacity:0,transform:'translateY(4px)'}],
    {duration:still.matches?0:130,easing:'ease-out',fill:'forwards'});
}

export function navigation(desktop:MediaQueryList) {
  const shell=document.querySelector<HTMLElement>('.os-page .os-shell');
  let busy=false;
  window.addEventListener('pageshow',()=>{busy=false});

  async function visit(url:URL, from:HTMLAnchorElement) {
    if(busy)return;
    busy=true;
    await toTop();
    const home=/^\/(en\/?)?$/.test(url.pathname);
    if(shell) {
      if(home && !url.hash && desktop.matches && !still.matches)url.hash='zoom-out';
    } else if(!home && !from.closest('dialog')) {
      const enter=new CustomEvent('desk-enter',{cancelable:true,detail:{open:()=>location.assign(url)}});
      if(!document.dispatchEvent(enter))return;
    }
    if(home && !shell)busy=false;
    location.assign(url);
  }

  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const link=event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if(!link||link.hasAttribute('download')||link.target&&link.target!=='_self')return;
    const url=new URL(link.href);
    if(url.origin!==location.origin || /\.[^/]+$/.test(url.pathname))return;
    if(url.pathname===location.pathname && url.hash && url.hash!=='#desktop')return;
    event.preventDefault();
    void visit(url,link);
  });
  if(shell)document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||event.defaultPrevented||event.isComposing)return;
    if(document.querySelector('.nav-toggle[aria-expanded=true],dialog[open]'))return;
    if(event.target instanceof Element && event.target.matches('input,textarea,select'))return;
    shell.querySelector<HTMLAnchorElement>('.window-title a')?.click();
  });
}

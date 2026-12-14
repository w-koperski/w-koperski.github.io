// Sample the rendered UI at low resolution, only when its content changes.
// Text uses the colour of the nearest opaque surface behind it.
export function lightBezel(desktop: MediaQueryList) {
  const spill = document.querySelector<HTMLElement>('.screen-spill')!;
  const monitor = document.querySelector<HTMLDialogElement>('dialog[aria-labelledby="monitor-title"]');
  const sample = document.createElement('canvas');
  sample.width = sample.height = 8;
  const context = sample.getContext('2d',{willReadFrequently:true});
  if (!context) return;
  const ctx=context;
  const images = new WeakMap<HTMLImageElement,Uint8ClampedArray>();
  // Carry the current light across document loads instead of starting each
  // program with a dark rim and bringing the whole frame back up to white.
  const edges=['left','right','top','bottom'];
  if(desktop.matches && (!monitor || location.hash==='#desktop' || location.hash==='#zoom-out')){
    try {
      const saved=JSON.parse(sessionStorage.getItem('crt-light')??'null');
      if(Array.isArray(saved) && saved.length===4 && saved.every(color=>/^rgb\(\d+ \d+ \d+\)$/.test(color))) {
        edges.forEach((edge,i)=>spill.style.setProperty(`--${edge}`,saved[i]));
        spill.classList.add('lit');
      }
    } catch {}
  }
  window.addEventListener('pagehide',()=>{
    if(spill.classList.contains('lit')) {
      const colors=edges.map(edge=>spill.style.getPropertyValue(`--${edge}`));
      try {sessionStorage.setItem('crt-light',JSON.stringify(colors))} catch {}
    }
  });

  function colorAt(x:number,y:number) {
    let node = document.elementFromPoint(x,y);
    while (node) {
      if (node instanceof HTMLImageElement && node.naturalWidth && node.src.startsWith(location.origin+'/')) {
        let pixels=images.get(node);
        if (!pixels) {
          ctx.clearRect(0,0,8,8);
          ctx.drawImage(node,0,0,8,8);
          pixels=ctx.getImageData(0,0,8,8).data;
          images.set(node,pixels);
        }
        const rect=node.getBoundingClientRect();
        const i=4*(Math.floor((x-rect.left)*8/rect.width)+8*Math.floor((y-rect.top)*8/rect.height));
        if (pixels[i+3]>128) return [pixels[i],pixels[i+1],pixels[i+2]];
      }
      const rgb=getComputedStyle(node).backgroundColor.match(/[\d.]+/g)?.map(Number);
      if (rgb && (rgb[3]??1)>.65) return rgb;
      node=node.parentElement;
    }
    return [20,39,75];
  }

  let pending=0;
  function paint() {
    pending=0;
    if (!desktop.matches || (monitor && !monitor.open)) {
      spill.classList.remove('lit');
      return;
    }
    const bounds=(monitor ?? document.querySelector('.os-shell')!).getBoundingClientRect();
    const left=Math.max(innerWidth*.08,bounds.left), right=Math.min(innerWidth*.92,bounds.right);
    const top=innerHeight*.09,bottom=innerHeight*.91;
    // Sample a band rather than one point so passing a border doesn't flash.
    for (const edge of edges) {
      const total=[0,0,0];
      for (const depth of [.06,.18,.28]) {
        for(let i=0;i<9;i++) {
          const along=(i+.5)/9;
          const u=edge==='left'?depth:edge==='right'?1-depth:along;
          const v=edge==='top'?depth:edge==='bottom'?1-depth:along;
          const rgb=colorAt(left+(right-left)*u,top+(bottom-top)*v);
          for(let c=0;c<3;c++) total[c]+=rgb[c];
        }
      }
      const channels=total.map(value=>Math.round(value/27));
      spill.style.setProperty(`--${edge}`,`rgb(${channels.join(' ')})`);
    }
    spill.classList.add('lit');
  }
  function schedule() {
    if (!pending) pending=window.setTimeout(paint,80);
  }
  const changes=new MutationObserver(schedule);
  function connect() {
    changes.disconnect();
    if (desktop.matches) {
      changes.observe(monitor??document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open','aria-expanded']});
    }
    if(spill.classList.contains('lit'))schedule();
    else paint();
  }
  desktop.addEventListener('change',connect);
  for (const event of ['scroll','resize','pageshow','focusin','input','load','pointerover']) {
    window.addEventListener(event,()=>{if(desktop.matches && (!monitor || monitor.open))schedule()},true);
  }
  connect();
}

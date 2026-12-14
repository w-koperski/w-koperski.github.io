import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function mount(capable: MediaQueryList) {
  const desk = document.querySelector<HTMLElement>('.desk')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'workstation';
  canvas.setAttribute('aria-hidden','true');
  const context = canvas.getContext('webgl2',{antialias:true,alpha:true});
  if (!context) return;
  const info=context.getExtension('WEBGL_debug_renderer_info');
  const software=!!info && /swiftshader|llvmpipe|software renderer/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const model = await new GLTFLoader().loadAsync('/computer.glb');
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true});
  renderer.setPixelRatio(software?1:Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(24,1,.5,30);
  // Soft contact shadows fade to transparent inside each object's footprint.
  const shade=document.createElement('canvas');
  shade.width=shade.height=256;
  const ctx=shade.getContext('2d')!;
  const gradient=ctx.createRadialGradient(128,128,0,128,128,128);
  gradient.addColorStop(0,'rgba(39,30,19,.32)');
  gradient.addColorStop(.58,'rgba(39,30,19,.17)');
  gradient.addColorStop(1,'rgba(39,30,19,0)');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,256,256);
  const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false});
  function contact(x:number,z:number,width:number,depth:number) {
    const patch=new T.Mesh(new T.PlaneGeometry(width,depth),shadow);
    patch.rotation.x=-Math.PI/2;
    patch.position.set(x,-.004,z);
    scene.add(patch);
  }
  contact(.05,-.8,3.15,2.7);
  contact(.03,1.1,2.88,1.18);
  contact(1.48,1.1,.72,1.05);
  contact(-1.38,1.45,.8,.82);
  model.scene.traverse(part=>{
    if (part instanceof T.Mesh) {
      part.castShadow = part.receiveShadow = true;
      if (part.material instanceof T.MeshStandardMaterial && part.material.name==='led') part.material.emissive.set(0x65ef38);
      if (software && part.material instanceof T.MeshStandardMaterial) {
        const {color,emissive}=part.material;
        part.material=new T.MeshLambertMaterial({color,emissive});
        part.receiveShadow=false;
      }
    }
  });
  const key = new T.SpotLight(0xffebce,100,14,.92,.9);
  key.position.set(-2.2,5.4,3.2);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(software?512:1024);
  key.shadow.normalBias = .012;
  key.shadow.bias = -.00035;
  key.shadow.radius = 3;
  const back = new T.DirectionalLight(0xffe6ce,.84);
  back.position.set(1,3,-4);
  const blue = new T.PointLight(0x375eff,1.15,2.4);
  blue.position.set(0,1.3,.46);
  scene.add(model.scene,key,back,blue,new T.HemisphereLight(0xecefff,0xc0a284,.48));
  const frame = desk.querySelector<HTMLElement>('.computer')!;
  const expand = frame.querySelector<HTMLButtonElement>('.expand')!;

  const dialog=desk.querySelector<HTMLDialogElement>('dialog')!;
  const focus=new T.Vector3(0,1.54,3);
  const projection=new T.Matrix4();
  const plane=new T.Matrix4();
  const pixels=new T.Matrix4();
  let dx=0, dy=0, targetX=0, targetY=0, pending=0, flying=false, flightFrame=0;
  let level=dialog.open?1:0;
  let finish: (()=>void) | undefined;
  // Two separate moves with a short hold on the full-width desk shot.
  // Both run on one reversible timeline, including interrupted zooms.
  const expandMs=520, holdMs=140, panMs=900;
  const duration=expandMs+holdMs+panMs;
  function ease(value:number) {
    const u=Math.min(1,Math.max(0,value));
    return u*u*(3-2*u);
  }
  function draw(t=level) {
    const width=frame.clientWidth, height=frame.clientHeight;
    if (!capable.matches || !width || !height) return;
    level=t;
    const elapsed=t*duration;
    const cover=ease(elapsed/expandMs);
    const pan=ease((elapsed-expandMs-holdMs)/panMs);
    // A pin of light spreads into a line before the raster sweeps open.
    // The reverse move leaves a short phosphor afterglow behind the image.
    const beam=ease((elapsed-340)/260);
    const raster=ease((elapsed-565)/460);
    const glow=ease((elapsed-300)/150)*(1-ease((elapsed-570)/220));
    dialog.style.setProperty('--beam-width',String(beam));
    dialog.style.setProperty('--raster-height',String(Math.max(.004,raster)));
    dialog.style.setProperty('--phosphor',String(glow));
    dialog.style.setProperty('--beam-gain',String(1+glow*.85+.18*Math.sin(raster*Math.PI)));
    blue.intensity=1.15*raster+.38*glow;
    const w=width+(innerWidth-width)*cover, h=height+(innerHeight-height)*cover;
    const rect=frame.getBoundingClientRect();
    const x=t ? rect.left*(1-cover) : frame.offsetLeft;
    const y=t ? rect.top*(1-cover) : frame.offsetTop;
    desk.classList.toggle('viewing',t>0);
    canvas.style.transform=`translate(${t?x:0}px,${t?y:0}px) scale(${w/innerWidth},${h/innerHeight})`;
    document.body.style.setProperty('--surroundings',String(1-ease(cover*2.5)));
    camera.aspect=(w/h)*(1-pan)+1.30*pan;
    const scale=T.MathUtils.lerp(Math.max(1.05,1.24*height/width),Math.max(1,1.2*innerHeight/innerWidth),cover);
    const start = new T.Vector3(2.42+dx,2.8+dy,8.35).multiplyScalar(scale);
    const center=.91+.11*cover;
    camera.position.copy(start).add(new T.Vector3(0,center,0)).lerp(focus,pan);
    camera.lookAt(-.1*(1-pan),T.MathUtils.lerp(center,1.54,pan),-.09*pan);
    camera.updateProjectionMatrix();
    // Keep the glass beside the headline until the camera starts its push in.
    const sideRoom=Math.max(0,(innerWidth-innerHeight*1.12)/2);
    const offset=Math.min(sideRoom,rect.left+width/2-innerWidth/2);
    camera.projectionMatrix.elements[8]=-2*offset*cover*(1-pan)/w;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    renderer.render(scene,camera);
    // Map the viewport-sized desktop through the same view/projection as the
    // glass. Retain homogeneous W for perspective; CSS has a downward Y axis.
    const span=2*(focus.z+.105)*Math.tan(camera.fov*Math.PI/360);
    plane.makeScale(span*1.30/innerWidth,-span/innerHeight,1);
    plane.setPosition(-span*.65,1.54+span/2,-.105);
    pixels.makeScale(w/2,-h/2,1).setPosition(x+w/2,y+h/2,0);
    projection.copy(pixels).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse).multiply(plane);
    const m=projection.elements;
    m[2]=m[6]=m[14]=0;
    dialog.style.setProperty('--projection',`matrix3d(${m.join(',')})`);
  }
  let lastWidth=0,lastHeight=0;
  function resize() {
    if (!capable.matches || !desk.classList.contains('live')) return;
    const ratio=Math.min(1,(software?720:1600)/innerWidth);
    if (lastWidth!==innerWidth || lastHeight!==innerHeight) {
      lastWidth=innerWidth;lastHeight=innerHeight;
      renderer.setSize(Math.round(innerWidth*ratio),Math.round(innerHeight*ratio),false);
    }
    if (!flying) draw(dialog.open?1:0);
  }
  function glide() {
    pending=0;
    if (flying || level || !capable.matches || reduced.matches) return;
    dx+=(targetX-dx)*.14;
    dy+=(targetY-dy)*.14;
    draw();
    if (Math.abs(dx-targetX)+Math.abs(dy-targetY)>.002) pending=requestAnimationFrame(glide);
  }
  function zoom(done:()=>void, reverse=false) {
    cancelAnimationFrame(flightFrame);
    if (!capable.matches || !desk.classList.contains('live')) return done();
    flying=true;
    finish=()=>{flying=false;finish=undefined;done()};
    const from=level, to=reverse?0:1;
    const start=performance.now();
    function tick(now:number) {
      if (!flying) return;
      const progress=reduced.matches||from===to?1:Math.min(1,Math.max(0,(now-start)/(duration*Math.abs(to-from))));
      const t=progress===1?to:from+(to-from)*progress;
      try {draw(t)} catch (error) {
        console.warn('Using the illustrated desk.',error);
        fallback();
        return;
      }
      if (progress<1 && capable.matches) flightFrame=requestAnimationFrame(tick);
      else finish?.();
    }
    tick(start);
  }
  frame.prepend(canvas);
  desk.classList.add('live');
  document.dispatchEvent(new Event('desk-ready'));
  try {resize()} catch (error) {fallback();throw error}
  function fallback() {
    desk.classList.remove('live','viewing');
    document.dispatchEvent(new Event('desk-ready'));
    finish?.();
  }
  canvas.addEventListener('webglcontextlost',fallback);
  const observer=new ResizeObserver(resize);
  observer.observe(frame);
  window.addEventListener('resize',resize);
  window.addEventListener('pageshow',event=>{if(event.persisted)resize()});
  capable.addEventListener('change',()=>{
    if (!capable.matches) {
      desk.classList.remove('viewing');
      level=0;
    } else resize();
  });
  dialog.addEventListener('beforetoggle',e=>{
    if ((e as ToggleEvent).newState==='open' && !flying && level!==1) draw(1);
  });
  desk.addEventListener('pointermove',e=>{
    if (!capable.matches || reduced.matches || flying) return;
    targetX=(e.clientX/innerWidth-.5)*.95;
    targetY=(.5-e.clientY/innerHeight)*.55;
    if (!pending) pending=requestAnimationFrame(glide);
  });
  canvas.onclick=()=>expand.click();
  document.addEventListener('desk-exit',()=>{
    if (capable.matches) zoom(()=>{},true);
  });
  document.addEventListener('desk-enter',event=>{
    event.preventDefault();
    zoom((event as CustomEvent).detail.open);
  });
}

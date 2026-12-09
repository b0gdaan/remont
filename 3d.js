/* 3D models: kitchen and bathroom, with dimension labels, RU/SR.
   Generated from 3d.src.js: scene code comes from remont/kuhnya/kuhinja-3d.html and remont/vannaya/vannaya-3d.html */
(function(){
const tr=p=>((typeof LANG!=='undefined'&&LANG==='sr')?p[1]:p[0]);
const CM=()=>tr([' см',' cm']);
const fmt=n=>String(+(+n).toFixed(1)).replace('.',',');
let started=false, models=[];

/* ---------- shared viewer ---------- */
function makeViewer(opts){
  const el=document.createElement('div'); el.className='v3d';
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); el.appendChild(r.domElement);
  const s=new THREE.Scene(); const cam=new THREE.PerspectiveCamera(opts.fov||40,1,1,5000);
  s.add(new THREE.AmbientLight(0xffffff,0.62));
  const d1=new THREE.DirectionalLight(0xffffff,0.55); d1.position.set(...opts.light); s.add(d1);
  const d2=new THREE.DirectionalLight(0xffffff,0.2); d2.position.set(-200,300,400); s.add(d2);
  const v={el,r,s,cam,tgt:new THREE.Vector3(...opts.tgt),th:opts.view[0],ph:opts.view[1],rad:opts.view[2],lim:opts.lim,dimDefs:[]};
  v.root=new THREE.Group(); s.add(v.root);
  v.dims=new THREE.Group(); s.add(v.dims); v.labelH=opts.labelH||9;
  v.upd=()=>{const {tgt,th,ph}=v, rad=v.rad*Math.max(1,(opts.aspect||1.3)/cam.aspect); cam.position.set(tgt.x+rad*Math.sin(ph)*Math.cos(th),tgt.y+rad*Math.cos(ph),tgt.z+rad*Math.sin(ph)*Math.sin(th)); cam.lookAt(tgt); r.render(s,cam);};
  v.resize=()=>{const w=el.clientWidth,h=el.clientHeight; if(!w||!h) return; r.setSize(w,h); const oa=cam.aspect; cam.aspect=w/h; cam.updateProjectionMatrix(); if(Math.abs(oa-cam.aspect)>0.05) v.drawDims(); v.upd();};
  new ResizeObserver(v.resize).observe(el);
  const pts=new Map(); let pd=0;
  el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]); el.setPointerCapture(e.pointerId); if(pts.size===2){const [a,b]=[...pts.values()]; pd=Math.hypot(a[0]-b[0],a[1]-b[1]);}});
  el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)) return; const [px,py]=pts.get(e.pointerId);
    if(pts.size===1){v.th-=(e.clientX-px)*0.008; v.ph-=(e.clientY-py)*0.006; if(v.lim.th) v.th=Math.max(v.lim.th[0],Math.min(v.lim.th[1],v.th)); v.ph=Math.max(v.lim.ph[0],Math.min(v.lim.ph[1],v.ph));}
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2){const [a,b]=[...pts.values()]; const d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(pd) v.rad=Math.max(v.lim.rad[0],Math.min(v.lim.rad[1],v.rad*pd/d)); pd=d;}
    v.upd();});
  const up=e=>{pts.delete(e.pointerId); pd=0;};
  el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault(); v.rad=Math.max(v.lim.rad[0],Math.min(v.lim.rad[1],v.rad+e.deltaY*0.6)); v.upd();},{passive:false});
  const lm=new THREE.LineBasicMaterial({color:0x2a2a2a,transparent:true,opacity:0.35});
  v.Bp=(p,x0,x1,y0,y1,z0,z1,c,o)=>{o=o===false?{edge:false}:(o||{}); const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);
    const mat=new THREE.MeshLambertMaterial({color:c,transparent:o.op!==undefined,opacity:o.op===undefined?1:o.op,depthWrite:o.op===undefined});
    const m=new THREE.Mesh(g,mat); m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); p.add(m);
    if(o.edge!==false){const e=new THREE.LineSegments(new THREE.EdgesGeometry(g),lm); e.position.copy(m.position); p.add(e);} return m;};
  v.B=(...a)=>v.Bp(v.root,...a);
  v.clear=()=>{v.root.traverse(o=>{o.geometry&&o.geometry.dispose(); o.material&&o.material!==lm&&o.material.dispose&&o.material.dispose();}); s.remove(v.root); v.root=new THREE.Group(); s.add(v.root); v.dimDefs=[];};
  v.dim=(a,b,text,tick,at)=>v.dimDefs.push({a,b,text,tick,at:at===undefined?0.5:at});
  v.drawDims=()=>{
    while(v.dims.children.length){const c=v.dims.children.pop(); c.geometry&&c.geometry.dispose(); if(c.material){c.material.map&&c.material.map.dispose(); c.material.dispose();}}
    const lmat=new THREE.LineBasicMaterial({color:0xc0392b,depthTest:false,transparent:true});
    const k=Math.min(1.6,Math.sqrt(Math.max(1,(opts.aspect||1.3)/(cam.aspect||1.3))));
    v.dimDefs.forEach(d=>{
      const A=new THREE.Vector3(...d.a),Bv=new THREE.Vector3(...d.b),t=new THREE.Vector3(...(d.tick||[0,4,0]));
      const g=new THREE.BufferGeometry().setFromPoints([A,Bv,A.clone().sub(t),A.clone().add(t),Bv.clone().sub(t),Bv.clone().add(t)]);
      const ln=new THREE.LineSegments(g,lmat); ln.renderOrder=10; v.dims.add(ln);
      const txt=typeof d.text==='function'?d.text():d.text;
      const c=document.createElement('canvas'),x=c.getContext('2d'),fs=44; x.font=`600 ${fs}px system-ui,sans-serif`;
      const w=Math.ceil(x.measureText(txt).width)+28; c.width=w; c.height=fs+20;
      x.font=`600 ${fs}px system-ui,sans-serif`; x.fillStyle='rgba(255,255,255,.93)'; x.strokeStyle='#c0392b'; x.lineWidth=3;
      x.beginPath(); x.roundRect?x.roundRect(2,2,w-4,c.height-4,12):x.rect(2,2,w-4,c.height-4); x.fill(); x.stroke();
      x.fillStyle='#8e1f14'; x.textBaseline='middle'; x.textAlign='center'; x.fillText(txt,w/2,c.height/2+2);
      const tex=new THREE.CanvasTexture(c); tex.minFilter=THREE.LinearFilter;
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,transparent:true}));
      const lh=v.labelH*k; sp.scale.set(lh*w/c.height,lh,1); sp.position.copy(A.clone().lerp(Bv,d.at)); sp.renderOrder=11; v.dims.add(sp);
    });
  };
  return v;
}

/* ---------- kitchen ---------- */
function buildKitchen(){
  const v=makeViewer({fov:38,light:[420,520,360],tgt:[160,125,120],view:[0.95,1.1,700],lim:{th:[-0.2,1.75],ph:[0.2,1.5],rad:[300,1100]},labelH:11});
  const B=(...a)=>v.B(...a), Bp=v.Bp;
  let VAR='A', K={};
  function bodyA(s){
  const hinged=[];
// Дверца на стене с мойкой: фронт в плоскости z..z+2, петли слева (L) или справа (R), ручка у свободного края
function doorA(x0,x1,y0,y1,z,side,up){const g=new THREE.Group(),w=x1-x0,hy=up?[y0+5,y0+17]:[y1-17,y1-5];
if(side==='L'){g.position.set(x0,0,z);Bp(g,0,w,y0,y1,0,2,OAK);Bp(g,w-5.4,w-4,hy[0],hy[1],2,3.4,DARK);hinged.push([g,-1.5]);}
else{g.position.set(x1,0,z);Bp(g,-w,0,y0,y1,0,2,OAK);Bp(g,-w+4,-w+5.4,hy[0],hy[1],2,3.4,DARK);hinged.push([g,1.5]);}s.add(g);}
// Дверца на стене с плитой: фронт в плоскости x..x+2, петли со стороны z0 или z1
function doorB(z0,z1,y0,y1,x,side,up){const g=new THREE.Group(),w=z1-z0,hy=up?[y0+5,y0+17]:[y1-17,y1-5];
if(side==='z0'){g.position.set(x,0,z0);Bp(g,0,2,y0,y1,0,w,OAK);Bp(g,2,3.4,hy[0],hy[1],w-5.4,w-4,DARK);hinged.push([g,1.5]);}
else{g.position.set(x,0,z1);Bp(g,0,2,y0,y1,-w,0,OAK);Bp(g,2,3.4,hy[0],hy[1],-w+4,-w+5.4,DARK);hinged.push([g,-1.5]);}s.add(g);}
const WALL=0xe9e6e0,FLOOR=0xcbc3b4,OAK=0xfbfbf9,CARC=0xe9e7e2,TOP=0x9a6d43,CUT=0xb98a58,DARK=0x2a2a2a,STEEL=0xb8bcc1,PL=0x6d5a48,WHITE=0xfafafa,DUCT=0xc4c8cc;
const UB=152.8,UT=232.8;
B(-4,360,0,262,-4,0,WALL,false);B(-4,0,0,262,0,290,WALL,false);B(-4,360,-2,0,-4,290,FLOOR,false);
// Плитка фартука Life Verde 30x60 (глянец, полосы под кирпичик): одна плитка = 60x30 см
const cv=document.createElement('canvas');cv.width=256;cv.height=128;const cx=cv.getContext('2d');
cx.fillStyle='#55625c';cx.fillRect(0,0,256,128);
const gr=['#7f948b','#8fa39a','#6f857d','#9bb0a5','#7a8f88','#88a097','#6c8079','#93a89e'];
for(let r=0;r<4;r++)for(let c=0;c<2;c++){cx.fillStyle=gr[(r*2+c+r)%gr.length];cx.fillRect(c*128+2,r*32+2,124,28);
cx.globalAlpha=0.18;cx.fillStyle=(r+c)%2?'#c9d6cf':'#4d5c56';cx.fillRect(c*128+10+r*9,r*32+6,40+c*20,8);cx.globalAlpha=1;}
const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
function tile(w,h,pos,rotY){const t=tex.clone();t.needsUpdate=true;t.repeat.set(w/60.2,h/30.2);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}));m.position.set(pos[0],pos[1],pos[2]);m.rotation.y=rotY;s.add(m);}
tile(280,61,[140,91.8+30.5,0.2],0);tile(261.5,61,[0.2,91.8+30.5,130.75],Math.PI/2);
// Пол кухни Star Black 45x45 (матовый гранит, чёрная звезда на светлом фоне)
const fcv=document.createElement('canvas');fcv.width=256;fcv.height=256;const fx=fcv.getContext('2d');
fx.fillStyle='#ebe5d8';fx.fillRect(0,0,256,256);fx.fillStyle='#3a3836';
function star(cx0,cy0,R,r0){fx.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8-Math.PI/2,rr=k%2?r0:R;fx.lineTo(cx0+rr*Math.cos(a),cy0+rr*Math.sin(a));}fx.closePath();fx.fill();}
star(128,128,112,26);[[0,0],[256,0],[0,256],[256,256]].forEach(([a,b])=>star(a,b,34,9));
fx.strokeStyle='#555';fx.lineWidth=2;fx.strokeRect(1,1,254,254);
const ftex=new THREE.CanvasTexture(fcv);ftex.wrapS=ftex.wrapT=THREE.RepeatWrapping;ftex.repeat.set(364/45,294/45);
const fm=new THREE.Mesh(new THREE.PlaneGeometry(364,294),new THREE.MeshLambertMaterial({map:ftex}));fm.rotation.x=-Math.PI/2;fm.position.set(178,0.05,143);s.add(fm);
function frontsA(x0,x1,t){const a=x0+0.4,b=x1-0.4,xc=(x0+x1)/2;
if(t==='drw'){[[8.4,47.6],[48.2,67.6],[68.2,87.6]].forEach(([y0,y1])=>{B(a,b,y0,y1,60,62,OAK);B(xc-7,xc+7,y1-5,y1-3.8,62,63.4,DARK);});}
else if(t==='sink'){doorA(a,xc-0.3,8.4,87.6,60,'L',false);doorA(xc+0.3,b,8.4,87.6,60,'R',false);}
else if(t==='fill'){B(x0,x1,8,88,60,62,OAK);}
else{B(a,b,8.4,87.6,60,62,OAK);B(xc-7,xc+7,82,83.2,62,63.4,DARK);}}
function frontsB(z0,z1,t){const a=z0+0.4,b=z1-0.4,zc=(z0+z1)/2;
if(t==='oven'){B(60,62,8.4,27.6,a,b,OAK);B(62,63.4,22,23.2,zc-7,zc+7,DARK);B(59,62,28.2,87.6,a,b,0x1c1c1c);B(62,62.3,36,72,a+5,b-5,0x0c0c0c,false);B(62,64.2,80,81.6,a+6,b-6,STEEL);B(62,62.3,83.5,86,a+5,a+18,0x333333,false);}
else if(t==='pull'){B(60,62,8.4,87.6,a,b,OAK);B(62,63.4,82,83.2,zc-5,zc+5,DARK);}
else{[[8.4,47.6],[48.2,67.6],[68.2,87.6]].forEach(([y0,y1])=>{B(60,62,y0,y1,a,b,OAK);B(62,63.4,y1-5,y1-3.8,zc-7,zc+7,DARK);});}}
[[0,128,'door'],[128,140,'fill'],[200,280,'sink']].forEach(([x0,x1,t])=>{
B(x0+0.2,x1-0.2,8,88,0,60,CARC);B(x0,x1,0,8,2,56,PL,false);
if(x0===0){B(62.4,67.6,8.4,87.6,60,62,OAK);doorA(68,127.6,8.4,87.6,60,'R',false);}else frontsA(x0,x1,t);});
B(140.5,199.5,6,87.5,2,57,0x8e9399);B(142,198,10,84,57,59.6,0xa9adb2,false);B(140,200,0,8,2,56,PL,false);
// Высокий шкаф с холодильником у прохода: панели 1,8 + шкаф 60 (280–344)
const lc=document.createElement('canvas');lc.width=128;lc.height=128;const lx=lc.getContext('2d');
lx.fillStyle='#fff7ec';lx.beginPath();lx.arc(64,64,56,0,Math.PI*2);lx.fill();lx.strokeStyle='#5a3d22';lx.lineWidth=6;lx.stroke();
lx.fillStyle='#5a3d22';lx.font='500 80px sans-serif';lx.textAlign='center';lx.textBaseline='middle';
const ltex=new THREE.CanvasTexture(lc);
const dw=new THREE.Group();dw.position.set(170,8.4,62);s.add(dw);
Bp(dw,-29.6,29.6,0,79.2,-2,0,OAK);Bp(dw,-8,8,73.6,74.8,0,1.4,DARK);
const lp=new THREE.Mesh(new THREE.PlaneGeometry(18,18),new THREE.MeshBasicMaterial({map:ltex,transparent:true}));lp.position.set(0,42,0.15);dw.add(lp);
B(60,62,8,88,62,69.5,OAK);
[[69.5,99.5,'pull'],[99.5,159.5,'oven'],[159.5,199.5,'drw'],[199.5,259.5,'drw']].forEach(([z0,z1,t])=>{B(0,60,8,88,z0+0.2,z1-0.2,CARC);B(2,56,0,8,z0,z1,PL,false);frontsB(z0,z1,t);});
B(2,56,0,8,62,69.5,PL,false);
B(0,200,88,91.8,0,63.5,CUT);B(200,281.8,88,91.8,0,63.5,TOP);B(0,63.5,88,91.8,63.5,99.5,CUT);B(0,63.5,88,91.8,99.5,261.5,TOP);
B(208,272,91.8,92.2,8,50,0x3a3a3a);
const fc=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.8,30,16),new THREE.MeshLambertMaterial({color:STEEL}));fc.position.set(240,107,6);s.add(fc);B(238.6,241.4,119,122,6,24,STEEL);
B(4,56,91.8,92.4,103.5,155.5,0x151515);
[[18,115.5],[42,115.5],[18,143.5],[42,143.5]].forEach(([x,z])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(8,8,0.4,28),new THREE.MeshLambertMaterial({color:0x4a4a4a}));c.position.set(x,92.6,z);s.add(c);});
B(0,62,0,88,259.5,261.5,OAK);B(0,39,UB,UT,259.5,261.5,OAK);
B(280,281.8,0,UT,0,62,OAK);B(342.2,344,0,UT,0,62,OAK);B(281.8,342.2,8,9.8,0,60,CARC);B(281.8,342.2,226.2,228,0,60,CARC);B(281.8,342.2,8,228,0,1.8,CARC);
B(283,341,10,226,1.8,58,WHITE,false);[60,110,160].forEach(y=>B(284,340,y,y+0.6,3,57,0xdfe6ea,false));B(284,340,88,89.5,2,58,0xe8e8e8,false);
B(281.8,342.2,0,8,2,56,PL,false);B(281.8,342.2,228,UT,0,62,OAK);
const door=new THREE.Group();door.position.set(341.8,0,61);s.add(door);
Bp(door,-59.6,-0.4,8.4,87.6,-1,1,OAK);Bp(door,-59.6,-0.4,88.2,227.6,-1,1,OAK);
Bp(door,-56.5,-55.1,60,84,1,2.4,DARK);Bp(door,-56.5,-55.1,92,130,1,2.4,DARK);
// Верхние шкафы, стена с мойкой: угол 68 | 60 | добор 12 | 60 над ПММ | 80 над мойкой (2 дверцы) | холодильник
[[0,68],[68,128],[140,200],[200,280]].forEach(([x0,x1])=>B(x0+0.2,x1-0.2,UB,UT,0,37,CARC));
B(128,140,UB,UT,35,39,OAK);B(38,67.6,UB+0.4,UT-0.4,37,39,OAK);
doorA(68.4,127.6,UB+0.4,UT-0.4,37,'R',true);doorA(140.4,199.6,UB+0.4,UT-0.4,37,'L',true);
doorA(200.4,239.7,UB+0.4,UT-0.4,37,'L',true);doorA(240.3,279.6,UB+0.4,UT-0.4,37,'R',true);
// Верхние шкафы, стена с плитой: угол | 30 + добор 1,5 | вытяжка 60 | 40 | 60 | панель
B(0,37,UB,UT,37,68,CARC);B(37,39,UB+0.4,UT-0.4,38,67.6,OAK);
B(0,37,UB,UT,68.2,97.8,CARC);B(37,39,UB,UT,98,99.5,OAK);B(0,37,UB,UT,159.7,199.3,CARC);B(0,37,UB,UT,199.7,259.3,CARC);
doorB(68.4,97.6,UB+0.4,UT-0.4,37,'z1',true);doorB(159.9,199.1,UB+0.4,UT-0.4,37,'z1',true);doorB(199.9,259.1,UB+0.4,UT-0.4,37,'z1',true);
// Верхний шкаф 60x37x80 над плитой со встроенной вытяжкой (UNDERVERK 60 + угольный фильтр)
const HZ0=99.5,HZ1=159.5,HZ=(HZ0+HZ1)/2;
B(0,1,UB,UT,HZ0+0.2,HZ1-0.2,CARC);B(1,37,UT-1.8,UT,HZ0+0.2,HZ1-0.2,CARC);
B(1,37,UB,UT-1.8,HZ0+0.2,HZ0+2,CARC);B(1,37,UB,UT-1.8,HZ1-2,HZ1-0.2,CARC);
B(1,36,UB,UB+1.2,HZ0+2,HZ1-2,0x9ea3a8);B(30,36,UB-0.3,UB,HZ0+6,HZ1-6,0x2a2a2a,false);
B(10,26,UB-0.2,UB,HZ-8,HZ+8,0xd8dde2,false);
B(2,35,UB+1.2,UB+25.7,HZ0+2.5,HZ1-2.5,0x3a3d40);B(33,35.2,UB+18,UB+23,HZ-10,HZ+10,0x6a6f74,false);
const fl=new THREE.Mesh(new THREE.CylinderGeometry(7.5,7.5,14,24),new THREE.MeshLambertMaterial({color:0x222222}));fl.position.set(16,UB+32.7,HZ);s.add(fl);
B(1,37,UB+45,UB+46.6,HZ0+2,HZ1-2,CARC);
B(4,14,UB+46.6,UB+68,HZ0+6,HZ0+16,0xe0b25a);B(4,12,UB+46.6,UB+62,HZ1-18,HZ1-10,0x8fb3c9);
const hd=new THREE.Group();hd.position.set(38,0,HZ1-0.4);s.add(hd);
Bp(hd,-1,1,UB+0.4,UT-0.4,-59.2,0,OAK);Bp(hd,1,2.4,UB+5,UB+17,-55.2,-53.8,DARK);

  return {hd,door,dw,hinged,lx,ltex};}
  function bodyB(s){
  const hinged=[];
// Дверца на стене с мойкой: фронт в плоскости z..z+2, петли слева (L) или справа (R), ручка у свободного края
function doorA(x0,x1,y0,y1,z,side,up){const g=new THREE.Group(),w=x1-x0,hy=up?[y0+5,y0+17]:[y1-17,y1-5];
if(side==='L'){g.position.set(x0,0,z);Bp(g,0,w,y0,y1,0,2,OAK);Bp(g,w-5.4,w-4,hy[0],hy[1],2,3.4,DARK);hinged.push([g,-1.5]);}
else{g.position.set(x1,0,z);Bp(g,-w,0,y0,y1,0,2,OAK);Bp(g,-w+4,-w+5.4,hy[0],hy[1],2,3.4,DARK);hinged.push([g,1.5]);}s.add(g);}
// Дверца на стене с плитой: фронт в плоскости x..x+2, петли со стороны z0 или z1
function doorB(z0,z1,y0,y1,x,side,up){const g=new THREE.Group(),w=z1-z0,hy=up?[y0+5,y0+17]:[y1-17,y1-5];
if(side==='z0'){g.position.set(x,0,z0);Bp(g,0,2,y0,y1,0,w,OAK);Bp(g,2,3.4,hy[0],hy[1],w-5.4,w-4,DARK);hinged.push([g,1.5]);}
else{g.position.set(x,0,z1);Bp(g,0,2,y0,y1,-w,0,OAK);Bp(g,2,3.4,hy[0],hy[1],-w+4,-w+5.4,DARK);hinged.push([g,-1.5]);}s.add(g);}
const WALL=0xe9e6e0,FLOOR=0xcbc3b4,OAK=0xfbfbf9,CARC=0xe9e7e2,TOP=0x9a6d43,CUT=0xb98a58,DARK=0x2a2a2a,STEEL=0xb8bcc1,PL=0x6d5a48,WHITE=0xfafafa,DUCT=0xc4c8cc;
const UB=152.8,UT=232.8;
B(-4,360,0,262,-4,0,WALL,false);B(-4,0,0,262,0,290,WALL,false);B(-4,360,-2,0,-4,290,FLOOR,false);
// Плитка фартука Life Verde 30x60 (глянец, полосы под кирпичик): одна плитка = 60x30 см
const cv=document.createElement('canvas');cv.width=256;cv.height=128;const cx=cv.getContext('2d');
cx.fillStyle='#55625c';cx.fillRect(0,0,256,128);
const gr=['#7f948b','#8fa39a','#6f857d','#9bb0a5','#7a8f88','#88a097','#6c8079','#93a89e'];
for(let r=0;r<4;r++)for(let c=0;c<2;c++){cx.fillStyle=gr[(r*2+c+r)%gr.length];cx.fillRect(c*128+2,r*32+2,124,28);
cx.globalAlpha=0.18;cx.fillStyle=(r+c)%2?'#c9d6cf':'#4d5c56';cx.fillRect(c*128+10+r*9,r*32+6,40+c*20,8);cx.globalAlpha=1;}
const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
function tile(w,h,pos,rotY){const t=tex.clone();t.needsUpdate=true;t.repeat.set(w/60.2,h/30.2);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}));m.position.set(pos[0],pos[1],pos[2]);m.rotation.y=rotY;s.add(m);}
tile(322,61,[161,91.8+30.5,0.2],0);tile(199.5,61,[0.2,91.8+30.5,99.75],Math.PI/2);
// Пол кухни Star Black 45x45 (матовый гранит, чёрная звезда на светлом фоне)
const fcv=document.createElement('canvas');fcv.width=256;fcv.height=256;const fx=fcv.getContext('2d');
fx.fillStyle='#ebe5d8';fx.fillRect(0,0,256,256);fx.fillStyle='#3a3836';
function star(cx0,cy0,R,r0){fx.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8-Math.PI/2,rr=k%2?r0:R;fx.lineTo(cx0+rr*Math.cos(a),cy0+rr*Math.sin(a));}fx.closePath();fx.fill();}
star(128,128,112,26);[[0,0],[256,0],[0,256],[256,256]].forEach(([a,b])=>star(a,b,34,9));
fx.strokeStyle='#555';fx.lineWidth=2;fx.strokeRect(1,1,254,254);
const ftex=new THREE.CanvasTexture(fcv);ftex.wrapS=ftex.wrapT=THREE.RepeatWrapping;ftex.repeat.set(364/45,294/45);
const fm=new THREE.Mesh(new THREE.PlaneGeometry(364,294),new THREE.MeshLambertMaterial({map:ftex}));fm.rotation.x=-Math.PI/2;fm.position.set(178,0.05,143);s.add(fm);
function frontsA(x0,x1,t){const a=x0+0.4,b=x1-0.4,xc=(x0+x1)/2;
if(t==='drw'){[[8.4,47.6],[48.2,67.6],[68.2,87.6]].forEach(([y0,y1])=>{B(a,b,y0,y1,60,62,OAK);B(xc-7,xc+7,y1-5,y1-3.8,62,63.4,DARK);});}
else if(t==='sink'){doorA(a,xc-0.3,8.4,87.6,60,'L',false);doorA(xc+0.3,b,8.4,87.6,60,'R',false);}
else if(t==='fill'){B(x0,x1,8,88,60,62,OAK);}
else{B(a,b,8.4,87.6,60,62,OAK);B(xc-7,xc+7,82,83.2,62,63.4,DARK);}}
function frontsB(z0,z1,t){const a=z0+0.4,b=z1-0.4,zc=(z0+z1)/2;
if(t==='oven'){B(60,62,8.4,27.6,a,b,OAK);B(62,63.4,22,23.2,zc-7,zc+7,DARK);B(59,62,28.2,87.6,a,b,0x1c1c1c);B(62,62.3,36,72,a+5,b-5,0x0c0c0c,false);B(62,64.2,80,81.6,a+6,b-6,STEEL);B(62,62.3,83.5,86,a+5,a+18,0x333333,false);}
else if(t==='pull'){B(60,62,8.4,87.6,a,b,OAK);B(62,63.4,82,83.2,zc-5,zc+5,DARK);}
else{[[8.4,47.6],[48.2,67.6],[68.2,87.6]].forEach(([y0,y1])=>{B(60,62,y0,y1,a,b,OAK);B(62,63.4,y1-5,y1-3.8,zc-7,zc+7,DARK);});}}
[[0,128,'door'],[128,140,'fill'],[140,180,'drw'],[180,260,'sink']].forEach(([x0,x1,t])=>{
B(x0+0.2,x1-0.2,8,88,0,60,CARC);B(x0,x1,0,8,2,56,PL,false);
if(x0===0){B(62.4,67.6,8.4,87.6,60,62,OAK);doorA(68,127.6,8.4,87.6,60,'R',false);}else frontsA(x0,x1,t);});
B(260.5,319.5,6,87.5,2,57,0x8e9399);B(262,318,10,84,57,59.6,0xa9adb2,false);B(260,320,0,8,2,56,PL,false);
B(320,322,0,88,0,62,OAK);
const lc=document.createElement('canvas');lc.width=128;lc.height=128;const lx=lc.getContext('2d');
lx.fillStyle='#fff7ec';lx.beginPath();lx.arc(64,64,56,0,Math.PI*2);lx.fill();lx.strokeStyle='#5a3d22';lx.lineWidth=6;lx.stroke();
lx.fillStyle='#5a3d22';lx.font='500 80px sans-serif';lx.textAlign='center';lx.textBaseline='middle';
const ltex=new THREE.CanvasTexture(lc);
const dw=new THREE.Group();dw.position.set(290,8.4,62);s.add(dw);
Bp(dw,-29.6,29.6,0,79.2,-2,0,OAK);Bp(dw,-8,8,73.6,74.8,0,1.4,DARK);
const lp=new THREE.Mesh(new THREE.PlaneGeometry(18,18),new THREE.MeshBasicMaterial({map:ltex,transparent:true}));lp.position.set(0,42,0.15);dw.add(lp);
B(60,62,8,88,62,69.5,OAK);
[[69.5,99.5,'pull'],[99.5,159.5,'oven'],[159.5,199.5,'drw']].forEach(([z0,z1,t])=>{B(0,60,8,88,z0+0.2,z1-0.2,CARC);B(2,56,0,8,z0,z1,PL,false);frontsB(z0,z1,t);});
B(2,56,0,8,62,69.5,PL,false);
B(0,180,88,91.8,0,63.5,CUT);B(180,323,88,91.8,0,63.5,TOP);B(0,63.5,88,91.8,63.5,99.5,CUT);B(0,63.5,88,91.8,99.5,199.5,TOP);
B(188,252,91.8,92.2,8,50,0x3a3a3a);
const fc=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.8,30,16),new THREE.MeshLambertMaterial({color:STEEL}));fc.position.set(220,107,6);s.add(fc);B(218.6,221.4,119,122,6,24,STEEL);
B(4,56,91.8,92.4,103.5,155.5,0x151515);
[[18,115.5],[42,115.5],[18,143.5],[42,143.5]].forEach(([x,z])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(8,8,0.4,28),new THREE.MeshLambertMaterial({color:0x4a4a4a}));c.position.set(x,92.6,z);s.add(c);});
B(0,1.8,8,228,199.7,259.3,CARC);B(0,60,8,9.8,199.7,259.3,CARC);B(0,60,226.2,228,199.7,259.3,CARC);
B(1.8,58,10,226,201.3,257.7,WHITE,false);
[60,110,160].forEach(y=>B(10,57,y,y+0.6,202,257,0xdfe6ea,false));B(10,57,88,89.5,201.5,257.5,0xe8e8e8,false);
B(2,56,0,8,199.5,259.5,PL,false);B(0,62,0,UT,259.5,261.5,OAK);B(0,62,228,UT,199.5,259.5,OAK);
const door=new THREE.Group();door.position.set(61,0,259.1);s.add(door);
Bp(door,-1,1,8.4,87.6,-59.2,-0.4,OAK);Bp(door,-1,1,88.2,227.6,-59.2,-0.4,OAK);
Bp(door,1,2.4,60,84,-56.5,-55.1,DARK);Bp(door,1,2.4,92,130,-56.5,-55.1,DARK);
// Верхние шкафы, стена с мойкой: угол 68 | 60 | добор 12 | 40 | 80 (2 дверцы) | 60 | панель 2
[[0,68],[68,128],[140,180],[180,260],[260,320]].forEach(([x0,x1])=>B(x0+0.2,x1-0.2,UB,UT,0,37,CARC));
B(128,140,UB,UT,35,39,OAK);B(320,322,UB,UT,0,39,OAK);B(38,67.6,UB+0.4,UT-0.4,37,39,OAK);
doorA(68.4,127.6,UB+0.4,UT-0.4,37,'R',true);doorA(140.4,179.6,UB+0.4,UT-0.4,37,'L',true);
doorA(180.4,219.7,UB+0.4,UT-0.4,37,'L',true);doorA(220.3,259.6,UB+0.4,UT-0.4,37,'R',true);doorA(260.4,319.6,UB+0.4,UT-0.4,37,'R',true);
// Верхние шкафы, стена с плитой: угол | 30 + добор 1,5 | вытяжка 60 | 40
B(0,37,UB,UT,37,68,CARC);B(37,39,UB+0.4,UT-0.4,38,67.6,OAK);
B(0,37,UB,UT,68.2,97.8,CARC);B(37,39,UB,UT,98,99.5,OAK);B(0,37,UB,UT,159.7,199.3,CARC);
doorB(68.4,97.6,UB+0.4,UT-0.4,37,'z1',true);doorB(159.9,199.1,UB+0.4,UT-0.4,37,'z1',true);
// Верхний шкаф 60x37x80 над плитой со встроенной вытяжкой (UNDERVERK 60 + угольный фильтр)
const HZ0=99.5,HZ1=159.5,HZ=(HZ0+HZ1)/2;
B(0,1,UB,UT,HZ0+0.2,HZ1-0.2,CARC);B(1,37,UT-1.8,UT,HZ0+0.2,HZ1-0.2,CARC);
B(1,37,UB,UT-1.8,HZ0+0.2,HZ0+2,CARC);B(1,37,UB,UT-1.8,HZ1-2,HZ1-0.2,CARC);
B(1,36,UB,UB+1.2,HZ0+2,HZ1-2,0x9ea3a8);B(30,36,UB-0.3,UB,HZ0+6,HZ1-6,0x2a2a2a,false);
B(10,26,UB-0.2,UB,HZ-8,HZ+8,0xd8dde2,false);
B(2,35,UB+1.2,UB+25.7,HZ0+2.5,HZ1-2.5,0x3a3d40);B(33,35.2,UB+18,UB+23,HZ-10,HZ+10,0x6a6f74,false);
const fl=new THREE.Mesh(new THREE.CylinderGeometry(7.5,7.5,14,24),new THREE.MeshLambertMaterial({color:0x222222}));fl.position.set(16,UB+32.7,HZ);s.add(fl);
B(1,37,UB+45,UB+46.6,HZ0+2,HZ1-2,CARC);
B(4,14,UB+46.6,UB+68,HZ0+6,HZ0+16,0xe0b25a);B(4,12,UB+46.6,UB+62,HZ1-18,HZ1-10,0x8fb3c9);
const hd=new THREE.Group();hd.position.set(38,0,HZ1-0.4);s.add(hd);
Bp(hd,-1,1,UB+0.4,UT-0.4,-59.2,0,OAK);Bp(hd,1,2.4,UB+5,UB+17,-55.2,-53.8,DARK);

  return {hd,door,dw,hinged,lx,ltex};}
  function dwLetter(){const lx=K.lx;lx.clearRect(0,0,128,128);lx.fillStyle='#fff7ec';lx.beginPath();lx.arc(64,64,56,0,Math.PI*2);lx.fill();lx.strokeStyle='#5a3d22';lx.lineWidth=6;lx.stroke();
    lx.fillStyle='#5a3d22';lx.font='500 80px sans-serif';lx.textAlign='center';lx.textBaseline='middle';lx.fillText(tr(['П','S']),64,68);K.ltex.needsUpdate=true;}
  const st={hood:false,fridge:false,dw:false,all:false};
  function apply(){K.hd.rotation.y=st.hood?-1.4:0;K.door.rotation.y=st.fridge?(VAR==='A'?1.4:-1.35):0;K.dw.rotation.x=st.dw?1.5:0;K.hinged.forEach(([g,a])=>g.rotation.y=st.all?a:0);v.upd();}
  const UB=152.8,UT=232.8,Z=[0,0,4],X=[4,0,0],Y=[4,0,0];
  function build(){
    v.clear(); K=(VAR==='A'?bodyA:bodyB)(v.root); dwLetter();
    if(VAR==='A'){
      v.tgt.set(160,125,120);
      v.dim([0,248,22],[344,248,22],()=>'344'+CM(),[0,5,0]);
      v.dim([22,248,0],[22,248,261.5],()=>'261,5'+CM(),[0,5,0]);
      [[0,128],[128,140],[140,200],[200,280],[281.8,342.2]].forEach(([a,b])=>v.dim([a,1,72],[b,1,72],a>280?'60':fmt(b-a),Z,a===0?0.78:0.5));
      [[69.5,99.5],[99.5,159.5],[159.5,199.5],[199.5,259.5]].forEach(([a,b])=>v.dim([72,1,a],[72,1,b],fmt(b-a),X));
      v.dim([276,0,66],[276,91.8,66],()=>tr(['столешница ','radna ploča '])+'92',Y);
      v.dim([276,91.8,30],[276,UB,30],()=>tr(['фартук ','zaštita zida '])+'61',Y);
      v.dim([276,UB,40],[276,UT,40],'80',Y);
      v.dim([346,0,63],[346,UT,63],()=>tr(['пенал с холодильником ','visoki element sa frižiderom '])+'233',X);
      v.dim([205,95,0],[205,95,63.5],'63,5',[0,4,0]);
      v.dim([170,UT+4,0],[170,UT+4,37],'37',[0,4,0]);
    } else {
      v.tgt.set(140,125,120);
      v.dim([0,248,22],[322,248,22],()=>'322'+CM(),[0,5,0]);
      v.dim([22,248,0],[22,248,261.5],()=>'261,5'+CM(),[0,5,0]);
      [[0,128],[128,140],[140,180],[180,260],[260,322]].forEach(([a,b])=>v.dim([a,1,72],[b,1,72],String(b-a),Z,a===0?0.78:0.5));
      [[69.5,99.5],[99.5,159.5],[159.5,199.5],[199.5,261.5]].forEach(([a,b])=>v.dim([72,1,a],[72,1,b],fmt(b-a),X));
      v.dim([330,0,63.5],[330,91.8,63.5],()=>tr(['столешница ','radna ploča '])+'92',Y);
      v.dim([330,91.8,20],[330,UB,20],()=>tr(['фартук ','zaštita zida '])+'61',Y);
      v.dim([330,UB,20],[330,UT,20],'80',Y);
      v.dim([66,0,266],[66,UT,266],()=>tr(['пенал с холодильником ','visoki element sa frižiderom '])+'233',X);
      v.dim([330,95,0],[330,95,63.5],'63,5',[0,4,0]);
      v.dim([300,UT+4,0],[300,UT+4,37],'37',[0,4,0]);
    }
    v.drawDims(); apply();
  }
  build();
  const FIN=[
    [['Фасады: белые (оба варианта). Столешница пока дуб KARLBY','Fronte: bele (obe varijante). Radna ploča za sada hrast KARLBY'],''],
    [['Фартук: плитка Life Verde 30 × 60, глянец, 2 190 RSD/м²; 61 см = 2 целых ряда по 30; 3 коробки по 1,44 м²','Zaštita zida: pločice Life Verde 30 × 60, sjaj, 2.190 RSD/m²; 61 cm = 2 cela reda po 30; 3 kutije po 1,44 m²'],'~9 500 RSD'],
    [['Пол кухни: керамогранит Star Black 45 × 45, мат, 2 130 RSD/м²; кладётся до установки кухни под всю зону; площадь ещё не измерена (около 7 коробок по 1,62 м²)','Pod kuhinje: granitna keramika Star Black 45 × 45, mat, 2.130 RSD/m²; postavlja se pre montaže kuhinje ispod cele zone; površina još nije izmerena (oko 7 kutija po 1,62 m²)'],'~24 000 RSD'],
    [['На границе плитки и кварцвинила нужен порог-профиль: плитка с клеем толще на 5–8 мм','Na prelazu pločica i SPC vinila treba prelazna lajsna: pločice sa lepkom su deblje 5–8 mm'],''],
  ];
  return {v,
    title:['Кухня — 3D','Kuhinja — 3D'],
    sub:()=>VAR==='A'?tr(['Вариант А (основной): угловая кухня IKEA METOD по порядку работы холодильник → мойка → нарезка → плита. Холодильник в высоком шкафу в конце стены с мойкой, у прохода в коридор. Вытяжка UNDERVERK встроена в верхний шкаф над плитой (угольный фильтр, без гофры). Фасады белые, фартук Life Verde, пол Star Black. Потолок 258 см. Размеры в сантиметрах, сняты с плана ±5 см: перед заказом нужен обмер, первой проверить стену с мойкой (раскладка занимает 344 см).',
         'Varijanta A (osnovna): ugaona IKEA METOD kuhinja po redosledu rada frižider → sudopera → seckanje → ploča. Frižider je u visokom elementu na kraju zida sa sudoperom, kod prolaza ka hodniku. Aspirator UNDERVERK je ugrađen u gornji element iznad ploče (ugljeni filter, bez creva). Fronte bele, zaštita zida Life Verde, pod Star Black. Plafon 258 cm. Dimenzije su u centimetrima, uzete sa plana ±5 cm: pre porudžbine treba izmeriti, prvo zid sa sudoperom (raspored zauzima 344 cm).'])
      :tr(['Вариант Б: мойка → нарезка → плита, холодильник справа в конце, в высоком шкафу на стене с плитой у прихожей. Мойка остаётся на нынешнем месте у воды. Вытяжка UNDERVERK встроена в верхний шкаф над плитой. Фасады белые, фартук Life Verde, пол Star Black. Потолок 258 см. Размеры в сантиметрах, сняты с плана ±5 см, перед заказом нужен обмер.',
         'Varijanta B: sudopera → seckanje → ploča, frižider desno na kraju, u visokom elementu na zidu sa šporetom kod predsoblja. Sudopera ostaje na sadašnjem mestu kod vode. Aspirator UNDERVERK je ugrađen u gornji element iznad ploče. Fronte bele, zaštita zida Life Verde, pod Star Black. Plafon 258 cm. Dimenzije su u centimetrima, uzete sa plana ±5 cm, pre porudžbine treba izmeriti.']),
    options:[[['Вариант:','Varijanta:'],[
      [['А: холодильник у прохода','A: frižider kod prolaza'],()=>VAR==='A',()=>{VAR='A';build()}],
      [['Б: холодильник справа в конце','B: frižider desno na kraju'],()=>VAR==='B',()=>{VAR='B';build()}]]]],
    views:[[['Сбоку','Sa strane'],[0.12,1.3,660]],[['Угол','Ugao'],[0.95,1.1,700]],[['Спереди','Spreda'],[1.48,1.38,660]],[['Сверху','Odozgo'],[0.75,0.28,760]]],
    toggles:[
      [['Открыть шкаф с вытяжкой','Otvori element sa aspiratorom'],['Закрыть шкаф с вытяжкой','Zatvori element sa aspiratorom'],()=>st.hood,x=>{st.hood=x;apply()}],
      [['Открыть ПММ','Otvori mašinu za sudove'],['Закрыть ПММ','Zatvori mašinu za sudove'],()=>st.dw,x=>{st.dw=x;apply()}],
      [['Открыть холодильник','Otvori frižider'],['Закрыть холодильник','Zatvori frižider'],()=>st.fridge,x=>{st.fridge=x;apply()}],
      [['Открыть все дверцы','Otvori sva vrata'],['Закрыть все дверцы','Zatvori sva vrata'],()=>st.all,x=>{st.all=st.hood=st.fridge=st.dw=x;apply()}],
    ],
    legend:[['#fbfbf9',['Фасады белые','Bele fronte']],['#7f948b',['Фартук Life Verde 30 × 60','Zaštita zida Life Verde 30 × 60']],['#3a3836',['Пол Star Black 45 × 45','Pod Star Black 45 × 45']],['#b98a58',['Зона нарезки (светлая столешница)','Zona za seckanje (svetla radna ploča)']],['#9a6d43',['Столешница','Radna ploča']],['#b8bcc1',['Встроенная вытяжка (снизу видна только панель)','Ugrađeni aspirator (odozdo se vidi samo panel)']],['#1c1c1c',['Духовка','Rerna']],['#c0392b',['Размеры, см','Dimenzije, cm']]],
    rows:()=>(VAR==='A'?[
      [['Стена с мойкой, низ (от угла к проходу): угловой 128 (дверца 60) · добор 12 · посудомойка 60 · мойка 80 (центр ~240 от угла) · панель 1,8 · пенал с холодильником 60 · панель 1,8','Zid sa sudoperom, dole (od ugla ka prolazu): ugaoni 128 (vrata 60) · dopuna 12 · mašina za sudove 60 · sudopera 80 (centar ~240 od ugla) · panel 1,8 · visoki element sa frižiderom 60 · panel 1,8'],'344'],
      [['Стена с плитой, низ (от угла к прихожей): угол 62 · добор 7,5 · выдвижной 30 · плита с духовкой 60 · ящики 40 · ящики 60 · панель 2 (стена 266)','Zid sa šporetom, dole (od ugla ka predsoblju): ugao 62 · dopuna 7,5 · izvlačni 30 · ploča sa rernom 60 · fioke 40 · fioke 60 · panel 2 (zid 266)'],'261,5'],
      [['Верхние шкафы, стена с мойкой: 60 над угловым · добор 12 · 60 над посудомойкой · 80 над мойкой (2 дверцы)','Gornji elementi, zid sa sudoperom: 60 iznad ugaonog · dopuna 12 · 60 iznad mašine za sudove · 80 iznad sudopere (2 vrata)'],''],
      [['Верхние шкафы, стена с плитой: угол · 30 + добор 1,5 · 60 с вытяжкой · 40 · 60 · панель','Gornji elementi, zid sa šporetom: ugao · 30 + dopuna 1,5 · 60 sa aspiratorom · 40 · 60 · panel'],''],
      [['Сплошная столешница от мойки через угол до плиты (норма у мойки ≥ 91)','Neprekidna radna ploča od sudopere preko ugla do ploče (norma kod sudopere ≥ 91)'],'~270'],
    ]:[
      [['Стена с мойкой, низ (от угла): угловой 128 (дверца 60) · добор 12 · ящики 40 · мойка 80 · посудомойка 60 · панель 2','Zid sa sudoperom, dole (od ugla): ugaoni 128 (vrata 60) · dopuna 12 · fioke 40 · sudopera 80 · mašina za sudove 60 · panel 2'],'322'],
      [['Стена с плитой, низ (от угла к прихожей): угол 69,5 · выдвижной 30 · плита с духовкой 60 · ящики 40 · пенал с холодильником 60 + панель 2 (стена 266)','Zid sa šporetom, dole (od ugla ka predsoblju): ugao 69,5 · izvlačni 30 · ploča sa rernom 60 · fioke 40 · visoki element sa frižiderom 60 + panel 2 (zid 266)'],'261,5'],
      [['Верхние шкафы, стена с мойкой: 60 над угловым · добор 12 · 40 · 2 × 40 · 60 · панель 2','Gornji elementi, zid sa sudoperom: 60 iznad ugaonog · dopuna 12 · 40 · 2 × 40 · 60 · panel 2'],'322'],
      [['Верхние шкафы, стена с плитой: угол · 30 + добор 1,5 · 60 с вытяжкой · 40','Gornji elementi, zid sa šporetom: ugao · 30 + dopuna 1,5 · 60 sa aspiratorom · 40'],''],
      [['Между плитой и холодильником ящики 40 (минимум 30)','Između ploče i frižidera fioke 40 (minimum 30)'],'40'],
    ]).concat([
      [['Высота столешницы (80 шкаф + 8 ножки + 3,8 столешница)','Visina radne ploče (80 element + 8 nogice + 3,8 ploča)'],'~92'],
      [['Фартук от столешницы до низа верхних шкафов','Zaštita zida od radne ploče do dna gornjih elemenata'],'61'],
      [['Верхние шкафы: высота 80, глубина 37, низ / верх','Gornji elementi: visina 80, dubina 37, dno / vrh'],'153 / 233'],
      [['Вытяжка над варочной панелью (норма для индукции 50–65)','Aspirator iznad ploče za kuvanje (norma za indukciju 50–65)'],'~61'],
      [['Пенал с холодильником 228 + планка 4,5','Visoki element sa frižiderom 228 + lajsna 4,5'],'233'],
      [['Глубина: нижние шкафы 60, столешница','Dubina: donji elementi 60, radna ploča'],'63,5'],
    ],FIN),
    relabel(){dwLetter(); v.drawDims(); v.upd();}};
}

/* ---------- bathroom ---------- */
function buildBath(){
  const v=makeViewer({fov:42,light:[300,500,-200],tgt:[81,90,101],view:[1.5708,0.6,500],lim:{ph:[0.02,1.5],rad:[200,900]},labelH:8.5,aspect:0.9});
  const W=162,L=202,H=250,TC=50,SW=60,SD=45;
  let CAB=90,SINK='L',doorOpen=false,showerOpen=false,door,sl,s;
  function sinkBox(){return SINK==='L'?{x0:0,x1:SD,z0:72,z1:72+SW}:{x0:W-SD,x1:W,z0:122-SW,z1:122};}
  const B=(...a)=>v.B(...a), Bp=v.Bp;
  const WALL=0xe9e6e0,TILE=0xdedbd3,FLOOR=0xbdb7ab,WHITE=0xf3f1ed,OAK=0xc99d6e,GOLD=0xc8a24a,GLASS=0x9fd0f0,DARK=0x2a2a2a,ST=0xd9b98a,CHR=0xbbbbbb;
  function build(){
    v.clear(); s=v.root;
  const cx=W-CAB,mid=W-CAB/2,sb=sinkBox();
  B(0,W,-2,0,0,L,FLOOR);
  B(-8,0,0,H,0,L,WALL,{op:0.25});B(W,W+8,0,H,0,L,TILE,{op:0.25});B(-8,W+8,0,H,L,L+8,TILE,{op:0.25});
  B(-8,27,0,H,-8,0,WALL,{op:0.25});B(98,W+8,0,H,-8,0,WALL,{op:0.25});B(27,98,205,H,-8,0,WALL,{op:0.25});
  door=new THREE.Group();door.position.set(28,0,0);s.add(door);
  Bp(door,0,66,0,203,-4,-0.5,0xffffff);Bp(door,56,62,95,100,-0.5,2,DARK);door.rotation.y=doorOpen?-Math.PI/2:0;
  // шкаф с вентилем + инсталляция
  B(142,W,0,118,0,24,0x7aa6c9);B(141.5,142,70,110,3,21,0x5d87a8);
  B(142,W,0,118,24,78,TILE);B(141.5,142,98,112,TC-8,TC+8,CHR);
  // унитаз
  B(100,142,32,42,TC-17,TC+17,WHITE);B(104,142,42,44,TC-16,TC+16,0xffffff);B(126,142,42,58,TC-14,TC+14,WHITE,{edge:false});
  // полотенцесушитель над коробом
  for(let i=0;i<7;i++)B(155,160,128+i*12,131+i*12,26,74,0xf2f2f2);B(155,160,125,205,25,28,0xf2f2f2);B(155,160,125,205,72,75,0xf2f2f2);
  // раковина, сифон, смеситель, зеркальный шкаф, табурет
  const L_=SINK==='L';
  if(L_){B(0,SD,68,82,sb.z0,sb.z1,WHITE);B(0,SD+2,82,86,sb.z0-1,sb.z1+1,WHITE);B(1,6,55,68,sb.z0+27,sb.z0+33,CHR);
    B(8,12,86,100,sb.z0+28,sb.z0+32,CHR);B(8,24,98,100,sb.z0+29,sb.z0+31,CHR);B(0,15,120,190,sb.z0,sb.z1,OAK);B(15,15.5,122,188,sb.z0+1,sb.z1-1,0xcfe3ee);}
  else{B(W-SD,W,68,82,sb.z0,sb.z1,WHITE);B(W-SD-2,W,82,86,sb.z0-1,sb.z1+1,WHITE);B(W-6,W-1,55,68,sb.z0+27,sb.z0+33,CHR);
    B(W-12,W-8,86,100,sb.z0+28,sb.z0+32,CHR);B(W-24,W-8,98,100,sb.z0+29,sb.z0+31,CHR);B(W-15,W,120,190,sb.z0,sb.z1,OAK);B(W-15.5,W-15,122,188,sb.z0+1,sb.z1-1,0xcfe3ee);}
  const sx0=L_?1:W-40,sz0=sb.z0+(SW-43)/2;
  [[sx0,sx0+3],[sx0+36,sx0+39]].forEach(([a,b])=>[[sz0,sz0+3],[sz0+40,sz0+43]].forEach(([c,d])=>B(a,b,0,50,c,d,ST)));
  B(sx0,sx0+39,47,50,sz0,sz0+43,ST);B(sx0,sx0+39,22,25,sz0,sz0+43,ST);
  // душ
  B(cx,W,0,0.3,122,L,0xd2e4ef,{edge:false});B(153,158,0.3,0.6,130,198,0x666666,{edge:false});
  B(158,W,100,112,160,170,CHR);B(160,W,112,212,164,166,CHR);
  const rh=new THREE.Mesh(new THREE.CylinderGeometry(12,12,1.5,24),new THREE.MeshLambertMaterial({color:CHR}));rh.position.set(140,212,165);s.add(rh);B(140,160,211,213,164,166,CHR);
  B(cx-0.5,cx+0.5,0,195,122,L,GLASS,{op:0.35});B(cx-1,cx+1,193,195,122,L,GOLD);B(cx-1,cx+1,0,1.5,122,L,GOLD);
  B(mid-2,W,0,195,121.5,122.5,GLASS,{op:0.35});
  sl=new THREE.Group();s.add(sl);Bp(sl,cx,mid+2,0,195,123,124,GLASS,{op:0.35});Bp(sl,cx+4,cx+5.5,80,130,124,126,GOLD);
  sl.position.x=showerOpen?CAB/2-6:0;
  B(cx,W,193,195,120.5,125,GOLD);B(cx,W,0,1.5,120.5,125,GOLD);B(cx,cx+2,0,195,121,125,GOLD);B(W-2,W,0,195,121,125,GOLD);
  // стиралка + сушилка + шкаф над ними
  B(1,61,0,85,142,L,WHITE);const d1=new THREE.Mesh(new THREE.CylinderGeometry(17,17,1,32),new THREE.MeshLambertMaterial({color:0x445566}));d1.rotation.x=Math.PI/2;d1.position.set(31,45,141.5);s.add(d1);
  B(1,61,85,87,142,L,0x999999);B(1,61,87,172,142,L,WHITE);const d2=d1.clone();d2.position.set(31,125,141.5);s.add(d2);
  B(1,cx-1,180,245,172,L,OAK);
  B(0,1,115,125,133,141,0xffcc33);

    const Z=[0,0,4],X=[4,0,0],Y=[4,0,0];
    v.dim([0,0,214],[W,0,214],()=>'162'+CM(),Z);
    v.dim([-14,0,0],[-14,0,L],()=>'202'+CM(),X);
    v.dim([27,212,-4],[98,212,-4],()=>tr(['дверь ','vrata '])+'71',[0,4,0]);
    v.dim([cx,200,118],[W,200,118],()=>tr(['душ ','tuš '])+CAB,[0,4,0]);
    v.dim([cx-4,200,122],[cx-4,200,L],'80',[0,4,0]);
    v.dim([0,176,138],[cx,176,138],()=>tr(['ниша ','niša '])+cx,[0,4,0]);
    v.dim([-4,0,199],[-4,172,199],'172',Y);
    v.dim([96,1,0],[96,1,TC],()=>tr(['ось унитаза ','osa WC '])+TC,X);
    v.dim([138,120,0],[138,120,24],()=>tr(['вентиль ','ventil '])+'24',X);
    const sxF=SINK==='L'?SD+4:W-SD-4;
    v.dim([sxF,1,sb.z0],[sxF,1,sb.z1],()=>tr(['раковина ','lavabo '])+'60',X);
    v.dim([sxF,0,sb.z1+3],[sxF,86,sb.z1+3],'85',[0,0,4]);
    v.dim([166,125,40],[166,205,40],'125–205',[0,0,4]);
    v.dim([166,0,206],[166,H,206],()=>'~250'+CM(),[0,0,4]);
    v.drawDims(); v.upd();
  }
  function checks(){
    const out=[],sb=sinkBox(),niche=W-CAB;
    out.push([[`Ниша под стиралку: ${niche} см по старой плитке, ~${niche-3} после новой плитки, ~${niche+2} если снять старую штукатурку (+5) и положить плитку.`,`Niša za veš mašinu: ${niche} cm preko stare keramike, ~${niche-3} posle nove keramike, ~${niche+2} ako se skine stari malter (+5) i postavi keramika.`],niche-3>=61?'ok':(niche+2>=61?'warn':'bad')]);
    out.push([['Табурет 43 × 39 под раковиной 60 × 45: по ширине запас 17, по глубине 6 см под плоский сифон.','Stolica 43 × 39 ispod lavaboa 60 × 45: po širini rezerva 17, po dubini 6 cm za ravan sifon.'],'ok']);
    if(SINK==='L') out.push([['Дверь открывается вдоль левой стены до ~66 см, раковина начинается с 72 и не мешает.','Vrata se otvaraju uz levi zid do ~66 cm, lavabo počinje na 72 i ne smeta.'],'ok']);
    const arc=Math.round(28+Math.sqrt(66*66-TC*TC));
    out.push([[`Створка двери проходит в ~${92-arc} см от носа унитаза (ось унитаза в 50 см от стены с дверью).`,`Krilo vrata prolazi na ~${92-arc} cm od prednjeg dela WC šolje (osa šolje 50 cm od zida sa vratima).`],'ok']);
    if(SINK==='R'){const gap=sb.z0-(TC+18); out.push([[`Раковина на правой стене: край в ${gap} см от края чаши унитаза (${sb.z0-TC} см от оси). Нужно не меньше 15–20, сидеть будет тесно, локоть упирается в раковину.`,`Lavabo na desnom zidu: ivica je ${gap} cm od ivice WC šolje (${sb.z0-TC} cm od ose). Treba bar 15–20, biće tesno za sedenje, lakat udara u lavabo.`],'bad']);}
    else out.push([[`Раковина на левой стене: перед ней ~${W-SD} см свободно, у унитаза свободно по бокам.`,`Lavabo na levom zidu: ispred njega ~${W-SD} cm slobodno, pored WC šolje slobodno sa obe strane.`],'ok']);
    out.push([SINK==='L'?['Вода и слив к раковине идут по левой стене вместе со стиралкой (в стяжке или штробе).','Voda i odvod za lavabo idu levim zidom zajedno sa veš mašinom (u košuljici ili šlicu).']:['Вода и слив раковины рядом со стояком, короткие.','Voda i odvod lavaboa su blizu vertikale, kratki.'],SINK==='L'?'warn':'ok']);
    return out;
  }
  build();
  return {v,
    title:['Ванная 162 × 202 — 3D','Kupatilo 162 × 202 — 3D'],
    sub:()=>tr(['Расстановка по эскизу Бояны: дверь сверху, унитаз на правой стене (там трубы) в 50 см от стены с дверью, рядом с ним шкаф с вентилем. Кабина в дальнем правом углу, ниша под стиралку и сушилку в дальнем левом. Если стоять в двери лицом в ванную, «правая» стена будет слева от вас. Ниже можно переключить ширину кабины и стену для раковины 60. Размеры черновые, до снятия старой плитки.',
         'Raspored po Bojaninoj skici: vrata gore, WC šolja na desnom zidu (tamo su cevi) 50 cm od zida sa vratima, pored nje ormarić sa ventilom. Kabina u dalekom desnom uglu, niša za veš mašinu i sušilicu u dalekom levom. Kada stojite na vratima licem ka kupatilu, „desni” zid vam je s leve strane. Ispod možete promeniti širinu kabine i zid za lavabo 60. Dimenzije su okvirne, pre skidanja stare keramike.']),
    options:[
      [['Кабина:','Kabina:'],[[['90 × 80','90 × 80'],()=>CAB===90,()=>{CAB=90;build()}],[['100 × 80','100 × 80'],()=>CAB===100,()=>{CAB=100;build()}]]],
      [['Раковина 60:','Lavabo 60:'],[[['на левой стене','na levom zidu'],()=>SINK==='L',()=>{SINK='L';build()}],[['на правой стене','na desnom zidu'],()=>SINK==='R',()=>{SINK='R';build()}]]],
    ],
    checks,
    views:[[['Как на эскизе','Kao na skici'],[1.5708,0.6,500]],[['Стою в двери','Stojim na vratima'],[-1.5708,1.15,420]],[['Угол','Ugao'],[0.9,0.8,500]],[['Сверху','Odozgo'],[1.5708,0.02,540]]],
    toggles:[
      [['Открыть дверь','Otvori vrata'],['Закрыть дверь','Zatvori vrata'],()=>doorOpen,x=>{doorOpen=x;build()}],
      [['Открыть душ','Otvori tuš'],['Закрыть душ','Zatvori tuš'],()=>showerOpen,x=>{showerOpen=x;build()}],
    ],
    legend:[['#9fd0f0',['Стекло кабины','Staklo kabine']],['#c8a24a',['Профиль «брашированное золото»','Profil „brušeno zlato”']],['#f3f1ed',['Техника и сантехника','Aparati i sanitarije']],['#c99d6e',['Шкафы','Ormarići']],['#7aa6c9',['Шкаф с вентилем','Ormarić sa ventilom']],['#d9b98a',['Табурет BEKVÄM','Stolica BEKVÄM']],['#c0392b',['Размеры, см','Dimenzije, cm']]],
    head:[['Высоты от чистового пола','Visine od završnog poda'],['Что','Šta'],['см','cm']],
    rows:()=>[
      [['Раковина подвесная 60 × 45 без тумбы, верх борта (низ чаши не ниже 60)','Viseći lavabo 60 × 45 bez ormarića, gornja ivica (dno ≥ 60)'],'85'],
      [['Под раковиной табурет IKEA BEKVÄM 43 × 39 × 50, сифон плоский к стене','Ispod lavaboa stolica IKEA BEKVÄM 43 × 39 × 50, ravan sifon uz zid'],'50'],
      [['Выход канализации и краны раковины, по бокам от табурета','Odvod i ventili lavaboa, sa strane stolice'],'55–60'],
      [['Зеркальный шкаф над раковиной 60 × 70, глубина до 15','Ormarić sa ogledalom iznad lavaboa 60 × 70, dubina do 15'],'120–190'],
      [['Шкаф с вентилем в углу у двери, 24 × 20: общий кран и краны полотенцесушителя, вместе с коробом; дверца-ревизия 70–110','Ormarić sa ventilom u uglu kod vrata, 24 × 20: glavni ventil i ventili sušača, zajedno sa kutijom; revizioni otvor 70–110'],'0–118'],
      [['Короб инсталляции с полкой (кнопка ~100)','Kutija instalacije sa policom (taster ~100)'],'115–120'],
      [['Полотенцесушитель 50 × 80 над инсталляцией','Sušač peškira 50 × 80 iznad instalacije'],'125–205'],
      [['Шкаф над стиралкой и сушилкой, глубина 30','Ormarić iznad veš mašine i sušilice, dubina 30'],'180–245'],
      [['Сиденье унитаза; ось унитаза в 50 см от стены с дверью','Sedište WC šolje; osa šolje 50 cm od zida sa vratima'],'40–42'],
      [['Смеситель душа / тропическая лейка','Baterija za tuš / tuš glava „kiša”'],'100–110 / ~210'],
      [['Стиралка + сушилка колонной с крепежом (85 + 85)','Veš mašina + sušilica u koloni sa nosačem (85 + 85)'],'~172'],
      [['Розетки стиралки и сушилки, IP44, двойная, на левой стене у колонны','Dvostruka utičnica IP44 za veš mašinu i sušilicu, na levom zidu kod kolone'],'120'],
      [['Кран и слив стиралки (встраиваемая коробка), на дальней стене за машиной','Ventil i odvod veš mašine (ugradna kutija), na zadnjem zidu iza mašine'],'~80'],
      [['Душевая кабина Copen Atlas Pro: высота стекла; сдвижная дверь, трап 70 у правой стены','Tuš kabina Copen Atlas Pro: visina stakla; klizna vrata, slivnik 70 uz desni zid'],'195'],
    ],
    relabel(){v.drawDims(); v.upd();}};
}

/* ---------- UI ---------- */
function card(root,m){
  const c=document.createElement('div'); c.className='card m3d'; root.appendChild(c);
  const h=document.createElement('h2'); const p=document.createElement('p'); p.className='small muted'; c.append(h,p);
  const opt=[]; (m.options||[]).forEach(([lab,btns])=>{const row=document.createElement('div'); row.className='planbar m3opt'; const sp=document.createElement('b'); sp.className='small'; row.appendChild(sp);
    const bs=btns.map(([bl,on,set])=>{const b=document.createElement('button'); b.className='b'; b.onclick=()=>{set(); m.refresh()}; row.appendChild(b); return [b,bl,on];}); c.appendChild(row); opt.push([sp,lab,bs]);});
  const chk=document.createElement('div'); chk.className='m3chk small'; if(m.checks) c.appendChild(chk);
  c.appendChild(m.v.el);
  const bar=document.createElement('div'); bar.className='planbar'; c.appendChild(bar);
  const vb=m.views.map(([lab,view])=>{const b=document.createElement('button'); b.className='b'; b.onclick=()=>{[m.v.th,m.v.ph,m.v.rad]=view; m.v.upd();}; bar.appendChild(b); return [b,lab];});
  const tb=m.toggles.map(([on,off,get,set])=>{const b=document.createElement('button'); b.className='b'; bar.appendChild(b); b.onclick=()=>{set(!get()); m.refresh()}; return ()=>b.textContent=tr(get()?off:on);});
  const db=document.createElement('button'); db.className='b'; bar.appendChild(db);
  db.onclick=()=>{m.v.dims.visible=!m.v.dims.visible; m.v.upd(); m.refresh();};
  const lg=document.createElement('div'); lg.className='legend small'; c.appendChild(lg);
  const h3=document.createElement('h3'); const tbl=document.createElement('table'); tbl.className='c small'; c.append(h3,tbl);
  m.refresh=()=>{
    h.textContent=tr(m.title); p.textContent=m.sub();
    opt.forEach(([sp,lab,bs])=>{sp.textContent=tr(lab); bs.forEach(([b,bl,on])=>{b.textContent=tr(bl); b.classList.toggle('on',on()); b.setAttribute('aria-pressed',on());});});
    if(m.checks) chk.innerHTML=m.checks().map(([t,cl])=>`<div class="${cl}">${cl==='ok'?'✓':cl==='warn'?'!':'✗'} ${tr(t)}</div>`).join('');
    vb.forEach(([b,lab])=>b.textContent=tr(lab)); tb.forEach(t=>t());
    db.textContent=tr(m.v.dims.visible?['Скрыть размеры','Sakrij dimenzije']:['Показать размеры','Prikaži dimenzije']);
    lg.innerHTML=''; m.legend.forEach(([col,lab])=>{const sp=document.createElement('span'); sp.innerHTML=`<svg width="14" height="14"><rect width="14" height="14" rx="3" fill="${col}" stroke="rgba(0,0,0,.2)"/></svg>`; sp.append(tr(lab)); lg.appendChild(sp);});
    const hd=m.head||[['Размеры','Dimenzije'],['Что','Šta'],['см','cm']];
    h3.textContent=tr(hd[0]); tbl.innerHTML='';
    const trw=tbl.insertRow(); [hd[1],hd[2]].forEach(x=>{const th=document.createElement('th'); th.textContent=tr(x); trw.appendChild(th);});
    m.rows().forEach(([lab,val])=>{const r=tbl.insertRow(); r.insertCell().textContent=tr(lab); const td=r.insertCell(); td.textContent=val; td.className='num';});
  };
  m.refresh();
}
function start(){
  if(started) return; started=true;
  const root=document.getElementById('m3d-body');
  const load=document.createElement('p'); load.className='muted'; load.textContent=tr(['Загружаю 3D…','Učitavam 3D…']); root.appendChild(load);
  const sc=document.createElement('script'); sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  sc.onload=()=>{load.remove(); const k=buildKitchen(), b=buildBath(); models=[k,b]; card(root,k); card(root,b); models.forEach(m=>m.v.resize());};
  sc.onerror=()=>{load.textContent=tr(['Не удалось загрузить 3D. Проверьте интернет и обновите страницу.','3D nije učitan. Proverite internet i osvežite stranicu.'])};
  document.head.appendChild(sc);
}
window.m3dStart=start;
window.m3dLang=()=>models.forEach(m=>{m.relabel(); m.refresh();});
})();

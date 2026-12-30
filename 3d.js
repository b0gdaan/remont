/* 3D models: whole flat, kitchen, bathroom and bedroom, with dimension labels, RU/SR.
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
  let VAR='B', K={};
  function bodyA(s){
  const lm=new THREE.LineBasicMaterial({color:0x2a2a2a,transparent:true,opacity:0.35});
  const hinged=[];
// Дверца на стене с мойкой: фронт в плоскости z..z+2, петли слева (L) или справа (R), ручка у свободного края
function doorA(x0,x1,y0,y1,z,side,up){const g=new THREE.Group(),w=x1-x0,hy=up?[y0+5,y0+17]:[y1-17,y1-5];
if(side==='L'){g.position.set(x0,0,z);Bp(g,0,w,y0,y1,0,2,OAK);Bp(g,w-5.4,w-4,hy[0],hy[1],2,3.4,DARK);hinged.push([g,-1.5]);}
else{g.position.set(x1,0,z);Bp(g,-w,0,y0,y1,0,2,OAK);Bp(g,-w+4,-w+5.4,hy[0],hy[1],2,3.4,DARK);hinged.push([g,1.5]);}s.add(g);}
// Дверца на стене с плитой: фронт в плоскости x..x+2, петли со стороны z0 или z1
function doorB(z0,z1,y0,y1,x,side,up){const g=new THREE.Group(),w=z1-z0,hy=up?[y0+5,y0+17]:[y1-17,y1-5];
if(side==='z0'){g.position.set(x,0,z0);Bp(g,0,2,y0,y1,0,w,OAK);Bp(g,2,3.4,hy[0],hy[1],w-5.4,w-4,DARK);hinged.push([g,1.5]);}
else{g.position.set(x,0,z1);Bp(g,0,2,y0,y1,-w,0,OAK);Bp(g,2,3.4,hy[0],hy[1],-w+4,-w+5.4,DARK);hinged.push([g,-1.5]);}s.add(g);}
const WALL=0xe9e6e0,FLOOR=0xcbc3b4,OAK=0x7f8a72,CARC=0xe9e7e2,TOP=0xe8e4dc,CUT=0xdcd6ca,DARK=0xd4a72c,STEEL=0xb8bcc1,PL=0x77826b,WHITE=0xfafafa,DUCT=0xc4c8cc;
const UB=148,UT=228; // верхние шкафы 80 см (у AXSTAD нет дверец 60×100), верх вровень с пеналом 220 + ножки 8
B(-4,360,0,262,-4,0,WALL,false);B(-4,0,0,262,0,290,WALL,false);B(-4,360,-2,0,-4,290,FLOOR,false);
// Плитка на стену PS604 White Structure Glossy 30x60 (белый глянец, рельеф «кирпичики»), горизонтально
const cv=document.createElement('canvas');cv.width=256;cv.height=128;const cx=cv.getContext('2d');
cx.fillStyle='#cfd0cd';cx.fillRect(0,0,256,128);
function bt(x,y,w,h){const g=cx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#ffffff');g.addColorStop(0.15,'#f7f7f5');g.addColorStop(0.85,'#efefec');g.addColorStop(1,'#dcdcd8');cx.fillStyle=g;cx.fillRect(x+1,y+1,w-2,h-2);}
for(let r=0;r<3;r++){const off=r%2?-42:0;for(let c=-1;c<4;c++)bt(off+c*85.3,r*42.7,85.3,42.7);}
cx.strokeStyle='#b9bab6';cx.lineWidth=3;cx.strokeRect(0,0,256,128);
const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
function tile(w,h,pos,rotY){const t=tex.clone();t.needsUpdate=true;t.repeat.set(w/60.2,h/30.2);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}));m.position.set(pos[0],pos[1],pos[2]);m.rotation.y=rotY;s.add(m);}
tile(322,61,[161,91.8+30.5,0.2],0);tile(199.5,61,[0.2,91.8+30.5,99.75],Math.PI/2);
// Пол кухни GPT 1003 Light Brown Mat 60x120 (та же плитка, что в ванной)
const fcv=document.createElement('canvas');fcv.width=256;fcv.height=128;const fx=fcv.getContext('2d');
fx.fillStyle='#b49a7e';fx.fillRect(0,0,256,128);
for(let i=0;i<500;i++){fx.fillStyle=`rgba(${90+Math.random()*60|0},${70+Math.random()*40|0},${50+Math.random()*30|0},.12)`;fx.fillRect(Math.random()*256,Math.random()*128,2+Math.random()*4,1+Math.random()*2);}
fx.strokeStyle='#8f7a64';fx.lineWidth=2;fx.strokeRect(1,1,254,126);
const ftex=new THREE.CanvasTexture(fcv);ftex.wrapS=ftex.wrapT=THREE.RepeatWrapping;ftex.repeat.set(364/120,294/60);
const fm=new THREE.Mesh(new THREE.PlaneGeometry(364,294),new THREE.MeshLambertMaterial({map:ftex}));fm.rotation.x=-Math.PI/2;fm.position.set(178,0.05,143);s.add(fm);
function frontsA(x0,x1,t){const a=x0+0.4,b=x1-0.4,xc=(x0+x1)/2;
if(t==='drw'){[[8.4,27.6],[28.2,47.6],[48.2,67.6],[68.2,87.6]].forEach(([y0,y1])=>{B(a,b,y0,y1,60,62,OAK);B(xc-7,xc+7,y1-5,y1-3.8,62,63.4,DARK);});}
else if(t==='sink'){doorA(a,xc-0.3,8.4,87.6,60,'L',false);doorA(xc+0.3,b,8.4,87.6,60,'R',false);}
else if(t==='fill'){B(x0,x1,8,88,60,62,OAK);}
else{B(a,b,8.4,87.6,60,62,OAK);B(xc-7,xc+7,82,83.2,62,63.4,DARK);}}
function frontsB(z0,z1,t){const a=z0+0.4,b=z1-0.4,zc=(z0+z1)/2;
if(t==='oven'){B(60,62,8.4,27.6,a,b,OAK);B(62,63.4,22,23.2,zc-7,zc+7,DARK);B(59,62,28.2,87.6,a,b,0x1c1c1c);B(62,62.3,36,72,a+5,b-5,0x0c0c0c,false);B(62,64.2,80,81.6,a+6,b-6,STEEL);B(62,62.3,83.5,86,a+5,a+18,0x333333,false);}
else if(t==='pull'){B(60,62,8.4,87.6,a,b,OAK);B(62,63.4,82,83.2,zc-5,zc+5,DARK);}
else{[[8.4,27.6],[28.2,47.6],[48.2,67.6],[68.2,87.6]].forEach(([y0,y1])=>{B(60,62,y0,y1,a,b,OAK);B(62,63.4,y1-5,y1-3.8,zc-7,zc+7,DARK);});}}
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
// Мойка KILSVIKEN серо-бежевый кварц 72×46 с крылом, смеситель SALLSJÖN цвета латуни
B(184,256,91.8,92.4,6,52,0xb9ad9c);B(216,252,92.4,92.5,10,48,0x9d9282,false);[192,197,202,207].forEach(x=>B(x,x+1.2,92.4,92.5,12,46,0xa69a8a,false));
const fc=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.8,30,16),new THREE.MeshLambertMaterial({color:DARK}));fc.position.set(234,107,6);s.add(fc);B(232.6,235.4,119,122,6,24,DARK);
B(4,56,91.8,92.4,103.5,155.5,0x151515);
[[18,115.5],[42,115.5],[18,143.5],[42,143.5]].forEach(([x,z])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(8,8,0.4,28),new THREE.MeshLambertMaterial({color:0x4a4a4a}));c.position.set(x,92.6,z);s.add(c);});
B(0,1.8,8,228,199.7,259.3,CARC);B(0,60,8,9.8,199.7,259.3,CARC);B(0,60,226.2,228,199.7,259.3,CARC);
B(1.8,58,10,226,201.3,257.7,WHITE,false);
[60,110,160].forEach(y=>B(10,57,y,y+0.6,202,257,0xdfe6ea,false));B(10,57,88,89.5,201.5,257.5,0xe8e8e8,false);
B(2,56,0,8,199.5,259.5,PL,false);B(0,62,0,UT,259.5,261.5,OAK);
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
B(2,35,UB+1.2,UB+22.7,HZ0+2.5,HZ1-2.5,0x3a3d40);B(33,35.2,UB+15,UB+20,HZ-10,HZ+10,0x6a6f74,false);
const fl=new THREE.Mesh(new THREE.CylinderGeometry(7.5,7.5,14,24),new THREE.MeshLambertMaterial({color:0x222222}));fl.position.set(16,UB+32.7,HZ);s.add(fl);
B(1,37,UB+45,UB+46.6,HZ0+2,HZ1-2,CARC);
B(4,14,UB+46.6,UB+68,HZ0+6,HZ0+16,0xe0b25a);B(4,12,UB+46.6,UB+62,HZ1-18,HZ1-10,0x8fb3c9);
const hd=new THREE.Group();hd.position.set(38,0,HZ1-0.4);s.add(hd);
Bp(hd,-1,1,UB+0.4,UT-0.4,-59.2,0,OAK);Bp(hd,1,2.4,UB+5,UB+17,-55.2,-53.8,DARK);
// Филёнчатые фасады AXSTAD: внутренняя панель с рамкой ~6 см
(function(){const ms=[];s.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===OAK)ms.push(o);});
const pm=new THREE.MeshLambertMaterial({color:0x737e67});
ms.forEach(m=>{const g=m.geometry.parameters;if(!g)return;const d=[g.width,g.height,g.depth];const th=Math.min(...d);if(th>2.6)return;
const ax=d.indexOf(th);const o=d.filter((_,i)=>i!==ax);if(Math.min(...o)<15)return;
const sz=d.map((v,i)=>i===ax?v+0.8:Math.max(v-12,3));
const pg=new THREE.BoxGeometry(sz[0],sz[1],sz[2]);const p=new THREE.Mesh(pg,pm);p.position.copy(m.position);m.parent.add(p);
const e=new THREE.LineSegments(new THREE.EdgesGeometry(pg),lm);e.position.copy(m.position);m.parent.add(e);});})();

  return {hd,door,dw,hinged,lx,ltex};}
  function dwLetter(){const lx=K.lx;lx.clearRect(0,0,128,128);lx.fillStyle='#fff7ec';lx.beginPath();lx.arc(64,64,56,0,Math.PI*2);lx.fill();lx.strokeStyle='#5a3d22';lx.lineWidth=6;lx.stroke();
    lx.fillStyle='#5a3d22';lx.font='500 80px sans-serif';lx.textAlign='center';lx.textBaseline='middle';lx.fillText(tr(['П','S']),64,68);K.ltex.needsUpdate=true;}
  const st={hood:false,fridge:false,dw:false,all:false};
  function apply(){K.hd.rotation.y=st.hood?-1.4:0;K.door.rotation.y=st.fridge?(VAR==='A'?1.4:-1.35):0;K.dw.rotation.x=st.dw?1.5:0;K.hinged.forEach(([g,a])=>g.rotation.y=st.all?a:0);v.upd();}
  const UB=148,UT=228,Z=[0,0,4],X=[4,0,0],Y=[4,0,0];
  function build(){
    v.clear(); K=bodyA(v.root); dwLetter();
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
      v.dim([0,UT+10,22],[322,UT+10,22],()=>'322'+CM(),[0,5,0]);
      v.dim([22,UT+10,0],[22,UT+10,261.5],()=>'261,5'+CM(),[0,5,0]);
      [[0,128],[128,140],[140,180],[180,260],[260,322]].forEach(([a,b])=>v.dim([a,1,72],[b,1,72],String(b-a),Z,a===0?0.78:0.5));
      [[69.5,99.5],[99.5,159.5],[159.5,199.5],[199.5,261.5]].forEach(([a,b])=>v.dim([72,1,a],[72,1,b],fmt(b-a),X));
      v.dim([330,0,63.5],[330,91.8,63.5],()=>tr(['столешница ','radna ploča '])+'92',Y);
      v.dim([330,91.8,20],[330,UB,20],()=>tr(['фартук ','zaštita zida '])+'56',Y);
      v.dim([330,UB,20],[330,UT,20],()=>tr(['верхние ','gornji '])+'80',Y);
      v.dim([66,0,266],[66,UT,266],()=>tr(['пенал с холодильником ','visoki element sa frižiderom '])+'228',X);
      v.dim([330,95,0],[330,95,63.5],'63,5',[0,4,0]);
      v.dim([300,UT+4,0],[300,UT+4,37],'37',[0,4,0]);
    }
    v.drawDims(); apply();
  }
  build();
  const FIN=[
    [['Фасады AXSTAD серо-зелёные (sivozelena) с филёнкой, ручки золотые, столешница светлая, почти белая (как в шоуруме IKEA)','Fronte AXSTAD sivozelene sa ramom, ručke zlatne, radna ploča svetla, skoro bela (kao u IKEA izložbenom prostoru)'],''],
    [['Стены у столешницы: плитка PS604 White Structure Glossy 30 × 60, белый глянец с рельефом, горизонтально; Interprom 2 150 RSD/м², коробка 1,25 м² = 2 688 RSD; на ~3,2 м² 3 коробки','Zid iznad radne ploče: pločice PS604 White Structure Glossy 30 × 60, bela sjajna sa reljefom, horizontalno; Interprom 2.150 RSD/m², paket 1,25 m² = 2.688 RSD; za ~3,2 m² 3 paketa'],'~8 100 RSD'],
    [['Пол кухни и прихожей: GPT 1003 Light Brown Mat 60 × 120, та же плитка, что в ванной, 2 495 RSD/м²; от входной двери по кухне и буквой Г под всеми шкафами до конца стены с мойкой, ~8,9 м², 7 упаковок по 1,43 м²','Pod kuhinje i predsoblja: GPT 1003 Light Brown Mat 60 × 120, iste pločice kao u kupatilu, 2.495 RSD/m²; od ulaznih vrata kroz kuhinju i u obliku slova G ispod svih elemenata do kraja zida sa sudoperom, ~8,9 m², 7 paketa po 1,43 m²'],'~25 000 RSD'],
    [['На границе плитки и ламината нужен порог-профиль: плитка с клеем и ламинат 12 мм выходят по-разному','Na prelazu pločica i laminata treba prelazna lajsna: pločice sa lepkom i laminat 12 mm nisu iste visine'],''],
  ];
  const IU={"usl": "https://www.ikea.com/rs/sr/customer-service/services/kitchen-installation/"};
  const UG='https://www.ikea.com/rs/sr/p/metod-ugaoni-podni-element-bela-40596753/',VR='https://www.ikea.com/rs/sr/p/axstad-vrata-sivozelena-30563965/',PE='https://www.ikea.com/rs/sr/p/metod-podni-element-bela-80213432/',PMM='https://www.ikea.com/rs/sr/p/metod-1-front-za-masinu-za-sude-axstad-sivozelena-s09530076/',UGR='https://www.ikea.com/rs/sr/p/metod-podni-el-za-ugr-uredaje-sudoperu-bela-70213569/',NOG='https://www.ikea.com/rs/sr/p/metod-nogar-za-element-70556067/',SOK='https://www.ikea.com/rs/sr/p/axstad-sokla-sivozelena-00564004/',VIS='https://www.ikea.com/rs/sr/p/metod-visoki-element-bela-90212564/',BOK='https://www.ikea.com/rs/sr/p/axstad-bocna-ploca-sivozelena-00563924/',ZID='https://www.ikea.com/rs/sr/p/metod-zidni-ormaric-i-police-bela-axstad-sivozelena-s69518284/',DEKO='https://www.ikea.com/rs/sr/p/axstad-okrugla-deko-traka-profil-lajsna-sivozelena-50563926/',KIL='https://www.ikea.com/rs/sr/p/kilsviken-sud-mont-rad-pl-1-str-oced-sivo-bez-kompozit-kvarca-s39590399/',SAL='https://www.ikea.com/rs/sr/p/sallsjoen-kuh-komb-slav-jedna-bocna-poluga-boja-mesinga-90604557/',RAG='https://www.ikea.com/rs/sr/p/raglanda-ugradna-masina-za-sude-ikea-500-00568035/',BRA='https://www.ikea.com/rs/sr/p/braendbo-ugradna-rerna-s-vrelim-vazduhom-ikea-500-crna-60557656/',UTD='https://www.ikea.com/rs/sr/p/utdrag-ugradni-aspirator-nerdajuci-celik-10389142/',TIN='https://www.ikea.com/rs/sr/p/tinad-frizider-zamrzivac-ikea-500-ugradeno-00572872/';
  const IKEA=[
   [['Нижние шкафы','Donji elementi'],[
    [['Угол на стене с мойкой','Ugao na zidu sa sudoperom'],'METOD Ugaoni podni element, bela',UG,'128×60×80',1,6700,'✓'],
    [['Угол, дверца','Ugao, vrata'],'AXSTAD Vrata, sivozelena',VR,'60×80',1,4800,'✓'],
    [['Доборы 12 и 7,5 см у угла, торец у посудомойки','Dopune 12 i 7,5 cm kod ugla, bočna strana kod mašine za sudove'],['AXSTAD Bočna ploča, sivozelena (режется на доборы)','AXSTAD Bočna ploča, sivozelena (seče se na dopune)'],'','62×80',2,4500,'≈'],
    [['Ящики у мойки','Fioke kod sudopere'],['METOD 40×60×80 + 4 ящика MAXIMERA + 4 фасада AXSTAD 40×20','METOD 40×60×80 + 4 fioke MAXIMERA + 4 fronta AXSTAD 40×20'],PE,'40',1,14500,'≈'],
    [['Под мойку','Ispod sudopere'],'METOD element za sudoperu 80 + 2× AXSTAD Vrata 40×80','','80',1,11500,'≈'],
    [['Посудомойка','Mašina za sudove'],'METOD 1 front za mašinu za suđe, Axstad sivozelena (60×79,7)',PMM,'60',1,7800,'✓'],
    [['Выдвижная 30 у плиты','Izvlačni 30 kod ploče'],['METOD 30×60×80 + выдвижная корзина + AXSTAD 30×80','METOD 30×60×80 + izvlačna korpa + AXSTAD 30×80'],'','30',1,11000,'≈'],
    [['Под индукцию и духовку','Ispod indukcione ploče i rerne'],'METOD Podni el. za ugr. uređaje 60×60×80 + MAXIMERA + AXSTAD Front fioke 60×20',UGR,'60',1,7500,'≈'],
    [['Ящики у холодильника','Fioke kod frižidera'],['METOD 40×60×80 + 4 ящика MAXIMERA + 4 фасада AXSTAD 40×20','METOD 40×60×80 + 4 fioke MAXIMERA + 4 fronta AXSTAD 40×20'],PE,'40',1,14500,'≈'],
    [['Ножки','Nogice'],['METOD Nogar za element 8 cm (2 шт.)','METOD Nogar za element 8 cm (2 kom)'],NOG,'8',16,375,'✓'],
    [['Цоколь','Postolje'],'AXSTAD Sokla, sivozelena',SOK,'220×8',3,2000,'✓']]],
   [['Высокий шкаф','Visoki element'],[
    [['Под холодильник','Za frižider'],'METOD Visoki element, bela',VIS,'60×60×220',1,8000,'≈'],
    [['Фасад холодильника','Front frižidera'],'AXSTAD Vrata, sivozelena','','60×140',1,8400,'≈'],
    [['Фасад морозилки','Front zamrzivača'],'AXSTAD Vrata, sivozelena',VR,'60×80',1,4800,'✓'],
    [['Боковая панель со стороны прихожей','Bočni panel sa strane predsoblja'],'AXSTAD Bočna ploča, sivozelena',BOK,'62×240',1,14400,'✓']]],
   [['Верхние шкафы (80 см)','Gornji elementi (80 cm)'],[
    [['Угловой','Ugaoni'],['METOD угловой навесной 68×68×80 + фасады AXSTAD','METOD ugaoni zidni 68×68×80 + fronte AXSTAD'],'','68×68×80',1,12000,'≈'],
    [['60: над углом, над посудомойкой, над плитой (под вытяжку)','60: iznad ugla, iznad mašine za sudove, iznad ploče (za aspirator)'],'METOD Zidni ormarić i police, bela/Axstad sivozelena',ZID,'60×80',3,9530,'✓'],
    [['40: над ящиками × 2, над мойкой × 2','40: iznad fioka × 2, iznad sudopere × 2'],'METOD Zidni ormarić i police, bela/Axstad sivozelena',ZID,'40×80',4,7900,'✓р'],
    [['30 у угла (стена с плитой)','30 kod ugla (zid sa šporetom)'],'METOD Zidni ormarić i police, bela/Axstad sivozelena',ZID,'30×80',1,7100,'✓р'],
    [['Доборы 12 и 1,5 см','Dopune 12 i 1,5 cm'],['из AXSTAD Bočna ploča 39×86','od AXSTAD Bočna ploča 39×86'],'','',1,3500,'≈'],
    [['Карниз сверху (по желанию)','Venac gore (po želji)'],'AXSTAD Okrugla deko-traka/profil.lajsna, sivozelena',DEKO,'221',3,4000,'✓']]],
   [['Фурнитура','Okovi'],[
    [['Петли для нижних дверец и холодильника','Šarke za donja vrata i frižider'],'UTRUSTA šarke','','',8,500,'≈'],
    [['Ручки золотые','Ručke, zlatne'],['Ручки цвета латуни/золота (модель выбрать)','Ručke boje mesinga/zlata (model izabrati)'],'','',22,500,'≈']]],
   [['Столешница и мойка','Radna ploča i sudopera'],[
    [['Столешница светлая','Svetla radna ploča'],['SÄLJAN Radna ploča (светлая под камень, цвет уточнить)','SÄLJAN Radna ploča (svetla, imitacija kamena, boju proveriti)'],'','246×3,8',2,9999,'✓'],
    [['Столешница светлая','Svetla radna ploča'],'SÄLJAN Radna ploča','','186×3,8',1,8000,'≈'],
    [['Мойка гранитная серо-бежевая','Granitna sudopera sivo-bež'],'KILSVIKEN sudopera 1 korito s oceđivačem, sivo-bež kompozit kvarca',KIL,'72×46',1,28199,'≈'],
    [['Смеситель золотой','Zlatna slavina'],'SALLSJÖN kuh. slavina, jedna bočna poluga, boja mesinga',SAL,'',1,9999,'✓'],
    [['Сифон','Sifon'],'Sifon (IKEA)','','',1,2600,'≈']]],
   [['Техника','Aparati'],[
    [['Посудомойка 60 (ниша 82–90)','Mašina za sudove 60 (niša 82–90)'],'RÅGLANDA ugradna mašina za suđe, IKEA 500',RAG,'60',1,64999,'✓'],
    [['Индукция','Indukciona ploča'],'SMAKLIG indukciona ploča, IKEA 500','','60',1,59999,'≈'],
    [['Духовка','Rerna'],'BRÄNDBO ugradna rerna, IKEA 500',BRA,'60',1,69999,'✓'],
    [['Вытяжка встроенная (по умолчанию, не подтверждено)','Ugradni aspirator (podrazumevano, nije potvrđeno)'],'UTDRAG ugradni aspirator 60',UTD,'60',1,21999,'✓'],
    [['Угольный фильтр и шланг для рециркуляции','Ugljeni filter i crevo za recirkulaciju'],'NYTTIG FIL 120 (2 kom) + NYTTIG TUB 150','','',1,9500,'✓ф'],
    [['Холодильник встроенный (185 см)','Ugradni frižider (185 cm)'],'TINAD frižider/zamrzivač, IKEA 500',TIN,'60',1,69999,'✓']]],
   [['Услуги','Usluge'],[
    [['Обмер (возвращают ваучером)','Merenje (vraća se kao vaučer)'],'Merenje',IU.usl,'',1,3999,'✓'],
    [['Доставка','Dostava'],'Dostava, zona 1, do 500 kg',IU.usl,'',1,3199,'✓'],
    [['Выезд','Izlazak'],'Izlazak na teren, zona 1',IU.usl,'',1,1999,'✓'],
    [['Полный монтаж','Kompletna montaža'],'Kompletna montaža, 5.499/dužni metar',IU.usl,'~9 m',9,5499,'✓']]],
  ];
  return {v,ikea:IKEA,
    title:['Кухня — 3D','Kuhinja — 3D'],
    sub:()=>VAR==='A'?tr(['Угловая кухня IKEA METOD по порядку работы холодильник → мойка → нарезка → плита. Холодильник в высоком шкафу в конце стены с мойкой, у прохода в коридор. Вытяжка UTDRAG 60 встроена в низ верхнего шкафа над плитой (угольный фильтр NYTTIG FIL 120 + шланг NYTTIG TUB 150; по умолчанию, не подтверждено). Фасады AXSTAD серо-зелёные, ручки золотые, столешница светлая, стены у столешницы PS604 White Structure Glossy 30 × 60, пол GPT 1003 Light Brown 60 × 120. Потолок 258 см. Размеры в сантиметрах, сняты с плана ±5 см: перед заказом нужен обмер, первой проверить стену с мойкой (раскладка занимает 344 см).',
         'Ugaona IKEA METOD kuhinja po redosledu rada frižider → sudopera → seckanje → ploča. Frižider je u visokom elementu na kraju zida sa sudoperom, kod prolaza ka hodniku. Aspirator UTDRAG 60 je ugrađen u dno gornjeg elementa iznad ploče (ugljeni filter NYTTIG FIL 120 + crevo NYTTIG TUB 150; podrazumevano, nije potvrđeno). Fronte AXSTAD sivozelene, ručke zlatne, radna ploča svetla, zid PS604 White Structure Glossy 30 × 60, pod GPT 1003 Light Brown 60 × 120. Plafon 258 cm. Dimenzije su u centimetrima, uzete sa plana ±5 cm: pre porudžbine treba izmeriti, prvo zid sa sudoperom (raspored zauzima 344 cm).'])
      :tr(['Угловая кухня IKEA METOD: мойка → нарезка → плита → холодильник. Холодильник в высоком шкафу в конце стены с плитой, у прихожей. Мойка остаётся на нынешнем месте у воды. Вытяжка UTDRAG 60 встроена в низ верхнего шкафа над плитой (по умолчанию, не подтверждено). Дизайн по фото из IKEA: серо-зелёные филёнчатые фасады AXSTAD, золотые ручки, светлая столешница, мойка KILSVIKEN серо-бежевый кварц, золотой смеситель, верхние шкафы 80 см (размеры по ikea.rs). Стены у столешницы PS604 White Structure Glossy 30 × 60, пол GPT 1003 Light Brown 60 × 120. Потолок 258 см. Размеры в сантиметрах, сняты с плана ±5 см, перед заказом нужен обмер.',
         'Ugaona IKEA METOD kuhinja: sudopera → seckanje → ploča → frižider. Frižider je u visokom elementu na kraju zida sa šporetom, kod predsoblja. Sudopera ostaje na sadašnjem mestu kod vode. Aspirator UTDRAG 60 je ugrađen u dno gornjeg elementa iznad ploče (podrazumevano, nije potvrđeno). Dizajn po fotografiji iz IKEA: sivozelene fronte sa ramom AXSTAD, zlatne ručke, svetla radna ploča, sudopera KILSVIKEN sivo-bež kvarc, zlatna slavina, gornji elementi 80 cm (dimenzije po ikea.rs). Zid PS604 White Structure Glossy 30 × 60, pod GPT 1003 Light Brown 60 × 120. Plafon 258 cm. Dimenzije su u centimetrima, uzete sa plana ±5 cm, pre porudžbine treba izmeriti.']),
    views:[[['Сбоку','Sa strane'],[0.12,1.3,660]],[['Угол','Ugao'],[0.95,1.1,700]],[['Спереди','Spreda'],[1.48,1.38,660]],[['Сверху','Odozgo'],[0.75,0.28,760]]],
    toggles:[
      [['Открыть шкаф с вытяжкой','Otvori element sa aspiratorom'],['Закрыть шкаф с вытяжкой','Zatvori element sa aspiratorom'],()=>st.hood,x=>{st.hood=x;apply()}],
      [['Открыть ПММ','Otvori mašinu za sudove'],['Закрыть ПММ','Zatvori mašinu za sudove'],()=>st.dw,x=>{st.dw=x;apply()}],
      [['Открыть холодильник','Otvori frižider'],['Закрыть холодильник','Zatvori frižider'],()=>st.fridge,x=>{st.fridge=x;apply()}],
      [['Открыть все дверцы','Otvori sva vrata'],['Закрыть все дверцы','Zatvori sva vrata'],()=>st.all,x=>{st.all=st.hood=st.fridge=st.dw=x;apply()}],
    ],
    legend:[['#7f8a72',['Фасады AXSTAD серо-зелёные','Fronte AXSTAD sivozelene']],['#d4a72c',['Ручки золотые','Zlatne ručke']],['#e8e4dc',['Столешница светлая','Svetla radna ploča']],['#f4f4f2',['Стена PS604 White Structure Glossy 30 × 60','Zid PS604 White Structure Glossy 30 × 60']],['#9f8a74',['Пол GPT 1003 Light Brown 60 × 120','Pod GPT 1003 Light Brown 60 × 120']],['#b8bcc1',['Встроенная вытяжка (снизу видна только панель)','Ugrađeni aspirator (odozdo se vidi samo panel)']],['#1c1c1c',['Духовка','Rerna']],['#c0392b',['Размеры, см','Dimenzije, cm']]],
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
      [['Фартук от столешницы до низа верхних шкафов','Zaštita zida od radne ploče do dna gornjih elemenata'],'56'],
      [['Верхние шкафы 80 (у AXSTAD нет дверец 60×100 и 30×100), глубина 37, низ / верх; до потолка ~30 см, по желанию карниз AXSTAD','Gornji elementi 80 (AXSTAD nema vrata 60×100 i 30×100), dubina 37, dno / vrh; do plafona ~30 cm, po želji AXSTAD deko-traka'],'148 / 228'],
      [['Вытяжка над варочной панелью (норма для индукции 50–65)','Aspirator iznad ploče za kuvanje (norma za indukciju 50–65)'],'~56'],
      [['Пенал с холодильником: шкаф 220 + ножки 8, вровень с верхними шкафами, панель сверху не нужна','Visoki element sa frižiderom: element 220 + nogice 8, u ravni sa gornjim elementima, panel gore nije potreban'],'228'],
      [['Глубина: нижние шкафы 60, столешница','Dubina: donji elementi 60, radna ploča'],'63,5'],
    ],FIN),
    relabel(){dwLetter(); v.drawDims(); v.upd();}};
}

/* ---------- bathroom ---------- */
function buildBath(){
  const v=makeViewer({fov:42,light:[300,500,-200],tgt:[81,90,101],view:[1.5708,0.6,500],lim:{ph:[0.02,1.5],rad:[200,900]},labelH:8.5,aspect:0.9});
  const W=162,L=202,H=250,TC=40,SD=45; let SW=50;
  let CAB=100,SINK='R',doorOpen=false,showerOpen=false,door,sl,s;
  function sinkBox(){return {x0:W-SD,x1:W,z0:121-SW,z1:121};}
  const B=(...a)=>v.B(...a), Bp=v.Bp;
  const WALL=0xe9e6e0,TILE=0xdedbd3,FLOOR=0xbdb7ab,WHITE=0xf3f1ed,OAK=0xc99d6e,GOLD=0xc8a24a,GLASS=0x9fd0f0,DARK=0x2a2a2a,ST=0xd9b98a,CHR=0xbbbbbb;
  function build(){
    v.clear(); s=v.root;
  const cx=W-CAB,mid=W-CAB/2,sb=sinkBox();
  // плитка: пол PL GPT 1003 Light Brown Mat 60x120 (куплена), стены Ikon Paper 60x120, в душе акцент Ikon Aural Sage 60x120
  const OAKT=0xb39673,PAPER=0xece6da,SAGE=0x9fb29a,SEAM=0x8a6a48;
  B(0,W,-2,0,0,L,OAKT);
  for(let z=60;z<L;z+=60)B(0,W,0,0.15,z-0.3,z+0.3,SEAM,{edge:false});B(119.7,120.3,0,0.15,0,L,SEAM,{edge:false});
  B(-8,0,0,H,0,L,PAPER,{op:0.45});B(W,W+8,0,H,0,L,PAPER,{op:0.45});B(-8,W+8,0,H,L,L+8,PAPER,{op:0.45});
  B(-8,27,0,H,-8,0,PAPER,{op:0.45});B(98,W+8,0,H,-8,0,PAPER,{op:0.45});B(27,98,205,H,-8,0,PAPER,{op:0.45});
  B(cx,W,0,H,L-0.6,L,SAGE,{op:0.5});B(W-0.6,W,0,H,122,L,SAGE,{op:0.5});
  door=new THREE.Group();door.position.set(28,0,0);s.add(door);
  Bp(door,0,66,0,203,-4,-0.5,0xffffff);Bp(door,56,62,95,100,-0.5,2,DARK);door.rotation.y=doorOpen?-Math.PI/2:0;
  // шкафчик с вентилями справа от унитаза (в углу у двери), дверца-ревизия
  B(142,W,0,100,0,20,0x7aa6c9);B(141.5,142,20,90,2,18,0x5d87a8);
  // унитаз напольный (компакт), вынос ~62 см
  B(112,145,0,38,TC-12,TC+12,WHITE);B(100,145,38,42,TC-18,TC+18,WHITE);B(102,145,42,44,TC-17,TC+17,0xffffff);
  B(145,W,40,82,TC-19,TC+19,WHITE);B(145,W,82,84,TC-20,TC+20,0xffffff);B(152,156,84,85,TC-4,TC+4,CHR);
  B(160,W,12,18,TC+20,TC+24,0x2b7bd6);B(158,W,15,21,TC-6,TC+6,0x777777,{edge:false});
  // полотенцесушитель 40x80 над бачком
  for(let i=0;i<6;i++)B(153,159,104+i*13,107+i*13,TC-19,TC+19,0xf2f2f2);B(153,159,100,180,TC-20,TC-17,0xf2f2f2);B(153,159,100,180,TC+17,TC+20,0xf2f2f2);
  // раковина, сифон, смеситель, зеркальный шкаф, табурет
  const L_=SINK==='L';
  if(L_){B(0,SD,68,82,sb.z0,sb.z1,WHITE);B(0,SD+2,82,86,sb.z0-1,sb.z1+1,WHITE);B(1,6,55,68,sb.z0+27,sb.z0+33,CHR);
    B(8,12,86,100,sb.z0+28,sb.z0+32,CHR);B(8,24,98,100,sb.z0+29,sb.z0+31,CHR);B(0,17,120,195,sb.z0,sb.z1,OAK);B(17,17.5,122,193,sb.z0+1,sb.z1-1,0xcfe3ee);}
  else{B(W-SD,W,68,82,sb.z0,sb.z1,WHITE);B(W-SD-2,W,82,86,sb.z0-1,sb.z1+1,WHITE);B(W-6,W-1,55,68,sb.z0+27,sb.z0+33,CHR);
    B(W-12,W-8,86,100,sb.z0+28,sb.z0+32,CHR);B(W-24,W-8,98,100,sb.z0+29,sb.z0+31,CHR);B(W-17,W,120,195,62,121,OAK);B(W-17.5,W-17,122,193,63,120,0xcfe3ee);B(161,W,100,110,61,68,0xffcc33);}
  const sx0=L_?1:W-40,sz0=sb.z0+(SW-43)/2;
  [[sx0,sx0+3],[sx0+36,sx0+39]].forEach(([a,b])=>[[sz0,sz0+3],[sz0+40,sz0+43]].forEach(([c,d])=>B(a,b,0,50,c,d,ST)));
  B(sx0,sx0+39,47,50,sz0,sz0+43,ST);B(sx0,sx0+39,22,25,sz0,sz0+43,ST);
  // душ
  B(cx,W,0,0.3,122,L,OAKT,{edge:false});B(153,158,0.3,0.6,131.5,196.5,0x666666,{edge:false});
  B(158,W,100,112,160,170,GOLD);B(160,W,112,212,164,166,GOLD);B(157,160,120,135,163,167,GOLD);
  const rh=new THREE.Mesh(new THREE.CylinderGeometry(12,12,1.5,24),new THREE.MeshLambertMaterial({color:GOLD}));rh.position.set(140,212,165);s.add(rh);B(140,160,211,213,164,166,GOLD);
  B(cx-0.5,cx+0.5,0,195,122,L,GLASS,{op:0.35});B(cx-1,cx+1,193,195,122,L,GOLD);B(cx-1,cx+1,0,1.5,122,L,GOLD);
  B(mid-2,W,0,195,121.5,122.5,GLASS,{op:0.35});
  sl=new THREE.Group();s.add(sl);Bp(sl,cx,mid+2,0,195,123,124,GLASS,{op:0.35});Bp(sl,cx+4,cx+5.5,80,130,124,126,GOLD);
  sl.position.x=showerOpen?CAB/2-6:0;
  B(cx,W,193,195,120.5,125,GOLD);B(cx,W,0,1.5,120.5,125,GOLD);B(cx,cx+2,0,195,121,125,GOLD);B(W-2,W,0,195,121,125,GOLD);
  // стиралка + сушилка + шкаф над ними
  // Bosch WAN2806NBY 59,8×63,2×84,5 + кит WTZ20410 3 см + WTH85209BY 59,8×64,8×84,2; отступ от задней стены 8 см
  B(1,60.8,0,84.5,130.8,194,WHITE);const d1=new THREE.Mesh(new THREE.CylinderGeometry(17,17,1,32),new THREE.MeshLambertMaterial({color:0x445566}));d1.rotation.x=Math.PI/2;d1.position.set(31,45,130.3);s.add(d1);
  B(1,60.8,84.5,87.5,129.2,194,0x999999);B(1,60.8,87.5,171.7,129.2,194,WHITE);const d2=d1.clone();d2.position.set(31,125,128.7);s.add(d2);
  B(1,61,173,248,172,L,OAK);
  // подключения стиралки и сушилки: розетки IP44 на левой стене, кран + сифон с 2 входами на нижней стене
  B(0,1.5,115,125,133,141,0xffcc33);B(40,48,78,88,200.5,L,0x2b7bd6);B(50,60,74,92,200.5,L,0x777777);
  B(52,54,92,140,200,201,0x999999,{edge:false});

    const Z=[0,0,4],X=[4,0,0],Y=[4,0,0];
    v.dim([0,0,214],[W,0,214],()=>'162'+CM(),Z);
    v.dim([-14,0,0],[-14,0,L],()=>'202'+CM(),X);
    v.dim([27,212,-4],[98,212,-4],()=>tr(['дверь ','vrata '])+'71',[0,4,0]);
    v.dim([cx,200,118],[W,200,118],()=>tr(['душ ','tuš '])+CAB,[0,4,0]);
    v.dim([cx-4,200,122],[cx-4,200,L],'80',[0,4,0]);
    v.dim([0,176,138],[cx,176,138],()=>tr(['ниша ','niša '])+cx,[0,4,0]);
    v.dim([-4,0,199],[-4,172,199],'172',Y);
    v.dim([96,1,0],[96,1,TC],()=>tr(['ось унитаза ','osa WC '])+TC,X);
    v.dim([138,100,0],[138,100,20],()=>tr(['вентили ','ventili '])+'20',X);
    v.dim([2,0,137],[2,120,137],()=>tr(['розетки ','utičnice '])+'120',[0,0,-4]);
    v.dim([64,0,199],[64,80,199],()=>tr(['кран+сифон ','ventil+sifon '])+'80',[4,0,0]);
    const sxF=SINK==='L'?SD+4:W-SD-4;
    v.dim([sxF,1,sb.z0],[sxF,1,sb.z1],()=>tr(['раковина ','lavabo '])+SW,X);
    v.dim([sxF,0,sb.z1+3],[sxF,86,sb.z1+3],'85',[0,0,4]);
    v.dim([166,100,TC],[166,180,TC],()=>tr(['сушитель ','sušač '])+'100–180',[0,0,4]);
    v.dim([166,0,206],[166,H,206],()=>'~250'+CM(),[0,0,4]);
    v.drawDims(); v.upd();
  }
  function checks(){
    const out=[],sb=sinkBox(),niche=W-CAB,gap=sb.z0-(TC+18),cl=gap>=14?'ok':(gap>=9?'warn':'bad');
    out.push([[`Правая стена до кабины 122 см: шкафчик с вентилями 20 + унитаз (ось ${TC}, чаша до ${TC+18}) + зазор ${gap} + раковина ${SW}.`,`Desni zid do kabine 122 cm: ormarić sa ventilima 20 + WC šolja (osa ${TC}, šolja do ${TC+18}) + razmak ${gap} + lavabo ${SW}.`],cl]);
    out.push([[`Между краем унитаза и раковиной ${gap} см (${sb.z0-TC} от оси). Комфортно от 15, допустимо от ~10.`,`Između ivice WC šolje i lavaboa ${gap} cm (${sb.z0-TC} od ose). Udobno od 15, prihvatljivo od ~10.`],cl]);
    out.push([[`Ниша под стиралку: ${niche} см по старой плитке, ~${niche-3} после новой плитки, ~${niche+2} если снять старую штукатурку (+5).`,`Niša za veš mašinu: ${niche} cm preko stare keramike, ~${niche-3} posle nove keramike, ~${niche+2} ako se skine stari malter (+5).`],niche-3>=61?'ok':(niche+2>=61?'warn':'bad')]);
    out.push([[`Табурет 43 × 39 под раковиной ${SW} × 45: по ширине запас ${SW-43}, по глубине 6 см под плоский сифон.`,`Stolica 43 × 39 ispod lavaboa ${SW} × 45: po širini rezerva ${SW-43}, po dubini 6 cm za ravan sifon.`],'ok']);
    const arc=Math.round(28+Math.sqrt(66*66-TC*TC));
    out.push([[`Створка двери проходит в ~${100-arc} см от носа унитаза (вынос ~62).`,`Krilo vrata prolazi na ~${100-arc} cm od prednjeg dela WC šolje (dubina ~62).`],'ok']);
    out.push([['Ось унитаза 40 от стены с дверью (норма ≥ 38–40); шкафчик с вентилями 20 × 20 вплотную к бачку, дверца открывается в свободный угол.','Osa WC šolje 40 od zida sa vratima (norma ≥ 38–40); ormarić sa ventilima 20 × 20 uz vodokotlić, vratanca se otvaraju u slobodan ugao.'],'ok']);
    out.push([['Раковина заканчивается в 1 см от профиля кабины, зеркальный шкаф ENHET 60 в 2 см от полотенцесушителя.','Lavabo se završava 1 cm od profila kabine, ormarić sa ogledalom ENHET 60 je 2 cm od sušača.'],'ok']);
    out.push([['Вход в кабину (~45 см) слева от неподвижного стекла, перед ним свободно ~50 × 45.','Ulaz u kabinu (~45 cm) levo od fiksnog stakla, ispred slobodno ~50 × 45.'],'ok']);
    out.push([['Полотенцесушитель 40 × 80 над бачком (100–180): крышку бачка снять можно; вода и слив раковины рядом со стояком.','Sušač 40 × 80 iznad vodokotlića (100–180): poklopac vodokotlića može da se skine; voda i odvod lavaboa blizu vertikale.'],'ok']);
    out.push([['Колонна 172 + полка ENHET 173–248, потолок после подъёма пола ~250. Тропическая лейка ~210, стекло 195.','Kolona 172 + polica ENHET 173–248, plafon posle podizanja poda ~250. Tuš „kiša” ~210, staklo 195.'],'ok']);
    out.push([['Подключение колонны: двойная розетка IP44 на левой стене (120), кран холодной воды и сифон с двумя входами на нижней стене за машиной (80).','Priključci kolone: dvostruka utičnica IP44 na levom zidu (120), ventil hladne vode i sifon sa dva ulaza na zadnjem zidu iza mašine (80).'],'ok']);
    out.push([['Розетка у зеркала на правой стене (64 от двери, h 105), ~57 см от кабины: IP44 и УЗО обязательны.','Utičnica kod ogledala na desnom zidu (64 od vrata, h 105), ~57 cm od kabine: IP44 i FID obavezni.'],'warn']);
    return out;
  }
  build();
  return {v,
    title:['Ванная 162 × 202 — 3D','Kupatilo 162 × 202 — 3D'],
    sub:()=>tr(['Расстановка по эскизу Бояны: дверь сверху, напольный унитаз на правой стене (там трубы), ось в 40 см от стены с дверью, справа от него в углу шкафчик с вентилями 20 см, полотенцесушитель над бачком, дальше на той же стене раковина. Кабина в дальнем правом углу, ниша под стиралку и сушилку в дальнем левом. Если стоять в двери лицом в ванную, «правая» стена будет слева от вас. Ниже можно переключить ширину кабины и раковины (50/55/60). Размеры черновые, до снятия старой плитки.',
         'Raspored po Bojaninoj skici: vrata gore, podna WC šolja na desnom zidu (tamo su cevi), osa 40 cm od zida sa vratima, desno od nje u uglu ormarić sa ventilima 20 cm, sušač peškira iznad vodokotlića, dalje na istom zidu lavabo. Kabina u dalekom desnom uglu, niša za veš mašinu i sušilicu u dalekom levom. Kada stojite na vratima licem ka kupatilu, „desni” zid vam je s leve strane. Ispod možete promeniti širinu kabine i lavaboa (50/55/60). Dimenzije su okvirne, pre skidanja stare keramike.']),
    options:[
      [['Кабина:','Kabina:'],[[['90 × 80','90 × 80'],()=>CAB===90,()=>{CAB=90;build()}],[['100 × 80','100 × 80'],()=>CAB===100,()=>{CAB=100;build()}]]],
      [['Раковина на правой стене:','Lavabo na desnom zidu:'],[50,55,60].map(w=>[[String(w),String(w)],()=>SW===w,()=>{SW=w;build()}])],
    ],
    checks,
    views:[[['Как на эскизе','Kao na skici'],[1.5708,0.6,500]],[['Стою в двери','Stojim na vratima'],[-1.5708,1.15,420]],[['Угол','Ugao'],[0.9,0.8,500]],[['Сверху','Odozgo'],[1.5708,0.02,540]]],
    toggles:[
      [['Открыть дверь','Otvori vrata'],['Закрыть дверь','Zatvori vrata'],()=>doorOpen,x=>{doorOpen=x;build()}],
      [['Открыть душ','Otvori tuš'],['Закрыть душ','Zatvori tuš'],()=>showerOpen,x=>{showerOpen=x;build()}],
    ],
    legend:[['#b39673',['Пол GPT 1003 Light Brown (и в душе)','Pod GPT 1003 Light Brown (i u tušu)']],['#ece6da',['Стены Ikon Paper','Zidovi Ikon Paper']],['#9fb29a',['Душ Ikon Aural Sage','Tuš Ikon Aural Sage']],['#9fd0f0',['Стекло кабины','Staklo kabine']],['#c8a24a',['Профиль «брашированное золото»','Profil „brušeno zlato”']],['#f3f1ed',['Техника и сантехника','Aparati i sanitarije']],['#c99d6e',['Шкафы','Ormarići']],['#7aa6c9',['Шкафчик с вентилями','Ormarić sa ventilima']],['#2b7bd6',['Вода','Voda']],['#777777',['Слив','Odvod']],['#ffcc33',['Розетки','Utičnice']],['#d9b98a',['Табурет BEKVÄM','Stolica BEKVÄM']],['#c0392b',['Размеры, см','Dimenzije, cm']]],
    head:[['Высоты от чистового пола и покупки IKEA','Visine od završnog poda i kupovina u IKEA'],['Что','Šta'],['см / цена','cm / cena']],
    rows:()=>[
      [['Раковина подвесная 50 × 45 (до 60) на правой стене у кабины, без тумбы, верх борта (низ чаши не ниже 60)','Viseći lavabo 50 × 45 (do 60) na desnom zidu kod kabine, bez ormarića, gornja ivica (dno ≥ 60)'],'85'],
      [['Под раковиной табурет IKEA BEKVÄM 43 × 39 × 50, сифон плоский к стене','Ispod lavaboa stolica IKEA BEKVÄM 43 × 39 × 50, ravan sifon uz zid'],'50'],
      [['Выход канализации и краны раковины, по бокам от табурета','Odvod i ventili lavaboa, sa strane stolice'],'55–60'],
      [['Зеркальный шкаф IKEA ENHET 60 × 17 × 75 над раковиной','Ormarić sa ogledalom IKEA ENHET 60 × 17 × 75 iznad lavaboa'],'120–195'],
      [['Шкафчик с вентилями справа от унитаза (угол у двери), 20 × 20: общий кран и краны полотенцесушителя; дверца-ревизия 20–90','Ormarić sa ventilima desno od WC šolje (ugao kod vrata), 20 × 20: glavni ventil i ventili sušača; revizioni otvor 20–90'],'0–100'],
      [['Унитаз напольный компакт (бачок на унитазе), вынос ~62; кран бачка и выпуск в правую стену','Podna WC šolja kompakt (vodokotlić na šolji), dubina ~62; ventil vodokotlića i odvod u desni zid'],'15 / 18'],
      [['Сиденье унитаза / верх бачка; ось в 40 см от стены с дверью','Sedište WC šolje / vrh vodokotlića; osa 40 cm od zida sa vratima'],'40–42 / ~84'],
      [['Полотенцесушитель 40 × 80 над бачком унитаза','Sušač peškira 40 × 80 iznad vodokotlića'],'100–180'],
      [['Открытая полка IKEA ENHET 60 × 30 × 75 над стиралкой и сушилкой','Otvorena polica IKEA ENHET 60 × 30 × 75 iznad veš mašine i sušilice'],'173–248'],
      [['Смеситель душа / тропическая лейка','Baterija za tuš / tuš glava „kiša”'],'100–110 / ~210'],
      [['Колонна Bosch: стиралка WAN2806NBY (84,5) + кит WTZ20410 (3) + сушилка WTH85209BY (84,2); глубина 63–65, отступ от задней стены 7–10 → спереди ~72 от стены, внутри длины бокового стекла 80','Kolona Bosch: veš mašina WAN2806NBY (84,5) + nosač WTZ20410 (3) + sušilica WTH85209BY (84,2); dubina 63–65, odmak od zadnjeg zida 7–10 → napred ~72 od zida, unutar dužine bočnog stakla 80'],'171,7'],
      [['Розетки стиралки и сушилки, IP44, двойная, на левой стене у колонны','Dvostruka utičnica IP44 za veš mašinu i sušilicu, na levom zidu kod kolone'],'120'],
      [['Кран холодной воды стиралки (встраиваемая коробка), на нижней стене за машиной','Ventil hladne vode za veš mašinu (ugradna kutija), na zadnjem zidu iza mašine'],'~80'],
      [['Сифон с 2 входами: слив стиралки + конденсат сушилки','Sifon sa 2 ulaza: odvod veš mašine + kondenzat sušilice'],'~80'],
      [['Душевая кабина K tuš kabina GOLD 100 × 80, прозрачное стекло, одна сдвижная дверь (Interprom, 30.880 дин. по акции): высота стекла; без поддона, профили клеятся прямо на плитку. Трап Diplon Shower Drain 650 у правой стены','100x80 K tuš kabina GOLD providno staklo, jedna klizna vrata (Interprom, 30.880 din na akciji): visina stakla; bez kade, profili se lepe direktno na pločice. Slivnik Diplon Shower Drain 650 uz desni zid'],'195'],
      [['Душевая стойка Caldo Freddo Gold (Interprom, 23.900 дин.): тропический + ручной душ, брашированное золото; высота стойки регулируется 1070–1670 мм от выхода воды (смеситель ~105) → лейка 212–272, в 3D минимум; лейка выше стекла 195 — это нормально, кабина открыта сверху','Usponski tuš set Caldo Freddo Gold (Interprom, 23.900 din): tuš ruža + ručni tuš, brušeno zlato; visina podesiva 1070–1670 mm od izlaza vode (~105) → ruža 212–272, u 3D minimum; ruža iznad stakla 195 je normalna, kabina je otvorena odozgo'],'212–250'],
      [['IKEA: BEKVÄM Stolica s 2 stepenika, bukovina, 50 cm (под раковиной)','IKEA: BEKVÄM Stolica s 2 stepenika, bukovina, 50 cm (ispod lavaboa)'],'2.499 RSD'],
      [['IKEA: ENHET Ormarić s ogledalom i vratima, bela, 60x17x75 cm (над раковиной)','IKEA: ENHET Ormarić s ogledalom i vratima, bela, 60x17x75 cm (iznad lavaboa)'],'10.999 RSD'],
      [['IKEA: ENHET Zidni ormarić i police, bela, 60x30x75 cm, открытый (над стиралкой)','IKEA: ENHET Zidni ormarić i police, bela, 60x30x75 cm, otvoren (iznad veš mašine)'],'5.400 RSD'],
      [['IKEA для ванной итого','IKEA za kupatilo ukupno'],'18.898 RSD'],
      [['Плитка пол: PL GPT 1003 Light Brown Mat 60 × 120 (Interprom, куплено), весь пол вкл. душ, 5,72 м² × 2.495','Pločice pod: PL GPT 1003 Light Brown Mat 60 × 120 (Interprom, kupljeno), ceo pod uklj. tuš, 5,72 m² × 2.495'],'14.271 RSD'],
      [['Плитка стены: Ikon Paper 60 × 120 (Argenta, мат), все стены кроме душа, 12,3 м² + 15% → 7 уп. × 2,16 м² × 3.490','Pločice zidovi: Ikon Paper 60 × 120 (Argenta, mat), svi zidovi osim tuša, 12,3 m² + 15% → 7 kut. × 2,16 m² × 3.490'],'52.770 RSD'],
      [['Плитка душ: Ikon Aural Sage 60 × 120 (Argenta, мат), 2 стены душа до потолка, 4,5 м² + 15% → 4 уп. × 1,44 м² × 3.450','Pločice tuš: Ikon Aural Sage 60 × 120 (Argenta, mat), 2 zida tuša do plafona, 4,5 m² + 15% → 4 kut. × 1,44 m² × 3.450'],'19.870 RSD'],
      [['Плитка ванной итого (стены вертикально: 2 × 120 + полоса ~10 под потолком; Ikon только на стены)','Pločice za kupatilo ukupno (zidovi vertikalno: 2 × 120 + traka ~10 ispod plafona; Ikon samo za zidove)'],'~81.100 RSD'],
    ],
    relabel(){v.drawDims(); v.upd();}};
}

/* TILES_CORE: раскладка плитки 60×120 в ванной 162 × 202 без мебели. Координаты в см: x — от левой стены плана к правой, z — от стены с дверью, y — высота. */
function tilesTex(kind){
  const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');
  let seed=kind.length*97+13;const rnd=()=>((seed=(seed*9301+49297)%233280)/233280);
  if(kind==='wood'||kind==='woodb'){const B=kind==='woodb';
    x.fillStyle=B?'#7a5638':'#b9a184';x.fillRect(0,0,256,512);
    for(let i=0;i<90;i++){const px=rnd()*256,w=0.6+rnd()*2.2;x.strokeStyle=B?`rgba(${40+rnd()*50|0},${25+rnd()*30|0},${15+rnd()*20|0},${0.15+rnd()*0.3})`:`rgba(${90+rnd()*40|0},${70+rnd()*30|0},${50+rnd()*25|0},${0.10+rnd()*0.22})`;x.lineWidth=w;x.beginPath();x.moveTo(px,0);for(let y=0;y<=512;y+=32)x.lineTo(px+Math.sin(y/60+i)*4*rnd(),y);x.stroke();}
    for(let i=0;i<3;i++){const cx=rnd()*256,cy=rnd()*512;x.strokeStyle='rgba(80,60,40,.35)';for(let r=3;r<16;r+=3){x.beginPath();x.ellipse(cx,cy,r*0.6,r*1.6,0,0,7);x.stroke();}}
  }else if(kind==='sage'){
    x.fillStyle='#c9d4be';x.fillRect(0,0,256,512);
    for(let i=0;i<256;i+=21){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(i,0,3,512);x.fillStyle='rgba(90,110,80,.25)';x.fillRect(i+3,0,2,512);}
  }else if(kind==='paper'){
    x.fillStyle='#eeebe1';x.fillRect(0,0,256,512);
    const greens=['#8fa07a','#a7b58f','#6f8560','#b9c3a2','#c8ae84','#d9c7a3'];
    for(let i=0;i<34;i++){const cx=rnd()*256,cy=rnd()*512,a=rnd()*Math.PI,l=18+rnd()*46;x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=greens[i%greens.length];x.globalAlpha=0.55+rnd()*0.35;x.beginPath();x.ellipse(0,0,l,l*0.28,0,0,7);x.fill();x.strokeStyle='rgba(60,80,50,.4)';x.lineWidth=1;x.beginPath();x.moveTo(-l,0);x.lineTo(l,0);x.stroke();x.restore();}
    for(let i=0;i<4;i++){const cx=rnd()*256,cy=rnd()*512;x.globalAlpha=0.8;for(let p=0;p<6;p++){x.fillStyle=p%2?'#f7f1e3':'#e9dcc0';x.beginPath();x.ellipse(cx+Math.cos(p)*9,cy+Math.sin(p)*9,12,7,p,0,7);x.fill();}x.fillStyle='#b99a5e';x.beginPath();x.arc(cx,cy,4,0,7);x.fill();}
    x.globalAlpha=1;
  }else{x.fillStyle='#ffffff';x.fillRect(0,0,256,512);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function tilesScene(root,o){
  /* o: {H: высота потолка, top:'sage'|'paint'} */
  const W=162,L=202,H=o.H,TW=60,TH=120,G=0.2;
  const tex={wood:tilesTex('wood'),woodb:tilesTex('woodb'),sage:tilesTex('sage'),paper:tilesTex('paper'),paint:tilesTex('paint')};
  const mats=[];
  function piece(face,u0,u1,y0,y1,kind,tu0,ty0,tw,th){
    // face: 'z0' стена с дверью, 'z1' нижняя, 'x0' левая, 'x1' правая (по плану), 'floor'
    const w=u1-u0-G,h=y1-y0-G;if(w<=0.5||h<=0.5)return;
    const t=tex[kind].clone();t.needsUpdate=true;t.repeat.set((u1-u0)/tw,(y1-y0)/th);t.offset.set(tu0/tw,ty0/th);
    const m=new THREE.MeshLambertMaterial({map:t,side:THREE.FrontSide});mats.push(m);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);const uc=(u0+u1)/2,yc=(y0+y1)/2,d=0.3;
    if(face==='z0'){p.position.set(uc,yc,d);}
    else if(face==='z1'){p.position.set(W-uc,yc,L-d);p.rotation.y=Math.PI;}
    else if(face==='x0'){p.position.set(d,yc,L-uc);p.rotation.y=Math.PI/2;}
    else if(face==='x1'){p.position.set(W-d,yc,uc);p.rotation.y=-Math.PI/2;}
    else{p.rotation.x=-Math.PI/2;p.position.set(uc,0.2,yc);}
    root.add(p);
  }
  function grout(face,len){const gm=new THREE.MeshLambertMaterial({color:0xb9b6ae});
    if(face==='z0'){[[0,27,0,H],[98,W,0,H],[27,98,205,H]].forEach(([u0,u1,y0,y1])=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(u1-u0,y1-y0),gm);q.position.set((u0+u1)/2,(y0+y1)/2,0.1);root.add(q);});return;}
    const g=new THREE.Mesh(new THREE.PlaneGeometry(len,H),gm);
    if(false);else if(face==='z1'){g.position.set(W/2,H/2,L-0.1);g.rotation.y=Math.PI;}
    else if(face==='x0'){g.position.set(0.1,H/2,L/2);g.rotation.y=Math.PI/2;}else{g.position.set(W-0.1,H/2,L/2);g.rotation.y=-Math.PI/2;}root.add(g);}
  // колонки: симметричная подрезка по краям
  const cols=len=>{const n=Math.floor(len/TW);let rest=len-n*TW;let full=n;if(rest/2<30&&n>0){full=n-1;rest+=TW;}const e=rest/2;const r=[[0,e]];let u=e;for(let i=0;i<full;i++){r.push([u,u+TW]);u+=TW;}r.push([u,len]);return r.filter(([a,b])=>b-a>0.5);};
  const S=H-240;const bands=[[0,S,'sage',1],[S,S+120,'sage'],[S+120,H,'paper']];
  const walls=[['z0',W],['x1',L],['z1',W],['x0',L]];
  const door={u0:27,u1:98,top:205};
  const cnt={sage:0,paper:0,strip:0};
  walls.forEach(([f,len])=>{grout(f,len);cols(len).forEach(([a,b])=>{bands.forEach(([y0,y1,k,mini])=>{if(y1-y0<0.5)return;
    const parts=[];
    if(f==='z0'&&a<door.u1&&b>door.u0){if(a<door.u0)parts.push([a,door.u0,y0,y1]);if(b>door.u1)parts.push([door.u1,b,y0,y1]);const m0=Math.max(a,door.u0),m1=Math.min(b,door.u1);if(y1>door.top)parts.push([m0,m1,Math.max(y0,door.top),y1]);}
    else parts.push([a,b,y0,y1]);
    parts.forEach(([u0,u1,v0,v1])=>piece(f,u0,u1,v0,v1,k,u0-a,v0-y0,TW,k==='paint'?y1-y0:TH));
    if(mini)cnt.strip++;else cnt[k]++;
  });});});
  // пол: 3 ряда вдоль длины (51 | 60 | 51), доски 120, смещение рядов 38 см
  const fr=[[0,51],[51,111],[111,162]];
  fr.forEach(([a,b],i)=>{const segs=i===1?[[0,82],[82,202]]:[[0,120],[120,202]];segs.forEach(([z0,z1])=>piece('floor',a,b,z0,z1,o.floor||'wood',0,0,TW,TH));});
  // трап и линия стекла кабины 100×80 (только для ориентира)
  const lm=new THREE.LineBasicMaterial({color:0xc8a24a});
  const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(62,0.6,202),new THREE.Vector3(62,0.6,122),new THREE.Vector3(162,0.6,122)]),lm);root.add(ln);
  const dr=new THREE.Mesh(new THREE.BoxGeometry(5,0.6,65),new THREE.MeshLambertMaterial({color:0x666666}));dr.position.set(155.5,0.5,164);root.add(dr);
  // кабина 100×80 без поддона: стекло 195 на золотых профилях, приклеенных к плитке
  const gl=new THREE.MeshLambertMaterial({color:0x9fd0f0,transparent:true,opacity:0.3,depthWrite:false}),au=new THREE.MeshLambertMaterial({color:0xc8a24a});
  const bx=(x0,x1,y0,y1,z0,z1,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);q.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);root.add(q);};
  bx(61.5,62.5,0,195,122,202,gl);bx(61,63,0,1.5,122,202,au);bx(61,63,193,195,122,202,au);
  bx(62,162,0,195,121.5,122.5,gl);bx(62,162,0,1.5,120.5,123.5,au);bx(62,162,193,195,120.5,123.5,au);bx(160,162,0,195,121,124,au);
  // стойка Caldo Freddo Gold на правой стене в кабине
  bx(158,162,100,112,160,170,au);bx(159,162,112,212,164,166,au);bx(140,160,211,213,164,166,au);bx(156,159,120,136,163,167,au);
  const rh=new THREE.Mesh(new THREE.CylinderGeometry(12,12,1.5,24),au);rh.position.set(140,212,165);root.add(rh);
  // колонна Bosch: стиралка 63,2 + кит 3 + сушилка 64,8, отступ 8 от задней стены
  const wm=new THREE.MeshLambertMaterial({color:0xf3f1ed}),dm=new THREE.MeshLambertMaterial({color:0x445566});
  bx(1,60.8,0,84.5,130.8,194,wm);bx(1,60.8,84.5,87.5,129.2,194,new THREE.MeshLambertMaterial({color:0x999999}));bx(1,60.8,87.5,171.7,129.2,194,wm);
  // унитаз-моноблок (ось 40 от стены с дверью, вынос 62), раковина 50 на 71–121, под ней BEKVÄM 43×39×50
  const wc=new THREE.MeshLambertMaterial({color:0xf7f7f5}),st=new THREE.MeshLambertMaterial({color:0xd9b98a});
  bx(145,162,40,82,21,59,wc);bx(108,145,0,40,28,52,wc);bx(105,145,40,43,25,55,wc);
  bx(117,162,68,86,71,121,wc);bx(150,154,86,100,94,98,new THREE.MeshLambertMaterial({color:0xbbbbbb}));
  bx(121,160,47,50,74.5,117.5,st);bx(121,160,22,25,74.5,117.5,st);[[121,74.5],[157,74.5],[121,114.5],[157,114.5]].forEach(([x,z])=>bx(x,x+3,0,50,z,z+3,st));
  [[45,130.3],[125,128.7]].forEach(([y,z])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(17,17,1,32),dm);c.rotation.x=Math.PI/2;c.position.set(31,y,z);root.add(c);});
  return cnt;
}
/* /TILES_CORE */
/* ---------- bathroom tiles, no furniture (separate tab) ---------- */
function buildBathTiles(){
  const v=makeViewer({fov:45,light:[100,400,100],tgt:[81,110,101],view:[-2.3,1.0,430],lim:{ph:[0.05,1.5],rad:[150,900]},labelH:8,aspect:0.9});
  let HH=250,FL='wood',cnt=null;
  function build(){v.clear(); cnt=tilesScene(v.root,{H:HH,floor:FL});
    const X=[4,0,0];
    const S=HH-240;v.dim([0,0,L0+4],[0,S,L0+4],String(S),X,0.5);v.dim([0,S,L0+4],[0,S+120,L0+4],S+'–'+(S+120),X);v.dim([0,S+120,L0+4],[0,HH,L0+4],(S+120)+'–'+HH,X);
    v.dim([0,HH+6,L0],[162,HH+6,L0],'51 + 60 + 51',[0,4,0]);v.dim([162,HH+6,0],[162,HH+6,L0],'41 + 60 + 60 + 41',[0,4,0]);
    v.drawDims(); v.upd();}
  const L0=202;
  function calc(){const strip=HH-240,sp=Math.ceil(cnt.strip/Math.floor(120/strip));
    const sage=cnt.sage+sp+1,paper=cnt.paper+1,wood=7,bS=Math.ceil(sage/2),bP=Math.ceil(paper/3),bW=Math.ceil(wood/2);
    return {strip,sage,paper,wood,bS,bP,bW,pS:Math.round(bS*1.44*3450),pP:Math.round(bP*2.16*3490),pW:Math.round(bW*1.44*(FL==='wood'?2495:2280))};}
  const n=x=>x.toLocaleString('sr-RS');
  build();
  return {v,
    title:['Ванная — плитка 3D, без мебели','Kupatilo — pločice 3D, bez nameštaja'],
    sub:()=>tr(['Все плитки 60 × 120 вертикально. Пол под дерево: GPT 1003 Light Brown (куплена, как в прихожей и кухне) или тёмный WOOD Brown для сравнения (Interprom). Стены снизу вверх: узкая подрезанная полоса Ikon Aural Sage (10 см при потолке 250), над ней целая Aural Sage 120, выше Ikon Paper (с цветами) 120 до потолка. Ближние стены скрываются сами — крутите модель. Кабина K GOLD 100 × 80 (Interprom) с одной сдвижной дверью, без поддона: стекло на золотых профилях, клеится прямо на плитку. Серая полоса у правой стены — трап Diplon 650. В кабине стойка Caldo Freddo Gold, слева колонна Bosch (стиралка + сушилка) с отступом 8 см от задней стены. На правой стене унитаз-моноблок, раковина 50 и под ней табурет IKEA BEKVÄM.',
      'Sve pločice 60 × 120 vertikalno. Pod drvo: GPT 1003 Light Brown (kupljena, kao u hodniku i kuhinji) ili tamni WOOD Brown za poređenje (Interprom). Zidovi odozdo nagore: uska sečena traka Ikon Aural Sage (10 cm uz plafon 250), iznad cela Aural Sage 120, pa Ikon Paper (sa cvećem) 120 do plafona. Bliži zidovi se sami sakrivaju — okrećite model. Kabina K GOLD 100 × 80 (Interprom) sa jednim kliznim vratima, bez kade: staklo na zlatnim profilima, lepi se direktno na pločice. Siva traka uz desni zid je slivnik Diplon 650. U kabini tuš set Caldo Freddo Gold, levo kolona Bosch (veš mašina + sušilica) sa odmakom 8 cm od zadnjeg zida. Na desnom zidu monoblok WC šolja, lavabo 50 i ispod njega stolica IKEA BEKVÄM.']),
    options:[
      [['Пол:','Pod:'],[[['GPT 1003 Light Brown (куплена)','GPT 1003 Light Brown (kupljena)'],()=>FL==='wood',()=>{FL='wood';build()}],[['WOOD Brown (тёмный)','WOOD Brown (tamni)'],()=>FL==='woodb',()=>{FL='woodb';build()}]]],
      [['Потолок от чистого пола:','Plafon od završnog poda:'],[[['250','250'],()=>HH===250,()=>{HH=250;build()}],[['258','258'],()=>HH===258,()=>{HH=258;build()}]]],
    ],
    views:[[['Угол от душа','Ugao od tuša'],[-2.3,1.0,430]],[['Угол от двери','Ugao od vrata'],[0.75,1.0,430]],[['Сверху','Odozgo'],[1.5708,0.05,470]]],
    toggles:[],
    legend:[['#b9a184',['Пол под дерево','Pod drvo']],['#c9d4be',['Ikon Aural Sage','Ikon Aural Sage']],['#eeebe1',['Ikon Paper с цветами','Ikon Paper sa cvećem']],['#9fd0f0',['Стекло кабины 100 × 80','Staklo kabine 100 × 80']],['#c8a24a',['Профили кабины (на плитке)','Profili kabine (na pločicama)']],['#666666',['Трап 65 см','Slivnik 65 cm']],['#c0392b',['Размеры, см','Dimenzije, cm']]],
    head:[['Сколько брать (1 запасная плитка каждого вида)','Koliko kupiti (1 rezervna pločica od svake vrste)'],['Плитка','Pločice'],['RSD','RSD']],
    rows:()=>{const c=calc();return [
      [[`Пол: ${FL==='wood'?'PL GPT 1003 Light Brown Mat (Interprom, 2.495 дин./м², куплено 5,72 м²)':'mat WOOD Brown granit (Interprom, 2.280 дин./м²)'} 120 × 60, 3 ряда 51 | 60 | 51, стыки смещены на 38 — ${c.wood} плиток → ${c.bW} уп. × 1,44 м²`,`Pod: ${FL==='wood'?'PL GPT 1003 Light Brown Mat (Interprom, 2.495 din/m², kupljeno 5,72 m²)':'mat WOOD Brown granit (Interprom, 2.280 din/m²)'} 120 × 60, 3 reda 51 | 60 | 51, spojevi pomereni 38 — ${c.wood} pločica → ${c.bW} kut. × 1,44 m²`],n(c.pW)],
      [[`Ikon Aural Sage 60 × 120, нижняя полоса ${c.strip} см (${Math.floor(120/c.strip)} полос из плитки) + ряд 120 — ${c.sage} плиток → ${c.bS} уп. × 1,44 м² × 3.450`,`Ikon Aural Sage 60 × 120, donja traka ${c.strip} cm (${Math.floor(120/c.strip)} traka iz pločice) + red 120 — ${c.sage} pločica → ${c.bS} kut. × 1,44 m² × 3.450`],n(c.pS)],
      [[`Ikon Paper 60 × 120, верхний ряд до потолка — ${c.paper} плиток → ${c.bP} уп. × 2,16 м² × 3.490`,`Ikon Paper 60 × 120, gornji red do plafona — ${c.paper} pločica → ${c.bP} kut. × 2,16 m² × 3.490`],n(c.pP)],
      [['Итого плитка ванной','Ukupno pločice za kupatilo'],n(c.pW+c.pS+c.pP)],
      [['Колонки на стенах: 162 = 51 + 60 + 51, 202 = 41 + 60 + 60 + 41 (одинаковая подрезка по краям). Ряды снизу: полоса + 120 + 120.','Kolone na zidovima: 162 = 51 + 60 + 51, 202 = 41 + 60 + 60 + 41 (isto sečenje na krajevima). Redovi odozdo: traka + 120 + 120.'],''],
    ];},
    relabel(){v.drawDims(); v.upd();}};
}
let tStarted=false;
function startTiles(){
  if(tStarted) return; tStarted=true;
  const root=document.getElementById('m3t-body');
  const load=document.createElement('p'); load.className='muted'; load.textContent=tr(['Загружаю 3D…','Učitavam 3D…']); root.appendChild(load);
  const go=()=>{load.remove(); const m=buildBathTiles(); models.push(m); card(root,m); m.v.resize();};
  if(window.THREE) return go();
  const sc=document.createElement('script'); sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  sc.onload=go; sc.onerror=()=>{load.textContent=tr(['Не удалось загрузить 3D. Проверьте интернет и обновите страницу.','3D nije učitan. Proverite internet i osvežite stranicu.'])};
  document.head.appendChild(sc);
}
window.m3tStart=startTiles;

/* ---------- UI ---------- */
/* ---------- bedroom ---------- */
function buildBedroom(){
  const v=makeViewer({fov:42,light:[300,520,-150],tgt:[125,40,160],view:[1.5708,0.42,640],lim:{ph:[0.02,1.5],rad:[220,1000]},labelH:9,aspect:0.95});
  const B=(...a)=>v.B(...a);
  const WALL=0xe9e6e0,FLOOR=0xcbbd9f,WARD=0xf1efe9,BED=0xb9a48a,MAT=0xf6f3ec,PIL=0xffffff,RAD=0xdcdcd6,GLASS=0x9fd0f0,TAB=0x8fb3d9,SOCK=0xffcc33,DOOR=0xd8cfc0;
  const RX=249, RL=305, UPX=211, UPZ=105, WD=60, WL=130, BLEN=208;   // по чертежу IDR
  let BW=160, doorOpen=false;
  const frame=()=>BW+6, bz0=UPZ, bz1=()=>UPZ+frame(), bx0=RX-BLEN;
  function build(){
    v.clear();
    // floor (L-shape)
    B(0,UPX,-1,0,0,UPZ,FLOOR,false); B(0,RX,-1,0,UPZ,RL,FLOOR,false);
    // walls
    B(-12,0,0,258,-16,RL+18,WALL);                     // left
    B(-12,UPX+8,0,258,-16,0,WALL);                     // top (to loggia)
    B(UPX,UPX+8,0,210,0,6,WALL,{op:.45}); B(UPX,UPX+8,0,210,85,UPZ,WALL,{op:.45}); B(UPX+8,RX+15,0,110,99,UPZ,WALL,{op:.45});
    B(RX,RX+15,0,110,UPZ,RL,WALL,{op:.45});            // to bathroom (cut at 110)
    B(-12,RX+15,0,90,RL,RL+18,WALL,{op:.45});          // window wall (cut under the sill)
    B(58,147,89,91,RL+2,RL+16,GLASS);                  // window opening
    B(63,143,12,68,RL-6,RL+8,RAD);                     // old radiator in niche
    for(let x=69;x<141;x+=8) B(x,x+3,14,66,RL-7,RL-6,0xc8c8c0,false);
    // door 79
    if(doorOpen) B(UPX+4-79,UPX+4,0,203,6,10,DOOR); else B(UPX+2,UPX+6,0,203,6,85,DOOR);
    // wardrobe
    B(0,WL,0,236,0,WD,WARD); B(WL/3,WL/3+0.5,4,232,WD,WD+0.6,0x999999,false); B(2*WL/3,2*WL/3+0.5,4,232,WD,WD+0.6,0x999999,false);
    // fold-down table on left wall (folded)
    B(0,4,45,77,240,305,TAB);
    // bed, head to the bathroom wall
    const f=frame();
    B(bx0,RX,0,28,bz0,bz0+f,BED); B(RX-6,RX,0,95,bz0,bz0+f,BED);
    B(bx0+3,RX-6,28,48,bz0+3,bz0+f-3,MAT);
    const pw=Math.min(70,(f-12)/2); B(RX-50,RX-8,48,58,bz0+5,bz0+5+pw,PIL); B(RX-50,RX-8,48,58,bz0+f-5-pw,bz0+f-5,PIL);
    // sockets at the headboard
    [bz0+6,bz0+f-14].forEach(z=>B(RX-1,RX,100,110,z,z+8,SOCK,false));
    // dims
    const X=[4,0,0],Z=[0,0,4],Y=[4,0,0];
    v.dim([0,0,RL+34],[RX,0,RL+34],()=>RX+CM(),Z);
    v.dim([-28,0,0],[-28,0,RL],()=>RL+CM(),X);
    v.dim([0,240,WD+4],[WL,240,WD+4],()=>tr(['шкаф ','orman '])+WL,Z);
    v.dim([WL+6,240,0],[WL+6,240,WD],String(WD),X);
    v.dim([bx0,60,bz1()+4],[RX,60,bz1()+4],String(BLEN),Z);
    v.dim([bx0-4,60,bz0],[bx0-4,60,bz1()],String(f),X);
    v.dim([0,3,190],[bx0,3,190],()=>tr(['проход ','prolaz '])+bx0,Z);
    v.dim([110,3,WD],[110,3,bz0],()=>tr(['проход ','prolaz '])+(bz0-WD),X);
    const bp=RL-bz1(); if(bp>0) v.dim([215,3,bz1()],[215,3,RL],()=>tr(['до окна ','do prozora '])+bp,X);
    v.dim([UPX+10,215,6],[UPX+10,215,85],()=>tr(['дверь ','vrata '])+'79',X);
    v.drawDims(); v.upd();
  }
  function checks(){
    const out=[], f=frame(), bp=RL-UPZ-f, rp=bp-6;
    out.push([[`Дверь на петлях со стороны шкафа, открывается внутрь. От левой стены до двери ${UPX} см, створка 79, поэтому шкаф максимум ~130: открытая дверь ложится вдоль стены и не доходит до шкафа ${UPX+4-79-WL} см. Шкаф 150 не влезает: дверь будет упираться в него и открываться только примерно наполовину.`,`Vrata sa šarkama sa strane ormana, otvaraju se unutra. Od levog zida do vrata ${UPX} cm, krilo 79, zato je orman najviše ~130: otvorena vrata legnu uz zid i ne dolaze do ormana ${UPX+4-79-WL} cm. Orman 150 ne staje: vrata bi udarala u njega i otvarala se samo otprilike do pola.`],'warn']);
    out.push([[`Изголовье у стены ванной, сбоку от входа проход ${bx0} см вдоль левой стены, к шкафу ${UPZ-WD} см.`,`Uzglavlje uz zid kupatila, pored ulaza prolaz ${bx0} cm uz levi zid, do ormana ${UPZ-WD} cm.`],'ok']);
    if(bp<0) out.push([[`Кровать ${BW} × 200 не влезает: не хватает ${-bp} см до стены с окном.`,`Krevet ${BW} × 200 ne staje: fali ${-bp} cm do zida sa prozorom.`],'bad']);
    else if(rp<25) out.push([[`Кровать ${BW} × 200 встаёт почти вплотную к окну: до стены ${bp} см, до радиатора ~${Math.max(0,rp)}. Ходить с этой стороны нельзя, радиатор закрыт.`,`Krevet ${BW} × 200 staje skoro uz prozor: do zida ${bp} cm, do radijatora ~${Math.max(0,rp)}. Sa te strane se ne može prolaziti, radijator je zaklonjen.`],'bad']);
    else out.push([[`Кровать ${BW} × 200 влезает: со стороны окна ${bp} см до стены и ~${rp} до радиатора. Узко, но лечь и заправить можно.`,`Krevet ${BW} × 200 staje: sa strane prozora ${bp} cm do zida i ~${rp} do radijatora. Usko, ali može da se legne i namesti krevet.`],'warn']);
    out.push([[`Откидной столик у окна на левой стене: проход у ног кровати всего ${bx0} см, поэтому столик не глубже ~35 см и складывать после работы.`,`Sklopivi stočić kod prozora na levom zidu: prolaz kod nogu kreveta je samo ${bx0} cm, zato stočić najviše ~35 cm dubine i sklapati ga posle rada.`],'warn']);
    return out;
  }
  build();
  return {v,
    title:['Спальня — 3D','Spavaća soba — 3D'],
    sub:()=>tr(['Самая большая кровать, которая нормально встаёт, 160 × 200. Изголовье у стены ванной, шкаф 130 × 60 у стены к лоджии слева от двери, дверь на петлях со стороны шкафа, откидной столик на левой стене у окна, старый радиатор в нише под окном. Комод убран. Размеры по чертежу IDR (комната 249 × 305), перед покупкой перемерить, особенно от стены ванной до стены с окном.',
      'Najveći krevet koji normalno staje je 160 × 200. Uzglavlje uz zid kupatila, orman 130 × 60 uz zid prema lođi levo od vrata, vrata sa šarkama sa strane ormana, sklopivi stočić na levom zidu kod prozora, stari radijator u niši ispod prozora. Komoda je uklonjena. Dimenzije po IDR crtežu (soba 249 × 305), pre kupovine izmeriti, posebno od zida kupatila do zida sa prozorom.']),
    options:[[['Кровать:','Krevet:'],[160,180,200].map(w=>[[w+' × 200',w+' × 200'],()=>BW===w,()=>{BW=w;build()}])]],
    checks,
    views:[[['Как на плане','Kao na planu'],[1.5708,0.42,640]],[['Сверху','Odozgo'],[1.5708,0.02,680]],[['От двери','Od vrata'],[-0.35,1.05,470]],[['Угол','Ugao'],[0.75,0.85,560]]],
    toggles:[[['Открыть дверь','Otvori vrata'],['Закрыть дверь','Zatvori vrata'],()=>doorOpen,x=>{doorOpen=x;build()}]],
    legend:[['#b9a48a',['Кровать','Krevet']],['#f1efe9',['Шкаф','Orman']],['#8fb3d9',['Откидной столик (сложен)','Sklopivi stočić (sklopljen)']],['#dcdcd6',['Радиатор в нише','Radijator u niši']],['#ffcc33',['Розетки над изголовьем по бокам, h=100','Utičnice iznad uzglavlja sa strane, h=100']],['#c0392b',['Размеры, см','Dimenzije, cm']]],
    rows:()=>[
      [['Комната: от стены к лоджии до окна / от левой стены до ванной','Soba: od zida prema lođi do prozora / od levog zida do kupatila'],'305 / 249'],
      [['Верхняя часть у двери уже: до двери','Gornji deo kod vrata je uži: do vrata'],'211'],
      [['Кровать 160 × 200, с каркасом','Krevet 160 × 200, sa okvirom'],'166 × 208'],
      [['Проход вдоль левой стены (у ног)','Prolaz uz levi zid (kod nogu)'],'41'],
      [['Проход перед шкафом','Prolaz ispred ormana'],'45'],
      [['Со стороны окна до стены / до радиатора','Sa strane prozora do zida / do radijatora'],'34 / ~28'],
      [['Кровать 180 × 200: со стороны окна','Krevet 180 × 200: sa strane prozora'],'14'],
      [['Кровать 200 × 200','Krevet 200 × 200'],tr(['не влезает','ne staje'])],
      [['Шкаф у стены к лоджии, до двери (распашные дверцы 50 или купе)','Orman uz zid prema lođi, do vrata (krilna vrata 50 ili klizna)'],'130 × 60 × 236'],
    ],
    relabel(){v.drawDims(); v.upd();}};
}

/* ---------- whole flat (plan coordinates: x = plan x, z = plan y, cm; walls and sizes from IDR) ---------- */
function floorTex(base,line,tw,th,kind){
  const c=document.createElement('canvas'); c.width=256; c.height=kind==='lam'?64:128; const x=c.getContext('2d');
  x.fillStyle=base; x.fillRect(0,0,c.width,c.height);
  for(let i=0;i<(kind==='lam'?260:420);i++){x.fillStyle=`rgba(${80+Math.random()*60|0},${60+Math.random()*40|0},${40+Math.random()*30|0},.10)`; x.fillRect(Math.random()*256,Math.random()*c.height,kind==='lam'?10+Math.random()*30:3,kind==='lam'?1:2);}
  x.strokeStyle=line; x.lineWidth=2; x.strokeRect(1,1,254,c.height-2);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.userData={tw,th}; return t;
}
function buildFlat(){
  const v=makeViewer({fov:42,light:[200,900,-300],tgt:[345,0,440],view:[1.5708,0.62,1250],lim:{ph:[0.02,1.5],rad:[350,3000]},labelH:26,aspect:1.15});
  const B=(...a)=>v.B(...a);
  const WALL=0xe9e6e0,BATHF=0xd9d2c4,FURN=0xf1efe9,BEDC=0xb9a48a,GLASS=0x9fd0f0,KIT=0x7f8a72,TOP=0xe8e4dc,STEEL=0x9aa0a6,SOFA=0xd7d0c4;
  const WALLS=[[-25,-25,740,25],[-25,884,740,25],[-25,-25,25,934],[690,-25,25,934],[474,0,38,171],[512,0,31,177],[630,152,60,25],[0,558,230,21],[317,563,373,16],[0,579,15,305],[223,669,82,15],[264,684,16,200],[375,669,162,15],[442,684,37,200],[0,351,20,207]];
  const TILEZ=[[543,690,0,153],[590,690,153,463],[317,690,463,563]];
  let full=false, furn=true;
  const lamT=floorTex('#dcbf95','#b89a70',138,19.3,'lam'), tilT=floorTex('#9f8a74','#7c6a58',120,60,'tile'), bthT=floorTex('#d9d2c4','#b9b2a4',60,120,'tile');
  function plane(x0,x1,z0,z1,tex,y){const t=tex.clone(); t.needsUpdate=true; t.repeat.set((x1-x0)/tex.userData.tw,(z1-z0)/tex.userData.th);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshLambertMaterial({map:t})); m.rotation.x=-Math.PI/2; m.position.set((x0+x1)/2,y,(z0+z1)/2); v.root.add(m);}
  function cyl(x,z,r,h,c){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,32),new THREE.MeshLambertMaterial({color:c})); m.position.set(x,h/2,z); v.root.add(m);}
  function build(){
    v.clear();
    const H=full?258:110, op=full?{op:.5}:undefined;
    plane(0,690,0,884,lamT,0);
    TILEZ.forEach(([a,b,c,d])=>plane(a,b,c,d,tilT,0.3));
    plane(280,442,684,884,tilT,0.3);
    WALLS.forEach(([x,z,w,d])=>B(x,x+w,0,H,z,z+d,WALL,op));
    // windows (glass on the inner face, from the sill up)
    const top=Math.min(H,232)+0.5;
    [[-2,1,60,342,99],[18,21,375,554,80]].forEach(([x0,x1,z0,z1,sl])=>{if(top>sl) B(x0,x1,sl,top,z0,z1,GLASS,{op:.55});});
    [[73,162],[541,630]].forEach(([x0,x1])=>{if(top>89) B(x0,x1,89,top,882,886,GLASS,{op:.55});});
    if(furn){
      // kitchen: fridge column, right run, corner and sink wall, uppers
      B(630,690,0,228,301,363,KIT); B(630,690,0,88,363,563,KIT); B(368,630,0,88,503,563,KIT);
      B(626.5,690,88,92,363,563,TOP); B(368,626.5,88,92,499.5,563,TOP);
      if(full){B(653,690,148,228,363,503,KIT); B(368,630,148,228,526,563,KIT);}
      const bs=Math.min(H,148); if(bs>92){const psT=(w,h)=>{const c=document.createElement('canvas'); c.width=256; c.height=128; const x=c.getContext('2d'); x.fillStyle='#fbfbf8'; x.fillRect(0,0,256,128); x.strokeStyle='#b9b9b4'; x.lineWidth=4; x.strokeRect(2,2,252,124); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/60,h/30); return t;}; const m1=B(688.5,690,92,bs,363,563,0xffffff,false), m2=B(368,690,92,bs,561.5,563,0xffffff,false); m1.material.map=psT(200,bs-92); m2.material.map=psT(322,bs-92); m1.material.needsUpdate=m2.material.needsUpdate=true;}
      B(442,498,92,93,510,556,0xb9ad9c,false); B(640,682,92,93,410,462,0x1c1c1c,false);
      // work corner by the window
      // bedroom
      B(15,145,0,236,579,639,FURN); B(56,264,0,45,684,850,BEDC); B(64,256,45,55,690,844,0xf6f3ec); B(258,264,0,95,684,850,BEDC);
      // kids room
      B(600,690,0,45,684,874,BEDC); B(520,600,72,75,826,884,0xf4f2ee);
      // bathroom
      B(280,340,0,170,824,884,0xf7f7f7); B(397,442,80,86,755,800,0xffffff); B(380,442,0,40,706,742,0xffffff);
      B(339,442,0,200,803,805,GLASS,{op:.35}); B(338,340,0,200,804,884,GLASS,{op:.35});
    }
    v.dim([0,H+6,-40],[690,H+6,-40],'690',[0,0,4]);
    v.dim([-40,H+6,0],[-40,H+6,884],'884',[4,0,0]);
    v.dim([15,4,870],[264,4,870],()=>tr(['спальня ','spavaća '])+'249',[0,0,4]);
    v.dim([20,4,560],[203,4,560],()=>tr(['бывшая лоджия ','bivša lođa '])+'183',[0,0,4]);
    v.dim([280,4,872],[442,4,872],()=>tr(['ванная ','kupatilo '])+'162',[0,0,4]);
    v.dim([479,4,872],[690,4,872],()=>tr(['детская ','dečja '])+'211',[0,0,4]);
    v.dim([560,4,0],[560,4,153],'153',[4,0,0],0.5);
    v.drawDims(); v.upd();
  }
  build();
  const A={tile:8.94,under:3.14,bath:3.24,lam:43.1};
  return {v,
    title:['Вся квартира — 3D с полом','Ceo stan — 3D sa podom'],
    sub:()=>tr(['Перегородки лоджии больше нет, она стала частью большой комнаты; место бывшей лоджии теперь свободное. Пол: ванная, а от входной двери прихожая и вся кухня плиткой GPT 1003 Light Brown 60 × 120, буквой Г под всеми шкафами до конца стены с мойкой; всё остальное ламинат Green laminati 2848, 12 мм. Стены и размеры по чертежу IDR. Электрика уже сделана, точки на вкладке «Розетки».',
      'Pregrade lođe više nema, lođa je deo velike sobe; mesto bivše lođe je sada slobodno. Pod: kupatilo, a od ulaznih vrata predsoblje i cela kuhinja pločicama GPT 1003 Light Brown 60 × 120, u obliku slova G ispod svih elemenata do kraja zida sa sudoperom; sve ostalo laminat Green laminati 2848, 12 mm. Zidovi i mere po IDR crtežu. Struja je već gotova, tačke su na kartici „Utičnice”.']),
    checks:()=>[
      [[`Плитка кладётся под всеми кухонными шкафами до конца стены с мойкой: прихожая и кухня ${fmt(A.tile)} м², с подрезкой ~${fmt(A.tile*1.1)} м² = 7 упаковок по 1,43 м² (14 плит 60 × 120), ~25 000 дин. 5,72 м² по накладной уходят на пол ванной, эту плитку нужно купить отдельно.`,`Pločice idu ispod svih kuhinjskih elemenata do kraja zida sa sudoperom: predsoblje i kuhinja ${fmt(A.tile)} m², sa sečenjem ~${fmt(A.tile*1.1)} m² = 7 paketa po 1,43 m² (14 ploča 60 × 120), ~25.000 din. 5,72 m² sa otpremnice ide na pod kupatila, ove pločice treba kupiti posebno.`],'warn'],
      [['Стена между столешницей и верхними шкафами: белая PS604 30 × 60 (в низком режиме видна полоска над столешницей, полностью при стенах в полную высоту).','Zid između radne ploče i gornjih elemenata: bele PS604 30 × 60 (u niskom prikazu vidi se traka iznad radne ploče, cela kod zidova pune visine).'],'ok'],
      [['Граница плитки и ламината проходит по прямым линиям, на стыке нужен порог-профиль. Границу буквой Г у мойки проверить по месту, где обработан пол.','Prelaz pločica i laminata ide pravim linijama, na spoju treba prelazna lajsna. Granicu u obliku slova G kod sudopere proveriti na licu mesta.'],'ok'],
    ],
    views:[[['Сверху','Odozgo'],[1.5708,0.02,1450]],[['Как на плане','Kao na planu'],[1.5708,0.62,1250]],[['От входа','Od ulaza'],[-0.75,0.95,1050]],[['От окна','Od prozora'],[3.6,0.9,1100]]],
    toggles:[[['Стены в полную высоту','Zidovi pune visine'],['Стены низкие','Niski zidovi'],()=>full,x=>{full=x;build()}],[['Показать мебель','Prikaži nameštaj'],['Скрыть мебель','Sakrij nameštaj'],()=>furn,x=>{furn=x;build()}]],
    legend:[['#9f8a74',['Плитка GPT 1003 Light Brown 60 × 120: ванная, прихожая, кухня','Pločice GPT 1003 Light Brown 60 × 120: kupatilo, predsoblje, kuhinja']],['#dcbf95',['Ламинат Green laminati 2848, 12 мм, AC6','Laminat Green laminati 2848, 12 mm, AC6']],['#7f8a72',['Кухня IKEA: фасады AXSTAD серо-зелёные, светлая столешница','IKEA kuhinja: fronte AXSTAD sivozelene, svetla radna ploča']],['#f7f7f5',['Стена у столешницы PS604 30 × 60','Zid iznad radne ploče PS604 30 × 60']],['#c0392b',['Размеры, см','Dimenzije, cm']]],
    head:[['Площади пола','Površine poda'],['Что','Šta'],['м²','m²']],
    rows:()=>[
      [['Плитка GPT 1003: прихожая + кухня буквой Г','Pločice GPT 1003: predsoblje + kuhinja u obliku slova G'],fmt(A.tile)],
      [['из них под шкафами кухни (плитка там тоже)','od toga ispod kuhinjskih elemenata (i tu pločice)'],fmt(A.under)],
      [['Купить для прихожей и кухни, с подрезкой: 7 упаковок по 1,43','Kupiti za predsoblje i kuhinju, sa sečenjem: 7 paketa po 1,43'],fmt(A.tile*1.1)+' → 10,01'],
      [['Ванная, та же плитка (по накладной 5,72)','Kupatilo, iste pločice (po otpremnici 5,72)'],fmt(A.bath)],
      [['Ламинат (всё остальное), без запаса','Laminat (sve ostalo), bez rezerve'],'~'+fmt(A.lam)],
      [['Ламинат с запасом 6%','Laminat sa rezervom 6%'],'~'+fmt(A.lam*1.06)],
    ],
    relabel(){v.drawDims(); v.upd();}};
}

function ikeaHTML(G){
  const sr=typeof LANG!=='undefined'&&LANG==='sr';
  const n=x=>String(x).replace(/\B(?=(\d{3})+(?!\d))/g,sr?'.':' ');
  const T=x=>Array.isArray(x)?tr(x):x;
  const mk=x=>x==='✓р'?'✓'+(sr?'r':'р'):x==='✓ф'?'✓'+(sr?'f':'ф'):x;
  let all=0,app=0,h='<h3>'+tr(['Элементы IKEA с ценами','IKEA elementi sa cenama'])+'</h3>'+
   '<p class="small muted">'+tr(['Цены с ikea.rs, декабрь 2026, в RSD. Плитка PS604 на стену и пол GPT 1003 не из IKEA и в сумму не входят. Размеры и цены AXSTAD проверены по ikea.rs 30.12. ✓ — цена прочитана на ikea.rs; ✓р — посчитана по разнице цен на странице товара; ✓ф — с ценника в магазине; ≈ — оценка (цену страница не показывает). Позиции с ≈ уточнить в планировщике IKEA.',
     'Cene sa ikea.rs, decembar 2026, u RSD. Pločice PS604 za zid i pod GPT 1003 nisu iz IKEA i nisu u zbiru. Dimenzije i cene AXSTAD provereni na ikea.rs 30.12. ✓ — cena pročitana na ikea.rs; ✓r — izračunata po razlici cena na stranici proizvoda; ✓f — sa cenovnika u radnji; ≈ — procena (stranica ne pokazuje cenu). Stavke sa ≈ proveriti u IKEA planeru.'])+'</p>';
  G.forEach(([g,items],gi)=>{let sum=0;
    h+='<h4>'+tr(g)+'</h4><table class="c small"><tr><th>'+tr(['Где · название IKEA','Gde · IKEA naziv'])+'</th><th class="r">'+tr(['Шт × цена','Kom × cena'])+'</th><th class="r">'+tr(['Сумма','Iznos'])+'</th><th></th></tr>';
    items.forEach(([w,nm,url,sz,q,pr,m])=>{const s=q*pr; sum+=s; const t=T(nm);
      h+='<tr><td>'+(url?'<a href="'+url+'" target="_blank" rel="noopener">'+t+'</a>':t)+'<span class="w">'+tr(w)+(sz?' · '+sz:'')+'</span></td><td class="num">'+q+' × '+n(pr)+'</td><td class="num">'+n(s)+'</td><td class="mk">'+mk(m)+'</td></tr>';});
    h+='<tr class="tot"><td>'+tr(['Итого','Ukupno'])+'</td><td></td><td class="num">'+n(sum)+'</td><td></td></tr></table>';
    all+=sum; if(gi===5) app=sum;});
  const eur=x=>n(Math.round(x/117));
  h+='<p class="ikea-sum"><b>'+tr(['Всего','Ukupno'])+': ~'+n(all)+' RSD</b> (≈ '+eur(all)+' €)</p><ul class="small">'+
   '<li>'+tr(['Без техники (мебель, столешница, мойка, монтаж)','Bez aparata (nameštaj, radna ploča, sudopera, montaža)'])+': ~'+n(all-app)+' RSD (≈ '+eur(all-app)+' €)</li>'+
   '<li>'+tr(['Не входит: плитка на стену PS604 (~8 100) и пол GPT 1003 (~25 000), электрика, подключение воды и слива.','Nije uračunato: pločice PS604 za zid (~8.100) i pod GPT 1003 (~25.000), struja, priključak vode i odvoda.'])+'</li>'+
   '<li>'+tr(['Вытяжка UTDRAG 60 стоит по умолчанию, не подтверждено. Цвет столешницы SÄLJAN уточнить.','Aspirator UTDRAG 60 je podrazumevan, nije potvrđen. Boju radne ploče SÄLJAN proveriti.'])+'</li>'+
   '<li>'+tr(['Точный список даст планировщик IKEA (бесплатно в магазине или онлайн).','Tačan spisak daje IKEA planer (besplatno u robnoj kući ili onlajn).'])+'</li></ul>';
  return h;
}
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
  const ik=document.createElement('div'); ik.className='ikea'; if(m.ikea) c.appendChild(ik);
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
    if(m.ikea) ik.innerHTML=ikeaHTML(m.ikea);
  };
  m.refresh();
}
function start(){
  if(started) return; started=true;
  const root=document.getElementById('m3d-body');
  const load=document.createElement('p'); load.className='muted'; load.textContent=tr(['Загружаю 3D…','Učitavam 3D…']); root.appendChild(load);
  const sc=document.createElement('script'); sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  sc.onload=()=>{load.remove(); const f=buildFlat(), k=buildKitchen(), b=buildBath(), r=buildBedroom(); models.push(f,k,b,r); window.M3D=models; card(root,f); card(root,k); card(root,b); card(root,r); models.forEach(m=>m.v.resize());};
  sc.onerror=()=>{load.textContent=tr(['Не удалось загрузить 3D. Проверьте интернет и обновите страницу.','3D nije učitan. Proverite internet i osvežite stranicu.'])};
  if(window.THREE) sc.onload(); else document.head.appendChild(sc);
}
window.m3dStart=start;
window.m3dLang=()=>models.forEach(m=>{m.relabel(); m.refresh();});
})();

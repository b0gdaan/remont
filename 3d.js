/* 3D models: kitchen and bathroom, with dimension labels, RU/SR */
(function(){
const L=p=>((typeof LANG!=='undefined'&&LANG==='sr')?p[1]:p[0]);
const CM=()=>L([' см',' cm']);
let started=false, models=[];

/* ---------- shared helpers ---------- */
function makeViewer(host,opts){
  const el=document.createElement('div'); el.className='v3d'; host.appendChild(el);
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); el.appendChild(r.domElement);
  const s=new THREE.Scene(); const cam=new THREE.PerspectiveCamera(opts.fov||40,1,1,5000);
  s.add(new THREE.AmbientLight(0xffffff,0.62));
  const d1=new THREE.DirectionalLight(0xffffff,0.55); d1.position.set(...opts.light); s.add(d1);
  const d2=new THREE.DirectionalLight(0xffffff,0.2); d2.position.set(-200,300,400); s.add(d2);
  const v={el,r,s,cam,tgt:new THREE.Vector3(...opts.tgt),th:opts.view[0],ph:opts.view[1],rad:opts.view[2],lim:opts.lim};
  v.upd=()=>{const {tgt,th,ph}=v, rad=v.rad*Math.max(1,(opts.aspect||1.3)/cam.aspect); cam.position.set(tgt.x+rad*Math.sin(ph)*Math.cos(th),tgt.y+rad*Math.cos(ph),tgt.z+rad*Math.sin(ph)*Math.sin(th)); cam.lookAt(tgt); r.render(s,cam);};
  v.resize=()=>{const w=el.clientWidth,h=el.clientHeight; if(!w||!h) return; r.setSize(w,h); const oa=cam.aspect; cam.aspect=w/h; cam.updateProjectionMatrix(); if(v.dimDefs&&Math.abs(oa-cam.aspect)>0.05) v.drawDims(); v.upd();};
  new ResizeObserver(v.resize).observe(el);
  // mouse / touch: one finger rotates, two fingers zoom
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
  v.Bp=(p,x0,x1,y0,y1,z0,z1,c,o)=>{o=o||{}; const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);
    const mat=new THREE.MeshLambertMaterial({color:c,transparent:o.op!==undefined,opacity:o.op===undefined?1:o.op,depthWrite:o.op===undefined});
    const m=new THREE.Mesh(g,mat); m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); p.add(m);
    if(o.edge!==false){const e=new THREE.LineSegments(new THREE.EdgesGeometry(g),lm); e.position.copy(m.position); p.add(e);} return m;};
  v.B=(...a)=>v.Bp(s,...a);
  // dimensions
  v.dims=new THREE.Group(); s.add(v.dims); v.dimDefs=[]; v.labelH=opts.labelH||9;
  v.dim=(a,b,text,tick,at)=>v.dimDefs.push({a,b,text,tick,at:at===undefined?0.5:at});
  v.drawDims=()=>{
    while(v.dims.children.length){const c=v.dims.children.pop(); c.geometry&&c.geometry.dispose(); if(c.material){c.material.map&&c.material.map.dispose(); c.material.dispose();}}
    const lmat=new THREE.LineBasicMaterial({color:0xc0392b,depthTest:false,transparent:true});
    v.dimDefs.forEach(d=>{
      const A=new THREE.Vector3(...d.a),Bv=new THREE.Vector3(...d.b),t=new THREE.Vector3(...(d.tick||[0,4,0]));
      const pts=[A,Bv,A.clone().sub(t),A.clone().add(t),Bv.clone().sub(t),Bv.clone().add(t)];
      const g=new THREE.BufferGeometry().setFromPoints(pts); const ln=new THREE.LineSegments(g,lmat); ln.renderOrder=10; v.dims.add(ln);
      const txt=typeof d.text==='function'?d.text():d.text;
      const c=document.createElement('canvas'),x=c.getContext('2d'),fs=44; x.font=`600 ${fs}px system-ui,sans-serif`;
      const w=Math.ceil(x.measureText(txt).width)+28; c.width=w; c.height=fs+20;
      x.font=`600 ${fs}px system-ui,sans-serif`; x.fillStyle='rgba(255,255,255,.93)'; x.strokeStyle='#c0392b'; x.lineWidth=3;
      x.beginPath(); x.roundRect?x.roundRect(2,2,w-4,c.height-4,12):x.rect(2,2,w-4,c.height-4); x.fill(); x.stroke();
      x.fillStyle='#8e1f14'; x.textBaseline='middle'; x.textAlign='center'; x.fillText(txt,w/2,c.height/2+2);
      const tex=new THREE.CanvasTexture(c); tex.minFilter=THREE.LinearFilter;
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,transparent:true}));
      const lh=v.labelH*Math.min(1.6,Math.sqrt(Math.max(1,(opts.aspect||1.3)/(cam.aspect||1.3)))); sp.scale.set(lh*w/c.height,lh,1); sp.position.copy(A.clone().lerp(Bv,d.at)); sp.renderOrder=11; v.dims.add(sp);
    });
  };
  return v;
}

/* ---------- kitchen ---------- */
function buildKitchen(host){
  const v=makeViewer(host,{fov:38,light:[420,520,360],tgt:[140,125,120],view:[0.95,1.1,680],lim:{th:[-0.2,1.75],ph:[0.2,1.5],rad:[300,1100]},labelH:11});
  const {s,B,Bp}=v, THR=THREE;
  const hinged=[];
  const WALL=0xe9e6e0,FLOOR=0xcbc3b4,OAK=0xc99d6e,CARC=0xf3f1ed,TOP=0x9a6d43,CUT=0x5dbf96,DARK=0x2a2a2a,STEEL=0xb8bcc1,PL=0x6d5a48,WHITE=0xfafafa;
  const UB=152.8,UT=232.8;
  function doorA(x0,x1,y0,y1,z,side,up){const g=new THR.Group(),w=x1-x0,hy=up?[y0+5,y0+17]:[y1-17,y1-5];
    if(side==='L'){g.position.set(x0,0,z);Bp(g,0,w,y0,y1,0,2,OAK);Bp(g,w-5.4,w-4,hy[0],hy[1],2,3.4,DARK);hinged.push([g,-1.5]);}
    else{g.position.set(x1,0,z);Bp(g,-w,0,y0,y1,0,2,OAK);Bp(g,-w+4,-w+5.4,hy[0],hy[1],2,3.4,DARK);hinged.push([g,1.5]);}s.add(g);}
  function doorB(z0,z1,y0,y1,x,side,up){const g=new THR.Group(),w=z1-z0,hy=up?[y0+5,y0+17]:[y1-17,y1-5];
    if(side==='z0'){g.position.set(x,0,z0);Bp(g,0,2,y0,y1,0,w,OAK);Bp(g,2,3.4,hy[0],hy[1],w-5.4,w-4,DARK);hinged.push([g,1.5]);}
    else{g.position.set(x,0,z1);Bp(g,0,2,y0,y1,-w,0,OAK);Bp(g,2,3.4,hy[0],hy[1],-w+4,-w+5.4,DARK);hinged.push([g,-1.5]);}s.add(g);}
  B(-4,360,0,262,-4,0,WALL,{edge:false});B(-4,0,0,262,0,290,WALL,{edge:false});B(-4,360,-2,0,-4,290,FLOOR,{edge:false});
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;const cx=cv.getContext('2d');
  cx.fillStyle='#d9dde0';cx.fillRect(0,0,256,128);cx.fillStyle='#f4f5f3';
  [[0,0],[128,0],[-64,64],[64,64],[192,64]].forEach(([x,y])=>cx.fillRect(x+3,y+3,122,58));
  const tex=new THR.CanvasTexture(cv);tex.wrapS=tex.wrapT=THR.RepeatWrapping;
  function tile(w,h,pos,rotY){const t=tex.clone();t.needsUpdate=true;t.repeat.set(w/40.4,h/20.4);const m=new THR.Mesh(new THR.PlaneGeometry(w,h),new THR.MeshLambertMaterial({map:t}));m.position.set(...pos);m.rotation.y=rotY;s.add(m);}
  tile(322,61,[161,91.8+30.5,0.2],0);tile(199.5,61,[0.2,91.8+30.5,99.75],Math.PI/2);
  function frontsA(x0,x1,t){const a=x0+0.4,b=x1-0.4,xc=(x0+x1)/2;
    if(t==='drw'){[[8.4,47.6],[48.2,67.6],[68.2,87.6]].forEach(([y0,y1])=>{B(a,b,y0,y1,60,62,OAK);B(xc-7,xc+7,y1-5,y1-3.8,62,63.4,DARK);});}
    else if(t==='sink'){doorA(a,xc-0.3,8.4,87.6,60,'L',false);doorA(xc+0.3,b,8.4,87.6,60,'R',false);}
    else if(t==='fill'){B(x0,x1,8,88,60,62,OAK);}
    else{B(a,b,8.4,87.6,60,62,OAK);B(xc-7,xc+7,82,83.2,62,63.4,DARK);}}
  function frontsB(z0,z1,t){const a=z0+0.4,b=z1-0.4,zc=(z0+z1)/2;
    if(t==='oven'){B(60,62,8.4,27.6,a,b,OAK);B(62,63.4,22,23.2,zc-7,zc+7,DARK);B(59,62,28.2,87.6,a,b,0x1c1c1c);B(62,62.3,36,72,a+5,b-5,0x0c0c0c,{edge:false});B(62,64.2,80,81.6,a+6,b-6,STEEL);B(62,62.3,83.5,86,a+5,a+18,0x333333,{edge:false});}
    else if(t==='pull'){B(60,62,8.4,87.6,a,b,OAK);B(62,63.4,82,83.2,zc-5,zc+5,DARK);}
    else{[[8.4,47.6],[48.2,67.6],[68.2,87.6]].forEach(([y0,y1])=>{B(60,62,y0,y1,a,b,OAK);B(62,63.4,y1-5,y1-3.8,zc-7,zc+7,DARK);});}}
  [[0,128,'door'],[128,140,'fill'],[140,180,'drw'],[180,260,'sink']].forEach(([x0,x1,t])=>{
    B(x0+0.2,x1-0.2,8,88,0,60,CARC);B(x0,x1,0,8,2,56,PL,{edge:false});
    if(x0===0){B(62.4,67.6,8.4,87.6,60,62,OAK);doorA(68,127.6,8.4,87.6,60,'R',false);}else frontsA(x0,x1,t);});
  B(260.5,319.5,6,87.5,2,57,0x8e9399);B(262,318,10,84,57,59.6,0xa9adb2,{edge:false});B(260,320,0,8,2,56,PL,{edge:false});
  B(320,322,0,88,0,62,OAK);
  const lc=document.createElement('canvas');lc.width=128;lc.height=128;const lx=lc.getContext('2d');
  lx.fillStyle='#fff7ec';lx.beginPath();lx.arc(64,64,56,0,Math.PI*2);lx.fill();lx.strokeStyle='#5a3d22';lx.lineWidth=6;lx.stroke();
  const ltex=new THR.CanvasTexture(lc);
  const dw=new THR.Group();dw.position.set(290,8.4,62);s.add(dw);
  Bp(dw,-29.6,29.6,0,79.2,-2,0,OAK);Bp(dw,-8,8,73.6,74.8,0,1.4,DARK);
  const lp=new THR.Mesh(new THR.PlaneGeometry(18,18),new THR.MeshBasicMaterial({map:ltex,transparent:true}));lp.position.set(0,42,0.15);dw.add(lp);
  function dwLetter(){lx.clearRect(0,0,128,128);lx.fillStyle='#fff7ec';lx.beginPath();lx.arc(64,64,56,0,Math.PI*2);lx.fill();lx.strokeStyle='#5a3d22';lx.lineWidth=6;lx.stroke();
    lx.fillStyle='#5a3d22';lx.font='500 80px sans-serif';lx.textAlign='center';lx.textBaseline='middle';lx.fillText(L(['П','S']),64,68);ltex.needsUpdate=true;}
  dwLetter();
  B(60,62,8,88,62,69.5,OAK);
  [[69.5,99.5,'pull'],[99.5,159.5,'oven'],[159.5,199.5,'drw']].forEach(([z0,z1,t])=>{B(0,60,8,88,z0+0.2,z1-0.2,CARC);B(2,56,0,8,z0,z1,PL,{edge:false});frontsB(z0,z1,t);});
  B(2,56,0,8,62,69.5,PL,{edge:false});
  B(0,180,88,91.8,0,63.5,CUT);B(180,323,88,91.8,0,63.5,TOP);B(0,63.5,88,91.8,63.5,99.5,CUT);B(0,63.5,88,91.8,99.5,199.5,TOP);
  B(188,252,91.8,92.2,8,50,0x3a3a3a);
  const fc=new THR.Mesh(new THR.CylinderGeometry(1.6,1.8,30,16),new THR.MeshLambertMaterial({color:STEEL}));fc.position.set(220,107,6);s.add(fc);B(218.6,221.4,119,122,6,24,STEEL);
  B(4,56,91.8,92.4,103.5,155.5,0x151515);
  [[18,115.5],[42,115.5],[18,143.5],[42,143.5]].forEach(([x,z])=>{const c=new THR.Mesh(new THR.CylinderGeometry(8,8,0.4,28),new THR.MeshLambertMaterial({color:0x4a4a4a}));c.position.set(x,92.6,z);s.add(c);});
  B(0,1.8,8,228,199.7,259.3,CARC);B(0,60,8,9.8,199.7,259.3,CARC);B(0,60,226.2,228,199.7,259.3,CARC);
  B(1.8,58,10,226,201.3,257.7,WHITE,{edge:false});
  [60,110,160].forEach(y=>B(10,57,y,y+0.6,202,257,0xdfe6ea,{edge:false}));B(10,57,88,89.5,201.5,257.5,0xe8e8e8,{edge:false});
  B(2,56,0,8,199.5,259.5,PL,{edge:false});B(0,62,0,UT,259.5,261.5,OAK);B(0,62,228,UT,199.5,259.5,OAK);
  const door=new THR.Group();door.position.set(61,0,259.1);s.add(door);
  Bp(door,-1,1,8.4,87.6,-59.2,-0.4,OAK);Bp(door,-1,1,88.2,227.6,-59.2,-0.4,OAK);
  Bp(door,1,2.4,60,84,-56.5,-55.1,DARK);Bp(door,1,2.4,92,130,-56.5,-55.1,DARK);
  [[0,68],[68,128],[140,180],[180,260],[260,320]].forEach(([x0,x1])=>B(x0+0.2,x1-0.2,UB,UT,0,37,CARC));
  B(128,140,UB,UT,35,39,OAK);B(320,322,UB,UT,0,39,OAK);B(38,67.6,UB+0.4,UT-0.4,37,39,OAK);
  doorA(68.4,127.6,UB+0.4,UT-0.4,37,'R',true);doorA(140.4,179.6,UB+0.4,UT-0.4,37,'L',true);
  doorA(180.4,219.7,UB+0.4,UT-0.4,37,'L',true);doorA(220.3,259.6,UB+0.4,UT-0.4,37,'R',true);doorA(260.4,319.6,UB+0.4,UT-0.4,37,'R',true);
  B(0,37,UB,UT,37,68,CARC);B(37,39,UB+0.4,UT-0.4,38,67.6,OAK);
  B(0,37,UB,UT,68.2,97.8,CARC);B(37,39,UB,UT,98,99.5,OAK);B(0,37,UB,UT,159.7,199.3,CARC);
  doorB(68.4,97.6,UB+0.4,UT-0.4,37,'z1',true);doorB(159.9,199.1,UB+0.4,UT-0.4,37,'z1',true);
  const HZ0=99.5,HZ1=159.5,HZ=(HZ0+HZ1)/2;
  B(0,1,UB,UT,HZ0+0.2,HZ1-0.2,CARC);B(1,37,UT-1.8,UT,HZ0+0.2,HZ1-0.2,CARC);
  B(1,37,UB,UT-1.8,HZ0+0.2,HZ0+2,CARC);B(1,37,UB,UT-1.8,HZ1-2,HZ1-0.2,CARC);
  B(1,36,UB,UB+1.2,HZ0+2,HZ1-2,0x9ea3a8);B(30,36,UB-0.3,UB,HZ0+6,HZ1-6,0x2a2a2a,{edge:false});
  B(10,26,UB-0.2,UB,HZ-8,HZ+8,0xd8dde2,{edge:false});
  B(2,35,UB+1.2,UB+25.7,HZ0+2.5,HZ1-2.5,0x3a3d40);B(33,35.2,UB+18,UB+23,HZ-10,HZ+10,0x6a6f74,{edge:false});
  const fl=new THR.Mesh(new THR.CylinderGeometry(7.5,7.5,14,24),new THR.MeshLambertMaterial({color:0x222222}));fl.position.set(16,UB+32.7,HZ);s.add(fl);
  B(1,37,UB+45,UB+46.6,HZ0+2,HZ1-2,CARC);
  B(4,14,UB+46.6,UB+68,HZ0+6,HZ0+16,0xe0b25a);B(4,12,UB+46.6,UB+62,HZ1-18,HZ1-10,0x8fb3c9);
  const hd=new THR.Group();hd.position.set(38,0,HZ1-0.4);s.add(hd);
  Bp(hd,-1,1,UB+0.4,UT-0.4,-59.2,0,OAK);Bp(hd,1,2.4,UB+5,UB+17,-55.2,-53.8,DARK);

  // dimensions (cm). Sink wall = x, stove wall = z, height = y
  const Z=[0,0,4],X=[4,0,0],Y=[4,0,0];
  v.dim([0,248,22],[322,248,22],()=>'322'+CM(),[0,5,0]);
  v.dim([22,248,0],[22,248,261.5],()=>'261,5'+CM(),[0,5,0]);
  [[0,128],[128,140],[140,180],[180,260],[260,322]].forEach(([a,b])=>v.dim([a,1,72],[b,1,72],String(b-a),Z,a===0?0.78:0.5));
  [[69.5,99.5],[99.5,159.5],[159.5,199.5],[199.5,261.5]].forEach(([a,b])=>v.dim([72,1,a],[72,1,b],String(+(b-a).toFixed(1)).replace('.',','),X));
  v.dim([330,0,63.5],[330,91.8,63.5],()=>L(['столешница ','radna ploča '])+'92',Y);
  v.dim([330,91.8,20],[330,UB,20],()=>L(['фартук ','zaštita zida '])+'61',Y);
  v.dim([330,UB,20],[330,UT,20],'80',Y);
  v.dim([66,0,266],[66,UT,266],()=>L(['пенал ','visoki element '])+'233',X);
  v.dim([330,95,0],[330,95,63.5],'63,5',[0,4,0]);
  v.dim([300,UT+4,0],[300,UT+4,37],'37',[0,4,0]);
  v.drawDims();

  const st={hood:false,fridge:false,dw:false,all:false};
  function apply(){hd.rotation.y=st.hood?-1.4:0;door.rotation.y=st.fridge?-1.35:0;dw.rotation.x=st.dw?1.5:0;hinged.forEach(([g,a])=>g.rotation.y=st.all?a:0);v.upd();}
  return {v,
    title:['Кухня — 3D','Kuhinja — 3D'],
    sub:['Угловая кухня IKEA METOD: стена с мойкой 322 см, стена с плитой 266 см. Вытяжка UNDERVERK встроена в верхний шкаф над плитой (угольный фильтр, без гофры). Потолок 258 см. Размеры в сантиметрах.',
         'Ugaona IKEA METOD kuhinja: zid sa sudoperom 322 cm, zid sa šporetom 266 cm. Aspirator UNDERVERK je ugrađen u gornji element iznad ploče (ugljeni filter, bez creva). Plafon 258 cm. Dimenzije su u centimetrima.'],
    views:[[['Сбоку','Sa strane'],[0.12,1.3,640]],[['Угол','Ugao'],[0.95,1.1,680]],[['Спереди','Spreda'],[1.48,1.38,640]],[['Сверху','Odozgo'],[0.75,0.28,730]]],
    toggles:[
      [['Открыть шкаф с вытяжкой','Otvori element sa aspiratorom'],['Закрыть шкаф с вытяжкой','Zatvori element sa aspiratorom'],()=>st.hood,x=>{st.hood=x;apply()}],
      [['Открыть ПММ','Otvori mašinu za sudove'],['Закрыть ПММ','Zatvori mašinu za sudove'],()=>st.dw,x=>{st.dw=x;apply()}],
      [['Открыть холодильник','Otvori frižider'],['Закрыть холодильник','Zatvori frižider'],()=>st.fridge,x=>{st.fridge=x;apply()}],
      [['Открыть все дверцы','Otvori sva vrata'],['Закрыть все дверцы','Zatvori sva vrata'],()=>st.all,x=>{st.all=st.hood=st.fridge=st.dw=x;apply()}],
    ],
    legend:[['#b8bcc1',['Встроенная вытяжка (снизу видна только панель)','Ugrađeni aspirator (odozdo se vidi samo panel)']],['#5dbf96',['Зона нарезки','Zona za seckanje']],['#9a6d43',['Столешница','Radna ploča']],['#1c1c1c',['Духовка','Rerna']],['#c99d6e',['Фасады','Fronte']],['#c0392b',['Размеры, см','Dimenzije, cm']]],
    rows:[
      [['Стена с мойкой, низ: угловой 128 (дверца 60) · добор 12 · ящики 40 · мойка 80 · посудомойка 60 · торцевая панель 2','Zid sa sudoperom, dole: ugaoni 128 (vrata 60) · dopuna 12 · fioke 40 · sudopera 80 · mašina za sudove 60 · bočni panel 2'],'322'],
      [['Стена с плитой, низ: угол 69,5 · выдвижной 30 · духовка 60 · ящики 40 · пенал с холодильником 60 + панель 2','Zid sa šporetom, dole: ugao 69,5 · izvlačni 30 · rerna 60 · fioke 40 · visoki element sa frižiderom 60 + panel 2'],'261,5'],
      [['Верхние шкафы, стена с мойкой: 60 над угловым · добор 12 · 40 · 2 × 40 · 60 · панель 2','Gornji elementi, zid sa sudoperom: 60 iznad ugaonog · dopuna 12 · 40 · 2 × 40 · 60 · panel 2'],'322'],
      [['Верхние шкафы, стена с плитой: угол · 30 + добор 1,5 · 60 с вытяжкой · 40','Gornji elementi, zid sa šporetom: ugao · 30 + dopuna 1,5 · 60 sa aspiratorom · 40'],''],
      [['Высота столешницы (80 шкаф + 8 ножки + 3,8 столешница)','Visina radne ploče (80 element + 8 nogice + 3,8 ploča)'],'~92'],
      [['Фартук от столешницы до низа верхних шкафов','Zaštita zida od radne ploče do dna gornjih elemenata'],'61'],
      [['Верхние шкафы: высота 80, глубина 37, низ / верх','Gornji elementi: visina 80, dubina 37, dno / vrh'],'153 / 233'],
      [['Вытяжка над варочной панелью (норма для индукции 50–65)','Aspirator iznad ploče za kuvanje (norma za indukciju 50–65)'],'~61'],
      [['Пенал с холодильником 228 + планка 4,5','Visoki element sa frižiderom 228 + lajsna 4,5'],'233'],
      [['Глубина: нижние шкафы 60, столешница','Dubina: donji elementi 60, radna ploča'],'63,5'],
    ],
    relabel(){dwLetter(); v.drawDims(); v.upd();}};
}

/* ---------- bathroom ---------- */
function buildBath(host){
  const v=makeViewer(host,{fov:42,light:[300,500,-200],tgt:[81,90,101],view:[1.5708,0.6,500],lim:{ph:[0.05,1.5],rad:[200,900]},labelH:8.5,aspect:0.9});
  const {s,B,Bp}=v, THR=THREE;
  const WALL=0xe9e6e0,TILE=0xdedbd3,FLOOR=0xbdb7ab,WHITE=0xf3f1ed,OAK=0xc99d6e,GOLD=0xc8a24a,GLASS=0x9fd0f0,DARK=0x2a2a2a,H=250;
  B(0,162,-2,0,0,202,FLOOR);
  B(-8,0,0,H,0,202,WALL,{op:0.25});B(162,170,0,H,0,202,TILE,{op:0.25});B(-8,170,0,H,202,210,TILE,{op:0.25});
  B(-8,27,0,H,-8,0,WALL,{op:0.25});B(98,170,0,H,-8,0,WALL,{op:0.25});B(27,98,205,H,-8,0,WALL,{op:0.25});
  [9,19].forEach(x=>{const c=new THR.Mesh(new THR.CylinderGeometry(3,3,H,12),new THR.MeshLambertMaterial({color:0x8899aa}));c.position.set(x,H/2,8);s.add(c);});
  const door=new THR.Group();door.position.set(28,0,0);s.add(door);
  Bp(door,0,68,0,203,-4,-0.5,0xffffff);Bp(door,58,64,95,100,-0.5,2,DARK);
  B(144,162,0,118,10,70,TILE);
  B(100,144,32,42,23,57,WHITE);B(104,144,42,44,24,56,0xffffff);B(126,144,42,58,26,54,WHITE,{edge:false});
  B(143.5,144,98,112,32,48,0xbbbbbb);
  B(117,162,68,82,70,120,WHITE);B(115,162,82,86,69,121,WHITE);
  B(156,161,55,68,92,98,0xbbbbbb);
  const ST=0xd9b98a;
  [[122,125],[156,159]].forEach(([x0,x1])=>[[74,77],[113,116]].forEach(([z0,z1])=>B(x0,x1,0,50,z0,z1,ST)));
  B(122,159,47,50,74,116,ST);B(122,159,22,25,74,116,ST);
  B(150,154,86,100,93,97,0xbbbbbb);B(138,154,98,100,94,96,0xbbbbbb);
  B(147,162,120,190,70,120,OAK);B(146.5,147,122,188,71,119,0xcfe3ee);
  B(62,162,0,0.3,122,202,0xd2e4ef,{edge:false});B(153,158,0.3,0.6,130,198,0x666666,{edge:false});
  B(158,162,100,112,160,170,0xbbbbbb);B(160,162,112,212,164,166,0xbbbbbb);
  const rh=new THR.Mesh(new THR.CylinderGeometry(12,12,1.5,24),new THR.MeshLambertMaterial({color:0xbbbbbb}));rh.position.set(140,212,165);s.add(rh);
  B(140,160,211,213,164,166,0xbbbbbb);
  B(61.5,62.5,0,195,122,202,GLASS,{op:0.35});B(61,63,193,195,122,202,GOLD);B(61,63,0,1.5,122,202,GOLD);
  B(112,162,0,195,121.5,122.5,GLASS,{op:0.35});
  const sl=new THR.Group();s.add(sl);
  Bp(sl,62,114,0,195,123,124,GLASS,{op:0.35});Bp(sl,66,67.5,80,130,124,126,GOLD);
  B(62,162,193,195,120.5,125,GOLD);B(62,162,0,1.5,120.5,125,GOLD);B(62,64,0,195,121,125,GOLD);B(160,162,0,195,121,125,GOLD);
  B(1,61,0,85,142,202,WHITE);const dr1=new THR.Mesh(new THR.CylinderGeometry(17,17,1,32),new THR.MeshLambertMaterial({color:0x445566}));dr1.rotation.x=Math.PI/2;dr1.position.set(31,45,141.5);s.add(dr1);
  B(1,61,85,87,142,202,0x999999);B(1,61,87,172,142,202,WHITE);const dr2=dr1.clone();dr2.position.set(31,125,141.5);s.add(dr2);
  for(let i=0;i<7;i++)B(155,160,128+i*12,131+i*12,16,64,0xf2f2f2);B(155,160,125,205,15,18,0xf2f2f2);B(155,160,125,205,62,65,0xf2f2f2);
  B(1,61,180,245,172,202,OAK);
  B(0,1,115,125,132,141,0xffcc33);B(161,162,115,123,62,70,0xffcc33);

  const Z=[0,0,4],X=[4,0,0],Y=[4,0,0];
  v.dim([0,0,214],[162,0,214],()=>'162'+CM(),Z);
  v.dim([-14,0,0],[-14,0,202],()=>'202'+CM(),X);
  v.dim([27,212,-4],[98,212,-4],()=>L(['дверь ','vrata '])+'71',[0,4,0]);
  v.dim([62,200,118],[162,200,118],()=>L(['душ ','tuš '])+'100',[0,4,0]);
  v.dim([58,200,122],[58,200,202],'80',[0,4,0]);
  v.dim([0,176,138],[62,176,138],()=>L(['ниша ','niša '])+'62',[0,4,0]);
  v.dim([-4,0,199],[-4,172,199],'172',Y);
  v.dim([96,1,10],[96,1,70],()=>L(['унитаз ','WC '])+'60',X);
  v.dim([96,1,70],[96,1,120],()=>L(['раковина ','lavabo '])+'50',X);
  v.dim([116,0,72],[116,86,72],'85',Y);
  v.dim([166,125,12],[166,205,12],'125–205',[0,0,4]);
  v.dim([166,0,206],[166,H,206],()=>'~250'+CM(),[0,0,4]);
  v.drawDims();

  const st={door:false,sh:false};
  function apply(){door.rotation.y=st.door?-Math.PI/2:0;sl.position.x=st.sh?44:0;v.upd();}
  return {v,
    title:['Ванная 162 × 202 — 3D','Kupatilo 162 × 202 — 3D'],
    sub:['Расстановка по эскизу Бояны: дверь сверху, стояки слева у входа, унитаз и раковина на правой стене, душ 100 × 80 в дальнем правом углу (кабина Copen Atlas Pro на плитке, без поддона), слева от него стиральная машина и сушилка колонной. Если стоять в двери лицом в ванную, «правая» стена будет слева от вас. Размеры черновые, сняты по старой плитке.',
         'Raspored po Bojaninoj skici: vrata gore, vertikale levo kod ulaza, WC šolja i lavabo na desnom zidu, tuš 100 × 80 u dalekom desnom uglu (kabina Copen Atlas Pro na pločicama, bez kade), levo od njega veš mašina i mašina za sušenje u koloni. Kada stojite na vratima licem ka kupatilu, „desni” zid vam je s leve strane. Dimenzije su okvirne, merene preko stare keramike.'],
    views:[[['Как на эскизе','Kao na skici'],[1.5708,0.6,500]],[['Стою в двери','Stojim na vratima'],[-1.5708,1.15,420]],[['Угол','Ugao'],[0.9,0.8,500]],[['Сверху','Odozgo'],[1.5708,0.02,540]]],
    toggles:[
      [['Открыть дверь','Otvori vrata'],['Закрыть дверь','Zatvori vrata'],()=>st.door,x=>{st.door=x;apply()}],
      [['Открыть душ','Otvori tuš'],['Закрыть душ','Zatvori tuš'],()=>st.sh,x=>{st.sh=x;apply()}],
    ],
    legend:[['#9fd0f0',['Стекло кабины','Staklo kabine']],['#c8a24a',['Профиль «брашированное золото»','Profil „brušeno zlato”']],['#f3f1ed',['Техника и сантехника','Aparati i sanitarije']],['#c99d6e',['Шкафчики','Ormarići']],['#f5d0c8',['Полотенцесушитель','Sušač peškira']],['#d9b98a',['Табурет BEKVÄM','Stolica BEKVÄM']],['#c0392b',['Размеры, см','Dimenzije, cm']]],
    head:[['Высоты от чистового пола','Visine od završnog poda'],['Что','Šta'],['см','cm']],
    rows:[
      [['Раковина подвесная 50 × 45 без тумбы, верх борта (низ чаши не ниже 60)','Viseći lavabo 50 × 45 bez ormarića, gornja ivica (dno ≥ 60)'],'85'],
      [['Под раковиной табурет IKEA BEKVÄM 43 × 39 × 50, сифон плоский к стене','Ispod lavaboa stolica IKEA BEKVÄM 43 × 39 × 50, ravan sifon uz zid'],'50'],
      [['Выход канализации и краны раковины, по бокам от табурета','Odvod i ventili lavaboa, sa strane stolice'],'55–60'],
      [['Зеркальный шкафчик 50–60 × 70, глубина до 15','Ormarić sa ogledalom 50–60 × 70, dubina do 15'],'120–190'],
      [['Короб инсталляции с полкой (кнопка ~100)','Kutija instalacije sa policom (taster ~100)'],'115–120'],
      [['Полотенцесушитель 50 × 80 над инсталляцией','Sušač peškira 50 × 80 iznad instalacije'],'125–205'],
      [['Шкаф над стиралкой и сушилкой, глубина 30','Ormarić iznad veš mašine i sušilice, dubina 30'],'180–245'],
      [['Сиденье унитаза','Sedište WC šolje'],'40–42'],
      [['Смеситель душа','Baterija za tuš'],'100–110'],
      [['Тропическая лейка (потолок после подъёма пола ~250)','Tuš glava „kiša” (plafon posle podizanja poda ~250)'],'~210'],
      [['Стиралка + сушилка колонной с крепежом','Veš mašina + sušilica u koloni sa nosačem'],'~172'],
      [['Розетки стиралки и сушилки, IP44, на левой стене перед колонной','Utičnice za veš mašinu i sušilicu, IP44, na levom zidu ispred kolone'],'120'],
      [['Кран и слив стиралки, на дальней стене за машиной','Ventil i odvod veš mašine, na zadnjem zidu iza mašine'],'~80'],
      [['Душевая кабина: высота стекла; вход ~45 (сдвижная дверь), трап 70, уклон 1,5–2 %','Tuš kabina: visina stakla; ulaz ~45 (klizna vrata), slivnik 70, pad 1,5–2 %'],'195'],
    ],
    relabel(){v.drawDims(); v.upd();}};
}

/* ---------- UI ---------- */
function card(root,m,showTable){
  const c=document.createElement('div'); c.className='card m3d'; root.appendChild(c);
  const h=document.createElement('h2'); const p=document.createElement('p'); p.className='small muted';
  c.append(h,p); c.appendChild(m.v.el); m.v.el.remove(); c.appendChild(m.v.el);
  const bar=document.createElement('div'); bar.className='planbar'; c.appendChild(bar);
  const vb=m.views.map(([lab,view])=>{const b=document.createElement('button'); b.className='b'; b.onclick=()=>{[m.v.th,m.v.ph,m.v.rad]=view; m.v.upd();}; bar.appendChild(b); return [b,lab];});
  const tb=m.toggles.map(([on,off,get,set])=>{const b=document.createElement('button'); b.className='b'; bar.appendChild(b); const t=()=>b.textContent=L(get()?off:on); b.onclick=()=>{set(!get()); m.refresh()}; return t;});
  const db=document.createElement('button'); db.className='b'; bar.appendChild(db);
  db.onclick=()=>{m.v.dims.visible=!m.v.dims.visible; m.v.upd(); m.refresh();};
  const lg=document.createElement('div'); lg.className='legend small'; c.appendChild(lg);
  const tbl=document.createElement('table'); tbl.className='c small'; const h3=document.createElement('h3'); c.append(h3,tbl);
  m.refresh=()=>{
    h.textContent=L(m.title); p.textContent=L(m.sub);
    vb.forEach(([b,lab])=>b.textContent=L(lab)); tb.forEach(t=>t());
    db.textContent=L(m.v.dims.visible?['Скрыть размеры','Sakrij dimenzije']:['Показать размеры','Prikaži dimenzije']);
    lg.innerHTML=''; m.legend.forEach(([col,lab])=>{const sp=document.createElement('span'); sp.innerHTML=`<svg width="14" height="14"><rect width="14" height="14" rx="3" fill="${col}" stroke="rgba(0,0,0,.2)"/></svg>`; sp.append(L(lab)); lg.appendChild(sp);});
    const hd=m.head||[['Размеры','Dimenzije'],['Что','Šta'],['см','cm']];
    h3.textContent=L(hd[0]); tbl.innerHTML='';
    const tr=tbl.insertRow(); [hd[1],hd[2]].forEach(x=>{const th=document.createElement('th'); th.textContent=L(x); tr.appendChild(th);});
    m.rows.forEach(([lab,val])=>{const r=tbl.insertRow(); r.insertCell().textContent=L(lab); const td=r.insertCell(); td.textContent=val; td.className='num';});
  };
  m.refresh();
}
function start(){
  if(started) return; started=true;
  const root=document.getElementById('m3d-body');
  const load=document.createElement('p'); load.className='muted'; load.textContent=L(['Загружаю 3D…','Učitavam 3D…']); root.appendChild(load);
  const sc=document.createElement('script'); sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  sc.onload=()=>{load.remove(); const tmp=document.createElement('div');
    const k=buildKitchen(tmp), b=buildBath(tmp); models=[k,b]; card(root,k); card(root,b); models.forEach(m=>m.v.resize());};
  sc.onerror=()=>{load.textContent=L(['Не удалось загрузить 3D. Проверьте интернет и обновите страницу.','3D nije učitan. Proverite internet i osvežite stranicu.'])};
  document.head.appendChild(sc);
}
window.m3dStart=start;
window.m3dLang=()=>models.forEach(m=>{m.relabel(); m.refresh();});
})();

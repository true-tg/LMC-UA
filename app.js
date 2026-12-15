import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
THREE.ColorManagement.enabled=false; // як у класичному конвеєрі: лінійний вивід під Bloom
// АСКП «СВІТЛО-М» · LMC-UA — секції: DATA · SCENE · FIXTURES · MODEL · CAMERA · UI · TIMELINE · LOOP
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],H=62;
// ===== DATA: назва, азимут°, відстань, висота приладу, висота цілі, бічне зміщення°, кут, h, кВт
const Z=[['Постамент — Північ',180,34,3,0,0,50,0,1.2,[1.5,11,-4]],['Постамент — Південь',0,34,3,0,0,50,0,1.2,[1.5,11,4]],['Постамент — Схід (на Дніпро)',90,34,3,0,0,50,0,1.2,[6,11,0]],['Постамент — Захід',270,34,3,0,0,50,0,1.2,[-3,11,0]],
['Оглядовий майданчик (кільце)',135,30,26,0,0,60,.1,.8,[1.5,24,0]],['Низ тулуба / складки (лівий борт)',300,40,10,0,0,40,.3,1,[-3,30,0]],['Низ тулуба / складки (правий борт)',60,40,10,0,0,40,.3,1,[5,30,0]],
['Верх тулуба та груди',0,45,12,0,0,36,.5,1,[1,40,1]],['Ліва рука (щит)',30,42,14,0,0,28,.55,.8,[8,38,0]],['Права рука (меч)',330,42,14,0,0,28,.6,.8,[-8,42,0]],['Голова та обличчя',15,42,20,0,0,20,.8,.6,[1,47,0]],
['Щит — Контур (рама)',35,42,14,0,0,34,.6,.9,[10,38,-1]],['Щит — Внутрішня площина',15,42,14,0,0,28,.6,.9,[10,38,-1]],['Тризуб — Контур',25,45,14,0,0,14,.62,.5,[10,38,0]],
['Меч — Гарда та руків’я',330,42,18,0,0,20,.8,.5,[-11.5,40,0]],['Меч — Клинок (ліва грань)',300,42,20,0,0,12,.9,.6,[-12,56,0]],['Меч — Клинок (права грань)',350,42,20,0,0,12,.9,.6,[-12,56,0]],['Зенітні промені ×4',0,15,1,0,0,7,1,6,[0,300,0]]];
const UP=new Set([7,8,9,10,11,12,13,14,15,16]),BL=[0,.34,.72],YE=[1,.84,0],mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
const hsv=h=>{const f=n=>{const k=(n+h*6)%6;return 1-Math.max(0,Math.min(k,4-k,1))};return[f(5),f(3),f(1)]};
const P=[['Державний стандарт',i=>i==13?[1,.85,.55,1]:i==17?[0,0,0,0]:[1,.68,.32,.75]],
['Прапор України',i=>[...(UP.has(i)?BL:YE),.9]],
['Пульсація серця',(i,t,b)=>{const s=.5+.5*Math.sin(t*b/60*6.283);return[7,11,12,13].includes(i)?[...mix([1,.05,.1],[1,1,1],s*s),.2+.8*s]:[.3,.3,.5,.08]}],
['Хвиля Дніпра',(i,t,b)=>{const ph=t*b/60-Z[i][7]*1.3,s=.5+.5*Math.sin(ph*6.283);return[...mix(mix([0,.85,.75],[0,.3,1],s),[.5,.85,1],.5-.5*Math.cos(ph*3.1)),.3+.7*s]}],
['Промінь Незламності',i=>[14,15,16,17].includes(i)?[.85,.97,1,1]:[.35,.55,1,.22]],
['День Пам’яті / Скорбота',(i,t,b)=>[11,12,13].includes(i)?[1,.75,.4,Math.max(.1,.4+.25*Math.sin(t*b/60*3.1+i)+.08*Math.sin(t*17+i*5))]:[1,.97,.92,.2+.1*Math.sin(t*b/60*1.5)]],
['Святковий стробоскоп',(i,t,b)=>[...hsv((t*b/120+i/18)%1),Math.floor(t*b/30+i%3)%2?1:.3]]];
const S={mode:'manual',preset:0,bpm:60,fade:.6,master:1,eco:false,black:false,test:false,sel:new Set([17]),last:17,solo:new Set(),mute:new Set(),env:0,drone:false,
zones:Z.map(z=>({c:'#ffb45a',d:60,w:0,k:3200,b:z[6]})),tl:{dur:30,keys:[],t:0,play:false,loop:true}};
const D=Z.map(()=>({c:[0,0,0],d:0}));
const h2r=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),r2h=r=>'#'+r.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
const kel=k=>{k/=100;const r=k<=66?255:329.7*Math.pow(k-60,-.1332),g=k<=66?99.47*Math.log(k)-161.2:288.1*Math.pow(k-60,-.0755),b=k>=66?255:k<=19?0:138.5*Math.log(k-10)-305;return[r,g,b].map(v=>Math.min(255,Math.max(0,v))/255)};
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(1).padStart(4,'0'),dl=(n,o)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download=n;a.click()};
// ===== SCENE
const cv=$('#cv'),vp=$('#vp'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.outputColorSpace=THREE.LinearSRGBColorSpace;R.useLegacyLights=true;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.5,1500),ctl=new OrbitControls(cam,cv);
ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*.52;ctl.minDistance=6;ctl.maxDistance=320;
const comp=new EffectComposer(R);comp.addPass(new RenderPass(sc,cam));const bloom=new UnrealBloomPass(new THREE.Vector2(1,1),.8,.6,.2);comp.addPass(bloom);
const hemi=new THREE.HemisphereLight(0x5577aa,0x111511,.1);sc.add(hemi);
const ENV=[['Глибока ніч',['#02040a','#071022','#111c31'],.004,.1,1,.8],['Сутінки',['#1b1f4a','#7a3b69','#f08a4b'],.006,.4,1.2,.6],['Туман / Димка',['#0a0e14','#1a2230','#3a4658'],.016,.15,3,1.1]];
function setEnv(i){S.env=i;const e=ENV[i],c=document.createElement('canvas');c.width=2;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);e[1].forEach((s,k)=>g.addColorStop(k/2,s));x.fillStyle=g;x.fillRect(0,0,2,256);
sc.background=new THREE.CanvasTexture(c);sc.fog=new THREE.FogExp2(new THREE.Color(e[1][2]).multiplyScalar(.7),e[2]);hemi.intensity=e[3];bloom.strength=e[5];$$('#envs button').forEach((b,k)=>b.classList.toggle('on',k==i))}
const gnd=new THREE.Mesh(new THREE.CircleGeometry(500,48),new THREE.MeshStandardMaterial({color:0x0b110c,roughness:1}));gnd.rotation.x=-Math.PI/2;sc.add(gnd);
for(let i=0;i<9;i++){const h=new THREE.Mesh(new THREE.SphereGeometry(50,20,10),gnd.material);const a=i*.7,r=170+(i%3)*50;h.position.set(Math.sin(a)*r,-12,Math.cos(a)*r);h.scale.set(1.6,.5,1.2);sc.add(h)}
const st=new Float32Array(1500);for(let i=0;i<500;i++){const a=Math.random()*6.28,e=.15+Math.random()*1.2;st.set([Math.cos(a)*Math.cos(e)*900,Math.sin(e)*900,Math.sin(a)*Math.cos(e)*900],i*3)}
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(st,3));sc.add(new THREE.Points(sg,new THREE.PointsMaterial({size:2,color:0xaabbdd,fog:false})));
// ===== FIXTURES
const fx=Z.map((z,i)=>{const n=i==17?4:1,o={L:[],cone:[],lamp:[],len:[]};if(i==4||i==17){o.P=new THREE.PointLight(0xffffff,0,28,2);o.P.position.set(1.5,i==4?27:4,9);sc.add(o.P)}for(let k=0;k<n;k++){const az=(z[1]+k*90)*Math.PI/180,p=new THREE.Vector3(1.5+Math.sin(az)*z[2],z[3],Math.cos(az)*z[2]),tg=i==17?p.clone().setY(300):new THREE.Vector3(...z[9]);
const L=new THREE.SpotLight(0xffffff,0,0,.35,.5,0);L.position.copy(p);L.target.position.copy(tg);sc.add(L,L.target);
const gm=new THREE.ConeGeometry(1,1,28,1,true);gm.translate(0,-.5,0);gm.rotateX(-Math.PI/2);const c=new THREE.Mesh(gm,new THREE.MeshBasicMaterial({transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));c.position.copy(p);c.lookAt(tg);const len=p.distanceTo(tg);c.scale.set(1,1,len);sc.add(c);
const l=new THREE.Mesh(new THREE.SphereGeometry(.6,8,6),new THREE.MeshBasicMaterial({color:0}));l.position.copy(p);sc.add(l);o.L.push(L);o.cone.push(c);o.lamp.push(l);o.len.push(len)}return o});
// ===== MODEL (STL або GLB/GLTF)
const MODEL='./models/motherland-monument-kyiv.stl',metal=new THREE.MeshStandardMaterial({color:0x9aa1ab,metalness:.78,roughness:.36});
function fit(o){const b=new THREE.Box3().setFromObject(o),s=H/(b.max.y-b.min.y),c=b.getCenter(new THREE.Vector3());o.scale.setScalar(s);o.position.set(-c.x*s,-b.min.y*s,-c.z*s);sc.add(o)}
const done=()=>$('#ld')&&$('#ld').remove(),fail=e=>{console.error(e);const l=$('#ld');if(l){l.style.color='#e5383b';l.textContent='ПОМИЛКА МОДЕЛІ: '+(e.message||e)}};
if(/\.(glb|gltf)$/i.test(MODEL))new GLTFLoader().load(MODEL,g=>{g.scene.traverse(m=>{if(m.isMesh)m.material=metal});fit(g.scene);done()},undefined,fail);
else new STLLoader().load(MODEL,g=>{try{g.deleteAttribute('normal');g.rotateX(-Math.PI/2);g=mergeVertices(g,1e-3);g.computeVertexNormals();fit(new THREE.Mesh(g,metal));done()}catch(e){fail(e)}},undefined,fail);
// ===== CAMERA
const V=[['Загальний план',[75,42,105],[1,30,0]],['Щит (Тризуб)',[32,38,32],[9,38,0]],['Меч',[-28,58,28],[-11,52,0]],['Обличчя та драпірування',[8,50,24],[1,47,0]],['Постамент',[35,9,45],[1,12,0]],['Авто-обліт 360°']];
let tw=null;const goV=i=>{if(i==5){S.drone=!S.drone;$$('#views button')[5].classList.toggle('on',S.drone);return}S.drone=false;$$('#views button')[5].classList.remove('on');tw={t:0,p:cam.position.clone(),q:ctl.target.clone(),p1:new THREE.Vector3(...V[i][1]),q1:new THREE.Vector3(...V[i][2])}};
$('#views').innerHTML=V.map(v=>`<button>${v[0]}</button>`).join('');$$('#views button').forEach((b,i)=>b.onclick=()=>goV(i));
$('#envs').innerHTML=ENV.map(e=>`<button>${e[0]}</button>`).join('');$$('#envs button').forEach((b,i)=>b.onclick=()=>setEnv(i));
cv.addEventListener('pointerdown',()=>{tw=null;S.drone=false;$$('#views button')[5].classList.remove('on')});
cam.position.set(...V[0][1]);ctl.target.set(...V[0][2]);
// ===== UI
$('#nav').innerHTML=$('#nav').innerHTML;const tabs=$$('#nav button');tabs.forEach((b,i)=>b.onclick=()=>{tabs.forEach((x,k)=>{x.classList.toggle('on',k==i);$('#t'+k).classList.toggle('on',k==i)})});tabs[0].click();
const lab=e=>{e.nextElementSibling.textContent=e.value+(e.dataset.u||'')};$$('input[type=range]').forEach(e=>{e.oninput=()=>lab(e)});
$('#zl').innerHTML=Z.map((z,i)=>`<div class="zr" data-i="${i}"><i class="sw"></i><span>${i+1}. ${z[0]}</span><button class="s">S</button><button class="m">M</button></div>`).join('');
$$('.zr').forEach(r=>{const i=+r.dataset.i;r.onclick=e=>{if(e.target.tagName=='BUTTON'){const s=e.target.classList.contains('s')?S.solo:S.mute;s.has(i)?s.delete(i):s.add(i);return ui()}
if(e.shiftKey){const[a,b]=[Math.min(S.last,i),Math.max(S.last,i)];for(let k=a;k<=b;k++)S.sel.add(k)}else if(e.ctrlKey||e.metaKey)S.sel.has(i)?S.sel.delete(i):S.sel.add(i);else S.sel=new Set([i]);S.last=i;sync();ui()}});
const PAL=[['#0057B7'],['#FFD700'],['#ff2d55'],['#b100ff'],['#00e676'],['#00b0ff'],['#cfe3ff'],['#ffb347']];$('#pal').innerHTML=PAL.map(p=>`<button class="chip" style="background:${p[0]}" title="${p[0]}"></button>`).join('')+'<small style="color:#7b8794"> Державні · Святкові · Холодний білий · Теплий золотий</small>';
function toManual(){if(S.mode=='manual')return;S.zones.forEach((q,i)=>{q.c=r2h(D[i].c);q.w=0;q.d=D[i].d*100});S.mode='manual';$$('#pl button').forEach(b=>b.classList.remove('on'))}
const edit=(k,v)=>{toManual();S.sel.forEach(i=>S.zones[i][k]=v);if(k=='b')applyBeam()};
$$('#pal .chip').forEach(b=>b.onclick=()=>{edit('c',b.title);$('#cc').value=b.title});$('#cc').oninput=e=>edit('c',e.target.value);
[['cw','w'],['cd','d'],['ck','k'],['cb','b']].forEach(([id,k])=>$('#'+id).addEventListener('input',e=>edit(k,+e.target.value)));
function sync(){const q=S.zones[[...S.sel][0]];if(!q)return;$('#cc').value=q.c;[['cw','w'],['cd','d'],['ck','k'],['cb','b']].forEach(([id,k])=>{const e=$('#'+id);e.value=q[k];lab(e)})}
const ui=()=>{$$('.zr').forEach((r,i)=>{r.classList.toggle('sel',S.sel.has(i));$('.s',r).classList.toggle('on',S.solo.has(i));$('.m',r).classList.toggle('on',S.mute.has(i))});$('#bs').classList.toggle('on',[...S.sel].some(i=>S.solo.has(i)));$('#bm').classList.toggle('on',[...S.sel].some(i=>S.mute.has(i)));$('#bo').firstChild.classList.toggle('on',S.black);$('#bo').classList.toggle('on',S.black);$('#bt').classList.toggle('on',S.test);$('#be').classList.toggle('on',S.eco)};
$('#bs').onclick=()=>{const a=[...S.sel].every(i=>S.solo.has(i));S.sel.forEach(i=>a?S.solo.delete(i):S.solo.add(i));ui()};$('#bm').onclick=()=>{const a=[...S.sel].every(i=>S.mute.has(i));S.sel.forEach(i=>a?S.mute.delete(i):S.mute.add(i));ui()};
$('#ba').onclick=()=>{S.sel=new Set(Z.keys());sync();ui()};$('#bn').onclick=()=>{S.sel=new Set([S.last]);sync();ui()};
function applyBeam(){fx.forEach((o,i)=>o.L.forEach((L,k)=>{const a=S.zones[i].b/2*Math.PI/180;L.angle=a;o.cone[k].scale.set(o.len[k]*Math.tan(a),o.len[k]*Math.tan(a),o.len[k])}))}
// presets / scenarios
$('#pl').innerHTML=P.map(p=>`<button style="padding:10px 6px">${p[0]}</button>`).join('');$$('#pl button').forEach((b,i)=>b.onclick=()=>{S.mode='preset';S.preset=i;S.tl.play=false;$$('#pl button').forEach((x,k)=>x.classList.toggle('on',k==i))});
$('#sb').oninput=e=>S.bpm=+e.target.value;$('#sf').oninput=e=>S.fade=e.target.value/10;$('#pman').onclick=toManual;
// master
$('#mm').oninput=e=>S.master=e.target.value/100;$('#bo').onclick=()=>{S.black=!S.black;ui()};$('#bt').onclick=()=>{S.test=!S.test;ui()};$('#be').onclick=()=>{S.eco=!S.eco;ui()};
// storage
const LS='lmc-ua-presets',ld=()=>{try{return JSON.parse(localStorage.getItem(LS))||{}}catch(e){return{}}},cfg=()=>({app:'LMC-UA',zones:S.zones,master:S.master*100}),
load=c=>{toManual();c.zones.forEach((q,i)=>Object.assign(S.zones[i],q));S.master=(c.master??100)/100;$('#mm').value=S.master*100;lab($('#mm'));sync();applyBeam()};
const lsl=()=>{$('#psl').innerHTML=Object.keys(ld()).map(k=>`<option>${k}</option>`).join('')};lsl();
$('#psv').onclick=()=>{toManual();const n=$('#pnm').value.trim()||'Пресет '+new Date().toLocaleTimeString(),d=ld();d[n]=cfg();try{localStorage.setItem(LS,JSON.stringify(d))}catch(e){}lsl();$('#psl').value=n};
$('#pld').onclick=()=>{const c=ld()[$('#psl').value];c&&load(c)};$('#pdl').onclick=()=>{const d=ld();delete d[$('#psl').value];try{localStorage.setItem(LS,JSON.stringify(d))}catch(e){}lsl()};
$('#pex').onclick=()=>{toManual();dl('svitlo-m-preset.json',cfg())};$('#pim').onclick=()=>$('#pfi').click();
const rd=(f,cb)=>{const r=new FileReader();r.onload=()=>{try{cb(JSON.parse(r.result))}catch(e){alert('Невірний JSON')}};r.readAsText(f)};$('#pfi').onchange=e=>e.target.files[0]&&rd(e.target.files[0],load);
// timeline
const tl=S.tl,ts=$('#ts');
function tlUI(){$('#tt').textContent=fmt(tl.t)+' / '+fmt(tl.dur);ts.max=tl.dur;ts.value=tl.t;$('#bar').innerHTML=tl.keys.map(k=>`<div class="mk" data-t="${k.t}" style="left:${k.t/tl.dur*100}%"></div>`).join('');$$('.mk').forEach(m=>m.onclick=()=>{tl.t=+m.dataset.t;applyTL(tl.t);tlUI()});$('#kls').textContent='Кадри: '+(tl.keys.map(k=>fmt(k.t)).join('  ')||'—');$('#kp').classList.toggle('on',tl.play);$('#kl').classList.toggle('on',tl.loop)}
function applyTL(t){const K=tl.keys;if(!K.length)return;toManual();let a=K[0],b=K[K.length-1];if(t<=a.t)b=a;else if(t>=b.t)a=b;else for(let j=0;j<K.length-1;j++)if(t>=K[j].t&&t<=K[j+1].t){a=K[j];b=K[j+1];break}
const f=a===b||b.t==a.t?0:(t-a.t)/(b.t-a.t);S.zones.forEach((q,i)=>{const A=a.z[i],B=b.z[i];q.c=r2h(mix(h2r(A.c),h2r(B.c),f));['d','w','k'].forEach(k=>q[k]=A[k]+(B[k]-A[k])*f);q.b=A.b+(B.b-A.b)*f});applyBeam()}
ts.oninput=()=>{tl.t=+ts.value;applyTL(tl.t);tlUI()};$('#td').onchange=e=>{tl.dur=Math.max(2,+e.target.value);tl.keys=tl.keys.filter(k=>k.t<=tl.dur);tl.t=Math.min(tl.t,tl.dur);tlUI()};
$('#kadd').onclick=()=>{toManual();tl.keys=tl.keys.filter(k=>Math.abs(k.t-tl.t)>.05);tl.keys.push({t:+tl.t.toFixed(1),z:S.zones.map(q=>({...q}))});tl.keys.sort((a,b)=>a.t-b.t);tlUI()};
$('#kdel').onclick=()=>{tl.keys=tl.keys.filter(k=>Math.abs(k.t-tl.t)>.3);tlUI()};$('#kp').onclick=()=>{if(tl.keys.length){tl.play=true;S.mode='manual';tlUI()}};$('#kpa').onclick=()=>{tl.play=false;tlUI()};$('#kst').onclick=()=>{tl.play=false;tl.t=0;applyTL(0);tlUI()};$('#kl').onclick=()=>{tl.loop=!tl.loop;tlUI()};
$('#kex').onclick=()=>dl('svitlo-m-show.json',{app:'LMC-UA',dur:tl.dur,keys:tl.keys});$('#kim').onclick=()=>$('#kfi').click();$('#kfi').onchange=e=>e.target.files[0]&&rd(e.target.files[0],o=>{tl.dur=o.dur||30;tl.keys=o.keys||[];tl.t=0;$('#td').value=tl.dur;tlUI()});
$('#kx2').onclick=()=>{toManual();const L=tl.keys.length?tl.keys[tl.keys.length-1].t+ +$('#kx').value:0;tl.t=+L.toFixed(1);if(tl.t>tl.dur){tl.dur=Math.ceil(tl.t);$('#td').value=tl.dur}$('#kadd').click()};
// ===== LOOP
function size(){const w=vp.clientWidth,h=vp.clientHeight;R.setSize(w,h,false);comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
let last=performance.now(),T=0,fc=0,fa=0,fps=60,temp=28;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;T+=dt;fa+=dt;fc++;
if(tl.play){tl.t+=dt;if(tl.t>tl.dur){if(tl.loop)tl.t%=tl.dur;else{tl.t=tl.dur;tl.play=false}}applyTL(tl.t);tlUI()}
const m=S.master*(S.eco?.4:1),anySolo=S.solo.size>0,k=S.mode=='preset'?1-Math.exp(-dt/Math.max(.02,S.fade)):1,he=ENV[S.env][4];let kw=0;
Z.forEach((z,i)=>{let c,d;if(S.test){c=[1,1,1];d=Math.floor(T/.7)%18==i?1:0}else if(S.mode=='preset'){const r=P[S.preset][1](i,T,S.bpm);c=r.slice(0,3);d=r[3]}else{const q=S.zones[i],w=kel(q.k);c=h2r(q.c).map((v,j)=>Math.min(1,v+w[j]*q.w/100));d=q.d/100}
if(S.black||S.mute.has(i)||(anySolo&&!S.solo.has(i)))d=0;const o=D[i];o.c=o.c.map((v,j)=>v+(c[j]-v)*k);o.d+=(d-o.d)*k;const e=o.d*m;kw+=e*z[8];
fx[i].L.forEach(L=>{L.color.setRGB(...o.c);L.intensity=e*4});if(fx[i].P){fx[i].P.color.setRGB(...o.c);fx[i].P.intensity=e*2.5}fx[i].cone.forEach(n=>{n.material.color.setRGB(...o.c);n.material.opacity=e*.07*he});fx[i].lamp.forEach(l=>l.material.color.setRGB(o.c[0]*e*2,o.c[1]*e*2,o.c[2]*e*2))});
if(fc%6==0)$$('.sw').forEach((s,i)=>s.style.background=r2h(D[i].c.map(v=>v*Math.min(1,D[i].d*1.2+.05))));
if(S.drone){const t=ctl.target,dx=cam.position.x-t.x,dz=cam.position.z-t.z,a=Math.atan2(dx,dz)+dt*.25,r=Math.hypot(dx,dz);cam.position.x=t.x+Math.sin(a)*r;cam.position.z=t.z+Math.cos(a)*r}
if(tw){tw.t=Math.min(1,tw.t+dt/1.4);const e=tw.t<.5?2*tw.t*tw.t:1-Math.pow(-2*tw.t+2,2)/2;cam.position.lerpVectors(tw.p,tw.p1,e);ctl.target.lerpVectors(tw.q,tw.q1,e);if(tw.t>=1)tw=null}
ctl.update();comp.render();
if(fa>.5){fps=Math.round(fc/fa);fc=0;fa=0;temp+=((30+kw*1.4+Math.random()*2)-temp)*.3;$('#tm').innerHTML=`НАВАНТАЖЕННЯ: <b>${kw.toFixed(1)} кВт</b>${S.eco?' <span class=w>[ECO 40%]</span>':''}<br>ДРАЙВЕРИ LED: <b class="${temp>55?'w':''}">${temp.toFixed(1)} °C</b><br>DMX: <b>ONLINE / ${fps} FPS</b>${S.black?' <span class=w>· BLACKOUT</span>':''}`}}
setEnv(0);applyBeam();$$('#pl button')[0].click();
// «Державний стандарт» запускається як стартовий режим; перший же ручний вплив фіксує його у фейдерах
sync();ui();tlUI();$$('input[type=range]').forEach(lab);requestAnimationFrame(loop);
})();

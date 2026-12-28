const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* Проекты: название, что это, ссылка. Пустая ссылка: проект ещё не открыт для всех */
const PROJECTS=[
 ['Моляр','3D-сайт стоматологии: зуб из кубиков, который разбирается по скроллу.','molyar/'],
 ['Солёный ветер','3D-игра с открытым миром: портовый город, машины, погони и 7 миссий.',''],
 ['Мур-кликер','Гладьте кота, копите мурки и покупайте 40 улучшений.',''],
 ['Не оставайся в бане после полуночи','Анимированная страшилка про банника, с озвучкой по ролям.',''],
 ['Клод и маяк','Короткий мультфильм из девяти сцен про зимний приморский город.',''],
 ['Фиолетовый рабочий стол','Целый компьютер в браузере: окна, «Пуск», плеер и калькулятор.',''],
 ['Снег на экране','Снегопад с настройками, от лёгкого снега до метели.',''],
 ['Кот колонизировал телефон','Розыгрыш: коты захватывают экран под военный марш.','']];
/* Музыка: название, описание, файл, цвет кассеты. Свой трек: положите mp3 в папку music и допишите строку */
const TRACKS=[
 ['Тёплая плёнка','76 ударов в минуту','music/plenka.mp3','#e3202f'],
 ['Ночной трамвай','84 удара в минуту','music/tramvai.mp3','#2f6fe0'],
 ['Дождь по крыше','68 ударов в минуту, с дождём','music/dozhd.mp3','#2e9c86'],
 ['Последний коммит','88 ударов в минуту','music/commit.mp3','#f08a2c']];
$('#steps').innerHTML=PROJECTS.map(m=>`<div><h3>${m[0]}</h3><p>${m[1]}</p>${m[2]?`<a class="btn" href="${m[2]}">Открыть</a>`:'<span class="soon">Скоро открою для всех</span>'}</div>`).join('');
$('#dots').innerHTML=PROJECTS.map(m=>`<button aria-label="${m[0]}"></button>`).join('');
const NP=PROJECTS.length;$$('#dots button').forEach((b,i)=>b.onclick=()=>{const e=$('#projects'),r=e.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-innerHeight)*(i+.5)/NP})});
const load=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- плеер ---------- */
const au=new Audio;au.preload='metadata';
let cur=clamp(+load('trk',0)||0,0,TRACKS.length-1)|0,vol=clamp(+load('vol',.6)),ctx,gain,ana,bins=new Uint8Array(512),flip=0,seeking=false,sleepAt=0,errs=0;
const seek=$('#seek'),volE=$('#vol');volE.value=vol*100;
/* громкость идёт через Web Audio: на iPhone обычная громкость из кода не меняется */
const wire=()=>{if(ctx)return ctx.resume();try{ctx=new(window.AudioContext||window.webkitAudioContext)();gain=ctx.createGain();ana=ctx.createAnalyser();ana.fftSize=1024;ana.smoothingTimeConstant=.78;ctx.createMediaElementSource(au).connect(ana).connect(gain).connect(ctx.destination);gain.gain.value=vol*vol;ctx.resume()}catch(e){au.volume=vol}};
const fill=e=>e.style.setProperty('--p',(e.value-e.min)/(e.max-e.min)*100+'%');
const tm=s=>isFinite(s)?`${s/60|0}:${String(s%60|0).padStart(2,'0')}`:'0:00';
const setVol=v=>{vol=clamp(v);volE.value=vol*100;fill(volE);$('#mute').setAttribute('aria-pressed',vol===0);save('vol',vol);if(gain)gain.gain.setTargetAtTime(vol*vol,ctx.currentTime,.03);else au.volume=vol};
$('#tracks').innerHTML=TRACKS.map((t,i)=>`<li><button data-i="${i}"><i style="background:${t[3]}"></i><b>${t[0]}</b><span>${t[1]}</span></button></li>`).join('');
const paint=()=>{const on=!au.paused;document.documentElement.classList.toggle('playing',on);$$('.play').forEach(b=>b.setAttribute('aria-label',on?'Пауза':'Играть'));$$('.now').forEach(e=>e.textContent=TRACKS[cur][0]);$$('#tracks button').forEach((b,i)=>{b.classList.toggle('on',i===cur);b.setAttribute('aria-current',i===cur)})};
const pick=(i,go=true)=>{cur=(i+TRACKS.length)%TRACKS.length;save('trk',cur);flip=1;au.src=TRACKS[cur][2];seek.value=0;fill(seek);window.relabel?.();if(go)play();paint();
 if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:TRACKS[cur][0],artist:'gomosapiens',album:'lofi'})};
const play=()=>{wire();save('mus','on');return au.play().catch(()=>{})},pause=()=>{au.pause();save('mus','off')},toggle=()=>au.paused?play():pause();
const next=()=>pick(cur+1),prev=()=>{if(au.currentTime>4){au.currentTime=0;play()}else pick(cur-1)};
$$('.play').forEach(b=>b.onclick=toggle);$$('.next').forEach(b=>b.onclick=next);$('#prev').onclick=prev;
$$('#tracks button').forEach((b,i)=>b.onclick=()=>i===cur?toggle():pick(i));
au.onplay=au.onpause=paint;au.onplaying=()=>errs=0;au.onended=()=>$('#loop').getAttribute('aria-pressed')==='true'?(au.currentTime=0,play()):next();
au.onerror=()=>{$('#msg').textContent='Трек не загрузился. Проверьте интернет';if(++errs<TRACKS.length&&load('mus','')!=='off')setTimeout(next,1200)};
au.ontimeupdate=au.onloadedmetadata=()=>{$('#dur').textContent=tm(au.duration);if(!seeking&&au.duration){seek.value=au.currentTime/au.duration*1000;fill(seek);$('#cur').textContent=tm(au.currentTime);seek.setAttribute('aria-valuetext',tm(au.currentTime))}
 if(sleepAt&&Date.now()>sleepAt){sleepAt=0;$('#sleep').value='0';pause();$('#msg').textContent='Таймер сработал. Спокойной ночи'}};
seek.oninput=()=>{seeking=true;fill(seek);$('#cur').textContent=tm(seek.value/1000*au.duration)};
seek.onchange=()=>{if(au.duration)au.currentTime=seek.value/1000*au.duration;seeking=false};
let was=.6;volE.oninput=()=>setVol(volE.value/100);$('#mute').onclick=()=>{if(vol){was=vol;setVol(0)}else setVol(was)};
$('#loop').onclick=()=>{const b=$('#loop'),v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',v)};
$('#sleep').onchange=e=>{const m=+e.target.value;sleepAt=m?Date.now()+m*6e4:0;$('#msg').textContent=m?`Музыка выключится через ${m} минут`:''};
if('mediaSession'in navigator)for(const[a,f]of[['play',play],['pause',pause],['nexttrack',next],['previoustrack',prev]])try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}
setVol(vol);pick(cur,false);flip=0;
/* браузеры не дают включить звук самим: начинаем с первого нажатия, если музыку не выключали */
const first=e=>{for(const n of['click','keydown'])removeEventListener(n,first,true);if(load('mus','on')==='off'||e.target.closest?.('[data-m]')||(e.key&&e.key!==' '&&e.key!=='Enter'))return;if(au.paused)play()};
for(const n of['click','keydown'])addEventListener(n,first,true);

/* ---------- скролл ---------- */
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const show=(el,o,dy=0)=>{el.style.opacity=o;el.style.visibility=o<.02?'hidden':'visible';el.style.transform=`translateY(${dy}px)`};
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
let lk=0;const links=$$('#list a'),setLk=i=>{lk=i;links.forEach((l,k)=>l.classList.toggle('on',k===i))};
links.forEach((l,i)=>['pointerenter','focus'].forEach(e=>l.addEventListener(e,()=>setLk(i))));setLk(0);
let P=0;
function layout(){P=prog($('#top'));const t=P;
 show($('#l0'),1-ss(.13,.21,t),-120*ss(.12,.22,t));
 show($('#l1'),ss(.27,.33,t)*(1-ss(.48,.54,t)),40*(1-ss(.27,.33,t)));show($('#l2'),ss(.57,.64,t),40*(1-ss(.57,.64,t)));
 const st=Math.min(NP-1,Math.floor(prog($('#projects'))*NP));$$('#steps div').forEach((d,i)=>d.classList.toggle('on',i===st));$$('#dots button').forEach((d,i)=>{d.classList.toggle('on',i===st);d.setAttribute('aria-current',i===st)});
 let tone='red';for(const s of $$('section'))if(s.getBoundingClientRect().top<innerHeight*.5)tone=s.dataset.tone;
 if(document.body.dataset.tone!==tone)document.body.dataset.tone=tone;return st}

const ready=()=>document.documentElement.classList.add('ready');
let R=null;try{R=new THREE.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true})}catch(e){}
if(R)requestAnimationFrame(()=>setTimeout(()=>{try{start()}finally{ready()}}));
else{ready();$('#tape').hidden=true;addEventListener('scroll',layout,{passive:true});layout()}

function start(){
THREE.ColorManagement.legacyMode=false;R.outputEncoding=THREE.sRGBEncoding;
const V3=THREE.Vector3,C=h=>new THREE.Color(h),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,80);
cam.position.z=5/Math.tan(Math.PI/12);
/* Студийный свет для отражений */
{const s=new THREE.Scene();s.background=C('#c98f90');
 const p=(c,k,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 p('#ffffff',5,-4,6,5,6,3);p('#ffffff',3,7,2,3,2,8);p('#ff5a50',2.2,-8,-1,1,2,7);p('#2a0308',1,0,-7,2,14,7);p('#2a0308',1,3,1,9,2.500,9);p('#ffffff',2,0,3,-8,10,2);
 const g=new THREE.PMREMGenerator(R);scene.environment=g.fromScene(s,.025).texture}
const sun=new THREE.DirectionalLight('#fff',1.1);sun.position.set(-4,7,8);scene.add(sun);
function rbox(w,h,d,r,n=3){const g=new THREE.BoxGeometry(w,h,d,n*2,n*2,n*2),p=g.attributes.position,N=g.attributes.normal,q=new V3,c=new V3,I=[w/2-r,h/2-r,d/2-r];
 for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);/* сгоняем сетку к углам */['x','y','z'].forEach((a,k)=>{const s=[w,h,d][k]/2,u=q[a]/s;q[a]=Math.sign(u)*(Math.abs(u)<.01?0:I[k]+(s-I[k])*(Math.abs(u)-1/n)/(1-1/n))});
  c.set(clamp(q.x,-I[0],I[0]),clamp(q.y,-I[1],I[1]),clamp(q.z,-I[2],I[2]));q.sub(c).normalize();N.setXYZ(i,q.x,q.y,q.z);q.multiplyScalar(r).add(c);p.setXYZ(i,q.x,q.y,q.z)}return g}
const gloss=(c,o={})=>new THREE.MeshPhysicalMaterial({color:C(c),roughness:.28,clearcoat:1,clearcoatRoughness:.1,envMapIntensity:.65,...o});
const M={dark:gloss('#1d0609'),black:gloss('#14080a',{roughness:.12}),red:gloss('#e3202f'),cream:gloss('#ffe9dc'),cyan:gloss('#5fd6d8'),white:new THREE.MeshBasicMaterial({color:'#fff'}),pink:gloss('#ff7f86'),chrome:new THREE.MeshStandardMaterial({color:C('#ffe6e0'),metalness:1,roughness:.13})};
const mesh=(g,m,x=0,y=0,z=0,s=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.setScalar(s);return o},group=(...a)=>{const g=new THREE.Group();g.add(...a);return g};
const SP=new THREE.SphereGeometry(1,40,28),tube=(p,r,n=40)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new V3(...q))),n,r,14);
/* усы сужаются к концам */
const taper=(p,r)=>{const g=tube(p,r,50),c=new THREE.CatmullRomCurve3(p.map(q=>new V3(...q))),a=g.attributes.position,v=new V3;for(let i=0;i<=50;i++){const o=c.getPointAt(i/50),k=1-.93*(i/50)**1.3;for(let j=0;j<=14;j++){const n=i*15+j;v.fromBufferAttribute(a,n).sub(o).multiplyScalar(k).add(o);a.setXYZ(n,v.x,v.y,v.z)}}g.computeVertexNormals();return g};
/* ---------- кассета ---------- */
const HX=.8,HY=.12;
const rr=(s,x,y,w,h,r)=>{s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const plate=(w,h,r,d,holes=[],b=.03)=>{const s=rr(new THREE.Shape,-w/2,-h/2,w,h,r);for(const q of holes){const p=new THREE.Path;q(p);s.holes.push(p)}const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b*.8,bevelSegments:3,curveSegments:20});g.translate(0,0,b);return g};
const hub=x=>p=>p.absarc(x,HY,.31,0,Math.PI*2,true),win=p=>rr(p,-.36,HY-.2,.72,.4,.08),pill=p=>rr(p,-1.28,HY-.42,2.56,.84,.4);
/* каждая деталь знает свой цвет, чтобы хром плавно в него перетекал */
const own=[],mat=(c,o={})=>{const m=gloss(c,{metalness:0,...o});own.push({m,c:C(c),r:m.roughness});return m};
const shellM=mat(TRACKS[cur][3]),creamM=mat('#ffe9dc'),darkM=mat('#2a1012'),midM=mat('#fff6ee');
const back=group(mesh(plate(3.9,2.5,.16,.18),shellM,0,0,-.24)),front=group(mesh(plate(3.9,2.5,.16,.13,[hub(-HX),hub(HX),win]),shellM,0,0,.11));
{const f=new THREE.Shape;f.moveTo(-1.25,-1.2);f.lineTo(1.25,-1.2);f.lineTo(1.08,-.78);f.lineTo(-1.08,-.78);front.add(mesh(new THREE.ExtrudeGeometry(f,{depth:.08,bevelThickness:.02,bevelSize:.02,bevelSegments:2}),shellM,0,0,.22));
 for(const x of[-.72,-.3,.3,.72])front.add(mesh(new THREE.CylinderGeometry(.065,.065,.02,24).rotateX(Math.PI/2),darkM,x,-1,.325));
 for(const[x,y]of[[-1.78,1.08],[1.78,1.08],[-1.78,-1.08],[1.78,-1.08]]){const w=group(mesh(new THREE.CylinderGeometry(.075,.075,.03,24).rotateX(Math.PI/2),M.chrome),mesh(rbox(.1,.02,.02,.005),darkM,0,0,.015));w.position.set(x,y,.245);w.rotation.z=x+y;front.add(w)}}
/* наклейка с названием трека, рисуется на холсте */
const cv=document.createElement('canvas');cv.width=1024;cv.height=560;const g2=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=8;
const LW=3.4,LH=1.86,labG=plate(LW,LH,.12,.05,[p=>rr(p,-1.28,HY-.42-.2,2.56,.84,.4)],.012);{const p=labG.attributes.position,u=labG.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/LW+.5,p.getY(i)/LH+.5)}
const labM=gloss('#fff',{map:tex,clearcoat:.4,roughness:.5});own.push({m:labM,c:C('#fff'),r:.5});
const label=group(mesh(labG,labM,0,.2,.245));
window.relabel=()=>{const c=TRACKS[cur][3];g2.fillStyle='#ffe9dc';g2.fillRect(0,0,1024,560);g2.fillStyle=c;g2.fillRect(0,400,1024,34);g2.globalAlpha=.6;g2.fillRect(0,446,1024,22);g2.globalAlpha=.3;g2.fillRect(0,480,1024,14);g2.globalAlpha=1;g2.fillStyle='#3a0a10';let z=62;do g2.font=`${z--}px "Dela Gothic One","Arial Black",sans-serif`;while(g2.measureText(TRACKS[cur][0]).width>880);g2.textBaseline='middle';g2.fillText(TRACKS[cur][0],60,72);g2.font='600 30px "Golos Text",sans-serif';g2.fillText('gomosapiens, lofi',60,532);g2.textAlign='right';g2.fillText('A',964,532);g2.textAlign='left';tex.needsUpdate=true};
relabel();document.fonts?.load('62px "Dela Gothic One"',TRACKS[cur][0]).then(relabel).catch(()=>{});
const reel=()=>{const ring=plate(.6,.6,.299,.24,[p=>p.absarc(0,0,.2,0,Math.PI*2,true)],.02),pack=mesh(new THREE.CylinderGeometry(1,1,.16,72).rotateX(Math.PI/2),darkM);const g=group(mesh(ring,midM,0,0,-.1));for(let i=0;i<6;i++){const a=i*Math.PI/3,t=mesh(rbox(.1,.055,.2,.02),midM,Math.cos(a)*.17,Math.sin(a)*.17,.02);t.rotation.z=a;g.add(t)}
 /* метки на плёнке, чтобы вращение было видно */
 for(let i=0;i<3;i++){const a=i*2.094,t=mesh(rbox(.16,.03,.02,.008),creamM,Math.cos(a)*.4,Math.sin(a)*.4,.085);t.rotation.z=a;g.add(t)}
 const o=group(g,pack);o.spin=g;o.pack=pack;return o};
const rl=reel(),rr2=reel();rl.position.set(-HX,HY,0);rr2.position.set(HX,HY,0);
const reels=group(rl,rr2,mesh(new THREE.CylinderGeometry(.09,.09,.18,24).rotateX(Math.PI/2),midM,-1.68,-.98,0),mesh(new THREE.CylinderGeometry(.09,.09,.18,24).rotateX(Math.PI/2),midM,1.68,-.98,0),mesh(rbox(3.3,.02,.14,.008),darkM,0,-1.08,0));
const tape=new THREE.Group();tape.add(back,reels,front,label);scene.add(tape);
const shellC=C(TRACKS[cur][3]),chromeC=C('#ffe6e0'),setSkin=e=>own.forEach(o=>{o.m.metalness=1-e;o.m.roughness=mix(.13,o.r,e);o.m.envMapIntensity=mix(1.1,.65,e);o.m.color.copy(chromeC).lerp(o.m===shellM?shellC:o.c,e)});

/* ---------- модели ссылок ---------- */
const laptop=group(mesh(rbox(3,.16,2,.07),M.chrome,0,-.9,.3));{const s=group(mesh(rbox(3,2,.13,.06),M.chrome,0,1,0),mesh(rbox(2.75,1.75,.05,.02),M.dark,0,1,.06));const b=rbox(1,1,1,.12,2);[[.9,0],[1.5,.3],[.7,.6],[1.2,.6],[.5,.3],[1.6,0]].forEach(([w,x],i)=>{const m=mesh(b,[M.red,M.cream,M.pink][i%3],-1.1+x+w/2,1.65-i*.26,.12);m.scale.set(w,.13,.07);s.add(m)});s.position.set(0,-.82,-.65);s.rotation.x=-.22;laptop.add(s);for(let r=0;r<4;r++)for(let c=0;c<11;c++)laptop.add(mesh(b,M.dark,-1.25+c*.25,-.8,-.25+r*.26,.2))}
const note=m=>{const h=mesh(SP,m,-.45,-1.050,0);h.scale.set(.62,.48,.24);h.rotation.z=.35;return group(h,mesh(rbox(.24,2.6,.24,.1),m,.05,.2,0),mesh(taper([[.05,1.4,0],[.35,.95,0],[1.05,.7,0],[1.0,.1,0]],.19),m))};
const tik=group(...[[M.cyan,-.09,-.24],[M.red,.09,-.12],[M.cream,0,.1]].map(([m,x,z])=>{const n=note(m);n.position.set(x,-x*.8,z);return n}));
const plane=(()=>{const g=new THREE.BufferGeometry(),n=[1.7,.9,0],l=[-1.6,.35,-.85],r=[-1.6,.35,.85],m=[-1.05,.12,0],k=[-.75,-.75,0],T=(...t)=>t.flat();
 const mk=(a,mt)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(a,3));q.computeVertexNormals();const c=mt.clone();c.side=2;return mesh(q,c)};
 const o=group(mk(T(n,l,m),M.cream),mk(T(n,m,r),M.cream),mk(T(n,m,k),M.red));o.scale.setScalar(1.15);return group(o)})();
plane.children[0].rotation.x=1.05;
const mods=[laptop,tik,plane].map(o=>{const g=group(o);g.s=0;scene.add(g);return g});
/* ---------- кубики ---------- */
const st=.185,cells=[];
for(let y=-6;y<=6;y++)for(let x=-10;x<=10;x++)for(let z=-1;z<=1;z++){const X=x*st,Y=y*st,h=Math.min(Math.hypot(X-HX,Y-HY),Math.hypot(X+HX,Y-HY));if(h<.24)continue;const edge=Math.abs(x)===10||Math.abs(y)===6||h<.44;if(z===0&&!edge)continue;if(Math.abs(x)===10&&Math.abs(y)===6)continue;
 const inPill=Math.abs(X)<1.35&&Math.abs(Y-HY)<.42,lab=z===1&&Math.abs(x)<=9&&y>=-3&&y<=5;cells.push([X,Y,z*st,lab?inPill?'d':y===-2||y===-3?'r':'c':'s'])}
const Q=32,EC=22,ER=9,N=Math.max(Q*Q,cells.length);
const pal=PIXELS.map(([bg,h])=>Array.from({length:Q*Q},(_,i)=>{const s=h.slice(i*6,i*6+6);if(s[0]==='.')return null;const c=C('#'+s);c.up='#'+s===bg?0:1;return c}));
const box=new THREE.InstancedMesh(rbox(1,1,1,.16,2),new THREE.MeshPhysicalMaterial({roughness:.35,clearcoat:.6,envMapIntensity:.5}),N);box.frustumCulled=false;scene.add(box);
const cA=C('#ffe9dc'),cB=C('#ff4a48'),cD=C('#2a1012'),eqC=Array.from({length:ER},(_,i)=>C('#ffe9dc').lerp(C('#ff4a48'),i/(ER-1)));
const order=[...Array(N).keys()].sort(()=>rnd()-.5);
const vox=order.map((q,i)=>{const c=cells[i],d=(c?new V3(c[0],c[1]*1.4,c[2]*4+rnd()-.3):new V3(rnd()-.5,rnd()-.5,rnd()-.5)).normalize(),far=new V3((rnd()-.5)*24,(rnd()-.5)*16,(rnd()-.5)*9);box.setColorAt(i,cA);
 return{c,d,far,p:far.clone(),col:cA.clone(),base:c?c[3]==='d'?cD:c[3]==='c'?cA:cB:rnd()<.3?cB:cA,q:rnd(),px:q<Q*Q?q:-1,eq:q<EC*ER?q:-1,s:0,r:6,f:0,y:0,ax:rnd()*6,ay:rnd()*6,sp:.07+rnd()*.07}});

let U,vw,mob,q=1;const resize=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.max(.7,Math.min(devicePixelRatio,w<820?1.6:1.75)*q));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();U=10/h;vw=w*U;mob=w<=820};addEventListener('resize',resize);resize();
const spot=el=>{const r=el.getBoundingClientRect();return{x:(r.left+r.width/2-innerWidth/2)*U,y:(innerHeight/2-r.top-r.height/2)*U,w:r.width*U,h:r.height*U,on:r.bottom>-80&&r.top<innerHeight+80}};
const mouse={x:0,y:0,t:-9e9,nx:0,ny:0};
for(const n of['pointermove','pointerdown'])addEventListener(n,e=>{mouse.x=(e.clientX-innerWidth/2)*U;mouse.y=(innerHeight/2-e.clientY)*U;mouse.t=performance.now();mouse.nx=e.clientX/innerWidth*2-1;mouse.ny=e.clientY/innerHeight*2-1},{passive:true});

/* кассету можно крутить, а нажатие включает и выключает музыку */
let spin=0,sv=0,held=false,moved=false,jump=0;const tapeB=$('#tape');
for(const el of[tapeB,$('#deck')]){let x0=0;
 el.addEventListener('pointerdown',e=>{held=true;moved=false;x0=e.clientX;sv=0;el.setPointerCapture(e.pointerId)});
 el.addEventListener('pointermove',e=>{if(!held)return;const d=(e.clientX-x0)*.012;x0=e.clientX;if(Math.abs(d)>.03)moved=true;spin+=d;sv=d});
 for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>held=false);
 el.onclick=()=>{if(moved){moved=false;return}jump=1;toggle()}}

let slow=0,frames=0;const tune=fr=>{if(++frames<30)return;slow=slow*.96+(fr>1.7?.04:0);if(slow>.5&&q>.5){q*=.8;slow=0;frames=0;resize()}};
let mx=0,my=0,prevT=0,alive=1,beat=0,ang=0;const lev=new Float32Array(EC),v=new V3,dm=new THREE.Object3D,px=w=>[(w.x+1)/2*innerWidth,(1-w.y)/2*innerHeight],skin=C(TRACKS[cur][3]);
const tags=[['#t0',label,1.7,.1],['#t1',reels,1.68,0],['#t2',back,1.95,-.1]].map(([s,o,x,y])=>[$(s),o,x,y]);

function frame(now){requestAnimationFrame(frame);if(document.hidden)return;
 /* скорость не зависит от частоты кадров */
 const fr=clamp((now-prevT)/16.7,.2,12),K=k=>1-(1-k)**fr;prevT=now;tune(fr);
 const t=calm?0:now/1000,step=layout(),p=P,on=!au.paused;mx+=(mouse.nx-mx)*K(.06);my+=(mouse.ny-my)*K(.06);
 if(ana&&on)ana.getByteFrequencyData(bins);else bins.fill(0);
 beat+=((bins[1]+bins[2])/510*(on?1:0)-beat)*K(.35);
 for(let i=0;i<EC;i++){const c=Math.abs(i-(EC-1)/2),b=Math.max(0,bins[Math.round(2*Math.exp(c*.34))]/255-.25)*1.33*(.72+c*.05),idle=.16+.1*Math.sin(t*1.6+i*.55);lev[i]+=((on?Math.max(.1,b*1.2):idle)-lev[i])*K(.3)}
 const S=spot($('#top .stage')),top=$('#top .stage').getBoundingClientRect().top,W=spot($('#deck')),dk=W.on&&!S.on;tape.visible=S.on||dk;
 if(!held){spin+=sv*fr;sv*=.94**fr;if(Math.abs(sv)<.01)spin+=(Math.round(spin/6.2832)*6.2832-spin)*K(.05)}
 jump*=.92**fr;flip*=.93**fr;
 const go=ss(.16,.3,p),e=dk?1:ss(.3,.42,p),ex=dk?0:ss(.56,.78,p),hs=mob?Math.min(1.1,vw*.2):1.62,ts=mob?Math.min(1,vw*.185):1.42,sway=calm?0:Math.sin(t*.5)*.25;
 const pop=1+beat*.035+Math.sin(jump*9)*.06*jump;
 if(dk){const k=Math.min(W.h/3,W.w/4.4);tape.position.set(W.x,W.y,0);tape.scale.setScalar(k*pop);tape.rotation.set(-.12+my*.12,sway+mx*.4+spin+(calm?0:flip*flip*6.2832),-.05)}
 else{tape.position.set(mix(0,mob?0:vw*.2,go)-ex*(mob?vw*.13:.7),S.y+mix(mob?.5:.8,mob?1.7:0,go)-ex*.5,0);tape.scale.setScalar(mix(hs,ts,go)*pop*(1-ex*(mob?.3:.1)));tape.rotation.set(mix(-.08,-.1,go)+my*.12-ex*.85,sway*(1-ex*.8)+mx*(.4-ex*.25)+go*6.2832+spin,mix(0,-.08,go)-ex*.12)}
 shellC.lerp(skin.set(TRACKS[cur][3]),K(.12));setSkin(e);
 back.position.z=-ex*1.35;front.position.z=ex*1.35;label.position.z=ex*2.5;
 /* катушки: плёнка перематывается вместе с треком */
 const pr=au.duration?au.currentTime/au.duration:0;ang-=on&&!calm?.045*fr:0;
 const ra=Math.sqrt(mix(.86,.44,pr)**2),rb=Math.sqrt(mix(.44,.86,pr)**2);rl.pack.scale.set(ra,ra,1);rr2.pack.scale.set(rb,rb,1);rl.spin.rotation.z=ang/ra*.7;rr2.spin.rotation.z=ang/rb*.7;
 tape.updateMatrixWorld(true);const lab=ss(.84,.92,p);
 for(const[el,o,x,y]of tags){v.set(x,y,.1).applyMatrix4(o.matrixWorld).project(cam);const c=px(v);el.style.opacity=S.on?lab:0;el.style.transform=`translate(${c[0]+4}px,${c[1]-top}px) translateY(-50%)`}
 {v.copy(tape.position);const c=px(v.project(cam)),w=3.9*tape.scale.x/U,h=2.5*tape.scale.x/U;tapeB.style.cssText=`width:${w}px;height:${h}px;transform:translate(${c[0]-w/2}px,${c[1]-top-h/2}px);display:${!dk&&(p>.33||p<.12)?'block':'none'}`}

 const A=spot($('#model'));mods.forEach((o,i)=>{o.s+=((i===lk?1:0)-o.s)*(calm?1:K(.14));o.visible=A.on&&o.s>.02;if(!o.visible)return;o.position.set(A.x,A.y,0);o.scale.setScalar(o.s*Math.min(A.h/3.9,A.w/3.9,1.7)*(1+beat*.05));o.rotation.set(.2+my*.15,-.35+Math.sin(t*.7)*.35+mx*.5+(1-o.s)*4,Math.sin(t*.9)*.06)});

 /* кубики */
 const D=spot($('#disc')),F=spot($('#eq')),pj=$('#projects').getBoundingClientRect();
 const mode=F.on&&F.y>-6.5?3:pj.top<innerHeight*.75&&pj.bottom>innerHeight*.35?2:p<.115?0:1;
 const idle=now-mouse.t>2500||mob,qx=idle?Math.sin(t*.7)*2:mouse.x,qy=idle?tape.position.y+Math.sin(t*.9+1)*1.1:mouse.y,hero=tape.scale.x,cy=Math.cos(tape.rotation.y),sy=Math.sin(tape.rotation.y),boom=ss(.1,.3,p),inTop=S.on&&p<.95,born=calm?1:clamp((now-t0)/1400);
 if(mode===1&&!inTop&&!alive){box.visible=false;R.render(scene,cam);return}box.visible=true;alive=0;
 for(let i=0;i<N;i++){const o=vox[i];let sc=0,rot=0,yaw=0,fl=0,col=o.base;v.copy(o.p);
  if(mode===0){if(o.c&&born>=o.q*.7){const g=hero*1.06,c=o.c;sc=st*g*.96;const cz=c[2]*2.1;v.set((c[0]*cy+cz*sy)*g,c[1]*g,(-c[0]*sy+cz*cy)*g).add(tape.position);yaw=tape.rotation.y;
    const dx=v.x-qx,dy=v.y-qy,dd=Math.hypot(dx,dy),Rr=.95*hero;if(v.z>-.2&&dd<Rr&&!calm){const m=(1-dd/Rr)**.6;v.x+=dx/(dd+.05)*m*1.1*hero;v.y+=dy/(dd+.05)*m*1.1*hero;v.z+=m*1.5;rot=m*2}}else if(o.c){v.copy(o.far);sc=.12;rot=5}}
  else if(mode===1){if(inTop){v.copy(o.d).multiplyScalar((boom*9+1.8)*(.5+o.q)).add(tape.position);v.y+=Math.sin(t+i)*.1;sc=.2*hero*(o.q<.09?1:1-ss(.2,.34,p));rot=2+t*.4;sc*=1-ss(.62,.78,p);if(p>.24&&(v.y>4||(mob?v.y<-1:v.x<vw*.03)))sc=0}}
  else if(mode===2){if(o.px>=0){const g=Math.min(D.w,D.h)/(Q+1),X=o.px%Q-15.5,Y=15.5-(o.px/Q|0),pc=pal[step][o.px];col=pc||o.base;const an=mx*.4+(calm?0:Math.sin(t*.5)*.12)-.12;let lz=pc?.up?g*(1.3+beat*2.500):0;
     v.set(D.x+X*g,D.y+Y*g,0);const dd=Math.hypot(v.x-mouse.x,v.y-mouse.y);if(!idle&&dd<g*4)lz+=(1-dd/(g*4))*g*4;
     v.set(D.x+X*g*Math.cos(an)+lz*Math.sin(an),D.y+Y*g,-X*g*Math.sin(an)+lz*Math.cos(an));sc=pc?g*.96:0;yaw=an;fl=step}}
  else if(o.eq>=0){/* эквалайзер под музыку */const g=Math.min(F.w/(EC+1),F.h/(ER+1)),cx=o.eq%EC,rw=o.eq/EC|0,X=cx-(EC-1)/2,an=mx*.35,up=rw===0||rw<lev[cx]*ER;col=eqC[rw];
     v.set(F.x+X*g*Math.cos(an),F.y+(rw-(ER-1)/2)*g,-X*g*Math.sin(an));sc=up?g*.9:0;yaw=an}
  const k=calm?1:K(o.sp*(mode===3?3:mode===2?1.4:1));o.p.lerp(v,k);o.s+=(sc-o.s)*Math.min(1,k*(mode===3?2:1.3));if(!sc&&o.s<.045)o.s=0;if(o.s)alive++;o.r+=(rot-o.r)*k;o.f+=(fl-o.f)*k;o.y+=(yaw-o.y)*Math.min(1,k*1.5);o.col.lerp(col,Math.min(1,k*1.4));
  dm.position.copy(o.p);dm.rotation.set(o.ax*o.r*.4+o.f*Math.PI,o.y+o.ay*o.r*.4,0);dm.scale.setScalar(Math.max(o.s,.0001));dm.updateMatrix();box.setMatrixAt(i,dm.matrix);box.setColorAt(i,o.col)}
 box.instanceMatrix.needsUpdate=true;box.instanceColor.needsUpdate=true;R.render(scene,cam)}
const t0=performance.now();$('#gl').dataset.ready=cells.length;requestAnimationFrame(frame)}

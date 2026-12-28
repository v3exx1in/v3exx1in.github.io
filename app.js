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
const PETS=['Пупуе!','Мрр','Ещё','Левее','Мяу!','Я занят, я кот'];
$('#steps').innerHTML=PROJECTS.map(m=>`<div><h3>${m[0]}</h3><p>${m[1]}</p>${m[2]?`<a class="btn" href="${m[2]}">Открыть</a>`:'<span class="soon">Скоро открою для всех</span>'}</div>`).join('');
$('#dots').innerHTML=PROJECTS.map(m=>`<button aria-label="${m[0]}"></button>`).join('');
const NP=PROJECTS.length;$$('#dots button').forEach((b,i)=>b.onclick=()=>{const e=$('#projects'),r=e.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-innerHeight)*(i+.5)/NP})});

/* Гардероб: порядок вариантов совпадает с моделями ниже */
const WARD=[['Шерсть',['Рыжий','Серый','Чёрный','Белый']],['Голова',['Цилиндр','Корона','Кепка','Колпак','Ничего']],['Лицо',['Усы','Очки','Ничего']],['Шея',['Бабочка','Шарф','Бубенчик','Ничего']]];
$('#opts').innerHTML=WARD.map(([n,o],i)=>`<fieldset><legend>${n}</legend><div>${o.map((t,k)=>`<label><input type="radio" name="w${i}" id="w${i}-${k}" value="${k}"><span>${t}</span></label>`).join('')}</div></fieldset>`).join('');
const load=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let look=[1,1,1,1],changed=0;
const parse=s=>{const m=/^#?cat-(\d)-(\d)-(\d)-(\d)$/.exec(s||'');if(!m)return null;const a=m.slice(1).map(Number);return a.every((v,i)=>v<WARD[i][1].length)?a:null};
const code=()=>'cat-'+look.join('-'),wear=a=>{look=a;a.forEach((v,i)=>$(`#w${i}-${v}`).checked=true);changed=1;save('cat',code())};
const fromHash=()=>{const a=parse(location.hash);if(a){wear(a);$('#dress').scrollIntoView()}};
wear(parse(location.hash)||parse(load('cat',''))||look);
$('#opts').addEventListener('change',()=>wear(look.map((_,i)=>+$(`[name=w${i}]:checked`).value)));
$('#opts').addEventListener('submit',e=>e.preventDefault());
$('#dice').onclick=()=>{let a;do a=WARD.map(w=>Math.floor(Math.random()*w[1].length));while(a.join()===look.join());wear(a)};
$('#share').onclick=async()=>{const url=location.origin+location.pathname+'#'+code(),b=$('#share'),say=t=>{b.textContent=t;setTimeout(()=>b.textContent='Отправить другу',2200)};
 try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'gomosapiens',text:'Смотри, какого кота я одел',url});else{await navigator.clipboard.writeText(url);say('Ссылка скопирована')}}
 catch(e){if(e.name!=='AbortError')say('Не вышло скопировать')}};
addEventListener('hashchange',fromHash);
let pats=+load('pats',0)||0;const word=n=>n%10>1&&n%10<5&&(n%100<10||n%100>20)?'раза':'раз';
const patted=()=>$('#pats').textContent=pats?`Вы погладили кота ${pats} ${word(pats)}`:'Кота ещё никто не погладил. Нажмите на него';patted();
const pat=()=>{pats++;save('pats',pats);patted()};

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const show=(el,o,dy=0)=>{el.style.opacity=o;el.style.visibility=o<.02?'hidden':'visible';el.style.transform=`translateY(${dy}px)`};
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
let pick=0;const links=$$('#list a'),setPick=i=>{pick=i;links.forEach((l,k)=>l.classList.toggle('on',k===i))};
links.forEach((l,i)=>['pointerenter','focus'].forEach(e=>l.addEventListener(e,()=>setPick(i))));setPick(0);

let P=0;
function layout(){P=prog($('#top'));const t=P;
 show($('#l0'),1-ss(.13,.21,t),-120*ss(.12,.22,t));
 show($('#l1'),ss(.27,.33,t)*(1-ss(.48,.54,t)),40*(1-ss(.27,.33,t)));show($('#l2'),ss(.57,.64,t),40*(1-ss(.57,.64,t)));
 const st=Math.min(NP-1,Math.floor(prog($('#projects'))*NP));$$('#steps div').forEach((d,i)=>d.classList.toggle('on',i===st));$$('#dots button').forEach((d,i)=>{d.classList.toggle('on',i===st);d.setAttribute('aria-current',i===st)});
 let tone='red';for(const s of $$('section'))if(s.getBoundingClientRect().top<innerHeight*.5)tone=s.dataset.tone;
 if(document.body.dataset.tone!==tone)document.body.dataset.tone=tone;return st}

let R=null;try{R=new THREE.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true})}catch(e){}
const ready=()=>document.documentElement.classList.add('ready');
/* сначала показываем текст, потом собираем 3D */
if(R)requestAnimationFrame(()=>setTimeout(()=>{try{start()}finally{ready();if(parse(location.hash))fromHash()}}));
else{ready();$('#pet').hidden=true;addEventListener('scroll',layout,{passive:true});layout()}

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


/* Поверхность по формуле (surface nets) */
function surf(f,b,n,col){
 const st=Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2])/n,D=[0,1,2].map(i=>Math.ceil((b[i+3]-b[i])/st)+1),[X,Y,Z]=D;
 const v=new Float32Array(X*Y*Z),id=new Int32Array(X*Y*Z).fill(-1),at=(i,j,k)=>i+X*(j+Y*k),pos=[],nor=[],cs=[],ix=[];
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)v[at(i,j,k)]=f(b[0]+i*st,b[1]+j*st,b[2]+k*st);
 const S=[1,X,X*Y];
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
  const o=at(i,j,k);let c=0,x=0,y=0,z=0;
  for(let a=0;a<3;a++){const p=(a+1)%3,q=(a+2)%3;for(let m=0;m<4;m++){const u=m&1,w=m>>1,e=o+u*S[p]+w*S[q],A=v[e],B=v[e+S[a]];
   if(A<0!==B<0){const t=A/(A-B),l=[0,0,0];l[a]=t;l[p]=u;l[q]=w;x+=l[0];y+=l[1];z+=l[2];c++}}}
  if(!c)continue;id[o]=pos.length/3;
  const px=b[0]+(i+x/c)*st,py=b[1]+(j+y/c)*st,pz=b[2]+(k+z/c)*st,h=st*.6;pos.push(px,py,pz);
  const N=new V3(f(px+h,py,pz)-f(px-h,py,pz),f(px,py+h,pz)-f(px,py-h,pz),f(px,py,pz+h)-f(px,py,pz-h)).normalize();nor.push(N.x,N.y,N.z);
  const q=col?col(px,py,pz):[1,1,1];cs.push(q[0],q[1],q[2])}
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const o=at(i,j,k);
  for(let a=0;a<3;a++){const A=v[o]<0,B=v[o+S[a]]<0;if(A===B)continue;const p=S[(a+1)%3],q=S[(a+2)%3],w=[id[o],id[o-p],id[o-p-q],id[o-q]];if(!A)w.reverse();
   ix.push(w[0],w[1],w[2],w[0],w[2],w[3])}}
 const g=new THREE.BufferGeometry();g.setIndex(ix);for(const[n,a]of[['position',pos],['normal',nor],['color',cs]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,3));return g}


const smin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)},smax=(a,b,k)=>-smin(-a,-b,k);

function rbox(w,h,d,r,n=3){const g=new THREE.BoxGeometry(w,h,d,n*2,n*2,n*2),p=g.attributes.position,N=g.attributes.normal,q=new V3,c=new V3,I=[w/2-r,h/2-r,d/2-r];
 for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);/* сгоняем сетку к углам */['x','y','z'].forEach((a,k)=>{const s=[w,h,d][k]/2,u=q[a]/s;q[a]=Math.sign(u)*(Math.abs(u)<.01?0:I[k]+(s-I[k])*(Math.abs(u)-1/n)/(1-1/n))});
  c.set(clamp(q.x,-I[0],I[0]),clamp(q.y,-I[1],I[1]),clamp(q.z,-I[2],I[2]));q.sub(c).normalize();N.setXYZ(i,q.x,q.y,q.z);q.multiplyScalar(r).add(c);p.setXYZ(i,q.x,q.y,q.z)}return g}


/* ---------- кот ---------- */
const ell=(x,y,z,a,b,c)=>(Math.sqrt((x/a)**2+(y/b)**2+(z/c)**2)-1)*Math.min(a,b,c);
const cap=(x,y,z,a,b,r0,r1)=>{const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],t=clamp(((x-a[0])*u+(y-a[1])*v+(z-a[2])*w)/(u*u+v*v+w*w));return Math.hypot(x-a[0]-u*t,y-a[1]-v*t,z-a[2]-w*t)-mix(r0,r1,t)};
const catF=(x,y,z)=>{const X=Math.abs(x);
 let d=smin(ell(x,y+.85,z,1.02,1.08,.9),ell(x,y-.62,z-.05,.98,.8,.8),.18);
 d=smin(d,smax(cap(X,y,z,[.52,1.05,0],[.72,1.72,0],.36,.05),Math.abs(z)-.16,.12),.12);
 d=smin(d,Math.hypot(X-.15,y-.42,z-.78)-.17,.1);
 d=smin(d,cap(X,y,z,[.42,-1.1,.62],[.4,-1.72,.86],.24,.25),.1);
 d=smin(d,ell(X-.72,y+1.7,z-.35,.38,.24,.5),.12);
 return smin(d,Math.min(cap(x,y,z,[.7,-1.6,-.5],[1.5,-1.55,-.25],.2,.19),cap(x,y,z,[1.5,-1.55,-.25],[1.68,-.75,-.1],.19,.14)),.14)};
let OR=C('#f08a2c'),DK=C('#c25710'),WH=C('#fff1e2');const PK=C('#ff9d8c'),tc=new THREE.Color();
const fur=(x,y,z)=>{const X=Math.abs(x);tc.copy(OR);
 const st=ss(.35,.75,Math.sin(y*9.5+X*2.2))*(ss(.45,.8,X)+ss(.3,-.2,z))+(y>.95?ss(.2,.7,Math.cos(x*15))*ss(.95,1.1,y)*ss(.5,.35,X):0);tc.lerp(DK,clamp(st)*.75);
 const b=Math.max(ss(.62,.4,Math.hypot(x*.95,(y+.75)*.62))*ss(.3,.6,z),ss(.46,.32,Math.hypot(x*.85,(y-.38)*1.3))*ss(.5,.7,z),ss(-1.45,-1.6,y)*ss(.5,.7,z)*ss(.85,.7,X));tc.lerp(WH,b);
 tc.lerp(PK,ss(.17,.1,Math.hypot((X-.62)*1.1-(y-1.35)*.25,(y-1.35)*.5))*ss(.08,.13,z));return[tc.r,tc.g,tc.b]};
const catG=surf(catF,[-1.4,-2.1,-1.2,2,2,1.4],92,fur);
const COATS=[['#f08a2c','#c25710','#fff1e2'],['#8d8f99','#5f616c','#e9e9ee'],['#2b2529','#171216','#4a4147'],['#fff4ea','#f1d9c8','#ffffff']],coatA=[catG.attributes.color];
let coatNow=0;const coat=i=>{if(i===coatNow)return;coatNow=i;if(!coatA[i]){[OR,DK,WH]=COATS[i].map(C);const p=catG.attributes.position,a=new Float32Array(p.count*3);for(let k=0;k<p.count;k++)a.set(fur(p.getX(k),p.getY(k),p.getZ(k)),k*3);coatA[i]=new THREE.BufferAttribute(a,3)}catG.setAttribute('color',coatA[i])};
const gloss=(c,o={})=>new THREE.MeshPhysicalMaterial({color:C(c),roughness:.28,clearcoat:1,clearcoatRoughness:.1,envMapIntensity:.65,...o});
const M={dark:gloss('#1d0609'),black:gloss('#14080a',{roughness:.12}),red:gloss('#e3202f'),cream:gloss('#ffe9dc'),cyan:gloss('#5fd6d8'),white:new THREE.MeshBasicMaterial({color:'#fff'}),pink:gloss('#ff7f86'),chrome:new THREE.MeshStandardMaterial({color:C('#ffe6e0'),metalness:1,roughness:.13})};
const mesh=(g,m,x=0,y=0,z=0,s=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.setScalar(s);return o},group=(...a)=>{const g=new THREE.Group();g.add(...a);return g};
const SP=new THREE.SphereGeometry(1,40,28),tube=(p,r,n=40)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new V3(...q))),n,r,14);
/* усы сужаются к концам */
const taper=(p,r)=>{const g=tube(p,r,50),c=new THREE.CatmullRomCurve3(p.map(q=>new V3(...q))),a=g.attributes.position,v=new V3;for(let i=0;i<=50;i++){const o=c.getPointAt(i/50),k=1-.93*(i/50)**1.3;for(let j=0;j<=14;j++){const n=i*15+j;v.fromBufferAttribute(a,n).sub(o).multiplyScalar(k).add(o);a.setXYZ(n,v.x,v.y,v.z)}}g.computeVertexNormals();return g};
const furM=gloss('#fff',{vertexColors:true,roughness:.4,clearcoat:.6}),cat=new THREE.Group(),body=mesh(catG,furM);
/* хвост виляет прямо в шейдере */
const wag={value:0};furM.onBeforeCompile=s=>{s.uniforms.wag=wag;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float wag;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat tl=smoothstep(-1.45,-.6,position.y)*smoothstep(1.15,1.4,position.x);transformed.x+=tl*wag;transformed.z+=tl*wag*.6;')};
const eyes=[-1,1].map(s=>{const e=group(mesh(SP,M.black,0,0,0,.2),mesh(SP,M.white,-.06,.08,.17,.05),mesh(SP,M.white,.05,-.05,.185,.022));e.position.set(s*.37,.72,.66);return e});
const nose=mesh(SP,M.pink,0,.52,.93,.075);nose.scale.set(.1,.07,.07);
const wh=[];for(const s of[-1,1])for(const k of[-1,0,1])wh.push(mesh(tube([[s*.3,.42+k*.05,.88],[s*.85,.42+k*.14,.8],[s*1.3,.36+k*.24,.6]],.011),M.cream));
const face=group(...eyes,nose,...wh);cat.add(body,face);
const hat=group(mesh(new THREE.LatheGeometry([[0,0],[.78,0],[.84,.03],[.8,.075],[.52,.08],[.47,.13],[.46,.6],[.51,1.02],[.47,1.07],[0,1.08]].map(p=>new THREE.Vector2(...p)),64),M.dark),mesh(new THREE.CylinderGeometry(.475,.485,.17,64),M.red,0,.2));
hat.rotation.z=-.08;
const must=group(...[-1,1].map(s=>mesh(taper([[0,.4,.98],[s*.3,.3,1.0],[s*.68,.33,.92],[s*1.0,.56,.76],[s*.96,.74,.72]],.085),M.dark)));
const bowS=[-1,1].map(s=>{const b=mesh(SP,M.red,s*.22,0,0);b.scale.set(.23,.17,.09);b.rotation.z=s*.35;return b}),bow=group(...bowS,mesh(rbox(.14,.16,.16,.05),M.red,0,0,.03));
/* остальной гардероб */
const gold=new THREE.MeshStandardMaterial({color:C('#ffc04a'),metalness:1,roughness:.2,side:2}),blueM=gloss('#2f6fe0');
const crown=group(mesh(new THREE.CylinderGeometry(.52,.47,.34,48,1,true),gold,0,.2),mesh(new THREE.TorusGeometry(.47,.045,12,48).rotateX(Math.PI/2),gold,0,.05));
for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,c=mesh(new THREE.ConeGeometry(.19,.4,4),gold,Math.sin(a)*.51,.54,Math.cos(a)*.51);c.rotation.y=a;c.scale.z=.25;crown.add(c,mesh(SP,i%2?M.red:M.cream,Math.sin(a)*.52,.77,Math.cos(a)*.52,.065),mesh(SP,i%2?M.cream:M.red,Math.sin(a)*.51,.2,Math.cos(a)*.51,.05))}
const capH=group(mesh(new THREE.SphereGeometry(.62,40,20,0,Math.PI*2,0,Math.PI/2),M.red,0,-.06),mesh(SP,M.cream,0,.56,0,.07)),vis=mesh(SP,M.dark,0,-.02,.62);vis.scale.set(.5,.05,.48);vis.rotation.x=.12;capH.add(vis);
const party=group(mesh(new THREE.ConeGeometry(.46,1.15,48),blueM,0,.55),mesh(SP,M.cream,0,1.15,0,.15));for(let i=0;i<14;i++){const y=.12+i*.065,q=.46*(1-(y+.025)/1.15)+.012,a=i*2.4;party.add(mesh(SP,i%2?M.red:M.cream,Math.sin(a)*q,y,Math.cos(a)*q,.055))}
const lens=[-1,1].map(s=>{const m=mesh(SP,M.black,s*.38,.72,.86);m.scale.set(.3,.23,.09);m.rotation.y=s*.28;return m}),shades=group(...lens,mesh(tube([[-.14,.78,.93],[0,.82,.96],[.14,.78,.93]],.035),M.black),...[-1,1].map(s=>mesh(tube([[s*.64,.78,.8],[s*.93,.78,.45],[s*.99,.76,.05]],.035),M.black)));
const ring=(R0,r,m)=>{const o=mesh(new THREE.TorusGeometry(R0,r,16,64).rotateX(Math.PI/2),m,0,-.1,.02);o.scale.z=.93;return o};
const end=mesh(rbox(.3,.85,.13,.06),M.red,.32,-.5,.93);end.rotation.set(-.12,.2,.12);const scarf=group(ring(.76,.17,M.red),end,...[0,1].map(k=>{const b=mesh(rbox(.32,.08,.15,.03),M.cream,.36-k*.0+k*.02,-.62-k*.16,.96+k*.02);b.rotation.set(-.12,.2,.12);return b}));
const bell=group(ring(.78,.07,M.red),mesh(SP,gold,0,-.24,.86,.17),mesh(SP,M.black,0,-.31,1.0,.04));
hat.rotation.z=-.08;const HEAD=[hat,crown,capH,party],FACE=[must,shades],NECK=[bow,scarf,bell],extra=[crown,capH,party,shades,scarf,bell];
cat.add(...HEAD,...FACE,...NECK);scene.add(cat);
let drop=0;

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
const st=.185,cells=[],In=(x,y,z)=>catF(x*st,y*st,z*st)<.03;
for(let y=-11;y<=11;y++)for(let x=-8;x<=10;x++)for(let z=-7;z<=8;z++)if(In(x,y,z)&&!(In(x+1,y,z)&&In(x-1,y,z)&&In(x,y+1,z)&&In(x,y-1,z)&&In(x,y,z+1)&&In(x,y,z-1)))cells.push([x*st,y*st,z*st]);
const Q=32,N=Math.max(Q*Q,cells.length);
const pal=PIXELS.map(([bg,h])=>Array.from({length:Q*Q},(_,i)=>{const s=h.slice(i*6,i*6+6);if(s[0]==='.')return null;const c=C('#'+s);c.up='#'+s===bg?0:1;return c}));
const ART=['.##........##.','.###......###.','.############.','##############','###o######o###','###o######o###','######pp######','###o##oo##o###','####oo##oo####','.############.','..##########..'],art=[];
ART.forEach((r,y)=>[...r].forEach((c,x)=>c!=='.'&&art.push([x-6.5,5-y,c])));const artC={'#':C('#f08a2c'),o:C('#22070a'),p:C('#ff7f86'),w:C('#fff1e2')};
const box=new THREE.InstancedMesh(rbox(1,1,1,.16,2),new THREE.MeshPhysicalMaterial({roughness:.35,clearcoat:.6,envMapIntensity:.5}),N);box.frustumCulled=false;scene.add(box);
const cA=C('#ffe9dc'),cB=C('#ff4a48');
const order=[...Array(N).keys()].sort(()=>rnd()-.5);
const vox=order.map((q,i)=>{const c=cells[i],d=(c?new V3(c[0],c[1],c[2]*1.2+.2):new V3(rnd()-.5,rnd()-.5,rnd()-.5)).normalize(),far=new V3((rnd()-.5)*24,(rnd()-.5)*16,(rnd()-.5)*9);box.setColorAt(i,cA);
 return{c,d,far,p:far.clone(),col:cA.clone(),base:rnd()<.3?cB:cA,q:rnd(),px:q<Q*Q?q:-1,art:art[q],s:0,r:6,f:0,y:0,ax:rnd()*6,ay:rnd()*6,sp:.07+rnd()*.07}});

let U,vw,mob;const resize=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,w<820?1.6:1.75));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();U=10/h;vw=w*U;mob=w<=820};addEventListener('resize',resize);resize();
const spot=el=>{const r=el.getBoundingClientRect();return{x:(r.left+r.width/2-innerWidth/2)*U,y:(innerHeight/2-r.top-r.height/2)*U,w:r.width*U,h:r.height*U,on:r.bottom>-80&&r.top<innerHeight+80}};
const mouse={x:0,y:0,t:-9e9,nx:0,ny:0};
for(const n of['pointermove','pointerdown'])addEventListener(n,e=>{mouse.x=(e.clientX-innerWidth/2)*U;mouse.y=(innerHeight/2-e.clientY)*U;mouse.t=performance.now();mouse.nx=e.clientX/innerWidth*2-1;mouse.ny=e.clientY/innerHeight*2-1},{passive:true});

/* погладить */
let jump=0,pets=0,sayT,ac;const petB=$('#pet'),sayB=$('#say');
/* звук кота: замените pupue.mp3, чтобы поменять */
let buf=null,src=null;const raw=fetch('pupue.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(()=>null);
const voice=async()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
 if(!buf){const a=await raw;if(!a)return;buf=buf||await ac.decodeAudioData(a.slice(0))}
 src?.stop();src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start(0,.15);$('#gl').dataset.played=(+$('#gl').dataset.played||0)+1}catch(e){}};
let spin=0,sv=0,held=false,moved=false;
for(const el of[petB,$('#wear')]){let x0=0;
 el.addEventListener('pointerdown',e=>{held=true;moved=false;x0=e.clientX;sv=0;el.setPointerCapture(e.pointerId)});
 el.addEventListener('pointermove',e=>{if(!held)return;const d=(e.clientX-x0)*.012;x0=e.clientX;if(Math.abs(d)>.03)moved=true;spin+=d;sv=d});
 for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>held=false)}
$('#wear').onclick=()=>{if(moved){moved=false;return}jump=1;voice();pat()};
petB.onclick=()=>{if(moved){moved=false;return}jump=1;pat();voice();sayB.textContent=PETS[pets++%PETS.length];sayB.style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>sayB.style.opacity=0,1300)};
let hopF=0;$('#face').onclick=()=>{hopF=1;voice();pat()};
let alive=1,mx=0,my=0;const v=new V3,dm=new THREE.Object3D,px=w=>[(w.x+1)/2*innerWidth,(1-w.y)/2*innerHeight];
const tags=[['#t0',.55,2.3],['#t1',1.02,.6],['#t2',.42,-.12]].map(([s,x,y])=>[$(s),x,y]);

/* если устройство не успевает, снижаем чёткость, а не плавность */
let slow=0,frames=0,q=1;const tune=fr=>{if(++frames<30)return;slow=slow*.96+(fr>1.7?.04:0);if(slow>.5&&q>.5){q*=.8;slow=0;frames=0;R.setPixelRatio(Math.max(.7,Math.min(devicePixelRatio,1.75)*q));R.setSize(innerWidth,innerHeight,false)}};
let prev=0;
function frame(now){requestAnimationFrame(frame);if(document.hidden)return;
 /* скорость не зависит от частоты кадров */
 const fr=clamp((now-prev)/16.7,.2,12),K=k=>1-(1-k)**fr;prev=now;tune(fr);
 const t=calm?0:now/1000,step=layout(),p=P;mx+=(mouse.nx-mx)*K(.06);my+=(mouse.ny-my)*K(.06);
 const S=spot($('#top .stage')),top=$('#top .stage').getBoundingClientRect().top;const W=spot($('#wear')),dr=W.on&&!S.on;cat.visible=S.on||dr;
 if(!held){spin+=sv*fr;sv*=.94**fr;if(Math.abs(sv)<.01)spin+=(Math.round(spin/6.2832)*6.2832-spin)*K(.05)}wag.value=calm?0:Math.sin(t*2.6)*.16+Math.sin(jump*20)*.2*jump;
 const go=ss(.16,.3,p),e=dr?1:ss(.3,.42,p),hs=mob?Math.min(1.1,vw*.215):1.5,ts=mob?Math.min(1.1,vw*.215):1.55;jump*=.93**fr;hopF*=.93**fr;
 cat.position.set(mix(0,mob?0:vw*.2,go),S.y+mix(mob?.1:.55,mob?1:-.5,go)+(calm?0:Math.sin(jump*Math.PI)*.5),0);cat.scale.setScalar(mix(hs,ts,go));cat.scale.y*=1+Math.sin(jump*9)*.07*jump;
 cat.rotation.set(my*.1,(calm?0:Math.sin(t*.5)*.25)+mx*.4+go*Math.PI*2,0);
 cat.rotation.y+=spin;
 if(dr){const k=Math.min(W.h/5,W.w/4.1);cat.position.set(W.x-.1*k,W.y-.25*k+(calm?0:Math.sin(jump*Math.PI)*.5),0);cat.scale.set(k,k*(1+Math.sin(jump*9)*.07*jump),k);cat.rotation.y=(calm?0:Math.sin(t*.5)*.25)+mx*.4+spin}
 coat(dr?look[0]:0);
 /* хром -> рыжий */
 furM.metalness=1-e;furM.roughness=mix(.13,.4,e);furM.clearcoat=e*.6;furM.envMapIntensity=mix(1.1,.6,e);const vc=e>0;if(furM.vertexColors!==vc){furM.vertexColors=vc;furM.needsUpdate=true}furM.color.set(vc?'#fff':'#ffe6e0');
 face.visible=e>0;const bl=!calm&&t%3.6<.12?.12:1;eyes.forEach(o=>{o.scale.set(Math.max(.01,e),Math.max(.01,e*bl),Math.max(.01,e));o.rotation.set(my*.35,mx*.45,0)});nose.scale.set(.1*e+.001,.07*e+.001,.07*e+.001);wh.forEach(w=>w.visible=e>.8);
 /* наряд */
 const a=ss(.56,.7,p),b=ss(.64,.78,p),c=ss(.72,.85,p);hat.visible=a>0;hat.position.set(0,1.32+(1-a)*5,.02);hat.rotation.y=(1-a)*9;
 must.visible=b>0;must.position.set((1-b)*4,0,(1-b)*2);must.rotation.z=(1-b)*7;bow.visible=c>0;bow.position.set(-(1-c)*5,-.12,.9+(1-c)*2);bow.rotation.z=(1-c)*-8;
 if(changed){changed=0;drop=1;if(dr)jump=.5}drop*=.88**fr;extra.forEach(o=>o.visible=false);
 if(dr){[HEAD,FACE,NECK].forEach((L,n)=>L.forEach((o,i)=>o.visible=look[n+1]===i));HEAD.forEach(o=>o.position.set(0,1.32+(calm?0:drop*2.5),.02));hat.rotation.y=0;must.position.set(0,0,0);must.rotation.z=0;bow.position.set(0,-.12,.9);bow.rotation.z=0}
 cat.updateMatrixWorld(true);const lab=ss(.86,.92,p);
 for(const[el,x,y]of tags){v.set(0,y,.3).applyMatrix4(cat.matrixWorld);v.x=cat.position.x+x*cat.scale.x+.1;v.project(cam);const q=px(v);el.style.opacity=S.on?lab:0;el.style.transform=`translate(${q[0]}px,${q[1]-top}px) translateY(-50%)`}
 {v.copy(cat.position);const q=px(v.project(cam)),w=2.3*cat.scale.x/U,h=3.8*cat.scale.x/U;petB.style.cssText=`width:${w}px;height:${h}px;transform:translate(${q[0]-w/2}px,${q[1]-top-h/2}px);display:${p>.33||p<.12?'block':'none'}`;sayB.style.transform=`translate(${Math.min(innerWidth-190,q[0]+w*.2)}px,${Math.max(70,q[1]-h*.5)}px)`}

 /* модели ссылок */
 const A=spot($('#model'));mods.forEach((o,i)=>{o.s+=((i===pick?1:0)-o.s)*(calm?1:K(.14));o.visible=A.on&&o.s>.02;if(!o.visible)return;o.position.set(A.x,A.y,0);o.scale.setScalar(o.s*Math.min(A.h/3.9,A.w/3.9,1.7));o.rotation.set(.2+my*.15,-.35+Math.sin(t*.7)*.35+mx*.5+(1-o.s)*4,Math.sin(t*.9)*.06)});

 /* кубики */
 const D=spot($('#disc')),F=spot($('#face')),pr=$('#projects').getBoundingClientRect();
 const mode=F.on&&F.y>-6.5?3:pr.top<innerHeight*.75&&pr.bottom>innerHeight*.35?2:p<.115?0:1;
 const idle=now-mouse.t>2500||mob,qx=idle?Math.sin(t*.7)*1.4:mouse.x,qy=idle?cat.position.y+Math.sin(t*.9+1)*1.7:mouse.y,hero=cat.scale.x,cy=Math.cos(cat.rotation.y),sy=Math.sin(cat.rotation.y),boom=ss(.1,.3,p),inTop=S.on&&p<.95,born=calm?1:clamp((now-t0)/1400);
 if(mode===1&&!inTop&&!alive){box.visible=false;R.render(scene,cam);return}box.visible=true;alive=0;
 for(let i=0;i<N;i++){const o=vox[i];let sc=0,rot=0,yaw=0,flip=0,col=o.base;v.copy(o.p);
  if(mode===0){if(o.c&&born>=o.q*.7){const g=hero*1.12,q=o.c;sc=st*g*.96;v.set((q[0]*cy+q[2]*sy)*g,q[1]*g,(-q[0]*sy+q[2]*cy)*g).add(cat.position);yaw=cat.rotation.y;
    const dx=v.x-qx,dy=v.y-qy,dd=Math.hypot(dx,dy),Rr=1.25*hero;if(v.z>-.2&&dd<Rr&&!calm){const m=(1-dd/Rr)**.6;v.x+=dx/(dd+.05)*m*1.3*hero;v.y+=dy/(dd+.05)*m*1.3*hero;v.z+=m*1.5;rot=m*2}}else if(o.c){v.copy(o.far);sc=.12;rot=5}}
  else if(mode===1){if(inTop){v.copy(o.d).multiplyScalar((boom*9+1.8)*(.5+o.q)).add(cat.position);v.y+=Math.sin(t+i)*.1;sc=.2*hero*(o.q<.09?1:1-ss(.2,.34,p));sc*=1-ss(.62,.78,p);rot=2+t*.4;if(p>.24&&(v.y>4||(mob?v.y<-1:v.x<vw*.03)))sc=0}}
  else if(mode===2){if(o.px>=0){const g=Math.min(D.w,D.h)/(Q+1),X=o.px%Q-15.5,Y=15.5-(o.px/Q|0);const pc=pal[step][o.px];col=pc||o.base;const an=mx*.4+(calm?0:Math.sin(t*.5)*.12)-.12;let lz=pc?.up?g*1.3:0;
     v.set(D.x+X*g,D.y+Y*g,0);const dd=Math.hypot(v.x-mouse.x,v.y-mouse.y);if(!idle&&dd<g*4)lz+=(1-dd/(g*4))*g*4;
     v.set(D.x+X*g*Math.cos(an)+lz*Math.sin(an),D.y+Y*g,-X*g*Math.sin(an)+lz*Math.cos(an));sc=pc?g*.96:0;yaw=an;flip=step}}
  else if(o.art){const g=Math.min(F.w/15,F.h/12.5),[X,Y,k]=o.art,an=mx*.5+(calm?0:Math.sin(t*.8)*.2),lz=(k==='#'?0:g*.6)+(1-Math.hypot(X/8,Y/7))*g*1.5;col=artC[k];const Yh=Y+(calm?0:Math.abs(Math.sin(t*2))*.35+Math.sin(hopF*Math.PI)*1.6);
     v.set(F.x+X*g*Math.cos(an)+lz*Math.sin(an),F.y+Yh*g,-X*g*Math.sin(an)+lz*Math.cos(an));sc=g*.94;yaw=an}
  const k=calm?1:K(o.sp*(mode>1?1.4:1));o.p.lerp(v,k);o.s+=(sc-o.s)*Math.min(1,k*1.3);if(!sc&&o.s<.045)o.s=0;if(o.s)alive++;o.r+=(rot-o.r)*k;o.f+=(flip-o.f)*k;o.y+=(yaw-o.y)*Math.min(1,k*1.5);o.col.lerp(col,Math.min(1,k*1.4));
  dm.position.copy(o.p);dm.rotation.set(o.ax*o.r*.4+o.f*Math.PI,o.y+o.ay*o.r*.4,0);dm.scale.setScalar(Math.max(o.s,.0001));dm.updateMatrix();box.setMatrixAt(i,dm.matrix);box.setColorAt(i,o.col)}
 box.instanceMatrix.needsUpdate=true;box.instanceColor.needsUpdate=true;R.render(scene,cam)}
const t0=performance.now();$('#gl').dataset.ready=cells.length;requestAnimationFrame(frame)}

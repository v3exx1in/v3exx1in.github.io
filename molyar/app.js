const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

/* ---------- Содержимое: меняйте тексты и цены здесь ---------- */
const SERVICES=[
 ['Имплантация',650,'Имплант, абатмент и временная коронка','implant'],
 ['Брекеты',900,'Металлические или керамические, с расчётом прикуса','brace'],
 ['Отбеливание',180,'Одно посещение, около часа','incisor'],
 ['Коронки и виниры',240,'Подбираем цвет под соседние зубы','crown'],
 ['Лечение кариеса',60,'Чистим, пломбируем и полируем за один приём','filling'],
 ['Чистка',70,'Ультразвук, полировка и защита эмали','clean'],
 ['Удаление зуба',45,'С анестезией и памяткой на первые дни','molar'],
 ['Детский приём',40,'Знакомимся с креслом, считаем зубы, лечим без спешки','kid']];
const DOCTORS=[['Вера Ланская','Хирург-имплантолог','implant'],['Тимур Асеев','Ортодонт','brace'],['Нина Крылова','Терапевт','filling'],['Олег Савин','Ортопед','crown']];
const STEPS=[['Осмотр и снимок','Смотрим зубы, делаем снимок и сразу показываем его на экране.'],['План и смета','Расписываем этапы, сроки и цену каждого. Решаете вы.'],['Лечение','Начинаем с того, что болит. Остальное можно отложить.'],['Контроль','Зовём на проверку через полгода и напоминаем заранее.']];

$('#list').innerHTML=SERVICES.map((s,i)=>`<li><label data-i="${i}"><input type="checkbox" id="s${i}"><span>${s[0]}</span><span>от ${s[1]} $</span><small>${s[2]}</small></label></li>`).join('');
$('#srv').innerHTML=['Консультация',...SERVICES.map(s=>s[0]),'Несколько услуг'].map(s=>`<option>${s}</option>`).join('');
$('#docs').innerHTML=DOCTORS.map(d=>`<article><div data-m="${d[2]}"></div><h3>${d[0]}</h3><p>${d[1]}</p></article>`).join('');
$('#steps').innerHTML=STEPS.map(s=>`<div><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('');

let pick=0;
const setPick=i=>{pick=i;$$('#list label').forEach((l,k)=>l.classList.toggle('on',k===i))};
const total=()=>{const on=SERVICES.filter((s,i)=>$('#s'+i).checked);
 $('#sumt').textContent=on.length?`Выбрано: ${on.length}, от ${on.reduce((a,s)=>a+s[1],0)} $`:'Отметьте услуги, чтобы посчитать смету';
 return on};
$$('#list label').forEach((l,i)=>{l.addEventListener('pointerenter',()=>setPick(i));l.addEventListener('focusin',()=>setPick(i));
 l.addEventListener('change',()=>{setPick(i);const on=total();$('#srv').value=on.length>1?'Несколько услуг':on.length?on[0][0]:'Консультация'})});
setPick(0);total();
$('#form').addEventListener('submit',e=>{e.preventDefault();
 /* Здесь подключается отправка заявки: fetch на ваш сервер, CRM или Telegram-бот */
 $('#ok').textContent='Форма работает, но пока это демо: заявка никуда не отправлена.'});

/* ---------- 3D ---------- */
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const show=(el,o,dy=0)=>{el.style.opacity=o;el.style.visibility=o<.02?'hidden':'visible';el.style.transform=`translateY(${dy}px)`};
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};

/* Текст и цвет фона по скроллу: работает и без WebGL */
const P={top:0,jaw:0,visit:0};
function layout(){
 P.top=prog($('#top'));P.jaw=prog($('#jaw'));P.visit=prog($('#visit'));
 const t=P.top,j=P.jaw;
 show($('#l0'),1-ss(.13,.21,t),-120*ss(.12,.22,t));
 show($('#l1'),ss(.27,.33,t)*(1-ss(.45,.5,t)),40*(1-ss(.27,.33,t)));
 show($('#l2'),ss(.53,.6,t),40*(1-ss(.53,.6,t)));
 show($('#j0'),1-ss(.36,.41,j));show($('#j1'),ss(.42,.47,j)*(1-ss(.64,.69,j)));show($('#j2'),ss(.7,.75,j));
 const st=Math.min(3,Math.floor(P.visit*4));$$('#steps div').forEach((d,i)=>d.classList.toggle('on',i===st));
 let tone='blue';for(const s of $$('section'))if(s.getBoundingClientRect().top<innerHeight*.5)tone=s.dataset.tone;
 if(document.body.dataset.tone!==tone)document.body.dataset.tone=tone;
 return st}

let R=null;
try{R=new THREE.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true})}catch(e){}
if(!R){const f=()=>layout();addEventListener('scroll',f,{passive:true});f()}
else start();

function start(){
THREE.ColorManagement.legacyMode=false;
R.outputEncoding=THREE.sRGBEncoding;
const V3=THREE.Vector3,C=h=>new THREE.Color(h),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,80);
const DIST=5/Math.tan(Math.PI/12);cam.position.z=DIST;

/* Студийный свет для отражений */
{const s=new THREE.Scene();s.background=C('#8f9cd0');
 const p=(c,k,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 p('#ffffff',5,-4,6,5,6,3);p('#ffffff',3,7,2,3,2,8);p('#ff8fc2',2.2,-8,-1,1,2,7);p('#0a1258',1,0,-7,2,14,7);p('#0a1258',1,3,1,9,2.500,9);p('#ffffff',2,0,3,-8,10,2);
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
/* Коронка: y = -h/2 у десны, +h/2 жующий край */
const crownF=(w,h,d,edge,cusp)=>(x,y,z)=>{const t=clamp(y/h+.5),W=w*(.74+.26*Math.sin(clamp(t*1.25)*Math.PI/2)),Q=d*(.86+.14*Math.sin(t*Math.PI))*(1-edge*t*Math.sqrt(t));
 const r=((Math.abs(x)/W)**2.7+(Math.abs(z)/Q)**2.7)**(1/2.7);
 const top=h/2+cusp*(Math.cos(x/w*3.500)*-.8+Math.cos(z/d*3.500)*-.7);
 return smax((r-1)*Math.min(W,Q)*.9,smax(y-top,-y-h/2,.05),.2)};
const root=(s,z0)=>{return(x,y,z)=>{const q=clamp((-.2-y)/2.150),cx=s*(.42+.3*Math.sin(q*2.4)*.7),r=mix(.42,.1,q**.9);const dy=y<-2.35?y+2.35:0;return(Math.hypot(x-cx,(z-z0)*1.05,dy)-r)*.85}};
const r1=root(-1,.05),r2=root(1,-.05),cM=crownF(.98,1.35,.84,.05,.1);
const molarF=(x,y,z)=>smin(cM(x,y-.55,z),Math.max(smin(r1(x,y,z),r2(x,y,z),.22),y-.3),.22);
const enamel=(x,y)=>{const t=ss(-.35,.15,y),u=ss(-1.300,-2.4,y);const a=[mix(1,1,t),mix(.76,.97,t),mix(.62,.93,t)];return[a[0],mix(a[1],.5,u),mix(a[2],.56,u)]};
const MB=[-1.3,-2.6,-1.1,1.3,1.6,1.1],CUT=.0;
const G={molar:surf(molarF,MB,74,enamel),
 top:surf((x,y,z)=>smax(molarF(x,y,z),CUT+.06*Math.cos(x*3)-y,.05),MB,74,()=>[1,.965,.92]),
 bottom:surf((x,y,z)=>smax(molarF(x,y,z),y-CUT-.06*Math.cos(x*3),.05),MB,74,enamel)};
const tooth=(w,h,d,e,c)=>surf(crownF(w,h,d,e,c),[-w-.2,-h/2-.2,-d-.2,w+.2,h/2+.25,d+.2],30,(x,y)=>{const t=ss(-h/2,-h/6,y);return[1,mix(.82,1,t),mix(.76,1,t)]});
G.inc=tooth(.34,1.080,.27,.62,0);G.lat=tooth(.275,.98,.25,.6,0);G.can=surf((x,y,z)=>smax(crownF(.3,1.2,.3,.5,0)(x,y,z),(y-.56+Math.abs(x)*.75)*.8,.12),[-.5,-.8,-.5,.5,.85,.5],30,(x,y)=>{const t=ss(-.6,-.2,y);return[1,mix(.8,1,t),mix(.74,1,t)]});
G.pre=tooth(.29,.86,.36,.1,.06);G.mol=tooth(.43,.8,.43,.05,.06);

function rbox(w,h,d,r,n=3){const g=new THREE.BoxGeometry(w,h,d,n*2,n*2,n*2),p=g.attributes.position,N=g.attributes.normal,q=new V3,c=new V3,I=[w/2-r,h/2-r,d/2-r];
 for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);/* сгоняем сетку к углам */['x','y','z'].forEach((a,k)=>{const s=[w,h,d][k]/2,u=q[a]/s;q[a]=Math.sign(u)*(Math.abs(u)<.01?0:I[k]+(s-I[k])*(Math.abs(u)-1/n)/(1-1/n))});
  c.set(clamp(q.x,-I[0],I[0]),clamp(q.y,-I[1],I[1]),clamp(q.z,-I[2],I[2]));q.sub(c).normalize();N.setXYZ(i,q.x,q.y,q.z);q.multiplyScalar(r).add(c);p.setXYZ(i,q.x,q.y,q.z)}return g}

function screw(){const A=56,H=260,L=2.500,pos=[],ix=[];
 for(let j=0;j<=H;j++)for(let i=0;i<=A;i++){const t=j/H,a=i/A*Math.PI*2,y=-L*t,u=((t*9+i/A)%1+1)%1,rg=Math.min(1,(1-Math.abs(u*2-1))*1.7),amp=ss(.03,.1,t)*(1-ss(.94,1,t));
  const r=(mix(.46,.27,t**1.500)+.13*rg*amp)*(t>.96?Math.sqrt(Math.max(0,1-((t-.96)/.04)**2)):1);pos.push(Math.cos(a)*r,y,Math.sin(a)*r)}
 for(let j=0;j<H;j++)for(let i=0;i<A;i++){const o=j*(A+1)+i;ix.push(o,o+1,o+A+1,o+1,o+A+2,o+A+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g}
G.screw=screw();
G.abut=new THREE.LatheGeometry([[0,.62],[.2,.62],[.24,.58],[.3,.12],[.44,.04],[.46,0]].reverse().map(p=>new THREE.Vector2(...p)),48);

const M={chrome:new THREE.MeshStandardMaterial({color:C('#dfe4f2'),metalness:1,roughness:.13,envMapIntensity:1.1}),
 enamel:()=>new THREE.MeshPhysicalMaterial({color:C('#fff'),vertexColors:true,roughness:.32,clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:.62}),
 pink:new THREE.MeshPhysicalMaterial({color:C('#ff6fae'),roughness:.3,clearcoat:1,envMapIntensity:.6}),
 blue:new THREE.MeshPhysicalMaterial({color:C('#2440f5'),roughness:.3,clearcoat:1,envMapIntensity:.6})};
const EN=M.enamel(),mesh=(g,m,x=0,y=0,z=0,s=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.setScalar(s);return o};
const group=(...a)=>{const g=new THREE.Group();g.add(...a);return g};
const GB={base:rbox(.3,.34,.1,.04,2),wing:rbox(.1,.12,.12,.03,2)};
const bracket=()=>group(mesh(GB.base,M.chrome),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>mesh(GB.wing,M.chrome,a*.09,b*.11,.08)));

/* Модели для услуг и врачей, высота примерно 3 */
const wire=(w,z)=>{const m=mesh(new THREE.CylinderGeometry(.03,.03,w,12),M.chrome,0,0,z);m.rotation.z=Math.PI/2;return m};
const MODELS={
 implant:()=>group(mesh(G.top,EN,0,.75,0,.8),mesh(G.abut,M.chrome,0,.1,0,.9),mesh(G.screw,M.chrome,0,.08,0,.75)),
 brace:()=>{const g=group(...[-1,0,1].map(i=>mesh(i?G.lat:G.inc,EN,i*1.17,0,-Math.abs(i)*.2,2)),wire(3.6,.72));[-1,0,1].forEach(i=>{const b=bracket();b.scale.setScalar(1.5);b.position.set(i*1.17,0,.6-Math.abs(i)*.12);g.add(b)});return g},
 incisor:()=>mesh(G.inc,EN,0,0,0,2.7),
 crown:()=>group(mesh(G.top,EN,0,.35,0,1.05),mesh(G.abut,M.chrome,0,-1.050,0,1.7)),
 filling:()=>{const m=group(mesh(G.molar,EN,0,.4,0,.85));const f=mesh(new THREE.SphereGeometry(.42,32,20),M.pink,0,1.42,.1);f.scale.set(1,.45,.9);m.add(f);return m},
 clean:()=>{const g=group(mesh(G.molar,EN,0,.4,0,.8)),b=rbox(.22,.22,.22,.05,2);for(let i=0;i<16;i++){const a=i*2.4,m=mesh(b,i%3?M.pink:M.blue,Math.cos(a)*1.4,(i-8)*.17,Math.sin(a)*1.300);m.rotation.set(a,a*2,0);g.add(m)}return g},
 molar:()=>mesh(G.molar,EN,0,.4,0,.85),
 kid:()=>{const g=group(mesh(G.mol,EN,0,0,0,2.7)),e=new THREE.SphereGeometry(.13,20,14);g.add(mesh(e,M.blue,-.4,.25,1.05),mesh(e,M.blue,.4,.25,1.05));
  const s=mesh(new THREE.TorusGeometry(.3,.065,12,28,Math.PI),M.pink,0,-.08,1.1);s.rotation.z=Math.PI;g.add(s);return g}};
const put=k=>{const g=group(MODELS[k]());scene.add(g);g.visible=false;return g};
const serv=SERVICES.map(s=>({o:put(s[3]),s:0,el:$('#model')})),docs=$$('#docs [data-m]').map(el=>({o:put(el.dataset.m),el}));

/* Главный зуб: хром -> эмаль -> имплант */
const heroMat=M.enamel(),chromeC=C('#dfe4f2'),white=C('#fff');
const H=new THREE.Group(),whole=mesh(G.molar,heroMat),cr=mesh(G.top,heroMat),rt=mesh(G.bottom,heroMat),im=group(mesh(G.abut,M.chrome),mesh(G.screw,M.chrome));
H.add(whole,cr,rt,im);scene.add(H);

/* Челюсть */
const uni={sweep:{value:-9}},jawMat=M.enamel();
jawMat.onBeforeCompile=s=>{s.uniforms.sweep=uni.sweep;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vWx;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWx=(modelMatrix*vec4(position,1.)).x;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWx;uniform float sweep;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.,.985,.96),vec3(1.,.66,.16),smoothstep(-.12,.12,vWx-sweep));')};
const J=new THREE.Group(),teeth=[];scene.add(J);
const wires=[0,1].map(()=>{const m=mesh(new THREE.BufferGeometry(),M.chrome);J.add(m);return m});
const bar=mesh(rbox(.05,5,.05,.02,2),M.blue);scene.add(bar);
{const kinds=[['inc',.7],['lat',.57],['can',.6],['pre',.58],['pre',.58],['mol',.86],['mol',.86]],A=2.45,B=3.1;
 for(const up of[1,0])for(const sd of[-1,1]){let want=0,arc=0,th=0;
  for(const[k,w0]of kinds){const w=w0*(up?1:.93);want+=w/2;while(arc<want){th+=.002;arc+=.002*Math.hypot(A*Math.cos(th),B*Math.sin(th))}want+=w/2;
   const a=sd*th,s=up?1:.93,o=new THREE.Group(),t=mesh(G[k],jawMat,0,0,0,s);if(up)t.rotation.z=Math.PI;const b=bracket();o.add(t,b);J.add(o);
   const nx=Math.sin(a)/A,nz=Math.cos(a)/B;
   teeth.push({o,b,up,x:A*s*Math.sin(a),z:B*s*Math.cos(a)-1.4,y:up?.56:-.5,ry:Math.atan2(nx,nz),dz:(k==='mol'?.43:k==='pre'?.36:.24)*s+.02,a,
    cx:(rnd()-.5)*.24,cy:(rnd()-.5)*.36,cz:(rnd()-.5)*.44,rx:(rnd()-.5)*.35,rz:(rnd()-.5)*.62,yy:(rnd()-.5)*.8,far:new V3((rnd()-.5)*16,(rnd()-.5)*12,rnd()*5),d:rnd()})}}
 teeth.sort((p,q)=>p.a-q.a)}

/* Кубики */
const cells=[];const sh=(x,y,z)=>molarF(x*.155,y*.155,z*.155)<.05;
for(let y=-16;y<=9;y++)for(let x=-8;x<=8;x++)for(let z=-7;z<=7;z++)if(sh(x,y,z)&&!(sh(x+1,y,z)&&sh(x-1,y,z)&&sh(x,y+1,z)&&sh(x,y-1,z)&&sh(x,y,z+1)&&sh(x,y,z-1)))cells.push([x*.155,y*.155+.4,z*.155]);
const N=cells.length,disc=[];for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++)if(x*x+y*y<54)disc.push([x,y]);
const GLY=['...##..|..###..|.####..|...##..|...##..|...##..|...##..|.######|.######','.#####.|#######|##...##|....###|...###.|..###..|.###...|#######|#######','.#####.|#######|##...##|.....##|..####.|.....##|##...##|#######|.#####.','##..##.|##..##.|##..##.|##..##.|#######|#######|....##.|....##.|....##.'].map(s=>s.split('|'));
const isDigit=(n,x,y)=>GLY[n][4-y]?.[x+3]==='#';
const isFace=(x,y)=>(Math.abs(x)===3&&y>=1&&y<=3)||(y===-4&&Math.abs(x)<=2)||(y===-3&&Math.abs(x)===3)||(y===-2&&Math.abs(x)===4);
const box=new THREE.InstancedMesh(rbox(1,1,1,.17,2),new THREE.MeshPhysicalMaterial({roughness:.3,clearcoat:.8,clearcoatRoughness:.15,envMapIntensity:.6}),N);
box.frustumCulled=false;scene.add(box);
const cW=C('#ffffff'),cP=C('#ff86bb'),tmpC=new THREE.Color();
const vox=cells.map((c,i)=>{const d=new V3(c[0],c[1]-.1,c[2]*1.300+.3).normalize(),far=new V3((rnd()-.5)*22,(rnd()-.5)*15,(rnd()-.5)*9);box.setColorAt(i,cW);
 return{c,d,p:far.clone(),far,s:0,r:6,f:0,pink:rnd()<.3?1:0,k:0,q:rnd(),ax:rnd()*6,ay:rnd()*6,sp:.06+rnd()*.07}});
/* порядок кубиков в диске случайный, чтобы перелёт был красивым */
const slot=[...vox.keys()].sort(()=>rnd()-.5);vox.forEach((v,i)=>v.cell=disc[slot[i]]);

let U=.01,vw=16,mob=false;
const resize=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,w<820?1.6:1.75));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();U=10/h;vw=w*U;mob=w<=820};
addEventListener('resize',resize);resize();
const spot=el=>{const r=el.getBoundingClientRect();return{x:(r.left+r.width/2-innerWidth/2)*U,y:(innerHeight/2-r.top-r.height/2)*U,w:r.width*U,h:r.height*U,on:r.bottom>-80&&r.top<innerHeight+80}};
const mouse={x:0,y:0,t:-9e9,nx:0,ny:0};
addEventListener('pointermove',e=>{mouse.x=(e.clientX-innerWidth/2)*U;mouse.y=(innerHeight/2-e.clientY)*U;mouse.t=performance.now();mouse.nx=e.clientX/innerWidth*2-1;mouse.ny=e.clientY/innerHeight*2-1},{passive:true});
let mx=0,my=0;const dm=new THREE.Object3D,v=new V3,pr=new V3;
const tags=[['#t0',()=>v.set(.95,.6,0).applyMatrix4(cr.matrixWorld)],['#t1',()=>v.set(.4,.3,0).applyMatrix4(im.matrixWorld)],['#t2',()=>v.set(.45,-1.200,0).applyMatrix4(im.matrixWorld)]].map(([s,f])=>[$(s),f]);

function frame(now){
 requestAnimationFrame(frame);if(document.hidden)return;
 const t=calm?0:now/1000,step=layout(),p=P.top,j=P.jaw;
 mx+=(mouse.nx-mx)*.06;my+=(mouse.ny-my)*.06;

 /* главный зуб */
 const S=spot($('#top .stage'));H.visible=S.on;
 const go=ss(.16,.3,p),hx=0,hy=mob?.2:.75,hs=mob?Math.min(1.05,vw*.21):1.32;
 const tx=mob?0:vw*.2,ty=mob?1.9:.1,ts=mob?Math.min(1,vw*.2):1.500;
 H.position.set(mix(hx,tx,go),S.y+mix(hy,ty,go),0);H.scale.setScalar(mix(hs,ts,go));
 H.rotation.set(my*.12,(calm?0:Math.sin(t*.5)*.3)+mx*.35+go*Math.PI*2,mix(0,-.12,go)+ss(.45,.6,p)*.12);
 const e=ss(.3,.42,p);heroMat.metalness=1-e;heroMat.roughness=mix(.13,.32,e);heroMat.clearcoat=e*.9;heroMat.envMapIntensity=mix(1.1,.62,e);heroMat.color.copy(chromeC).lerp(white,e);
 if(heroMat.vertexColors!==e>0){heroMat.vertexColors=e>0;heroMat.needsUpdate=true}
 const sp=ss(.46,.55,p),out=ss(.56,.64,p),inn=ss(.62,.8,p),sit=ss(.88,.96,p);
 whole.visible=sp===0;cr.visible=sp>0;rt.visible=sp>0&&out<1;im.visible=inn>0;
 cr.position.y=sp*.9-sit*.72;rt.position.y=-sp*.45-out*2;rt.scale.setScalar(Math.max(.001,1-out));
 im.position.y=mix(-6,.02,inn);im.rotation.y=-inn*16;
 H.updateMatrixWorld(true);
 const to=S.on?ss(.79,.85,p):0;
 for(const[el,f]of tags){f();v.x=Math.max(v.x,H.position.x+.5);v.project(cam);el.style.opacity=el.id==='t1'?to*(1-sit):to;el.style.transform=`translate(${(v.x+1)/2*innerWidth+8}px,${(1-v.y)/2*innerHeight-$('#top .stage').getBoundingClientRect().top}px) translateY(-50%)`}

 /* челюсть */
 const JS=spot($('#jaw .stage'));J.visible=JS.on;bar.visible=false;
 if(JS.on){const near=1-clamp(JS.y/-10),inA=ss(.25,1,near),on=ss(.16,.32,j),line=ss(.38,.56,j),off=ss(.58,.68,j),sw=ss(.72,.9,j),open=ss(.9,1,j),k=Math.min(1.42,vw/6.300);
  J.scale.setScalar(k);J.position.set(0,JS.y-(mob?.2:.7),0);J.rotation.set(.12+my*.1+open*.05,mx*.3+mix(-.35,.3,j),0);
  const br=on*(1-off),pts=[[],[]];
  for(const T of teeth){const l=ss(T.d*.4,T.d*.4+.6,line),c=1-l,a=ss(T.d*.35,T.d*.35+.65,inA);
   T.o.position.set(T.x+T.cx*c,T.y*(1+open*.9)+T.cy*c,T.z+T.cz*c).addScaledVector(T.far,1-a);
   T.o.rotation.set(T.rx*c+(1-a)*4,T.ry+T.yy*c+(1-a)*3,T.rz*c);
   const bs=ss(T.d*.5,T.d*.5+.5,on)*(1-ss(T.d*.5,T.d*.5+.5,off));T.b.visible=bs>.01;T.b.scale.setScalar(Math.max(.01,bs)*.95);T.b.position.set(0,T.up?.02:0,T.dz+(1-bs)*2.500);
   if(br>.9)pts[T.up].push(v.set(0,T.up?.02:0,T.dz+.09).applyEuler(T.o.rotation).add(T.o.position).clone())}
  wires.forEach((w,i)=>{w.visible=br>.9;if(w.visible){w.geometry.dispose();w.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts[i]),90,.022,6)}});
  const W=3.300*k;uni.sweep.value=mix(-W,W,sw);bar.visible=sw>.01&&sw<.99;bar.position.set(uni.sweep.value,J.position.y,3.2*k*.6);bar.position.x*=.86}

 /* услуги и врачи */
 for(const[i,s]of serv.entries()){const a=spot(s.el);s.s+=((i===pick?1:0)-s.s)*(calm?1:.14);s.o.visible=a.on&&s.s>.02;if(!s.o.visible)continue;
  s.o.position.set(a.x,a.y,0);s.o.scale.setScalar(s.s*Math.min(a.h/4,a.w/4.2,1.6));s.o.rotation.set(.18+my*.15,Math.sin(t*.7)*.7+mx*.5+(1-s.s)*4,.1)}
 for(const[i,s]of docs.entries()){const a=spot(s.el);s.o.visible=a.on;if(!a.on)continue;s.o.position.set(a.x,a.y,0);s.o.scale.setScalar(Math.min(a.h/3.9,a.w/4.1));s.o.rotation.set(.15,Math.sin(t*.6+i)*.5+mx*.5,.06)}

 /* кубики */
 const D=spot($('#disc')),F=spot($('#face')),vr=$('#visit').getBoundingClientRect();
 const mode=F.on&&F.y>-6.500?3:vr.top<innerHeight*.7&&vr.bottom>innerHeight*.3?2:p<.115?0:1;
 const idle=now-mouse.t>2500||mob,qx=idle?Math.sin(t*.7)*1.500:mouse.x,qy=idle?H.position.y+Math.sin(t*.9+1)*1.8:mouse.y;
 const boom=ss(.1,.3,p),hero=H.scale.x,cy=Math.cos(H.rotation.y),sy=Math.sin(H.rotation.y),inTop=S.on&&p<.9,born=calm?1:clamp((now-t0)/1500);
 box.visible=mode!==1||inTop||vox.some(o=>o.s>.01);
 for(let i=0;i<N;i++){const o=vox[i],c=o.c;let sc=0,rot=0,pink=0,yaw=0,flip=0;
  if(mode===0){if(born>=o.q*.7){sc=.148*hero*1.32;const g=1.34*hero;v.set((c[0]*cy+c[2]*sy)*g,c[1]*g-.35*hero,(-c[0]*sy+c[2]*cy)*g);yaw=H.rotation.y;v.add(H.position);
    const dx=v.x-qx,dy=v.y-qy,dd=Math.hypot(dx,dy),Rr=1.55*hero;if(v.z>-.2&&dd<Rr&&!calm){const m=(1-dd/Rr)**.6;v.x+=dx/(dd+.05)*m*1.5*hero;v.y+=dy/(dd+.05)*m*1.5*hero;v.z+=m*1.6;rot=m*2.2}}else{v.copy(o.far);sc=.12;rot=5}pink=o.pink}
  else if(mode===1){if(inTop){const e=boom*9+1.8;v.copy(o.d).multiplyScalar(e*(.5+o.q)).add(H.position);v.y+=Math.sin(t+i)*.1;sc=.2*hero*(o.q<.12?1:1-ss(.2,.34,p));rot=2+t*.4;pink=o.pink;if(p>.24&&(v.y>4||(mob?v.y<-.8:v.x<vw*.03)))sc=0}else{v.copy(o.p);sc=0}}
  else{const A=mode===2?D:F;if(o.cell){const[x,y]=o.cell,g=Math.min(A.w,A.h)/16;const hot=mode===2?isDigit(step,x,y):isFace(x,y);pink=hot?1:0;flip=hot?1:0;sc=g*.93;const a=mx*.35+(mode===2?-.25:.2);
     const lz=hot?g*.9:0;v.set(A.x+x*g*Math.cos(a)+lz*Math.sin(a),A.y+y*g,-x*g*Math.sin(a)+lz*Math.cos(a));yaw=a;
     const dx=v.x-mouse.x,dy=v.y-mouse.y,dd=Math.hypot(dx,dy);if(!idle&&dd<g*2.500)v.z+=(1-dd/(g*2.500))*g*1.500}
    else{v.set(A.x,A.y,0).addScaledVector(o.d,4+o.q*5);sc=0;rot=3+t*.3;pink=o.pink}}
  const k=calm?1:o.sp*(mode===2||mode===3?1.500:1);
  o.p.lerp(v,k);o.s+=(sc-o.s)*k*1.3;if(!sc&&o.s<.045)o.s=0;o.r+=(rot-o.r)*k;o.f+=(flip-o.f)*k;o.k+=(pink-o.k)*k*1.4;o.y=(o.y||0)+(yaw-(o.y||0))*k*1.5;
  dm.position.copy(o.p);dm.rotation.set(o.ax*o.r*.4+o.f*Math.PI,o.y+o.ay*o.r*.4,0);dm.scale.setScalar(Math.max(o.s,.0001));dm.updateMatrix();box.setMatrixAt(i,dm.matrix);box.setColorAt(i,tmpC.copy(cW).lerp(cP,clamp(o.k)))}
 box.instanceMatrix.needsUpdate=true;box.instanceColor.needsUpdate=true;
 R.render(scene,cam)}
$('#gl').dataset.ready=1;const t0=performance.now();requestAnimationFrame(frame)}

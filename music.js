/* Фоновая музыка: [файл, название]. Можно дописать ещё треки, тогда появится кнопка пропуска */
(()=>{
const LIST=[['music/webinar-02.m4a','Webinar™ - 02 波']];
const $=s=>document.querySelector(s),b=$('#lofi'),vb=$('#volb'),pop=$('#volp'),r=$('#vol'),a=new Audio;a.preload='none';
const get=k=>{try{return localStorage.getItem(k)}catch(e){}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let i=0,errs=0,ctx,g,v=get('vol2')==null?.7:Math.min(1,Math.max(0,+get('vol2')||0));
/* громкость через Web Audio: на iPhone обычная громкость из кода не меняется */
const lvl=()=>v*v;
const wire=()=>{if(ctx){ctx.resume();return}try{ctx=new(window.AudioContext||window.webkitAudioContext)();g=ctx.createGain();g.gain.value=lvl();ctx.createMediaElementSource(a).connect(g).connect(ctx.destination);ctx.resume()}catch(e){a.volume=v}};
const paint=()=>{b.classList.toggle('on',!a.paused);b.setAttribute('aria-pressed',!a.paused)};
const play=()=>{wire();return a.play().catch(()=>{})},load=()=>{a.src=LIST[i][0];$('#now').textContent=LIST[i][1];if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:LIST[i][1]})},next=()=>{i=(i+1)%LIST.length;load();play()};
load();a.loop=LIST.length<2;$('#skip').hidden=LIST.length<2;
const vol=x=>{v=x;r.value=v*100;r.style.setProperty('--p',v*100+'%');vb.classList.toggle('mute',!v);if(g)g.gain.setTargetAtTime(lvl(),ctx.currentTime,.03);else a.volume=v};
a.onplay=a.onpause=paint;a.onplaying=()=>errs=0;a.onended=next;a.onerror=()=>{if(++errs<LIST.length)next();else paint()};
b.onclick=()=>{if(a.paused){set('lofi','on');play()}else{set('lofi','off');a.pause()}};
$('#skip').onclick=()=>{set('lofi','on');next()};
r.oninput=()=>{vol(r.value/100);set('vol2',v)};vol(v);
const open=o=>{pop.hidden=!o;vb.setAttribute('aria-expanded',o);if(o)lens(pop)};
vb.onclick=()=>open(pop.hidden);
addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!vb.contains(e.target))open(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){open(false);vb.focus()}});
/* браузеры не дают включить звук сразу: начинаем с первого нажатия, если музыку не выключали */
const first=e=>{if(e.type==='keydown'&&e.key!==' '&&e.key!=='Enter')return;for(const n of['click','keydown'])removeEventListener(n,first,true);if(get('lofi')!=='off'&&!$('.corner .glass').contains(e.target))play()};
for(const n of['click','keydown'])addEventListener(n,first,true);

/* Жидкое стекло: край панели преломляет то, что под ней. Работает в Chrome и Edge, в остальных браузерах просто матовое стекло */
const chromium=navigator.userAgentData?.brands?.some(x=>x.brand==='Chromium');
function lens(el){if(!chromium)return;const w=el.offsetWidth,h=el.offsetHeight,key=w+'x'+h;if(!w||el.dataset.lens===key)return;el.dataset.lens=key;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),R=h/2,edge=R*.75;
 for(let py=0;py<h;py++)for(let px=0;px<w;px++){const X=px+.5,Y=py+.5,cx=Math.min(w-R,Math.max(R,X)),dx=X-cx,dy=Y-R,d=Math.hypot(dx,dy)||1,t=Math.min(1,Math.max(0,1-(R-d)/edge)),k=t*t,o=(py*w+px)*4;
  im.data[o]=128-dx/d*k*127;im.data[o+1]=128-dy/d*k*127;im.data[o+2]=128;im.data[o+3]=255}
 x.putImageData(im,0,0);const id='lens-'+el.id,s=document.createElementNS('http://www.w3.org/2000/svg','svg');document.querySelector('#s-'+id)?.remove();s.id='s-'+id;s.setAttribute('width',0);s.setAttribute('height',0);s.style.position='absolute';
 s.innerHTML=`<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="b"/><feDisplacementMap in="b" in2="m" scale="44" xChannelSelector="R" yChannelSelector="G"/></filter>`;
 document.body.append(s);el.style.backdropFilter=`url(#${id}) saturate(1.5)`}
lens($('#panel'));addEventListener('resize',()=>{lens($('#panel'));if(!pop.hidden)lens(pop)});
})();

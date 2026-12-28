/* Фоновая музыка: треки идут по кругу. Свой трек: положите mp3 в папку music и допишите сюда */
(()=>{
const LIST=['music/plenka.mp3','music/tramvai.mp3','music/dozhd.mp3','music/commit.mp3'];
const b=document.querySelector('#lofi'),a=new Audio;a.preload='none';
const get=()=>{try{return localStorage.getItem('lofi')}catch(e){}},set=v=>{try{localStorage.setItem('lofi',v)}catch(e){}};
let i=0,errs=0;a.src=LIST[0];
const paint=()=>{b.classList.toggle('on',!a.paused);b.setAttribute('aria-pressed',!a.paused)};
const play=()=>a.play().catch(()=>{}),next=()=>{i=(i+1)%LIST.length;a.src=LIST[i];play()};
a.onplay=a.onpause=paint;a.onplaying=()=>errs=0;a.onended=next;a.onerror=()=>{if(++errs<LIST.length)next();else paint()};
b.onclick=()=>{if(a.paused){set('on');play()}else{set('off');a.pause()}};
/* браузеры не дают включить звук сразу: начинаем с первого нажатия, если музыку не выключали */
const first=e=>{if(e.type==='keydown'&&e.key!==' '&&e.key!=='Enter')return;for(const n of['click','keydown'])removeEventListener(n,first,true);if(get()!=='off'&&!b.contains(e.target))play()};
for(const n of['click','keydown'])addEventListener(n,first,true);
})();

/* The flat scene: shown only where WebGL is missing */
export function start2d(duo) {
const $=i=>document.getElementById(i), calm=matchMedia('(prefers-reduced-motion:reduce)');

/* Mountains: x, top, half width */
const peak=(x,y,w,f)=>{const b=560,h=b-y,c=h*.34;return `<path d="M${x-w} ${b}Q${x-w*.45} ${y+h*.5} ${x-w*.12} ${y+h*.1}Q${x} ${y-8} ${x+w*.13} ${y+h*.12}Q${x+w*.5} ${y+h*.55} ${x+w} ${b}Z" fill="url(#${f})"/>
<path d="M${x} ${y}Q${x+w*.07} ${y+3} ${x+w*.13} ${y+h*.12}Q${x+w*.5} ${y+h*.55} ${x+w} ${b}H${x+w*.2}Q${x-w*.05} ${y+h*.6} ${x+w*.08} ${y+h*.4}Q${x-w*.06} ${y+h*.2} ${x} ${y}Z" fill="#1d5565" opacity=".24"/>
<path d="M${x} ${y-1}Q${x+w*.08} ${y} ${x+w*.13} ${y+h*.12}L${x+w*.32} ${y+c}L${x+w*.2} ${y+c*.85}L${x+w*.12} ${y+c*1.3}L${x+w*.02} ${y+c*.8}L${x-w*.08} ${y+c*1.25}L${x-w*.17} ${y+c*.8}L${x-w*.32} ${y+c*1.05}L${x-w*.12} ${y+h*.1}Q${x-w*.06} ${y} ${x} ${y-1}Z" fill="#fff"/>
<path d="M${x} ${y-1}Q${x+w*.08} ${y} ${x+w*.13} ${y+h*.12}L${x+w*.32} ${y+c}L${x+w*.2} ${y+c*.85}L${x+w*.12} ${y+c*1.3}L${x+w*.04} ${y+c*.88}Q${x-w*.04} ${y+c*.5} ${x} ${y-1}Z" fill="#b9d2de"/>`};
$('peaks').innerHTML=[[150,190,330],[620,150,360],[1010,235,260],[1390,140,330],[1820,175,340],[2330,140,390]].map(p=>peak(...p,'far')).join('')
 +[[-20,270,300],[390,250,310],[830,280,280],[1220,285,230],[1610,240,290],[2080,265,310],[2560,250,300]].map(p=>peak(...p,'near')).join('');

/* Small forest */
const fir=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4-10h8v14h-8z" fill="#4a3329"/><path d="M0-120Q12-86 26-76L14-76Q24-50 38-42L20-42Q30-18 46-8Q0 4-46-8Q-30-18-20-42L-38-42Q-24-50-14-76L-26-76Q-12-86 0-120Z" fill="${c}"/><path d="M0-120Q12-86 26-76Q8-84 0-80Q-10-84-26-76Q-12-86 0-120ZM-38-42Q-24-50-18-66Q-10-46 2-44Q-18-48-38-42Z" fill="#f4fafc"/></g>`;
let firs='';
for(let i=0;i<46;i++){const x=i*58+(i*37%29),skip=x>1700&&x<1960;if(!skip)firs+=fir(x,478+(i*53%38),.55+(i*31%10)/16,i%3?'#1f6157':'#2f7568')}
$('firs').innerHTML=firs;

/* Reindeer, facing right, feet at 0 */
const deer=(p,leap)=>{const [coat,dark,pale,horn,nose,scarf]=p;
const far=leap?'M-32-64L-62-42L-84-48M30-66L60-54L78-68':'M-30-64L-33-34L-29-2M34-66L33-34L36-2';
const near=leap?'M-40-66L-70-30L-94-30M26-64L58-38L80-46':'M-42-68L-47-34L-42-2M24-64L22-32L24-2';
return `<path d="${far}" fill="none" stroke="${dark}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
<path class="tail" d="M-46-94Q-64-100-62-84Q-54-78-46-84Z" fill="${pale}"/>
<path d="M-53-86C-52-110-22-108 6-106C32-106 50-102 50-80C50-56 22-54-8-55C-38-50-54-62-53-86Z" fill="${coat}"/>
<path d="M-40-60C-20-70 20-70 46-70C38-54 18-54-8-55C-22-53-32-54-40-60Z" fill="${dark}"/>
<path d="${near}" fill="none" stroke="${coat}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>
<g class="head"><g fill="none" stroke="${horn}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M66-152C70-172 84-180 80-206M75-174L94-184M82-190L70-204" opacity=".7"/><path d="M58-150C50-172 34-182 40-214M49-174L28-184M39-192L58-208M54-162L68-172"/></g>
<path d="M16-98C30-112 40-130 48-150L74-138C68-116 62-92 48-74Z" fill="${coat}"/>
<path d="M42-84C54-96 62-112 66-126L72-132C68-108 62-90 48-72Z" fill="${pale}"/>
<path d="M50-146Q34-160 26-150Q34-138 52-138Z" fill="${dark}"/>
<path d="M46-146C54-160 72-158 84-148C98-142 106-136 104-128C100-118 82-120 70-122C54-124 42-134 46-146Z" fill="${coat}"/>
<path d="M88-144C100-140 107-135 104-127C100-119 90-119 82-121C82-130 84-138 88-144Z" fill="${pale}"/>
<circle cx="73" cy="-143" r="3.4" fill="${leap?dark:'#241512'}"/><circle cx="104" cy="-134" r="${nose=='#d9202f'?7:5}" fill="${nose}"/>
${scarf?`<path d="M31-116Q48-100 66-102L62-88Q42-86 24-104Z" fill="${scarf}"/><path d="M34-104L22-70L36-66L46-96Z" fill="${scarf}"/><path d="M27-84l14 4M24-75l14 4" stroke="#fff" stroke-width="3"/>`:''}</g>`};
const A=['#9a6242','#754630','#f0dcc4','#5b3d2d','#d9202f','#c4212f'],B=['#ad7650','#87563a','#f3e2cd','#65452f','#33201a','#23705c'];
const place=(x,y,s,flip,p,c)=>`<g transform="translate(${x} ${y})"><ellipse rx="${72*s}" ry="${8*s}" fill="#a9c8d6" opacity=".7"/><g class="${c}" transform="scale(${flip?-s:s} ${s})">${deer(p)}</g></g>`;
$('herd').innerHTML=place(1218,592,.72,0,B,'d2')+place(1130,634,1,0,A,'d1')+place(820,612,.85,0,B,'d3')+place(1640,606,.8,1,B,'d3')+place(2080,618,.95,1,A,'d2')+place(480,630,.95,0,A,'d1');

/* Sleigh in silhouette */
const S='#123f49',sil=[S,S,S,S,'#d9202f',0];
$('sleigh').innerHTML=`<path d="M-160-4Q-60-22 100-14" fill="none" stroke="${S}" stroke-width="2"/>`
 +[-58,8,74].map((x,i)=>`<g transform="translate(${x} 20) scale(.34)">${deer(i<2?[S,S,S,S,S,0]:sil,1)}</g>`).join('')
 +`<g transform="translate(-160 0)" fill="${S}"><path d="M-46-24Q-34-26-32-8Q0-2 14-14Q26-22 30-10Q26 14 6 16H-24Q-44 12-46-24Z"/><path d="M-44 27H18Q36 26 34 14M-22 16v11M6 16v11" fill="none" stroke="${S}" stroke-width="4" stroke-linecap="round"/><circle cx="-24" cy="-16" r="15"/><path d="M-10-4Q-8-30 6-30Q20-28 20-6Z" fill="#c4212f"/>${duo?`<g transform="translate(-26 18) scale(.42)"><g class="nick"><image href="anke.webp" x="-42" y="-252" width="84" height="131"/><path d="M-39-228Q-38-292 26-300Q52-296 58-268Q40-280 34-262Q40-246 39-228Z" fill="#cf2233"/><circle cx="58" cy="-262" r="12" fill="#fff"/><rect x="-48" y="-238" width="96" height="19" rx="9.5" fill="#fff"/></g></g>`:''}<g transform="translate(6 18) scale(.42)"><g class="nick"><image href="flo.webp" x="-42" y="-252" width="84" height="131"/><path d="M-39-228Q-38-292 26-300Q52-296 58-268Q40-280 34-262Q40-246 39-228Z" fill="#cf2233"/><circle cx="58" cy="-262" r="12" fill="#fff"/><rect x="-48" y="-238" width="96" height="19" rx="9.5" fill="#fff"/></g></g></g>`;

/* Christmas tree */
const tiers=[[-200,-36,128],[-275,-122,102],[-340,-205,76],[-394,-282,50]],col=['#ffe08a','#ff6b6b','#fff','#8fe3ff'];
let t=`<circle class="glow" cy="-200" r="270" fill="url(#halo)" opacity=".8"/><rect class="ring" x="-142" y="-440" width="284" height="450" rx="24" fill="none" stroke="#0c3a42" stroke-width="5"/>
<ellipse rx="135" ry="13" fill="#a9c8d6"/><path d="M-17-46h34V0h-34z" fill="#6b4230"/><path d="M4-46h13V0H4z" fill="#4e2e21"/>`,lights='';
tiers.forEach(([a,b,w],n)=>{const m=a+(b-a)*.62,h=b-a;
t+=`<path d="M0 ${a}Q${w*.32} ${m} ${w} ${b}Q${w*.78} ${b+15} ${w*.56} ${b+5}Q${w*.3} ${b+21} 0 ${b+9}Q${-w*.3} ${b+21} ${-w*.56} ${b+5}Q${-w*.78} ${b+15} ${-w} ${b}Q${-w*.32} ${m} 0 ${a}Z" fill="#1f7a4d"/>
<path d="M0 ${a}Q${w*.32} ${m} ${w} ${b}Q${w*.78} ${b+15} ${w*.56} ${b+5}Q${w*.3} ${b+21} ${w*.1} ${b+11}Q${w*.3} ${m} 0 ${a}Z" fill="#125a3b"/>
<path d="M${-w} ${b}Q${-w*.52} ${b-h*.24} ${-w*.34} ${b-h*.46}Q${-w*.44} ${b-h*.2} ${-w*.4} ${b-h*.1}Q${-w*.6} ${b-h*.12} ${-w*.68} ${b}Q${-w*.85} ${b-4} ${-w} ${b}Z" fill="#fff"/>
<path d="M${w} ${b}Q${w*.6} ${b-h*.2} ${w*.45} ${b-h*.34}Q${w*.55} ${b-h*.1} ${w*.7} ${b-2}Q${w*.86} ${b-4} ${w} ${b}Z" fill="#d5e8ef"/>
<path d="M${-w*.66} ${b-12}Q0 ${b+14} ${w*.66} ${b-12}" fill="none" stroke="#f2c14e" stroke-width="3"/>`;
const k=7-n;for(let i=0;i<k;i++){const u=-.62+1.24*i/(k-1),x=w*u,y=b-12+13*(1-(u/.66)**2);lights+=`<circle class="light" cx="${x}" cy="${y}" r="5.5" fill="${col[(i+n)%4]}" style="animation-delay:${-(i*.7+n*.4)%2.4}s"/>`}
[[-.24,.27],[.2,.33]].forEach(([u,v],i)=>{const x=w*u,y=b-h*v,r=11-n;t+=`<g transform="translate(${x} ${y})"><circle r="${r}" fill="${(i+n)%2?'#e9b63c':'#d4263a'}"/><circle cx="${-r*.3}" cy="${-r*.35}" r="${r*.28}" fill="#fff" opacity=".8"/></g>`})});
const pts=[...Array(10)].map((_,i)=>{const r=i%2?11:26,a=i*Math.PI/5;return `${Math.sin(a)*r},${-398-Math.cos(a)*r}`}).join(' ');
const gift=(x,w,h,c,r)=>`<g transform="translate(${x} 4)"><path d="M0 0h${w}v${-h}H0z" fill="${c}"/><path d="M${w*.72} 0h${w*.28}v${-h}h${-w*.28}z" opacity=".15"/><path d="M${w*.42} 0h${w*.16}v${-h}h${-w*.16}zM0 ${-h*.6}h${w}v${h*.15}H0z" fill="${r}"/><path d="M${w/2} ${-h}q-20-20-22-5q2 8 22 5q20-20 22-5q-2 8-22 5" fill="none" stroke="${r}" stroke-width="5"/></g>`;
$('tree').innerHTML=t+lights+`<g class="star"><polygon points="${pts}" fill="#ffd45e" stroke="#fff3c4" stroke-width="3" stroke-linejoin="round"/></g>`
 +gift(-104,48,40,'#c4212f','#fff')+gift(-52,34,28,'#f2c14e','#c4212f')+gift(48,56,46,'#2f8fa3','#fff');

/* Snow, stars and sparks */
const cv=$('snow'),g=cv.getContext('2d');let W,H,flakes=[],stars=[],sparks=[],last=0,raf=0;
const R=(a,b)=>a+Math.random()*(b-a);
const size=()=>{const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(w===W&&h===H)return;W=w;H=h;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
 flakes=Array.from({length:Math.min(230,W*H/4200|0)},()=>{const z=Math.random()**2;return{x:R(0,W),y:R(0,H),r:1+z*3.2,v:18+z*46,p:R(0,6.3),o:.5+z*.45}});
 stars=Array.from({length:Math.min(110,W/7+20|0)},()=>({x:R(0,W),y:R(0,H*.42),r:R(.5,1.5),p:R(0,6.3)}));if(calm.matches)draw(0)};
const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,6.3);g.fill()};
const draw=s=>{const now=performance.now()/1000;g.clearRect(0,0,W,H);g.fillStyle='#fff';
 for(const a of stars){g.globalAlpha=.3+.3*Math.sin(now*1.4+a.p);dot(a.x,a.y,a.r)}
 for(const f of flakes){f.y+=f.v*s;f.x+=Math.sin(now*.8+f.p)*f.r*5*s;if(f.y>H+5){f.y=-5;f.x=R(0,W)}g.globalAlpha=f.o;dot(f.x,f.y,f.r)}
 sparks=sparks.filter(k=>(k.l-=s)>0);
 for(const k of sparks){k.vy+=230*s;k.x+=k.vx*s;k.y+=k.vy*s;g.globalAlpha=Math.min(1,k.l*1.4);g.fillStyle=k.c;dot(k.x,k.y,k.r)}
 g.globalAlpha=1};
const loop=n=>{draw(Math.min(.05,(n-last)/1000));last=n;raf=requestAnimationFrame(loop)};
const start=()=>{cancelAnimationFrame(raf);if(calm.matches)draw(0);else{last=performance.now();raf=requestAnimationFrame(loop)}};
const ro=new ResizeObserver(size);ro.observe(cv);size();start();calm.addEventListener('change',start);

let timer;const party=()=>{if(calm.matches)return;const a=document.querySelector('.star').getBoundingClientRect(),b=cv.getBoundingClientRect(),x=a.x+a.width/2-b.x,y=a.y+a.height/2-b.y;
 for(let i=0;i<90&&sparks.length<400;i++){const q=R(0,6.3),v=R(40,250);sparks.push({x,y,vx:Math.cos(q)*v,vy:Math.sin(q)*v-90,l:R(.9,2),r:R(1.5,4),c:['#ffd45e','#fff','#ff6b6b','#8fe3ff'][i%4]})}
 $('tree').classList.add('party');clearTimeout(timer);timer=setTimeout(()=>$('tree').classList.remove('party'),2600)};
$('tree').addEventListener('click',party);
$('tree').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();party()}});
}

// The schools of fiqh: a map of the cities, each city's teachers and students, and the four madhahib as routes.
// Little is written on screen; the texts and quotes open with the "Text" button on the card.
// fiqh.json holds the places, people and quotes; it is generated, see the README.
const $=s=>document.querySelector(s)
let L='ar'; try{if(localStorage.getItem('quraysh-lang')==='en')L='en'}catch{}
const t=(a,e)=>L==='ar'?a:e, yr=n=>L==='ar'?n.toLocaleString('ar-EG',{useGrouping:false}):''+n
const esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'), ar=s=>`<span lang="ar" dir="rtl">${esc(s)}</span>`
let FQ=null,at='',step=0,sel=-1,open=false,info=false,play=0
const fB=[-9,9,66,44],fW=2730,fH=1458,fM=a=>Math.asinh(Math.tan(a*Math.PI/180)),fX=o=>(o-fB[0])/(fB[2]-fB[0])*fW,fY=a=>(fM(fB[3])-fM(a))/(fM(fB[3])-fM(fB[1]))*fH
const FBK={TF:['طبقات الفقهاء للشيرازي','al-Shirazi, Tabaqat al-Fuqaha'],IL:['العلل لابن المديني','Ibn al-Madini, al-‘Ilal'],IM:['إعلام الموقعين لابن القيم','Ibn al-Qayyim, I‘lam al-Muwaqqi‘in',1],SN:['سير أعلام النبلاء للذهبي','al-Dhahabi, Siyar A‘lam al-Nubala’',1],KH:['مقدمة ابن خلدون','Ibn Khaldun, al-Muqaddimah'],SY:['أخبار أبي حنيفة للصيمري','al-Saymari, Akhbar Abi Hanifah'],TM:['ترتيب المدارك للقاضي عياض','Qadi ‘Iyad, Tartib al-Madarik',1],MA:['مناقب الإمام أحمد لابن الجوزي','Ibn al-Jawzi, Manaqib Ahmad'],MS:['مناقب الشافعي للبيهقي','al-Bayhaqi, Manaqib al-Shafi‘i',1]}
const fQt=q=>`<p class="qt" lang="ar" dir="rtl">«${esc(q[0])}»</p><p class="qs">${t(...FBK[q[1]])} ${FBK[q[1]][2]?yr(q[2])+'/':''}${yr(q[3])}</p>`
const small=()=>innerWidth<=900,calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const name=k=>typeof k==='number'?FQ.n[k][2]:FQ.out[k][0],AH=()=>t(' هـ',' AH'),comp=k=>typeof k==='number'&&FQ.n[k][5]
const died=k=>{const[y,q]=typeof k==='number'?FQ.n[k].slice(3):[FQ.out[k][1],0];return y?t('ت ','d. ')+['',t('قبل ','before '),t('بعد ','after '),t('نحو ','about ')][q]+yr(y)+AH():comp(k)?t('صحابي','Companion'):''}
const imam=k=>Object.entries(FQ.m).find(([,m])=>m.i===k),mad=()=>FQ&&FQ.m[at],city=()=>FQ&&FQ.c[at],pl=k=>t(FQ.pl[k][2],FQ.pl[k][3])
const ic=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`,back=()=>ic(L==='ar'?'M9 5l7 7-7 7':'M15 5l-7 7 7 7'),fore=()=>ic(L==='ar'?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')
const HOME={madinah:'maliki',kufa:'hanafi',baghdad:'hanbali',misr:'shafii'}
const key=k=>typeof k==='number'?FQ.n[k][0]:k,find=v=>{const e=Object.entries(FQ.n).find(e=>e[1][0]===v);return e?+e[0]:v},has=(c,k)=>FQ.c[c]?.L.some(l=>l[2].some(x=>x[0]===k))

// ---- the address: #kufa, #hanafi, or #kufa.7153 for one person in a city
const go=(a,k)=>{const h=a+(k===undefined?'':'.'+key(k));if(location.hash.slice(1)!==h)location.hash=h}
function route(){if(!FQ)return;const[a,b]=location.hash.slice(1).split('.'),to=FQ.c[a]||FQ.m[a]?a:'',first=!$('#mv'),same=to===at&&!first,k=b?find(b):-1
 sel=has(to,k)?k:-1;info=false
 if(same){card();if(city()){lines();see()}return}
 at=to;step=0;open=false;stop();draw();fly(!first);see()}
const load=()=>{$('#fm').innerHTML=`<p class="hm">${t('لحظة…','One moment…')}</p>`
 fetch('fiqh.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{FQ=d;route()}).catch(()=>{$('#fm').innerHTML=`<div class="hm"><p>${t('تعذر تحميل الخريطة. تحقق من الاتصال ثم أعد المحاولة.','The map could not be loaded. Check your connection and try again.')}</p><button class="b" data-a="again">${t('إعادة','Try again')}</button></div>`})}
const lang=()=>{document.documentElement.lang=L;document.documentElement.dir=L==='ar'?'rtl':'ltr';document.title=t('المدارس','Schools')}
function setLang(l,save){if(l===L)return;L=l;if(save)try{localStorage.setItem('quraysh-lang',L)}catch{}lang();if(FQ){draw();fly(false)}}
addEventListener('storage',e=>{if(e.key==='quraysh-lang')setLang(e.newValue==='en'?'en':'ar')})
addEventListener('hashchange',route)

function draw(){const M=$('#fm')
 if(!$('#mv')){M.innerHTML='<div id="mv"><img id="im" src="fiqh.webp" alt="" draggable="false"><div id="ov"><svg id="ln"></svg><div id="fc"></div></div></div><div id="ft"></div><header id="fh"></header>';size()}
 $('#fh').innerHTML=`<div class="ht">${at?`<button class="b sq" data-t="" aria-label="${t('كل المدن','All cities')}">${back()}</button>`:''}<h1>${city()?pl(at):mad()?t('المذهب '+mad().n[0],mad().n[1]+' madhhab'):t('المدارس','Schools')}</h1><button class="b sq" data-a="info" aria-label="${t('عن الخريطة','About')}">i</button><button class="b" data-a="lang">${t('English','العربية')}</button></div>
<div class="fk">${Object.entries(FQ.m).map(([k,m])=>`<button data-t="${k}" aria-pressed="${k===at}" style="--m:${m.c}"><i></i>${t(...m.n)}</button>`).join('')}</div>`
 M.classList.toggle('tree',!!city());tree();labels();card()}

// ---- the card: a name and its buttons; the text only when asked for
function card(){const A=$('#fp'),c=city(),m=mad();let h='',x='',b=''
 const by=`<p class="hn">${t('التلخيص كتبه برنامج ولم يراجعه أهل العلم. وما بين القوسين منقول بنصه.','The summary was written by a computer and no scholar has reviewed it. Words in quotation marks are exact quotes.')}</p>`
 const T=`<button class="b" data-a="text" aria-expanded="${open}">${open?t('إخفاء','Hide'):t('النص','Text')}</button>`
 if(info){h=`<h2>${t('كيف انتشر الفقه','How fiqh spread')}</h2><button class="b sq" data-a="info" aria-label="${t('إغلاق','Close')}">${ic('M6 6l12 12M18 6L6 18')}</button>`
  x=`<p class="fx">${esc(t(...FQ.o.t))}</p>${FQ.o.q.map(fQt).join('')}<p class="hn">${t('العبارات بين القوسين منقولة بنصها من الكتاب المذكور تحتها، من نسخ OpenITI الرقمية. وما سواها تلخيص كتبه برنامج، ولم يراجعه أهل العلم. وسنوات الوفاة من «التقريب»، ومن ليس فيه فمن الكتب المذكورة. والفقهاء أكثر من هؤلاء بكثير.','Words in quotation marks are quoted exactly from the book named below them, from OpenITI digital copies. Death years are from the Taqrib, or from the books named here for those who are not in it. The rest is a summary written by a computer, and no scholar has reviewed it. There were many more fuqaha than these.')}</p><p class="hn">${t('خطوط الشيوخ والتلاميذ من قوائم المزي في «تهذيب الكمال» أو من كتاب مذكور.','The lines between teachers and students are from al-Mizzi’s lists in Tahdhib al-Kamal, or from a book named here.')}</p>`}
 else if(c&&sel!==-1){const k=sel,q=FQ.q[k],im=imam(k)
  h=`<h2>${ar(name(k))}<small>${died(k)}</small></h2>${T}${im?`<button class="b go" style="background:${im[1].c}" data-t="${im[0]}">${t('مذهبه','His madhhab')}</button>`:typeof k==='number'?`<a class="b go" target="_top" href="/taqrib/#net-${FQ.n[k][0]}">${t('الشجرة','Tree')}</a>`:''}`
  x=(q?fQt(q):'')+(typeof k==='number'?`<div class="tb">${im?`<a class="b" target="_top" href="/taqrib/#net-${FQ.n[k][0]}">${t('الشجرة وخط الحياة','Tree and timeline')}</a>`:''}<a class="b" target="_top" href="/taqrib/#${FQ.n[k][0]}">${t('الترجمة في التقريب','Entry in the Taqrib')}</a></div>`:'')}
 else if(c){h=`<h2>${pl(at)}<small>${t('اضغط اسمًا','Press a name')}</small></h2>${T}`;x=`<p class="fx">${esc(t(...c.t))}</p>${c.q.map(fQt).join('')}${by}`}
 else if(m){const s=m.S[step],n=m.S.length,y=s.y?' · '+t(s.y,s.y.replace(/[٠-٩]/g,d=>d.charCodeAt()-1632).replace('هـ','AH')):''
  b=`<div class="sg">${m.S.map((s,i)=>`<button data-i="${i}" class="${i<=step?'on':''}" aria-current="${i===step}" aria-label="${esc(t(...s.h))}"></button>`).join('')}</div>`
  h=`<h2>${esc(t(...s.h))}<small>${pl(s.p)}${y}</small></h2>${T}`
  b+=`<div class="nv"><button class="b sq" data-s="-1" ${step?'':'disabled'} aria-label="${t('السابق','Previous')}">${back()}</button><button class="b go" data-a="play">${play?t('إيقاف','Stop'):t('تشغيل','Play')}</button><button class="b sq" data-s="1" ${step<n-1?'':'disabled'} aria-label="${t('التالي','Next')}">${fore()}</button></div>`
  x=`<p class="fx">${esc(t(...s.t))}</p>${s.q.map(fQt).join('')}${s.w.length?`<div class="cp">${s.w.map(k=>`<button data-w="${k}">${ar(name(k))}</button>`).join('')}</div>`:''}${by}`}
 A.classList.toggle('on',!!h);A.style.setProperty('--m',m?m.c:'#26211a')
 A.innerHTML=h?`<div class="cd">${h}</div>${b}${info||open?`<div class="xx">${x}</div>`:''}`:'';area()}

// ---- one city's people: rows of names, with a line from each teacher to his student
function tree(){const T=$('#ft'),c=city();if(!c){T.innerHTML='';return}
 T.innerHTML=`<div id="fg"><svg></svg>${c.L.map(l=>`<div class="fr">${l[2].map(([k])=>{const im=imam(k);return`<button class="fn${im?' im':comp(k)?' co':''}" data-p="${k}"${im?` style="--m:${im[1].c}"`:''}>${ar(name(k))}</button>`}).join('')}</div>`).join('')}</div>`
 T.scrollTop=0;lines();document.fonts?.ready.then(()=>city()&&lines())}
function lines(){const G=$('#fg'),c=city();if(!G||!c)return;const s=G.querySelector('svg'),r=G.getBoundingClientRect(),p={};for(const b of G.querySelectorAll('.fn')){const q=b.getBoundingClientRect();p[b.dataset.p]=[q.left-r.left+q.width/2,q.top-r.top,q.bottom-r.top,b]}
 const E=c.L.flatMap(l=>l[2].flatMap(([k,te])=>te.filter(x=>p[x]).map((x,i)=>[x,k,i]))),first=k=>E.find(e=>e[1]===k&&!e[2]),main=new Map
 for(const k in p){const im=imam(isNaN(k)?k:+k);if(im&&(HOME[at]===im[0]||at==='makkah'))for(let e=first(+k);e;e=first(e[0]))main.set(e,im[1].c)}
 s.style.width=r.width+'px';s.style.height=r.height+'px'
 const on=sel!==-1,mine=e=>e[0]===sel||e[1]===sel
 s.innerHTML=E.sort((a,b)=>(main.has(a)-main.has(b))||(mine(a)-mine(b))).map(e=>{const a=p[e[0]],b=p[e[1]],m=Math.min(60,Math.max(18,(b[1]-a[2])*.5)),g=main.get(e),me=on&&mine(e);return`<path d="M${a[0]} ${a[2]}C${a[0]} ${a[2]+m} ${b[0]} ${b[1]-m} ${b[0]} ${b[1]}" stroke="${me?'#26211a':g||'#d9c8a4'}" stroke-width="${me?2.4:g?3:e[2]?1:1.6}" opacity="${!on||me?1:.2}"/>`}).join('')
 const near=new Set(E.filter(mine).flatMap(e=>[e[0],e[1]]));for(const k in p){const id=isNaN(k)?k:+k,b=p[k][3];b.classList.toggle('dim',on&&id!==sel&&!near.has(id));b.setAttribute('aria-pressed',id===sel)}}
function see(){if(sel===-1)return;const T=$('#ft'),b=$(`.fn[data-p="${sel}"]`);if(b){const r=b.getBoundingClientRect(),lo=small()?$('#fp').getBoundingClientRect().top:H;if(r.bottom>lo-90||r.top<$('#fh').getBoundingClientRect().bottom)T.scrollTo({top:T.scrollTop+r.top-Math.max(lo-190,lo*.45),behavior:calm?'auto':'smooth'})}}

// ---- the map. The relief is one layer and the routes and names another. Dragging only moves the two layers, so
// the browser has nothing to repaint; the routes are drawn again only while they grow or the zoom changes.
let W=0,H=0,D=1,cx=false,A={l:0,r:1,t:0,b:1},C={s:.3,x:1400,y:800},flight=null,aim=null,vel=null,raf=0,t0=0,was=0,Ls=[],drawn=null
const SIDE={madinah:'l',makkah:'r',kufa:'l',basra:'b',sham:'l',misr:'b',yemen:'r',baghdad:'t',khurasan:'t',maghrib:'b',andalus:'b'}
function size(){const M=$('#fm');W=M.clientWidth;H=M.clientHeight;D=Math.max(1,devicePixelRatio||1);$('#im').style.width=fW/D+'px';cx=true;drawn=null}
function area(){const p=$('#fp'),on=p.classList.contains('on'),r=on?p.getBoundingClientRect():0,top=$('#fh').offsetHeight,sm=small();A={l:14,r:W-14,t:top+6,b:H-14};if(on&&sm)A.b=Math.max(A.t+150,H-r.height-20);else if(on){if(L==='ar')A.l=r.width+34;else A.r=W-r.width-34}}
function labels(){const m=mad(),B=$('#fc');if(city()){B.innerHTML='';Ls=[];return}
 const ks=m?[...new Set(m.S.map(s=>s.p))]:['madinah',...FQ.o.L.map(o=>o[0]),'baghdad','khurasan','maghrib'].filter((k,i,a)=>a.indexOf(k)===i),seen=new Set(m?m.S.slice(0,step+1).map(s=>s.p):ks)
 Ls=ks.map(k=>{const p=FQ.pl[k];return{k,x:fX(p[0]),y:fY(p[1]),now:!!m&&m.S[step].p===k,off:!seen.has(k),c:m?m.c:HOME[k]?FQ.m[HOME[k]].c:'#26211a',side:SIDE[k]}})
 B.innerHTML=Ls.map(b=>`<i class="dt${b.now?' now':''}${b.off?' off':''}" style="--m:${b.c}"></i><button class="lb${b.now?' now':''}${b.off?' off':''}" style="--m:${b.c}" ${m?`data-c="${b.k}"`:`data-t="${b.k}"`}>${{sham:t('الشام','Sham'),maghrib:t('القيروان','Qayrawan'),andalus:t('الأندلس','al-Andalus')}[b.k]||pl(b.k)}</button>`).join('')
 const ms=()=>{drawn=null;Ls.forEach((b,i)=>{b.d=B.children[i*2];b.e=B.children[i*2+1];b.w=b.e.offsetWidth;b.h=b.e.offsetHeight;b.v=''})};ms();if(document.fonts&&document.fonts.status!=='loaded')document.fonts.ready.then(()=>{if(Ls.length*2===B.children.length){ms();tick()}})}
function frame(ks,min){const q=ks.map(k=>FQ.pl[k]),xs=q.map(p=>fX(p[0])),ys=q.map(p=>fY(p[1])),px=small()?46:110,py=small()?46:70,x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),s=Math.max(.12,Math.min(2,(A.r-A.l-2*px)/Math.max(x1-x0,min),(A.b-A.t-2*py)/Math.max(y1-y0,min*.6)));return{s,x:(x0+x1)/2-((A.l+A.r)/2-W/2)/s,y:(y0+y1)/2-((A.t+A.b)/2-H/2)/s}}
function view(){const m=mad();if(m){const s=m.S[step];return frame(s.f?[s.f,s.p]:[s.p,...(step?[m.S[step-1].p]:[])],700)}return frame(small()?['misr','sham','kufa','basra','yemen','madinah']:['misr','sham','kufa','basra','yemen','madinah','khurasan','maghrib'],300)}
function fly(ani){if(city())return;const b=view();t0=performance.now();aim=vel=null;if(!ani||calm){C=b;flight=null}else flight={a:{...C},b,t:t0,d:850};tick()}
const tick=()=>{if(!raf)raf=requestAnimationFrame(paint)},keep=c=>{c.s=Math.max(.1,Math.min(2.6,c.s));c.x=Math.max(0,Math.min(fW,c.x));c.y=Math.max(0,Math.min(fH,c.y));return c}
function paint(now){raf=0;if(!cx||city()){was=0;return}const dt=was?Math.min(50,now-was):16;was=now;let more=false
 if(flight){const u=Math.min(1,Math.max(0,now-flight.t)/flight.d),e=u<.5?4*u**3:1-(-2*u+2)**3/2,a=flight.a,b=flight.b;C={s:a.s*(b.s/a.s)**e,x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e};if(u>=1)flight=null;else more=true}
 else if(aim){const s=aim.s,e=1-Math.exp(-dt/75),n=Math.abs(Math.log(s/C.s))<.002?s:C.s*(s/C.s)**e;C=keep({s:n,x:aim.wx-(aim.px-W/2)/n,y:aim.wy-(aim.py-H/2)/n});if(n===s)aim=null;else more=true}
 else if(vel){C.x-=vel[0]*dt/C.s;C.y-=vel[1]*dt/C.s;keep(C);const f=Math.exp(-dt/260);vel=[vel[0]*f,vel[1]*f];if(Math.hypot(...vel)<.02)vel=null;else more=true}
 const m=mad(),age=calm?1e5:now-t0,grow=age<(m?1300:1800),s=C.s,ox=W/2-C.x*s,oy=H/2-C.y*s;if(grow)more=true
 $('#im').style.transform=`translate(${ox}px,${oy}px) scale(${s*D})`
 $('#ov').style.transform=`translate(${more?ox:Math.round(ox*D)/D}px,${more?oy:Math.round(oy*D)/D}px)`
 // from here on, positions are inside the second layer
 const fresh=!drawn||drawn!==s||grow||!more
 if(fresh){let v='';const arc=(a,b,col,u,w,dash)=>{if(u<=0)return;const p=FQ.pl[a],q=FQ.pl[b],ax=fX(p[0])*s,ay=fY(p[1])*s,bx=fX(q[0])*s,by=fY(q[1])*s,k=.14*(bx<ax?1:-1),kx=(ax+bx)/2-(by-ay)*k,ky=(ay+by)/2+(bx-ax)*k,e=1-(1-Math.min(1,u))**3
   const d=`M${ax} ${ay}Q${ax+(kx-ax)*e} ${ay+(ky-ay)*e} ${(1-e)**2*ax+2*e*(1-e)*kx+e*e*bx} ${(1-e)**2*ay+2*e*(1-e)*ky+e*e*by}`
   v+=(dash?'':`<path d="${d}" stroke="#fffcf5" stroke-width="${w+3}" opacity=".8"/>`)+`<path d="${d}" stroke="${col}" stroke-width="${w}"${dash?' stroke-dasharray="1 7"':''}/>`}
  if(m)m.S.forEach((q,i)=>{if(q.f&&q.f!==q.p&&i<=step)arc(q.f,q.p,m.c,i<step?9:(age-450)/800,i===step?3.6:2.2,i<step)})
  else FQ.o.L.forEach(([k],i)=>arc('madinah',k,'#a87a12',(age-300-i*110)/800,2.4))
  $('#ln').innerHTML=v}
 for(const b of Ls){const x=b.x*s,y=b.y*s;let lx=b.side==='l'?x-13-b.w:b.side==='r'?x+13:x-b.w/2,ly=b.side==='t'?y-13-b.h:b.side==='b'?y+13:y-b.h/2
  if(!m){if(lx+ox<A.l&&b.k==='maghrib')ly-=52;lx=Math.max(A.l-ox,Math.min(A.r-b.w-ox,lx));ly=Math.max(A.t-oy,Math.min(A.b-b.h-oy,ly))} // a city outside the picture keeps its name at the edge
  const at_=`translate(${Math.round(lx*D)/D}px,${Math.round(ly*D)/D}px)`;if(at_!==b.v)b.e.style.transform=b.v=at_
  if(fresh)b.d.style.transform=`translate(${x}px,${y}px)`}
 drawn=s
 if(more)tick();else was=0}

// ---- moving the map
function zoom(k,px,py){flight=vel=null;const s=Math.max(.1,Math.min(2.6,(aim?aim.s:C.s)*k));aim={s,px,py,wx:C.x+(px-W/2)/C.s,wy:C.y+(py-H/2)/C.s};tick()}
const pt=new Map;let moved=0,box=null,last=0
$('#fm').addEventListener('pointerdown',e=>{if(!pt.size)moved=0;if(!cx||city()||e.target.closest('#fh'))return;box=$('#fm').getBoundingClientRect();pt.set(e.pointerId,[e.clientX,e.clientY]);flight=aim=vel=null})
addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const x=e.clientX,y=e.clientY
 if(pt.size===1){const dx=x-o[0],dy=y-o[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved>6){C.x-=dx/C.s;C.y-=dy/C.s;keep(C);const n=performance.now(),d=Math.max(8,n-last),v=vel_||[0,0];vel_=[v[0]*.6+dx/d*.4,v[1]*.6+dy/d*.4];last=n;tick()}}
 else{const q=[...pt].find(p=>p[0]!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(x-q[0],y-q[1]);moved=99;vel_=null;if(a>0){const px=(o[0]+q[0])/2-box.left,py=(o[1]+q[1])/2-box.top,nx=(x+q[0])/2-box.left,ny=(y+q[1])/2-box.top,wx=C.x+(px-W/2)/C.s,wy=C.y+(py-H/2)/C.s,s=Math.max(.1,Math.min(2.6,C.s*b/a));C=keep({s,x:wx-(nx-W/2)/s,y:wy-(ny-H/2)/s});tick()}}
 o[0]=x;o[1]=y})
let vel_=null
const up=e=>{if(!pt.delete(e.pointerId)||pt.size)return;if(moved>6&&vel_&&performance.now()-last<60&&!calm){vel=vel_;tick()}vel_=null}
addEventListener('pointerup',up);addEventListener('pointercancel',up)
$('#fm').addEventListener('click',e=>{if(moved>6){e.stopPropagation();e.preventDefault();moved=0}},true)
$('#fm').addEventListener('wheel',e=>{if(!cx||city()||e.target.closest('#fh'))return;e.preventDefault();const r=$('#fm').getBoundingClientRect();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*(e.ctrlKey?.01:.0022)),e.clientX-r.left,e.clientY-r.top)},{passive:false})
let rz;addEventListener('resize',()=>{if(cx){clearTimeout(rz);rz=setTimeout(()=>{size();draw();fly(false)},120)}})

function stop(){clearInterval(play);play=0}
function to(i){if(!mad()?.S[i])return;step=i;labels();card();fly(true)}
$('#fq').onclick=e=>{const b=e.target.closest('button');if(!b){if(sel!==-1&&e.target.closest('#ft'))go(at);return}const d=b.dataset,id=v=>isNaN(v)?v:+v,m=mad()
 if(d.t!==undefined)go(d.t)
 else if(d.p)go(at,id(d.p)===sel?undefined:id(d.p))
 else if(d.w){const k=id(d.w),s=m&&m.S[step].p,c=has(s,k)?s:Object.keys(FQ.c).find(c=>has(c,k));if(c)go(c,k)}
 else if(d.c){const n=m.S.map((s,i)=>s.p===d.c?i:-1).filter(i=>i>=0);stop();to(n.find(i=>i>step)??n[0])}
 else if(d.s){stop();to(step+ +d.s)}else if(d.i){stop();to(+d.i)}
 else if(d.a==='text'){open=!open;card();see();if(m)fly(true)}
 else if(d.a==='info'){info=!info;card()}
 else if(d.a==='lang')setLang(L==='ar'?'en':'ar',true)
 else if(d.a==='again')load()
 else if(d.a==='play'){if(play){stop();card()}else{play=setInterval(()=>{if(step<mad().S.length-1)to(step+1);else{stop();card()}},open?8000:3800);to(step===m.S.length-1?0:step+1)}}}
lang();load()

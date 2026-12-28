// The schools of fiqh: how the Companions spread, each city's teachers and students, and the four madhahib.
// fiqh.json holds the places, people and quotes; it is generated, see the README.
const $=s=>document.querySelector(s)
let L='ar'; try{if(localStorage.getItem('quraysh-lang')==='en')L='en'}catch{}
const t=(a,e)=>L==='ar'?a:e, yr=n=>L==='ar'?n.toLocaleString('ar-EG',{useGrouping:false}):''+n
const esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'), ar=s=>`<span lang="ar" dir="rtl">${esc(s)}</span>`
let FQ=null,fqAt='',fqStep=0,fqSel=-1,fqUp=false,fC={s:.3,x:1400,y:800},fF=null,fLay=[],fT0=0,fPlay=0,fRaf=0
const fB=[-9,9,66,44],fW=2730,fH=1458,fM=a=>Math.asinh(Math.tan(a*Math.PI/180)),fX=o=>(o-fB[0])/(fB[2]-fB[0])*fW,fY=a=>(fM(fB[3])-fM(a))/(fM(fB[3])-fM(fB[1]))*fH
const FBK={TF:['طبقات الفقهاء للشيرازي','al-Shirazi, Tabaqat al-Fuqaha'],IL:['العلل لابن المديني','Ibn al-Madini, al-‘Ilal'],IM:['إعلام الموقعين لابن القيم','Ibn al-Qayyim, I‘lam al-Muwaqqi‘in',1],SN:['سير أعلام النبلاء للذهبي','al-Dhahabi, Siyar A‘lam al-Nubala’',1],KH:['مقدمة ابن خلدون','Ibn Khaldun, al-Muqaddimah'],SY:['أخبار أبي حنيفة للصيمري','al-Saymari, Akhbar Abi Hanifah'],TM:['ترتيب المدارك للقاضي عياض','Qadi ‘Iyad, Tartib al-Madarik',1],MA:['مناقب الإمام أحمد لابن الجوزي','Ibn al-Jawzi, Manaqib Ahmad'],MS:['مناقب الشافعي للبيهقي','al-Bayhaqi, Manaqib al-Shafi‘i',1]}
const fQt=q=>`<p class="qt" lang="ar" dir="rtl">«${esc(q[0])}»</p><p class="qs">${t(...FBK[q[1]])} ${FBK[q[1]][2]?yr(q[2])+'/':''}${yr(q[3])}</p>`
const fSm=()=>innerWidth<=900,fCalm=matchMedia('(prefers-reduced-motion:reduce)').matches
const fName=k=>typeof k==='number'?FQ.n[k][2]:FQ.out[k][0],AH=()=>t(' هـ',' AH')
const fDied=k=>{const[y,q]=typeof k==='number'?FQ.n[k].slice(3):[FQ.out[k][1],0];return y?t('ت ','d. ')+['',t('قبل ','before '),t('بعد ','after '),t('نحو ','about ')][q]+yr(y)+AH():typeof k==='number'&&FQ.n[k][5]?t('صحابي','Companion'):''}
const fOrb=k=>`<i${typeof k==='number'&&FQ.n[k][5]?' class="co"':''}></i>` // blue for a Companion
const fIm=k=>Object.entries(FQ.m).find(([,m])=>m.i===k),fMad=()=>FQ&&FQ.m[fqAt],fCity=()=>FQ&&FQ.c[fqAt],pl=k=>t(FQ.pl[k][2],FQ.pl[k][3])
const fChip=k=>`<button data-w="${k}">${fOrb(k)}${ar(fName(k))}</button>`
const fIc=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`
const fHome={madinah:'maliki',kufa:'hanafi',baghdad:'hanbali',misr:'shafii'}

// the address: #kufa, #hanafi, or #kufa.7153 for one person in a city
const fKey=k=>typeof k==='number'?FQ.n[k][0]:k,fOf=v=>{const e=Object.entries(FQ.n).find(e=>e[1][0]===v);return e?+e[0]:v},fHas=(c,k)=>FQ.c[c]?.L.some(l=>l[2].some(x=>x[0]===k))
function route(){if(!FQ)return;const[a,b]=location.hash.slice(1).split('.'),at=FQ.c[a]||FQ.m[a]?a:'',first=!$('#fi'),same=at===fqAt&&!first,k=b?fOf(b):-1
 fqSel=fHas(at,k)?k:-1
 if(same&&fCity()){if(fqSel!==-1&&fSm())fqUp=true;fPanel();fLines();return fSee()}
 fqAt=at;if(!same){fqStep=0;fPlayOff();fqUp=!!FQ.m[at]||fqSel!==-1}
 fqDraw();fGo(!first);fSee()}
const load=()=>{$('#fm').innerHTML=`<p class="hm">${t('لحظة…','One moment…')}</p>`
 fetch('fiqh.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{FQ=d;route()}).catch(()=>{$('#fm').innerHTML=`<div class="hm"><p>${t('تعذر تحميل الخريطة. تحقق من الاتصال ثم أعد المحاولة.','The map could not be loaded. Check your connection and try again.')}</p><button class="b" data-a="again">${t('إعادة','Try again')}</button></div>`})}
const go=(at,k)=>{const h=at+(k===undefined?'':'.'+fKey(k));if(location.hash.slice(1)!==h)location.hash=h}
function setLang(l,save){if(l===L)return;L=l;if(save)try{localStorage.setItem('quraysh-lang',L)}catch{}lang();if(FQ){fqDraw();fGo(false)}}
const lang=()=>{document.documentElement.lang=L;document.documentElement.dir=L==='ar'?'rtl':'ltr';document.title=t('المدارس','Schools')}
addEventListener('storage',e=>{if(e.key==='quraysh-lang')setLang(e.newValue==='en'?'en':'ar')})
addEventListener('hashchange',route)

function fqDraw(){if(!FQ)return;const M=$('#fm');
 if(!$('#fi'))M.innerHTML='<div id="fv"><img id="fi" src="fiqh.webp" alt="" draggable="false"><svg id="fs"></svg><div id="fc"></div></div><div id="ft"></div><div id="fh"></div>'
 $('#fh').innerHTML=`<div class="ht"><h1>${t('المدارس','Schools')}</h1><div>${fCity()?'':`<button class="b" data-z="1.5" aria-label="${t('تكبير','Zoom in')}">${fIc('M12 5v14M5 12h14')}</button><button class="b" data-z=".667" aria-label="${t('تصغير','Zoom out')}">${fIc('M5 12h14')}</button>`}<button class="b" data-a="lang">${t('English','العربية')}</button></div></div>
<div class="fk"><button data-t="" aria-pressed="${!fqAt}">${t('كل المدن','All cities')}</button>${Object.entries(FQ.m).map(([k,m])=>`<button data-t="${k}" aria-pressed="${k===fqAt}" style="--m:${m.c}"><i></i>${t(...m.n)}</button>`).join('')}</div>
<div class="fk c" id="fk">${Object.keys(FQ.c).map(k=>`<button data-t="${k}" aria-pressed="${k===fqAt}">${t(...({maghrib:fSm()?['المغرب','West']:['المغرب والأندلس','West, al-Andalus'],sham:['الشام','Sham']}[k]||FQ.pl[k].slice(2)))}</button>`).join('')}</div>`
 M.classList.toggle('tree',!!fCity());fTree();fCards();fPanel()}

// ---- the side panel: the story of what the map shows
function fPanel(){const A=$('#fp'),c=fCity(),m=fMad();A.classList.toggle('up',fqUp);$('#fm').classList.toggle('up',fqUp);let ttl,sub,h=''
 if(c&&fqSel!==-1){const k=fqSel,q=FQ.q[k],L_=c.L.flatMap(l=>l[2]),me=L_.find(x=>x[0]===k),te=me?me[1].map(fId):[],st=L_.filter(x=>x[1].map(fId).includes(k)).map(x=>x[0]),im=fIm(k)
  ttl=ar(fName(k));sub=fDied(k)
  h=`<button class="bk1" data-a="city">${fIc(L==='ar'?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')}${pl(fqAt)}</button><h2>${ar(typeof k==='number'?FQ.n[k][1]:fName(k))}</h2><p class="fd">${sub}</p>${q?fQt(q):''}`
  if(te.length)h+=`<h3>${t('أخذ عن','Learned from')}</h3><div class="cp">${te.map(fChip).join('')}</div>`
  if(st.length)h+=`<h3>${t('أخذ عنه','Taught')}</h3><div class="cp">${st.map(fChip).join('')}</div>`
  h+=`<div class="tb">${im?`<button class="b go" style="background:${im[1].c}" data-t="${im[0]}">${t('كيف نشأ المذهب '+im[1].n[0],'How the '+im[1].n[1]+' madhhab began')}</button>`:''}${typeof k==='number'?`<a class="b go" target="_top" href="/taqrib/#net-${FQ.n[k][0]}">${t('الشجرة وخط الحياة','Tree and timeline')}</a><a class="b" target="_top" href="/taqrib/#${FQ.n[k][0]}">${t('الترجمة في التقريب','Entry in the Taqrib')}</a>`:`<p class="qs">${t('ليست له ترجمة في «التقريب».','He has no entry in the Taqrib.')}</p>`}</div>`}
 else if(c){ttl=pl(fqAt);sub=t('فقهاؤها طبقة بعد طبقة','Its fuqaha, generation by generation');h=`<h2>${ttl}</h2><p class="fx">${esc(t(...c.t))}</p>${c.q.map(fQt).join('')}`
  const M_=Object.entries(FQ.m).filter(([,m])=>m.S.some(s=>s.p===fqAt));if(M_.length)h+=`<h3>${t('مذاهب مرت بها','Madhahib that passed through it')}</h3>${fMs(M_)}`
  h+=`<p class="hn">${t('الخطوط من الشيخ إلى تلميذه، وكلها من قوائم المزي في «تهذيب الكمال» أو من كتاب مذكور. وقد ذُكر المشهورون فقط. اختار الأسماء وجمعها برنامج، ولم يراجعها أهل العلم.','Lines run from teacher to student, and every line is in al-Mizzi’s lists in Tahdhib al-Kamal or in a book named here. Only well known people are shown. The names were chosen and put together by a computer and no scholar has reviewed them.')}</p>`}
 else if(m){const s=m.S[fqStep],n=m.S.length;ttl=t('المذهب '+m.n[0],m.n[1]+' madhhab');sub=t(...s.h)
  h=`<h2>${ttl}</h2><div class="fst" style="--m:${m.c}"><div class="fsn"><button class="b" data-s="-1" ${fqStep?'':'disabled'} aria-label="${t('السابق','Previous')}">${fIc(L==='ar'?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')}</button><span>${yr(fqStep+1)} / ${yr(n)}</span><button class="b" data-s="1" ${fqStep<n-1?'':'disabled'} aria-label="${t('التالي','Next')}">${fIc(L==='ar'?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')}</button><button class="b pl" data-a="play">${fPlay?t('إيقاف','Stop'):t('تشغيل','Play')}</button></div>
<h3>${esc(t(...s.h))}</h3><p class="fd">${pl(s.p)}${s.y?' · '+t(s.y,s.y.replace(/[٠-٩]/g,d=>d.charCodeAt()-1632).replace('هـ','AH')):''}</p><p class="fx">${esc(t(...s.t))}</p>${s.w.length?`<div class="cp">${s.w.map(fChip).join('')}</div>`:''}${s.q.map(fQt).join('')}${FQ.c[s.p]?`<div class="tb"><button class="b" data-t="${s.p}">${t('فقهاء '+pl(s.p),'Fuqaha of '+pl(s.p))}</button></div>`:''}</div>
<ol class="fsl" style="--m:${m.c}">${m.S.map((s,i)=>`<li><button data-i="${i}" aria-current="${i===fqStep}"><b>${yr(i+1)}</b><span>${esc(t(...s.h))}<small>${pl(s.p)}</small></span></button></li>`).join('')}</ol>`}
 else{ttl=t('كيف انتشر الفقه','How fiqh spread');sub=t('اضغط مدينة أو مذهبًا','Press a city or a madhhab');h=`<h2>${ttl}</h2><p class="fx">${esc(t(...FQ.o.t))}</p>${FQ.o.q.map(fQt).join('')}<h3>${t('كيف نشأت المذاهب الأربعة','How the four madhahib came to be')}</h3>${fMs(Object.entries(FQ.m))}<p class="hn">${t('العبارات بين القوسين منقولة بنصها من الكتاب المذكور تحتها، من نسخ OpenITI الرقمية. وما سواها تلخيص كتبه برنامج، ولم يراجعه أهل العلم. وسنوات الوفاة من «التقريب»، ومن ليس فيه فمن الكتب المذكورة. والفقهاء أكثر من هؤلاء بكثير.','Words in quotation marks are quoted exactly from the book named below them, from OpenITI digital copies. Death years are from the Taqrib, or from the books named here for those who are not in it. The rest is a summary written by a computer, and no scholar has reviewed it. There were many more fuqaha than these.')}</p>`}
 A.innerHTML=`<button id="fe" aria-expanded="${fqUp}"><span><b>${ttl}</b><small>${sub}</small></span><em>${fqUp?fBack():t('اقرأ','Read')}${fIc('M5 15l7-7 7 7')}</em></button>`+h;A.scrollTop=0}
const fBack=()=>fCity()?t('الشجرة','Tree'):t('الخريطة','Map')
const fMs=a=>`<div class="fms">${a.map(([k,m])=>`<button data-t="${k}" style="--m:${m.c}"><b>${t(...m.n)}</b><small>${ar(fName(m.i))}</small></button>`).join('')}</div>`
const fId=x=>typeof x==='string'&&x[0]==='@'?+x.split(':')[1]:x

// ---- one city's people: rows of cards, with a line from each teacher to his student
function fTree(){const T=$('#ft'),c=fCity();if(!c){T.innerHTML='';return}
 T.innerHTML=`<div id="fg"><svg></svg><h2>${pl(fqAt)}</h2>${c.L.map(l=>`<div class="fl"><span>${t(l[0],l[1])}</span></div><div class="fr">${l[2].map(([k,te])=>{const g=te.filter(x=>typeof x==='string'&&x[0]==='@'),im=fIm(k);return`<button class="fn${im?' im':''}" data-p="${k}"${im?` style="--m:${im[1].c}"`:''}>${fOrb(k)}<b>${ar(fName(k))}</b><small>${fDied(k)}</small>${g.length?`<em>${t('عن ','from ')}${g.map(x=>ar(fName(fId(x)))+t('، ',', ')+pl(x.slice(1).split(':')[0])).join(t(' و',' and '))}</em>`:''}</button>`}).join('')}</div>`).join('')}</div>`
 T.scrollTop=0;fLines();document.fonts?.ready.then(()=>fCity()&&fLines())}
function fLines(){const G=$('#fg'),c=fCity();if(!G||!c)return;const s=G.querySelector('svg'),r=G.getBoundingClientRect(),at={};for(const b of G.querySelectorAll('.fn')){const q=b.getBoundingClientRect();at[b.dataset.p]=[q.left-r.left+q.width/2,q.top-r.top,q.bottom-r.top,b]}
 const E=c.L.flatMap(l=>l[2].flatMap(([k,te])=>te.filter(x=>at[x]).map((x,i)=>[x,k,i]))),first=k=>E.find(e=>e[1]===k&&!e[2]),gold=new Map
 for(const k in at){const im=fIm(isNaN(k)?k:+k);if(im&&(fHome[fqAt]===im[0]||fqAt==='makkah'))for(let e=first(+k);e;e=first(e[0]))gold.set(e,im[1].c)}
 s.style.width=r.width+'px';s.style.height=r.height+'px'
 const mine=e=>e[0]===fqSel||e[1]===fqSel
 s.innerHTML=[...E].sort((a,b)=>(gold.has(a)-gold.has(b))||(mine(a)-mine(b))).map(e=>{const a=at[e[0]],b=at[e[1]],y=(b[1]-a[2]),m=Math.min(60,Math.max(22,y*.5)),on=fqSel===-1||mine(e),g=gold.get(e);return`<path d="M${a[0]} ${a[2]}C${a[0]} ${a[2]+m} ${b[0]} ${b[1]-m} ${b[0]} ${b[1]}" stroke="${fqSel!==-1&&on?'#26211a':g||'#cbb68c'}" stroke-width="${fqSel!==-1&&on?2.4:g?3:e[2]?1.1:1.8}" opacity="${on?1:.18}"/>`}).join('')
 const near=new Set(E.filter(mine).flatMap(e=>[e[0],e[1]]));for(const k in at){const id=isNaN(k)?k:+k,b=at[k][3];b.classList.toggle('dim',fqSel!==-1&&id!==fqSel&&!near.has(id));b.setAttribute('aria-pressed',id===fqSel)}}

// ---- the map
const fStops=()=>{const m=fMad();return m?[...new Set(m.S.slice(0).map(s=>s.p))]:['madinah',...FQ.o.L.map(o=>o[0]),'baghdad','khurasan','maghrib']}
function fCards(){const m=fMad(),C=$('#fc');if(fCity()){C.innerHTML='';fLay=[];return}
 const seen=new Set(m?m.S.slice(0,fqStep+1).map(s=>s.p):[])
 fLay=fStops().map(k=>{const p=FQ.pl[k],c=FQ.c[k],now=m&&m.S[fqStep].p===k,h=m?`<b>${t(p[2],p[3])}</b><span class="fnn">${m.S.map((s,i)=>s.p===k?`<u class="${i===fqStep?'on':i<fqStep?'dn':''}">${yr(i+1)}</u>`:'').join('')}</span>`:`<b>${t(p[2],p[3])}</b>${c.s.length?`<small>${c.s.slice(0,fSm()?1:2).map(x=>ar(fName(x))).join(t('، ',', '))}</small>`:''}`
  return{k,x:fX(p[0]),y:fY(p[1]),now,off:m&&!seen.has(k),h,mh:m?'':fHome[k]||''}})
 C.innerHTML=fLay.map(b=>`<i class="fdot${b.now?' now':''}${b.off?' off':''}" style="--m:${m?m.c:'#26211a'}"></i><div dir="${L==='ar'?'rtl':'ltr'}" class="fcd${b.now?' now':''}${b.off?' off':''}" style="--m:${m?m.c:'#26211a'}"><button ${m?`data-c="${b.k}"`:`data-t="${b.k}"`}>${b.h}</button>${b.mh?`<button class="mh" data-t="${b.mh}" style="--m:${FQ.m[b.mh].c}">${t('المذهب '+FQ.m[b.mh].n[0],FQ.m[b.mh].n[1])}</button>`:''}</div>`).join('')
 const e=C.children;fLay.forEach((b,i)=>{b.d=e[i*2];b.c=e[i*2+1];b.w=b.c.offsetWidth;b.hh=b.c.offsetHeight;b.dx=b.dy=0;b.first=1})}
function fArea(){const M=$('#fm'),w=M.clientWidth,h=M.clientHeight,top=($('#fh')?.offsetHeight||150)+4,bot=fSm()?(fqUp?Math.min(h*.5,460):66)+8:16;return{l:12,r:w-12,t:top,b:Math.max(top+120,h-bot),w,h}}
function fFrame(ks,min){const A=fArea(),q=ks.map(k=>FQ.pl[k]),xs=q.map(p=>fX(p[0])),ys=q.map(p=>fY(p[1])),sm=fSm(),px=sm?62:110,py=sm?44:64,x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),s=Math.min((A.r-A.l-2*px)/Math.max(x1-x0,min),(A.b-A.t-2*py)/Math.max(y1-y0,min*.6));return{s:Math.max(.12,Math.min(2.2,s)),x:(x0+x1)/2-((A.l+A.r)/2-A.w/2)/s,y:(y0+y1)/2-((A.t+A.b)/2-A.h/2)/s}}
const fView=()=>{const m=fMad();if(fCity())return fFrame([fqAt],260);if(m){const s=m.S[fqStep];return fFrame(s.f?[s.f,s.p]:[s.p,...(fqStep?[m.S[fqStep-1].p]:[])],700)}return fFrame(['misr','sham','kufa','basra','yemen','madinah'],300)}
function fGo(ani){const to=fView();fT0=performance.now();if(!ani||fCalm){fC=to;fF=null}else fF={a:{...fC},b:to,t:performance.now(),d:900};fPlace(to);fTick()}
// each card finds a free spot beside its dot; one with no room shows only the dot and the name comes on zooming in
const fEnds=['sham','misr'] // little room beside these on a phone, so they choose first
function fPlace(c){const A=fArea(),box=[],P_=b=>[(b.x-c.x)*c.s+A.w/2,(b.y-c.y)*c.s+A.h/2];for(const b of fLay){const[x,y]=P_(b);box.push([x-9,y-9,x+9,y+9])}
 const hit=q=>box.some(b=>q[0]<b[2]+3&&q[2]>b[0]-3&&q[1]<b[3]+3&&q[3]>b[1]-3)
 for(const b of[...fLay].sort((a,b)=>(b.now||0)-(a.now||0)||fEnds.indexOf(b.k)-fEnds.indexOf(a.k))){const[x,y]=P_(b),w=b.w,h=b.hh;b.free=false
  if(x>A.l-10&&x<A.r+10&&y>A.t-10&&y<A.b+10)for(const g of[12,24,40,60,84]){for(let n=0;n<16&&!b.free;n++){const a=n*Math.PI/8-(n%2?.0:0),cx=Math.cos(a),sy=Math.sin(a),e=Math.min(w/2/Math.max(.001,Math.abs(cx)),h/2/Math.max(.001,Math.abs(sy))),X_=x+cx*(g+e),Y_=y+sy*(g+e),q=[X_-w/2,Y_-h/2,X_+w/2,Y_+h/2];if(q[0]<A.l||q[2]>A.r||q[1]<A.t||q[3]>A.b||hit(q))continue;b.tx=X_-x;b.ty=Y_-y;b.free=true;box.push(q)}if(b.free)break}
  if(b.free&&b.first){b.dx=b.tx;b.dy=b.ty;b.first=0}}}
function fTick(){if(!fRaf)fRaf=requestAnimationFrame(fPaint)}
function fPaint(now){fRaf=0;if(!$('#fi'))return;let go=false
 if(fF){const u=Math.min(1,(now-fF.t)/fF.d),e=u<.5?4*u**3:1-(-2*u+2)**3/2,a=fF.a,b=fF.b;fC={s:Math.exp(Math.log(a.s)+(Math.log(b.s)-Math.log(a.s))*e),x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e};if(u>=1)fF=null;else go=true}
 const M=$('#fm'),w=M.clientWidth,h=M.clientHeight,X=x=>(x-fC.x)*fC.s+w/2,Y=y=>(y-fC.y)*fC.s+h/2;$('#fi').style.transform=`translate(${X(0)}px,${Y(0)}px) scale(${fC.s})`
 let sv='';const m=fMad(),arc=(a,b,col,u,wd,dash)=>{if(u<=0)return;const A=[X(fX(FQ.pl[a][0])),Y(fY(FQ.pl[a][1]))],B=[X(fX(FQ.pl[b][0])),Y(fY(FQ.pl[b][1]))],dx=B[0]-A[0],dy=B[1]-A[1],k=.14*(dx<0?1:-1),c=[(A[0]+B[0])/2-dy*k,(A[1]+B[1])/2+dx*k],e=1-(1-Math.min(1,u))**3,c2=[A[0]+(c[0]-A[0])*e,A[1]+(c[1]-A[1])*e],pt=v=>[(1-v)**2*A[0]+2*v*(1-v)*c[0]+v*v*B[0],(1-v)**2*A[1]+2*v*(1-v)*c[1]+v*v*B[1]],E=pt(e),d=`M${A}Q${c2} ${E}`
   sv+=`<path d="${d}" stroke="#fffcf5" stroke-width="${wd+3}" opacity=".85"/><path d="${d}" stroke="${col}" stroke-width="${wd}"${dash?' stroke-dasharray="1 7"':''}/>`
   if(u>=1&&Math.hypot(dx,dy)>40){const p=pt(.55),q=pt(.58),r=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;sv+=`<path d="M6 0L-5 -5.5L-5 5.5Z" fill="${col}" stroke="none" transform="translate(${p}) rotate(${r})"/>`}}
 const age=fCalm?1e5:now-fT0
 if(m){m.S.forEach((s,i)=>{if(s.f&&s.f!==s.p&&i<=fqStep)arc(s.f,s.p,m.c,i<fqStep?9:(age-500)/900,i===fqStep?3.4:2,i<fqStep)});if(age<1500)go=true}
 else if(!fCity()){FQ.o.L.forEach(([k],i)=>arc('madinah',k,'#a87a12',(age-500-i*130)/900,2.6));if(age<2400)go=true}
 for(const b of fLay){const x=X(b.x),y=Y(b.y),q=fCalm||b.first?1:.2;if(b.free&&(Math.abs(b.tx-b.dx)+Math.abs(b.ty-b.dy)>.6)){b.dx+=(b.tx-b.dx)*q;b.dy+=(b.ty-b.dy)*q;go=true}
  b.d.style.transform=`translate(${x}px,${y}px)`;b.c.style.transform=`translate(${x+b.dx-b.w/2}px,${y+b.dy-b.hh/2}px)`;b.c.classList.toggle('hid',!b.free)
  if(b.free){const l=x+b.dx-b.w/2,r=l+b.w,t_=y+b.dy-b.hh/2,B=t_+b.hh;sv+=`<path d="M${x} ${y}L${Math.max(l,Math.min(r,x))} ${Math.max(t_,Math.min(B,y))}" stroke="#8f7a52" stroke-width="1.4" opacity="${b.off?.3:.8}"/>`}}
 $('#fs').innerHTML=sv;if(go)fTick()}
function fBound(){fC.s=Math.max(.1,Math.min(3,fC.s));fC.x=Math.max(0,Math.min(fW,fC.x));fC.y=Math.max(0,Math.min(fH,fC.y))}
function fZoom(k,x,y,d){const M=$('#fm'),s=Math.max(.1,Math.min(3,fC.s*k)),f=s/fC.s,b={s,x:fC.x+(x-M.clientWidth/2)/fC.s*(1-1/f),y:fC.y+(y-M.clientHeight/2)/fC.s*(1-1/f)};if(d)fF={a:{...fC},b,t:performance.now(),d};else{fF=null;fC=b;fBound()}fPlace(b);fTick()}
const fp_=new Map;let fMv=0
$('#fm').addEventListener('pointerdown',e=>{if(!FQ||fCity()||e.target.closest('#fh'))return;fp_.set(e.pointerId,[e.clientX,e.clientY]);if(fp_.size===1)fMv=0;fF=null})
addEventListener('pointermove',e=>{const o=fp_.get(e.pointerId);if(!o)return;const x=e.clientX,y=e.clientY,r=$('#fm').getBoundingClientRect();if(fp_.size===1){fMv+=Math.abs(x-o[0])+Math.abs(y-o[1]);if(fMv>6){fC.x-=(x-o[0])/fC.s;fC.y-=(y-o[1])/fC.s;fBound();fTick()}}else{const q=[...fp_].find(p=>p[0]!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(x-q[0],y-q[1]);fMv=99;if(a>0)fZoom(b/a,(x+q[0])/2-r.left,(y+q[1])/2-r.top)}o[0]=x;o[1]=y})
const fUp=e=>{if(!fp_.delete(e.pointerId)||fp_.size)return;if(fMv>6){fPlace(fC);fTick()}}
addEventListener('pointerup',fUp);addEventListener('pointercancel',fUp)
$('#fm').addEventListener('click',e=>{if(fMv>6){e.stopPropagation();e.preventDefault();fMv=0}},true)
$('#fm').addEventListener('wheel',e=>{if(!FQ||fCity()||e.target.closest('#fh'))return;e.preventDefault();const r=$('#fm').getBoundingClientRect();fZoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*(e.ctrlKey?.01:.002)),e.clientX-r.left,e.clientY-r.top)},{passive:false})
let fRz;addEventListener('resize',()=>{if(FQ){clearTimeout(fRz);fRz=setTimeout(()=>{fqDraw();fGo(false)},120)}})

function fPlayOff(){clearInterval(fPlay);fPlay=0}
function fStepTo(i){const m=fMad();if(!m||!m.S[i])return;fqStep=i;fCards();fPanel();fGo(true)}
function fSee(){if(fqSel===-1||!fSm())return;const T=$('#ft'),b=$(`.fn[data-p="${fqSel}"]`);if(b)T.scrollTo({top:T.scrollTop+b.getBoundingClientRect().top-$('#fh').getBoundingClientRect().bottom-18,behavior:fCalm?'auto':'smooth'})}
$('#fq').onclick=e=>{const b=e.target.closest('button');if(!b){if(fqSel!==-1&&e.target.closest('#ft'))go(fqAt);return}const d=b.dataset,id=v=>isNaN(v)?v:+v
 if(b.id==='fe'){fqUp=!fqUp;$('#fp').classList.toggle('up',fqUp);$('#fm').classList.toggle('up',fqUp);b.ariaExpanded=fqUp;b.querySelector('em').firstChild.data=fqUp?fBack():t('اقرأ','Read');$('#fp').scrollTop=0;if(!fCity())fGo(true)}
 else if(d.t!==undefined)go(d.t)
 else if(d.z)fZoom(+d.z,$('#fm').clientWidth/2,$('#fm').clientHeight/2,250)
 else if(d.p)go(fqAt,id(d.p)===fqSel?undefined:id(d.p))
 else if(d.w){const k=id(d.w),s=fCity()?fqAt:fMad()&&fMad().S[fqStep].p,c=fHas(s,k)?s:Object.keys(FQ.c).find(c=>fHas(c,k));if(c)go(c,k)}
 else if(d.c){const m=fMad(),n=m.S.map((s,i)=>s.p===d.c?i:-1).filter(i=>i>=0);fPlayOff();fStepTo(n.find(i=>i>fqStep)??n[0])}
 else if(d.s){fPlayOff();fStepTo(fqStep+ +d.s)}else if(d.i){fPlayOff();fStepTo(+d.i)}
 else if(d.a==='city')go(fqAt)
 else if(d.a==='lang')setLang(L==='ar'?'en':'ar',true)
 else if(d.a==='again')load()
 else if(d.a==='play'){if(fPlay)fPlayOff();else{fPlay=setInterval(()=>{if(fqStep<fMad().S.length-1)fStepTo(fqStep+1);else{fPlayOff();fPanel()}},7000);if(fqStep===fMad().S.length-1)return fStepTo(0);if(fqStep<fMad().S.length-1)return fStepTo(fqStep+1)}fPanel()}}
lang();load()

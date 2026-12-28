// Reads the narrators out of a hadith's chain and finds each one in Taqrib al-Tahdhib.
// Used by the page, and by the script that builds links.json from al-Mizzi's Tahdhib al-Kamal.
(function(root){
const plain=s=>s.replace(/[\u064b-\u065f\u0670\u0640\u06d6-\u06ed\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه').replace(/ء/g,'')
const clean=s=>plain(s).replace(/(^|\s)(و?)عبدال/g,'$1$2عبد ال').replace(/(^|\s)(و?)ابن(?=\s|$)/g,'$1$2بن').replace(/(^|\s)(و?)(?:ابي|ابا)(?=\s|$)/g,'$1$2ابو').replace(/(^|\s)اسماعيل|(^|\s)اسمعيل/g,' اسماعيل').replace(/(^|\s)اسحق/g,' اسحاق').replace(/(^|\s)(سفين)(?=\s|$)/g,' سفيان').replace(/(^|\s)هرون/g,' هارون').replace(/(^|\s)معويه/g,' معاويه').replace(/ابراهيم|ابرهيم/g,'ابراهيم').replace(/عبد الرحمان/g,'عبد الرحمن').replace(/طاووس/g,'طاوس').replace(/داوود/g,'داود').replace(/مسيب|مسييب/g,'مسيب').replace(/(^|\s)بابو(?=\s)|(^|\s)باب[يا](?=\s)/g,' ابو').replace(/(^|\s)بابن(?=\s)/g,' بن').replace(/(^|\s)بنت|(^|\s)ابنه(?=\s)/g,' بنت').replace(/\s+/g,' ').trim()
// الحسن and حسن, الليث and ليث are the same name
const de=w=>w&&w.startsWith('ال')&&w.length>4&&w!=='الله'?w.slice(2):w
const isAl=w=>w.startsWith('ال')&&w.length>4
const GLOSS=/ (?:ثقه|صدوق|مقبول|مقبوله|مجهول|مجهوله|ضعيف|متروك|مستور|صحابي|صحابيه|لا يعرف|لين|مات|ماتت|من (?:كبار |صغار )?(?:الاولي|الثانيه|الثالثه|الرابعه|الخامسه|السادسه|السابعه|الثامنه|التاسعه|العاشره|الحاديه)) .*/

let SHORT=new Map
let N=0,PP=[],IDX=new Map,LINK=null,HASL=null
// people: [{t:title, x:entry text, aka, extra, refs:[names], g, s:weight}]
function load(people){
 N=people.length;IDX=new Map
 PP=people.map((p,i)=>{
  const head=clean(p.x+' ').replace(GLOSS,' '),title=clean(p.t).split(' '),
   w=(title.join(' ')+' | '+head+' | '+clean(p.extra||'')).split(/\s+/),set=new Set(w),bi=new Set
  for(let k=0;k<w.length-1;k++)if(w[k]==='ابو'||w[k]==='بن'||w[k]==='ام'||w[k]==='بنت')bi.add(w[k]+' '+w[k+1]+(w[k+1]==='عبد'||w[k+1]==='ابو'?' '+w[k+2]:'')),bi.add(w[k]+' '+de(w[k+1])+(w[k+1]==='عبد'||w[k+1]==='ابو'?' '+w[k+2]:''))
  const alias=[...clean(p.x).matchAll(/(?:المعروف|يعرف|المشهور|يقال له) (?:ب(?=بن))?(بن (?:ابو )?\S+)/g)].map(m=>m[1])
  for(const a of alias)bi.add(a),bi.add('بن '+de(a.slice(3)))
  const own=new Set;w.forEach((a,k)=>{if((a==='ابو'||a==='ام')&&!/^(?:بن|بنت|مولي|عن|و?اسم|اخو|اخي|والد|وابوه|صاحب|زوج)$/.test(w[k-1]||''))own.add(a+' '+w[k+1]+(w[k+1]==='عبد'?' '+w[k+2]:''))})
  // ancestry as a list of names, "عبد الله" kept together
  const names=toNames((title.length>1?title:head.split(' ').slice(0,12)))
  const long=toNames(clean(p.extra||'').split(/[|]/)[0].split(' ').filter(Boolean).slice(0,30))
  const known=[...(p.aka?clean(p.aka).split('،').map(s=>s.trim()):[]),...(p.refs||[]).map(clean)]
  for(const m of clean(p.x).matchAll(/(?:لقبه|يلقب|الملقب|المعروف|يعرف|المشهور) (?:ب(?=\S{3}))?(\S{3,})/g))if(!/^(?:بن|ابو|كان|هو|ايضا)$/.test(m[1])&&m[1]!=='ابو')known.push(m[1])
  const o={i,txt:clean(p.t+' | '+p.x+' | '+(p.aka||'')),first:names.first,line:names.line,line2:long.first===names.first?long.line:[],set,bi,own,known,g:p.g,y:p.y||0,bare:!p.extra,s:p.s||0,title}
  const keys=new Set([names.first,...[...own],...known.flatMap(k=>[k,de(k.split(' ')[0])]),...[...bi].filter(b=>b.startsWith('بن ')),...[...set].filter(isAl)])
  // "Zayd ibn Aslam, from a man": an entry about the unnamed man, not a second Zayd
  if(!p.g&&p.x.startsWith(p.t+' عن '))keys.clear()
  for(const k of keys){if(!IDX.has(k))IDX.set(k,[]);IDX.get(k).push(i)}
  return o})
}
// "عمر بن عبد الله بن الزبير القرشي" -> first: عمر, line: [عبد الله, الزبير], rest: [القرشي]
function toNames(w){let k=0;const take=()=>{let a=w[k++]||'';if(a==='عبد'||a==='عبيد'&&w[k]==='الله'||a==='ابو'||a==='ام')a+=' '+(w[k]?w[k++]:'');if(a==='ابو عبد'||a==='ام عبد')a+=' '+(w[k]?w[k++]:'');return a.includes(' ')?a:de(a)}
 const o={kunya:'',first:'',line:[],rest:[]};if(!w.length)return o
 if((w[0]==='ابو'||w[0]==='ام')){o.kunya=w[k++]+' '+(w[k]||'');k++;if(w[k-1]==='عبد'&&w[k])o.kunya+=' '+w[k++];if(k<w.length&&w[k]!=='بن'&&w[k]!=='بنت'&&w[k]!=='مولي'&&(!isAl(w[k])||w[k+1]==='بن'))o.first=take()}
 else if(w[0]==='بن'||w[0]==='بنت'){k++;o.son=take()}else{if(isAl(w[0]))o.nis=w[0];o.first=take()}
 while(k<w.length){if(w[k]==='مولي'&&k+1<w.length){o.mw=w.slice(k).join(' ');break}if((w[k]==='بن'||w[k]==='بنت')&&k+1<w.length){k++;o.line.push(take())}else if(w[k]==='ابو'&&k+1<w.length)o.rest.push(take());else o.rest.push(w[k++])}
 if(!o.first&&o.kunya&&!o.line.length&&!o.rest.length)o.only=1
 return o}
const has=(p,n)=>n.includes(' ')?(n.startsWith('ابو ')||n.startsWith('ام ')?p.own.has(n)||p.bi.has(n):p.x_?.includes(n)||p.line.includes(n)||p.line2.includes(n)||p.first===n):p.set.has(n)
function lineScore(p,line){let best=-9;for(const L of [p.line,p.line2]){let k=0,s=0,ok=true;for(let a=0;a<line.length;a++){let z=L.indexOf(line[a],k);if(z<0){ok=false;break}s-=(z-k)*(a?.1:.22);k=z+1}if(ok)best=Math.max(best,s)}
 return best}
function score(q,p){let s=0
 const full=q.full,sh=p.short&&p.short.has(full),kn=sh||full.includes(' ')&&p.known.includes(full)||!full.includes(' ')&&q.first!==p.first&&p.known.includes(full)
 if(kn)s+=sh?1.2:.4
 if(p.usual&&p.usual.has(full))s+=.5
 if(q.kunya){if(!p.own.has(q.kunya))return kn?1:0;s+=q.only?.75:.9;if(q.only&&p.title[0]+' '+p.title[1]===q.kunya)s+=.12}
 if(q.first){
  if(q.first===p.first)s+=q.kunya?.4:.8
  else if(!q.kunya&&q.nis&&p.set.has(q.nis))s+=.55
  else if(!kn)return 0}
 if(q.son){if(!p.bi.has('بن '+q.son)&&!p.line.includes(q.son)&&!kn)return 0;s+=.55-(p.line.includes(q.son)?p.line.indexOf(q.son)*.05:.1)}
 if(q.line.length){let l=lineScore(p,q.line);if(l<-5){if(kn)l=0;else{ // a nickname in place of the father's name, as in "ابو بكر بن ابو شيبه"
    if(q.line.every(a=>p.bi.has('بن '+a)))l=-.15;else return 0}}s+=.25*q.line.length+l}
 if(q.rest.length){let h=0;for(const r of q.rest)if(has(p,r))h++;const m=q.rest.length-h;if(m&&!h&&!q.line.length&&!kn)return 0;s+=.22*h-.28*m}
 if(q.mw)s+=p.txt.includes(q.mw)?.35:-.15
 return Math.max(0,s)}
function match(name){let r=match1(name);if(r.length)return r
 const w=clean(name).split(' ');if(/^و(?=\S{2})/.test(w[0])&&(r=match1([w[0].slice(1),...w.slice(1)].join(' '))).length)return r
 if(/\S{3}ا$/.test(w[0])&&(r=match1([w[0].slice(0,-1),...w.slice(1)].join(' '))).length)return r // "سمعت انسا"
 return r}
// the name with stray words after it: keep the longest beginning that is somebody's name
function trim(name){let w=clean(name).split(' ');while(w.length>1){w=w.slice(0,-1);if(/^(?:بن|بنت|ابو|ام|عبد|مولي)$/.test(w.at(-1)))continue;const r=match(w.join(' '));if(r.length)return w.join(' ')}return name}
function match1(name){const w=clean(name).replace(/ (?:زوج النبي|صاحب (?:رسول|النبي)|خادم (?:رسول|النبي)|ام المومنين).*$/,'').split(' ').filter(Boolean);if(!w.length)return[]
 const q=toNames(w);q.full=w.join(' ');const c=new Set
 for(const k of [q.full,q.kunya,q.first,q.nis,q.son&&'بن '+q.son])if(k)for(const i of [...(IDX.get(k)||[]),...(SHORT.get(k)||[])])c.add(i)
 const o=[];for(const i of c){const s=score(q,PP[i]);if(s>=.5)o.push([i,s])}
 return o.sort((a,b)=>b[1]-a[1])}

// ---- the chain
const SAY='حدثناه|حدثنا|حدثني|حدثنيه|حدثه|حدثهم|حدثته|حدثها|حدثتني|حدثتنا|حدثاه|حدثانا|حدثاني|حدثوه|حدثونا|اخبرناه|اخبرنا|اخبرني|اخبرنيه|اخبره|اخبرهم|اخبرته|اخبرتني|اخبرتنا|اخبرها|اخبراه|اخبروه|انبانا|انباني|انباه|نبانا|خبرنا|ثنا|ثني|نا|انا|ابنا|عن|سمعت|سمع|سمعنا|سمعه|انه سمع|يحدث|ذكر|رايت|زعم'
const SAYS=new Set(SAY.split('|'))
const PROPHET=/(?:رسول|نبي) الله|(?:^| )(?:ال|لل|بال)?نبي (?:صلي|ﷺ|عليه)|(?:^| )(?:عن|ان|قال|سمعت|الي|كان|علي) النبي(?= |$)|ﷺ|صلي الله عليه/
const DROP=/ ?(?:رضي الله (?:تعالي )?(?:عنهما|عنهم|عنها|عنه|عنهن)|رحمه الله(?: تعالي)?|رحمهما الله|عليه السلام|عليهما السلام|كرم الله وجهه|واللفظ ل\S+(?: \S+)?|وهذا لفظه|وهذا حديث\S*|لفظا|قراءه عليه|املاء|بمكه|بمني|ببغداد|من كتابه|جميعا|كلهم|كلاهما|مرفوعا|موقوفا|ايضا)/g
const END=new Set('قال قالا قالوا قالت يقول تقول يقولان ان انه انها انهم انهما كان كانت كنت قلت سال سالت سئل خرج دخل دخلت جاء اتي اتيت لما بينا بينما فقال فقالت عام يوم ليله لا ما من في علي الي اذا لو نهي امر راي صلي صليت كنا خطب خطبنا قرا كيف هل يا قوله فيما بمثله مثله نحوه بهذا بنحوه باسناده يرفعه يبلغ به رفعه روايه قدم اتيته سالته ذات ثم حين حتي حيث مع الذي التي وان وانه وقال وكان وكانت فلما ولما اخبر وقد يحلف يسال يقسم يخبر عند سمعوا وذكر وكنا وعنده وعندها يخطب يصلي يقرا'.split(' '))
const SKIP=new Set('هو وهو يعني يعنيان المعروف الملقب ويقال له قال غيره صاحب مولي نحو نحوا'.split(' '))
const REL={'ابيه':1,'ابوه':1,'ابي':1,'ابيها':1,'جده':1,'جدي':1,'جدته':1,'امه':1,'امها':1,'عمه':1,'عمته':1,'اخيه':1,'خالته':1,'خاله':1,'جدتي':1,'عمي':1,'امي':1,'خالتي':1,'اخي':1}
const VAGUE=/^(?:رجل|امراه|شيخ|رجال|رجلا|بعض|ناس|مولي|مولاه|عمن|من سمع|اصحابنا|غير|فلان|رجلين|نفر)(?: |$)/
function read(text){
 let raw=text.replace(/<[^>]*>/g,' ').replace(/[«»"“”'’‘\[\](){}]/g,' ').replace(/(^|\s)[\d٠-٩]+(?=\s|$)/g,' ').replace(/[-–—_*•]/g,' ').replace(/ﷺ/g,' صلي الله عليه وسلم ')
 raw=plain(raw).replace(/[،,؛;:.؟?!\n\r]+/g,' ، ')
 raw=raw.replace(/(^|\s)(?:و?قرات|و?قرانا|و?قري) (?:هذا الحديث )?علي(?=\s)/g,' حدثنا').replace(/(?:قال )+قال /g,'قال ')
 const w0=raw.split(/\s+/).filter(Boolean),chains=[];let cur=[],i=0,seg=null
 let comp='';const cm=raw.match(/(?:رواه|اخرجه|صحيح|سنن|جامع|قال)\s+(?:الامام\s+)?(البخاري|مسلم|ابو داود|ابي داود|الترمذي|النسايي|بن ماجه|ابن ماجه)/);if(cm)comp=cm[1].replace('ابي','ابو').replace('ابن','بن')
 const first=w0.findIndex(x=>SAYS.has(x.replace(/^[وف](?=.{3})/,''))&&x!=='ذكر')
 // a bare list "مالك عن نافع عن ابن عمر" starts before the first word of transmission
 const flush=()=>{if(seg&&seg.w.length)cur.push(seg);seg=null}
 let words=w0
 const lead=first>0?w0.slice(0,first).filter(x=>x!=='،'):[]
 if(first<0)return{chains:[],comp}
 if(lead.length&&lead.length<=8&&SAYS.has(w0[first])){const l=lead.filter(x=>!/^(?:قال|وقال|رواه|روي|وروي|اخرجه|الامام|باب|حديث|الحديث)$/.test(x));const compOnly=/^(?:البخاري|مسلم|ابو داود|الترمذي|النسايي|بن ماجه|ابن ماجه)$/.test(l.join(' '));if(l.length&&l.length<=6&&!compOnly&&w0[first]!=='سمعت')seg={say:'',w:l};if(compOnly)comp=l.join(' ').replace('ابن','بن')}
 let stop=false,gap=0
 for(i=first;i<words.length&&!stop;i++){
  let x=words[i];const next=words.slice(i,i+7).filter(y=>y!=='،').join(' ')
  if(/^(?:رسول الله|رسول|النبي|للنبي|نبي)( |$)/.test(next)||/^(?:ان|عن|سمعت|سمع|قال|كان|راي|رايت|سالت|اتي) (?:رسول الله|النبي|نبي الله)( |$)/.test(next)){flush();const more=words.indexOf('ح',i);if(more>0&&/^(?:و?(?:حدثنا|حدثني|اخبرنا|اخبرني))$/.test(words[more+1]||(words[more+1]==='،'?words[more+2]:''))){i=more-1;continue}stop=true;break}
  if(x==='ح'||(x==='،'&&words[i+1]==='ح')){flush();if(cur.length)chains.push(cur);cur=[];if(x==='،')i++;continue}
  const y=x.replace(/^[وف](?=(?:حدث|اخبر|انبا|سمع|عن$|ثنا))/,'')
  if(SAYS.has(y)){
   if(x!==y&&/^(?:حدث|اخبر|انبا|ثنا)/.test(y)&&cur.length+(seg?1:0)>0&&seg&&!seg.done){ // "وحدثنا" opens another chain
     flush();if(cur.length>1||chains.length){chains.push(cur);cur=[]}}
   if((y==='انا'||y==='نا'||y==='ذكر'||y==='زعم'||y==='رايت')&&!(words[i+1]&&match(words.slice(i+1,i+3).join(' ')).length)&&!cur.length)continue
   if(seg&&!seg.w.length){seg.say=y;continue}
   flush();seg={say:y,w:[]};gap=0;continue}
  if(!seg){gap++;if(gap>(cur.length?9:40))break;continue}
  if(seg.done){gap++;if(gap>9){break}continue}
  if(x==='،'){if(seg.w.length&&!/^و/.test(words[i+1]||'')&&!SKIP.has(words[i+1])&&!['بن','بنت','ابو'].includes(clean(words[i+1]||'')))seg.done=true;continue}
  const pw=seg.w.at(-1)
  // "اخبرنا وقال الاخران حدثنا سفيان": the word before was only a wording note
  if(!seg.w.length&&/^و?قال[اوت]?/.test(x)){const j=words.slice(i+1,i+7).findIndex(z=>SAYS.has(z));if(j>=0){i+=j;continue}}
  // "قال ابن جريج اخبرني": the name stands before the word of transmission; "ان ابا هريره قال": the name after "that"
  if(seg.w.length&&(x==='قال'||x==='ان')){let j=i+1;const nm=[];while(j<words.length&&nm.length<8&&!SAYS.has(words[j])&&!/^(?:قال|قالت|رسول|النبي|نبي|،|كان|كانت)$/.test(words[j]))nm.push(words[j++])
   const w=words[j]||'',ok=x==='قال'?SAYS.has(w)&&w!=='عن'&&w!=='سمع':/^(?:قال|قالت|اخبره|اخبرته|حدثه|حدثته|اخبرهم|حدثهم|سمع)$/.test(w),t=clean((' '+nm.join(' ')+' ').replace(DROP,' '))
   if(ok&&t&&t.split(' ').length<=6&&!/^(?:يا|له|لي|لنا|رجل)/.test(t)&&match(t).length){const say=seg.say;flush();seg={say:x==='ان'?'ان':say,w:t.split(' ')};if(x==='ان'){seg.done=true;gap=0;i=/^قال/.test(w)?j-1:j}else i=j-1;continue}}
  if(END.has(x)&&!(x==='علي'&&(!seg.w.length||pw==='بن'||pw==='ابي'||pw==='ابو'))&&!(pw==='ابي'&&x==='ذيب')){if(!seg.w.length&&(x==='انه'||x==='قال'||x==='ان'))continue;if(x==='يا')break;if(seg.w.length)seg.done=true;continue}
  if(seg.w.length>=11){seg.done=true;continue}
  seg.w.push(x)}
 flush();if(cur.length)chains.push(cur)
 // tidy each name
 const out=chains.map(c=>c.flatMap(s=>{let t=clean(s.w.join(' ').replace(/،/g,' '));t=(' '+t+' ').replace(DROP,' ').replace(/\s+/g,' ').trim()
   t=t.replace(/(?:^| )(?:يعني|وهو|هو|اسمه)(?= )/g,' ').replace(/ زوج$/,'').replace(/^اباه$/,'ابيه').trim()
   if(t==='ابو')t='ابي';t=t.replace(/^ابو (?=(?:عن|وعمي)$)/,'ابي ')
   if(!t||/^ال(?:اخر|باق)(?:ان|ون|ين)/.test(t))return[]
   const parts=split(t);return[{say:s.say,names:parts}]})).map(merge).filter(c=>c.length)
 return{chains:out,comp}}
// "حدثنا قتيبه واسحاق بن ابراهيم، قال اسحاق: اخبرنا سفيان" names Ishaq twice, as one person
function merge(c){const o=[];for(const s of c){const p=o.at(-1);if(p&&s.names.length===1&&!REL[s.names[0]]){const n=s.names[0],k=p.names.findIndex(m=>m===n||m.startsWith(n+' ')||n.startsWith(m+' '))
  if(k>=0&&(p.names.length>1||Math.min(n.split(' ').length,p.names[k].split(' ').length)>1)){if(n.length>p.names[k].length)p.names[k]=n;continue}}
  o.push(s)}return o}
// "ابو بكر بن ابو شيبه وزهير بن حرب" -> two narrators
function split(t){const w=t.split(' '),o=[[]];w.forEach((x,k)=>{const p=o.at(-1);if(k&&x.length>3&&x[0]==='و'&&!['بن','بنت','ابو','ام','عبد'].includes(w[k-1])){const y=x.slice(1),alone=IDX.has(x);if((IDX.has(y)||y==='ابو'||y==='عبد'||y==='بن')&&!(alone&&!IDX.has(y))){o.push([y]);return}}else if(k&&['وبن','وابو','وعبد','وام'].includes(x)){o.push([x.slice(1)]);return}
 p.push(x)});return o.map(a=>a.join(' '))}

const KM=new Map
function isKin(p,t,rel){const k=p+rel;let v=KM.get(k);if(!v)KM.set(k,v=new Set(kin(p,rel).map(x=>x[0])));return v.has(t)}
// short names from Ibn Hajar's own lists, and nicknames: [name, [people]]
function setShort(list){for(const [n,a,u] of list){const k=clean(n);SHORT.set(k,a);for(const i of a){const f=u?'usual':'short';(PP[i][f]=PP[i][f]||new Set).add(k)}}}
function setLinks(links){KM.clear();LINK=links.map(a=>new Set(a));HASL=links.map(a=>a.length);HASS=new Uint16Array(N);links.forEach(a=>a.forEach(t=>HASS[t]++))}
let HASS=null,IBNM=null
// his students in Kufa: when one of them says only "Abdullah" he means Ibn Mas'ud
const setKufa=(t,s)=>{IBNM=[t,new Set(s)]}
const heard=(s,t)=>LINK&&LINK[s].has(t)
function step(s,t){ // how well "s from t" fits: s is the student
 if(s===t)return-6
 // years between the two deaths: someone who died 75 years after his teacher hardly met him
 const d=PP[s].y&&PP[t].y?PP[s].y-PP[t].y:0,far=d>62?Math.min(2.2,(d-62)*.09):d<-25?Math.min(1.5,(-25-d)*.05):0
 if(heard(s,t))return 2.2-far+(IBNM&&t===IBNM[0]&&IBNM[1].has(s)?1.2:0)
 let v=-1.1;if(!HASL[s]||!HASS[t]||PP[s].bare||PP[t].bare)v=-.4
 const a=PP[s].g,b=PP[t].g;if(a&&b&&(a<b-1))v-=1.5;if(a&&b&&a-b>5)v-=1;v-=far*.6
 return v}
const COMP={'البخاري':5727,'مسلم':6623,'ابو داود':2533,'الترمذي':6206,'النسايي':47,'بن ماجه':6409}
const K=60
const PRI=.8
// Finds the likeliest person for every name in one chain, and says how sure it is.
function solve(chain,start,fix={}){
 const L=chain.map((s,k)=>{let names=s.names.map(n=>VAGUE.test(n)||REL[n.split(' ')[0]]||match(n).length?n:trim(n)),rel=names.length===1&&REL[names[0].split(' ')[0]]&&names[0].split(' ').length<=2?names[0].split(' ')[0]:''
  if(names.length===1&&VAGUE.test(names[0]))return{...s,vague:1,c:[]}
  return{...s,rel,c:rel?[]:names.map((n,j)=>fix[k+'.'+j]!=null?[[fix[k+'.'+j],2]]:match(n))}})
 // positions with several people side by side are solved for each person in turn
 const paths=[];const pick=L.map(l=>l.rel||l.vague?null:l.c.map(()=>null))
 const maxP=Math.max(1,...L.map(l=>l.c?.length||0))
 for(let v=0;v<maxP;v++){
  const cols=L.map((l,k)=>{if(l.vague)return[[-1,0]];if(l.rel)return fix[k+'.0']!=null?[[fix[k+'.0'],2]]:null;const j=Math.min(v,l.c.length-1),c=l.c[j];if(!c.length)return[[-1,0]]
    const top=c[0][1];return c.filter(a=>a[1]>=top-.75).sort((a,b)=>(b[1]*1.0+PP[b[0]].s*.35)-(a[1]*1.0+PP[a[0]].s*.35)).slice(0,K)})
  const best=[];
  for(let k=0;k<cols.length;k++){
   if(!cols[k]){ // "from his father": relatives by ancestry, taken from the previous person
     const two=k>1&&/^جد/.test(L[k].rel)&&!!L[k-1].rel&&cols[k-1].map(x=>x[0]).filter(x=>x>=0),pr=(two?cols[k-2]:cols[k-1])||[],m=new Map;L[k].two=two;for(const [p] of pr){if(p<0)continue;for(const [q,z] of kin(p,L[k].rel,two))if(!m.has(q)||m.get(q)<z)m.set(q,z)}
     cols[k]=m.size?[...m].slice(0,K):[[-1,0]];L[k].kin=true}
   best.push(cols[k].map(([p,z],a)=>{const own=p<0?0:z*2+PP[p].s*PRI;if(!k)return{v:own+(start!=null&&p>=0?step(start,p):0),b:-1}
     let r={v:-1e9,b:-1};cols[k-1].forEach(([q],b)=>{let e=p<0||q<0?0:step(q,p);if(L[k].rel&&p>=0&&q>=0)e+=L[k].two||isKin(q,p,L[k].rel)?1.4:-2.5;const x=best[k-1][b].v+e;if(x>r.v)r={v:x,b}});return{v:r.v+own,b:r.b}}))}
  // backward pass, for how much better the best person is than the next one
  const back=cols.map(c=>c.map(()=>0));for(let k=cols.length-2;k>=0;k--)cols[k].forEach(([p],a)=>{let m=-1e9;cols[k+1].forEach(([q,z],b)=>{let e=p<0||q<0?0:step(p,q);if(L[k+1].rel&&p>=0&&q>=0)e+=L[k+1].two||isKin(p,q,L[k+1].rel)?1.4:-2.5;m=Math.max(m,e+(q<0?0:z*2+PP[q].s*PRI)+back[k+1][b])});back[k][a]=m})
  const n=cols.length;let a=best[n-1].reduce((m,x,j)=>x.v>best[n-1][m].v?j:m,0);const seq=[]
  for(let k=n-1;k>=0;k--){const tot=cols[k].map(([p],j)=>[p,best[k][j].v+back[k][j]]).filter(x=>x[0]>=0).sort((x,y)=>y[1]-x[1]);seq[k]={p:cols[k][a][0],tot};a=best[k][a].b}
  paths.push(seq)}
 return L.map((l,k)=>{const names=l.names,m=l.rel||l.vague?1:l.c.length
  return{say:l.say,people:Array.from({length:m},(_,j)=>{const seq=paths[Math.min(j,paths.length-1)],o=seq[k],z=l.c&&l.c[j]
   if(l.vague||o.p<0)return{name:names[j],p:-1,sure:0,alt:[],vague:!!l.vague,rel:l.rel}
   const prev=k?seq[k-1].p:start??-1,nx=k<L.length-1?seq[k+1].p:-1
   const up=prev<0?null:heard(prev,o.p),down=nx<0?null:heard(o.p,nx),top=o.tot[0][1],alt=o.tot.slice(1).filter(x=>top-x[1]<2.0).slice(0,6).map(x=>x[0])
   const lone=o.tot.length===1,mar=o.tot.length>1?top-o.tot[1][1]:9,ev=(up?1:0)+(down?1:0)
   // sure: the name fits and al-Mizzi lists the links; likely: something is missing; open: another person fits as well
   let sure=2;if(mar<1.4)sure=0;else if(!ev&&!(lone&&z&&z[0]&&z[0][1]>=1.25))sure=1;else if(up===false||down===false)sure=1
   if(!sure&&!alt.length)sure=1
   return{name:names[j],p:o.p,sure,alt,up,down,rel:l.rel}})}})}
// relatives, from the ancestry in the names themselves; two: "his father, from his grandfather"
function kin(p,rel,two){const a=PP[p],hrd=i=>heard(p,i)||two&&two.some(q=>heard(q,i)),o=new Map,add=(i,z)=>{if(i!==p&&!(o.get(i)>=z))o.set(i,z)}
 const up=/^(?:ابيه|ابوه|ابي|ابيها)$/.test(rel)?0:/^(?:جده|جدي)$/.test(rel)?1:-1
 for(const L of [a.line,a.line2]){
  if(up<0){const u=/^عم[هي]$/.test(rel)?1:/^اخ[ي]/.test(rel)?0:-1;if(u<0||!LINK||!L[u])continue // uncle or brother: only one he is known to narrate from
   for(const t of LINK[p]){const b=PP[t];for(const M of [b.line,b.line2])if(M[0]===L[u]&&(!L[u+1]||!M[1]||M[1]===L[u+1]))add(t,L[u+1]&&M[1]?.9:.5)}continue}
  for(const lv of up&&two?[1,2]:[up]){const nm=L[lv],rest=L.slice(lv+1);if(!nm)continue
   const c=new Set([...(IDX.get(nm)||[]),...(LINK?[...LINK[p]]:[])])
   for(const i of c){const b=PP[i];if(b.first!==nm&&!b.own.has(nm))continue
    const same=[b.line,b.line2].some(M=>M[0]&&rest[0]&&M[0]===rest[0]),far=[b.line,b.line2].some(M=>M[0]&&rest[0]&&M[0]!==rest[0]),deep=same&&rest[1]&&(b.line[1]===rest[1]||b.line2[1]===rest[1])
    if(far&&!same)continue
    if(!same&&!hrd(i)){if(!rest.length)add(i,.25);continue}
    add(i,(same?.75:.45)+(deep?.3:0)+(hrd(i)?.4:0)-(lv>up?.1:0))}}}
 return [...o].sort((x,y)=>y[1]-x[1])}
// what follows the Companion is the story itself: keep only a further Companion, or a Successor he narrates from
function cut(st){const known=x=>x.people.filter(p=>p.p>=0),k=st.findIndex((x,i)=>i>0&&known(x).some(p=>PP[p.p].g===1&&p.sure&&p.up!==false))
 let n=st.length;if(k>=0){n=k+1;while(n<st.length&&known(st[n]).some(p=>p.sure&&p.up&&PP[p.p].g<=3&&PP[p.p].g>0))n++}
 st=st.slice(0,n);while(st.length&&!known(st.at(-1)).length&&!st.at(-1).people.some(p=>p.vague||p.rel))st.pop()
 return st}
function run(text,num2idx){const r=read(text),s=r.comp?num2idx(COMP[r.comp]):null;return{comp:r.comp,chains:r.chains.map(c=>({raw:c,start:s,steps:cut(solve(c,s))})).filter(c=>c.steps.length)}}
// the reader has chosen a person: work the chain out again around that choice. fix: {"step.place": person}
const redo=(c,fix)=>cut(solve(c.raw,c.start,fix))
// others who could carry this name
const others=(name,p)=>match(name).filter(a=>a[0]!==p).sort((a,b)=>b[1]+PP[b[0]].s*.5-a[1]-PP[a[0]].s*.5).slice(0,8).map(a=>a[0])
const api={plain,clean,load,match,read,solve,setLinks,setShort,setKufa,run,redo,others,toNames,heard,get people(){return PP}}
if(typeof module!=='undefined')module.exports=api;else root.Chain=api
})(this)

'use strict';
const $=id=>document.getElementById(id),t=(el,s)=>el.textContent=s;
const C='〇一二三四五六七八九十',vol=v=>'第'+C[v]+'册';
const group=['','谱序、碑记与世谱','谱序、例言与世系','京祖支世系','现祖支世系','京祖支世系','现祖支世系','京祖支世系','现祖支世系','迁居各支世系','列传、寿序与碑记'];
const key=(v,p)=>'V'+String(v).padStart(2,'0')+'-P'+String(p).padStart(4,'0');
const hash=(v,p)=>'#'+key(v,p),range=(a,b)=>a+(a===b?'':'–'+b);
const fold=s=>Array.from(s.toLowerCase(),x=>FOLD[x]||({'樸':'朴','繼':'继','燦':'灿','繡':'绣','潤':'润','譚':'谭','蔣':'蒋','啓':'启','閆':'闫'})[x]||x).join('').replace(/[\s，。、「」《》！？；：,.]/g,'');
const size=v=>BOOK.filter(c=>c.v===v).at(-1).b;
const cell=(tag,s,cls='')=>{const e=document.createElement(tag);e.textContent=s;e.className=cls;return e};
const first=c=>c.first||c.a;
const chapterHash=(c,n)=>hash(c.v,n)+(n===c.shared?'-S'+c.a:'');
const idx=BOOK.map(c=>[[c.title,c.title.replace('公',''),c.keys||'',c.who||''].map(fold).join('|'),c.blocks.map(b=>fold(b[2]+b[3]))]);
const passages=BOOK.map(c=>(c.reading||[]).map(r=>fold(r[1])));
const translated=BOOK.map(c=>(c.reading||[]).map(r=>fold(r[2])));
const narrow=()=>matchMedia('(max-width:690px)').matches;
let browsing=1,target='',cur,i,v,p,mode,preferred='read',font=narrow()?19:20,scale=1,lastSearch='',scrollFlag=false;
function sidebar(open,search=false){
 $('shelf').classList.toggle('open',open);$('shade').hidden=!open;$('toc').setAttribute('aria-expanded',open);
 if(open){if(search)$('q').focus();else $('hide').focus()}else if(matchMedia('(max-width:940px)').matches)$('toc').focus({preventScroll:true});
}
$('toc').onclick=()=>sidebar(true);$('lookup').onclick=()=>sidebar(true,true);$('hide').onclick=$('shade').onclick=()=>sidebar(false);
for(let n=1;n<=10;n++){
 const el=cell('button',C[n]);el.title=vol(n)+' · '+group[n];el.setAttribute('aria-label',el.title);
 el.onclick=()=>{$('q').value='';lastSearch='';browsing=n;menu();};$('vols').append(el)
}
function menu(){
 const val=$('q').value.trim(),q=fold(val),code=val.toUpperCase().match(/^V(\d{1,2})-P(\d{1,4})$/);
 Array.from($('vols').children).forEach((e,j)=>{e.classList.toggle('active',j+1===browsing);e.setAttribute('aria-pressed',j+1===browsing)});
 $('list').replaceChildren();let count=0;
 BOOK.forEach((c,j)=>{
  let k=-1,tr=-1,originalHit=false,page=first(c);
  if(code){page=Number(code[2]);if(c.v!==Number(code[1])||page<c.a||page>c.b)return}
  else if(q){k=idx[j][1].findIndex(s=>s.includes(q));if(k<0&&!idx[j][0].includes(q)){
   tr=passages[j].findIndex(s=>s.includes(q));
   originalHit=tr>=0;
   if(!originalHit)tr=translated[j].findIndex(s=>s.includes(q));
   if(tr<0)return;
   page=c.reading[tr][0][0]
  }if(k>=0)page=c.blocks[k][0]}
  else if(c.v!==browsing)return;
  count++;const el=cell('a','',j===i?'active':'');el.href=chapterHash(c,page);el.append(cell('span',(c.kind==='圖'?'原图 · ':'')+c.title),cell('small',(q?C[c.v]+' · ':'')+range(c.a,c.b)));
  if(j===i)el.setAttribute('aria-current','location');
  if(tr>=0){
   const words=Array.from(c.reading[tr][originalHit?1:2]).filter(x=>fold(x));
   const hit=Array.from((originalHit?passages:translated)[j][tr].split(q)[0]).length;
   el.append(cell('em',(originalHit?'原文 · ':'译文 · ')+(hit>8?'…':'')+words.slice(Math.max(0,hit-8),hit+22).join('')+'…'))
  }else if(k>=0){
   const s=Array.from(c.blocks[k][3].replace(/\s+/g,''));const at=Array.from(idx[j][1][k].split(q)[0]).length;
   el.append(cell('em',(at>9?'…':'')+s.slice(Math.max(0,at-9),at+22).join('')+'…'));
  }
  el.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();lastSearch=q;if(tr>=0)preferred='read';move(c.v,page,true,c);if(tr>=0)showReading(tr)};$('list').append(el)
 });
 if(q)for(const [id,r] of Margins.rows){
  if(![r[0],...Margins.terms(id)].some(name=>fold('閔'+name+r[4]).includes(q)))continue;
  const a=cell('a','');a.href=Margins.href(id,r);a.append(cell('span',Margins.display(id,r)),cell('small',Margins.label(r)),cell('em',(Margins.kind(r)+' · ')+r[4]));
  a.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();sidebar(false);lastSearch=q;history.pushState(null,'',a.href);render()};
  $('list').append(a);count++
 }
 t($('summary'),q?'全书匹配 '+count+' 项':vol(browsing)+' · '+group[browsing]);
 if(q||browsing!==v)$('list').scrollTop=0;
 if(!count)$('list').append(cell('p','未找到匹配项。可搜篇名、原文、译文或 V10-P0003 一类的页码。'));
 const active=$('list').querySelector('.active');
 if(active&&!q)$('list').scrollTop=Math.max(0,active.offsetTop-$('list').offsetTop-$('list').clientHeight/3);
}
$('q').oninput=()=>{lastSearch='';menu()};$('q').onkeydown=e=>{if(e.key==='Enter')$('list').querySelector('a')?.click()};
function move(volume,page,close=true,chapter=null){
 if(close)sidebar(false);
 const id=chapter?chapterHash(chapter,page):hash(volume,page);if(location.hash!==id)history.pushState(null,'',id);
 render()
}
function references(sec,a,passage=null,atEnd=true){
 const anchors=cur.refAnchors?.[a];
 const here=id=>passage===null||(anchors?.[id]?passage.includes(anchors[id]):atEnd);
 const margin=here('margin')&&cur.margins?.[a];
 if(margin){
  const note=cell('div','','marginal');
  note.append(cell('span','手写旁批节录','status'),cell('p',margin));
  sec.append(note)
 }
}
function referenceLinks(pairs){
 const links=[],seen=new Set();
 for(const [x,y] of pairs){
  if(v===1&&cur.a===76&&x===1&&y>=79&&y<=111)continue;
  const dest=BOOK.find(c=>c.v===x&&c.a<=y&&y<=c.b&&c.shared!==y);
  if(!dest)continue;
  const url=chapterHash(dest,y)+(dest.kind==='圖'?'-img':'');
  if(seen.has(url))continue;
  seen.add(url);
  const detail=x===1&&y===118&&v===1&&cur.a===76?' · 陈凤梧题赞与墓诗':'';
  const a=cell('a','《'+dest.title+'》'+detail+'（'+vol(x)+'第'+y+'张）');
  a.href=url;
  a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   lastSearch='';preferred=mode
  };
  links.push(a)
 }
 return links
}
function articleLinks(){
 $('relatedReading')?.remove();$('bioSource')?.remove();
 if(cur.kind==='圖')return;
 if(v===10){
  const box=cell('nav','','bioSource');box.id='bioSource';
  for(const [id,stories] of Object.entries(noteBooks)){
   if(!stories.some(([page])=>cur.a===page))continue;
   for(const r of Margins.entries(id)){
    const a=cell('a','查看谱图原注 · '+Margins.label(r)+(stories.some(([p])=>p===cur.a&&[123,137].includes(p))?' · '+r[0]:'')+(['P002014','P001959','P002688'].includes(id)?'（夫名异读）':''));
    a.href=Margins.href(id,r);box.append(a)
   }
  }
  if(box.childElementCount)$('view').before(box)
 }
 const links=referenceLinks(Object.values(cur.related||{}).flat());
 if(!links.length)return;
 const panel=cell('details','','endReading'),summary=cell('summary','相关阅读');
 panel.id='relatedReading';
 summary.append(cell('small','共 '+links.length+' 处'));
 panel.append(summary,...links);$('prev').parentElement.before(panel)
}
function highlight(el){
 if(!lastSearch)return;
 const chars=Array.from(el.textContent),pos=chars.map((x,i)=>i).filter(i=>fold(chars[i]));
 const norm=pos.map(i=>fold(chars[i])).join(''),start=norm.indexOf(lastSearch);
 if(start<0)return;
 const begin=pos[Array.from(norm.slice(0,start)).length],end=pos[Array.from(norm.slice(0,start+lastSearch.length)).length-1]+1;
 el.replaceChildren(chars.slice(0,begin).join(''),cell('mark',chars.slice(begin,end).join('')),chars.slice(end).join(''));
}
function showReading(index){
 const row=$('parallel').querySelector('[data-row="'+index+'"]');
 if(mode==='read'&&row)row.scrollIntoView({block:'start'});else if(cur.kind==='圖')$('sheet-'+p)?.querySelector('.captionText[open]')?.scrollIntoView({block:'center'})
}
function focusPage(){
 const row=mode==='read'?$('parallel').querySelector('[data-pages~="'+p+'"]'):($('entry-'+p+'-'+target)||$('sheet-'+p));
 if(!row)return;
 if(row.classList.contains('entry')){
  const rect=row.getBoundingClientRect();
  const end=Math.max($('strip').offsetHeight+145,innerHeight-70);
  window.scrollBy(0,rect.bottom-end)
 }else row.scrollIntoView({block:'start'})
}
// The preface introduces the pictures on the following leaves. The scans skip
// directly from the account of 長府 to 辭召去汶, so do not shift later captions.
const scenes=[
 [80,81,'为父御车'],[82,83,'从学先圣'],[84,85,'御车闻韶'],[86,87,'四贤侍侧'],
 [89,90,'辞召去汶'],[91,92,'问政先圣'],[93,94,'二贤辨色'],[95,96,'厄于陈蔡'],
 [97,98,'居丧达礼'],[99,100,'闻琴辨音'],[101,102,'适周返辙'],[103,104,'孟尝受业'],
 [106,106,'闵子鸿都门学画像'],[108,108,'闵子画像 · 题署太原王维'],[109,110,'闵子冕服像']
];
const plates={'1.3':[[4,'签名与盖章栏']],'1.9':[[14,'序末印记']],'1.15':[[19,'序末印记']],
 '2.19':[[23,'序末印记']],'2.25':[[30,'序末印记']],'2.39':[[43,'序末印记']]};
function illustrate(root,index,pages,sub){
 const stories=v===1&&cur.a===79;
 let items=[];
 if(stories){
   items=scenes.filter(([source,pg])=>source===pages[0]&&(sub||source===106||source===108||pg===110&&index===cur.reading.length-1));
   if(sub&&pages[0]===88)root.append(cell('p','此处只见图说。现有影像第 88 张后即为《辭召去汶圖》图说。','imageNote'));
 }else if(cur.a===1&&cur.kind==='封'&&index===0)items=[[1,1,'封面'],[2,2,'书名页']];
 else if(index===cur.reading.length-1)items=(plates[v+'.'+cur.a]||[]).map(([pg,name])=>[pg,pg,name]);
 if(!items.length)return;
 const group=cell('div','','illustrations'+(items.length>1?' gridArt':'')+(!stories?' samples':''));
 for(const [source,pg,label] of items){
   const f=cell('figure'),b=cell('button'),img=new Image(),cap=cell('figcaption');
   const caption=label+' · 第'+pg+'张';
   if(stories&&pg!==source&&!cur.reading.some(r=>r[0].includes(pg)))f.dataset.pages=String(pg);
   img.alt=caption;img.width=810;img.height=1080;img.loading='lazy';img.decoding='async';img.src=photoURL(pg);
   b.append(img,cell('span','放大'));b.setAttribute('aria-label','放大'+caption);
   b.onclick=()=>preview(pg);
t(cap,caption);
   f.append(b,cap);group.append(f)
 }
 root.append(group)
}
let previewIndex=-1,previewPages=[],facsimile=false;
const photoLabel=cell('div','','photoLabel');
photoLabel.setAttribute('aria-live','polite');photoLabel.hidden=true;
$('pan').before(photoLabel);
function showSource(pg){
 // Some passages continue on a shared page, or skip duplicate photographs.
 // Use the catalog's actual page list. Do not change chapter, history or scroll.
 const pages=cur.reading.flatMap(([ids])=>ids);
 previewPages=Array.from(new Set(pages)).sort((a,b)=>a-b);
 previewIndex=previewPages.indexOf(pg);
 if(previewIndex<0)return;
 facsimile=true;
 $('zoom').showModal();displayPreview()
}
function preview(pg){
 previewPages=Array.from($('parallel').querySelectorAll('figure img'),img=>Number(img.src.match(/-P([0-9]+)\.webp/)[1]));
 previewIndex=previewPages.indexOf(pg);
 $('zoom').showModal();displayPreview()
}
function displayPreview(){
 const pg=previewPages[previewIndex];
 $('zprev').disabled=previewIndex===0;$('znext').disabled=previewIndex===previewPages.length-1;
 $('zprev').textContent=facsimile?'上张':'上图';$('znext').textContent=facsimile?'下张':'下图';
 photoLabel.hidden=!facsimile;
 if(facsimile)t(photoLabel,'原图　'+vol(v)+' · 第 '+pg+' 张');
 $('big').src=photoURL(pg);$('big').alt=vol(v)+'第'+pg+'张';
 $('zoomFrame').classList.remove('turned','inverted');
 $('zoomFrame').classList.toggle('inverted',v===10&&pg===101);
 $('zoomFrame').style.aspectRatio='3/4';
 $('zoom').classList.add('artView');
 zoomAt(1,0,0)
}
function stepPage(dir){
 if(previewIndex<0)return flip(p+dir,true);
 if(previewPages[previewIndex+dir]){previewIndex+=dir;displayPreview()}
}

function compose(){
 const root=$('parallel');root.replaceChildren();
 if(!cur.reading)return;
 const label=cur.kind==='圖'?'图题与附记选录':cur.kind==='封'?'题签与书名页':cur.v===1&&cur.a===79?'原文节录':'原文';
 const head=cell('div','','pair names');
 head.append(cell('span',label+' · 句读'),cell('span','简体白话译文 · '+(cur.reviewed?'复校稿':'初稿')));
 root.append(head);
 const subheads=cur.subheads?.map(fold)||[];
 const last=new Map();
 cur.reading.forEach(([pages],n)=>pages.forEach(pg=>last.set(pg,n)));
 cur.reading.forEach(([pages,left,right],n)=>{
  if(!(lastSearch&&fold(right).includes(lastSearch))&&!n&&cur.reading.length>1&&fold(left)===fold(cur.title)&&last.get(pages[0])>0)return;
  const sub=subheads.includes(fold(left));
  const row=cell('section','','pair'+(sub?' subtitle':''));
  row.dataset.pages=pages.join(' ');row.dataset.row=n;
  const a=cell(sub?'h2':'p',left,'original'),b=cell('p',right,'modern');a.lang='zh-Hant';
  highlight(a);highlight(b);row.append(a,b);
  if(v===10&&[65,99].includes(cur.a)&&left.includes('戊子')&&left.includes('孟雨田')){
   const note=cell('span','','yearNote');note.setAttribute('role','note');
   note.append(cell('strong','“戊子”为什么推作1888年？'));
   note.append('干支每60年一轮。孟雨田另写的一篇传记说，王氏的丈夫在咸丰辛酉年（1861年）遇害，王氏此后守节四十余年。若两处同名同衔的孟雨田是同一人，他到20世纪初仍在撰文。第101张孟雨田也自署“戊子岁贡生”。若在1828年入贡，到王氏去世时已过七十多年，1948年则早已停科举，故暂取1888年。');
   note.append(cell('span','题署没有年号，也未见孟雨田入贡的名册。“戊子”可能指他取得岁贡生资格的年份，不能据此断定本篇写于1888年。'));
   for(const [label,pg] of [['王氏传',40],['冯氏传署名',66],['在伯公传署名',101]]){
    const a=cell('a',label+' · 第'+pg+'张');a.href=hash(10,pg)+'-img';note.append(a)
   }
   b.append(note)
  }
  if(cur.kind!=='圖'){
   const nav=cell('div','','sources');
   pages.forEach((pg,j)=>{
    const link=cell('a',(j?'':'查看本段原图 · ')+'第 '+pg+' 张','source');
    link.href=chapterHash(cur,pg)+'-img';
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-label','查看本段原图，'+vol(v)+'第'+pg+'张');
    link.onclick=e=>{
     if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
     e.preventDefault();showSource(pg);
    };
    if(j)nav.append(cell('span','、'));
    nav.append(link)
   });
   row.append(nav)
  }
  for(const [anchor,detail] of Object.entries(cur.readingNotes||{})){
   if(left.includes(anchor)){
    const note=cell('span','','yearNote');
    note.setAttribute('role','note');
    note.append(cell('strong','校记　'),document.createTextNode(detail));
    b.append(note)
   }
  }
  for(const pg of pages)if(pg<=cur.b)references(row,pg,left,last.get(pg)===n);
  root.append(row);illustrate(root,n,pages,sub)
 })
}
function currentPage(){
 return chapterHash(cur,p)+(target?'-'+target:'')+(mode==='both'?'-img':'')
}
function remember(){
 if(!cur)return;
 const url=currentPage();
 if(location.hash!==url)history.replaceState(null,'',url);
 try{localStorage.setItem('min.book',JSON.stringify([i,p,mode==='both']))}catch{}
}
window.genealogyShare=()=>({title:cur.title+' · '+vol(v)+'第'+p+'张 · 滕州闵氏家谱',href:'/min-genealogy/reader.html'+(StoryPeople.re.test(location.hash)?location.hash.replace(/-T[012]-F\d+-Y-?\d+$/,''):currentPage()),action:'分享当前书页'});
function render(){
 const token=location.hash.match(StoryPeople.re);
 if(token){
  preferred='read';
  if(token[4]){document.body.classList.add('manual');font=Math.min(34,Math.max(15,+token[4]));spacing(0)}
 }

 target=location.hash.match(/-([PNH][0-9]{6})-img$/)?.[1]||'';
 const m=location.hash.replace(StoryPeople.re,'').replace(/(-[PNH][0-9]{6})?-img$/i,'').match(/^#V(\d+)-P(\d+)(?:-S(\d+))?$/i);
 i=m?BOOK.findIndex(c=>c.v===+m[1]&&c.a<=+m[2]&&c.b>=+m[2]&&(m[3]?c.a===+m[3]:c.shared!==+m[2])):-1;
 if(i<0){location.replace('/min-genealogy/read.html');return}else p=+m[2];
 cur=BOOK[i];v=cur.v;browsing=v;
 $('returnBook').href=document.querySelector('.guideBack').href='/min-genealogy/read.html'+chapterHash(cur,first(cur));
 if(v===5&&(p===79||p===81)&&target==='P002778')target='P002777';
 target=({"N030291":"P007128","N030292":"P007129","N060831":"P007130"})[target]||target;
 const targetID=target.replace(/^H/,'P');
 if(!Margins.entries(targetID).some(r=>r[1]===v&&(r[2]===p||r[2]===repeatedCharts[v]?.[p])&&(r[9]||targetID)===target))target='';
 $('pages').replaceChildren();
 $('intro').replaceChildren();
 document.title=cur.title+' · '+vol(v)+' · 滕州閔氏家譜';
 t($('crumb'),vol(v)+'　/　'+group[v]+'　·　第 '+range(cur.a,cur.b)+' 张');
 t($('title'),cur.title);t($('where'),vol(v)+' · '+group[v]);
 const link=$('tree');link.href=cur.person?'/min-genealogy/find.html#'+cur.person:'/min-genealogy/find.html';t(link,cur.person?'查看世系 · '+(cur.who||({P000066:'闵京',P000118:'闵丕振'})[cur.person]||''):'查祖先');
 link.hidden=!cur.person&&cur.kind!=='圖';
 for(const [id,j] of [['prev',i-1],['next',i+1]]){
  const a=$(id),c=BOOK[j];a.hidden=!c;if(!c)continue;
  a.href=chapterHash(c,first(c));a.replaceChildren(cell('small',(j<i?'上一节':'下一节')+' · '+vol(c.v)),cell('span',c.title));
  a.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();$('q').value='';lastSearch='';move(c.v,first(c),true,c)};
 }
 $('words').replaceChildren();
 if(cur.blocks.length){
  const partial=cur.v===1&&cur.a===79;
  $('words').append(cell('div',(cur.kind==='圖'?'图题与附记选录':cur.kind==='封'?'题签与书名页':partial?'部分录文':cur.reviewed?'原页录文':'录文初稿')+(cur.reviewed?' · 已复校':' · 待校')+(cur.blocks.some(b=>b[3].includes('□'))?'　□ 为未定字':'')+(cur.blocks.some(b=>b[0]!==b[1])?'　跨页录文按篇合列':''),'status'));
  for(const [a,b,h,txt] of cur.blocks){
   const sec=cell('section','','block');sec.id='p'+a;sec.dataset.p=a;
   const width=Math.max(1,...txt.split('\n').map(s=>Array.from(s).length));
   sec.style.setProperty('--cols',Math.min(width,22));
   const lab=cell('button','第 '+range(a,b)+' 张　·　放大原页','pageLabel');lab.onclick=()=>{openZoom(a)};
   sec.append(lab);if(h)sec.append(cell('h2',h));
   for(const raw of txt.split(/\n\n+/)){
    const para=cell(cur.subheads?.includes(raw)?'h2':'p',raw);
    highlight(para);
    sec.append(para)
   }
   references(sec,a);$('words').append(sec)
  }
 }
 compose();StoryPeople.initChapter(cur);articleLinks();
 const matched=cur.reading?.some(b=>b[0].includes(p))||$('parallel').querySelector('figure[data-pages="'+p+'"]');
 setMode(token&&cur.reading?.length?'read':location.hash.endsWith('-img')||!matched||cur.kind==='圖'?'both':preferred);
 pageTo(p,false);menu();window.scrollTo(0,0);
 if(target)$('entry-'+p+'-'+target)?.classList.add('hit');
 if(token){
  history.replaceState(history.state,'',hash(cur.v,cur.a)+token[0]);
  StoryPeople.restore(token)
 }else if(target||p!==first(cur))focusPage();
 if(!token&&lastSearch&&mode==='read')$('parallel').querySelector('mark')?.closest('.pair')?.scrollIntoView({block:'start'})
}
function setMode(m){
 const chart=cur.kind==='圖',text=!chart&&cur.reading?.length;
 mode=text?m:'both';
 for(const name of $('title').querySelectorAll('.storyPerson'))name.disabled=mode!=='read';
 $('view').className='view '+mode+(chart?' chart':'');
 $('modes').hidden=!text;
 $('type').hidden=!!text;t($('type'),chart?'世系图 · 原书连读':'原书影像');
 for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.mode===mode);
 $('fonts').hidden=chart||!text;
 if(mode==='both'&&!$('pages').children.length)makePages();
}
for(const btn of $('modes').children)btn.onclick=()=>{
 preferred=btn.dataset.mode;setMode(preferred);remember();
 if(p!==first(cur))focusPage()
};
function spacing(by){
 const el=$('pages').querySelector('.block p');
 if(el&&mode==='both'&&!document.body.classList.contains('manual'))font=Math.round(parseFloat(getComputedStyle(el).fontSize));
 document.body.classList.add('manual');font=Math.min(34,Math.max(15,font+by));document.documentElement.style.setProperty('--font',font+'px');$('sm').disabled=font===15;$('lg').disabled=font===34}
$('sm').onclick=()=>spacing(-2);$('lg').onclick=()=>spacing(2);
function turnPage(n){
 return v===7&&(n===36||n===76||n===78||(n>=82&&n<=136&&n!==108&&n%2===0))
}
function photoURL(n){return '/min-genealogy/folio/'+key(v,n)+'.webp'}
const repeatedCharts={"5":{"81":79,"82":78,"83":77,"84":76,"85":75,"86":74,"87":73,"88":72,"89":71,"90":70,"91":69,"92":68,"93":67,"94":68,"95":69,"96":70,"97":69,"98":70,"99":71,"100":72,"101":73,"102":74,"103":75,"104":76,"105":77,"106":78,"107":79,"108":80},"6":{"117":115,"118":116,"222":220,"223":221},"7":{},"8":{},"9":{"148":146,"149":147,"158":156,"159":157}};
const comparedNotes={"P001952":["P001968"],"P001968":["P001952"],"P001959":["P001960"],"P001960":["P001959"],"P001972":["P001974"],"P001974":["P001972"],"P001483":["P001487"],"P001487":["P001483","P001488"],"P001488":["P001487"],"P001367":["P001369"],"P001369":["P001367"],"P001409":["P001410"],"P001410":["P001409"],"P001438":["P001439"],"P001439":["P001438"],"P001018":["P001311"],"P001311":["P001018"],"P001122":["P001123"],"P001123":["P001122"],"P001546":["P001547"],"P001547":["P001546"],"P001596":["P001597"],"P001597":["P001596"],"P001610":["P001611"],"P001611":["P001610"],"P001268":["P001269"],"P001269":["P001268"],"P001024":["P001029"],"P001029":["P001024"],"P001705":["P001709"],"P001709":["P001705"],"P001037":["P001039"],"P001039":["P001037"],"P002037":["P002039"],"P002039":["P002037"],"P002165":["P002172"],"P002172":["P002165"],"P002189":["P002190"],"P002190":["P002189"],"P002208":["P002209"],"P002209":["P002208"],"P002239":["P002269"],"P002269":["P002239"],"P002270":["P002276"],"P002276":["P002270"],"P002322":["P002323"],"P002323":["P002322"],"P002374":["P002384"],"P002384":["P002374"],"P002698":["P002699"],"P002699":["P002698"],"P002711":["P002712"],"P002712":["P002711"],"P002733":["P002734"],"P002734":["P002733"],"P002770":["P002771"],"P002771":["P002770"],"P000339":["P000340","P000341"],"P000340":["P000339"],"P000341":["P000339"],"P000402":["P000401"],"P000401":["P000402"],"P003163":["P003164"],"P003164":["P003163"],"P003246":["P003247"],"P003247":["P003246"],"P003456":["P003457"],"P003457":["P003456"],"P003466":["P003467"],"P003467":["P003466"],"P000612":["P000613"],"P000613":["P000612"],"P000651":["P000652"],"P000652":["P000651"],"P000699":["P000701"],"P000701":["P000699"],"P001215":["P000709"],"P000709":["P001215"],"P001961":["P001962"],"P001962":["P001961"],"P003791":["P003797"],"P003797":["P003791"],"P003814":["P003815"],"P003815":["P003814"],"P003838":["P003839"],"P003839":["P003838"],"P003871":["P003872"],"P003872":["P003871"],"P001341":["P001342"],"P001342":["P001341"],"P004084":["P004085"],"P004085":["P004084"],"P004154":["P004155"],"P004155":["P004154"],"P001354":["P001356"],"P001356":["P001354"],"P001373":["P001374"],"P001374":["P001373"],"P001388":["P001389"],"P001389":["P001388"],"P004420":["P004421"],"P004421":["P004420"],"P004431":["P004433"],"P004433":["P004431"],"P004768":["P004769"],"P004769":["P004768"],"P005080":["P001517"],"P001517":["P005080"],"P001612":["P001613"],"P001613":["P001612"],"P005317":["P005318"],"P005318":["P005317"],"P001280":["P001281"],"P001281":["P001280"],"P001683":["P001685"],"P001685":["P001683"],"P005756":["P005757"],"P005757":["P005756"],"P001844":["P001845"],"P001845":["P001844"],"P001874":["P001875"],"P001875":["P001874"],"P005935":["P005936"],"P005936":["P005935"],"P002096":["P002097","P002098"],"P002097":["P002096"],"P002098":["P002096"],"P002625":["P002626"],"P002626":["P002625"],"P003434":["P003437"],"P003437":["P003434","P003445"],"P003445":["P003437"],"P006097":["P006103","P006106"],"P006103":["P006097","P006106"],"P006106":["P006097","P006103"],"P006032":["P006034"],"P006034":["P006032"],"P006140":["P006148"],"P006148":["P006140"],"P006206":["P006207"],"P006207":["P006206"],"P006262":["P006263","P006265"],"P006263":["P006262","P006265"],"P006265":["P006262","P006263"],"P006304":["P006305"],"P006305":["P006304"],"P006670":["P006674","P006676"],"P006674":["P006670","P006676"],"P006676":["P006670","P006674"],"P006671":["P006672"],"P006672":["P006671"],"P006795":["P006805"],"P006805":["P006795"]};
const relatedCharts={"P002194":[["P002189",5,23],["P002190",5,23]],"P002189":[["P002194",7,15]],"P002190":[["P002194",7,15]],"P002210":[["P002208",5,25],["P002209",5,25]],"P002208":[["P002210",7,17]],"P002209":[["P002210",7,17]],"P002704":[["P002699",5,72],["P002698",5,72]],"P002699":[["P002704",7,60]],"P002698":[["P002704",7,60]],"P002757":[["P002734",5,77],["P002733",5,75]],"P002734":[["P002757",7,65]],"P002733":[["P002757",7,65]],"P003249":[["P003246",5,160],["P003247",5,160]],"P003246":[["P003249",7,101]],"P003247":[["P003249",7,101]],"P003458":[["P003456",5,175],["P003457",5,175]],"P003456":[["P003458",7,119]],"P003457":[["P003458",7,119]],"P004163":[["P004155",6,47],["P004154",6,46]],"P004155":[["P004163",8,29]],"P004154":[["P004163",8,29]],"P000078":[["P006972",9,170]],"P006972":[["P000078",2,65]],"P002777":[["P002785",7,67]],"P002785":[["P002777",5,79]],"P002508":[["P002519",7,46]],"P002519":[["P002508",5,59]],"P001197":[["P002441",7,35]],"P002441":[["P001197",7,34]],"N090441":[["N090721",9,72]],"N090721":[["N090441",9,44]],"N090772":[["P006479",9,94],["P006480",9,95],["N090771",9,77]],"P006479":[["N090772",9,77]],"P006480":[["N090772",9,77]],"N090771":[["N090772",9,77]],"N091771":[["P006995",9,177]],"P006995":[["N091771",9,177]],"P004197":[["P004199",8,32]],"P004199":[["P004197",6,51]],"P004838":[["P004845",8,52],["P004847",8,52],["P004848",8,52]],"P004845":[["P004838",6,132]],"P004847":[["P004838",6,132]],"P004848":[["P004838",6,132]],"P001189":[["P007128",3,29],["P007129",3,29]],"P007128":[["P001189",3,29]],"P007129":[["P001189",3,29]],"P004447":[["P007130",6,83]],"P007130":[["P004447",6,83]],"P002772":[["N051121",5,112]],"N051121":[["P002772",5,79]],"P004195":[["P004191",6,50]],"P004191":[["P004195",8,32],["P004196",8,32]],"P004196":[["P004191",6,50]],"P003161":[["P003162",7,95]],"P003162":[["P003161",5,150]]};
function addNotes(tile,n,rows){
 for(const exact of [true,false]){
  const group=rows.filter(([,r])=>!!r[5]===exact);
  if(!group.length)continue;
  const section=cell(exact?'div':'details','','folioNotes');
  section.append(cell(exact?'strong':'summary',exact?((v===2&&n>=63&&n<=136||v===3&&n>=3&&n<=90||v===4&&n>=3&&n<=128||v===5&&n>=3&&n<=214||v===6&&n>=3&&n<=278||v===7&&n>=3&&n<=140||v===8&&n>=3&&n<=97||v===9&&n>=3&&n<=194)?'本页旁注 · 原文':'连线旁注 · 原文试录'):'关联人物摘要 · '+group.length+' 人'));
  if(exact&&(v===2&&n>=63&&n<=136||v===3&&n>=3&&n<=90||v===4&&n>=3&&n<=128||v===5&&n>=3&&n<=214||v===6&&n>=3&&n<=278||v===7&&n>=3&&n<=140||v===8&&n>=3&&n<=97||v===9&&n>=3&&n<=194)&&group.some(([,r])=>r[4].includes('□')))section.append(cell('small','□ 表示暂未辨明的字或原谱留空，详见各条校记。'));
  if(!exact)section.append(cell('small','根据世系考证的页码范围列出，可能涉及邻页。文字为整理摘要。'));
  function fill(){
   if(section.dataset.ready)return;
   section.dataset.ready='1';
   for(const [id,r] of group){
    const line=cell('div','','entry'),link=cell(id.startsWith('N')?'span':'a',Margins.display(id,r)),words=cell(exact?'button':'span',r[4]);
    line.id='entry-'+n+'-'+(r[9]||id);
    if(id.startsWith('P')){link.href='/min-genealogy/find.html#'+id;link.title='查看'+r[0]+'的世系'}
    highlight(words);
    if(exact){
     words.title='放大查看这条旁注';words.lang='zh-Hant';
     if(r[8]&&r[8]!=='支系总记')words.prepend(cell('span',r[8]+'　','noteKind'));
     words.append(cell('small','放大'));
     words.onclick=()=>{
      const x=r[5]/810,y=r[6]/1080;
      openZoom(n,x,y);
      if((v>=5&&v<=9)&&r[4].length>=22){
       const maxScale=r[4].length>=35?2.1:2.55;
       if(scale>maxScale)zoomAt(maxScale,x,y)
      }
     }
    }else words.append(cell('small',Margins.label(r)));
    line.append(link,words);
    if(r[7])line.append(cell('small',r[7]));
    if(exact){
     const refs=Margins.storyLinks(id);
     for(const other of Margins.entries(id)){
      if(other===r||!other[5])continue;
      const a=cell('a',other[1]===r[1]&&other[2]===r[2]?'查看同页'+Margins.kind(other):'另见'+Margins.label(other));a.href=Margins.href(id,other);refs.push(a)
     }
     const paired={P000122:'P000157',P000157:'P000122',P000646:'P000667',P000667:'P000646',P000630:'P000632',P000632:'P000630'}[id];
     if(paired){
      const a=cell('a','对照'+chartNotes[paired][0]+'名下原注 · 第'+chartNotes[paired][2]+'张');
      a.href=Margins.href(paired);refs.push(a)
     }
     if(id==='P000667'||id==='P000646')refs.push(...Margins.storyLinks('P000668'));
     for(const [who,book,page] of relatedCharts[id]||[]){
      const other=Margins.entries(who).find(q=>q[1]===book&&q[2]===page&&q[5]);
      if(!other)continue;
      const a=cell('a','对照'+Margins.display(who,other)+' · '+Margins.label(other));
      a.href=Margins.href(who,other);refs.push(a)
     }
     for(const who of comparedNotes[id]||[]){
      const choices=Margins.entries(who).filter(q=>q[1]===v&&q[5]);
      if(!choices.length)continue;
      const note=choices.find(q=>/出嗣|為嗣/.test(q[4]))||choices[0];
      const a=cell('a','对照'+note[0].split('（')[0]+'名下原注 · 第'+note[2]+'张');
      a.href=Margins.href(who,note);refs.push(a)
     }
     if(refs.length){const nav=cell('div','','noteLinks');nav.append(...refs);line.append(nav)}
    }
    section.append(line)
   }
  }
  if(exact||group.some(([id])=>id===target)){fill();if(!exact)section.open=true}
  else section.ontoggle=()=>{if(section.open)fill()};
  tile.append(section);
 }
}
function makePages(){
 const chart=cur.kind==='圖',frag=document.createDocumentFragment(),byPage=new Map();
 if(chart)for(const row of Margins.rows){
  const [,r]=row;if(r[1]!==v||r[2]<cur.a||r[2]>cur.b)continue;
  if(!byPage.has(r[2]))byPage.set(r[2],[]);
  byPage.get(r[2]).push(row)
 }
 const intro=$('intro');intro.replaceChildren();
 if(chart){
  t(intro,'上下滑动翻阅，点图放大连线小字。已录旁注列在图下，点姓名查世系。');
 }else if($('words').firstElementChild?.classList.contains('status'))intro.append($('words').firstElementChild);
 for(let n=cur.a;n<=cur.b;n++){
  const tile=cell('article','','sheet');tile.id='sheet-'+n;
  const holder=cell('div','','spread'),copy=cell('div','','copy'),plate=cell('button','','plate'),img=new Image();
  const label=vol(v)+' · 第'+n+'张';
  plate.setAttribute('aria-label','放大'+label);plate.classList.toggle('turned',turnPage(n));plate.classList.toggle('inverted',v===4&&n===83||v===10&&n===101);
  img.loading='lazy';img.decoding='async';img.width=v===7&&n===35?1080:810;img.height=v===7&&n===35?810:1080;
  img.alt=cur.title+' · '+label;img.src=photoURL(n);
  plate.append(img);plate.onclick=e=>{
   const rect=plate.getBoundingClientRect();
   if(e.detail)openZoom(n,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);else openZoom(n)
  };
  holder.append(plate);tile.append(holder);
  if(!chart){
   for(const node of $('words').querySelectorAll('[data-p="'+n+'"]'))copy.append(node);
   if(copy.childElementCount){copy.lang='zh-Hant';holder.append(copy);holder.classList.add('withText')}
  }
  const cap=cell('div',label+'　·　点图放大','pageCap');
  const src=repeatedCharts[v]?.[n]||cur.reprints?.[n];
  if(src){const a=cell('a',chart?'重拍页，查看第 '+src+' 张旁注':'重拍页，查看第 '+src+' 张录文');a.href=hash(v,src)+(chart?'-img':'');cap.append('　',a)}
  if(v===7&&n===35){const a=cell('a','右半页与第34张相同，查看右页旁注');a.href=hash(7,34)+'-img';cap.append('　',a)}
  tile.append(cap);
  if(v===2&&n===72)tile.append(cell('div','本张题“第一圖終”，无独立旁注。','pageCap'));
  if(v===8&&(n===45||n===46)){
   const gap=cell('div','第45、46张之间疑缺第二十二叶背面。繁森、繁超、繁傑、繁瑞的姓名另见第六册，缺页旁注暂不补写。','pageCap');
   for(const pg of [119,120]){const a=cell('a','第六册第'+pg+'张');a.href=hash(6,pg)+'-img';gap.append('　',a)}
   tile.append(gap)
  }
  if(chart){
   if(v===4&&[74,95,113,120].includes(n)||v===5&&[43,48].includes(n)||v===6&&[26,278].includes(n))tile.append(cell('div',v===6&&n===278?'本张空白，未见旁注。':'本张承接前页谱线，未见独立旁注。','pageCap'));
   const rows=byPage.get(n)||[];
   if(repeatedCharts[v]?.[n])rows.push(...(byPage.get(src)||[]).filter(([,r])=>r[5]));
   addNotes(tile,n,rows);
   const links=referenceLinks(cur.related?.[n]||[]);
   if(links.length){
    const nav=cell('nav','','sheetLinks');
    nav.append(...links);tile.append(nav)
   }
   const blocks=[...$('words').querySelectorAll('[data-p="'+n+'"]')];
   if(blocks.length){
    const desc=cell('details','','folioNotes captionText');
    desc.append(cell('summary','第'+n+'张 · 图题与附记选录'));
    for(const block of blocks){
     block.lang='zh-Hant';desc.append(block);
    }
    for(const [pages,,translation] of cur.reading||[]){
     if(pages[0]!==n||!translation)continue;
     const modern=cell('p','白话　'+translation);highlight(modern);desc.append(modern)
    }
    if(lastSearch&&desc.querySelector('mark'))desc.open=true;
    tile.append(desc)
   }
  }
  frag.append(tile)
 }
 $('pages').append(frag);
}
function pageTo(page){
 if(p!==page)target='';
 p=page;
 const max=size(v),num=$('num');num.max=max;if(document.activeElement!==num)num.value=p;t($('total'),' / '+max);
 $('before').disabled=$('zprev').disabled=p===1;$('after').disabled=$('znext').disabled=p===max;
 const slider=$('progress');slider.min=cur.a;slider.max=cur.b;slider.value=p;slider.disabled=cur.a===cur.b;
 t($('pos'),'本节 '+(p-cur.a+1)+' / '+(cur.b-cur.a+1));
 slider.setAttribute('aria-valuetext',$('pos').textContent+'，第'+p+'张');
 remember();
 if($('zoom').open)zoomPage()
}
function flip(n,step=false){
 if(!Number.isInteger(n)||n<1||n>size(v))return;
 if((step&&n>p&&n===cur.shared)||n<cur.a||n>cur.b){
  history.pushState(null,'',hash(v,n)+'-img');render()
 }else pageTo(n);
 if(!$('zoom').open)focusPage()
}
// Show the pending page while dragging. Seek only on release to avoid fetching skipped scans.
$('progress').oninput=e=>{
 const n=Number(e.target.value);
 t($('pos'),'本节 '+(n-cur.a+1)+' / '+(cur.b-cur.a+1));
 $('num').value=n;e.target.setAttribute('aria-valuetext',$('pos').textContent+'，第'+n+'张')
};
$('progress').onchange=e=>flip(Number(e.target.value));
$('progress').onpointercancel=()=>pageTo(p);
$('before').onclick=$('zprev').onclick=()=>stepPage(-1);$('after').onclick=$('znext').onclick=()=>stepPage(1);
$('pageForm').onsubmit=e=>{e.preventDefault();const n=Number($('num').value);$('num').blur();flip(n)};
$('num').onblur=()=>{$('num').value=p};
function watch(){
 scrollFlag=false;
 if(!cur||mode!=='both'||$('zoom').open)return;
 const hit=target&&$('entry-'+p+'-'+target);
 if(hit&&hit.getBoundingClientRect().bottom>$('strip').getBoundingClientRect().bottom&&hit.getBoundingClientRect().top<innerHeight)return;
 const pages=$('pages').children,anchor=$('strip').getBoundingClientRect().bottom;
 if(!pages.length)return;
 const line=Math.max(anchor+1,anchor+(innerHeight-anchor)*.23);
 let lo=0,hi=pages.length;
 while(lo+1<hi){
  const mid=(lo+hi)>>1;
  if(pages[mid].getBoundingClientRect().top<=line)lo=mid;else hi=mid
 }
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)lo=pages.length-1;
 if(p!==cur.a+lo)pageTo(cur.a+lo)
}
addEventListener('scroll',()=>{if(!scrollFlag){scrollFlag=true;requestAnimationFrame(watch)}},{passive:true});
function zoomAt(x,u,w){
 const pan=$('pan'),frame=$('zoomFrame');
 const cx=u??(pan.scrollLeft+pan.clientWidth/2)/frame.offsetWidth,cy=w??(pan.scrollTop+pan.clientHeight/2)/frame.offsetHeight;
 scale=Math.min(5,Math.max(1,x));
 frame.classList.toggle('fit',scale===1);
 const base=previewIndex>=0?Math.min(pan.clientWidth,pan.clientHeight*.75):pan.clientWidth;
 frame.style.width=previewIndex>=0?(scale*base)+'px':(scale*100)+'%';t($('percent'),Math.round(scale*100)+'%');
 $('zminus').disabled=scale<=1;$('zplus').disabled=scale>=5;
 pan.scrollTo(cx*frame.offsetWidth-pan.clientWidth/2,cy*frame.offsetHeight-pan.clientHeight/2)
}
function zoomPage(u,w){
 const frame=$('zoomFrame');frame.classList.toggle('turned',turnPage(p));frame.classList.toggle('inverted',v===4&&p===83||v===10&&p===101);frame.style.aspectRatio=v===7&&p===35?'4/3':'3/4';
 $('big').src=photoURL(p);$('big').alt=vol(v)+'第'+p+'张';
 zoomAt(u===undefined?1:Math.max(1.35,Math.min(4,1350/$('pan').clientWidth)),u??0,w??0)
}
let zoomStart;
function openZoom(n,u,w){pageTo(n);zoomStart=n;$('zoom').showModal();zoomPage(u,w)}
$('large').onclick=()=>openZoom(p);
$('zoom').onclose=()=>{
 if(previewIndex>=0){
   previewIndex=-1;facsimile=false;photoLabel.hidden=true;$('zoom').classList.remove('artView');
   t($('zprev'),'上张');t($('znext'),'下张');
   $('zprev').disabled=p===1;$('znext').disabled=p===size(v);return
 }
 if(p!==zoomStart)focusPage();else watch()};
$('close').onclick=()=>$('zoom').close();$('zplus').onclick=()=>zoomAt(scale+.5);$('zminus').onclick=()=>zoomAt(scale-.5);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('shelf').classList.contains('open'))sidebar(false);
 if(document.querySelector('.storyCard[open]'))return;
 if(e.target.tagName==='INPUT'||e.altKey||e.metaKey||e.ctrlKey||$('shelf').classList.contains('open'))return;
 if((mode!=='read'||$('zoom').open)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();stepPage(e.key==='ArrowLeft'?-1:1)}
});
history.scrollRestoration='manual';
window.addEventListener('pageshow',e=>{if(e.persisted)StoryPeople.restore(location.hash.match(StoryPeople.re))});
window.addEventListener('hashchange',()=>{if($('zoom').open)$('zoom').close();render()});
window.addEventListener('resize',()=>{if(previewIndex>=0)zoomAt(scale);setMode(mode);if(!matchMedia('(max-width:940px)').matches&&$('shelf').classList.contains('open'))sidebar(false)});
render()

(()=>{
 const $=id=>document.getElementById(id),C='〇一二三四五六七八九十',vol=v=>'第'+C[v]+'册';
 const groups=['','谱序、碑记与闵子生平','修谱经过、字辈与世系','京祖支 · 第三图','现祖支 · 第三图','京祖支 · 第四图','现祖支 · 第四图','京祖支 · 第五图','现祖支 · 第五图','迁居各支世系','人物传记、寿序与碑记'];
 const full=(v,p)=>'V'+String(v).padStart(2,'0')+'-P'+String(p).padStart(4,'0');
 const path=(c,p)=>'/min-genealogy/reader.html#'+full(c.v,p)+(c.shared===p?'-S'+c.a:'');
 function el(tag,text='',cl=''){const a=document.createElement(tag);a.textContent=text;a.className=cl;return a}
 function anchor(c,p){const a=el('a','','chapter');a.href=path(c,p);a.append(el('span',c.title),el('small',c.kind==='圖'?'看原图 · '+(c.b-c.a+1)+'张':'第'+p+'张'));return a}
 for(let i=1;i<=10;i++){
  const d=el('details'),s=el('summary');s.append(el('em',vol(i)),groups[i]);d.append(s);
  for(const c of BOOK.filter(c=>c.v===i))d.append(anchor(c,c.first||c.a));
  $('books').append(d)
 }
 function resume(){
  try{
   const [i,p,photo]=JSON.parse(localStorage.getItem('min.book')||'[]'),c=BOOK[i];
   if(!c||!Number.isInteger(p)||p<c.a||p>c.b)return;
   const a=el('a','继续阅读　'+vol(c.v)+' · '+c.title+' · 第'+p+'张');
   a.href=path(c,p)+(photo?'-img':'');$('continue').replaceChildren(a)
  }catch{}
 }
 window.addEventListener('pageshow',resume);resume();
 // Give the catalog a stable address per chapter. This also works for links
 // opened in a new tab, without a previous history entry.
 const entries=Array.from($('books').querySelectorAll('.chapter'));
 const books=Array.from($('books').children);
 entries.forEach((link,j)=>{
  link.addEventListener('click',()=>{
   try{sessionStorage.setItem('min.guide',JSON.stringify({
    chapter:j,top:link.getBoundingClientRect().top,
    open:books.map(d=>d.open)
   }))}catch{}
  })
 });
 function restore(){
  const j=entries.findIndex(a=>a.hash===location.hash);
  if(j<0)return;
  const current=entries[j];let previous;
  try{previous=JSON.parse(sessionStorage.getItem('min.guide'))}catch{}
  const same=previous?.chapter===j;
  books.forEach((d,i)=>d.open=d.contains(current)||!!(same&&previous.open?.[i]));
  entries.forEach(a=>a.removeAttribute('aria-current'));
  current.setAttribute('aria-current','location');
  const desired=same?previous.top:innerHeight*.4;
  const pos=Math.max(85,Math.min(desired,innerHeight-current.offsetHeight-20));
  scrollBy(0,current.getBoundingClientRect().top-pos)
 }
 if(location.hash){restore();requestAnimationFrame(restore)}
 addEventListener('hashchange',restore);

 const fold=s=>Array.from(s.toLowerCase(),x=>FOLD[x]||({'樸':'朴','繼':'继','燦':'灿','繡':'绣','潤':'润','譚':'谭','蔣':'蒋','啓':'启','閆':'闫'})[x]||x).join('').replace(/[\s，。、「」《》！？；：,.]/g,'');
 function search(){
  const q=fold($('query').value),area=$('results');
  area.hidden=!q;$('guide').hidden=!!q;area.replaceChildren();if(!q)return;
  const clear=el('button','返回十册目录');clear.onclick=()=>{$('query').value='';search()};area.append(clear);
  const count=el('p');area.append(count);let n=0;
  for(const c of BOOK){
   let page=c.first||c.a,snippet='',found=fold([c.title,c.keys||'',c.who||''].join(' ')).includes(q);
   if(!found)for(const [pg,,h,t] of c.blocks){
    const a=fold(h+t);
    if(fold(full(c.v,pg))===q||a.includes(q)){page=pg;snippet=t;found=true;break}
   }
   if(!found)for(const [pages,l,r] of c.reading||[]){
    snippet=[l,r].find(t=>fold(t).includes(q));
    if(snippet){page=pages[0];found=true;break}
   }
   if(!found){const m=q.match(/^v(\d+)-p(\d+)$/);if(m&&+m[1]===c.v&&+m[2]>=c.a&&+m[2]<=c.b){found=true;page=+m[2]}}
   if(!found)continue;
   const a=el('a','','result');a.href=path(c,page);a.append(el('small',vol(c.v)+' · 第'+page+'张'),el('span',c.title));
   if(snippet){const chars=Array.from(snippet).filter(x=>fold(x)),at=fold(snippet).indexOf(q);
    if(at>=0){const frag=el('small',chars.slice(Math.max(0,at-9),at).join(''));frag.append(el('mark',chars.slice(at,at+q.length).join('')),chars.slice(at+q.length,at+q.length+14).join(''));a.append(frag)}
   }area.append(a);n++;
  }
  let hits=0;
  for(const [id,r] of Margins.rows){
    if(![r[0],...Margins.terms(id)].some(name=>fold('閔'+name+r[4]).includes(q)))continue;
    const a=el('a','','result');a.href=Margins.href(id,r);
    a.append(el('small',(Margins.kind(r)+' · ')+Margins.label(r)),el('span',Margins.display(id,r)),el('small',r[4]));area.append(a);hits++
  }
  count.textContent=n+hits?'找到 '+n+' 节、'+hits+' 条旁注或摘要':'没有匹配的篇目。查找家人请点“查祖先”。';
 }
 $('search').onsubmit=e=>{e.preventDefault();search();$('query').blur()};
 $('query').oninput=()=>{if(!$('query').value)search()};
})();

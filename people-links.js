// 人物身份根据逐段校记建立。按篇、段、人物定位，不作全书同名替换。
const StoryPeople=(()=>{
 const {people,women,toc,hits}=Citations;
 const byArticle=new Map(),byPerson=new Map(),pageKey=(v,a)=>v+'.'+a;
 const add=(map,k,h)=>{if(!map.has(k))map.set(k,[]);map.get(k).push(h)};
 for(const h of hits){add(byArticle,pageKey(h[0],h[1]),h);add(byPerson,h[3],h)}
 const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
 const link=(text,href,cls='')=>{const a=el('a',text,cls);a.href=href;return a};
 const pad=(v,n)=>String(v).padStart(n,'0');
 const base=(v,a)=>'V'+pad(v,2)+'-P'+pad(a,4);
 const code=h=>base(h[0],h[1])+'-R'+h[2]+'-'+h[3];
 const re=/-R(\d+)-([PW][a-zA-Z0-9]+)(?:-T([012])-F(\d+)-Y(-?\d+))?$/;
 const article=h=>toc[pageKey(h[0],h[1])];
 const page=h=>'/min-genealogy/reader.html#'+code(h);
 const name=i=>women[i]?.name||people[i]?.[0]||'';
 const own=h=>/^(?:本篇|本文|合传)?传主(?:$|，|闵)|本篇合传/.test(h[6])||women[h[3]]?.bio?.join('.')===pageKey(...h);
 function other(i,except){
  const seen=new Map();
  for(const h of byPerson.get(i)||[]){
   const k=pageKey(...h);if(k===except)continue;
   const earlier=seen.get(k);
   if(!earlier||(!earlier[2]&&h[2])||(earlier[8]==='B'&&h[8]==='A'))seen.set(k,h)
  }
  return Array.from(seen.values()).sort((a,b)=>Number(own(b))-Number(own(a))||a[0]-b[0]||a[1]-b[1])
 }
 function readingLink(h){
  const a=link('《'+article(h)[0]+'》',page(h));
  a.append(el('small',(h[8]==='B'?'推定 · ':'')+(h[4]||h[5])));
  return a
 }
 function readingList(i,except,compact=false){
  const all=other(i,except);
  if(!all.length)return null;
  const box=el(compact?'details':'div','','storyList');
  if(compact)box.append(el('summary','相关文章 · '+all.length+' 篇'));
  for(const [kind,group] of [['本人传记',all.filter(own)],['提及此人的文章',all.filter(h=>!own(h))]]){
   if(!group.length)continue;
   const section=el('div');section.append(el('strong',kind));
   group.forEach(h=>section.append(readingLink(h)));box.append(section)
  }
  return box
 }
 function tree(i,host){
  host.querySelector('.storyList')?.remove();
  const box=readingList(i,'',true);
  if(box)host.insertBefore(box,host.querySelector('details'))
 }
 function direct(i,a){const h=other(i).find(t=>t[0]===10&&t[1]===a);return h?page(h):null}
 // The return address is a validated reading anchor, never an external URL.
 const origin=new URLSearchParams(location.search).get('from')||'';
 const returnTo=/^V\d{2}-P\d{4}-R\d+-[PW][a-zA-Z0-9]+-T[012]-F\d+-Y-?\d+$/.test(origin)&&hits.find(h=>origin.startsWith(code(h)+'-T'));
 function back(){
  if(!returnTo)return;
  const ribbon=el('div','','storyReturn'),a=link('返回《'+article(returnTo)[0]+'》','/min-genealogy/reader.html#'+origin),close=el('button','×');
  close.type='button';close.setAttribute('aria-label','隐藏返回按钮');
  const relay=e=>{
   const a=e.target.closest('a[href]');
   if(!a||a.origin!==location.origin||a.search||a.closest('.storyReturn'))return;
   if(['/min-genealogy/find.html','/min-genealogy/min-genealogy-audit.html'].includes(a.pathname)&&a.pathname!==location.pathname)a.search='?from='+origin
  };
  document.addEventListener('click',relay,true);
  close.onclick=()=>{ribbon.remove();document.removeEventListener('click',relay,true);history.replaceState(history.state,'',location.pathname+location.hash)};
  ribbon.append(a,close);document.body.append(ribbon)
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',back);else back();
 let modal,trigger,chapter='',epoch=0;
 function init(){
  modal=el('dialog','','storyCard');modal.setAttribute('aria-labelledby','storyHeading');document.body.append(modal);
  modal.addEventListener('click',e=>{
   const b=modal.getBoundingClientRect();
   if(e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))modal.close()
  });
  modal.addEventListener('close',()=>{document.documentElement.classList.remove('storyLocked');if(trigger?.isConnected)trigger.focus({preventScroll:true})});
  let down=null;
  modal.addEventListener('touchstart',e=>down=modal.scrollTop<=0?e.touches[0].clientY:null,{passive:true});
  modal.addEventListener('touchend',e=>{if(down!==null&&e.changedTouches[0].clientY-down>70)modal.close();down=null},{passive:true});
  window.addEventListener('resize',()=>{if(modal.open)place()});
  modal.addEventListener('toggle',e=>{
   if(!modal.open||e.target.tagName!=='DETAILS')return;
   place();
   if(e.target.open&&e.target.classList.contains('storyProof')){
    const end=e.target.getBoundingClientRect().bottom-modal.getBoundingClientRect().bottom;
    if(end>0)modal.scrollTop+=Math.min(end+12,e.target.getBoundingClientRect().top-modal.getBoundingClientRect().top-58)
   }
  },true);
  window.addEventListener('pagehide',()=>{if(modal.open)modal.close()})
 }
 function place(){
  if(!trigger?.isConnected||innerWidth<=740)return;
  const r=trigger.getBoundingClientRect(),w=modal.offsetWidth,h=modal.offsetHeight;
  const x=r.right+w+24<innerWidth?r.right+12:r.left-w-12;
  modal.style.left=Math.max(12,Math.min(x,innerWidth-w-12))+'px';
  modal.style.top=Math.max(14,Math.min(r.top-34,innerHeight-h-14))+'px'
 }
 function open(btn,h,side){
  if(!modal)init();trigger=btn;
  const [v,a,n,i,x,y,role,why,grade]=h,w=women[i],k=w?.kin||i,profile=people[k],q=chartNotes[k];
  const y0=Math.round(btn.getBoundingClientRect().top);
  const address=code(h)+'-T'+side+'-F'+font+'-Y'+y0;
  const path=(route,hash)=>'/min-genealogy/'+route+'.html?from='+address+'#'+hash;
  const head=el('div','','storyHead'),heading=el('h2',name(i)),close=el('button','×');
  heading.id='storyHeading';close.type='button';close.setAttribute('aria-label','关闭人物卡');close.onclick=()=>modal.close();
  head.append(heading,close);
  const text=el('div','','storyText');
  if(!w)text.append(el('p',profile[2]+' · 第'+profile[1]+'世'+(profile[7]?' · 谱名待校':''),'storyMeta'));
  const relationship=el('p',role,'storyRole');
  if(grade==='B')relationship.prepend(el('b','推定'));
  text.append(relationship);
  if(k==='P007131')text.append(el('p','据传补录 · 第六册第73张未列其名','storyMeta'));
  if(w)text.append(el('p',w.info));
  if(grade==='B'&&why!==w?.info)text.append(el('p',why,'storyDoubt'));
  const kin=el('dl');
  function field(l,r){if(r){kin.append(el('dt',l),el('dd',r))}}
  if(w)field(w.type,profile[0]+(grade==='B'?'（推定）':''));
  else{
   field(profile[3]||'父亲',profile[4]&&(profile[4]+(profile[8]==='待核'?'（待核）':'')));
   const few=list=>list.slice(0,6).join('、')+(list.length>6?'等'+list.length+'人':'');
   field('兄弟',few(profile[5]));field('儿子',few(profile[6]));
   for(const r of Margins.entries(k))if(r[5])field(r===q?'原注':'另见',r[4])
  }
  text.append(kin);
  const actions=el('div','','storyActions');
  const bio=w?.bio;
  if(bio&&bio.join('.')!==chapter)actions.append(link('阅读《'+toc[bio.join('.')][0]+'》',path('reader',base(...bio)),'storyGo'));
  actions.append(link(w?'查看'+w.type+'一支的家族树':'在家族树中查看',path('min-genealogy-audit',k),actions.children.length?'':'storyGo'));
  actions.append(link(w?'查看'+w.type+'的世系':'查看人物世系',path('find',k)));
  for(const r of Margins.entries(k))if(r[5])actions.append(link('看原注 · '+Margins.label(r),path('reader',Margins.href(k,r).split('#')[1])));
  text.append(actions);
  if(grade==='A'&&why!==w?.info){
   const proof=el('details','','storyProof');proof.append(el('summary','考证依据'),el('p',why));const pages={"P000312":[[3,31],[3,32],[10,135]],"P000313":[[5,78],[3,31],[10,135],[5,79],[5,112],[7,66]],"P000962":[[2,108],[10,15]],"P001385":[[4,28],[10,53],[10,63]],"P001412":[[4,30],[4,31],[6,72],[10,65]],"P001419":[[6,73],[4,31],[10,117],[10,118]],"P001426":[[4,33],[6,74],[10,70]],"P001618":[[6,185],[10,75],[10,76]],"P002732":[[5,75],[10,36],[10,108]],"P003223":[[7,98],[5,157]],"P003353":[[7,110],[10,147]],"P007131":[[10,117],[10,118],[6,73]]}[k];
   if(pages){
    const sources=el('div','','storyActions');
    for(const [vol,page] of pages)if(!Margins.entries(k).some(r=>r[5]&&r[1]===vol&&r[2]===page))sources.append(link('原图 · 第'+vol+'册第'+page+'张',path('reader',base(vol,page)+'-img')));
    proof.append(sources)
   }
   text.append(proof)
  }
  const list=readingList(i,chapter);
  if(list){for(const l of list.querySelectorAll('a')){if(bio&&l.hash.startsWith('#'+base(...bio)+'-')){const group=l.parentElement;l.remove();if(!group.querySelector('a'))group.remove()}else l.search='?from='+address}if(list.querySelector('a'))text.append(list)}
  modal.replaceChildren(head,text);modal.scrollTop=0;
  modal.onclick=e=>{if(e.target.closest('a')&&!e.ctrlKey&&!e.metaKey){
   history.replaceState({...history.state,story:address},'',location.pathname+location.search+'#'+address);modal.close()
  }};
  modal.showModal();document.documentElement.classList.add('storyLocked');place()
 }
 function button(h,side,label){
  const b=el('button',label,'storyPerson');b.type='button';b.dataset.person=h[3];b.dataset.row=h[2];b.dataset.side=side;
  b.setAttribute('aria-haspopup','dialog');b.title='查看人物 · '+name(h[3])+(h[8]==='B'?'（推定）':'');
  b.onclick=()=>open(b,h,side);return b
 }
 function wrap(node,h,side){
  const term=h[side+3];if(!term)return;
  const start=node.textContent.indexOf(term);if(start<0)return;
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
  let offset=0,end=start+term.length,ready=false;
  const range=document.createRange();
  while(walker.nextNode()){
   const t=walker.currentNode,len=t.length;
   if(!ready&&start>=offset&&start<offset+len){range.setStart(t,start-offset);ready=true}
   if(ready&&end<=offset+len){
    range.setEnd(t,end-offset);
    const b=button(h,side,'');b.append(range.extractContents());range.insertNode(b);return
   }
   offset+=len
  }
 }
 function initChapter(c){
  epoch++;if(modal?.open)modal.close();
  chapter=pageKey(c.v,c.a);
  const list=byArticle.get(chapter)||[];
  if(!list.length)return;
  const panel=el('details','','storyIndex'),persons=new Map(),root=document.getElementById('parallel');
  const summary=el('summary','文中人物 · '+new Set(list.map(h=>h[3])).size+' 人');
  summary.append(el('small','点虚线人名看关系'));panel.append(summary);
  for(const h of list){
   const n=h[2],row=root.querySelector('section[data-row="'+n+'"]');
   if(row){wrap(row.querySelector('.original'),h,1);wrap(row.querySelector('.modern'),h,2)}
   else if(n===0)wrap(document.getElementById('title'),h,1);
   if(!persons.has(h[3])||(!persons.get(h[3])[2]&&n))persons.set(h[3],h)
  }
  const people=el('div');
  for(const h of persons.values())people.append(button(h,0,name(h[3])+(h[8]==='B'?' · 推定':'')));
  panel.append(people);root.prepend(panel)
 }
 function restore(token){
  if(!token)return;
  const [,row,id,side,f,y]=token;
  const matches=Array.from(document.querySelectorAll('.storyPerson')).filter(b=>b.dataset.person===id&&b.dataset.row===row);
  const b=matches.find(b=>b.dataset.side===side)||matches.find(b=>b.dataset.side!=='0')||matches[0];
  if(!b)return;
  if(b.closest('details'))b.closest('details').open=true;
  const turn=epoch;
  const focus=()=>{
   if(turn!==epoch||!b.isConnected||!b.getClientRects().length)return;

   const position=y==null?innerHeight*.4:Math.min(innerHeight-52,Math.max(document.querySelector('header').offsetHeight+10,+y));
   window.scrollBy(0,b.getBoundingClientRect().top-position)
  };
  focus();requestAnimationFrame(focus);
  b.classList.remove('storyFlash');void b.offsetWidth;b.classList.add('storyFlash');b.focus({preventScroll:true})
 }
 return {re,initChapter,restore,readingList,tree,direct}
})();

(()=>{
 const $=id=>document.getElementById(id),C='〇一二三四五六七八九十';
 const simp=s=>Array.from(s.trim().normalize('NFKC'),c=>fallbackSimplified[c]||c).join('').replace(/\s/g,'');
 const key=s=>simp(s).replace(/^闵(?=.)/,'');
 const people=new Map(),children=new Map();
 for(const [id,[name,gen,branch,status,rel,dad,aliases,uncertain,grand,refs,note]] of Object.entries(PEOPLE)){
   const full=(id==='P000001'?'':'闵')+simp(name);
   people.set(id,{id,name,full,gen,branch,status,rel,dad,grand,aliases,uncertain,refs,note,terms:[name,...aliases,...Margins.terms(id)].map(key)});
   if(dad){if(!children.has(dad))children.set(dad,[]);children.get(dad).push(id)}
 }
 const title=n=>n.full+(n.uncertain?'（姓名待校）':'');
 const tag=n=>n.branch+' · 第'+n.gen+'世';
 function el(t,text='',c=''){const a=document.createElement(t);a.textContent=text;a.className=c;return a}
 function anchor(href,text,cl=''){const a=el('a',text,cl);a.href=href;return a}
 const member=(id,text)=>anchor('#'+id,text||title(people.get(id)),'kinlink');
 const grandsons=new Map();
 for(const n of people.values())if(n.grand){
  if(!grandsons.has(n.grand))grandsons.set(n.grand,[]);
  grandsons.get(n.grand).push(n.id)
 }
 function aliasLabel(n){
  if(n.id==='P000045')return '旧录误作“法曾” · 见第二册第56张';
  return '异文或字号　'+n.aliases.join('、')
 }
 function father(n){
  const d=people.get(n.dad);
  if(n.grand)return '嗣祖　'+title(people.get(n.grand))+' · 父系待核';
  if(!d)return n.gen===1?'本谱首世':'父亲　待考';
  return n.rel+(n.status==='待核'?'（待核）':'')+'　'+title(d)
 }
 const kidsOf=id=>children.get(id)||[];
 const son=c=>title(c)+({'嗣父':'（嗣子）','养父':'（养子）','谱表上承':'（谱表顺承）'}[c.rel]||'')+(c.status==='待核'?'（待核）':'');
 function endOfLine(n){
   const note=chartNotes[n.id];
   const raw=note?.[5]?note[4]:'';
   if(/無子|无子/.test(raw))return '无子（原谱明载）';
   if(/絕$/.test(raw)||/^[絕绝]。?$/.test(n.note))return '谱注“絕”';
   const count=raw.match(/子([一二三四五六七八九十]+)/);
   if(count)return '原谱记“'+count[0]+'”，暂未关联到子辈';
   return '谱中未列'
 }
 function sonsText(n){
   const ids=kidsOf(n.id),gs=grandsons.get(n.id);
   const line=ids.length?ids.map(id=>son(people.get(id))).join('、'):endOfLine(n);
   return line+(gs?'　·　嗣孙　'+gs.map(id=>title(people.get(id))).join('、'):'')
 }
 function collect(n){
   // Traverse each confirmed family once. Stop at provisional links.
   const groups=new Map(),seen=new Set([n.id]),queue=[n];
   for(const parent of queue){
    for(const id of [...kidsOf(parent.id),...grandsons.get(parent.id)||[]]){
     if(seen.has(id))continue;
     seen.add(id);
     const c=people.get(id);
     if(!groups.has(c.gen))groups.set(c.gen,new Map());
     const rows=groups.get(c.gen);
     if(!rows.has(parent.id))rows.set(parent.id,[]);
     rows.get(parent.id).push(c);
     if(c.status!=='待核')queue.push(c)
    }
   }
   return Array.from(groups).sort((a,b)=>a[0]-b[0])
 }
 function descendants(n,area){
   const levels=collect(n);
   if(!levels.length){
    const msg=endOfLine(n);
    area.append(el('p',msg==='谱中未列'?'谱中未列儿子，后代世系暂记到这里。':msg+'。','emptyKin'));return
   }
   const last=levels.at(-1)[0];
   const lead=el('div','','descLead');
   lead.append(el('span','谱中可查至第 '+last+' 世'));
   if(levels.length>2){
    const jump=el('button','看最末一代 ↓');
    jump.onclick=()=>area.lastElementChild.scrollIntoView({block:'start'});lead.append(jump)
   }
   area.append(lead);
   if(levels.some(([,rows])=>Array.from(rows.values()).some(cs=>cs.some(c=>c.status==='待核'))))
     area.append(el('p','标有“待核”的关系只列到本人。点姓名可另查其后代。','warn'));
   const terms=['','儿子','孙辈','曾孙辈','玄孙辈'];
   for(const [gen,rows] of levels){
    const section=el('section','','level'),delta=gen-n.gen;
    const count=Array.from(rows.values()).reduce((s,cs)=>s+cs.length,0);
    const h=el('h4','第'+gen+'世　'+(terms[delta]||'下传'+delta+'代'));h.append(el('small',count+' 人'));
    section.append(h);area.append(section);
    const list=Array.from(rows);
    let pos=0;
    function fill(limit){
      for(const [id,family] of list.slice(pos,pos+limit)){
        const row=el('div','','family');
        if(id!==n.id||family[0].grand){
         const parent=people.get(id);
         const relation=family[0].grand?'嗣孙':family[0].rel==='谱表上承'?'下承':'之子';
         row.append(el('span',title(parent)+' '+relation,'from'))
        }
        const links=el('div','','sons');
        for(const c of family){
         const link=member(c.id,c.grand?title(c)+'（嗣孙）':son(c));
         if(c.status==='待核')link.classList.add('warn');
         links.append(link)
        }
        row.append(links);section.append(row);pos++
      }
      if(pos<list.length){
       const next=el('button','展开本世其余 '+(list.length-pos)+' 家','expandKin');
       next.onclick=()=>{next.remove();fill(list.length)};section.append(next)
      }
    }
    fill(5)
   }
 }
 let exactCount=0,resultsY=0,matches=[],cursor=0,active,depth=4;
 function more(){
   const end=cursor===0&&exactCount?exactCount:cursor+15;
   if(cursor>0&&cursor===exactCount)$('hits').append(el('h3','其他包含所查文字的姓名'));
   for(const n of matches.slice(cursor,end)){
    const a=anchor('#'+n.id,'','hit'),top=el('span','','line');
    top.append(el('strong',title(n)),el('em',tag(n)));a.append(top);
    if(n.id==='P000962')a.append(el('span','字国壁 · 旧录斌','alias'));
    if(n.id==='P003223')a.append(el('span','旧录繁枝','alias'));
   if(n.aliases.length&&n.id!=='P000962'&&n.id!=='P003223')a.append(el('span',aliasLabel(n),'alias'));
    const sons=el('span','','kin sonsLine');
    sons.append(el('b','儿子'),el('span',sonsText(n)));
    a.append(sons);
    a.append(el('span',father(n),'kin'+(n.status.includes('待')||n.grand?' warn':'')));
    a.onclick=()=>{resultsY=scrollY;history.replaceState({y:resultsY},'')};$('hits').append(a)
   }
   cursor=end;$('more').hidden=cursor>=matches.length;
   $('more').textContent=cursor===exactCount?'另看 '+(matches.length-cursor)+' 个部分匹配结果':'查看更多结果'
 }
 function search(){
   const raw=$('name').value.trim(),q=key(raw);
   $('hits').replaceChildren();$('more').hidden=true;cursor=0;
   if(!q||q==='闵'){$('count').textContent='请在姓氏后输入至少一个字。';return}
   const primary=[],others=[];
   for(const n of people.values()){
     if(n.id===raw.toUpperCase()||n.terms.includes(q))primary.push(n);
     else if(n.terms.some(t=>t.includes(q)))others.push(n)
   }
   matches=primary.concat(others);exactCount=primary.length;
   $('count').textContent=matches.length?(exactCount?'完全匹配 '+exactCount+' 人':'找到 '+matches.length+' 人')+((exactCount||matches.length)>1?'，请核对儿子、父亲和支系。':'，点开查看后代世系。'):'未找到。试试旧名、名字中的一个字，或另一位长辈。';
   more()
 }
 function sources(n){
   const area=el('div'),seen=new Set();
   for(const [code,ref] of n.refs){
     const pages=[...ref.matchAll(/V(\d+)-P(\d+)|([一二三四五六七八九十])(\d+)/g)].map(m=>[m[1]?+m[1]:C.indexOf(m[3]),+(m[2]||m[4])]);
     if(!pages.length&&/^V\d+$/.test(code)&&/^\d/.test(ref))pages.push([+code.slice(1),parseInt(ref)]);
     for(const [v,p] of pages){
       const hash='V'+String(v).padStart(2,'0')+'-P'+String(p).padStart(4,'0');
       if(!seen.has(hash)&&v>0&&v<=10&&p>0){seen.add(hash);area.append(anchor('/min-genealogy/reader.html#'+hash+'-img','第'+C[v]+'册 · 第'+p+'张','kinlink'))}
     }
   }
   if(seen.size)area.prepend(el('h3','对照原书'));
   const info=el('details');info.append(el('summary','考证详情'),el('p','原名　'+n.name+'　·　'+n.id),el('p','关系记录　'+n.status));
   for(const [v,text] of n.refs)info.append(el('p',v+'　'+text));
   if(n.note)info.append(el('p',(["P000290","P000791","P001189","P001346","P001352","P001353","P002772","P003161","P003781","P003783","P004108","P004195","P004196","P004197","P004447","P004838","P004845","P004847","P004848","P006514","P006572","P007125","P007126","P007127","P007128","P007129","P007130","P000312","P000313","P000791","P000875","P000876","P000877","P000962","P000963","P000964","P001330","P001385","P001412","P001419","P001426","P001436","P001618","P002014","P002732","P002824","P003223","P003353","P006303","P007131"].includes(n.id)?'校订说明　':chartNotes[n.id]?.[5]?'旧版摘要　':'')+n.note));area.append(info);return area
 }
 function detail(n){
   const life=$('life');life.replaceChildren();
   const line=el('div','','line');
   line.append(el('h1',title(n)));life.append(line,el('p',tag(n),'lede'));
   const treeLink=anchor('/min-genealogy/min-genealogy-audit.html#'+n.id,'在家族树中查看','go');
   treeLink.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="5" rx="1"/><path d="M12 7v5M5 16v-4h14v4"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/></svg>');
   life.append(treeLink);
   if(n.id==='P007131')life.append(el('p','据第十册《高太孺人節孝傳》补录，出生月余后夭折。','alias'));
   if(n.id==='P000962')life.append(el('p','字国壁 · 旧录斌','alias'));
   if(n.id==='P003223')life.append(el('p','旧录繁枝','alias'));
   if(n.aliases.length&&n.id!=='P000962'&&n.id!=='P003223')life.append(el('p',aliasLabel(n),'alias'));
   const parentLine=el('p',father(n),'parentLine'),card=Margins.card(n.id,n.status==='待核'?null:n.dad);
   if(card.childElementCount){
    const jump=el('button',chartNotes[n.id]?.[5]?'看连线旁注 ↓':'看谱图资料 ↓');
    jump.onclick=()=>card.scrollIntoView({block:'center'});parentLine.append(jump)
   }
   life.append(parentLine);
   const picker=el('div','','kinTabs'),down=el('button','后代世系'),up=el('button','上代世系');
   const area=el('div','','relatives');
   picker.append(down,up);life.append(picker,area);
   function show(ancestors){
    up.setAttribute('aria-pressed',ancestors);down.setAttribute('aria-pressed',!ancestors);
    area.replaceChildren();
    if(ancestors)ancestry(n,area);else descendants(n,area)
   }
   down.onclick=()=>show(false);up.onclick=()=>show(true);show(false);
   const stories=StoryPeople.readingList(n.id);
   if(stories)life.append(stories);
   life.append(card);
   life.append(sources(n))
 }
 function ancestry(n,life){
   const heading=el('div','','line');life.append(heading);
   const stack=el('div','','trail'),seen=new Set();let a=n,reason='';
   while(a&&seen.size<depth&&!seen.has(a.id)){
     seen.add(a.id);
     const row=el('div','','row');
     row.append(el('small','第'+a.gen+'世　'+(a===n?'当前人物':a.branch)),el('br'),a===n?el('strong',title(a)):anchor('#'+a.id,title(a)));
     if(a.grand)row.append(el('div','嗣祖　'+title(people.get(a.grand)),'warn'));
     if(a.dad)row.append(el('div',a.rel+(a.status==='待核'?'（待核）':'')+'　'+title(people.get(a.dad)),a.rel!=='父亲'||a.status==='待核'?'warn':'text'));
     stack.prepend(row);
     if(!a.dad||a.status==='待核'){reason=a.gen===1?'已到本谱首世。':'上代关系尚待核实，暂列到这里。';a=null;break}
     a=people.get(a.dad)
   }
   if(a&&!seen.has(a.id)){
     const grow=el('button','继续往上查');grow.id='further';
     grow.onclick=()=>{depth+=4;life.replaceChildren();ancestry(n,life);life.scrollIntoView({block:"start"})};heading.append(grow)
   }else if(reason)life.append(el('p',reason,'text'));
   life.append(stack);
 }
 function route(){
   active=people.get(location.hash.slice(1));depth=4;
   $('lookup').hidden=!!active;$('profile').hidden=!active;
   document.title=(active?title(active)+' · '+tag(active):'查祖先')+' · 滕州闵氏家谱';
   document.querySelector('.bar [data-share]').textContent=active?'分享此人':'分享';
   if(active){$('back').textContent=matches.length?'返回查找结果':'查找其他家人';detail(active);scrollTo(0,0)}
   else{
    if(location.hash.length>1)$('count').textContent='未找到对应人物，请输入姓名查询。';
    requestAnimationFrame(()=>scrollTo(0,history.state?.y||0))
   }
 }
 window.genealogyShare=()=>active?{href:'/min-genealogy/find.html#'+active.id,title:document.title,action:'分享此人'}:{href:'/min-genealogy/find.html',action:'分享查祖先'};
 $('back').onclick=()=>{history.pushState({y:resultsY},'','/min-genealogy/find.html'+location.search);route()};
 $('form').onsubmit=e=>{e.preventDefault();$('name').blur();search()};
 $('example').onclick=()=>{$('name').value='闵广居';search()};
 $('more').onclick=more;
 $('name').oninput=()=>{matches=[];$('hits').replaceChildren();$('count').textContent='';$('more').hidden=true};
 window.addEventListener('hashchange',route);route();
})();

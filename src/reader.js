'use strict';
const COURSE='计算机组成原理期末复习', allTopics=studyCards.slice().sort((a,b)=>a.ch-b.ch||a.target-b.target||a.code.localeCompare(b.code))
const byCode=code=>guidesByCode[code], atChapter=n=>allTopics.filter(g=>g.ch===+n);
const primary=g=>g.code===current[1], asText=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/2\^\(n＋2\)/g,'2<sup>n＋2</sup>').replace(/2\^\(n−1\)/g,'2<sup>n−1</sup>').replace(/2\^每个地址字段位数/g,'2<sup>每个地址字段位数</sup>');
let bookName='',activeTopic=null,expanded=0,scene=null,searchIndex=0
const looking=new Set(),retake=new Set()
const qkey=(g,i)=>(i?'readQ':'focusQ')+g.code;
const qvalue=(g,i)=>st.choices[qkey(g,i)];
const qspec=(g,i)=>i?g.ex:g
const textAnswer=(spec,v)=>{
 const binary=['二进制','三位位串'].includes(spec.unit)
 const t=String(v??'').trim().replace(/₂$/,binary?'':'₂').normalize('NFKC').toUpperCase().trim().replaceAll('−','-').replace(/[\s,]/g,'');
 if(binary)return t.replace(/^0B/,'').replace(/B$/,'')
 const u=(spec.unit||'').toUpperCase()
 return u&&t.endsWith(u)?t.slice(0,-u.length):t
}
function isRight(g,i){
 const val=qvalue(g,i),q=qspec(g,i)
 if(q.opts)return val===q.ans+1
 const t=textAnswer(q,val)
 if(['二进制','三位位串'].includes(q.unit))return t===q.value
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)&&Math.abs(+t-Number(q.value))<1e-8
}
const hasMiss=g=>[0,1].some(i=>qvalue(g,i)!=null&&!isRight(g,i))
const isMarked=g=>!!st.choices['focusR'+g.code]
const learnedTopic=g=>st.choices['readDone'+g.code]??(isRight(g,0)&&isRight(g,1))
const showTick=learnedTopic
const navTarget=g=>'guide/'+g.ch+'/mark'+g.code
const footIcon=(id,label,ic)=>act(id,icon(ic,16)+label,'linebtn')
function header(){
 $('#top').innerHTML=`<div class="top-in">
 ${act('contents',icon('menu',22)+'<span>目录</span>','mobile-catalog','aria-label="打开课程目录"')}
 <a href="#guide/1/mark11" class="brand" aria-label="从第一章开始阅读"><span class="logo" aria-hidden="true">CO</span><span><b>计算机组成原理</b><small>河南财经政法大学 · 期末复习</small></span></a>
 <div class="tools">${act('search',icon('search',16)+'<span>搜索知识点</span><kbd>Ctrl K</kbd>','finder','aria-label="搜索知识点"')}${act('records',icon('note',16)+'<span>练习记录</span>','tool-btn','aria-label="练习记录"')}${D.private?syncApp.toolbar():''}</div></div>`;
 syncApp?.status()
}
function catalogue(drawer=false){
 const c=activeTopic?.ch||0,prefix=drawer?'dialog-ch-':'ch-'
 return `<div class="rail-title"><b>课程目录</b><small>谭志虎 · 第 2 版</small></div>
 <nav class="chapter-nav" aria-label="按教材章节阅读">${CH.map(ch=>{
 const n=ch.num,items=atChapter(n),on=expanded===n;
 return `<div class="nav-ch ${on?'open':''} ${n===c?'focus':''}"><button data-act="ch/${n}" aria-expanded="${on}" class="nav-head" aria-controls="${prefix}${n}"><span>${pad(n)}</span><strong>${esc(ch.title)}</strong>${icon(on?'down':'chev',15)}</button>
 <div class="subs" id="${prefix}${n}" ${on?'':'hidden'}>${items.map(g=>link(navTarget(g),`<i></i><span>${esc(g.short)}</span>${showTick(g)?icon('check',14):'<small>p.'+(g.target-13)+'</small>'}`,'nav-item',`data-n="${g.code}" title="${esc(g.sec+'　'+g.title+' · 教材第 '+g.book+' 页')}" ${activeTopic?.code===g.code?'aria-current="page"':''}`)).join('')}</div></div>`
 }).join('')}</nav>
 <div class="rail-bottom">${footIcon('source','教材与资料','book')}</div>`
}
function updateRail(reveal=false){
 const target=dialog.open&&dialog.classList.contains('contents')?$('.modalbody',dialog):$('#rail')
 if(!target)return
 const top=target.scrollTop
 target.innerHTML=catalogue(target!==$('#rail'))
 target.scrollTop=top
 if(reveal){
  const a=$('[aria-current=page]',target)
  if(a){const p=a.getBoundingClientRect(),r=target.getBoundingClientRect();if(p.top<r.top+8||p.bottom>r.bottom-12)target.scrollTop+=p.top-r.top-r.height*.36}
 }
}
function bookLink(g){
 const text=icon('book',15)+'教材 '+g.book+' 页'
 if(!bookUrl)return act('book',text+icon('ext',13),'paperlink','title="关联本机教材 · 本版 PDF 第 '+g.pdf+' 页"')
 return `<a class="paperlink" title="${bookName} · PDF 第 ${g.pdf} 页" href="${esc(bookUrl)}#page=${g.target}" target="_blank" rel="noopener noreferrer">${text}${icon('ext',13)}</a>`
}
function example(g){
 const title=g.src.startsWith('例')?'教材'+g.src:g.src.startsWith('习')?'教材习题 '+g.src.slice(1).trim():g.code==='53'?'课件原题':g.code==='28'?'课堂补题':'例子与解法'
 const show=!g.src.startsWith('例')&&!g.src.startsWith('习')&&g.code!=='28'
 const rawTable=g.table?guideTable(g.table):''
 return `<section class="worked" id="example"><div class="hrow"><h2>${esc(title)}</h2>${show?'<span>'+esc(g.src)+'</span>':''}</div>
 <div class="prompt">${esc(g.question).replaceAll('、','、<wbr>')}</div>
 <ol class="solution">${g.steps.map(x=>'<li>'+asText(x)+'</li>').join('')}</ol>
 ${rawTable}</section>`
}
function readerPage(g){
 const index=allTopics.findIndex(x=>x.code===g.code),prev=allTopics[index-1],next=allTopics[index+1],c=CH[g.ch-1]
 const nav=(g,back)=>g?link(navTarget(g),`<small>${back?'← 上一节':'下一节 →'}</small><b>${esc(g.short)}</b>`,'neighbor '+(back?'prev':'next')):'<span></span>'
 return `<article class="shell lesson" data-code="${g.code}">
 <div class="readpath"><nav class="breadcrumb" aria-label="当前位置">${act('chroot/'+g.ch,'第 '+g.ch+' 章','bare')}<i>/</i><span>${esc(c.title)}</span><i>/</i><span>${esc(g.sec)}</span></nav>${bookLink(g)}</div>
 <h1>${esc(g.title)}</h1>
 ${g.code==='11'?hardwareLesson.render(g):`<p class="lead">${asText(g.lead)}</p>
 <div class="plain"><b>通俗理解</b><p>${asText(g.plain)}</p></div>
 <section class="visual" aria-label="分步演示" id="visual"><div class="hrow"><h2>${esc(g.caption)}</h2><span id="nsteps"></span></div><div class="sim" id="sim"></div></section>
 <section class="reason" id="explain"><h2>知识点讲解</h2>
 ${g.parts.map(([head,body],i)=>`<section><h3>${i+1}. ${esc(head)}</h3><p>${asText(body)}</p></section>`).join('')}
 ${g.formula.length?'<div class="formula">'+g.formula.map(s=>'<div>'+asText(s)+'</div>').join('')+'</div>':''}
 </section>
 ${example(g)}
 <div class="pit"><b>容易出错的地方</b><p>${asText(g.warn)}</p></div>`}
 <section class="exercises" id="practice"><div class="hrow"><h2>配套练习</h2><span id="result-count"></span></div>
 ${[0,1].map(i=>`<article class="quiz" id="q${i}">${question(g,i)}</article>`).join('')}
 ${g.code==='11'?hardwareLesson.review(g):''}
 </section>
 <div class="endrow" id="endrow">${endrow(g)}</div>
 <nav class="neighbors" aria-label="前后知识点">${nav(prev,true)}${next?nav(next,false):act('records','回看练习记录 '+go,'linebtn')}</nav>
 </article>`
}
function endrow(g){
 return `<div class="inline">${act('retryflag',icon('bookmark',16)+(isMarked(g)?'已标记回做':'标记回做'),'linebtn','aria-pressed="'+isMarked(g)+'"')}${act('note',icon('pen',16)+(st.choices['readNote'+g.code]?'我的笔记':'写笔记'),'linebtn')}</div>${act('finish',icon('check',16)+(learnedTopic(g)?'已学完':'标为已学'),'btn '+(learnedTopic(g)?'second':'primary'),'aria-pressed="'+learnedTopic(g)+'"')}`
}
function question(g,i){
 const q=qspec(g,i),k=qkey(g,i),v=retake.has(k)?null:qvalue(g,i),seen=v!=null&&v!==4,correct=isRight(g,i),revealed=looking.has(k),open=seen||revealed;
 const ans=q.opts?'ABC'[q.ans]+'．'+q.opts[q.ans]:q.value+(q.unit&&!['二进制','三位位串','位值'].includes(q.unit)?' '+q.unit:'')
 let actions=''
 if(q.opts)actions=`<div class="opts">${q.opts.map((o,j)=>{
  const selected=v===j+1;
  const tag=open&&q.ans===j?'right':seen&&selected?'wrong':''
  return `<button class="opt ${tag}" data-act="choose/${i}/${j+1}" aria-pressed="${selected}" ${open?'aria-disabled="true"':''}><b>${'ABC'[j]}</b><span>${esc(o)}</span>${tag?icon(tag==='right'?'check':'close',17):''}</button>`
 }).join('')}</div>`;
 else actions=`<div class="fill"><label><input data-fill="${i}" autocomplete="off" spellcheck="false" type="text" maxlength="60" aria-label="第 ${i+1} 题答案" placeholder="${q.unit==='三位位串'?'按 ABC 顺序写三位':q.unit==='二进制'?'按题目位数填写':'输入数值'}" value="${seen?esc(v):''}" ${open?'readonly':''}><span>${esc(q.unit)}</span></label>${open?'':act('grade/'+i,'核对答案','btn second')}</div>`
 return `<h3><span>${i+1}.</span> ${esc(q.ask)}</h3>${actions}
 ${open?`<div class="feedback ${!seen?'view':correct?'ok':'miss'}" tabindex="-1" role="status"><b>${!seen?'参考答案':correct?'答对了':'正确答案'}　${esc(ans)}</b><p>${asText(q.reason)}</p></div>`:''}
 <div class="qafoot">${open?act('again/'+i,icon('again',14)+(seen?'重新练习':'自己试一次'),'linebtn'):act('solution/'+i,'查看详细解法 '+icon('down',14),'linebtn')}${!open&&v===4?'<small>上次标为待回做</small>':''}</div>`
}
function drawResult(){
 if(!activeTopic||!$('#result-count'))return
 $('#result-count').textContent='答对 '+[0,1].filter(i=>isRight(activeTopic,i)).length+' / 2'
 $('#endrow').innerHTML=endrow(activeTopic)
 updateRail()
}
function answer(name,i,v,el){
 const g=activeTopic;if(!g)return
 const key=qkey(g,i),q=qspec(g,i),root=$('#q'+i),before=root.getBoundingClientRect().top
 if(name==='solution')looking.add(key)
 else if(name==='again'){looking.delete(key);retake.add(key)}
 else{
  if(el.getAttribute('aria-disabled')==='true')return
  let value=q.opts?Number(v):$('[data-fill]',root).value.trim()
  if(!value){toast('可以输入答案，或直接查看详细解法。');$('[data-fill]',root)?.focus();return}
  st.choices[key]=value;st.choices.readLast=g.code;save()
  looking.delete(key);retake.delete(key)
 }
 root.innerHTML=question(g,i);drawResult()
 window.scrollBy(0,root.getBoundingClientRect().top-before)
 const reveal=$('.feedback',root)
 if(reveal){reveal.focus({preventScroll:true});if(reveal.getBoundingClientRect().bottom>innerHeight-12)reveal.scrollIntoView({block:'nearest'})}
 else{if(root.getBoundingClientRect().top<65)root.scrollIntoView({block:'start'});$('input,.opt',root)?.focus({preventScroll:true})}
}
// Interactive figure. The current step, diagram and narration use the same data.
icons.backStep='M5 5v14M19 6L9 12l10 6V6z'
icons.nextStep='M19 5v14M5 6l10 6-10 6V6z'
const controls=(id,pic,title)=>act('sim/'+id,icon(pic,18),'ctrl '+id,'aria-label="'+title+'" title="'+title+'"')
function mountScene(g){
 if(g.code==='11')hardwareLesson.bind()
 scene={code:g.code,config:{},at:0,rate:1,timer:0,model:createScene(g.code)}
 $('#sim').innerHTML=`<div class="stage-grid"><div class="canvas"><div class="options" id="options"></div><div class="picture" id="picture"></div></div>
 <div class="trace"><b class="trace-title">分步讲解</b><div id="steps"></div></div></div>
 <div class="player">
 <div class="playgroup">${controls('reset','again','重置演示')}${controls('back','backStep','上一步')}${controls('play','play','播放')}${controls('next','nextStep','下一步')}</div>
 <input type="range" id="seek" min="1" aria-label="演示进度"><span id="position"></span>
 <select id="rate" aria-label="播放速度"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></div>
 <div class="narration" aria-live="polite" aria-atomic="true" id="narration"></div>`
 paintScene(true)
}
function paintScene(rebuild=false,keepTools=false){
 if(!scene||!$('#sim'))return
 const a=scene,rs=a.model.steps,n=rs.length
 a.at=limit(a.at,0,n-1)
 const s=rs[a.at]
 if(rebuild){
  $('#nsteps').textContent=n+' 步'
  if(!keepTools)$('#options').innerHTML=a.model.tools
  $('#steps').innerHTML=rs.map((r,j)=>`<button data-frame="${j}" class="frame"><span>${pad(j+1)}</span><span><b>${esc(r.title)}</b><small>${esc(r.calc)}</small></span></button>`).join('')
 }
 const picture=$('#picture')
 // Stack the frames in one grid cell so that the controls stay still while playing.
 if(a.code==='11')picture.innerHTML=s.view
 else{
  if(rebuild)picture.innerHTML=rs.map(x=>'<div class="diagram-step">'+x.view+'</div>').join('')
  for(const [i,node] of Array.from(picture.children).entries()){
   node.setAttribute('aria-hidden',String(i!==a.at))
   node.inert=i!==a.at
  }
 }
 for(const [i,b] of $$('#steps .frame').entries())b.setAttribute('aria-current',i===a.at?'step':'false')
 for(const [k,off] of [['back',a.at===0],['next',a.at===n-1]])$('#sim .'+k).disabled=off
 $('#seek').max=n;$('#seek').value=a.at+1;$('#position').textContent=(a.at+1)+' / '+n
 $('#narration').innerHTML=`<b>步骤 ${a.at+1}</b><span>${esc(s.note)}</span>`
 playLabel()
}
function playLabel(){
 const b=$('#sim .play');if(!b||!scene)return
 const title=scene.timer?'暂停':'播放'
 b.setAttribute('aria-label',title);b.title=title;b.innerHTML=icon(scene.timer?'pause':'play',18)
}
function pause(){
 if(!scene)return;clearInterval(scene.timer);scene.timer=0;playLabel()
}
function play(){
 if(!scene||scene.model.steps.length<2)return
 if(scene.timer)return pause()
 if(scene.at===scene.model.steps.length-1){scene.at=0;paintScene()}
 scene.timer=setInterval(()=>{if(!scene)return;if(scene.at<scene.model.steps.length-1)scene.at++;if(scene.at>=scene.model.steps.length-1)pause();paintScene()},3700/scene.rate)
 playLabel()
}
function changeStep(action,index=null){
 if(!scene)return
 if(action==='play'){play();return}
 pause()
 if(action==='reset'){scene.at=0;scene.config={};scene.model=createScene(scene.code);scene.rate=1;$('#rate').value='1';paintScene(true);return}
 scene.at=index==null?scene.at+(action==='next'?1:-1):index
 paintScene()
}
function tweak(key,value,control){
 if(!scene)return
 pause();scene.config[key]=value;scene.model=createScene(scene.code,scene.config)
 const dial=control.hasAttribute('data-dial')
 if(dial){
  const box=document.createElement('div');box.innerHTML=scene.model.tools
  control.nextElementSibling.textContent=$('[data-dial="'+key+'"]',box).nextElementSibling.textContent
 }else if(scene.code!=='11'&&control.hasAttribute('data-pick')&&!['sign','flag','start'].includes(key))scene.at=0
 paintScene(true,dial)
 if(!dial){
  const selector=key==='bits'?'[data-bit="'+control.dataset.bit+'"]':'[data-pick="'+key+'"][data-val="'+value+'"]'
  $$(selector,main).find(el=>!el.closest('[aria-hidden=true]'))?.focus({preventScroll:true})
 }
}
function fullRecord(selected='wrong'){
 const last=byCode(st.choices.readLast),answered=studyCards.reduce((n,g)=>n+[0,1].filter(i=>qvalue(g,i)!=null&&qvalue(g,i)!==4).length,0)
 const tabs=[['wrong','需订正',hasMiss],['star','标记回做',isMarked],['done','已学',showTick],['note','笔记',g=>!!st.choices['readNote'+g.code]||!!st.notes[g.lesson]],['all','全部',()=>true]]
 const f=tabs.find(t=>t[0]===selected)||tabs[0]
 const ls=allTopics.filter(f[2])
 const results=ls.length?ls.map(g=>`<a href="#${navTarget(g)}${selected==='wrong'?'/practice':''}" class="result"><span class="residx">${g.sec}</span><span>${esc(g.title)}</span>${icon('chev',16)}</a>`).join(''):`<p class="noitems">${({wrong:'当前没有待订正的题。答错的练习会按知识点列在这里。',star:'在每节末尾点“标记回做”，以后就能从这里再练。',done:'两题都答对或自己标记已学的知识点会出现在这里。',note:'每节末尾都可以写笔记。'})[selected]||'暂无记录'}</p>`
 modal('练习记录',`<p>已学 ${allTopics.filter(showTick).length} / 44 个重点　·　练习已答 ${answered} / 88 道</p>
 ${last?link(navTarget(last),'继续阅读 · '+esc(last.short)+' →','textbtn'):''}
 <div class="rtabs">${tabs.map(([k,t,filter])=>act('records/'+k,t+' '+allTopics.filter(filter).length,'smalltab','aria-pressed="'+(f[0]===k)+'"')).join('')}</div>
 <div class="record-list">${results}</div>
 <div class="more"><b>更多练习</b><div class="links">${D.private?link('archive/hw','平时作业','textbtn')+link('archive/daily','期中与日常','textbtn'):''}${link(mockPath('A'),'模拟 A 卷','textbtn')}${link(mockPath('B'),'模拟 B 卷','textbtn')}</div></div>
 <div class="more"><b>进度备份</b><div class="links">${footIcon('export','导出进度','download')}${footIcon('import','导入备份','upload')}${D.private?footIcon('sync/open','设备与同步','cloud'):''}</div>
 <small>${D.private?'本机记录与已配对设备自动合并。':'进度保存在当前浏览器，换设备前可导出 JSON。'} 旧版题目、笔记和测验的记录保留在备份中。</small></div>`,'records')
}
function showNote(g){
 const old=st.notes[g.lesson]
 modal('笔记 · '+g.short,`<label>这一节要记住什么<textarea rows="7" id="notes" maxlength="2400" placeholder="写下刚才没看懂的一步，或容易混的条件。">${esc(st.choices['readNote'+g.code]||'')}</textarea></label>
 ${old?'<details><summary>旧版关联笔记</summary><p class="memo">'+esc(old)+'</p></details>':''}
 <div class="row modalactions">${act('close','取消','btn second')}${act('saveNote','保存笔记','btn primary')}</div>`)
 $('#notes')?.focus()
}
function source(){
 const g=activeTopic
 modal('教材与资料',`<h3>谭志虎《计算机组成原理（微课版）》第 2 版</h3>
 <p>本课按教材章节和课堂录音中的重点整理。学生自编，供期末复习。页码以书内正文为准，本版 PDF 页序比正文大 13。</p>
 ${g?`<p>本节对应教材第 ${g.book} 页，PDF 第 ${g.pdf} 页。</p>`:''}
 <div class="links">${act('bind',bookUrl?'重新选择教材':'选择本机教材 PDF','btn primary')}${bookUrl?act('unbind','解除关联','btn second'):''}</div>
 <p class="small">${bookUrl?'已关联'+bookName+'。':''}支持原教材和「06 教材划重点 · 高亮与书签」。文件仅在本机核对，关闭或刷新后需重新选择。手机阅读器若从封面打开，可按上方 PDF 页数定位。</p>
 <div class="more"><b>阅读设置</b><div class="links">${act('theme',st.theme==='dark'?'浅色阅读':'深色阅读','btn second')}${act('size',st.big?'标准字号':'增大字号','btn second')}</div></div>`)
}
async function associate(file){
 if(!file)return
 try{
  const c=D.books.find(b=>b.size===file.size)
  if(!c)throw Error('file')
  if(!globalThis.crypto?.subtle)throw Error('browser')
  const h=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
  if(Array.from(new Uint8Array(h),n=>n.toString(16).padStart(2,'0')).join('')!==c.sha)throw Error('file')
  const u=URL.createObjectURL(file);if(bookUrl)URL.revokeObjectURL(bookUrl);bookUrl=u;bookName=c.version
  refreshBook();toast('已核对'+bookName+'。点页码就可以翻到本节。')
 }catch(e){
  modal('未更改教材关联','<p>'+(e.message==='browser'?'当前浏览器无法核对教材。请用电脑的 Edge 打开课堂，或按正文页码翻页。':'文件与原教材和 06 高亮版均不匹配。请重新选择谭志虎第 2 版。')+'</p>'+act('bind','重新选择','btn primary'))
 }
}
function refreshBook(){
 if(activeTopic?.code==='11')hardwareLesson.refresh()
 if(activeTopic&&$('.readpath .paperlink'))$('.readpath .paperlink').outerHTML=bookLink(activeTopic)
}
function search(){
 if(dialog.open&&$('#terms')){$('#terms').focus();return}
 modal('搜索知识点',`<label class="query">${icon('search',19)}<input id="terms" type="search" autocomplete="off" aria-label="搜索知识点" placeholder="如 补码、例 4.3、教材 134 页"></label><div id="hits"></div>`,'find-overlay')
 showHits('');$('#terms').focus()
}
function showHits(value){
 const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s、，]/g,'').replace('例题','例').replace('习题','习').replace('高速缓存','cache').replace('缓存','cache').replace(/第([一二三四五六七八九])章/g,(_,n)=>'第'+('一二三四五六七八九'.indexOf(n)+1)+'章')
 const s=normalize(value),itemMatch=s.match(/^(?:教材|正文|第|p|pdf)?(\d+)页?$/),ex=s.match(/^例(\d+\.\d+)$/)
 const found=allTopics.filter(g=>{
  if(!s)return true
  if(ex)return g.models?.includes(ex[1])
  if(itemMatch)return (s.startsWith('pdf')?g.pdf:g.book).split('、').some(pair=>{const [a,b]=pair.split('～').map(Number);return a<=+itemMatch[1]&&+itemMatch[1]<=(b||a)})
  return normalize([g.title,g.sec,g.short,g.src,g.lead,g.plain,...(g.code==='11'?['图1.1 图1.2 图1.3 图1.4 图1.5',...g.overview.flat(),...g.review.flat()]:[]),g.parts.flat().join(''),g.steps.join(''),g.question,g.warn,CH[g.ch-1].title,'第'+g.ch+'章',...(g.models||[])].join(' ')).includes(s)
 })
 searchIndex=0
 $('#hits').innerHTML=found.length?found.map((g,i)=>`<a class="result ${i?'':'pick'}" href="#${navTarget(g)}"><span class="residx">${g.sec}</span><span>${esc(g.title)}<small>${esc(g.src)}　·　教材 ${g.book} 页</small></span>${icon('chev',16)}</a>`).join(''):'<p class="noitems">没找到匹配的内容，试试知识点、例题号或教材页码。</p>'
}
function resolvePage(){
 const raw=location.hash.slice(1).replace(/^\/+/,'').split('/')
 const [k,v,w,tail]=raw
 if(D.private&&k==='archive')return ['archive',['hw','daily'].includes(v)?v:'hw',/^[a-zA-Z0-9-]{1,12}$/.test(w)?w:undefined]
 if(k==='exam')return ['exam',['A','B'].includes(v)?v:undefined,/^(part[1-5]|score|q([1-9]|[12]\d|30))$/.test(w)?w:undefined]
 if(['practice','report','bank','test'].includes(k)||(k==='guide'&&v==='retry'))return ['records']
 let topic
 if(k==='guide'&&/^mark[1-9]\d$/.test(w||''))topic=byCode(w.slice(4))
 if(!topic&&['guide','chapter','ch'].includes(k)&&/^[1-9]$/.test(v))topic=atChapter(v)[0]
 if(['lesson','lab'].includes(k)&&Object.hasOwn(L,v)){
  const remap={bits:'21',precision:'24',adder:'31',shift:'33',array:'33',signmul:'33',ieeeadd:'34',pc:'52',registers:'61',average:'62',pace:'71',ports:'91',portaddr:'91'}
  topic=allTopics.find(g=>g.lesson===v)||byCode(remap[v])||atChapter(L[v].ch)[0]
 }
 if(!topic&&['topic','read'].includes(k)&&/^\d\d$/.test(v))topic=byCode(v)
 if(!topic&&(k===''||k==='home'))topic=byCode(st.choices.readLast)
 return ['read',topic?.code||'11',tail==='practice'?'practice':null]
}
function paintRoute(scroll=true){
 pause();scene=null;looking.clear();retake.clear()
 if(dialog.open)closeOverlay()
 const destination=resolvePage(),[name,id,part]=destination
 current=destination
 activeTopic=name==='read'?byCode(id):null;expanded=activeTopic?.ch||0
 header();updateRail(true)
 if(activeTopic){
  main.innerHTML=readerPage(activeTopic);mountScene(activeTopic);drawResult()
  if(location.hash&&st.choices.readLast!==id){st.choices.readLast=id;save()}
 }else if(name==='archive')main.innerHTML=COArchive.page(id,part)
 else if(name==='exam')main.innerHTML=examPage(id,part)
 else{
  activeTopic=byCode(st.choices.readLast)||byCode('11');current=['read',activeTopic.code];expanded=activeTopic.ch
  main.innerHTML=readerPage(activeTopic);mountScene(activeTopic);drawResult()
  history.replaceState(null,'','#'+navTarget(activeTopic));fullRecord()
 }
 document.title=(activeTopic?activeTopic.title:name==='archive'?'作业与原题':'期末模拟')+' · '+COURSE+' | 河南财经政法大学'
 if(scroll){
  window.scrollTo({top:0,behavior:'instant'})
  if(!dialog.open)main.focus({preventScroll:true})
  if(part==='practice')$('#practice')?.scrollIntoView({block:'start'})
  if(name==='exam'&&part?.startsWith('q'))$('#vx'+part)?.scrollIntoView({block:'start'})
 }
 syncApp?.status()
}
function refreshReaderProgress(old){
 const [page,id,part]=current,y=scrollY
 if(!page||!main.hasChildNodes())return
 if(page==='read'&&activeTopic){
  for(const i of [0,1]){
   const el=$('#q'+i),k=qkey(activeTopic,i)
   if(!el||looking.has(k)||retake.has(k)||old&&old.choices[k]===st.choices[k])continue
   const field=$('input',el)
   if(field?.value&&!field.readOnly)continue
   el.innerHTML=question(activeTopic,i)
  }
  drawResult()
 }else if(page==='exam')main.innerHTML=examPage(id,part)
 else if(D.private&&page==='archive'&&!$('#libFind')?.value)main.innerHTML=COArchive.page(id,part)
 if(Math.abs(scrollY-y)>5)window.scrollTo(0,y)
}
function navigate(g){
 if(!g)return
 const dest='#'+navTarget(g)
 if(dialog.open)closeOverlay()
 if(location.hash===dest)paintRoute()
 else location.hash=dest
}
function action(bt){
 const [name,arg,val]=bt.dataset.act.split('/'),g=activeTopic
 if(name==='sync')return syncApp?.action(arg,bt)
 if(name.startsWith('ar')&&D.private)return COArchive.doAction(name,arg)
 if(name.startsWith('vx'))return examAct(name,arg,val,bt)
 if(!['sim','again','grade','solution','choose','finish','retryflag'].includes(name))pause()
 switch(name){
  case 'ch':{
   if(dialog.open&&dialog.classList.contains('contents')){
    expanded=expanded===+arg?0:+arg;updateRail()
    $('[data-act="ch/'+arg+'"]',dialog)?.focus({preventScroll:true});break
   }
   if(g?.ch===+arg){expanded=expanded===+arg?0:+arg;updateRail();$('[data-act="ch/'+arg+'"]',$('#rail'))?.focus({preventScroll:true})}
   else navigate(atChapter(arg)[0])
   break
  }
  case 'chroot':navigate(atChapter(arg)[0]);break
  case 'contents':expanded=g?.ch||0;modal('章节与知识点',catalogue(true),'contents');updateRail(true);break
  case 'close':closeOverlay();break
  case 'sim':changeStep(arg);break
  case 'search':search();break
  case 'records':fullRecord(arg||'wrong');break
  case 'theme':st.theme=st.theme==='dark'?'light':'dark';theme();save();source();break
  case 'size':st.big=!st.big;theme();save();source();break
  case 'source':case 'book':source();break
  case 'bind':closeOverlay();$('#openBook').click();break
  case 'unbind':if(bookUrl)URL.revokeObjectURL(bookUrl);bookUrl='';bookName='';refreshBook();closeOverlay();break
  case 'again':case 'solution':case 'grade':case 'choose':answer(name,+arg,val,bt);break
  case 'note':showNote(g);break
  case 'saveNote':{
   const s=$('#notes').value.trim()
   if(s)st.choices['readNote'+g.code]=s
   else delete st.choices['readNote'+g.code]
   save();closeOverlay();drawResult();toast(s?'笔记已保存':'笔记已清空');break
  }
  case 'retryflag':case 'finish':{
   const key=(name==='retryflag'?'focusR':'readDone')+g.code
   if(name==='finish')st.choices[key]=!learnedTopic(g)
   else if(st.choices[key])delete st.choices[key]
   else st.choices[key]=true
   st.choices.readLast=g.code
   save();drawResult();$('[data-act="'+name+'"]',main)?.focus({preventScroll:true});break
  }
  case 'import':$('#openBackup').click();break
  case 'export':exportState();break
  case 'doimport':
   if(backupPreview){
    try{
     if(D.private&&backupSnapshot)syncApp.mergeBackup(backupSnapshot)
     else {st=D.private?COModel.combine(st,backupPreview):backupPreview;save()}
     backupPreview=backupSnapshot=null;theme();paintRoute(false);toast('记录已导入。')
    }catch{toast('本机空间不足或备份无法导入。')}
   }break
 }
}
document.addEventListener('click',e=>{
 const target=e.target
 if(target===dialog){
  const p=dialog.getBoundingClientRect()
  if(e.clientX<p.left||e.clientX>p.right||e.clientY<p.top||e.clientY>p.bottom)closeOverlay()
  return
 }
 const el=target.closest('button,a')
 if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return
 if(el.hasAttribute('data-act')){action(el);return}
 if(el.hasAttribute('data-frame'))return changeStep('step',Number(el.dataset.frame))
 if(el.hasAttribute('data-pick'))return tweak(el.dataset.pick,Number(el.dataset.val),el)
 if(el.hasAttribute('data-bit'))return tweak('bits',(scene.config.bits??88)^(1<<Number(el.dataset.bit)),el)
 if(el.tagName==='A'&&el.hash&&el.getAttribute('href')?.startsWith('#')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  if(el.id==='skip'){e.preventDefault();focusAt(main);return}
  if(dialog.open)closeOverlay()
  if(el.hash===location.hash){e.preventDefault();paintRoute()}
 }
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='rate'&&scene){scene.rate=+el.value;if(scene.timer){pause();play()}}
 if(el.id==='openBackup'){const f=el.files?.[0];el.value='';stageImport(f)}
 if(el.id==='openBook'){const f=el.files?.[0];el.value='';associate(f)}
})
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='terms')showHits(el.value)
 if(el.id==='seek')changeStep('seek',Number(el.value)-1)
 if(el.hasAttribute('data-dial'))tweak(el.dataset.dial,Number(el.value),el)
})
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey)return
 const el=e.target
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!dialog.open||$('#terms')){pause();search()}return}
 if(el.id==='terms'){
  if(e.key==='Escape'){e.preventDefault();closeOverlay();return}
  const links=$$('#hits .result')
  if(!links.length)return
  if(e.key==='Enter'){e.preventDefault();links[searchIndex]?.click()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();searchIndex=mod(searchIndex+(e.key==='ArrowDown'?1:-1),links.length)
   links.forEach((a,i)=>a.classList.toggle('pick',i===searchIndex));links[searchIndex].scrollIntoView({block:'nearest'})
  }return
 }
 if(el.hasAttribute('data-fill')&&e.key==='Enter'&&!el.readOnly){e.preventDefault();answer('grade',+el.dataset.fill,null,el);return}
 if(e.ctrlKey||e.metaKey||el.matches('input,textarea,button,a,select,[contenteditable]')||dialog.open||!scene)return
 const sim=$('#sim')?.getBoundingClientRect()
 if(!sim||sim.bottom<130||sim.top>innerHeight-60)return
 const cmd=({' ':'play','ArrowLeft':'back','ArrowRight':'next','r':'reset','R':'reset'})[e.key]
 if(cmd){e.preventDefault();changeStep(cmd)}
})
window.addEventListener('hashchange',()=>paintRoute())
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
dialog.addEventListener('close',()=>{if(!dialog.open){document.body.classList.remove('inmodal');if(!dialog.classList.contains('sync-sensitive'))dialog.replaceChildren();updateRail()}})
if('scrollRestoration' in history)history.scrollRestoration='manual'
try{st=safeState(st)}catch{st=initial()}
if(D.private)syncApp=initCOSync()
theme();paintRoute();syncApp?.start()

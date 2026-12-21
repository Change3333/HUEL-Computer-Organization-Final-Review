
/* Navigation and course directory */
const ROUTES=[['home','home','课程'],['plan','plan','15 天计划'],['labs','lab','实验室'],['practice','quiz','练习'],['report','chart','学习记录']];
const chapterNum=n=>CH[n-1],byCh=(n,src=allKeys)=>src.filter(k=>B[k].ch===+n);
const lessonsByDay=arr(12).flatMap(i=>forDay(i+1));
const countRight=ks=>ks.filter(k=>st.latest[k]?.ok===true).length;
const countTried=ks=>ks.filter(k=>st.latest[k]&&B[k].a!=='?').length;
const asRow=(s,c='')=>htmlBlock(s,'row '+c), small=(t)=>`<small>${t}</small>`;
const h1=(txt)=>`<h1>${esc(txt)}</h1>`, go=icon('right',16);
const extra=(x,cl='')=>htmlBlock(x,'supp '+cl);
const numLabel=l=>'第 '+l.ch+' 章 · 第 '+l.index+' 讲';
const times=n=>`<span class="bytime">${icon('clock',14)}${n} 分钟</span>`;
const markDone=l=>st.done[l.id]?`<span class="done">${icon('check',14)} 已学</span>`:'';
const showIcon=(n,size=23)=>`<span style="--ch:${tones[n]}" class="chicon">${icon(ci[n],size)}</span>`;
const countbadge=(n,total)=>`<span class="stat">${n} / ${total}</span>`;
const nothing=(title,desc='',a='')=>`<div class="empty panel">${icon('book',25)}<h3>${esc(title)}</h3><p>${esc(desc)}</p>${a}</div>`;
const nameUnit=(n)=>'第 '+n+' 章';
const goLearn=(l,t='开始学习',p='btn primary')=>link('lesson/'+l.id,t+go,p);
const testsLink=(tag,title,cl='btn light')=>link('test/'+tag,title+icon('right',16),cl);
const nextDay=()=>arr(12).findIndex(j=>stepCount(j+1)<4&&forDay(j+1).some(l=>!st.done[l.id]))+1||(stepCount(13)<4&&!st.attempts.mid?.finished?13:stepCount(14)<4&&!st.attempts.mix?.finished?14:15);
const resumeLesson=()=>L[st.last]&&!st.done[st.last]&&stepCount(L[st.last].day)<4?L[st.last]:lessonsByDay.find(l=>!st.done[l.id]&&stepCount(l.day)<4)||lessonsByDay.find(l=>!st.done[l.id])||L.bits;
const crumbs=(...nodes)=>`<nav class="crumbs" aria-label="当前位置">${nodes.join(icon('chev',14))}</nav>`;
function heading(tag,title,lead,rest=''){
 return `<div class="heading"><div><div class="eyebrow">${tag}</div>${h1(title)}<p>${esc(lead)}</p></div>${rest}</div>`
}
function logo(){
 return link('home',`<span class="logo-art"><svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 2v5m7-5v5m7-5v5M9 25v5m7-5v5m7-5v5M2 9h5m-5 7h5m-5 7h5m18-14h5m-5 7h5m-5 7h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="6" y="6" width="20" height="20" rx="5" fill="currentColor"/><path d="M12 12l4 4-4 4m5 0h4" stroke="var(--surface)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>计组<span class="logo-sub">互动课堂</span></span>`,'logo')
}
function navigation(){
 const [page]=current,sel=({chapter:'home',lesson:'home',lab:'labs',test:'practice',focus:'practice',examples:'practice',bank:'practice'})[page]||page;
 const list=ROUTES.map(([p,i,t])=>link(p,icon(i,17)+t,'nav-link '+(sel===p?'active':''),sel===p?'aria-current="page"':'')).join('');
 $('#top').innerHTML=`<div class="shell topbar">${logo()}<nav aria-label="主导航" class="toplinks">${list}</nav>
 <div class="tools">${act('search',icon('search')+'<span>搜索知识点</span><kbd>Ctrl K</kbd>','searchbtn','aria-label="搜索知识点或题号"') }${act('font','Aa','icob typebtn '+(st.big?'selected':''),'aria-label="切换大字号" title="切换大字号" aria-pressed="'+!!st.big+'"') }${icoBtn('theme',st.theme==='dark'?'sun':'moon','切换深浅主题') }${icoBtn('catalog','list','打开课程目录','directory')}</div></div>`;
 $('#mobile').innerHTML=list;
 $('#foot').innerHTML=`<div class="shell footbar"><div class="row">${icon('cpu')}<span>计组互动课堂 · 学生自编 · 非官方</span></div><div class="row flexwrap">${act('catalog','课程目录','textbtn') }${act('termlist','术语速查','textbtn') }${act('about','资料与说明','textbtn') }${act('book','选择教材 PDF','textbtn')}</div></div>`
}
let word=243;
function board(){
 const switches=arr(8).map(j=>{
  const k=7-j,v=word>>k&1;
  return act('bit/'+k,`<small>2<sup>${k}</sup></small><b>${v}</b><i></i>`,'boardkey '+(v?'glow':''),`aria-pressed="${!!v}" aria-label="第 ${k} 位，权值 ${2**k}，当前 ${v}"`)
 }).join('');
 const traces=arr(8).map(j=>{
  const x=33+j*56,y=194+Math.abs(3.5-j)*5;
  return `<path d="M${x} 0v19l${j<4?'-':''}10 10v19M${x} 144v20l${j<4?'-':''}18 18V${y}"/><circle cx="${x}" cy="144" r="2.5"/>`
 }).join('');
 return `<svg class="pcb" preserveAspectRatio="none" viewBox="0 0 460 240" aria-hidden="true">${traces}<path d="M0 45h22l12 -12h45l15 -15h218l14 14h90l17 -17h27M0 227h64l24 -24h90l24 24h50l11 -11h90l17 17h90M0 202h22l14 -14h50M460 53h-28l-18 -18h-48"/><circle cx="366" cy="35" r="3"/><circle cx="86" cy="188" r="3"/></svg>
 <div class="boardin"><div class="boardcap"><span><i></i>即时实验 &nbsp; / &nbsp; 8 位寄存器</span>${act('rebit',icon('again',14)+'复位','boardreset')}</div><div class="boardkeys">${switches}</div><div aria-live="polite" class="boardread">${[['无符号整数',String(word)],['补码整数',String(signed(word)).replace('-','−')],['十六进制',hex(word)+'H']].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div><div class="boardnote">${icon('hint',16)}${word>=128?'点最左一位。补码的最高位权是 −128。':'再点最左一位，两个十进制读数会分开。'}</div></div>`
}
function chapterTile(c){
 const n=c.num,ls=units(n),num=amount(ls);
 return link('chapter/'+n,`<div class="row between">${asRow(showIcon(n)+`<span class="cap">第 ${pad(n)} 章</span>`)}${icon('chev',18)}</div><h3>${esc(c.title)}</h3><p>${esc(c.lead)}</p>
 <div class="tilefoot"><div class="row between"><span>${ls.length} 讲 · ${ls.length} 个实验</span><span>${num?num+' / '+ls.length+' 已学':'未开始'}</span></div>${progress(num,ls.length)}</div>`,'panel tile lift',`style="--ch:${tones[n]}"`)
}
function home(){
 const l=resumeLesson(),got=learned(),now=!!st.last,n=nextDay(),a=got===ALL.length;
 return `<div class="shell homepage"><section class="hero">
 <div class="hero-left"><div class="hero-label"><span class="mini-chip">${icon('cpu',16)}</span>河南财经政法大学 · 期末复习 · 学生自编</div><h1>计算机组成原理</h1>
 <p class="hero-text">同样的 8 位，为什么既能是 <b>243</b>，又能是 <b>−13</b>？<br>从一排开关开始，把计算机的每一步看清楚。</p>
 <div class="row flexwrap hero-btns">${goLearn(l,a?'再看第一讲':now?'继续学习':'从零开始') }${link('plan/'+n,icon('plan',17)+'15 天复习计划','btn second')}</div>
 <div class="startnote">${now?'接着读':'建议起点'} &nbsp;·&nbsp; 第 ${l.ch} 章 &nbsp; ${link('lesson/'+l.id,esc(l.title),'textbtn')}</div></div>
 <div class="board" id="board">${board()}</div></section>
 <div class="strip panel"><div class="row"><b>${got} <span>/ ${ALL.length} 讲</span></b>${progress(got,ALL.length)}</div>${link('labs',icon('lab')+ALL.length+' 个互动实验'+icon('chev',14),'stripitem') }${link('practice',icon('quiz')+allKeys.length+' 道练习'+icon('chev',14),'stripitem') }${link('focus',icon('target')+'复习重点'+icon('chev',14),'stripitem')}</div>
 <div class="panel scopebrief"><div><strong>12 月 21 日范围修订</strong>4.2 只看基础，7 章只学 7.1，第 9 章止于 9.5.1。</div>${link('focus','查看九章范围'+go,'textbtn')}</div>
 ${rowTitle('','按章节学习',asRow(link('examples',icon('book',16)+'例题速查','textbtn')+act('catalog',icon('list',16)+'全部目录','textbtn'),'jumprefs'))}
 <div class="chapgrid">${CH.map(chapterTile).join('')}</div>
 <div class="homefoot panel"><div><h3>第一次复习，先做哪一题？</h3><p>留出 20 分钟，先在草稿上写 13，再试试 −13。写下你的想法，切换编码后再核对。</p></div>${link('lesson/codes/lab','比较四种机器码'+go,'btn light')}</div></div>`
}
function lessonLine(l,brief=false){
 const done=!!st.done[l.id];
 return link('lesson/'+l.id,`<span class="unitno ${done?'isdone':''}">${done?icon('check'):pad(l.index)}</span><div><span class="linetitle">${esc(l.title)}</span><small>${brief?'第 '+l.ch+' 章 · ':''}${esc(l.ref)}</small></div><div class="meta">${times(l.minutes)}${icon('chev',16)}</div>`,'lesson-line')
}

function scopeHint(n,full=false){
 const [,,skip,,,note]=D.scopeNotes[n-1];
 return `<div class="scopehint"><div><b>${n===1?'范围提示':'本章不讲'}</b><span>${esc(n===4?'4.2.4　DRAM 的发展':skip)}</span></div>${n===4?'<div><b>只看概念</b><span>4.2.1～4.2.3，认识器件、地址复用和刷新方式，不练大题。</span></div>':''}${full?'<p>'+esc(note)+'</p>':link('focus/'+n,'查本章范围和习题'+go,'textbtn')}</div>`
}
function chapter(n){
 const c=chapterNum(n),ls=units(n),cnt=amount(ls),start=ls.find(x=>!st.done[x.id])||ls[0],quiz=chapterQuiz(n);
 return `<div class="shell narrow">${crumbs(link('home','课程'),nameUnit(n))}<div class="chaphero panel" style="--ch:${tones[n]}"><div class="row">${showIcon(n,28)}<div class="cap">第 ${pad(n)} 章 &nbsp; / &nbsp; ${cnt} 讲已完成</div></div>${h1(c.title)}<p>${esc(c.lead)}</p>
 <div class="chapteractions row flexwrap">${goLearn(start,cnt?'继续学习':'开始本章') }${link('examples/'+n,icon('book',16)+'例题速查','btn second') }${link('labs/'+n,icon('lab',16)+'本章实验','btn second') }${testsLink('ch'+n,'章末自测 · '+quiz.length+' 题')}</div></div>
 <div class="trio panel">${[['target','学完能做什么',c.target],['alert','容易卡在哪里',c.hard],['pin','复习范围',c.scope]].map(([i,t,d])=>`<div><h3>${icon(i,17)}${t}</h3><p>${esc(d)}</p></div>`).join('')}</div>
 ${scopeHint(n)}
 ${rowTitle('','本章课程',countbadge(cnt,ls.length))}<div class="panel lines">${ls.map(l=>lessonLine(l)).join('')}</div>
 <div class="banner panel"><div><h3>学完后，试着合书做题</h3><p>先答每讲的随堂题和手算题，再回到易错的知识点。</p></div><div class="row flexwrap">${link('bank/ch'+n,'全部题目','btn second') }${testsLink('ch'+n,'章末自测','btn primary')}</div></div>
 <div class="row between footlinks">${n>1?link('chapter/'+(n-1),icon('left',15)+CH[n-2].title,'textbtn'):''}${n<9?link('chapter/'+(n+1),CH[n].title+go,'textbtn'):link('report','学习记录'+go,'textbtn')}</div></div>`
}
function filterNav(route,chosen,items){
 return htmlBlock(items.map(([key,title])=>link(route+(key?'/'+key:''),esc(title),'filter '+(String(chosen||'')===String(key||'')?'picked':''))).join(''),'filters')
}
function labsHome(n){
 const list=n?units(n):ALL;
 return `<div class="shell">${heading('动手验证','互动实验室','改一个数，看结果怎么变。遇到不熟悉的操作，随时可以回到对应的讲解和例题。') }${filterNav('labs',n,[['','全部实验'],...CH.map(c=>[c.num,c.short])])}
 <div class="labcards">${list.map(l=>link('lab/'+l.id,`<div class="row between">${showIcon(l.ch)}<span class="muted fine">第 ${l.ch} 章 &nbsp; ${st.choices['goal'+l.id]?'· 挑战通过':st.labs[l.id]?'· 已操作':''}</span></div><h3>${esc(LABS[l.id].name)}</h3><p>${esc(l.task)}</p><div class="moretabs">${extraLabs.filter(x=>x.id===l.id).map(x=>badge(esc(x.title))).join('')}</div><div class="enter">${icon('play',14)} 开始实验</div>`,'panel lift labcard')).join('')}</div></div>`
}
function singleLab(l){
 const preset=findBookTrial(l.id,current[2]);
 if(preset){
  const lesson=L[preset[1]],rt='examples/'+lesson.ch+'/'+bookCode(preset);
  return `<div class="shell readingwide">${crumbs(link('examples','教材例题速查'),link(rt,esc(preset[0])),'动手验证')}${labPanel(l.id,true,preset)}
  <div class="panel banner"><div><h3>做完后，换一个条件试试</h3><p>改数值前先说出预测。点右上角的复位图标，就能回到本题的起始条件。</p></div><div class="row flexwrap">${link(rt+'-show','核对解法','btn light sm')}${link('lesson/'+lesson.id+'/practice','做相关习题'+go,'btn primary sm')}</div></div></div>`
 }
 return `<div class="shell readingwide">${crumbs(link('labs','实验室'),link('labs/'+l.ch,CH[l.ch-1].short),esc(l.title))}${labPanel(l.id,true)}<div class="panel banner"><div><h3>${esc(l.title)}</h3><p>${esc(l.trap)}</p></div><div class="row flexwrap">${link('lesson/'+l.id+'/example','看例题','btn light') }${link('lesson/'+l.id+'/practice','试做习题'+go,'btn primary')}</div></div></div>`
}


/* Lesson page */
const exampleKey=l=>l.keys.find(k=>k.startsWith('T'))||l.keys.find(k=>B[k].a!=='?')||l.keys[0];
const lessonKeys=l=>[l.question,l.fill,exampleKey(l)].filter(Boolean);
const lessonScore=l=>{
 const keys=lessonKeys(l).filter(k=>B[k].a!=='?');
 return '已答 '+countTried(keys)+' / '+keys.length+' · 答对 '+countRight(keys)
};
function unitAnchors(l){
 return [['start','开场问题'],['read','知识点'],['example','先做例题'],['lab','动手验证'],['practice','随堂练习'],['review','回忆与笔记']]
}
function sidebar(l){
 const n=l.ch,ls=units(n);
 return `<aside class="sidecourse"><div class="sidefix"><div class="sidecap">${link('chapter/'+n,icon('left',15)+nameUnit(n)+' · '+CH[n-1].short,'textbtn')}${icoBtn('catalog','list','完整课表')}</div><div class="unitlinks">${ls.map(v=>link('lesson/'+v.id,`<small>${st.done[v.id]?icon('check',14):pad(v.index)}</small><span>${esc(v.title)}</span>`,l===v?'onn':'')).join('')}</div>
 <div class="minorlinks"><div class="cap">本讲导航</div>${unitAnchors(l).map(([k,t],i)=>link('lesson/'+l.id+'/'+k,t,'spyref '+(!i?'on':''),'data-pick="'+k+'"')).join('')}</div>
 <div class="asidefoot row between">${act('termlist','术语速查','textbtn') }${testsLink('ch'+n,'章末自测','textbtn')}</div></div></aside>`
}
function stepList(l){
 const [t,stem,steps]=l.sample;
 return `<section class="part" id="example" data-pid="example">${rowTitle('02 &nbsp; / &nbsp; 先做例题',esc(t))}
 <div class="paperexample panel"><div class="xstem"><p>${esc(stem)}</p><div class="row between flexwrap"><span>先用纸笔试一遍，卡在哪步就展开哪步。</span>${act('details','全部展开','textbtn')}</div></div>
 ${steps.map(([k,desc],j)=>`<details class="xstep" id="step${j}"><summary><span class="seqno">${j+1}</span><b>${esc(k)}</b>${icon('down',17)}</summary><div class="steptext">${esc(desc)}</div></details>`).join('')}</div></section>`
}
function foldRow(title,stem,solution,after='',id='',tag=''){
 return `<details class="foldrow" ${id?`id="${id}"`:''}><summary><div><div class="row flexwrap">${tag?badge(tag):''}<b>${esc(title)}</b></div><p>${esc(stem)}</p></div>${icon('down',17)}</summary><div class="solution"><p>${esc(solution)}</p>${after}</div></details>`
}
function homeworkRows(l){
 const set=D.check.map((v,i)=>[...v,i]).filter(v=>v[0]===l.id);
 const qkeys=l.keys.filter(k=>k[0]==='T');
 if(!set.length&&!qkeys.length)return '';
 return `<div class="homework"><h3>${icon('pin',17)}相关课后题</h3>${set.length?htmlBlock(set.map(([id,title,pg,stem,ans,i])=>foldRow(title,stem,ans,docLink(pg),'extra'+i)).join(''),'panel folds'):''}
 ${qkeys.length?asRow(qkeys.map(k=>link('bank/text/'+k,esc(B[k].label),'pillink')).join(''),'flexwrap'):''}</div>`
}
function lessonPage(l){
 const n=l.ch,pos=ALL.indexOf(l),next=ALL[pos+1],prev=ALL[pos-1],follow=lessonsByDay[lessonsByDay.indexOf(l)+1],sKey=exampleKey(l),saved=!!st.saved[l.id];
 const c=CH[n-1],labor=labPanel(l.id);
 st.visited[l.id]=Date.now();st.last=l.id;save();
 return `<div class="shell classroom">${sidebar(l)}
 <article class="lesson-reading" id="lesson-top">
 <div class="lessonnav row between">${crumbs(link('home','课程'),link('chapter/'+n,nameUnit(n)),`第 ${l.index} 讲`)}${act('bookmark',icon('bookmark',16)+(saved?'已收藏':'收藏'),'textbtn '+(saved?'selected':''),'aria-pressed="'+saved+'"')}</div>
 <div class="mobileanchor">${unitAnchors(l).map(([id,t])=>link('lesson/'+l.id+'/'+id,t,'spyref','data-pick="'+id+'"')).join('')}</div>
 <div class="part intro" id="start" data-pid="start">
 <div class="row flexwrap infostrip">${badge(esc(l.ref))}${l.priority!=='主线'?badge(esc(l.priority),'amber'):''}${times(l.minutes)}${link('plan/'+l.day,'第 '+l.day+' 天','textbtn')}${act('termlist',icon('book',14)+'术语速查','textbtn')}</div>
 ${h1(l.title)}
 <div class="row flexwrap atsource">${docLink(l.pg) }<span>${icon('list',15)}${l.slides.startsWith('按需')?'课件未指定 · 按需查教材':'第 '+n+' 章课件第 '+esc(l.slides)+' 张'}</span></div>
 <div class="hook"><div class="hookcaption">${icon('hint',17)}先想一想</div><h2>${esc(l.hook)}</h2><p>${esc(l.analogy)}</p></div>
 <div class="warmup panel">${qCard(l.predict)}</div></div>
 <section class="part" id="read" data-pid="read">${rowTitle('01 &nbsp; / &nbsp; 知识点','一步一步看懂',act('recall',icon('eye',16)+'遮住讲解','textbtn'))}
 <div class="concepts">${l.read.map(([title,words],i)=>`<div id="read${i}" class="concept"><h3><span>${pad(i+1)}</span>${esc(title)}</h3><p>${esc(words)}</p></div>`).join('')}</div>
 <div id="formula" class="formula"><div>${icon('pen',16)} 写在草稿上</div><strong>${esc(l.eq)}</strong></div>
 <div id="trap" class="warning"><span>${icon('alert',17)}别踩这个坑</span><p>${esc(l.trap)}</p></div></section>
 ${stepList(l)}${modelRefs(l)}${shortReviews(l)}
 ${labor}
 ${l.card?`<div class="panel foldcard" id="ppt">${foldRow(l.card[0],l.card[1],l.card[2],'','','课件对照')}</div>`:''}
 <section class="part" id="practice" data-pid="practice">${rowTitle('04 &nbsp; / &nbsp; 巩固','合上书，自己试一遍','<span class="stat" id="inlinestats">'+lessonScore(l)+'</span>')}
 <div class="panel qgroup">${lessonKeys(l).map(k=>qCard(k)).join('')}</div>
 <div class="row between flexwrap actionsbelow">${link('bank/l-'+l.id,icon('quiz',16)+'本讲关联题 · '+l.keys.length,'btn second sm') }${link('bank/ch'+n,'本章全部练习'+go,'textbtn')}</div>
 ${homeworkRows(l)}</section>
 <section class="part" id="review" data-pid="review">${rowTitle('05 &nbsp; / &nbsp; 回忆','用自己的话解释一遍')}<div class="notesbox panel"><label for="notebox">${esc(l.hook)}</label><textarea id="notebox" maxlength="6000" rows="4" placeholder="可以写下你刚才算错的第一步，或者不看上文写一句解释。">${esc(st.notes[l.id]||'')}</textarea><div class="row between flexwrap"><span id="savednote" class="muted fine">笔记保存在当前浏览器</span>${act('complete',icon('check',16)+(st.done[l.id]?'已学完 · 撤销':'标记本讲已学完'),'btn '+(st.done[l.id]?'second':'primary'),'aria-pressed="'+!!st.done[l.id]+'"')}</div></div>
 <div class="row between flexwrap endlinks">${prev?link('lesson/'+prev.id,icon('left',16)+'上一讲','textbtn'):''}${!next||n!==next.ch?testsLink('ch'+n,'做章末自测'):''}${next?link('lesson/'+next.id,`<small>下一讲</small> ${esc(next.title)}${go}`,'nextlink'):link('practice','去综合检测'+go,'nextlink')}</div>
 <div class="row between flexwrap planlink">${link('plan/'+l.day,icon('plan',15)+'回第 '+l.day+' 天计划','textbtn') }${follow&&follow!==next?link('lesson/'+follow.id,'按复习顺序继续 · '+esc(follow.title)+go,'textbtn'):''}</div></section>
 </article></div>`
}
/* Lookup by printed example number. Marks are a self-assessment and never count as graded answers. */
const modelKey=bookCode;
const inBook=(v,n)=>L[v[1]].ch===+n;
const markedModels=flag=>D.models.filter(v=>st.choices[modelKey(v)]===flag);
const secondary=[
 '',
 '用性能指标练三次，熟悉 CPI、时间和速度的关系。',
 '先做例 2.1～2.8 和习 2.2 的前 14 题。例 2.9～2.11 供类型转换和校验补练。',
 '先判溢出，再跟例 3.10、3.11 列乘法表。例 3.12、3.13 属于除法，直接跳到例 3.14。',
 '4.2 仅辨基础概念。下列例题属于后续小节。先做 4.1、4.3、4.6，有余力再对照两种遍历与替换算法。',
 '跟例 5.1 练操作码，例 5.2～5.4 练格式和寻址。止于正文 5.7 前。',
 '先按表 6.3、6.4 逐拍走一遍单总线，再做例 6.1。微程序看 6.6.1 和 6.6.2 的概念与组成。',
 '只读 7.1。先画图 7.4，再改变指令条数，分别读首条和末条的完成时刻。',
 '例 8.3 和例 8.4 在正文 8.2，继续练。这里的 GB/s 按十进制计算。',
 '做完例 9.1～9.3，读到 9.5.2 标题前结束。'
];
function modelStrip(){
 return `<span>已独立做出 <b>${markedModels(1).length} / ${D.models.length}</b></span>${link('examples/repeat',icon('again',15)+'再练清单 · '+markedModels(2).length,'textbtn')}`
}
function modelRefs(l){
 const rows=D.models.filter(x=>x[1]===l.id);
 if(!rows.length)return '';
 return `<div class="row flexwrap modelrefs"><small>教材速查</small>${rows.map(v=>link('examples/'+l.ch+'/'+modelKey(v),esc(v[0]),'pillink')).join('')}</div>`
}
function modelMark(k){
 const value=st.choices[k];
 return [[1,'check','独立做出'],[2,'again','还要再练']].map(([v,ic,label])=>act('modelmark/'+k+'/'+v,icon(ic,14)+label,'selfmark flag'+v,'aria-pressed="'+(value===v)+'"')).join('')
}
function markModel(k,option,btn){
 if(!D.models.some(v=>modelKey(v)===k)||![1,2].includes(option))return;
 const was=st.choices[k];
 if(was===option)delete st.choices[k];else st.choices[k]=option;
 save();
 const wrap=btn.closest('.modelmark');
 if(current[1]==='repeat'&&st.choices[k]!==2){
  const block=btn.closest('.bookex'),section=block.parentElement;
  const next=block.nextElementSibling||section.nextElementSibling;
  block.remove();
  if(!section.querySelector('.bookex'))section.remove();
  if(!document.querySelector('.bookex')){paintRoute();return}
  if(next)next.querySelector('summary')?.focus({preventScroll:true})
 }else{
  wrap.innerHTML=modelMark(k);
  $('.flag'+option,wrap)?.focus({preventScroll:true})
 }
 $('#modelstrip').innerHTML=modelStrip();
 toast(was===option?'已取消标记':option===1?'已标为独立做出。':'已放入再练清单。')
}
function modelRow(v){
 const [num,id,pg,title,q,hint,answer,part,lab]=v,k=modelKey(v);
 return `<article class="bookex" id="${k}"><div class="row between flexwrap modelhead"><h3>${badge(esc(num))}${esc(title)}</h3>${docLink(pg,true)}</div>
 <p>${esc(q)}</p>
 <div class="helpstack"><details><summary>${icon('hint',16)}先看提示${icon('down',15)}</summary><p>${esc(hint)}</p></details>
 <details class="msol"><summary>${icon('pen',16)}核对解法${icon('down',15)}</summary><p>${esc(answer)}</p></details></div>
 <div class="row between flexwrap modelend"><div class="modelmark row flexwrap">${modelMark(k)}</div><div class="row flexwrap">${link('lesson/'+id+'/'+part,'相关讲解','textbtn')}${link(bookRoute(v),icon('lab',15)+'动手验证','textbtn')}</div></div></article>`
}
function examplesPage(tag){
 const repeat=tag==='repeat',chs=repeat||!tag?CH:[CH[+tag-1]],list=repeat?markedModels(2):D.models;
 const cards=chs.map(c=>{
  const n=c.num,rows=list.filter(v=>inBook(v,n));
  if(!rows.length)return '';
  return `<section class="chfocus panel modelchapter"><div class="row between"><h2>${showIcon(n,20)}第 ${n} 章 · ${esc(c.short)}</h2>
  <div class="row flexwrap">${link('focus/'+n,'本章习题'+go,'textbtn')}${link('chapter/'+n,'去学习'+go,'textbtn')}</div></div>
  ${repeat?'':'<p>'+esc(secondary[n])+'</p>'}${rows.map(modelRow).join('')}</section>`
 }).join('');
 return `<div class="shell readingwide models">${crumbs(link('practice','练习中心'),repeat?link('examples','教材例题速查'):'教材例题速查',...(repeat?['再练清单']:[]))}
 ${heading('按教材编号查 · 46 道例题和 1 道读图题',repeat?'再练清单':'教材例题速查',repeat?'重新盖住答案做一遍。能独立写出步骤时，点“独立做出”移出清单。':'先在纸上列第一步，卡住再开提示，算完才核对。按自己实际掌握的情况标记，不计入答题分数。')}
 <div class="row between flexwrap" id="modelstrip" aria-live="polite">${modelStrip()}</div>
 ${filterNav('examples',tag,[['','全部'],...CH.map(c=>[c.num,'第 '+c.num+' 章'])])}
 ${cards||nothing('再练清单是空的','做题时点“还要再练”，就能在这里重新找到它。',link('examples/2','从第二章开始'+go,'btn primary'))}</div>`
}


function focusPage(tag){
 const n=+tag||0;
 const chapters=n?[CH[n-1]]:CH;
 const selected=chapters.map(c=>{
  const num=c.num,ls=units(num),keys=groupKeys(byCh(num),'T');
  const text=D.check.map((v,i)=>[...v,i]).filter(([id])=>L[id].ch===num).map(([id,title,pg,stem,ans,i])=>foldRow(title,stem,ans,asRow(docLink(pg)+link('lesson/'+id+'/example','回例题'+go,'textbtn')+link('lab/'+id,'做实验'+go,'textbtn'),'flexwrap'),'work'+i)).join('');
  return `<section class="panel chfocus" id="scope${num}">
   <div class="row between"><h2>${showIcon(num,20)}第 ${num} 章 · ${esc(c.short)}</h2>${asRow(link('examples/'+num,'本章例题'+go,'textbtn')+link('chapter/'+num,'去学习'+go,'textbtn'),'flexwrap')}</div>
   <p>${esc(c.scope)}</p>${scopeHint(num,true)}${keys.length?htmlBlock(keys.map(k=>link('bank/text/'+k,esc(B[k].label),'pillink')).join(''),'row flexwrap'):''}
   <div class="row flexwrap examlinks">${ls.map(l=>link('lesson/'+l.id+'/example',esc(l.sample[0])+icon('chev',14),'examlink')).join('')}</div>
   ${D.bridges.some(v=>L[v[0]].ch===num)?htmlBlock(D.bridges.map(([id,t],i)=>L[id].ch===num?link('lesson/'+id+'/bridge'+i,esc(t)+icon('chev',14),'examlink minorlink'):'').join(''),'row flexwrap bridgekeys'):''}${text?htmlBlock(text,'folds'):''}</section>`
 }).join('');
 return `<div class="shell readingwide">${crumbs(link('practice','练习中心'),'复习重点')}${heading('12 月 21 日修订 · 例题优先','复习范围与教材题号','按任课教师的“不讲内容”排除正文小节。“例”和“习”分别按例题和章末题编号，课堂讲次单独计数。保留的内容可用于复习，具体考点和题型以老师通知为准。')}
 ${filterNav('focus',tag,[['','全书'],...CH.map(c=>[c.num,'第 '+c.num+' 章'])])}${selected}</div>`
}


/* 15-day route */
const reviewSteps=[
 [[60,'基础卷闭卷练习','30 道单选、40 道判断，不会先标记。'],[30,'按题号查错','优先解释为什么其余选项不成立。写下要重练的知识点。'],[60,'用纸笔做 A 卷','优先做第 2、4、5、6、7 题，每题给自己 12 分钟。'],[30,'回到错的那一步','挑两种不同的错误。换一个数，再从头做一次。']],
 [[60,'综合卷闭卷练习','跨九章检查。遇到熟题也要先写出理由。'],[30,'看解析，定位薄弱章节','错题旁写清读错条件、漏步骤还是公式记错。'],[60,'用纸笔做 B 卷','优先做第 3、4、6、7、8 题。总线 MB/s 和 GB/s 按十进制。'],[30,'合书重新画一次','从数据通路、时空图和中断轨迹中选最不熟悉的一个。']],
 [[25,'独立完成 12 问','先看问题，口述答案后再展开。'],[70,'错题盲做','从基础卷、专项和手算错题里各选一道。没有错题就重做最不确定的三道。'],[55,'重做相关例题','根据下方问题的复习日，回去做对应的一道例题。'],[30,'默写公式与单位','检查位宽、字节与位、拍数和主频。核对考试时间地点，停止开新题。']]
];
const stepKey=(day,i)=>([6,7,8,9,10,12,13,14,15].includes(+day)?'r2step':'step')+day+'-'+i;
const doneStep=(day,i)=>!!st.choices[stepKey(day,i)];
const stepCount=day=>arr(4).filter(j=>doneStep(day,j)).length;

/* Direct links in the plan use the printed numbers, including the two distinct 3.10s. */
const studyCues=[
 ['lab/bits|试进制','2.1 2.2 2.3 2.4 2.5 2.6','w0 T01|习2.2（1～8）','bank/wrong|订正错题'],
 ['examples/repeat|再练清单 bank/wrong|错题本','2.7 lab/float|编码实验','2.8 T09|习2.2（9～14）','lab/precision|试浮点精度'],
 ['T17 w3 w2','3.1 3.2 3.3 3.4 3.5 3.6 3.7 3.8 3.9','w4 w5 T16','w10 lab/alu|验算标志位'],
 ['lab/shift|试算术右移','3.10 w6 lab/signmul|自己填表','3.11 w7 lab/booth|Booth回放','T15 lab/array|看阵列乘法'],
 ['lab/float|拆字段 lab/booth|回看上一轮','3.14 3.15 T18 w8','3.16 w9','lab/fadd|补码加减 lab/ieeeadd|IEEE加减'],
 ['w13 lab/memory|读时序','lab/ram|辨认器件 T19|习4.2变式 w14 w15 w16 w17','lab/expand|芯片扩展 4.1','4.2 4.3 4.6 lab/cache|拆地址 lab/pages|查页表'],
 ['lesson/machine/start|五大部件 lesson/software/read|软件分类','1.1 1.2 1.3','5.1 lab/format|分配操作码','lesson/format/read|指令类型 bank/d7|今日短练'],
 ['5.2 5.3 5.4 lab/ea|拆字段','lab/pc|计算位移','lesson/registers/read|寄存器 lab/registers|改变编址单位','lab/fetch|取指四拍'],
 ['lab/fetch|重画取指','lab/buspath|对比读写','6.1 lab/average|程序用时','bank/d9|今日短练'],
 ['lesson/microbase/read|微命令与微操作 lab/microbase|检查总线','lesson/microbase/example|看图理解','7.4 lab/pipe|画时空图','lab/pace|改各段用时'],
 ['lesson/band/bridge6|谁是主设备','8.1 8.2 8.3','lab/arbiter|三种仲裁','8.4 lab/timing|改等待拍数'],
 ['lab/ports|读端口 lab/portaddr|比较编址','lab/ports/p1|谁在搬数据','9.1 9.2 lab/poll|核算占用率','9.3 lab/irq|画服务轨迹'],
 ['test/mid|基础卷','bank/wrong|错题本 bank/quick|九章热身','','examples/repeat|再练清单'],
 ['test/mix|综合卷','report|查看记录','','lab/buspath|单总线访存 lab/pipe|时空图 lab/irq|中断轨迹'],
 ['','bank/wrong|错题本','examples/repeat|再练清单 examples|例题速查','']
];
function cueLinks(cues){
 if(!cues)return '';
 return htmlBlock(cues.split(' ').map(token=>{
  const [code,caption]=token.split('|');
  let path,title;
  if(/^\d+\.\d+$/.test(code)){
   const v=D.models.find(x=>x[0].endsWith(' '+code));
   title=v[0];path='examples/'+L[v[1]].ch+'/'+modelKey(v)
  }else if(/^w\d+$/.test(code)){
   const j=+code.slice(1),[id,t]=D.check[j];
   title=t.split('·')[0].trim();path='focus/'+L[id].ch+'/work'+j
  }else if(/^T\d+$/.test(code)){title=B[code].label;path='bank/t'+B[code].day+'/'+code}
  else path=code;
  return link(path,esc(caption||title),'pillink')
 }).join(''),'row flexwrap studycues')
}
function rememberCard(el){
 const part=el.closest('.bookex, .schedrow, .chfocus .foldrow');
 if(!part?.id)return;
 const info={route:location.hash,id:part.id,opened:$$('details',part).map(e=>e.open),offset:part.getBoundingClientRect().top};
 try{history.replaceState({coaBack:info},'')}catch{}
}
function restoreCard(){
 const prev=history.state?.coaBack;
 if(!prev||prev.route!==location.hash||!Number.isFinite(prev.offset))return;
 const part=document.getElementById(prev.id);
 if(!part||!main.contains(part))return;
 if(part.matches('.foldrow'))part.open=true;
 if(Array.isArray(prev.opened))$$('details',part).forEach((d,j)=>d.open=!!prev.opened[j]);
 const y=scrollY+part.getBoundingClientRect().top-Math.min(prev.offset,Math.min(230,innerHeight*.33));
 window.scrollTo({top:y,behavior:'instant'})
}


function planPage(num){
 const day=+num||nextDay(),ls=forDay(day),routine=day<=12,d= D.days[day-1],final=day===15,id=day===13?'mid':'mix';
 const steps=routine?d.steps:reviewSteps[day-13].map(([n,t,p])=>[n,t,null,p]);
 const amountDone=stepCount(day);
 const rail=D.dates.map((x,j)=>link('plan/'+(j+1),`<span>${pad(j+1)}</span><b>${esc(x)}</b>${stepCount(j+1)===4?icon('check',14):''}`,'dlink '+(j===day-1?'picked':''),j===day-1?'aria-current="page"':'')).join('');
 const schedule=steps.map(([mins,title,pg,action],i)=>`<div class="schedrow" id="task${day}-${i}"><label><input type="checkbox" data-daycheck="${day}-${i}" ${doneStep(day,i)?'checked':''}><span>${mins} 分</span></label><div><h3>${esc(title)}</h3><p>${esc(action)}</p>${pg?docLink(pg,true):''}${cueLinks(studyCues[day-1][i])}</div></div>`).join('');
 let drills,unitsBox;
 if(routine){
  const tkeys=groupKeys(allKeys.filter(k=>B[k].day===day),'T');
  const links=ls.map(l=>lessonLine(l,true)).join('');
  unitsBox=rowTitle('','今天的课',badge(ls.length+' 讲'))+htmlBlock(links,'panel lines');
  drills=rowTitle('','合书说出这三题')+htmlBlock(d.quiz.map(([stem,a,why],i)=>foldRow('第 '+(i+1)+' 问',stem,a+'。'+why)).join(''),'folds panel')+
  `<div class="banner panel"><div><h3>今天的短练</h3><p>取自已收录的题目，答过的可以再做。</p></div><div class="row flexwrap">${tkeys.length?link('bank/t'+day,'当天教材题','btn second sm'):''}${link('bank/d'+day,'短练 · '+D.pick[day].length+' 题'+go,'btn primary sm')}</div></div>`;
 }else if(!final){
  const lab=day===13?'A':'B',selected=day===13?[2,4,5,6,7]:[3,4,6,7,8];
  unitsBox=`<div class="banner panel"><div><h3>${paperDef(id).name}</h3><p>${paperDef(id).desc}</p></div>${testsLink(id,paperVerb(id)||'开始测验','btn primary')}</div>`;
  drills=rowTitle('','手算 '+lab+' 卷','<span class="fine muted">纸笔作答 · 展开后自己核分</span>')+htmlBlock(D.mock[day-13].map(([points,t,stem,a,why,where],i)=>foldRow((i+1)+'. '+t+' · '+points+' 分',stem,a+'。'+why,asRow(String(where).split(',').map(n=>link('plan/'+n,'回第 '+n+' 天'+go,'textbtn')).join('')),'hand'+i,selected.includes(i+1)?'优先':'加练')).join(''),'panel folds');
 }else{
  unitsBox=`<div class="banner panel"><div><h3>还有 ${wrongKeys().length} 题待订正</h3><p>挑有代表性的题目，用新的一张纸重算。</p></div>${asRow(link('bank/wrong','重做错题'+go,'btn primary sm')+link('examples/repeat','再练清单 · '+markedModels(2).length,'btn second sm'),'flexwrap')}</div>`;
  drills=rowTitle('','考前 12 问')+htmlBlock(D.final.map(([stem,a,n],i)=>foldRow('第 '+(i+1)+' 问',stem,a,link('plan/'+n,'回第 '+n+' 天'+go,'textbtn'),'recap'+i)).join(''),'panel folds');
 }
 return `<div class="shell planpage">${heading('每天 3 小时 · 有余力再加 1 小时','15 天复习计划','前 12 天学知识点和例题，后 3 天测验、手算、回做。每天的阅读和实验已经算进 180 分钟。',act('about','怎么看页码','btn second sm'))}
 <div class="plancols"><nav class="days" aria-label="选择天数">${rail}</nav>
 <article class="today"><div class="todaytop"><div><div class="eyebrow">第 ${pad(day)} 天 &nbsp; / &nbsp; 共 15 天</div><h2>${esc(D.dates[day-1])}</h2></div><div id="dailycount">${countbadge(amountDone,steps.length)}${progress(amountDone,steps.length)}</div></div>
 ${unitsBox}
 ${rowTitle('','3 小时怎么用',badge('完成后打勾'))}<div class="schedule panel">${schedule}</div>
 ${!final?extra(`<strong>有第 4 小时再做</strong><p>${routine?esc(d.extra):'补完手算卷中的其余题，计分时把选做与整卷区分开。'}</p>${day===8?cueLinks('w18 w19'):day===6?cueLinks('4.4 4.5'):day===2?cueLinks('2.9 2.10 2.11'):''}`):''}
 ${drills}
 <div class="row between footlinks">${day>1?link('plan/'+(day-1),icon('left',16)+'前一天','textbtn'):link('home','回课程','textbtn')}${!final?link('plan/'+(day+1),'第 '+(day+1)+' 天'+go,'btn light'):link('report','看学习记录'+go,'btn light')}</div></article></div></div>`
}
/* Progress and deliberately limited backup schema */
function report(){
 const errors=wrongKeys(),done=learned(),l=resumeLesson(),notes=ALL.filter(t=>st.notes[t.id]?.trim()),marks=ALL.filter(t=>st.saved[t.id]),past=ALL.filter(t=>st.visited[t.id]).sort((a,b)=>st.visited[b.id]-st.visited[a.id]).slice(0,5);
 const att=Object.keys(st.attempts).filter(id=>paperDef(id));
 const fn=(label,num,den)=>`<div><small>${label}</small><strong>${num}<span> / ${den}</span></strong>${progress(num,den)}</div>`;
 const rows=CH.map(c=>{const n=c.num,ls=units(n),keys=byCh(n).filter(k=>B[k].a!=='?'),active=countTried(keys),right=countRight(keys);return `<div class="progitem">${link('chapter/'+n,showIcon(n,17)+esc(c.short),'row')}<div>${progress(amount(ls),ls.length)}<span>${amount(ls)} / ${ls.length} 讲</span></div>${link('bank/ch'+n,active?'对 '+right+' / 已答 '+active:'还未答题','textbtn')}</div>`}).join('');
 return `<div class="shell narrow">${heading('仅在此浏览器保存','学习记录','按最近一次有效作答统计。重做正确后自动移出错题本，只看解法的题目不新增成绩。',goLearn(l,st.last?'继续学习':'开始学习'))}
 <div class="panel stats">${fn('已学完的课',done,ALL.length)}${fn('操作过的实验',ALL.filter(t=>st.labs[t.id]).length,ALL.length)}${fn('已答计分题',countTried(allKeys),allKeys.length-uncertain.length)}${fn('答对 / 已答',countRight(allKeys),countTried(allKeys))}</div><div class="goalstat row between"><span>${icon('target',16)} 动手挑战已通过 ${ALL.filter(t=>st.choices['goal'+t.id]).length} / ${ALL.length}</span>${link('labs','做实验'+go,'textbtn')}</div>
 <div class="goalstat row between flexwrap examstat"><span>${icon('book',16)} 例题自评已做出 ${markedModels(1).length} / ${D.models.length}</span>${asRow(link('examples/repeat','再练清单 · '+markedModels(2).length,'textbtn')+link('examples','查例题'+go,'textbtn'),'flexwrap')}</div>
 <div class="rowtitle"><h2>错题本 <span class="stat">${errors.length} 题</span></h2>${errors.length?link('bank/wrong','全部重做'+go,'btn primary sm'):''}</div>
 ${errors.length?htmlBlock(errors.slice().sort((a,b)=>st.latest[b].time-st.latest[a].time).slice(0,5).map(k=>link('bank/wrong/'+k,`<span class="qname">${esc(problemName(k))}</span><span>${esc(B[k].stem)}</span>${icon('chev',15)}`,'errlink')).join(''),'panel'):nothing('暂时没有待订正的题','选错或填错的题会自动收进来。',link('practice','做几道题'+go,'textbtn'))}
 ${att.length?rowTitle('','我的测验')+htmlBlock(att.map(id=>{const a=st.attempts[id],def=paperDef(id),r=paperScore(id,a);return link('test/'+id,`<b>${esc(def.name)}</b><span>${a.finished?`得分 ${r.score} / ${r.total}`:`已答 ${nAns(a)} / ${def.keys.length}`}${go}</span>`,'atlink')}).join(''),'panel'):''}
 ${rowTitle('','分章记录',link('plan','15 天计划'+go,'textbtn'))}${htmlBlock(rows,'panel progtable')}
 ${notes.length?rowTitle('','我的笔记')+htmlBlock(notes.map(l=>link('lesson/'+l.id+'/review',`<b>${esc(l.title)}${go}</b><p>${esc(st.notes[l.id])}</p>`,'notelink')).join(''),'panel'):''}
 ${marks.length?rowTitle('','收藏的课')+htmlBlock(marks.map(t=>lessonLine(t,true)).join(''),'panel lines'):''}
 ${past.length?rowTitle('','最近看过')+htmlBlock(past.map(t=>lessonLine(t,true)).join(''),'panel lines'):''}
 <div class="banner panel backup"><div><h3>保存进度与笔记</h3><p>换设备、移动文件或清理浏览器之前，请先导出 JSON 备份。资料只在本机处理。导入会替换当前记录。</p></div><div class="row flexwrap">${act('export',icon('download',16)+'导出备份','btn light sm') }${act('import',icon('upload',16)+'导入备份','btn second sm')}</div></div></div>`
}


function safeState(src){
 if(!src||src.edition!=="HUEL-CO-1"||src.version!==1||!src.done||!src.latest||!src.attempts)throw Error('需要版本 1 的课堂备份文件。');
 const x=initial(),time=v=>Number.isSafeInteger(v)&&v>0?v:0;
 if(ALL.some(l=>l.id===src.last))x.last=src.last;
 x.theme=src.theme==='dark'?'dark':'light';x.big=src.big===true;
 for(const l of ALL){
  const i=l.id;
  if(src.choices?.['goal'+i]===true)x.choices['goal'+i]=true;
  for(const group of ['done','labs','saved','visited'])if(src[group]?.[i])x[group][i]=time(src[group][i])||1;
  if(typeof src.notes?.[i]==='string')x.notes[i]=src.notes[i].slice(0,6000)
 }
 for(const i of ["chips", "control", "cycles", "exception", "io", "micro", "mips", "path", "refresh"]){
  if(typeof src.notes?.[i]==='string')x.notes[i]=src.notes[i].slice(0,6000)
 }
 for(let d=1;d<=15;d++)for(let j=0;j<4;j++){
  const k=stepKey(d,j);if(src.choices?.[k]===true)x.choices[k]=true
 }
 for(const m of D.models){const k=modelKey(m);if([1,2].includes(src.choices?.[k]))x.choices[k]=src.choices[k]}
 function goodValue(k,v){return typeof v==='string'&&v.trim()&&v.length<=72&&(B[k].kind==='fill'||Object.hasOwn(B[k].opts,v))}
 for(const k of allKeys){
  const r=src.latest[k];if(goodValue(k,r?.v))x.latest[k]={v:r.v,ok:mark(k,r.v),time:time(r.time),count:time(r.count)||1}
 }
 for(const id of ['mid','mix',...CH.map(c=>'ch'+c.num)]){
  const a=src.attempts[id],def=paperDef(id);if(!a||typeof a!=='object')continue;
  if(a.rev!==2&&['mid','mix','ch4','ch5','ch6','ch9'].includes(id))continue;
  const qa=freshPaper();for(const k of def.keys){
   if(goodValue(k,a.answers?.[k]))qa.answers[k]=a.answers[k];
   if(a.flags?.[k]===true)qa.flags[k]=true
  }
  qa.i=limit(time(a.i),0,def.keys.length-1);qa.started=time(a.started);qa.finished=time(a.finished);x.attempts[id]=qa
 }
 return x
}
let backupPreview=null;
function exportState(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(safeState(st),null,2)],{type:'application/json'}));
 a.download='HUEL-CO-进度_'+new Date().toLocaleDateString('sv-SE')+'.json';a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
async function stageImport(file){
 if(!file)return;
 try{if(file.size>2500000)throw Error('文件太大。请使用课堂导出的 JSON。');
 backupPreview=safeState(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));
 const x=backupPreview;askModal('替换本机进度？',`备份含 ${Object.keys(x.done).length} 讲完成记录、${Object.keys(x.latest).length} 道已答题、${Object.keys(x.notes).length} 条笔记。导入将替换当前浏览器的学习记录。`,'doimport','确认导入')
 }catch(e){toast('无法导入，请选择这里导出的课堂进度 JSON。')}
}
const dialog=$('#overlay');
function closeOverlay(){if(dialog.open)dialog.close();document.body.classList.remove('inmodal')}
function modal(title,body,cl=''){
 dialog.className=cl;dialog.innerHTML=`<div class="modalhead"><h2 id="dialogtitle">${esc(title)}</h2>${icoBtn('close','close','关闭')}</div><div class="modalbody">${body}</div>`;if(!dialog.open)dialog.showModal();document.body.classList.add('inmodal');dialog.scrollTop=0
}
function askModal(title,desc,action,positive){
 modal(title,`<p>${esc(desc)}</p><div class="row modalactions">${act('close','取消','btn second') }${act(action,esc(positive),'btn primary')}</div>`,'confirm')
}
function refreshBookLinks(){
 $$('[data-pg].booklink').forEach(el=>{el.outerHTML=docLink(el.dataset.pg,el.textContent.startsWith('书'))})
}
function about(){
 modal('资料与使用说明',`<div class="about">
 <h3>河南财经政法大学《计算机组成原理》期末复习</h3>
 <p>学生自编，非学校或任课教师发布。建议从第 2 章的开关开始，先作预测，再做例题和实验，最后合上讲解答题。${link('focus','查复习建议'+go,'textbtn')}</p>
 <h3>对照教材</h3>
 <p>知识点与书页号参考谭志虎《计算机组成原理（微课版）》第 2 版。课件编号仅供有对应版本的同学定位。网页不含教材 PDF、教师课件或原始试卷。没有这些文件也能学习、做实验和答题。</p>
 <p>可选用本机已有的教材 PDF，文件只在当前页面临时关联。PDF 页序等于印刷页号加下面的偏移量。如果书上第 1 页在文件第 14 页，填 13。阅读器可能忽略跳页参数。</p>
 <div class="row flexwrap"><label>页码偏移 <input type="number" id="bookoffset" min="0" max="500" step="1" value="${bookOffset}" style="max-width:85px"></label>${act('book',icon('book')+'选择本机 PDF','btn light sm')}${docLink(18,true)}</div>
 <h3>题库与计分</h3><p>312 道练习含随讲题 120 道、基础卷 70 道、专项练习 73 道、教材考点变式 25 道及综合变式 24 道。综合卷另从这些练习中选出与基础卷不同的 70 题。书中例题与习题用于定位，练习、提示及参考解为学习整理。</p>
 <h3>数据与隐私</h3><p>本工具在浏览器中保存学习进度与笔记。换设备、文件改名或清理数据前，请从${link('report','学习记录','textbtn')}导出备份。不会把选择的教材、作答或笔记发送到服务器。离线与在线进度需手动导出、导入。</p>
 <h3>开放源码</h3><p>课程交互设计参考<a href="https://gitee.com/yaojianfeng/shujuku-2026" target="_blank" rel="noopener noreferrer" class="textbtn">数据库课程项目</a>。代码、勘误和版本下载见 <a href="https://github.com/Change3333/HUEL-Computer-Organization-Final-Review" class="textbtn" target="_blank" rel="noopener noreferrer">GitHub 仓库 ${icon('ext',13)}</a>。</p>
 <details><summary>MIT 许可</summary><pre style="font:inherit;white-space:pre-wrap;padding:0 12px">${esc($('#license').textContent)}</pre></details></div>`)
}
function catalog(){
 modal('课程目录',`<div class="row between flexwrap">${link('plan','按 15 天学'+go,'textbtn') }${act('search',icon('search',16)+'搜索知识点','textbtn')}</div><div class="catalog">${CH.map(c=>`<section><h3>${link('chapter/'+c.num,nameUnit(c.num)+' · '+esc(c.title)+go,'row')}</h3>${units(c.num).map(l=>link('lesson/'+l.id,`<span>${st.done[l.id]?icon('check',14):pad(l.index)}</span>${esc(l.title)}`,current[1]===l.id?'here':'')).join('')}</section>`).join('')}</div>`,'catalogpop');
 $('.catalog .here')?.scrollIntoView({block:'center'})
}
const synonyms={bits:'二进制 十六进制 进制转换 十进制小数',codes:'源码 反码 移码 编码 原码 负零 补码 双符号',float:'IEEE754 浮点数 规格化',precision:'多重浮点数 双精度 舍入',parity:'汉明码 海明码 奇偶校验',booth:'布斯 补码一位乘法',alu:'CF OF 无符号 加法器 补码加减',signmul:'源码一位乘法 原码一位乘法',average:'平均 CPI 单总线 拍长 程序时间',ram:'SRAM DRAM ROM 刷新方式',expand:'位扩展 字扩展 交叉存储',cache:'Cache 高速缓存 映射 LFU LRU',pages:'虚存 虚拟地址 页表 页框',format:'扩展操作码 指令格式 RISC CISC',fetch:'数据通路 取指 PC IR 单总线',buspath:'单总线 访存 读写',microbase:'微程序控制器 控存 微命令',portaddr:'统一编址 独立编址',pipe:'时间空间图 流水线',irq:'中断优先级 屏蔽码 嵌套 中断屏蔽字',ea:'有效地址 变址 基址',fadd:'浮点数加减 对阶',pc:'相对寻址 PC 位移',memory:'存储时间 存储周期 存取周期'};
const norm=x=>String(x).normalize('NFKC').toLowerCase().replace(/[\s·，。、\/_：-]+/g,'');
const index=[];
function entry(cat,title,desc,href,alias='',priority=0){index.push({cat,title,desc,href,titleN:norm(title),descN:norm(desc),alias:norm(alias),priority})}
for(const l of ALL){
 const base='lesson/'+l.id+'/',t=l.ch+' 章 · '+l.title;
 entry('课程',l.title,l.ref+'　'+l.hook,base+'start',synonyms[l.id]||'',5);
 entry('类比',l.hook,l.analogy,base+'start');
 l.read.forEach(([a,b],i)=>entry('概念',a,b,base+'read'+i,t,4));
 entry('公式',l.title,l.eq,base+'formula',l.ref);
 entry('易错',l.title,l.trap,base+'trap');
 const [name,text,steps]=l.sample;
 entry('例题',name,text,base+'example',l.ref,4);
 steps.forEach(([a,b],j)=>entry('步骤',name+' · '+a,b,base+'step'+j));
 entry('实验',LABS[l.id].name,l.task,base+'lab',l.ref,3);
 if(l.card)entry('课件',l.card[0],l.card.slice(1).join(' '),base+'ppt')
}
D.bridges.forEach(([id,title,p,desc,q],i)=>entry('补充',title,desc+q,'lesson/'+id+'/bridge'+i,'',5));
glossary.forEach(([t,n,d,id],i)=>entry('术语',t+' · '+n,d,'lesson/'+id+'/term'+i,'',4));
extraLabs.forEach(({id,panel,title,desc})=>entry('实验',title,desc,'lab/'+id+'/p'+panel,'',4));
for(const v of D.models){
 const [num,id,pg,t,q]=v;
 entry('速查',num+' · '+t,q,'examples/'+L[id].ch+'/'+modelKey(v),num.replace('例 ','例题')+' 教材'+pg+'页',1)
}
D.check.forEach(([id,a,p,b],i)=>entry('课后题',a,b,'focus/'+L[id].ch+'/work'+i,'习题'+a.replace('习 ',''),5));
for(const k of allKeys){
 const q=B[k],id=({S:'mid',J:'mid',T:'text',A:'daily',B:'daily',Z:'extra',C:'class',P:'guess',F:'fill'})[k[0]];
 entry('练习',k+' · '+problemName(k),q.stem,'bank/'+id+'/'+k,(q.topic||'')+' '+q.label+' '+k[0]+Number(k.slice(1))+' '+(k[0]==='T'?q.label.replace('习','习题'):''),k[0]==='T'?3:0)
}
for(const c of CH)entry('章节',nameUnit(c.num)+' · '+c.title,c.scope,'focus/'+c.num,c.short);
D.days.forEach(({steps},j)=>steps.forEach(([m,t,p,d])=>entry('计划','第 '+(j+1)+' 天 · '+t,d,'plan/'+(j+1))));
let hits=[],hitPos=0,searching='';
function hilite(str,q){
 if(!q)return esc(str);
 const i=str.toLowerCase().indexOf(q.toLowerCase());
 return i===-1?esc(str):esc(str.slice(0,i))+'<mark>'+esc(str.slice(i,i+q.length))+'</mark>'+esc(str.slice(i+q.length))
}
function renderHits(term){
 const value=term.trim(),q=norm(value);hitPos=0;searching=value;
 const box=$('#hitbox');
 if(!q){hits=[];box.innerHTML=`<div class="muted fine">试试知识点、题号或例题名</div><div class="row flexwrap">${['补码','IEEE 754','浮点加减','例 5.1','例 9.3','S13','流水线','中断屏蔽'].map(v=>act('suggest/'+v,esc(v),'pillink')).join('')}</div>`;return}
 const ranked=[];
 for(const r of index){
  const score=r.titleN===q?50:r.titleN.startsWith(q)?30:r.titleN.includes(q)?20:r.descN.includes(q)?12:r.alias.includes(q)?8:0;
  if(score)ranked.push({r,s:score+r.priority})
 }
 hits=ranked.sort((a,b)=>b.s-a.s).slice(0,55).map(x=>x.r);
 box.innerHTML=`<div class="hitcount">${hits.length?`找到 ${ranked.length} 条${ranked.length>55?'，展示前 55 条。再加几个字可缩小范围。':''}`:'没有找到，可以换用题号或关键词。'}</div>`+hits.map(({cat,title,desc,href},i)=>link(href,`<div class="row">${badge(cat)}<b>${hilite(title,value)}</b></div><p>${hilite(desc,value)}</p>`,'hit '+(!i?'chosen':''),`data-hit="${i}"`)).join('');
 box.scrollTop=0
}
function search(){
 modal('搜索课程与习题',`<label class="searchline">${icon('search')}<input type="search" id="terms" placeholder="例如  补码、例 9.3、S13" autocomplete="off" maxlength="72" aria-label="搜索内容"></label><div id="hitbox"></div><div class="keyhelp"><kbd>↑</kbd><kbd>↓</kbd> 选择 &nbsp; <kbd>Enter</kbd> 前往 &nbsp; <kbd>Esc</kbd> 关闭</div>`,'searchpop');
 $('#terms').focus();renderHits('')
}


/* Routing keeps all application data local to this single file. */
const main=$('#main');
let lastSpy='',scrollReq=0;
function scrollSpy(){
 if(current[0]!=='lesson')return;
 const list=$$('[data-pid]');
 const active=list.filter(e=>e.getBoundingClientRect().top<=170).at(-1)||list[0];
 const key=innerHeight+scrollY>=document.documentElement.scrollHeight-12?'review':active?.dataset.pid;
 if(!key||lastSpy===key)return;lastSpy=key;
 $$('.spyref').forEach(el=>el.classList.toggle('on',el.dataset.pick===key))
}
function clearMark(){
 $$('mark.located').forEach(el=>el.replaceWith(document.createTextNode(el.textContent)));
 $$('.location').forEach(el=>el.classList.remove('location'))
}
function lightText(target,needle){
 if(!needle)return false;
 const walk=document.createTreeWalker(target,NodeFilter.SHOW_TEXT),q=norm(needle);
 let node;
 while(node=walk.nextNode()){
  const words=node.textContent;
  if(!words.trim()||!q||!norm(words).includes(q))continue;
  const positions=[];
  for(let j=0;j<words.length;j++){const v=norm(words[j]);for(let z=0;z<v.length;z++)positions.push(j)}
  const at=norm(words).indexOf(q),last=positions[at+q.length-1];
  if(positions[at]===undefined||last===undefined)continue;
  const part=node.splitText(positions[at]);part.splitText(last-positions[at]+1);
  const m=document.createElement('mark');m.className='located';part.replaceWith(m);m.textContent=part.textContent;return true
 }
 return false
}
function jumpTarget(){
 const [p,id,anchor]=current;
 const dest=p==='lesson'&&anchor?(anchor==='lab'?'experiment':anchor):p==='examples'?anchor?.replace(/-show$/,''):p==='focus'?anchor:p==='bank'&&anchor&&Object.hasOwn(B,anchor)?'q-'+anchor:null;
 const target=dest&&/^[a-zA-Z0-9-]+$/.test(dest)?document.getElementById(dest):null;
 clearMark();
 if(target&&main.contains(target)){
  const details=target.matches('details')?target:target.id==='ppt'?$('details',target):null;
  if(details)details.open=true;
  if(p==='examples'&&anchor?.endsWith('-show')&&$('.msol',target))$('.msol',target).open=true;
  if(searchPref){target.classList.add('location');lightText(target,searchPref)}
  if(target.id==='experiment')openLabTarget(target);else target.scrollIntoView({block:'start',behavior:'instant'})
 }else{window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true})}
 searchPref='';scrollSpy();
 if(p==='lesson'&&/^term\d+$/.test(anchor||'')&&glossary[+anchor.slice(4)])termPopup(+anchor.slice(4));
 if(p==='plan'){const el=$('.dlink.picked');if(el){const parent=el.parentElement;if(innerWidth<860)parent.scrollLeft=el.offsetLeft-parent.offsetLeft-12;else parent.scrollTop=Math.max(0,el.offsetTop-parent.offsetTop-160)}}
}
function openLabTarget(target){target.scrollIntoView({block:'start',behavior:'instant'})}
function parsedHash(){
 let t=location.hash.slice(1);try{t=decodeURIComponent(t)}catch{return ['home']}
 const v=t.split('/').slice(0,3),[p,id,a]=v;
 if(!['home','lesson','chapter','lab','labs','plan','practice','focus','examples','report','bank','test'].includes(p)||v.some(x=>!/^[a-zA-Z\d-]{0,32}$/.test(x)))return ['home'];
 if((p==='lesson'||p==='lab')&&!Object.hasOwn(L,id)){
  const retired={chips:4,refresh:4,mips:5,path:6,cycles:6,control:6,micro:6,exception:6,io:9};
  return Object.hasOwn(retired,id)?['focus',String(retired[id])]:['home']
 }
 if((p==='chapter'||id&&['labs','focus'].includes(p))&&!/^[1-9]$/.test(id))return ['home'];
 if(p==='examples'&&id&&!/^(?:[1-9]|repeat)$/.test(id))return ['examples'];
 if(p==='plan'&&id&&!/^(?:[1-9]|1[0-5])$/.test(id))return ['plan'];
 if(p==='test'&&!paperDef(id||''))return ['practice'];
 return v
}
function paintRoute(fromHash=false){
 const path=parsedHash(),[p,id,a]=path;
 const stay=fromHash&&p==='lesson'&&current[0]===p&&id===current[1]&&!!sim;
 closeOverlay();current=path;
 if(stay){jumpTarget();return}
 stopPlaying();sim=null;frameCount=0;viewQuiz=null;lastSpy='';
 navigation();let title,render;
 switch(p){
  case 'home':title='计算机组成原理';render=home();break;
  case 'chapter':title=CH[+id-1].title;render=chapter(+id);break;
  case 'lesson':title=L[id].title;render=lessonPage(L[id]);break;
  case 'lab':title=findBookTrial(id,a)?.[0]||LABS[id].name;render=singleLab(L[id]);break;
  case 'labs':title='互动实验室';render=labsHome(id?+id:null);break;
  case 'plan':title='15 天复习计划';render=planPage(id);break;
  case 'practice':title='练习中心';render=practice();break;
  case 'bank':title=bankSet(id).title;render=bankPage(id,a);break;
  case 'test':title=paperDef(id).name;render=paperPage(id);break;
  case 'examples':title='教材例题速查';render=examplesPage(id);break;
  case 'focus':title='复习重点';render=focusPage(id);break;
  case 'report':title='学习记录';render=report();break
 }
 main.innerHTML=render;if(p==='lesson')annotateTerms();document.title=(p==='home'?'河南财经政法大学《计算机组成原理》期末复习':title)+' · 计组互动课堂';
 if(p==='lesson'||p==='lab')swapLab(id);
 if(p==='lab'&&a&&extraLabs.some(l=>l.id===id&&'p'+l.panel===a)){sim.s.panel=Number(a.slice(1));paintLab()}
 jumpTarget();if(fromHash)restoreCard()
}
function uiAction(bt){
 const [name,arg,val]=bt.dataset.act.split('/'),l=current[0]==='lesson'?L[current[1]]:null;
 if(['hint','send','choose','reveal','retry'].includes(name))return inlineAction(name,arg,val,bt);
 if(['pg','paperpick','toggleflag','blank','nextmiss','handin','yesgrade','restart','yesrestart'].includes(name))return paperOps(name,arg,val,bt);
 switch(name){
  case 'close':closeOverlay();break;
  case 'about':about();break;
  case 'term':termPopup(+arg);break;
  case 'termlist':termList();break;
  case 'search':search();break;
  case 'suggest':$('#terms').value=arg;$('#terms').focus();renderHits(arg);break;
  case 'catalog':catalog();break;
  case 'theme':st.theme=st.theme==='dark'?'light':'dark';theme();save();navigation();break;
  case 'font':st.big=!st.big;theme();save();navigation();toast(st.big?'已开启大字号':'已恢复标准字号');break;
  case 'bit':case 'rebit':word=name==='bit'?word^(1<<Number(arg)):243;$('#board').innerHTML=board();$(`[data-act="${bt.dataset.act}"]`)?.focus({preventScroll:true});break;
  case 'zoomlab':{const area=bt.closest('.diagram');const isWide=area.classList.toggle('enlarged');if(sim)sim.zoomed=isWide;bt.setAttribute('aria-pressed',isWide);bt.innerHTML=icon('expand',15)+(isWide?'适应屏幕':'放大看图');break}
  case 'pqcheck':case 'pqreveal':checkPQ(name==='pqreveal');break;
  case 'goalcheck':case 'goalhint':checkGoal(name==='goalhint');break;
  case 'labreset':if(sim){swapLab(sim.d.id);toast('已恢复初始参数')}break;
  case 'bookmark':if(l){if(st.saved[l.id])delete st.saved[l.id];else st.saved[l.id]=Date.now();save();const active=!!st.saved[l.id];bt.innerHTML=icon('bookmark',16)+(active?'已收藏':'收藏');bt.classList.toggle('selected',active);bt.setAttribute('aria-pressed',active);toast(active?'已加入学习记录中的收藏':'已取消收藏')}break;
  case 'complete':if(l){
   if(st.done[l.id])delete st.done[l.id];else st.done[l.id]=Date.now();save();
   const done=!!st.done[l.id];bt.className='btn '+(done?'second':'primary');bt.innerHTML=icon('check',16)+(done?'已学完 · 撤销':'标记本讲已学完');bt.setAttribute('aria-pressed',done);
   $('.sidecourse').outerHTML=sidebar(l);lastSpy='';scrollSpy();toast(done?'已完成 '+learned()+' / '+ALL.length+' 讲':'已取消完成标记')
  }break;
  case 'recall':{
   const zone=$('.concepts'),closed=zone.classList.toggle('conceal');$$('.concept',zone).forEach(el=>el.classList.remove('peek'));
   bt.innerHTML=icon('eye',16)+(closed?'显示全部':'遮住讲解');
   $$('h3',zone).forEach(el=>{if(closed){el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-expanded','false')}else{el.removeAttribute('role');el.removeAttribute('tabindex');el.removeAttribute('aria-expanded')}});
   if(closed)toast('先回忆，再点小标题核对。');break
  }
  case 'details':{
   const ds=$$('.xstep'),expand=ds.some(d=>!d.open);ds.forEach(d=>d.open=expand);bt.textContent=expand?'全部收起':'全部展开';break
  }
  case 'fresh':$$('#bankitems .qcard').forEach(card=>{const k=card.dataset.question;redoSet.add(k);showSet.delete(k);card.outerHTML=qCard(k,false,true)});toast('旧记录保留到重新作答。');break;
  case 'export':exportState();break;
  case 'import':$('#openBackup').click();break;
  case 'doimport':if(backupPreview){st=backupPreview;backupPreview=null;redoSet.clear();showSet.clear();theme();save();paintRoute();toast('进度已导入。')}break;
  case 'modelmark':markModel(arg,+val,bt);break;
  case 'book':$('#openBook').click();break
 }
}
function showConcept(el){
 const on=el.closest('.concept').classList.toggle('peek');el.setAttribute('aria-expanded',on)
}
document.addEventListener('click',e=>{
 const elem=e.target;
 if(elem===dialog){
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeOverlay()
 }
 const title=elem.closest('.conceal h3');if(title){showConcept(title);return}
 const linkEl=elem.closest('a[href^="#"]');
 if(linkEl){
  const dest=linkEl.getAttribute('href');
  if(dest==='#main'){e.preventDefault();focusAt(main);return}
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(linkEl.dataset.hit!=null)searchPref=searching;else if(location.hash!==dest)rememberCard(linkEl);
  if(dialog.open)closeOverlay();
  if(location.hash===dest){e.preventDefault();paintRoute(true)}
  return
 }
 const bt=elem.closest('button');if(!bt||bt.disabled)return;
 if(bt.matches('[data-lab],[data-step],[data-jump]')){labClick(bt);return}
 if(bt.dataset.act)uiAction(bt)
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='terms')renderHits(el.value);
 if(el.dataset.pq||el.name==='pqop'){$('#pqnudge').innerHTML='';if(el.dataset.pq){el.classList.remove('err','pass');el.nextElementSibling.textContent=''}}
 if(el.matches('[data-field]'))fieldChange(el,false);
 if(el.id==='notebox'){
  if(el.value.trim())st.notes[current[1]]=el.value;else delete st.notes[current[1]];
  save();$('#savednote').textContent=okSave?'笔记已自动保存':'请导出备份以保留笔记'
 }
 if(el.dataset.answer&&viewQuiz)paperEnter(el.dataset.answer,el.value)
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.matches('[data-field]'))fieldChange(el,true);
 if(el.id==='openBackup'){const f=el.files[0];el.value='';stageImport(f)}
 if(el.id==='bookoffset'){
  if(el.value!==''&&el.validity.valid){bookOffset=Number(el.value);refreshBookLinks();toast('当前教材页码偏移为 '+bookOffset+' 页。')}
  else el.value=bookOffset
 }
 if(el.id==='openBook'){
  const f=el.files[0];el.value='';if(!f)return;
  if(!f.name.toLowerCase().endsWith('.pdf')){toast('请选择 PDF 文件。');return}
  if(newBook)URL.revokeObjectURL(bookUrl);
  bookUrl=URL.createObjectURL(f);newBook=true;refreshBookLinks();el.value='';toast('已关联本次使用的教材 PDF。')
 }
 if(el.id==='pagejump'||el.dataset.pages)location.hash='bank/'+(current[1]||'all')+'/'+el.value;
 if(el.dataset.daycheck){
  st.choices[stepKey(...el.dataset.daycheck.split('-'))]=el.checked;const d=+el.dataset.daycheck.split('-')[0],n=stepCount(d);
  save();$('#dailycount').innerHTML=countbadge(n,4)+progress(n,4);
  const button=$$('.dlink')[d-1];$('.ico',button)?.remove();if(n===4)button.insertAdjacentHTML('beforeend',icon('check',14))
 }
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 const el=e.target;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();return}
 if(el.id==='terms'&&hits.length&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){
  e.preventDefault();const els=$$('.hit',dialog);
  if(e.key==='Enter'){els[hitPos]?.click();return}
  hitPos=mod(hitPos+(e.key==='ArrowDown'?1:-1),hits.length);
  els.forEach((v,i)=>v.classList.toggle('chosen',i===hitPos));els[hitPos].scrollIntoView({block:'nearest'})
 }
 if(el.dataset?.answer&&e.key==='Enter'){
  e.preventDefault();if(viewQuiz){const a=st.attempts[viewQuiz];if(a.i+1<paperDef(viewQuiz).keys.length)paperJump(a.i+1)}else $('.fillbox .btn',el.closest('.qcard'))?.click()
 }
 if(el.dataset?.field&&e.key==='Enter')el.blur();
 if(el.dataset?.pq&&e.key==='Enter'){e.preventDefault();checkPQ(false)}
 if(el.matches('.conceal h3')&&['Enter',' '].includes(e.key)){e.preventDefault();showConcept(el)}
});
document.addEventListener('toggle',e=>{if(e.target.matches('.xstep')){const bt=$('[data-act="details"]');if(bt)bt.textContent=$$('.xstep').every(d=>d.open)?'全部收起':'全部展开'}},true);
dialog.addEventListener('close',()=>{if(!dialog.open)document.body.classList.remove('inmodal')});
window.addEventListener('hashchange',()=>paintRoute(true));
window.addEventListener('scroll',()=>{if(!scrollReq)scrollReq=requestAnimationFrame(()=>{scrollReq=0;scrollSpy()})},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stopPlaying();paintLab(false)}});
if('scrollRestoration'in history)history.scrollRestoration='manual';
// Retain one local recovery copy before updating an existing edition.
try{
 if((Object.keys(st.latest||{}).some(k=>!Object.hasOwn(B,k))||Object.values(st.attempts||{}).some(a=>a.rev!==2)||Object.keys(st.notes||{}).some(k=>!Object.hasOwn(L,k)))&&!localStorage.getItem(key+'-before-20261221'))
   localStorage.setItem(key+'-before-20261221',JSON.stringify(st))
}catch{}
try{st=safeState(st)}catch{st=initial()}
theme();save();paintRoute();

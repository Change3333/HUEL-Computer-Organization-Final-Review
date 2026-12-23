
/* The same feedback rules are used by inline checks and papers. */
const familyTags={T:'教材考点变式',S:'基础卷',J:'基础卷',A:'专项练习',B:'专项练习',C:'随堂练习',P:'预测题',F:'手算填空',Z:'自编变式'};
const textOrder=k=>Number(B[k].label.match(/（([0-9]+)）/)?.[1]||0);
const groupKeys=(list,letters)=>list.filter(k=>letters.includes(k[0])).sort(letters==='T'?(a,b)=>B[a].ch-B[b].ch||textOrder(a)-textOrder(b):undefined);
const chapterQuiz=n=>units(n).flatMap(l=>[l.question,l.fill]);
const fullMid=()=>[...groupKeys(allKeys,'S'),...groupKeys(allKeys,'J')];
const problemName=k=>`${sourceLabel(k)}${'CFP'.includes(k[0])?' · '+k:''}`;
const qtype=k=>({j:'判断',s:'单选',fill:'填空'})[B[k].kind];
const uncertain=allKeys.filter(k=>B[k].a==='?');
const quickKeys=['P03','P05','P12','P39','P43','P44','P29','P31','P37'];
const cleanIn=s=>String(s??'').normalize('NFKC').trim().replace(/[\s，,]/g,'').replace(/−/g,'-').toUpperCase();
function mark(k,v){
 const q=B[k];if(q.a==='?')return null;
 if(v==null||!String(v).trim())return false;
 if(q.kind!=='fill')return v===q.a;
 let given=cleanIn(v),wanted=cleanIn(q.a);
 if(q.exact){
  if(['float','width','pc','ea','ieeeadd'].includes(q.lesson))given=given.replace(/^0X/,'').replace(/H$/,'').replace(/H(?=[\dA-F]{2}$)/,'');
  else given=given.replace(/^0B/,'').replace(/B$/,'').replace(/₂$/,'');
  return wanted===given
 }
 const suffix=cleanIn(q.suffix);
 if(suffix&&given.endsWith(suffix))given=given.slice(0,-suffix.length);
 return /^[-+]?(?:\d+\.?\d*|\.\d+)(E[-+]?\d+)?$/.test(given)&&Math.abs(+given-Number(wanted))<1e-8
}
function storeResponse(k,x){
 if(!String(x??'').trim())return;
 const v=String(x).trim().slice(0,72);
 st.latest[k]={v,ok:mark(k,v),time:Date.now(),count:(st.latest[k]?.count||0)+1}
}
const showExpected=k=>B[k].kind==='j'?ansText(k,B[k].a):B[k].a+(B[k].suffix?' '+B[k].suffix:'');
function feedback(k,v,reveal=false,fromTest=false){
 const q=B[k],ok=mark(k,v),miss=v==null||v==='',doubt=ok===null;
 const heading=doubt?'题面待核 · 不计分':reveal?'参考思路':miss?'这题还没答':ok?'答对了':'再看这一步';
 const detail=doubt?'':`<span>参考答案 &nbsp; <b>${esc(showExpected(k))}</b></span>`;
 const target='lesson/'+q.lesson+'/read',further=current[0]!=='lesson';
 return `<div role="status" class="feedback ${doubt||reveal||miss?'neutral':ok?'right':'miss'}"><div class="row between flexwrap"><strong>${icon(doubt||reveal?'hint':ok?'check':'alert',16)}${heading}</strong>${detail}</div><p>${esc(q.why)}</p>${q.advice&&!ok?`<p class="helpnote">${icon('pin',14)}${esc(q.advice)}</p>`:''}
 <div class="row flexwrap fbend">${further?link(target,'回到讲解'+go,'textbtn'):''}${q.pg?docLink(q.pg,true):''}${fromTest?'':act('retry/'+k,icon('again',15)+'再做一次','textbtn')}</div></div>`
}
let redoSet=new Set(),showSet=new Set();
function inlineChoice(k,v,final,inTest=false){
 const q=B[k],a=!!v;
 if(q.kind==='fill')return `<div class="fillbox"><label class="row"><input class="qfill" type="text" spellcheck="false" autocomplete="off" maxlength="72" aria-label="${k} 填入答案" placeholder="${q.exact?'按题设位数填写':'填写数字'}" value="${esc(v||'')}" ${final?'disabled':''} data-answer="${k}">${q.suffix?`<b>${esc(q.suffix)}</b>`:''}</label>${!final&&!inTest?act('send/'+k,'核对答案','btn sm primary'):''}</div>`;
 return `<div class="answers ${q.kind==='j'?'tf':''}">${Object.entries(q.opts).map(([letter,t])=>{
  const on=v===letter,cl=final&&q.a===letter?'correct':final&&on&&q.a!=='?'?'incorrect':on?'selected':'';
  return act((inTest?'paperpick/':'choose/')+k+'/'+letter,`<span class="letter">${q.kind==='j'?icon(letter==='A'?'check':'close',17):letter}</span><span>${esc(t)}</span>${cl==='correct'?icon('check',17):''}`,'answer '+cl,(final?'disabled ':'')+'aria-pressed="'+on+'"')
 }).join('')}</div>`
}
function qCard(k,hideTop=false,fromBank=false){
 const q=B[k],attempt=redoSet.has(k)?null:st.latest[k],reveal=showSet.has(k),done=!!attempt||reveal;
 return `<div data-question="${k}" id="q-${k}" class="qcard ${fromBank?'bankcard panel':''}" tabindex="-1">
 <div class="qtop"><span class="qname">${esc(problemName(k))}</span><span class="qtype">${qtype(k)}</span>${q.a==='?'?badge('讨论 · 不计分','amber'):''}${fromBank?link('lesson/'+q.lesson,esc(L[q.lesson].title)+go,'qref'):''}</div>
 <div class="qprompt">${esc(q.stem)}</div>${inlineChoice(k,attempt?.v,done)}
 ${done?feedback(k,attempt?.v,reveal):`<div class="row qhelp">${q.hint?act('hint/'+k,icon('hint',15)+'给个提示','textbtn'):''}${q.kind==='fill'||q.a==='?'?act('reveal/'+k,q.a==='?'?'看争议原因':'暂时不会，先看解法','textbtn'):''}</div>${q.hint?`<p class="qhint" hidden>${esc(q.hint)}</p>`:''}`}
 </div>`
}
function refreshQuestion(k,src){
 const card=src.closest('[data-question]');if(!card)return;
 const box=card.getBoundingClientRect(),old=src.getBoundingClientRect().top;
 card.outerHTML=qCard(k,false,card.classList.contains('bankcard'));
 const fresh=$('#q-'+k),fb=$('.feedback',fresh);
 if(!fb){
  const el=$('.qfill',fresh)||$('.answer',fresh);if(el)el.focus({preventScroll:true});
  if(fresh.getBoundingClientRect().top<78)fresh.scrollIntoView({block:'start'})
 }else{
  const bounds=fb.getBoundingClientRect();
  if(bounds.bottom>innerHeight-70)window.scrollBy(0,Math.min(bounds.bottom-innerHeight+90,Math.max(0,bounds.top-130)));
  fresh.focus({preventScroll:true})
 }
 const status=$('#inlinestats');if(status&&current[0]==='lesson')status.textContent=lessonScore(L[current[1]]);
 const info=$('#bankcount');if(info&&current[0]==='bank')info.textContent=bankStats(bankSet(current[1]).keys);
}
function inlineAction(name,k,val,bt){
 if(!B[k]||!bt.closest('[data-question]'))return;
 if(name==='hint'){const h=$('.qhint',bt.closest('.qcard'));if(h)h.hidden=!h.hidden;return}
 if(name==='reveal'){showSet.add(k);redoSet.add(k)}
 if(name==='retry'){redoSet.add(k);showSet.delete(k)}
 if(name==='choose'||name==='send'){
  const v=name==='send'?$('.qfill',bt.closest('.qcard')).value.trim():val;
  if(!v){toast('先填写你的答案。');$('.qfill',bt.closest('.qcard'))?.focus();return}
  showSet.delete(k);redoSet.delete(k);storeResponse(k,v);save()
 }
 refreshQuestion(k,bt)
}
function bankSet(tag='all'){
 const sets={all:['所有练习',allKeys],mid:['基础卷',fullMid()],daily:['专项练习',groupKeys(allKeys,'AB')],text:['教材考点变式',groupKeys(allKeys,'T')],fill:['手算填空',groupKeys(allKeys,'F')],guess:['预测题',groupKeys(allKeys,'P')],class:['随堂练习',groupKeys(allKeys,'C')],extra:['自编变式',groupKeys(allKeys,'Z')],quick:['九章热身',quickKeys],wrong:['待订正的题',wrongKeys()]};
 let tuple=sets[tag];
 if(/^ch[1-9]$/.test(tag)){const n=+tag.slice(2);tuple=[CH[n-1].title,byCh(n)]}
 if(/^t(?:1|2|3|4|5|6)$/.test(tag)){
  const n=+tag.slice(1),keys=groupKeys(allKeys.filter(k=>B[k].day===n),'T');tuple=['第 '+n+' 天 · 教材考点变式',keys]
 }
 if(tag.startsWith('l-')&&Object.hasOwn(L,tag.slice(2))){const l=L[tag.slice(2)];tuple=[l.title,l.keys]}
 if(/^d([1-9]|1[012])$/.test(tag)){const n=+tag.slice(1);tuple=['第 '+n+' 天短练',D.pick[n]]}
 const [title,keys]=Array.isArray(tuple)?tuple:sets.all;
 return {title,keys}
}
const qgroups=[['text','教材考点变式','习 2.2、3.2、4.2，按题号对照，自编条件与选项。','book'],['mid','基础卷','30 道单选、40 道判断，共 100 分，先练数据表示、运算和存储。','quiz'],['daily','专项练习','A 组 40 题、B 组 33 题。覆盖 CPU、流水线、总线等内容。','list'],['fill','手算填空','每讲一道。先在纸上算，填结果后再核对中间步骤。','pen'],['class','随堂练习','每讲一道选择题，快速检验学完后能不能换个场景用。','target'],['extra','自编变式','改变参数，检验对概念与公式的掌握。','again'],['guess','预测题','每讲开头的一小问。先做判断，再用实验验证。','hint'],['quick','九章热身','每章抽一个预测问题，看看哪些概念还不熟悉。','hint']];
const bankStats=ks=>`已答 ${countTried(ks)} / ${ks.filter(k=>B[k].a!=='?').length} · 答对 ${countRight(ks)}`;
function practice(){
 const wrong=wrongKeys().length;
 return `<div class="shell">${heading('练习与检测','练习中心','随练随看解析，也可整套作答，交卷后再核对。新增 44 道课堂小测、两套期末模拟。原 312 道练习继续保留。',link('bank/wrong',icon('again')+'错题回练 · '+wrong,'btn second'))}
 ${reviewEntry(true)}${examsPanel()}
 <section class="examgrid"><div class="deep"><div class="eyebrow">${icon('quiz')}客观题专项</div><h2>基础卷与综合卷</h2><p>每套 30 道单选、40 道判断。可以暂时离开，回来接着做。综合卷从现有练习选题。</p><div class="row flexwrap">${testsLink('mid',paperVerb('mid')+'基础卷','btn white') }${testsLink('mix',paperVerb('mix')+'综合卷','btn ghostwhite')}</div></div>
 <div class="focusbox panel"><div class="eyebrow">${icon('target')}教材对照</div><h2>按教材题号查</h2><p>先区分章节、例题和习题。翻到原页盖住答案做，卡住了再读提示或操作对应实验。</p>${asRow(link('focus','查题号和范围'+go,'btn light sm')+link('examples',icon('book',16)+'例题速查','btn second sm'),'flexwrap')}</div></section>
 ${rowTitle('','按来源练习',link('bank','看全部'+go,'textbtn'))}<div class="bankgroups">${qgroups.map(([tag,t,d,ic])=>link('bank/'+tag,`<div class="row between"><span>${icon(ic,20)}</span><b>${bankSet(tag).keys.length} 题</b></div><h3>${t}</h3><p>${d}</p>`,'panel lift groupcard')).join('')}</div>
 ${rowTitle('','章节自测',link('plan/13','附加手算题 · 第 13～14 天'+go,'textbtn'))}
 <div class="panel chaptertests">${CH.map(c=>{
 const n=c.num,id='ch'+n;return `<div class="testrow">${link('chapter/'+n,showIcon(n,17)+esc(c.title),'row') }<div class="row">${link('bank/ch'+n,'本章 '+byCh(n).length+' 题','textbtn') }${testsLink(id,paperVerb(id)+'自测 · '+chapterQuiz(n).length,'btn light sm')}</div></div>`
 }).join('')}</div>${extra('本项目为学生自编的非官方复习工具。基础卷和综合卷均供自测，不能据此推断正式考试题型。','footinfo')}</div>`
}
function bankPage(tag='all',cursor){
 const {title,keys}=bankSet(tag),pages=Math.ceil(keys.length/8)||1;
 let num=cursor&&keys.includes(cursor)?Math.floor(keys.indexOf(cursor)/8)+1:limit(parseInt(cursor)||1,1,pages);
 const subset=keys.slice((num-1)*8,num*8);
 const filters=filterNav('bank',tag,[['all','全部'],['wrong','错题'],...qgroups.map(([id,t])=>[id,t])]);
 const pagebuttons=pages===1?'':htmlBlock((num>1?link('bank/'+tag+'/'+(num-1),icon('left',16)+'上页','btn second sm'):'')+`<label>第 <select id="pagejump" aria-label="选择页码">${arr(pages).map(i=>`<option ${i+1===num?'selected':''} value="${i+1}">${i+1}</option>`).join('')}</select> / ${pages} 页</label>`+(num<pages?link('bank/'+tag+'/'+(num+1),'下页'+go,'btn second sm'):''),'pagebuttons row');
 return `<div class="shell readingwide">${crumbs(link('practice','练习中心'),'即时练习')}${heading('即时反馈 · '+keys.length+' 题',title,tag==='wrong'?'保留上次做错的题。选对后会移出错题本，本页下次打开时更新。':'点击选项立即核对。填空按题目给的单位填写，二进制和十六进制可以分组输入。',keys.length?act('fresh','本页重新做','btn light'):'' )}${filters}
 <div class="row between bankhead"><span class="muted fine" id="bankcount">${bankStats(keys)}</span>${pagebuttons.replace('id="pagejump"','data-pages="1"')}</div>
 <div id="bankitems">${subset.map(k=>qCard(k,false,true)).join('')||nothing('暂时没有错题','练习中答错的题会自动留在这里。',link('practice','去练习'+go,'btn primary'))}</div>
 <div class="row between footlinks">${link('practice',icon('left',16)+'回练习中心','textbtn') }${pagebuttons}</div></div>`
}


function paperDef(id){
 if(id==='mid')return {name:'基础自测卷',keys:fullMid(),weighted:true,desc:'自编单选 30 题，每题 2 分，判断 40 题，每题 1 分。共 100 分。'};
 if(id==='mix')return {name:'综合自测',keys:D.mix,weighted:true,desc:'覆盖九章，题号与基础卷不重复。单选 2 分，判断 1 分，共 100 分。'};
 if(/^ch[1-9]$/.test(id)){const n=+id.at(-1);return {name:nameUnit(n)+'自测 · '+CH[n-1].short,keys:chapterQuiz(n),desc:'每讲一题选择、一题手算。先独立完成，再集中看解析。'} }
 return null
}
function paperVerb(id){return st.attempts[id]?.finished?'查看':st.attempts[id]?'继续':''}
const points=(def,k)=>B[k].a==='?'?0:def.weighted&&B[k].kind==='s'?2:1;
const nAns=a=>Object.values(a.answers).filter(text=>text.trim()).length;
function paperScore(id,a){
 const def=paperDef(id);let total=0,score=0,ok=0,wrong=[],blank=[],unscored=[];
 for(const k of def.keys){const pt=points(def,k);total+=pt;if(!pt)unscored.push(k);else if(!a.answers[k]?.trim())blank.push(k);else if(mark(k,a.answers[k])){score+=pt;ok++}else wrong.push(k)}
 return {score,total,ok,wrong,blank,unscored}
}
const freshPaper=()=>({rev:2,i:0,answers:{},flags:{},started:Date.now(),finished:0});
let onlyErrors=false;
function paperPage(id){
 const def=paperDef(id);
 if(!def)return practice();
 const a=st.attempts[id]||(st.attempts[id]=freshPaper()),n=def.keys.length;viewQuiz=id;save();
 const i=a.i=limit(a.i,0,n-1),k=def.keys[i],q=B[k],v=a.answers[k]||'',done=!!a.finished,sc=paperScore(id,a);
 const nav=(j,lab,cl='light')=>act('pg/'+j,lab,'btn '+cl,j<0||j>=n?'disabled':'');
 const smallgrid=def.keys.map((key,j)=>{
  const isAnswered=!!a.answers[key]?.trim(),sty=done?(B[key].a==='?'?'pending':!isAnswered?'blank':mark(key,a.answers[key])?'right':'miss'):(isAnswered?'selected':'');
  return act('pg/'+j,j+1,'qn '+sty+(i===j?' current':'')+(a.flags[key]?' flagged':''),`aria-label="第 ${j+1} 题，${isAnswered?'已答':'未答'}${a.flags[key]?'，已标记':''}"`)
 }).join('');
 const summary=done?`<div class="scorepanel panel"><div><div class="eyebrow">本次得分</div><div class="tally">${sc.score} <small>/ ${sc.total}</small></div></div><div><h3>对 ${sc.ok} 题 &nbsp; 错 ${sc.wrong.length} 题 &nbsp; 漏答 ${sc.blank.length} 题</h3><p>${sc.unscored.length?'另有 '+sc.unscored.length+' 道讨论题未计入分数。':''}点题号看解析，练习记录只更新已作答的题。</p><div class="row flexwrap">${sc.wrong.length+sc.blank.length?act('nextmiss','下一道错题或漏题','btn light sm'):''}${act('restart','重新测验','btn second sm')}</div></div></div>`:'';
 const front=`<article class="panel testmain" id="testmain"><div class="row between"><span class="qname">第 ${i+1} / ${n} 题 &nbsp;·&nbsp; ${qtype(k)} &nbsp;·&nbsp; ${points(def,k)?points(def,k)+' 分':'讨论'}</span>${act('toggleflag',icon('flag',16)+(a.flags[k]?'已标记':'标记'),'textbtn '+(a.flags[k]?'flagged':''),'aria-pressed="'+!!a.flags[k]+'"')}</div>
 <div class="qprompt">${esc(q.stem)}</div>${inlineChoice(k,v,done,true)}${done?feedback(k,v,false,true):''}
 <div class="row between testnav">${nav(i-1,icon('left',16)+'上一题','second') }${i===n-1&&!done?act('handin','检查并交卷','btn primary'):i===n-1?nav(0,'回到第 1 题'):nav(i+1,'下一题'+go,'primary')}</div>
 <div class="muted fine">${esc(problemName(k))} · ${done?'本次答案已锁定':q.kind==='fill'?'可以分组输入，不要省略题目要求的前导零。':'选项会自动保存，提交前可以修改。'}</div></article>`;
 return `<div class="shell paperwrap">${crumbs(link('practice','练习中心'),done?'查看解析':'独立作答') }${heading(done?'已交卷':'整套练习',def.name,def.desc)}${summary}<div class="paperbody">${front}
 <aside class="panel answernav"><div class="row between"><h3>答题卡</h3><span class="muted fine" id="submitcount">已填 ${nAns(a)} / ${n}</span></div><div class="qnbox">${smallgrid}</div><p class="fine muted">${done?'绿为正确，红为答错，灰为漏答。':'有底色的已作答，角标表示标记。离开后可继续。'}</p>${!done?asRow(act('handin','交卷','btn primary sm')+act('blank','找未答题','textbtn'),'flexwrap'):link('report','看学习记录'+go,'textbtn')}</aside></div></div>`
}
function paperJump(i,scroll=true){
 const id=viewQuiz,a=st.attempts[id];if(!a)return;
 a.i=i;$('#main').innerHTML=paperPage(id);save();
 const elem=$('#testmain');if(scroll&&(elem.getBoundingClientRect().top<65||innerWidth<=880))elem.scrollIntoView({block:'start'})
}
function paperEnter(k,v){
 const a=st.attempts[viewQuiz];if(!a||a.finished)return;
 const def=paperDef(viewQuiz);if(!def.keys.includes(k))return;
 a.answers[k]=v.slice(0,72);save();$('#submitcount').textContent='已填 '+nAns(a)+' / '+def.keys.length;$('.qn.current').classList.toggle('selected',!!v.trim())
}
function paperOps(cmd,arg,letter,bt){
 const a=st.attempts[viewQuiz],def=paperDef(viewQuiz);if(!a||!def)return;
 const k=def.keys[a.i],n=def.keys.length;
 if(cmd==='paperpick'&&!a.finished){paperEnter(arg,letter);$$('.answer').forEach(e=>{const b=e===bt;e.classList.toggle('selected',b);e.setAttribute('aria-pressed',b)})}
 if(cmd==='pg')paperJump(+arg);
 if(cmd==='toggleflag'){a.flags[k]=!a.flags[k];paperJump(a.i,false)}
 if(cmd==='blank'||cmd==='nextmiss'){
  const hit=arr(n).map(j=>(a.i+1+j)%n).find(j=>{const k=def.keys[j];return cmd==='blank'?!a.answers[k]?.trim():mark(k,a.answers[k])===false});
  if(hit==null)toast('已答完所有题。');else paperJump(hit)
 }
 if(cmd==='handin')askModal('提交这次测验？',`共 ${n} 题，已答 ${nAns(a)} 题，未答 ${n-nAns(a)} 题，标记 ${Object.values(a.flags).filter(Boolean).length} 题。未答的计分题不得分，提交后可以逐题查看讲解。`,'yesgrade','交卷看解析');
 if(cmd==='yesgrade'&&!a.finished){
  closeOverlay();a.finished=Date.now();def.keys.forEach(key=>{if(a.answers[key]?.trim()){storeResponse(key,a.answers[key]);redoSet.delete(key);showSet.delete(key)}});a.i=0;
  save();paintRoute()
 }
 if(cmd==='restart')askModal('开始新一轮？','将替换这套测验的上次答卷，保留错题、学习进度和笔记。','yesrestart','重新开始');
 if(cmd==='yesrestart'){closeOverlay();st.attempts[viewQuiz]=freshPaper();save();paintRoute()}
}

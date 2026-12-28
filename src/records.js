// Saved answers retain their original IDs. The reader uses a new namespace for the second exercise.
const main=$('#main'),nameUnit=n=>'第 '+n+' 章',go=icon('right',16)
const asRow=(s,c='')=>'<div class="row '+c+'">'+s+'</div>'
const htmlBlock=(s,c='')=>`<div class="${c}">${s}</div>`
const badge=(s,cl='')=>`<span class="badge ${cl}">${s}</span>`
const h1=txt=>`<h1>${esc(txt)}</h1>`
const crumbs=(...nodes)=>`<nav class="crumbs" aria-label="当前位置">${nodes.join(icon('chev',14))}</nav>`
const modelKey=v=>'m'+v[0].split(' ')[1].replace('.','-')
const stepKey=(day,i)=>'r3step'+day+'-'+i
const freshPaper=()=>({rev:2,i:0,answers:{},flags:{},started:0,finished:0})
function heading(tag,title,lead,rest=''){
 return `<div class="heading"><div><div class="eyebrow">${tag}</div>${h1(title)}<p>${esc(lead)}</p></div>${rest}</div>`
}
const groupKeys=(list,letters)=>list.filter(k=>letters.includes(k[0])).sort();
const chapterQuiz=n=>units(n).flatMap(l=>[l.question,l.fill]);
const fullMid=()=>[...groupKeys(allKeys,'S'),...groupKeys(allKeys,'J')];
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
function paperDef(id){
 if(id==='mid')return {name:'基础自测卷',keys:fullMid(),weighted:true,desc:'自编单选 30 题，每题 2 分，判断 40 题，每题 1 分。共 100 分。'};
 if(id==='mix')return {name:'综合自测',keys:D.mix,weighted:true,desc:'覆盖九章，题号与基础卷不重复。单选 2 分，判断 1 分，共 100 分。'};
 if(/^ch[1-9]$/.test(id)){const n=+id.at(-1);return {name:nameUnit(n)+'自测 · '+CH[n-1].short,keys:chapterQuiz(n),desc:'每讲一题选择、一题手算。先独立完成，再集中看解析。'} }
 return null
}
const studyCards = D.guide, guidesByCode = Object.fromEntries(studyCards.map((g,i)=>[g.code,{...g,number:i+1}]));
const guideUrl=k=>'guide/'+k[0]+'/mark'+k;
const guideLink=(k,title,style='textbtn')=>link(guideUrl(k),esc(title||guidesByCode[k].title),style);
const guideCorrect=g=>st.choices['focusQ'+g.code]===g.ans+1;
const guideRetry=g=>st.choices['focusR'+g.code] || (st.choices['focusQ'+g.code] && !guideCorrect(g));
const guideProgress=()=>[studyCards.filter(guideCorrect).length,studyCards.filter(guideRetry).length];
const guideNumber=g=>pad(guidesByCode[g.code].number);
const guideModel=v=>studyCards.find(g=>g.models?.includes(v[0].split(' ')[1]));
const guideTable=rows=>`<div class="coach-scroll"><table class="coach-table">${rows.map((r,j)=>'<tr>'+r.map(x=>j?'<td>'+esc(x)+'</td>':'<th scope="col">'+esc(x)+'</th>').join('')+'</tr>').join('')}</table></div>`;
const examKinds=['单选','判断','计算','应用','综合'],examCounts=[10,10,6,2,2],examWorth=[2,2,5,5,10],examFirst=[1,11,21,27,29];
const distBar=()=>`<div class="distbar" aria-label="单选二十分，判断二十分，计算三十分，应用十分，综合二十分">${examKinds.map((x,i)=>`<div><span>${x}</span><b>${examCounts[i]*examWorth[i]}<small> 分</small></b><small>${examCounts[i]} 题 × ${examWorth[i]}</small></div>`).join('')}</div>`;
const finalPapers=D.finals;
const finalRound=id=>st.choices['examRound'+id]||1;
const examCell=(id,k)=>{const c=st.choices['exam'+id+k];return c?.r===finalRound(id)?c.v:undefined};
function setExamCell(id,k,v){st.choices['exam'+id+k]={r:finalRound(id),v};save()}
function acceptRevisionState(out,input){
 const m=input?.choices||{};
 for(const g of studyCards){
   const k='focusQ'+g.code,r='focusR'+g.code;
   if([1,2,3,4].includes(m[k]))out.choices[k]=m[k];
   if(m[r]===true)out.choices[r]=true
 }
 for(const [key,value] of Object.entries(m)){
   if(/^(?:r2)?step([1-9]|1[0-5])-[0-3]$/.test(key)&&value===true)out.choices[key]=true;
 }
 for(const id of ['A','B']){
   const round='examRound'+id;
   if(Number.isSafeInteger(m[round])&&m[round]>1)out.choices[round]=m[round];
   const r=out.choices[round]||1, paper=finalPapers[id];
   function keep(k,test){
     const key='exam'+id+k,c=m[key];
     if(c&&c.r===r&&test(c.v))out.choices[key]={r,v:c.v}
   }
   const good=(v,i)=>Number.isInteger(v)&&v>=0&&v<paper.obj[i].opts.length;
   const validText=v=>typeof v==='string'&&v.length<=900;
   paper.obj.forEach((_,i)=>keep('q'+i,v=>good(v,i)));
   paper.free.forEach(({rub},i)=>{
     keep('w'+i,validText);
     keep('p'+i,v=>Number.isInteger(v)&&v>=0&&v<(1<<rub.length))
   });
   keep('locked',v=>Array.isArray(v)&&v.length===30&&v.every((x,i)=>i<20?x===null||good(x,i):validText(x)));
 }
}
function examValues(id){
 return examCell(id,'locked')||arr(30).map(i=>i<20?examCell(id,'q'+i)??null:examCell(id,'w'+(i-20))||'')
}
const attempted=(v,i)=>i<20?v!==null:!!v.trim();
function examGrade(id){
 const p=finalPapers[id],answers=examValues(id),objective=p.obj.reduce((s,q,i)=>s+(answers[i]===q.ans?2:0),0);
 const scores=p.free.map((q,i)=>{
  const flags=examCell(id,'p'+i);
  return flags==null?null:q.rub.reduce((s,[pts],j)=>s+((flags>>j)&1?pts:0),0)
 });
 const done=scores.filter(s=>s!==null).length,written=scores.reduce((a,b)=>a+(b||0),0);
 return {objective,scores,done,written,total:objective+written}
}
function examStatus(id){
 if(!examCell(id,'locked')){const a=examValues(id).filter(attempted).length;return a?'已填 '+a+' / 30':'未开始'}
 const g=examGrade(id);
 return g.done===10?'已核分 '+g.total+' / 100':'客观题 '+g.objective+' / 40，待自评 '+(10-g.done)+' 题'
}
function examLink(id,style='btn primary sm'){
 return link(mockPath(id),(examCell(id,'locked')?'查看':examValues(id).some(attempted)?'继续':'打开')+'模拟 '+id+go,style)
}
function examsPanel(){
 return `<div class="mock-grid">${['A','B'].map((id,i)=>`<article class="panel mock-teaser"><div class="row between"><b>期末模拟 ${id}</b><small>30 题 · 100 分</small></div><p>${i?'侧重换条件、画数据流和设计屏蔽字。':'侧重逐步计算、寻址与存储访问。'}</p><div class="row between flexwrap"><span>${examStatus(id)}</span>${examLink(id)}</div></article>`).join('')}</div>`
}
function mockHome(){return '<div class="shell"><h1>期末模拟</h1><p>单选 20 分，判断 20 分，计算 30 分，应用 10 分，综合 20 分。大题写清过程，交卷后可以按步骤自评。</p>'+examsPanel()+'</div>'}
function examSummary(id){
 const grade=examGrade(id),p=finalPapers[id],answers=examValues(id),status=examCell(id,'locked');
 if(!status)return `<p class="vx-status">已填 <strong data-vfilled>${answers.filter(attempted).length}</strong> / 30　·　答在纸上的大题可以留空。切换题型时保留填写内容。</p>`;
 return `<div class="vx-results" id="vx-results" aria-live="polite"><div><small>客观题</small><b>${grade.objective} / 40</b></div><div><small>大题 · 已核 ${grade.done} / 10</small><b>${grade.written} / 60</b></div><div><small>${grade.done===10?'总分':'尚有 '+(10-grade.done)+' 题未核'}</small><b>${grade.done===10?grade.total+' / 100':'待自评'}</b></div></div>`
}
function examReview(id){
 const grade=examGrade(id),p=finalPapers[id],a=examValues(id);
 const wrong=p.obj.flatMap((q,i)=>q.ans!==a[i]?[q.g]:[]);
 const low=p.free.flatMap((q,i)=>grade.scores[i]!==null && grade.scores[i]<q.points?q.tags:[]);
 const topics=[...new Set([...wrong,...low])];
 return `<section class="panel vx-rundown"><h2>逐题订正</h2><p>${grade.done<10?'先点下方待核的题，按自己写出的步骤勾选得分。只有十道大题全部核过，才会显示总分。':'自评完成。点击题号可回看解析或调整过程分。'}</p>
 ${examKinds.map((t,i)=>`<div class="vx-jumps"><b>${t}</b><div>${arr(examCounts[i]).map(j=>{
  const n=examFirst[i]+j,free=n>20,marks=free?grade.scores[n-21]:null;
  const label=free?(marks==null?'待核':marks+'分'):(a[n-1]===p.obj[n-1].ans?'对':a[n-1]===null?'未答':'错');
  const state=free?(marks==null?'wait':marks<p.free[n-21].points?'miss':'yes'):(label==='对'?'yes':'miss');
  return link('exam/'+id+'/q'+n,n+' '+label,'vx-jump '+state)
 }).join('')}</div></div>`).join('')}
 ${topics.length?`<h3>先补这些课堂重点</h3><div class="dashlist">${topics.map(k=>guideLink(k,undefined,'pillink')).join('')}</div>`:''}
 <div class="row between flexwrap">${link('exam','两套模拟','textbtn')}${act('vxreset/'+id,'重做本卷','btn second sm')}</div></section>`
}
const examMarkText=(q,i)=>q.opts.length===2?q.opts[i]:'ABCD'[i];
function examQuestion(id,n){
 const p=finalPapers[id],a=examValues(id),locked=!!examCell(id,'locked'),v=a[n-1];
 const num=`<span class="vnum">${pad(n)}</span>`;
 let contents;
 if(n<21){
  const q=p.obj[n-1],ok=q.ans===v;
  contents=`<div class="vx-stem">${num}<h3>${esc(q.stem)}</h3></div>
    <div class="vx-opts ${n>10?'tf':''}">${q.opts.map((o,i)=>act('vxpick/'+n+'/'+i,(n<=10?'<b>'+'ABCD'[i]+'</b>':'')+esc(o),'voption '+(locked?(i===q.ans?'isright':v===i?'iswrong':''):''),
    'aria-pressed="'+(v===i)+'" '+(locked?'disabled':''))).join('')}</div>
    ${locked?`<div class="vanswer ${ok?'':'miss'}"><b>${v==null?'未答':'你选了 '+examMarkText(q,v)}　·　正确答案 ${examMarkText(q,q.ans)}</b><p>${esc(q.why)}</p>${guideLink(q.g,'回看讲解 →')}</div>`:''}`;
 }else{
  const i=n-21,q=p.free[i],mask=examCell(id,'p'+i),score=examGrade(id).scores[i];
  contents=`<div class="vx-stem">${num}<h3>${esc(q.title)} <small>${q.points} 分</small></h3></div><p>${esc(q.stem)}</p>${!locked?`<label class="vwrite">过程与答案 · 也可在纸上完成<textarea data-work="${i}" maxlength="900" rows="4" placeholder="先列式，再代值，写清最后结果和单位。">${esc(v)}</textarea></label>`:
   `${v.trim()?'<div class="vx-mine"><small>你的作答</small><p>'+esc(v)+'</p></div>':''}
   <div class="vx-rub"><div class="row between flexwrap"><b>勾选你写对的步骤</b><strong data-score="${i}">${score===null?'待核分':score+' / '+q.points+' 分'}</strong></div>
   ${q.rub.map(([points,line],j)=>`<label><input type="checkbox" data-rub="${i}" value="${j}" ${(mask>>j)&1?'checked':''}><span>${esc(line)}</span><b>${points} 分</b></label>`).join('')}
   <div class="row between flexwrap">${act('vxzero/'+i,'本题计 0 分','textbtn')}${q.tags.map(k=>guideLink(k,guidesByCode[k].where+' →')).join('')}</div></div>`}`
 }
 return `<article class="panel vx-question" id="vxq${n}">${contents}</article>`
}
function examPage(id,part){
 if(!id)return mockHome();
 const submitted=!!examCell(id,'locked'), jump=Number(/^q(\d+)$/.exec(part||'')?.[1]||0);
 let slot=jump?examFirst.filter(k=>k<=jump).length:(!part?0:+String(part).replace('part',''));
 if(!slot||slot>5)slot=part==='score'&&submitted?0:(!part&&submitted)?0:1;
 const i=slot-1,path='exam/'+id+'/',top=link('exam','期末模拟');
 const bar=`<nav class="vx-nav" aria-label="按题型导航">${examKinds.map((t,j)=>link(path+'part'+(j+1),t+'<small>'+examCounts[j]+' × '+examWorth[j]+'</small>','vx-tab '+(i===j?'on':''))).join('')}${submitted?link(path+'score','成绩','vx-tab '+(slot===0?'on':'')):act('vxsubmit/'+id,'交卷','vx-tab send')}</nav>`;
 return `<div class="shell readingwide coach vx-paper">${crumbs(link('practice','练习记录'),top,id+' 卷')}<div class="row between flexwrap vx-title">${h1('期末模拟 '+id)}${badge(submitted?'已交卷 · 核对步骤':'闭卷答题 · 100 分')}</div>
 ${examSummary(id)}${bar}
 ${slot===0?examReview(id):`<div class="row between flexwrap vx-section"><h2>${examKinds[i]}题</h2><span>共 ${examCounts[i]} 题　每题 ${examWorth[i]} 分</span></div>
 ${arr(examCounts[i]).map(j=>examQuestion(id,examFirst[i]+j)).join('')}
 <div class="row between flexwrap vx-bottom">${slot===1?link('exam','返回两套卷','textbtn'):link(path+'part'+i,'上一部分','textbtn')}
 ${slot<5?link(path+'part'+(slot+1),'下一部分 · '+examKinds[slot]+go,'btn primary'):submitted?link(path+'score','查看成绩'+go,'btn primary'):act('vxsubmit/'+id,'交卷并核对','btn primary')}</div>`}</div>`
}
function updateExamFill(id){const t=$('[data-vfilled]');if(t)t.textContent=examValues(id).filter(attempted).length}
function scoreRubric(id,i,mask){
 if(!examCell(id,'locked'))return;
 setExamCell(id,'p'+i,mask);
 const q=finalPapers[id].free[i];
 $$('[data-rub="'+i+'"]').forEach(x=>x.checked=!!(mask&(1<<Number(x.value))));
 $('[data-score="'+i+'"]').textContent=examGrade(id).scores[i]+' / '+q.points+' 分';
 $('#vx-results').outerHTML=examSummary(id);
}
function examAct(action,k,v,el){
 const id=current[1];if(!['A','B'].includes(id)||current[0]!=='exam')return;
 if(action==='vxzero')return scoreRubric(id,+k,0);
 if(action==='vxreset')return askModal('重做模拟 '+id+'？','将清空本卷的本轮答案和自评分。另一套、课堂小测和原练习记录不变。','vxrestart/'+id,'重做本卷');
 if(action==='vxrestart'){
  if(id!==k)return;
  for(const field of Object.keys(st.choices))if(field.startsWith('exam'+id))delete st.choices[field];
  st.choices['examRound'+id]=Math.max(Date.now(),finalRound(id)+1);save();closeOverlay();
  location.hash='exam/'+id+'/part1';return
 }
 if(examCell(id,'locked'))return;
 if(action==='vxpick'){
  setExamCell(id,'q'+(+k-1),+v);
  $$('.voption',el.closest('.vx-question')).forEach(b=>b.setAttribute('aria-pressed',String(el===b)));updateExamFill(id);return
 }
 if(action==='vxsubmit'){
   const a=examValues(id),missing=a.slice(0,20).flatMap((v,i)=>v===null?[i+1]:[]);
   return askModal('交模拟 '+id+' 卷？',(missing.length?'客观题还没填第 '+missing.join('、')+' 题，未选项计 0 分。':'20 道客观题已全部填写。')+'大题可在纸上作答，交卷后答案锁定，再逐项自评。','vxlock/'+id,'确认交卷')
 }
 if(action==='vxlock'&&id===k){
   setExamCell(id,'locked',examValues(id));closeOverlay();location.hash='exam/'+id+'/score'
 }
}
document.addEventListener('input',e=>{
 const field=e.target;
 if(field.dataset.ea){field.removeAttribute('aria-invalid');const t=$('#vaddress .vresult');if(t)t.textContent=''}
 if(field.dataset.work==null||current[0]!=='exam'||examCell(current[1],'locked'))return;
 setExamCell(current[1],'w'+field.dataset.work,field.value.slice(0,900));updateExamFill(current[1]);
});
document.addEventListener('change',e=>{
 const field=e.target;
 if(field.dataset.rub==null||current[0]!=='exam')return;
 const i=+field.dataset.rub,id=current[1];
 if(!examCell(id,'locked'))return;
 const flag=1<<Number(field.value),mask=examCell(id,'p'+i)||0;
 scoreRubric(id,i,field.checked?mask|flag:mask&~flag);
});
/* A submitted paper has its own review screen. Unfinished papers resume at
   the first open answer, with a direct link even after changing device. */
function mockPath(id) {
 if(examCell(id,'locked'))return 'exam/'+id+'/score';
 const a=examValues(id),n=a.findIndex((v,i)=>!attempted(v,i));
 return 'exam/'+id+'/'+(n<0?'part5':n===0?'part1':'q'+(n+1))
}
function reviewBackupNote(x){
 const done=studyCards.filter(g=>[1,2,3].includes(x.choices['focusQ'+g.code])).length;
 const exams=['A','B'].filter(id=>Object.keys(x.choices).some(k=>k.startsWith('exam'+id))).length;
 return done||exams?'另有 '+done+' 道课堂小测和 '+exams+' 套模拟记录。':''
}

function safeState(src){
 if(!src||src.edition!=="HUEL-CO-1"||src.version!==1||!src.done||!src.latest||!src.attempts)throw Error('需要版本 1 的课堂备份文件。');
 const x=initial(),time=v=>Number.isSafeInteger(v)&&v>0?v:0;
 if(ALL.some(l=>l.id===src.last))x.last=src.last;
 const resume=src.choices?.resume;
 if(typeof resume==='string' && /^(?:test\/(?:mid|mix|ch[1-9])|bank\/[A-Za-z0-9-]{1,32}\/[A-Z]\d{2})$/.test(resume))x.choices.resume=resume;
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
 acceptRevisionState(x,src);
 if(D.private)COArchive.accept(x,src);
 const choices=src.choices||{};
 for(const {code,ex} of studyCards){
  if(typeof choices['readDone'+code]==='boolean')x.choices['readDone'+code]=choices['readDone'+code];
  const val=choices['readQ'+code];
  if(ex.opts ? [1,2,3].includes(val) : typeof val==='string'&&val.trim()&&val.length<=60)x.choices['readQ'+code]=val;
  const note=choices['readNote'+code];if(typeof note==='string'&&note.trim())x.choices['readNote'+code]=note.slice(0,2400);
 }
 if(studyCards.some(g=>g.code===choices.readLast))x.choices.readLast=choices.readLast;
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
let backupPreview=null,backupSnapshot=null;
function exportState(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(safeState(st),null,2)],{type:'application/json'}));
 a.download='HUEL-CO-进度_'+new Date().toLocaleDateString('sv-SE')+'.json';a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
async function stageImport(file){
 if(!file)return;
 try{if(file.size>2500000)throw Error('文件太大。请使用课堂导出的 JSON。');
 backupPreview=backupSnapshot=null;
 let raw=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
 let note='';
 if(raw?.format==='huel-co-sealed-v1'){
  if(!D.private)throw Error('private');
  backupSnapshot=await syncApp.openBackup(raw);
  raw=COModel.read(backupSnapshot);
  note='已验证这份个人加密备份。将按每条记录的修改顺序合并，重复导入不增加次数。';
 }else{
  const external=D.private&&COArchive.legacy(raw);
  if(external){raw=external;note='识别到桌面原题备份。已有的原题作答和草稿会保留，只补充当前档案里缺少的记录。'}
 }
 // The personal, original-question edition predates the edition field. It shares all
 // The legacy 38 lessons, the P/C/F/Z tasks and chapter tests. Its other IDs refer to different questions.
 if(raw && raw.version===1 && raw.edition===undefined && ['done','visited','notes','saved','choices','labs','latest','attempts'].every(k=>raw[k] && typeof raw[k]==='object' && !Array.isArray(raw[k]))){
  const old=Object.keys(raw.latest).length;
  raw.latest=Object.fromEntries(Object.entries(raw.latest).filter(([k])=>/^[PCFZ]\d{2}$/.test(k)));
  const papers=Object.keys(raw.attempts).filter(k=>k==='mix'||k==='mid').length;
  delete raw.attempts.mix;delete raw.attempts.mid;raw.edition='HUEL-CO-1';
  note='识别到个人原题版备份。因题目不同，跳过 '+(old-Object.keys(raw.latest).length)+' 道原题作答和 '+papers+' 份整卷记录。原文件不会改变。';
 }
 backupPreview=safeState(raw);
 const x=backupPreview;
 const hint=reviewBackupNote(x)+'新课文练习已作答 '+studyCards.filter(g=>x.choices['readQ'+g.code]).length+' 道。';
 if(D.private)askModal('合并课堂记录？',note+hint+' 已有原题记录 '+COArchive.count(x)+' 条。确认后会同步到配对设备。','doimport','合并并同步');
 else askModal('恢复这份课堂备份？',hint+' 备份将替换此浏览器的本地记录，建议先导出当前记录。','doimport','恢复记录');
 }catch(e){toast('无法导入，请核对备份文件、版本和配对账号。')}
}
const dialog=$('#overlay');
function closeOverlay(){if(dialog.open)dialog.close();document.body.classList.remove('inmodal')}
function modal(title,body,cl=''){
 dialog.className=cl;dialog.innerHTML=`<div class="modalhead"><h2 id="dialogtitle">${esc(title)}</h2>${icoBtn('close','close','关闭')}</div><div class="modalbody">${body}</div>`;if(!dialog.open)dialog.showModal();document.body.classList.add('inmodal');dialog.scrollTop=0
}
function askModal(title,desc,action,positive){
 modal(title,`<p>${esc(desc)}</p><div class="row modalactions">${act('close','取消','btn second') }${act(action,esc(positive),'btn primary')}</div>`,'confirm')
}

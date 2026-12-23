/* Classroom revision. Numbers on the cards are study IDs, not section numbers. */
const studyCards = D.guide, guidesByCode = Object.fromEntries(studyCards.map((g,i)=>[g.code,{...g,number:i+1}]));
const guideUrl=k=>'guide/'+k[0]+'/mark'+k;
const guideLink=(k,title,style='textbtn')=>link(guideUrl(k),esc(title||guidesByCode[k].title),style);
const guideCorrect=g=>st.choices['focusQ'+g.code]===g.ans+1;
const guideRetry=g=>st.choices['focusR'+g.code] || (st.choices['focusQ'+g.code] && !guideCorrect(g));
const guideProgress=()=>[studyCards.filter(guideCorrect).length,studyCards.filter(guideRetry).length];
const guideNumber=g=>pad(guidesByCode[g.code].number);
const guideModel=v=>studyCards.find(g=>g.models?.includes(v[0].split(' ')[1]));
const guideTable=rows=>`<div class="coach-scroll"><table class="coach-table">${rows.map((r,j)=>'<tr>'+r.map(x=>j?'<td>'+esc(x)+'</td>':'<th scope="col">'+esc(x)+'</th>').join('')+'</tr>').join('')}</table></div>`;
function classLinks(rows,full=false) {
 if(!rows.length)return '';
 return `<div class="classlinks"><strong>${icon('target',15)}课堂重点</strong>${rows.map(g=>guideLink(g.code,full?g.title:g.where,'pillink')).join('')}</div>`
}
const examKinds=['单选','判断','计算','应用','综合'],examCounts=[10,10,6,2,2],examWorth=[2,2,5,5,10],examFirst=[1,11,21,27,29];
const distBar=()=>`<div class="distbar" aria-label="单选二十分，判断二十分，计算三十分，应用十分，综合二十分">${examKinds.map((x,i)=>`<div><span>${x}</span><b>${examCounts[i]*examWorth[i]}<small> 分</small></b><small>${examCounts[i]} 题 × ${examWorth[i]}</small></div>`).join('')}</div>`;
function reviewEntry(brief=false){
 const [count,retry]=guideProgress();
 return `<div class="routebox panel ${brief?'compact':''}"><div><div class="eyebrow">12 月 23 日校订　/　九章教材定位</div><h2>${brief?'课堂重点与考前自测':'跟着课堂划重点'}</h2><p>${brief?'课堂小测答对 '+count+' / '+studyCards.length+'，另有 '+retry+' 项待回做。':'44 个重点，15 道点名例题。计算、应用和综合共 60 分，练习时把中间过程写出来。'}</p>
 <div class="row flexwrap">${link('guide',icon('target',16)+'看课堂重点','btn primary sm')}${link('exam',icon('pen',16)+'期末模拟 A / B','btn second sm')}${link('sprint','7 天冲刺'+go,'textbtn')}</div>${reviewResume()}</div>${brief?link('guide/retry','待回做 '+retry+go,'textbtn'):distBar()}</div>`
}
function sprintPage(){
 return `<div class="shell readingwide coach">${crumbs(link('plan','15 天计划'),'7 天冲刺')}${heading('每天 180 分钟，按剩余时间选用','7 天冲刺','先做一遍纸笔题，再展开讲解。下方编号为复习卡顺序，每道小测和课堂重点共用进度。练习时长由自己掌握。',link('guide','全部重点'+go,'btn light sm'))}
 ${D.sprint.map(([title,body,items],i)=>{
   const got=items.filter(k=>guideCorrect(guidesByCode[k])).length,tag=i===5?'A':'B';
   return `<section class="panel dashday"><div class="row between flexwrap"><h2><span>${pad(i+1)}</span>${esc(title)}</h2><small>${items.length?'答对 '+got+' / '+items.length:examStatus(tag)}</small></div><p>${esc(body)}</p>
   <div class="dashlist">${items.length?items.map(k=>{const g=guidesByCode[k];return guideLink(k,(guideCorrect(g)?'✓ ':guideNumber(g)+' ')+g.title,'pillink')}).join(''):link('exam/'+tag,'模拟 '+tag+go,'btn primary sm')+link('guide/retry','回做清单','btn second sm')}</div></section>`
 }).join('')}</div>`
}
function guideTest(g){
 const value=st.choices['focusQ'+g.code],pick=value===4?null:value,ok=guideCorrect(g),star=st.choices['focusR'+g.code];
 return `<div class="coach-try" data-check="${g.code}"><div class="row between flexwrap"><b>合书小测</b>${act('vstar/'+g.code,star?'已加入回做 · 移除':'加入回做','textbtn','aria-pressed="'+!!star+'"')}</div><p>${esc(g.ask)}</p>
 <div class="coach-options">${g.opts.map((o,i)=>act('vpick/'+g.code+'/'+(i+1),'<b>'+'ABC'[i]+'</b>'+esc(o),'voption '+(pick?(g.ans===i?'isright':pick===i+1?'iswrong':''):''),'aria-pressed="'+(pick===i+1)+'"')).join('')}</div>
 <div role="status">${pick?`<p class="vanswer ${ok?'':'miss'}"><b>${ok?'答对了':'选了 '+'ABC'[pick-1]+'，应选 '+'ABC'[g.ans]}</b>　${esc(g.reason)} ${act('vagain/'+g.code,'再做一次','textbtn')}</p>`:''}</div></div>`
}
function guideExtras(g){
 const others={14:[11,'CPU 时间公式'],33:[67,'原码算法'],46:[116,'式（4-2）'],62:[200,'图 6.14'],93:[336,'续图解']}[g.code];
 return `<div class="coach-resources">${docLink(g.pg,true)}${others?'<span>'+esc(others[1])+' '+docLink(String(others[0]),true)+'</span>':''}${link('lesson/'+g.lesson+'/read','从概念学起','textbtn')}${g.models?g.models.map(n=>{const m=D.models.find(x=>x[0]==='例 '+n);return link(bookRoute(m),'实验 '+n+go,'textbtn')}).join(''):link('lab/'+g.lesson,'相关实验'+go,'textbtn')}</div>`
}
function guideCard(g){
 let svg='';
 const cuts={'45':[10,7,5],'49':[8,4,7]}[g.code];
 if(cuts)svg=`<div class="addr-cut">${cuts.map((n,i)=>`<div style="flex:${n}">${['标记',g.code==='45'?'行号':'组号',g.code==='45'?'字节偏移':'字偏移'][i]}<b>${n} 位</b></div>`).join('')}</div>`;
 const tool=({'53':addressDrill,'62':instructionDrill,'92':maskDrill})[g.code];
 const pg=g.pg.replace('-','～');
 return `<details class="coach-card" id="mark${g.code}"><summary><span class="vnum">${guideNumber(g)}</span><span><small>${esc(g.where)}</small><b>${esc(g.title)}</b></span><span class="vpage">书 ${pg} 页<i>${guideFlag(g)}</i></span>${icon('down',16)}</summary>
 <div class="coach-body">${guideExtras(g)}<p class="vlead">${esc(g.lead)}</p><h3>先在纸上做</h3><p>${esc(g.question)}</p>
 ${tool?tool():''}
 <details class="vsolve"><summary>${icon('pen',16)} 展开分步讲解 ${icon('down',15)}</summary><div><ol>${g.steps.map(x=>'<li>'+esc(x)+'</li>').join('')}</ol>${svg}${g.table?guideTable(g.table):''}</div></details>
 ${guideTest(g)}
 <div class="row between flexwrap vcardfoot">${link('plan/'+L[g.lesson].day,'第 '+L[g.lesson].day+' 天任务','textbtn')}${studyCards[+guideNumber(g)]?guideLink(studyCards[+guideNumber(g)].code,'下一项 · '+studyCards[+guideNumber(g)].where+' →') :link('exam','开始期末模拟'+go,'textbtn')}</div></div></details>`
}
const guideFlag=g=>guideRetry(g)?'待回做':guideCorrect(g)?'已答对':'';
function guideStats(){
 const [count,retry]=guideProgress();
 return `<div class="coach-stats" id="vstats"><b>小测答对 ${count} / 44</b>${progress(count,44)}${link('guide/retry','待回做 '+retry+go,'textbtn')}</div>`
}
function guidePage(tag){
 const group=studyCards.filter(g=>!tag || (tag==='retry'?guideRetry(g):tag==='new'?!st.choices['focusQ'+g.code]:g.ch===+tag));
 const sections=CH.map(c=>{
  const rows=group.filter(g=>g.ch===c.num);
  if(!rows.length)return '';
  return `<section class="panel coach-ch"><div class="row between flexwrap"><h2>${showIcon(c.num,20)}第 ${c.num} 章 · ${esc(c.short)}</h2>${link('focus/'+c.num,'范围与习题'+go,'textbtn')}</div><p>${esc(D.scopeNotes[c.num-1][4])}</p>${rows.map(guideCard).join('')}</section>`
 }).join('');
 return `<div class="shell readingwide coach">${crumbs(link('home','课程'),'课堂重点')}${heading('12 月 23 日校订　/　按教材顺序','课堂划重点','按老师翻书顺序复习。彩色序号是复习卡编号，右侧是正文页码。每项都能先做题、展开步骤，再用一道小测验收。',link('exam','按题型模拟'+go,'btn primary sm'))}
 <div class="panel coach-plan">${guideStats()}<div class="row flexwrap">${link('sprint','7 天冲刺','textbtn')}${link('plan/1','15 天计划','textbtn')}${link('examples/priority','15 道点名例题','textbtn')}${link('focus','不讲范围与习题','textbtn')}${act('book','选择教材 PDF','textbtn')}</div><p>保留 4.2 基础概念，排除 4.2.4。第 7 章只看 7.1，第 9 章在 9.5.2 前停止。习 6.2（13）单独练，不展开整节微程序设计。</p></div>
 ${filterNav('guide',tag,[['','全部'],...CH.map(c=>[c.num,'第 '+c.num+' 章']),['new','未做'],['retry','待回做']])}
 ${sections||nothing('这里暂时没有题目','小测答错或点“加入回做”时会记入回做清单。',link('guide','返回课堂重点'+go,'btn primary'))}
 </div>`
}

/* Three compact drills at the exact textbook or slide reference. */
function addressDrill(){
 const rows=guidesByCode['53'].table.slice(1);
 return `<div class="coach-tool" id="vaddress"><b>课件第 61 张　/　自己填表</b>
 <div class="vregs"><span>PC <b>1000</b></span><span>R <b>2000</b></span><span>D <b>100</b></span></div>
 <div class="vram">${[[100,200],[200,500],[500,800],[1100,100],[1102,350],[2100,200]].map(([a,v])=>`<span data-memory="${a}">M[${a}]<b>${v}</b></span>`).join('')}</div>
 <p class="muted">每行先算有效地址，再写最终取数。立即数的 EA 无须填写。点行名可查看经过的存储单元。</p>
 <div class="vfill"><b>模式 X</b><b>EA</b><b>操作数</b>${rows.map(([x,t],i)=>`${act('vpath/'+i,x+' · '+t,'textbtn') }${i?`<input inputmode="numeric" maxlength="6" data-ea="${i}a" aria-label="${t}有效地址">`:'<span>—</span>'}<input inputmode="numeric" maxlength="6" data-ea="${i}b" aria-label="${t}操作数">`).join('')}</div>
 <div class="row flexwrap">${act('vaddress','核对 11 个空','btn light sm')}${act('vclear','重新填写','textbtn')}</div><p role="status" class="vresult"></p></div>`
}
function checkAddress(action,arg){
 const box=$('#vaddress'), rows=guidesByCode['53'].table.slice(1),status=$('.vresult',box);
 const path=[[],[100],[100,200],[1100],[2100],[2100,200]][arg];
 $$('[data-memory]',box).forEach(el=>el.classList.toggle('on',action==='vpath' && path.includes(+el.dataset.memory)));
 if(action==='vpath'){
  status.textContent=['直接取 D，主存不参与。','到 M[100] 取数。','先在 M[100] 取地址，再到 M[200] 取数。','先算 PC＋D，再到 M[1100]。','先算 R＋D，再到 M[2100]。','R＋D 指向 2100。读这一格得 EA，再读 M[200]。'][arg];return;
 }
 let correct=0,first=null;
 for(const f of $$('[data-ea]',box)){
   const [i,col]=f.dataset.ea,expect=rows[i][col==='a'?2:3];
   if(action==='vclear'){f.value='';f.removeAttribute('aria-invalid');continue}
   const v=f.value.normalize('NFKC').trim(),ok=/^\d+$/.test(v)&&Number(v)===Number(expect);
   f.setAttribute('aria-invalid',String(!ok));
   if(ok)correct++;else first??=f.getAttribute('aria-label');
 }
 status.textContent=action==='vclear'?'已清空本次填表。':'答对 '+correct+' / 11。'+(first?'先检查「'+first+'」。':'六种寻址都算对了。');
}
const cpuPath={
 lw:['R[rs] → X','X ＋ 符号扩展立即数 → Z','Z → AR','M[AR] → DR','DR → R[rt]'],
 sw:['R[rs] → X','X ＋ 符号扩展立即数 → Z','Z → AR','R[rt] → DR','DR → M[AR]'],
 beq:['R[rs] → X','X − R[rt] → PSW，保存相等标志','PC → X','X ＋ IR(A) → Z，位移已符号扩展并左移两位','仅当 equal＝1 时 Z → PC'],
 addi:['R[rs] → X','X ＋ 符号扩展立即数 → Z','Z → R[rt]'],
 add:['R[rs] → X','X ＋ R[rt] → Z','Z → R[rd]']
};
function instructionDrill(op='lw',beat=0){
 const path=['PC → AR　同时 PC → X','X ＋ 4 → Z','Z → PC　同时 M[AR] → DR','DR → IR',...cpuPath[op]];
 const i=limit(beat,0,path.length-1),phase=i<4?'取指':i<6&&path.length===9?'计算':'执行';
 const hints=['内总线上只让 PC 驱动，AR 与 X 同时接收。','ALU 形成顺序后继地址。','取回的指令走主存通路，和 Z 写 PC 可以并行。','指令从 DR 到达 IR。'];
 const why= i<4?hints[i]:i<6&&['lw','sw'].includes(op)?'两条访存指令此时都在算有效地址。':({
  lw:'第 8 拍读主存，第 9 拍写入 rt。',sw:'第 8 拍读 rt，第 9 拍写入主存。',beq:'先比较，后计算分支目标，最后有条件地改 PC。',addi:'用的是立即数，写回 rt。',add:'第二个加数来自 rt，写回 rd。'
 })[op];
 return `<div class="coach-tool" id="vinstr" data-op="${op}" data-beat="${i}"><b>五条指令　/　逐拍对照</b>
 <div class="vtabs">${Object.keys(cpuPath).map(x=>act('vop/'+x,x,'vtab','aria-pressed="'+(x===op)+'"')).join('')}</div>
 <div class="vbeats">${path.map((_,j)=>act('vbeat/'+j,j+1,'vtab','aria-label="第 '+(j+1)+' 拍" aria-pressed="'+(i===j)+'"')).join('')}</div>
 <div class="vcpu" aria-live="polite"><small>${esc(op)}　/　${phase}　·　第 ${i+1} 拍，共 ${path.length} 拍</small><strong>${esc(path[i])}</strong><p>${why}</p></div>
 <div class="row between">${act('vbeat/'+(i-1),'上一步','btn second sm',!i?'disabled':'')}${act('vbeat/'+((i+1)%path.length),i===path.length-1?'从头演示':'下一拍','btn light sm')}</div></div>`
}
const maskBits=order=>[...'ABC'].map(a=>[...'ABC'].map(b=>+(order.indexOf(a)<=order.indexOf(b))));
function runMasks(bits){
 const pending=[0,1,2], stack=[], names='ABC',out=['主'];
 while(pending.length||stack.length){
  const i=pending.findIndex(k=>!stack.length||!bits[stack.at(-1)][k]);
  if(i>=0)stack.push(pending.splice(i,1)[0]);else stack.pop();
  out.push(names[stack.at(-1)]||'主')
 }
 return out.join(' → ')
}
function maskDrill(order='CBA',b=[[1,0,0],[0,1,0],[0,0,1]],check=false){
 const expected=maskBits(order), same=JSON.stringify(expected)===JSON.stringify(b);
 const t='ABC';
 return `<div class="coach-tool" id="vmask" data-bits="${b.flat().join('')}" data-order="${order}">
 <b>屏蔽字练习　/　先填表，再看轨迹</b><p>硬件响应 A＞B＞C，三者同时请求。选择预期的处理优先级，再点下方格子切换 0 和 1。对角线固定为 1。</p>
 <div class="vtabs">${['ABC','ACB','BAC','BCA','CAB','CBA'].map(rank=>act('vorder/'+rank,rank.split('').join('＞'),'vtab','aria-pressed="'+(rank===order)+'"')).join('')}</div>
 <div class="vmatrix"><small>正在服务</small><b>A</b><b>B</b><b>C</b>${b.map((r,i)=>'<b>'+t[i]+'</b>'+r.map((v,j)=>act('vbit/'+i+'/'+j,v,'vtab '+(check&&expected[i][j]!==v?'vmiss':''),'aria-label="'+t[i]+' 行 '+t[j]+' 列，'+(v?'屏蔽':'放行')+'" aria-pressed="'+!!v+'" '+(i===j?'disabled':''))).join('')).join('')}</div>
 <div class="row flexwrap">${act('vcheck','检查并画轨迹','btn light sm')}${act('vshow','按优先级填入','textbtn')}${act('vorder/'+order,'清空','textbtn')}</div>
 ${check?`<div class="vcpu" role="status"><b>${same?'屏蔽关系正确':'请检查标红的格子'}</b><p>${same?'允许更高者打断。':'每行只屏蔽本设备和更低者。以下按你填的矩阵模拟一次请求。'}</p><strong>${runMasks(b)}</strong><small>三者各请求一次。嵌套返回后恢复上层的屏蔽状态。</small></div>`:''}</div>`
}
function guideAct(action,key,value,el){
 if(['vaddress','vpath','vclear'].includes(action))return checkAddress(action,key);
 if(action==='vop'||action==='vbeat'){
  const slot=$('#vinstr'),old=slot.dataset;
  const op=action==='vop'?key:old.op, beat=action==='vbeat'?+key:+old.beat;
  if(Object.hasOwn(cpuPath,op))slot.outerHTML=instructionDrill(op,beat);
  return
 }
 if(['vbit','vcheck','vshow','vorder'].includes(action)){
   const box=$('#vmask'),order=box.dataset.order;
   const bits=arr(3).map(i=>[...box.dataset.bits.slice(i*3,i*3+3)].map(Number));
   if(action==='vbit' && key!==value)bits[+key][+value]^=1;
   box.outerHTML=action==='vorder'?maskDrill(key):maskDrill(order,action==='vshow'?maskBits(order):bits,action!=='vbit');return
 }
 const g=guidesByCode[key];if(!g)return;
 if(action==='vpick')st.choices['focusQ'+key]=+value;
 if(action==='vagain'){if(st.choices['focusQ'+key]&&!guideCorrect(g))st.choices['focusQ'+key]=4;else delete st.choices['focusQ'+key]}
 if(action==='vstar')st.choices['focusR'+key]=!st.choices['focusR'+key];
 save();
 const item=el.closest('.coach-card');
 $('.coach-try',item).outerHTML=guideTest(g);$('.vpage i',item).textContent=guideFlag(g);
 $('#vstats').outerHTML=guideStats();
 if(action==='vstar')toast(st.choices['focusR'+key]?'已加入回做':'已取消手动标记。答错的题仍可回做。')
}

/* The new mock papers use their own validated values. One cell per answer,
   a read-only snapshot at submission, and a bitset per marking rubric. */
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
function mockHome(){
 return `<div class="shell readingwide coach">${crumbs(link('practice','练习中心'),'期末模拟')}${heading('每套 30 题 · 满分 100 分','期末模拟 A / B','按课堂公布的题型与分值编排。两套都是自编练习，题目分布与分步给分供自测。考试时长以正式通知为准。')}
 <section class="panel mock-intro">${distBar()}<h2>写过程的题占 60 分</h2><p>单选和判断交卷后自动批改。第 21～30 题可在纸上演算，也可在页面留下过程。交卷后按步骤勾出自己写对的部分，按实核分。</p></section>
 ${examsPanel()}<div class="panel vmore"><b>练习建议</b><p>在模拟 A、B 各给自己 120 分钟作答，再用 60 分钟订正。先做会写的步骤，保留公式、单位、位宽和最终判断。下方两套旧卷只练客观题。</p>
 <div class="row flexwrap">${link('guide','回课堂重点','textbtn')}${link('test/mid','基础专项 · 70 题','textbtn')}${link('test/mix','综合专项 · 70 题','textbtn')}</div></div></div>`
}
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
 return `<div class="shell readingwide coach vx-paper">${crumbs(link('practice','练习中心'),top,id+' 卷')}<div class="row between flexwrap vx-title">${h1('期末模拟 '+id)}${badge(submitted?'已交卷 · 核对步骤':'闭卷答题 · 100 分')}</div>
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
function reviewResume() {
 const rows=['A','B'].filter(id=>examCell(id,'locked')?examGrade(id).done<10:examValues(id).some(attempted));
 const next=studyCards.find(g=>!st.choices['focusQ'+g.code]),total=studyCards.filter(g=>st.choices['focusQ'+g.code]).length;
 const link1=next&&total?guideLink(next.code,'接着做卡 '+guideNumber(next)+' · '+next.title+' →'):'';
 const items=rows.map(id=>link(mockPath(id),'模拟 '+id+' · '+examStatus(id)+' →','textbtn')).join('')+link1;
 return items?'<div class="row flexwrap review-resume">'+items+'</div>':''
}
function reviewBackupNote(x){
 const done=studyCards.filter(g=>[1,2,3].includes(x.choices['focusQ'+g.code])).length;
 const exams=['A','B'].filter(id=>Object.keys(x.choices).some(k=>k.startsWith('exam'+id))).length;
 return done||exams?'另有 '+done+' 道课堂小测和 '+exams+' 套模拟记录。':''
}

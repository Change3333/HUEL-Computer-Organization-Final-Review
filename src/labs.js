/* One independent, reproducible experiment per lesson. */
const LABS={};
function lab(id,name,init,draw,change){if(!L[id]||LABS[id])throw Error(id);LABS[id]={id,name,init:()=>({...init,step:0}),draw,change}}
let sim=null,playing=0,frameCount=0;
const badge=(s,cl='')=>`<span class="badge ${cl}">${s}</span>`;
const htmlBlock=(s,c='')=>`<div class="${c}">${s}</div>`;
function labButton(text,changes,pressed=false,cls='',more=''){
 return `<button type="button" class="lbtn ${cls} ${pressed?'is-on':''}" data-lab="${esc(JSON.stringify(changes))}" ${more}>${text}</button>`
}
function opts(s,key,pairs,label=''){return `<div class="opts" role="group" aria-label="${esc(label||'实验设置')}">${label?`<small>${label}</small>`:''}${pairs.map(([v,w])=>labButton(w,{[key]:v},s[key]===v,'',`aria-pressed="${s[key]===v}"`)).join('')}</div>`}
const presets=(s,arr)=>`<div class="opts pres"><small>试一组</small>${arr.map(([name,change])=>labButton(name,change,Object.keys(change).every(k=>s[k]===change[k]))).join('')}</div>`;
const numeric=(s,k,title,min,max,suffix='',step=1)=>`<label class="field"><span>${title}</span><span class="inp"><input type="number" step="${step}" data-field="${k}" value="${s[k]}" min="${min}" max="${max}" aria-label="${esc(title)}">${suffix?`<small>${suffix}</small>`:''}</span></label>`;
const stringF=(s,k,title,ph='',size=14)=>`<label class="field"><span>${title}</span><input class="textin" type="text" autocomplete="off" value="${esc(s[k])}" data-field="${k}" maxlength="${size}" placeholder="${esc(ph)}" aria-label="${esc(title)}"></label>`;
const rangeF=(s,k,title,min,max,unit='',step=1)=>`<label class="rfield"><span>${title} <output data-out="${k}">${s[k]}</output>${unit}</span><input aria-label="${esc(title)}" data-field="${k}" type="range" value="${s[k]}" min="${min}" max="${max}" step="${step}"></label>`;
const fields=(...items)=>htmlBlock(items.join(''),'lfields');
function readouts(...pairs){return `<div class="readouts">${pairs.map(([k,v,sty])=>`<div class="reading ${sty||''}"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>`}
const explain=(t,sty='')=>htmlBlock(t,'explain '+sty);
const labelCode=(a,b='')=>`<div class="codebar"><span>${a}</span><b>${b}</b></div>`;
function rail(texts,i=-1,cls=''){
 return `<div class="rail ${cls}">${texts.map((t,j)=>`<div class="stop ${i===j?'sel':j<i?'past':''}">${Array.isArray(t)?`<small>${t[0]}</small><b>${t[1]}</b>`:t}</div>`).join(icon('chev',14))}</div>`
}
function segments(parts,cls=''){
 return `<div class="segments ${cls}">${parts.map(([v,name,code,style])=>`<div class="seg ${style||''}" style="flex:${Math.max(.05,v)}"><small>${name}</small><b>${code??''}</b></div>`).join('')}</div>`
}
function tbl(head,rows,sel=-1,cl=''){
 return `<div class="tabwrap" tabindex="0"><table class="labtable ${cl}"><thead><tr>${head.map(v=>`<th>${v}</th>`).join('')}</tr></thead><tbody>${rows.map((r,j)=>`<tr class="${j===sel?'sel':''}">${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}
function bitRow(str,cls=''){return `<span class="bitrow ${cls}">${String(str).split('').map(v=>'01'.includes(v)?`<span class="bit b${v}">${v}</span>`:`<span class="sep">${v}</span>`).join('')}</span>`}
function toggles(s,key,n=8,captions=null,cls=''){
 return `<div class="switches ${cls}" style="--cols:${n}">${arr(n).map(j=>{
  const p=n-1-j, on=(s[key]>>>p)&1,val=captions?captions[j]:2**p;
  return labButton(`<small>${val}</small><b>${on}</b>`,{[key]:(s[key]^(1<<p))>>>0},!!on,'switch',`aria-label="第 ${p} 位，标注 ${esc(val)}，当前 ${on}" aria-pressed="${!!on}"`)
 }).join('')}</div>`
}
function finish(s,ctrl,view){return {ctrl,view}}
function steps(s,n,autotext='自动播放'){
 frameCount=n;
 const i=s.step=limit(s.step||0,0,n-1),end=i===n-1;
 const stepbtn=(label,name,disabled=false,cls='')=>`<button type="button" class="lbtn ${cls}" data-step="${name}" ${disabled?'disabled':''}>${label}</button>`;
 return `<div class="stepnav"><div class="row flexwrap">${stepbtn(icon('left',15)+'上一步','prev',!i)}${stepbtn(end?'从头看':'下一步'+icon('right',15),'next',false,'solid')}${stepbtn(playing?icon('pause',14)+'暂停':icon('play',14)+autotext,'play')}</div><small>第 ${i+1} / ${n} 步</small></div><div class="ticks">${arr(n).map(k=>`<button type="button" class="${k<=i?'on':''}" data-jump="${k}" aria-label="跳至第 ${k+1} 步"></button>`).join('')}</div>`
}
function running(s,frames,visual=''){
 const nav=steps(s,frames.length),i=s.step;
 return nav+rail(frames.map(f=>f[0]),i)+visual+labelCode(frames[i][1],frames[i][2])+explain(frames[i][3])
}
function stopPlaying(){if(playing)clearInterval(playing);playing=0}
function swapLab(id){
 stopPlaying();const d=trialDefinition(LABS[id],current[0]==='lab'?findBookTrial(id,current[2]):null);if(!d)throw new Error('未知实验 '+id);
 sim={d,s:d.init()};if($('#goalreply'))$('#goalreply').textContent='';paintLab();
}
function labPanel(id,only=false,preset=null){
 const d=preset?trialDefinition(LABS[id],preset):LABS[id],l=L[id];return `<section class="sim panel" id="experiment" data-pid="lab"><div class="simhead"><div><div class="eyebrow">${icon('lab',16)} ${preset?'例题实验':only?'互动实验':'03 &nbsp; / &nbsp; 动手验证'}</div><h2>${esc(d.name)}</h2></div><div class="row">${preset?link('examples/'+L[preset[1]].ch+'/'+bookCode(preset),icon('book',16)+' 回例题','btn light sm'):only?link('lesson/'+id+'/lab',icon('book',18)+' 回讲解','btn light sm'):link('lab/'+id,icon('expand',17),'icob','title="单独打开实验" aria-label="单独打开实验"')}${icoBtn('labreset','again','恢复初始参数')}</div></div><p class="task">${esc(l.task)}</p><div id="labCtrl"></div><div id="labAlert" role="status"></div><div id="labView"></div>${preset?'':labGoal(id)}</section>`
}
function paintLab(replaceCtrl=true){
 if(!sim||!$('#labView'))return;
 const {d,s}=sim,ctrl=$('#labCtrl'),view=$('#labView');
 frameCount=0;
 const savedX=$(".tabwrap",view)?.scrollLeft||0, diagramX=$('.diagraminner',view)?.scrollLeft||0;
 const state=d.draw(s);
 const extra=extraLabs.find(x=>x.id===d.id&&x.panel===s.panel);
 $('.sim .task').textContent=s.work?'从本轮开始的寄存器出发，先选加数，再填写加后和移后结果。每轮独立核对，需要时只看这一轮。':d.book?d.task:extra?extra.desc:L[d.id].task;
 if($('#taskgoal'))$('#taskgoal').hidden=!!s.work||!!s.panel;
 if(replaceCtrl)ctrl.innerHTML=state.ctrl;
 view.innerHTML=state.view;
 const graph=$('.wires,.wave',view);
 if(graph){
  const wrap=document.createElement('div');wrap.className='diagram'+(sim.zoomed?' enlarged':'');
  wrap.innerHTML='<div class="diagraminner" tabindex="0"></div>'+act('zoomlab',icon('expand',15)+(sim.zoomed?'适应屏幕':'放大看图'),'textbtn zoomlab','aria-pressed="'+!!sim.zoomed+'"');
  graph.replaceWith(wrap);$('.diagraminner',wrap).append(graph);$('.diagraminner',wrap).scrollLeft=diagramX;
 }
 const windowBox=$('.tabwrap',view);
 if(windowBox){
  windowBox.scrollLeft=savedX;
  const dest=$('.pipegrid .tickjump.now',windowBox);
  if(dest){
   const r=dest.getBoundingClientRect(),q=windowBox.getBoundingClientRect(),lead=$('th',windowBox).offsetWidth+7;
   if(r.right>q.right-8)windowBox.scrollLeft+=r.right-q.right+10;
   else if(r.left<q.left+lead)windowBox.scrollLeft-=q.left+lead-r.left
  }
 }
 $$('#labCtrl output[data-out]').forEach(el=>el.textContent=s[el.dataset.out]);
 if(replaceCtrl)$('#labAlert').textContent='';
}
function labUpdate(patch,reset=true,etch=true,keyName=null){
 if(!sim)return;
 stopPlaying();const {d,s}=sim;
 if($("#goalreply"))$("#goalreply").textContent="";
 if(reset)s.step=0;
 Object.assign(s,patch);
 if(d.change)d.change(s,patch,keyName);
 if(!st.labs[d.id]){st.labs[d.id]=Date.now();save()}
 if($('#labAlert'))$('#labAlert').textContent='';
 paintLab(etch)
}
function fieldChange(el,end=false){
 const k=el.dataset.field,kind=el.type;
 if(!k||!sim)return;
 let v=el.value;
 if(kind!=='text'){
  if(!el.validity.valid||!v||!Number.isFinite(+v)){if(end){$('#labAlert').textContent='请输入 '+el.min+' ～ '+el.max+' 之间的有效数值。步长为 '+el.step+'。';el.value=sim.s[k]}return}
  v=+v;
 }
 if(sim.s[k]!==v)labUpdate({[k]:v},true,false,k);
 if(sim&&el.isConnected){
  $$('#labCtrl [data-field]').forEach(it=>{if(it!==el&&it.type!=='text')it.value=sim.s[it.dataset.field]});
  $$('#labCtrl .pres [data-lab]').forEach(el=>{const o=JSON.parse(el.dataset.lab);el.classList.toggle('is-on',Object.keys(o).every(k=>sim.s[k]===o[k]))})
 }
}
function labStep(op){
 if(!sim||frameCount<1)return;
 let {s,d}=sim;
 if($("#goalreply"))$("#goalreply").textContent="";
 if(!st.labs[d.id]){st.labs[d.id]=Date.now();save()}
 if(op==='play'&&!playing){
   if(s.step>=frameCount-1)s.step=0;
   playing=setInterval(()=>{if(!sim||!$('#labView')){stopPlaying();return} s.step++;if(s.step>=frameCount-1)stopPlaying();paintLab(false)},1650);
 }else{
   stopPlaying();if(op==='next')s.step=(s.step+1)%frameCount;
   else if(op==='prev')s.step=Math.max(0,s.step-1);else if(typeof op==='number')s.step=limit(op,0,frameCount-1)
 }
 paintLab(false)
}
function labClick(bt){
 if(!sim)return;
 const x=bt.dataset,base=bt.getBoundingClientRect().top,focusKey=bt.closest('#labCtrl')?'#labCtrl':'#labView';
 const role=x.step?`[data-step="${x.step}"]`:x.jump!=null?`[data-jump="${x.jump}"]`:null;
 const q=bt.parentElement;const index=$$('button',$(focusKey)).indexOf(bt);
 if(x.step)labStep(x.step);
 else if(x.jump!=null)labStep(+x.jump);
 else if(x.lab)labUpdate(JSON.parse(x.lab));
 const now=role?$(role):$$('button',$(focusKey))[index];
 if(now){now.focus({preventScroll:true});const dy=now.getBoundingClientRect().top-base;if(Math.abs(dy)>1&&Math.abs(dy)<300)window.scrollBy(0,dy)}
}
function tie(s,k,p){return Object.hasOwn(p,k)}
function lineSvg(pairs){
 return `<svg class="wires" viewBox="0 0 560 206" role="img" aria-label="本步数据走向，蓝色线为当前通路"><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0L7 3L0 6z" fill="var(--ac)"/></marker></defs>${pairs}</svg>`
}
function wire(path,on){return `<path d="${path}" fill="none" class="signal ${on?'running':''}" ${on?'marker-end="url(#arrow)"':''}/>`}
function box(x,y,w,h,label,value,active=false){return `<g class="vbox ${active?'lightup':''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/><text text-anchor="middle" x="${x+w/2}" y="${y+19}" class="vtitle">${label}</text><text text-anchor="middle" x="${x+w/2}" y="${y+41}" class="vvalue">${value}</text></g>`}
lab('machine','跟踪一次取指和加法',{a:3,b:5},s=>{
 const ctrl=fields(rangeF(s,'a','寄存器 R1',0,15),rangeF(s,'b','寄存器 R2',0,15));
 const seq=[['准备','PC ← 100','下一条指令地址','地址 100 存放 ADD R3,R1,R2。先判断谁来取、取什么。'],['取指','IR ← M[100]','PC ← 104','从存储器取出 ADD。顺序地址加 4，PC 移向 104，IR 留住当前指令。'],['译码','控制器译码','操作为 ADD','控制器读出命令，指定 R1、R2 为来源，R3 为目的地，选择加法。'],['运算',s.a+' ＋ '+s.b,String(s.a+s.b),'ALU 输出已经改变，但目的寄存器仍没有写回。'],['写回','R3 ← ALU',s.a+s.b,'控制器允许寄存器写入，R3 得到结果。下一次可以从地址 104 开始取指。']];
 const i=s.step;
 const g=lineSvg(wire('M112 44H166',i===1)+wire('M300 44H380',i===1)+wire('M458 72V112H300V137',i===2)+wire('M118 164H204',i===3)+wire('M328 164H396',i===4)+box(8,17,104,55,'PC',i?'104':'100',i===1)+box(166,17,134,55,'主存 · 100','ADD',i===1)+box(380,17,155,55,'IR / 控制器',i?'ADD':'—',i===2)+box(8,137,110,55,'R1 和 R2',s.a+'，'+s.b,i===3)+box(204,137,124,55,'ALU',i>=3?s.a+s.b:'—',i===3)+box(396,137,124,55,'R3',i>=4?s.a+s.b:'—',i===4));
 return finish(s,ctrl,running(s,seq,g))
});
lab('software','软件分工与翻译路线',{mode:0,pick:0,answer:0},s=>{
 let ctrl=opts(s,'mode',[[0,'角色分类'],[1,'翻译过程']]);
 if(s.mode===1)return finish(s,ctrl,running(s,[['源代码','a.c','人写的 C 语言','此时的加号还属于源程序的表达式。'],['预处理','a.i','宏与头文件已展开','预处理会处理宏替换和头文件包含。'],['编译','a.s','汇编指令','编译器做语义分析和优化，将表达式转换成汇编。'],['汇编','a.o','可重定位目标文件','汇编器编码出机器指令，外部符号可能尚未确定地址。'],['链接','可执行文件','符号和地址就绪','链接不同目标模块和所需库。装入运行还要靠系统。']]));
 const rows=[['选课客户端',2,'直接完成选课任务。'],['DBMS',1,'给多种应用提供通用的数据管理能力。'],['编译器',1,'负责把程序翻译成目标代码。'],['操作系统',1,'负责资源管理和运行环境。'],['成绩分析表格应用',2,'面向具体的用户工作。']];
 const a=rows[s.pick];
 return finish(s,ctrl+opts(s,'pick',rows.map((r,i)=>[i,r[0]])),htmlBlock(`<strong>${a[0]}</strong>属于哪一类？`,'bigread')+opts(s,'answer',[[1,'系统软件'],[2,'应用软件']])+(s.answer?explain((s.answer===a[1]?'判断正确。':'再看服务对象。')+a[2],s.answer===a[1]?'good':'care'):explain('先选一个角色，再判断服务对象。')))
},(s,p)=>{if('pick'in p||'mode'in p)s.answer=0});
lab('speed','一百条指令花了多少拍',{mhz:400,mem:2,branch:4,rest:8},s=>{
 const ctrl=presets(s,[['例 1.1',{mhz:400,mem:2,branch:4,rest:8}],['课件 1 GHz',{mhz:1000,mem:2,branch:4,rest:8}]])+fields(rangeF(s,'mhz','主频',100,2000,' MHz',50),rangeF(s,'mem','访存 CPI',1,8),rangeF(s,'branch','转移 CPI',1,8),rangeF(s,'rest','其他 CPI',1,12));
 const v=[60,18*s.mem,12*s.branch,10*s.rest],sum=v.reduce((a,b)=>a+b,0),cpi=sum/100;
 return finish(s,ctrl,segments(v.map((n,j)=>[Math.max(n,20),['算术','访存','转移','其他'][j],n+' 拍']))+labelCode('100 条共 '+sum+' 拍',`100 条用时 ${fmt(sum*1000/s.mhz,2)} ns`)+readouts(['平均 CPI',fmt(cpi)],['IPC',fmt(1/cpi,3)],['MIPS',fmt(s.mhz/cpi,2)])+explain('固定指令比例为 60%、18%、12%、10%。主频增加只缩短每拍时长。访存 CPI 每少 1，可为这 100 条省下 18 拍。'))
});


lab('bits','点亮二进制位',{u:0,frac:0},s=>{
 const goal=s.frac?160:13, d=s.frac?256:1;
 const captions=arr(8).map(j=>s.frac?'1/'+2**(j+1):String(2**(7-j)));
 const v=captions.filter((_,j)=>s.u&(128>>j)).join(' ＋ ')||'0';
 return finish(s,opts(s,'frac',[[0,'整数 · 目标 13'],[1,'小数 · 目标 0.625']])+presets(s,[['清空',{u:0}],['全部点亮',{u:255}],['看目标',{u:goal}]]),toggles(s,'u',8,captions)+labelCode(v,'＝ '+(s.u/d))+readouts(['二进制',(s.frac?'0.':'')+space4(bin(s.u))],['十六进制',(s.frac?'0.':'')+hex(s.u)+'H'])+explain(s.u===goal?'正好命中。关掉一个 1，观察减少的值是否等于上方的位权。':`目标是 ${goal/d}，还需${s.u>goal?'减少':'增加'} ${Math.abs(s.u-goal)/d}。每格只用一次。`,s.u===goal?'good':''))
},(s,p)=>{if('frac'in p)s.u=0});
function codeNums(x,n){
 const h=2**(n-1);
 return [x===-h?null:x<0?h-x:x,x===-h?null:x<0?2*h-1+x:x,mod(x,2*h),x+h]
}
lab('codes','四种编码并排读',{v:-13,n:8},s=>{
 const h=2**(s.n-1);
 const ctrl=opts(s,'n',[[4,'4 位'],[6,'6 位'],[8,'8 位'],[16,'16 位']],'字长')+fields(numeric(s,'v','十进制真值',-h,h-1),rangeF(s,'v','拖动换数',-h,h-1))+presets(s,[...(h>=32?[['−13',{v:-13}],['−21',{v:-21}]]:[]),['最小值',{v:-h}],['零',{v:0}],['最大值',{v:h-1}]]);
 const vals=codeNums(s.v,s.n);
 const labels=['原码','反码','补码','移码'],expl=[s.v<0?'符号 1 后接绝对值':'符号 0',s.v<0?'数值位取反':'同原码',s.v<0?2*h+' − '+(-s.v):'同原码',h+' ＋ ('+s.v+')'];
 return finish(s,ctrl,htmlBlock(vals.map((val,i)=>`<div class="coderow"><b>${labels[i]}</b>${val===null?badge('超出范围','amber'):bitRow(bin(val,s.n),'signedmode')}<span>${val===null?'无此编码':expl[i]}</span></div>`).join(''),'codeset n'+s.n)+readouts(['补码按无符号读',vals[2]],['同一串按补码读',s.v],['补码十六进制',hex(vals[2],Math.ceil(s.n/4))+'H'])+explain(s.v===-h?'这里碰到了补码多出的那个最小值。把所有低位关掉，最高位本身就代表 −'+h+'。':s.v===0?'上面展示正零。原码负零为 '+bin(h,s.n)+'，反码负零为 '+bin(2*h-1,s.n)+'。':'移码使用偏置 '+h+'。比对后两行，只有最高位不同。'+(s.v<0?'补码反读，'+vals[2]+' − '+(2*h)+' ＝ '+s.v+'。':'')))
},(s,p,k)=>{s.v=limit(s.v,-(2**(s.n-1)),2**(s.n-1)-1)});
lab('width','高位该补 0 还是补 1',{u:191,sign:1,way:0},s=>{
 const ctrl=opts(s,'way',[[0,'8 → 16 位扩展'],[1,'16 → 8 位截断']])+opts(s,'sign',[[1,'有符号补码'],[0,'无符号']],'源解释')+presets(s,s.way?[['8009H',{u:32777}],['FFBFH',{u:65471}],['00F6H',{u:246}]]:[['BFH',{u:191}],['F6H',{u:246}],['7FH',{u:127}]]);
 const n=s.way?16:8,v=s.sign?signed(s.u,n):s.u,m=s.way?8:16,out=mod(v,2**m);
 return finish(s,ctrl+fields(numeric(s,'u','原位串的无符号读数',0,2**n-1)),labelCode('原值 '+v,hex(s.u,n/4)+'H')+htmlBlock(bitRow(bin(s.u,n))+'<div>'+icon('down')+'</div>'+bitRow(bin(out,m),!s.way?'extend':''),'bitcenter')+readouts(['目标位串',hex(out,m/4)+'H'],['按无符号读',out],['按补码读',signed(out,m)])+explain(s.way?'高字节 '+hex(Math.floor(s.u/256))+'H 被截去。低八位决定了新值。':(s.sign?'复制最高位 '+(s.u>>7):'高位补 0')+'。若沿用相同类型，原值保持不变。'))
},(s,p)=>{if('way'in p)s.u=s.way?32777:191});
const floatbuf=new DataView(new ArrayBuffer(4));
function fbits(x){floatbuf.setFloat32(0,x);return floatbuf.getUint32(0)}
function frombits(n){floatbuf.setUint32(0,n);return floatbuf.getFloat32(0)}
function fret(x){return Object.is(x,-0)?'−0':x===Infinity?'+∞':x===-Infinity?'−∞':Number.isNaN(x)?'NaN':String(x)}
function fParts(n){
 const S=n>>>31,E=(n>>>23)&255,F=n&0x7fffff;
 return {S,E,F,exp:E===0?-126:E-127,bits:bin(F,23),value:frombits(n),type:E===255?F?'NaN':'无穷大':E? '规格化数':F?'非规格化数':'零'}
}
function floatWord(n,active=false){
 const {S,E,F}=fParts(n);
 return `<div class="fpword">${[[1,S,'S · 1 位'],[8,E,'E · 8 位'],[23,F,'F · 23 位']].map(([m,v,title],i)=>{
 const digits=bin(v,m),start=[31,30,22][i];
 return `<div class="fpgroup"><div>${title}</div><div>${digits.split('').map((d,j)=>active?labButton(d,{raw:(n^(1<<(start-j)))>>>0},d==='1','miniBit',`aria-label="翻转第 ${start-j} 位，现为 ${d}"`):`<i>${d}</i>`).join('')}</div></div>`
 }).join('')}</div>`
}
function parseFloatWord(t){
 const x=String(t).trim().replace(/\s+/g,'').replace(/−/g,'-');
 if(/^(?:[0-9a-f]{8}H|0x[0-9a-f]{8})$/i.test(x))return parseInt(x.replace(/H$/i,''),16);
 if(/^(?:[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)$/i.test(x)&&Number.isFinite(Number(x)))return fbits(Number(x));
 return null;
}
lab('float','IEEE 754 拆装台',{text:'-8.25'},s=>{
 const ctrl=fields(stringF(s,'text','输入十进制，或八位十六进制加 H','如 C1040000H',32))+presets(s,[['例 2.7',{text:'20.59375'}],['−8.25',{text:'-8.25'}],['习 2.2（11）',{text:'C6400000H'}],['最小正数',{text:'00000001H'}],['＋∞',{text:'7F800000H'}],['NaN',{text:'7FC00000H'}]]);
 const n=parseFloatWord(s.text);
 if(n==null)return finish(s,ctrl,explain('可以写 −8.25、0.1、1e-10，也可以写 C1040000H，十六进制请补满八位。','care'));
 const r=fParts(n),mant=(r.E?'1.':'0.')+(r.bits.replace(/0+$/,'')||'0'),finite=r.E<255;
 const desc=r.E===255?'阶码全 1。'+(r.F?'小数字段非零，因此为 NaN，不能套有限数公式。':'小数字段为零，符号决定无穷的方向。'):r.E===0&&!r.F?'阶码和小数字段都为 0。IEEE 754 区分正零与负零。':`${r.E?'真阶 '+r.E+' − 127 ＝ '+r.exp:'阶码为 0，真阶按 −126，隐藏位为 0'}。真值为 ${r.S?'−':'＋'}${mant}₂ × 2<sup>${r.exp}</sup>。`;
 return finish(s,ctrl,floatWord(n,true)+labelCode(space4(hex(n,8))+'H',r.type)+readouts(['符号 S',r.S],['阶码 E',r.E],['真阶',finite&&(r.E||r.F)?r.exp:'—'])+explain(desc)+htmlBlock(`<small>存下的实际值</small><strong>${fret(r.value)}</strong>`,'bigread'))
},(s,p)=>{if('raw'in p){s.text=hex(p.raw,8)+'H';delete s.raw}});
lab('precision','看看相邻两个浮点数',{e:24,part:2},s=>{
 const base=2**s.e,dist=2**(s.e-23),real=base+dist*s.part/4,saved=Math.fround(real);
 return finish(s,fields(rangeF(s,'e','真阶 e',-5,27),rangeF(s,'part','格内位置（四等分）',0,4))+presets(s,[['2²⁴＋1',{e:24,part:2}],['2²⁴＋2',{e:24,part:4}],['2²⁵＋1',{e:25,part:1}]]),htmlBlock(`<div class="scale"><span class="rlabel n${s.part}" style="left:${s.part*25}%">输入</span><b class="rlabel n${saved===base?0:4}" style="left:${saved===base?0:100}%">舍入</b></div><div class="ends"><code>${base}</code><code>${base+dist}</code></div>`,'ruler')+readouts(['间距',dist],['输入',real],['单精度结果',saved])+explain((real===saved?'正好落在可表示的位置。':s.part===2?'处于正中，左端有效位末位为 0，因此取左端。':'取距离更近的一端。')+' 误差（存储值−输入值）为 '+(saved-real)+'。')+labelCode('另看十进制 0.1 的单精度实际值',Math.fround(.1)))
});
lab('parity','用三个分组找出单错',{mask:0},s=>{
 const clean=0b0110011; // even parity in positions 1..7
 const bits=arr(7).map(i=>((clean^s.mask)>>i)&1),errors=bin(s.mask,7).split('1').length-1;
 const check=[1,2,4].map(k=>bits.reduce((r,v,i)=>r^((k&(i+1))?v:0),0)),syn=check[0]+2*check[1]+4*check[2];
 return finish(s,presets(s,[['发出时',{mask:0}],['第 5 位错',{mask:16}],['第 3、5 位错',{mask:20}]]),htmlBlock(bits.map((v,i)=>labButton(`<small>位 ${i+1}</small><b>${v}</b>`,{mask:s.mask^(1<<i)},!!(s.mask&(1<<i)),'switch')).join(''),'switches seven')+tbl(['组',1,2,3,4,5,6,7,'判定'],[1,2,4].map((k,j)=>[k,...bits.map((v,i)=>(i+1)&k?v:'·'),check[j]?'奇':'偶']))+labelCode('失败组相加',syn)+explain(errors>1?'实际翻转了 '+errors+' 位，已破坏单错假设。'+(syn?'若误当单错处理，会错误地定位到第 '+syn+' 位。':'这次综合征为 0 也不能保证无错。'):errors?'只错一位，所以定位到第 '+syn+' 位。':'三组都是偶数个 1。点任意一位模拟传输错误。',errors>1?'care':''))
});


function addCell(a,b,c){let g=a&b,p=a^b;return {g,p,co:g|(p&c),sum:p^c}}
lab('adder','接通一位加法器',{a:1,b:0,c:1,half:0},s=>{
 const c=s.half?0:s.c,r=addCell(s.a,s.b,c),nav=opts(s,'half',[[0,'全加器'],[1,'半加器']]);
 const ctrl=htmlBlock([['a','X'],['b','Y'],...s.half?[]:[['c','低位进位 Cᵢ']]].map(([k,t])=>labButton(t+'　'+s[k],{[k]:s[k]^1},s[k]===1,'inputgate')).join(''),'opts');
 const xy=s.a^s.b;
 const svg=lineSvg(wire('M98 60H128V40H188',s.a)+wire('M98 149H115V67H188',s.b)+wire('M98 60H146V145H188',s.a)+wire('M98 149H123V171H188',s.b)+wire('M306 49H417',xy)+wire('M306 155H417',r.g)+(!s.half?wire('M306 49H338V134H417',xy)+wire('M380 107V69H417',c)+wire('M380 107V173H417',c):'')+box(7,31,91,55,'X',s.a,!!s.a)+box(7,120,91,55,'Y',s.b,!!s.b)+box(188,23,118,55,'异或 P',xy,!!xy)+box(188,126,118,55,'与 G',r.g,!!r.g)+box(417,23,138,55,'和 S',r.sum,!!r.sum)+box(417,126,138,55,'进位 Cᵢ₊₁',r.co,!!r.co)+(!s.half?`<text x="378" y="109" class="vtext" text-anchor="middle">Cᵢ=${c}</text>`:''));
 const t=arr(s.half?4:8).map(i=>{const b=bin(i,s.half?2:3).split('').map(Number),v=addCell(b[0],b[1],b[2]||0);return [...b,v.g,v.p,v.sum,v.co]});
 return finish(s,nav+ctrl,svg+labelCode(s.a+'＋'+s.b+(s.half?'':'＋'+c),String(r.co)+r.sum+'₂')+explain(r.g?'X、Y 本身凑出一对，已经生成进位。':r.p&&!s.half?'此时 P＝1、G＝0。本级会把低位进位传给下一位。':'看本列共有几个 1。每凑齐一对，就向高位进一。')+tbl(['X','Y',...(s.half?[]:['Cᵢ']),'G','P','S','Cᵢ₊₁'],t,s.half?2*s.a+s.b:4*s.a+2*s.b+c))
});
lab('shift','让每一位移动，看边界丢掉了谁',{v:-40,k:1,m:'ar'},s=>{
 const ctrl=presets(s,[['−40',{v:-40,k:1}],['−5',{v:-5,k:1}],['64',{v:64,k:1,m:'l'}]])+fields(numeric(s,'v','8 位补码真值',-128,127),rangeF(s,'k','移位数',1,7,' 位'))+opts(s,'m',[['ur','逻辑右移'],['ar','算术右移'],['l','左移']]);
 const x=bin(s.v),left=s.m==='l',drop=left?x.slice(0,s.k):x.slice(-s.k),add=(s.m==='ar'?x[0]:'0').repeat(s.k);
 const res=left?x.slice(s.k)+add:add+x.slice(0,-s.k),v=parseInt(res,2),real=left?s.v*2**s.k:Math.floor((s.m==='ur'?mod(s.v,256):s.v)/2**s.k);
 return finish(s,ctrl,htmlBlock(bitRow(x)+`<div class="smrow">${left?'←':'→'} 移动 ${s.k} 格　丢弃 ${drop}　补入 ${add}</div>`+bitRow(res),'bitcenter')+readouts(['按无符号读',v],['按补码读',signed(v)],['结果十六进制',hex(v)+'H'])+explain(left?(real<-128||real>127?'数学结果 '+real+' 超过 8 位补码范围，左移后仅保留低 8 位。':'没有溢出，真值乘以 '+2**s.k+'。'):(s.m==='ur'?'将原位串按无符号数 '+mod(s.v,256)+' 读，左侧补 0。':'原符号位为 '+x[0]+'，保留符号并向负无穷取整。')+' 本次得到 '+real+'。'))
});
function fixed(v,n,s=2){const a=bin(v,n+s);return a.slice(0,s)+'.'+a.slice(s)}
function flagCalc(a,b,sub){
 const u=mod(a,256),v=mod(b,256),sum=u+(sub?255-v:v)+sub,word=sum&255;
 const cn=sum>255?1:0,cf=cn^sub,math=signed(u)+(sub?-1:1)*signed(v),of=+(math< -128||math>127);
 return {u,v,sum,word,cn,cf,math,of}
}
const doubleCases=[[26,23,0],[29,-20,0],[-23,-24,0],[27,29,1],[23,30,1],[-31,-25,1]];
lab('alu','加减法器与 CF、OF 信号灯',{mode:0,a:255,b:1,sub:0,ci:0},s=>{
 let ctrl=opts(s,'mode',[[0,'8 位加减'],[1,'习 3.4 / 3.5']]);
 if(s.mode){
  ctrl+=opts(s,'ci',doubleCases.map((t,j)=>[j,'3.'+(j<3?4:5)+'（'+(j%3+1)+'）']));
  const [a,b,k]=doubleCases[s.ci],y=k?-b:b,total=a+y,answer=fixed(total,5),flag=answer.slice(0,2);
  const name=t=>(t<0?'−':'')+'0.'+bin(Math.abs(t),5)+'₂';
  return finish(s,ctrl,labelCode('题目',name(a)+(k?' − ':' ＋ ')+name(b))+tbl(['对象','双符号补码','真值'],[['X',fixed(a,5),a+'/32'],[k?'−Y':'Y',fixed(y,5),y+'/32'],['和',answer,total+'/32']],2)+readouts(['符号位',flag],['判定',flag==='01'?'正溢出':flag==='10'?'负溢出':'未溢出',flag[0]!==flag[1]?'hot':'ok'])+explain('先把两数写成同一分母。五位小数的一位符号补码范围是 −32/32 至 31/32。本次真实分子是 '+total+'。'))
 }
 ctrl+=presets(s,[['FF＋01',{a:255,b:1,sub:0}],['7F＋01',{a:127,b:1,sub:0}],['05−06',{a:5,b:6,sub:1}],['习 3.11 加',{a:134,b:246,sub:0}],['习 3.11 减',{a:134,b:246,sub:1}]])+opts(s,'sub',[[0,'X ＋ Y'],[1,'X − Y']])+fields(numeric(s,'a','X 位串的无符号读数',0,255),numeric(s,'b','Y 位串的无符号读数',0,255));
 const r=flagCalc(s.a,s.b,s.sub),op=s.sub?'−':'＋';
 return finish(s,ctrl,tbl(['对象','8 位寄存器','十六进制','无符号','补码'],[['X',bin(r.u),hex(r.u)+'H',r.u,signed(r.u)],['Y',bin(r.v),hex(r.v)+'H',r.v,signed(r.v)],['结果',bin(r.word),hex(r.word)+'H',r.word,signed(r.word)]],2)+labelCode(s.sub?'X＋非 Y＋1':'X＋Y',bin(r.sum,9).slice(0,1)+' | '+bin(r.word))+readouts(['最高进位 C₈',r.cn],['CF · '+(s.sub?'借位':'进位'),r.cf,r.cf?'hot':''],['OF · 有符号溢出',r.of,r.of?'hot':''])+explain(`无符号真算 ${r.u}${op}${r.v}＝${r.u+(s.sub?-r.v:r.v)}。${s.sub?'减法 CF＝1⊕C₈。':'加法 CF＝C₈。'}有符号真算 (${signed(r.u)})${op}(${signed(r.v)})＝${r.math}，${r.of?'超出':'落在'} −128～127 的范围${r.of?'。':'内。'}`))
});
lab('array','三行部分积怎样相加',{u:5,v:3,negA:1,negB:0,booth:1},s=>{
 const neg=!!((s.negA^s.negB)&&s.u*s.v!==0);
 const a=s.negA?-s.u:s.u,b=s.negB?-s.v:s.v,prod=a*b;
 const code=x=>s.booth?bin(x,4):(x<0?'1':'0')+bin(Math.abs(x),3);
 const ctrl=opts(s,'booth',[[0,'原码阵列'],[1,'补码阵列']])+fields(rangeF(s,'u','|X|',0,7),rangeF(s,'v','|Y|',0,7))+opts(s,'negA',[[0,'＋X'],[1,'−X']])+opts(s,'negB',[[0,'＋Y'],[1,'−Y']]);
 const parts=arr(3).map(i=>{const bit=(s.v>>i)&1;return [`y${['₀','₁','₂'][i]}＝${bit}`,bitRow(bin(bit*s.u*(1<<i),6)),bit*s.u*(1<<i)]});
 return finish(s,ctrl,labelCode('输入码 '+code(a)+' × '+code(b),'大小 '+bin(s.u,3)+' × '+bin(s.v,3))+htmlBlock(`<span>点乘数位</span>${toggles(s,'v',3,['×4','×2','×1'])}`,'smallswitch')+tbl(['部分积','按权对齐','贡献'],[...parts,['大小之和',bitRow(bin(Math.abs(prod),6)),Math.abs(prod)]],3)+rail(['取大小','无符号阵列',s.booth&&neg?'求补后输出':'接回符号'],2)+labelCode(`(${a}) × (${b}) ＝ ${prod}`,s.booth?bin(prod,7):Number(neg)+bin(Math.abs(prod),6))+explain((s.booth?'补码方案先把负输入的大小取出。若积为负，输出再求补。':'原码方案将数值位直接相乘，单独异或符号位。')+'本实验保留七位，并统一用正零。'))
});
function mulTrace(n,x,y,booth){
 let reg=booth?mod(y,2**(n+1))*2:Math.abs(y),w=n+(booth?2:0),p=0;
 const rows=[],frames=[['起始','—','P 清零，Q 装入乘数'+(booth?'补码并在右端附加 0。':'大小，符号单独保存。'),p,reg]];
 for(let i=1;i<=n+(booth?1:0);i++){
  const pair=bin(reg,booth?2:1),sg=booth?(reg&1)-((reg>>1)&1):(reg&1),d=sg*(booth?x:Math.abs(x));
  const op=sg===0?'＋0':!booth?'＋|X|':sg>0?'＋X':'−X',before=p;
  p+=d;
  const pre=fixed(p,n);
  frames.push(['第 '+i+' 轮 · '+op,pair,`看${booth?'位对':'末位'} ${pair}，P ← ${fixed(before,n)} ＋ ${fixed(d,n)}。${i>n?'已处理乘数符号，停止移位。':'接下来把 P 和右半段一起移。'}`,p,reg]);
  if(i<=n){
   const bit=p&1;reg=(reg>>1)|(bit<<(w-1));p>>=1;
   frames.push(['第 '+i+' 轮 · 右移',pair,`P 的最低位 ${bit} 移到 Q 的最高位。P 左端补 ${booth&&p<0?1:0}，这是${booth?'算术':'逻辑'}右移。`,p,reg]);
  }
  rows.push([i,pair,op,pre,i<=n?fixed(p,n):'不再移位',bin(reg,w)])
 }
 const val=p*2**n+(booth?reg>>2:reg),ans=booth?fixed(val,2*n,1):(x*y<0?'1.':'0.')+bin(val,2*n);
 return {rows,frames,val,ans,w}
}
for(const booth of [false,true]){
 const combo=booth?[['例 3.11',{n:4,x:-9,y:-13}],['习 3.7（1）',{n:5,x:22,y:-3}],['习 3.7（2）',{n:6,x:-26,y:-29}],['课件 79',{n:4,x:13,y:-3}]]:[['例 3.10',{n:4,x:13,y:-11}],['习 3.6（1）',{n:5,x:-31,y:29}],['习 3.6（2）',{n:5,x:-26,y:-11}],['课件 70',{n:4,x:13,y:-3}]];
 lab(booth?'booth':'signmul',booth?'Booth 乘法逐轮回放':'原码乘法逐轮回放',{...combo[0][1],work:0},s=>{
  const {n,x,y}=s,den=2**n;
  const ctrl=opts(s,'work',[[0,'逐轮回放'],[1,'自己填 P、Q']],'练习方式')+presets(s,combo)+opts(s,'n',[3,4,5,6].map(v=>[v,v+' 位']),'小数位')+fields(numeric(s,'x','X 的分子',1-den,den-1,'/'+den),numeric(s,'y','Y 的分子',1-den,den-1,'/'+den));
  if(s.work==null)s.work=0;
  const res=mulTrace(n,x,y,booth),fs=res.frames,i=s.step,end=i===fs.length-1,[title,pair,msg,p,reg]=fs[i],rb=bin(reg,res.w);
  const signedMagnitude=t=>Number(t<0)+'.'+bin(Math.abs(t),n);
  const display=t=>booth?fixed(t,n,1):signedMagnitude(t);
  if(s.work)return paperMultiply(s,booth,res,ctrl,display);
  const hist=res.rows.slice(0,Math.floor(i/2)+(booth&&end?1:0));
  const vis=labelCode('X  '+display(x),'Y  '+display(y))+steps(s,fs.length)+htmlBlock(`<div><small>P · 部分积</small><code>${fixed(p,n)}</code></div><div><small>${booth?'Q 与附加位':'Q · 乘数区'}</small><code>${rb.slice(0,-(booth?2:1))}<mark>${rb.slice(-(booth?2:1))}</mark></code></div>`,'regs')+labelCode(title,(booth?'判定位对 ':'判定位 ')+pair)+explain(msg)+(end?explain(`<b>拼得 ${res.ans}</b>　真值 ${x*y}/${den*den}。${booth?'保留 P 的一位符号和全部小数，再接右半段最高的 '+n+' 位。':'保留 P 的低 '+n+' 位和 Q 全部，另加符号。'}`,'good'):'')+(hist.length?tbl(['轮',booth?'位对':'Q₀','操作','加后 P','移后 P',booth?'Q＋附加':'移后 Q'],hist,hist.length-1,'mulgrid'):'')+htmlBlock(labButton('直接看末轮与全表',{step:fs.length-1}),'row');
  return finish(s,ctrl,vis)
 },(s,p)=>{const b=2**s.n-1;s.x=limit(s.x,-b,b);s.y=limit(s.y,-b,b)})
}


function complementFloat(a,e,b,f,round,places=6){
 const scale=2**places;
 const hi=Math.max(e,f),common=Math.min(e,f),g=hi-common;
 const x=a*2**(e-common),y=b*2**(f-common),t=x+y;
 function bits(t,r){
   const i=bin(t,r+2);
   return i.slice(0,2)+'.'+i.slice(2,places+2)+(r>places?'('+i.slice(places+2)+')':'')
 }
 let r=g+places,w=hi,v=t/2**r,stepsN=0;
 while(v&&((v>0&&v<.5)||(v<0&&v>=-.5))){v*=2;w--;stepsN++}
 if(v>=1||v< -1){w++;stepsN--;v/=2}
 const s0=w;
 const full=Math.max(places,r-stepsN);
 const left=bits(Math.round(v*2**full),full);
 let m=Math.floor(v*scale+(round?.5:0)),delta=0;
 if(m>=scale){m=scale/2;w++;delta=1}
 if(m===-scale/2){m=-scale;w--;delta=-1}
 if(!t)w=0;
 return {hi,g,t,a:bits(x,r),b:bits(y,r),sum:bits(t,r),v,w,s0,m,left,stepsN,delta,math:a/scale*2**e+b/scale*2**f,stored:m/scale*2**w}
}
lab('fadd','补码浮点加法的五行草稿',{a:-43,e:-5,b:14,f:-2,round:1},s=>{
 const ctrl=presets(s,[['例 3.14',{a:-43,e:-5,b:14,f:-2}],['习 3.9（1）',{a:36,e:3,b:-26,f:2}],['习 3.9（2）',{a:-34,e:-5,b:-22,f:-4}],['右规',{a:48,e:2,b:48,f:2}],['抵消',{a:40,e:2,b:-40,f:2}]])+fields(numeric(s,'a','X 尾数分子',-64,63,'/64'),numeric(s,'e','X 真阶',-8,7),numeric(s,'b','Y 尾数分子',-64,63,'/64'),numeric(s,'f','Y 真阶',-8,7))+opts(s,'round',[[1,'0 舍 1 入'],[0,'截断']]);
 const x=complementFloat(s.a,s.e,s.b,s.f,s.round),op=x.stepsN>0?'左规 '+x.stepsN+' 次':x.stepsN<0?'右规 1 次':'不移位';
 const lines=[
 ['写数',fixed(s.a,6)+' × 2^('+s.e+')',fixed(s.b,6)+' × 2^('+s.f+')','双符号尾数保留 6 位小数。先比较两个真阶。'],
 ['对阶',x.a,x.b,'共同阶为 '+x.hi+'。'+(x.g?`${s.e<s.f?'X':'Y'} 的尾数算术右移 ${x.g} 位，括号里保留移出的位。`:'阶相等，无须移位。')],
 ['求和','尾数相加',x.sum,'在共同阶 '+x.hi+' 下相加，暂不丢弃附加位。'],
 ['规格化',x.t?op:'结果为零',x.t?x.left:'00.000000',x.t?'真阶变为 '+x.s0+'。负补码要让最高小数位与符号不同。':'全零不进入左规循环。'],
 ['舍入',s.round?'0 舍 1 入':'截去附加位',fixed(x.m,6),(x.t?'舍入前换算成 1/64 的倍数为 '+(x.v*64)+'。':'')+(x.delta?'舍入后还需再次规格化，真阶相应调整。':'检查符号位和最高小数位。')],
 ['查阶码',x.t?(x.w>7?'阶码上溢':x.w< -8?'阶码下溢':bin(x.w,5)+'，'+fixed(x.m,6)):'结果为零',x.w>7||x.w< -8?'超出范围':'存储值 '+x.stored,`真阶 ${x.w}，允许范围 −8～7。数学精确值为 ${x.math}。非零且阶码合法时，输出为双符号阶码、双符号尾数。`]];
 return finish(s,ctrl,running(s,lines)+tbl(['步骤','第一行 / 操作','第二行 / 结果'],lines.slice(0,s.step+1).map(r=>r.slice(0,3)),s.step,'history'))
});
function normExpr(v){if(!v)return '0';const a=Math.abs(v),e=Math.floor(Math.log2(a));return (v<0?'−':'')+(a/2**e).toString(2)+'₂ × 2^('+e+')'}
lab('ieeeadd','IEEE 加减与重新编码',{x:0.625,y:-12.25,minus:0},s=>{
 const ctrl=presets(s,[['习 3.10（1）',{x:.625,y:-12.25,minus:0}],['习 3.10（2）',{x:.625,y:-12.25,minus:1}],['例 3.16 的边界',{x:1.5*2**-126,y:2**-126,minus:1}],['抵消',{x:1.25,y:1.25,minus:1}],['同号进位',{x:1.25,y:1.5,minus:0}]])+opts(s,'minus',[[0,'X ＋ Y'],[1,'X − Y']]);
 const x=s.x,y=s.minus?-s.y:s.y,z=x+y,hi=Math.max(Math.floor(Math.log2(Math.abs(x))),Math.floor(Math.log2(Math.abs(y)))),r=fParts(fbits(z));
 const lines=[['拆字段',normExpr(x),normExpr(s.y),'先拆出两个操作数的符号和真实有效数。'],
 ['定符号',s.minus?'减 Y，翻转其符号':'加 Y，保留其符号',normExpr(y),'同号的数值相加，异号则比较绝对值后相减。'],
 ['对阶',(x/2**hi).toString(2)+'₂',(y/2**hi).toString(2)+'₂','取共同阶 '+hi+'。左、右分别是对齐后的两个带符号有效数。'],
 ['求和',(z/2**hi).toString(2)+'₂ × 2^('+hi+')',normExpr(z),'先看数学结果，再判断能否存成规格化数。'],
 ['编码',r.type,space4(hex(fbits(z),8))+'H',r.E===0?(z?'隐藏位改成 0，阶码字段为零。这里结果仍可精确保存。':'完全抵消，编码为正零。'):'本组结果能精确表示。E＝'+r.E+'，真阶 '+r.exp+'。']];
 return finish(s,ctrl,running(s,lines,s.step===4?floatWord(fbits(z)):labelCode(space4(hex(fbits(x),8))+'H',(s.minus?'− ':'＋ ')+space4(hex(fbits(s.y),8))+'H')))
});
lab('memory','两次读操作之间的空白',{access:80,gap:20,w:32},s=>{
 const total=s.access+s.gap;
 const ctrl=fields(rangeF(s,'access','存取时间',20,150,' ns',5),rangeF(s,'gap','恢复时间',0,80,' ns',5))+opts(s,'w',[8,16,32,64].map(v=>[v,v+' 位']),'每次读');
 const line=arr(3).map(i=>`<div class="memtick"><small>${i*total} ns 启动</small><div><span style="width:${s.access/total*100}%">${s.access} ns</span><i style="width:${s.gap/total*100}%"></i></div><b>${i*total+s.access} ns 读完</b></div>`).join('');
 return finish(s,ctrl,htmlBlock(line,'memline')+htmlBlock('实色段是读操作，斜线段为恢复时间。','legend')+readouts(['存取周期',total+' ns'],['三次读完',2*total+s.access+' ns'],['持续带宽',fmt(1000*s.w/8/total,2)+' MB/s'])+explain('下一次最早在 '+total+' ns 启动。以每次 '+s.w/8+' B 计算，带宽＝'+s.w/8+' B ÷ '+total+' ns。'))
});
function chipCalc(n,row,w,share){return {r:2**row,c:2**(n-row),addr:Math.max(row,n-row),pins:Math.max(row,n-row)+2+w*(share?1:2)}}
lab('chips','让行和列共用一排引脚',{n:16,row:8,w:1,share:0,phase:0},s=>{
 const ctrl=presets(s,[['习 4.8 · 64K×1',{n:16,row:8,w:1,share:0}],['习 4.2（9）· 2K×1',{n:11,row:5,w:1,share:0}],['习 4.2（3）· 4M×8',{n:22,row:11,w:8,share:1}],['16K×1',{n:14,row:7,w:1,share:0}]])+fields(rangeF(s,'row','行地址位数',1,s.n-1,' 位'))+opts(s,'share',[[0,'输入输出分开'],[1,'双向共脚']],'数据引脚')+opts(s,'phase',[[0,'先送行号'],[1,'再送列号']]);
 const v=chipCalc(s.n,s.row,s.w,s.share),used=s.phase?s.n-s.row:s.row;
 const pins=arr(v.addr).map(i=>`<span class="pin ${i<used?'used':''}">${i<used?(s.phase?'C':'R')+i:'—'}</span>`).join('');
 const chip=htmlBlock(`<div class="pins">${pins}</div><div class="chipcase"><span>${s.phase?'CAS 选列':'RAS 选行'}</span><div class="matrix">${arr(64).map(j=>`<i class="${(s.phase?j%8===4:Math.floor(j/8)===3)?'sel':''} ${j===28&&s.phase?'cell':''}"></i>`).join('')}</div><b>${v.r} 行 × ${v.c} 列<br>每单元 ${s.w} 位</b></div>`,'chipdrawer');
 return finish(s,ctrl,chip+htmlBlock('矩阵仅示意选通方向。小格数按比例缩略，实际行列数见上方。','legend')+readouts(['地址引脚',v.addr+' 根'],['地址＋数据',v.pins-2+' 根'],['再含 RAS、CAS',v.pins+' 根'])+explain(`地址线取 max(${s.row}, ${s.n-s.row})＝${v.addr}。数据按 ${s.share?'双向共脚':'输入输出分开'} 计 ${s.w*(s.share?1:2)} 根，未计 WE、电源和地。${s.n===11?'2K 兼顾少行和少引脚时选 32 行×64 列。':''}`))
});
function refreshCalc(rows,ms,ns){
 const period=ms*1000/rows,block=rows*ns/1000;
 return {period,dead:block,slots:Math.floor(period*1000/ns),split:ns*2/1000}
}
lab('refresh','三种刷新排在同一根时间轴上',{rows:256,ns:500,ms:2,mode:2},s=>{
 const ctrl=presets(s,[['图 4.14 · 集中',{rows:128,ns:500,ms:2,mode:0}],['课件第 51 张',{rows:128,ns:50,ms:2}],['习 4.9',{rows:256,ns:500,ms:2}],['习 4.10',{rows:128,ns:500,ms:2,mode:2}]])+fields(rangeF(s,'ns','每行刷新 / 读写',50,1000,' ns',50),rangeF(s,'ms','整片期限',1,8,' ms'))+opts(s,'mode',[[0,'集中刷新'],[1,'分散刷新'],[2,'异步刷新']]);
 const r=refreshCalc(s.rows,s.ms,s.ns),n=40,gap=Math.max(1,Math.min(10,r.slots));
 const visual=[['集中',i=>i>=28,'连续刷新 '+s.rows+' 行'],['分散',i=>i%2===1,'读写与刷新各一拍'],['异步',i=>i%gap===gap-1,'间隔至少留出一拍刷新']].map(([t,fn,desc],j)=>`<div class="strip ${j===s.mode?'sel':''}"><b>${t}</b><div>${arr(n).map(i=>`<i class="${fn(i)?'refreshing':''}"></i>`).join('')}</div></div>`).join('');
 return finish(s,ctrl,htmlBlock(visual,'refreshgrid')+htmlBlock('橙色为刷新，可读写时隙为蓝色。示意排布经过压缩，实际时长见计算。','legend')+readouts(['集中死时间',r.dead+' μs'],['分散读写周期',r.split+' μs'],['异步间隔上限',r.period+' μs'])+explain([`同一行并行刷新。${s.rows} 行 × ${s.ns/1000} μs＝${r.dead} μs，这一段不能访问。`,`每次普通读写后插入刷新，整片一遍需 ${fmt(r.split*s.rows)} μs，${r.split*s.rows<=s.ms*1000?'在期限内。':'不能满足期限。'}`,`整片 ${s.ms*1000} μs ÷ ${s.rows} 行。若按整拍最多隔 ${r.slots} 拍，也就是 ${fmt(r.slots*s.ns/1000)} μs。${s.ns>500?'若还要求每 1 μs 留一次完整访问，当前参数不能保证。':''}`][s.mode]))
});


/* Addressing and MIPS */
function relativePC(s){
 const pc=s.at+s.len,d=s.to-pc,n=s.n,ok=d>=-(2**(n-1))&&d<2**(n-1);
 return {pc,d,ok,lo:hex(d),hi:hex(Math.floor(d/256))}
}
lab('pc','在地址轴上找位移',{at:256,to:290,len:3,n:16},s=>{
 const {pc,d,ok,lo,hi}=relativePC(s);
 const ctrl=presets(s,[['习 5.7 ①',{at:256,to:290,len:3,n:16}],['习 5.7 ②',{at:128,to:110,len:3,n:16}],['例 5.3 ①',{at:8195,to:8202,len:2,n:8}],['例 5.3 ②',{at:8200,to:8193,len:2,n:8}],['试试越界',{at:10,to:180,len:2,n:8}]])+fields(numeric(s,'at','起点（十进制）',0,65535),numeric(s,'to','目标（十进制）',0,65535),numeric(s,'len','取指长度',1,8,'B'))+opts(s,'n',[[8,'8 位'],[16,'16 位']],'位移宽度');
 const mark=(v,t)=>[t,`${v} · ${v.toString(16).toUpperCase().padStart(4,0)}H`];
 const view=rail([mark(s.at,'当前 PC'),mark(pc,'取完本条'),mark(s.to,'跳到目标')],1)+labelCode(`${s.to} − (${s.at} ＋ ${s.len})`,`${d} B${ok?'':' · 越界'}`)+(ok?segments([[1,'位移低字节',lo+'H','c1'],...(s.n===16?[[1,'位移高字节',hi+'H','c2']]:[])])+explain(`位移补码为 <b>${space4(bin(d,s.n))}</b>。${d<0?`负数用 ${2**s.n} 加上这个位移。`:'非负时直接补齐位数。'}${s.n===16?'按低字节在前排列。':''}反算时，${pc} ＋ (${d}) ＝ ${s.to}。${s.len<1+s.n/8?'本次只演示位移算术，给定指令长度放不下操作码与该位移。':''}本实验按线性地址计算，不做地址回绕。`):explain(`${s.n} 位有符号位移只能表示 ${-(2**(s.n-1))} ～ ${2**(s.n-1)-1}，不能直接截低位。`,'care'));
 return finish(s,ctrl,view)
});
const addrMode=['直接','X1 变址','X2 变址','PC 相对'];
const calcEA=(mode,d)=>[0,0x37,0x1122,0x1234][mode]+(mode===3?signed(d):d);
lab('ea','拆开指令，定位操作数',{op:17,m:0,d:32},s=>{
 const ctrl=presets(s,[0x4420,0x2244,0x1322,0x3521].map(u=>[hex(u,4)+'H',{op:u>>10,m:(u>>8)&3,d:u&255}]))+opts(s,'m',addrMode.map((v,i)=>[i,bin(i,2)+' '+v]),'I')+fields(numeric(s,'op','OP（十进制）',0,63),numeric(s,'d','D（无符号码值）',0,255));
 const ea=calcEA(s.m,s.d),base=['0000','0037','1122','1234'][s.m],v=s.m===3?signed(s.d):s.d;
 return finish(s,ctrl,labelCode('指令字',hex((s.op<<10)|(s.m<<8)|s.d,4)+'H')+segments([[6,'OP · 6 位',bin(s.op,6),'c1'],[3,'I · 2 位',bin(s.m,2),'c2'],[8,'D · 8 位',bin(s.d,8),'c3']])+rail([[addrMode[s.m],base+'H'],['加上 D',v<0?'−'+hex(-v)+'H':hex(v)+'H'],['有效地址',hex(ea,4)+'H']],2)+explain(`${s.m===3?'相对位移按 8 位补码解读，取题面给定的 PC，无需再加指令长度。':'本题直接、变址的 D 按无符号偏移解读。'}算出了地址 ${hex(ea,4)}H，若再取操作数才写成 M[${hex(ea,4)}H]。`))
});
const opList=[['lw','lw'],['sw','sw'],['add','add'],['addi','addi'],['beq','beq']];
lab('mips','32 位指令切片器',{op:'lw',off:12,equal:1,rsBook:0},s=>{
 const op=s.op,br=op==='beq',r=op==='add',j=op==='j',mem=['lw','sw'].includes(op);
 const ctrl=opts(s,'op',[...opList,['j','j']],'助记符')+(r?opts(s,'rsBook',[[0,'课件第 83 张'],[1,'教材例 5.6']],'两组源寄存器'):'')+(r||j?'':fields(numeric(s,'off',br?'分支偏移（字）':mem?'偏移（字节）':'立即数',-32768,32767)))+(br?opts(s,'equal',[[1,'相等'],[0,'不等']],'两源寄存器'):'');
 const parts=r?[[6,'op',0],[5,'rs',s.rsBook?8:18],[5,'rt',s.rsBook?20:19],[5,'rd',17],[5,'shamt',0],[6,'funct',32]]:j?[[6,'op',2],[26,'target',0x1234]]:[[6,'op',{lw:35,sw:43,beq:4,addi:8}[op]],[5,'rs',17],[5,'rt',8],[16,'imm',s.off]];
 const bits=parts.map(([w,k,n])=>bin(n,w)).join(''),addr=(1000+s.off)>>>0,pc=0x2000,tar=(pc+4+s.off*4)>>>0,valid=addr%4===0;
 const asm=r?(s.rsBook?'add $s1, $t0, $s4':'add $s1, $s2, $s3'):j?'j 0x000048D0':br?`beq $s1, $t0, ${s.off}`:mem?`${op} $t0, ${s.off}($s1)`:`addi $t0, $s1, ${s.off}`;
 const action=r?(s.rsBook?'$s1 ← $t0 ＋ $s4':'$s1 ← $s2 ＋ $s3'):j?'PC ← 0000 48D0H':br?`PC ← ${hex(s.equal?tar:pc+4,8)}H`:op==='addi'?`$t0 ← ${1000+s.off}`:!valid?'字地址未对齐':op==='sw'?`M[${addr}] ← 9`:`$t0 ← M[${addr}]${addr===1012?' ＝ 77':''}`;
 const desc=r?((s.rsBook?'例 5.6 的源寄存器编号是 8、20。':'课件的源寄存器编号是 18、19。')+'两题的 rd 都是 17。末尾 100000 是加法的功能码。'):j?'令 PC＝2000H。取 PC＋4 的最高 4 位，接上目标字段和两个 0，即把这里的目标字段 1234H 左移两位。':br?`设 PC＝2000H。偏移乘 4，加到 2004H 上，候选目标是 ${hex(tar,8)}H。${s.equal?'两源相等，采用目标。':'两源不等，仍走顺序地址。'}`:`$s1 的编号是 17，里面的值是 1000。$t0 的编号是 8。${mem?'按字节算地址，计算结果限于 32 位。'+(valid?(op==='sw'?'把 $t0 的原值 9 写到内存。':'读取一个字。内存只有 M[1012] 给出了数值。'):'lw、sw 访问的字地址需要是 4 的倍数。'):'把符号扩展后的立即数加到寄存器值上。'}`;
 return finish(s,ctrl,labelCode((r?'R':j?'J':'I')+' 型',asm)+segments(parts.map(([w,k,n],i)=>[w,k+' · '+w,bin(n,w),'c'+(i%3+1)]),'widecode')+readouts(['指令字',hex(parseInt(bits,2),8)+'H'],['效果',action,mem&&!valid?'hot':'ok'])+explain(desc))
});


/* Follow the state changes at the end of a cycle. */
const opLabel={lw:'lw $t0,12($s1)',sw:'sw $t0,12($s1)',beq:'beq $s1,$t0,12',add:'add $s2,$s1,$t0',addi:'addi $t0,$s1,12'};
function tracePath(op,equal){
 const rt=op==='beq'&&equal?1000:9;
 const rows=[['取指','IR ← M[100]','PC ← 104','本实验地址用十进制。取出一条 4 字节指令，顺序 PC 前移 4。'],['译码','A ← R[rs]，B ← R[rt]',`A ＝ 1000，B ＝ ${rt}`,'读出寄存器。按该专用通路，这拍同时算出候选分支地址，只有分支成立才会采用。']];
 if(op==='beq')rows.push(['比较','比较 A 与 B',equal?'PC ← 152':'PC 保持 104',`分支候选地址为 104 ＋ 12 × 4 ＝ 152。${equal?'相等，写入 PC。':'不相等，保留顺序 PC。'}`]);
 else if(op==='lw'||op==='sw'){
  rows.push(['算地址','C ← A ＋ 12','C ＝ 1012','有效地址刚写入 C。这时内存与 $t0 都保留原值。']);
  if(op==='lw')rows.push(['读主存','DR ← M[C]','DR ＝ 77','数据从内存读出，暂存在 DR。寄存器堆的 RegWrite 尚未有效。'],['写回','$t0 ← DR','$t0 ＝ 77','写回到 rt，整条指令完成。']);
  else rows.push(['写主存','M[C] ← B','M[1012] ＝ 9','MemWrite 使能。把 $t0 的内容写进内存，不再需要寄存器写回。'])
 }else rows.push(['运算',op==='add'?'C ← A ＋ B':'C ← A ＋ 12',op==='add'?'C ＝ 1009':'C ＝ 1012','ALU 的结果只到达 C，寄存器堆还没有变。'],['写回',op==='add'?'$s2 ← C':'$t0 ← C',op==='add'?'$s2 ＝ 1009':'$t0 ＝ 1012',op==='add'?'R 型把结果送到 rd。':'I 型把结果送到 rt。']);
 return rows
}
lab('path','多周期 CPU 数据通路',{op:'lw',eq:1},s=>{
 const o=s.op,seq=tracePath(o,s.eq),i=s.step,load=o==='lw',store=o==='sw',r=o==='add',br=o==='beq',add=r||o==='addi',rt=br&&s.eq?1000:9;
 const ctrl=opts(s,'op',opList,'指令')+(br?opts(s,'eq',[[1,'相等'],[0,'不等']],'比较结果'):'')+labelCode('独立执行 · 初始 PC ＝ 100',opLabel[o]);
 const values=[br&&s.eq&&i>=2?152:104,i>=2&&!br?(r?1009:1012):i>=1&&!r?152:'—',store&&i>=3?9:77,load&&i>=3?77:'—',load&&i>=4?77:o==='addi'&&i>=3?1012:rt,r&&i>=3?1009:'—'];
 const chart=lineSvg(wire('M112 40H157',i===0)+wire('M276 40H336',i===1)+wire('M420 68V91H79V129',i===2)+wire('M145 158H213',i===3&&load)+wire('M211 158H173V103H485V68',i===3&&add)+wire('M335 158H394',i===3&&load)+wire('M457 129V69',i===4&&load)+wire('M361 68V112H287V129',i===3&&store)+wire('M37 129V68',br&&s.eq&&i===2)+box(4,12,108,56,'PC',values[0],!i||br&&s.eq&&i===2)+box(157,12,119,56,'IR',o,!i)+box(336,12,205,56,'寄存器堆',`$t0=${values[4]}  $s2=${values[5]}`,i===1||load&&i===4||add&&i===3)+box(4,129,141,56,'ALU / C',values[1],i===2)+box(213,129,122,56,'M[1012]',values[2],i===3&&!add)+box(394,129,131,56,'DR',values[3],load&&i===3));
 return finish(s,ctrl,running(s,seq,chart)+htmlBlock('蓝线表示本拍主要传送方向，省略部分中间寄存器与控制线。横杠表示该值未给出或本步不用。','muted fine'))
});
function barCompare(rows,lim=0){
 const max=Math.max(...rows.map(x=>x[1]),lim,1);
 return htmlBlock(rows.map(([k,n,label,cl])=>`<div class="barrow ${cl||''}"><span>${k}</span><div class="barbg"><i style="width:${n/max*100}%"></i>${lim?`<em style="left:${100*lim/max}%"></em>`:''}</div><b>${label}</b></div>`).join(''),'bars')
}
lab('cycles','单周期和多周期谁先结束',{one:925,many:325,ic:100,load:25},s=>{
 const ctrl=presets(s,[['例 6.2 / 6.4',{one:925,many:325,ic:100,load:25}],['缩短多周期节拍',{one:925,many:200,ic:100,load:25}]])+fields(rangeF(s,'one','单周期拍长',400,1500,' ps',5),rangeF(s,'many','多周期拍长',100,500,' ps'),rangeF(s,'load','lw 占比',0,77,'%'),numeric(s,'ic','指令总量',1,1000,'十亿条'));
 const pc=[s.load,10,11,2,77-s.load],t=[5,4,3,3,4],cpi=pc.reduce((v,n,i)=>v+n*t[i],0)/100,one=s.ic*s.one/1000,many=s.ic*s.many*cpi/1000;
 return finish(s,ctrl,tbl(['类型','lw','sw','条件转移','跳转','运算'],[['比例',...pc.map(n=>n+'%')],['拍数',...t]])+readouts(['多周期平均 CPI',fmt(cpi)],['等时拍长',fmt(s.one/cpi,2)+' ps'])+barCompare([['单周期',one,fmt(one)+' s'],['多周期',many,fmt(many)+' s','teal']])+explain(`多周期每条平均用时 ${fmt(cpi)} × ${s.many} ＝ ${fmt(cpi*s.many)} ps。${Math.abs(one-many)<1e-7?'刚好等时。':(one<many?'单周期':'多周期')+'先完成。'}只改 lw 比例时，用同样的份额从运算指令中调剂。拍长为假定值，实际实现还受关键路径约束。`))
});
const fetchA=[[0,'取指，PC 加 4','IRWrite · PCWrite · AluSrcB=1'],[1,'译码、取操作数','AluSrcB=3']];
const fetchB=[[0,'PC → AR、X','PCout · ARin · Xin'],[1,'PC 加 4','+4'],[2,'更新 PC、读主存','Zout · PCin · Read · DREin'],[3,'指令送入 IR','DRout · IRin']];
const opStates=[
 {lw:[[2,'计算地址','AluSrcA · AluSrcB=2'],[3,'读主存 → DR','IorD'],[4,'DR → rt','MemToReg · RegWrite']],sw:[[5,'计算地址','AluSrcA · AluSrcB=2'],[6,'B → 主存','MemWrite · IorD']],add:[[8,'两源相加','AluSrcA · AluCtrl'],[9,'C → rd','RegDst · RegWrite']],addi:[[10,'加立即数','AluSrcA · AluSrcB=2 · AluCtrl'],[11,'C → rt','RegWrite']],beq:[[7,'比较，若相等则跳转','Branch · PcSrc · AluSrcA']]},
 {lw:[[4,'基址 → X','Rout · Xin'],[5,'加位移','IR(I)out · ADD'],[6,'Z → AR','Zout · ARin'],[7,'读主存 → DR','Read · DREin'],[8,'DR → rt','DRout · Rin']],sw:[[9,'基址 → X','Rout · Xin'],[10,'加位移','IR(I)out · ADD'],[11,'Z → AR','Zout · ARin'],[12,'rt → DR','Rout · Rs/Rt · DRin'],[13,'DR → 主存','DREout · Write']],add:[[19,'rs → X','Rout · Xin'],[20,'加 rt','Rout · Rs/Rt · ADD'],[21,'Z → rd','Zout · RegDst · Rin']],addi:[[22,'rs → X','Rout · Xin'],[23,'加立即数','IR(I)out · ADD'],[24,'Z → rt','Zout · Rin']],beq:[[14,'rs → X','Rout · Xin'],[15,'比较并保存条件','Rout · Rs/Rt · SUB · PSWin'],[16,'PC → X','PCout · Xin'],[17,'加目标偏移','IR(A)out · ADD'],[18,'Z → PC','Zout · PCin']]}
];
lab('control','两张状态图的编号对照',{mode:0,op:'sw',eq:1},s=>{
 const ctrl=opts(s,'mode',[[0,'图 6.46 专用通路'],[1,'图 6.45 单总线']],'模型')+opts(s,'op',opList,'指令')+(s.op==='beq'?opts(s,'eq',[[1,'相等'],[0,'不等']],'比较结果'):'');
 const common=s.mode?fetchB:fetchA,body=opStates[s.mode][s.op],path=common.concat(s.mode&&s.op==='beq'&&!s.eq?body.slice(0,2):body),nav=steps(s,path.length),i=s.step,[state,title,signal]=path[i];
 const train=path.map(([num,act],j)=>`<button type="button" class="statebox ${j===i?'pick':''} ${j<common.length?'fetched':''}" data-jump="${j}"><b>S${num}</b><small>${act}</small></button>`).join(icon('chev',12));
 return finish(s,ctrl,nav+htmlBlock(train,'fsm')+labelCode(`S${state} · ${title}`,signal)+readouts(['本拍所在阶段',i<common.length?'公共阶段':'指令专有'],['无中断时次态','S'+(path[i+1]?.[0]??0)],['本路径拍数',path.length])+explain(s.mode?'单总线把传送拆开。公共段 S0～S3 完成取指，sw 在 S13 写内存。这里显示表 6.14 的主要信号。':'专用通路公共段为 S0 取指、S1 译码。sw 在 S6 写内存，lw、add、addi 分别在 S4、S9、S11 写寄存器堆。'))
});


lab('micro','一行微指令能做多少事',{c:4,a:5,group:2,chosen:0},s=>{
 const ctrl=fields(rangeF(s,'c','C 组判别测试码',0,15,' 种'),rangeF(s,'a','下址宽度',2,10,' 位'))+opts(s,'group',[[0,'A 组'],[1,'B 组'],[2,'C 组']],'展开');
 const c=15-s.c,count=9+7+7+c,width=19+s.a,k=[3,3,4][s.group],w=2**k;
 const mark=v=>!v?'空操作':v>c&&s.group===2?'判别测试':'命令 '+v;
 const bits=arr(w).map(v=>labButton(`<b>${bin(v,k)}</b><small>${mark(v)}</small>`,{chosen:v},v===s.chosen,'microcode '+(!v?'vacant':mark(v)==='判别测试'?'reserved':''))).join('');
 return finish(s,ctrl,segments([[9,'直接','9 位'],[3,'A','3 位'],[3,'B','3 位'],[4,'C','4 位'],[s.a,'下址',s.a+' 位']])+htmlBlock(bits,'microgrid')+labelCode(`${'ABC'[s.group]} · ${bin(s.chosen,k)}`,mark(s.chosen))+readouts(['可用微命令',count+' 种'],['同拍最多',11+Number(c>0)+' 条'],['控存总位数',2**s.a*width+' bit'])+explain(`示意分配取全 0 为空操作，C 的高端留作测试。命令数是 9 ＋ 7 ＋ 7 ＋ ${c}。三个编码组各至多选一条，${c?'本设置都还有命令可选。':'此时 C 没有可用命令。'}下址寻址 ${2**s.a} 行，每行 ${width} 位。改下址会改变总字长。`))
},(s,p)=>{if('group'in p)s.chosen=0});
lab('exception','断点放在哪条指令上',{event:0,branch:0},s=>{
 const ctrl=opts(s,'event',[[0,'缺页故障'],[1,'系统调用'],[2,'外设中断'],[3,'终止类事件']],'发生事件')+opts(s,'branch',[[0,'顺序继续'],[1,'转到 3000H']],'原定后继');
 const a=['2040H',s.branch?'3000H':'2044H','不保证返回'],p=s.event===0?0:s.event===3?2:1;
 const reasons=['本次访问没有完成，缺页处理完后应重新执行原指令。','系统调用按课本自陷模型理解，当前指令正常结束，处理完继续执行原定后继。','外设请求与指令独立，按指令边界响应。保存下一条原本要执行的指令地址。','严重错误可能无法恢复，不能直接推断可重启的断点。'];
 return finish(s,ctrl,rail([['当前',a[0]],['原定后继',a[1]]],p===2?-1:p)+readouts(['事件来源',s.event===2?'外部':'内部'],['EPC 教材模型',a[p],'ok'],['策略',['重试','继续','终止'][p]])+explain(reasons[s.event]+'这里独立设定后继地址来比较断点规则，省略具体体系结构的延迟槽或返回地址修正。'))
});
const stageTags=['IF','ID','EX','MEM','WB'],stageNames=['取指','译码','执行','访存','写回'];
function pipePlan(k,n,t){return {total:k+n-1,done:limit(t-k+1,0,n),active:Math.min(n,t)-limit(t-k,0,n)}}
lab('pipe','在时空图里走一拍',{n:4,k:5,sel:0},s=>{
 const {n,k}=s,ctrl=presets(s,[['图 7.4',{n:4,k:5}],['第 9 拍',{n:9,k:5,step:8}],['四段',{n:6,k:4}]])+fields(rangeF(s,'n','连续指令',1,12,' 条'))+opts(s,'k',[[4,'四段示意'],[5,'五段示意']]);
 const total=k+n-1,nav=steps(s,total),i=s.step,j=s.sel,t=i+1,ph=k===4?['S1','S2','S3','S4']:stageTags;
 const info=pipePlan(k,n,t);
 const grid=tbl(['指令 / 拍',...arr(total).map(c=>`<button class="tickjump ${c===i?'now':''}" data-jump="${c}">${c+1}</button>`)],arr(n).map(r=>['I'+(r+1),...arr(total).map(c=>c<r||c>=r+k?`<span class="void ${c===i?'now':''}"></span>`:`<button class="cell phase${c-r} ${c===i?'now':''} ${c===i&&j===r?'hit':''}" data-lab="${esc(JSON.stringify({sel:r,step:c}))}" title="I${r+1} 的第 ${c-r+1} 段，拍 ${c+1}">${ph[c-r]}</button>`)]) , -1,'pipegrid');
 const desc=i>=j&&i<j+k?`选中 I${j+1}，当前在第 ${t-j} 段 ${ph[i-j]}${k===5?'（'+stageNames[i-j]+'）':''}。`:`I${j+1}${i<j?' 还在等待进入。':' 已经完成。'}`;
 return finish(s,ctrl,nav+grid+readouts(['第 '+t+' 拍末完成',info.done+' / '+n,'ok'],['本拍忙碌的段',info.active+' / '+k],['共用',total+' 拍'])+explain(desc+'横向看指令，纵向看同一拍。点有色格子定位，表较宽时可横向滑动。'))
},(s,p)=>{if(!('sel'in p))s.sel=0});
lab('pace','谁拖慢了整条流水线',{if:2,id:3,ex:5,mem:4,wb:2,n:6,over:0},s=>{
 const values=stageTags.map(x=>s[x.toLowerCase()]),sum=values.reduce((a,b)=>a+b,0),max=Math.max(...values),per=max+s.over,slow=stageTags.filter((x,i)=>values[i]===max);
 const ctrl=presets(s,[['五段示例',{if:2,id:3,ex:5,mem:4,wb:2,n:6,over:0}],['只缩短 IF',{if:1,id:3,ex:5,mem:4,wb:2,n:6,over:0}],['再缩短 EX',{if:1,id:3,ex:3,mem:4,wb:2,n:6,over:0}],['五段平衡',{if:3,id:3,ex:3,mem:3,wb:3,n:6,over:0}]])+fields(...stageTags.map(t=>rangeF(s,t.toLowerCase(),t,1,10,' ns')),rangeF(s,'over','寄存器开销',0,3,' ns',.1),numeric(s,'n','指令数',1,10000,'条'));
 const chain=s.n*sum,time=(s.n+4)*per;
 return finish(s,ctrl,barCompare(values.map((v,i)=>[stageTags[i],v,v+' ns',v===max?'orange':'']))+readouts(['同步拍长',fmt(per)+' ns'],['流水总时间',fmt(time)+' ns'],['相对串行',fmt(chain/time,3)+' 倍'])+explain(`最慢段为 ${slow.join('、')}。流水线共 ${s.n+4} 拍。对照的非流水机器按一条 ${sum} ns、连续 ${s.n} 条，共 ${chain} ns 计算。${time>chain?'填充和开销使这个例子反而更慢。':'只缩短非瓶颈段，不会缩短当前流水拍长。'}`))
});


/* Buses */
lab('band','一拍能送几个字节',{w:32,f:400,n:1},s=>{
 const gb=s.w/8*s.f*s.n/1000,ctrl=presets(s,[['例 8.1',{w:32,f:400,n:1}],['课件第 12 张',{w:64,f:400,n:4}]])+opts(s,'w',[8,16,32,64,128].map(k=>[k,k+' bit']),'位宽')+opts(s,'n',[1,2,4,8].map(k=>[k,k+' 次']),'每拍传送')+fields(rangeF(s,'f','主频',50,2000,' MHz',50));
 const z=htmlBlock(arr(s.n).map(j=>`<div class="pack"><small>第 ${j+1} 次</small>${arr(s.w/8).map(k=>'<i></i>').join('')}</div>`).join(''),'packets');
 return finish(s,ctrl,z+labelCode('每格 1 B · 一拍合计',s.w*s.n/8+' B')+readouts(['每秒传送次数',s.f*s.n+' MT/s'],['峰值',fmt(gb)+' GB/s','ok'],['相对例 8.1',fmt(gb/1.6)+' 倍'])+explain(`${s.w} ÷ 8 × ${s.f} × ${s.n} ＝ ${fmt(gb*1000)} MB/s。频率是拍数，MT/s 已经包含每拍的传送次数。`))
});
lab('serial','一帧里有多少有效位',{mode:0,par:1,fps:120,d:7,stop:1,way:1,lanes:40,rate:8,enc:1},s=>{
 let ctrl=opts(s,'mode',[[0,'例 8.2 字符帧'],[1,'例 8.3 多通道']]);
 if(s.mode===0){
  ctrl+=opts(s,'par',[[0,'无'],[1,'加 1 位']],'校验')+fields(numeric(s,'fps','每秒帧数',1,100000),rangeF(s,'d','数据位',5,9),rangeF(s,'stop','停止位',1,2));
  const bits=1+s.d+s.par+s.stop;
  return finish(s,ctrl,segments([[1,'起始','1'],[s.d,'数据',s.d+' 位'],...(s.par?[[1,'校验',1]]:[]),[s.stop,'停止',s.stop]])+readouts(['线路波特率',s.fps*bits+' Bd'],['有效位率',s.fps*s.d+' bit/s'],['有效占比',fmt(s.d/bits*100,2)+'%'])+explain(`一帧 ${bits} 位，共 ${s.fps} 帧，每个码元传 1 bit。在帧率固定时加校验只提高所需线路速率，不增加数据位数。`))
 }
 ctrl+=opts(s,'way',[[1,'单向'],[2,'全双工合计']],'方向')+opts(s,'enc',[[1,'128 / 130'],[0,'8 / 10']],'编码')+fields(numeric(s,'rate','每路原始位率',1,100,'Gbit/s',.5),rangeF(s,'lanes','并行路数',1,64));
 const eff=s.enc?128/130:.8,gb=s.rate*s.lanes*eff/8;
 return finish(s,ctrl,barCompare([['单向原始',s.rate*s.lanes/8,fmt(s.rate*s.lanes/8,3)+' GB/s'],['单向有效',gb,fmt(gb,3)+' GB/s','teal']])+readouts(['编码效率',fmt(eff*100,3)+'%'],[s.way===1?'单向理论值':'双向合计',fmt(gb*s.way,3)+' GB/s','ok'])+explain(`${s.rate} × ${s.enc?'(128/130)':'(8/10)'} × ${s.lanes} ÷ 8${s.way===2?' × 2':''}。仅在题目要求双向同时传输的合计值时乘 2。`))
});
function arbResult(n,mode,start,mask,reverse){
 const order=arr(n).map(i=>mode===1?(start-1+i)%n:mode===2&&reverse?n-1-i:i);
 const win=order.find(x=>mask>>x&1),visited=win==null?[]:order.slice(0,order.indexOf(win)+1);
 return {win,visited,wires:[3,2+Math.ceil(Math.log2(n)),2*n+1][mode]}
}
lab('arbiter','谁拿到总线使用权',{n:8,mode:0,start:2,mask:21,reverse:0},s=>{
 const ctrl=presets(s,[['8 台 · 独立请求',{n:8,mode:2,mask:21,reverse:0}],['10 台 · 计数器',{n:10,mode:1,mask:21,start:2}],['撤销请求',{mask:0}]])+opts(s,'mode',[[0,'链式查询'],[1,'计数器查询'],[2,'独立请求']])+opts(s,'n',[4,8,10,12].map(i=>[i,i+' 台']),'设备数量')+(s.mode===1?fields(rangeF(s,'start','开始编号',1,s.n)):s.mode===2?opts(s,'reverse',[[0,'小号优先'],[1,'大号优先']],'示例策略'):'');
 const {win,visited,wires}=arbResult(s.n,s.mode,s.start,s.mask,s.reverse);
 const blocks=arr(s.n).map(i=>labButton(`<strong>${i+1}</strong><small>${i===win?'获准':s.mask>>i&1?'请求':'空闲'}</small>`,{mask:s.mask^(1<<i)},!!(s.mask>>i&1),'device '+(i===win?'winner':''))).join('');
 const detail=['BR ＋ BG ＋ BS',`BR ＋ BS ＋ ${wires-2} 根编号线`,`${s.n} 根请求 ＋ ${s.n} 根许可 ＋ BS`][s.mode];
 return finish(s,ctrl,htmlBlock('点击设备提出或撤销请求','fine muted')+htmlBlock(blocks,'devices')+labelCode(s.mode===2?'并行选择':s.mode===1?'查询顺序':'许可传递',win==null?'总线空闲':s.mode===2?'设备 '+(win+1)+' 获准':visited.map(v=>v+1).join(' → '))+readouts(['本轮获胜者',win==null?'—':'设备 '+(win+1)],['线数（含忙线）',wires+' 根'])+explain(detail+'。'+['许可从设备 1 沿链向后，遇到第一个请求就停止。','显示编号从 1 开始，编码只需表示 n 种不同状态，查到末尾会回到 1。','请求同时到达仲裁器，由选定的优先级规则比较。'][s.mode]))
},(s,p)=>{s.start=Math.min(s.start,s.n);s.mask&=(1<<s.n)-1});
const handFrames=[['空闲','REQ ＝ 0','ACK ＝ 0','总线空闲，两个信号均为低。'],['发请求','REQ ↑','主设备发起','先给出请求，等对方回应。'],['给应答','ACK ↑','从设备确认','从设备看到了请求，置应答。'],['撤请求','REQ ↓','主设备确认收到','主设备看到 ACK 之后撤销 REQ。'],['撤应答','ACK ↓','从设备结束','从设备看到 REQ 撤销后，才撤销 ACK。四个边沿，三个依赖。']];
lab('timing','等待周期与异步握手',{mode:0,wait:2,words:1,f:1000,kind:2},s=>{
 let ctrl=opts(s,'mode',[[0,'例 8.4 同步读'],[1,'握手波形']]);
 if(!s.mode){
  ctrl+=fields(rangeF(s,'wait','存储器等待',0,10,' 拍'),rangeF(s,'words','连续数据',1,8,' 字'),rangeF(s,'f','时钟频率',100,2000,' MHz',100));
  const t=1+s.wait+s.words,ns=t*1000/s.f,bw=8*s.words/ns,peak=8*s.f/1000;
  return finish(s,ctrl,segments([[1,'地址','1 拍'],...(s.wait?[[s.wait,'等待',s.wait+' 拍']]:[]),[s.words,'数据',s.words+' 拍']])+barCompare([['理论峰值',peak,fmt(peak,3)+' GB/s'],['实际有效',bw,fmt(bw,3)+' GB/s','teal']])+labelCode(`${t} 拍 · 有效 ${s.words*8} B`,fmt(ns,3)+' ns')+explain(`64 位即 8 字节。有效带宽 ＝ ${s.words*8} B ÷ ${fmt(ns,4)} ns。多字情形假设只发一次地址，只等一次，后面每拍返回一个字。`))
 }
 ctrl+=opts(s,'kind',[[2,'全互锁'],[1,'半互锁'],[0,'非互锁']],'撤销规则');
 const f=handFrames.map(r=>r.slice());
 if(s.kind!==2)f[4]=['撤应答','ACK ↓','定时撤销','从设备定时撤销应答，无须等待 REQ 下降。图示是一种可能的顺序。'];
 if(s.kind===0)f[3]=['撤请求','REQ ↓','定时撤销','主设备定时撤销，无须等 ACK，若接收太慢可能漏掉请求。'];
 const x=80+s.step*94;
 const wave=`<svg class="wave" role="img" aria-label="请求与应答波形" viewBox="0 0 550 134"><text x="12" y="42">REQ</text><text x="12" y="103">ACK</text>${arr(5).map(k=>`<path d="M${80+k*94} 6v119" class="dashed"/>`).join('')}<rect x="${x}" y="4" width="90" height="122" rx="6" fill="var(--tint)"/><path d="M80 50H174V16H362V50H546" class="trace"/><path d="M80 111H268V77H456V111H546" class="trace alt"/></svg>`;
 return finish(s,ctrl,running(s,f,wave)+htmlBlock(['两端各自定时撤销，波形先后顺序只是示意。','主设备等到应答再撤请求，从设备定时撤应答。','双方撤销均以观察到对方的信号变化为条件。'][s.kind],'muted fine'))
});


/* I/O */
lab('ports','试着从设备读一个字节',{unified:1,status:0,tries:0,reg:0,msg:'先向控制端口写入读命令。'},s=>{
 const ctrl=opts(s,'unified',[[1,'统一编址'],[0,'独立编址']],'地址空间');
 const f=s.status,ready=f===2,read=s.unified?'LOAD':'IN',write=s.unified?'STORE':'OUT';
 const ops=[['写命令',{cmd:1}],['查状态',{cmd:2}],['读数据',{cmd:3}]];
 const buttons=htmlBlock(ops.map(([k,p])=>labButton(k,p,false,'opbutton')).join(''),'opts ops');
 return finish(s,ctrl,buttons+rail([['控制端口',f?'已启动':'待命'],['状态端口',ready?'就绪 1':'就绪 0'],['数据端口',ready?'41H':'—'],['CPU 寄存器',s.reg?'41H':'—']],f)+labelCode('本次查询 '+s.tries+' 次',s.msg)+tbl(['示意地址','端口','该操作用的指令'],[['F002H','控制',write+' · 写命令'],['F001H','状态',read+' · 查就绪'],['F000H','数据',read+' · 读字节']])+explain((s.unified?'这些端口占用主存地址空间，使用访存指令。':'端口号属于独立的 I/O 地址空间，使用专门指令。')+'本例把等待简化成两次查询的时间，读走后就绪位自动清零。'))
},(s,p)=>{
 if(p.cmd===1){
  if(s.status===1||s.status===2)s.msg='上次读取尚未结束，先查状态并取走数据。';
  else Object.assign(s,{status:1,tries:0,msg:'已发命令，设备正在准备。'})
 }
 if(p.cmd===2){
  if(s.status===1){s.tries++;if(s.tries>=2)s.status=2}
  else if(s.status===2)s.tries++;
  s.msg=s.status===2?'读到就绪位 1，现在可以取数据。':s.status===1?'读到 0，稍后再查一次。':'没有正在进行的传送，请先发命令。'
 }
 if(p.cmd===3){
  if(s.status===2)Object.assign(s,{reg:65,status:3,msg:'已收到 41H，就绪位清零。'});
  else s.msg='就绪位为 0，不应读取，CPU 原值保持。'
 }
});
function serviceRate(mbs,f,n,cost){const rate=mbs*1e6/n;return {rate,pct:mbs*cost*100/(f*n),max:f*n/cost}}
lab('poll','检查一次和搬一次的代价',{mode:0,hits:50,checks:50,rate:20,f:200,req:40000,us:40},s=>{
 let ctrl=opts(s,'mode',[[0,'9.1 鼠标'],[1,'9.1 按块'],[2,'9.1 逐字节'],[3,'9.2 请求间隔']]);
 if(s.mode===3){
  ctrl+=fields(numeric(s,'req','每秒请求',1,1000000,'次'),rangeF(s,'us','一次服务用时',1,100,' μs'));
  const t=1e6/s.req,pct=s.us/t*100;
  return finish(s,ctrl,barCompare([['请求间隔',t,fmt(t)+' μs'],['服务用时',s.us,s.us+' μs',s.us>t?'orange':'teal']])+readouts(['服务时间需求',fmt(pct,4)+'%'],['每次余量',fmt(t-s.us,4)+' μs'])+explain(`10⁶ ÷ ${s.req} ＝ ${fmt(t)} μs。${s.us>t?'上次还没处理完，下次请求已到，单纯改变通知方式也无法消除积压。':'本模型能在下一次到达前或恰好到达时完成。'}`,s.us>t?'care':'good'))
 }
 ctrl+=fields(numeric(s,'f','CPU 主频',1,5000,'MHz'),...(s.mode===0?[numeric(s,'checks','每秒检查',1,1000,'次'),numeric(s,'hits','其中成功',0,1000,'次')]:[rangeF(s,'rate','设备速率',1,60,' MB/s')]));
 if(s.mode===0){
  const hits=Math.min(s.hits,s.checks),a=s.checks*400,b=hits*13;
  return finish(s,ctrl,barCompare([['查询',a,a+' 拍'],['传输',b,b+' 拍','teal']])+readouts(['每秒总开销',(a+b)+' 拍'],['占用率',fmt((a+b)/(s.f*1e4),7)+'%'])+explain(`${s.checks} × 400 ＋ ${hits} × 13。即使一次也没有数据，查询仍要花 ${a} 拍。${s.hits>s.checks?'成功次数不能超过检查次数，已按检查次数计算。':''}`))
 }
 const m=s.mode===1,n=m?512:1,cost=m?2045:505,{rate,pct}=serviceRate(s.rate,s.f,n,cost);
 return finish(s,ctrl,segments([[90,'启动','90'],[400,'查询','400'],[m?1555:15,'传输',m?'1555':'15']])+readouts(['每秒服务次数',fmt(rate,3)],['搬 512 B 花费',cost*512/n+' 拍'],['需求比例',fmt(pct,3)+'%',pct>100?'hot':'ok'])+explain(`按一次成功查询计，每次搬 ${n} B，花费 ${cost} 拍。${m?'整块只付一次固定开销。':'每字节重复一次启动和查询，搬同一块要付 512 遍。'}${pct>100?'超过 100%，无法持续。':''}`))
});
const irqNames=['A','B','C'],irqBits=[4,2,1],seqNames=['ABC','ACB','BAC','BCA','CAB','CBA'];
function irqTrace(order,offset){
 const masks=irqNames.map(a=>irqNames.map(b=>Number(order.indexOf(b)>=order.indexOf(a))).join(''));
 const arrivals=offset?[0,30,40]:[0,0,0],remaining=arrivals.map(()=>offset?20:1),frames=[],stack=['主'],segments=[];
 let time=0,irr=0;
 const who=()=>stack[stack.length-1],imr=()=>who()==='主'?0:parseInt(masks[irqNames.indexOf(who())],2);
 const push=(title,reason)=>frames.push({time,title,reason,who:who(),mask:imr(),irr,open:irr&~imr(),pause:stack.slice(0,-1),seg:segments.length});
 function enter(){const newcomers=[];arrivals.forEach((a,i)=>{if(time===a){irr|=irqBits[i];newcomers.push(irqNames[i])}});return newcomers}
 let first=enter();push('请求到达',first.join('、')+' 请求。主程序屏蔽字为 000，先查看硬件的响应顺序。');
 for(let guard=0;guard<30;guard++){
  const match=irqBits.findIndex(v=>v&(irr&~imr()));
  if(match>=0){
   const next=irqNames[match],from=who(),word=bin(imr(),3);
   irr&=~irqBits[match];stack.push(next);
   push('进入 '+next,`原先 ${from} 的屏蔽字为 ${word}。在获准的请求中按 A ＞ B ＞ C 选 ${next}，保存 ${from}，载入 ${next} 的屏蔽字。`);
   continue
  }
  const cur=who(),i=irqNames.indexOf(cur),arriving=Math.min(...arrivals.filter(x=>x>time)),end=Math.min(arriving,i===-1?Infinity:time+remaining[i]);
  if(!Number.isFinite(end))break;
  const used=end-time;segments.push([cur,time,end]);time=end;
  if(i!==-1){remaining[i]-=used;if(!remaining[i]){stack.pop();push('返回 '+who(),cur+' 服务完成。按栈顶记录恢复 '+who()+' 及其原有的屏蔽状态。')}}
  const more=enter();
  if(more.length)push(more.join('、')+' 到达',more.join('、')+' 发出新请求，检查 '+who()+' 的屏蔽字。'+(who()==='主'?'':who()+' 还剩 '+remaining[irqNames.indexOf(who())]+' μs。'))
 }
 return {masks,frames,segments}
}
lab('irq','看着中断嵌套入栈、出栈',{order:'ABC',offset:0},s=>{
 let ctrl=presets(s,[['表 9.3 左',{order:'ABC',offset:0}],['表 9.3 右',{order:'CBA',offset:0}],['课件第 48 张',{order:'ACB',offset:1}]])+opts(s,'offset',[[0,'同时'],[1,'0、30、40 μs']],'A、B、C 到达');
 ctrl+=opts(s,'order',seqNames.map(k=>[k,k.split('').join('＞')]),'处理优先级');
 const {masks,frames,segments:seg}=irqTrace(s.order,s.offset),nav=steps(s,frames.length),i=s.step,f=frames[i],path=frames.slice(0,i+1).map(k=>k.who).filter((a,j,all)=>a!==all[j-1]);
 const graph=s.offset?htmlBlock(seg.map(([task,a,b],j)=>`<div class="irqbar ${j<f.seg?'past':''}" style="flex:${b-a}"><b>${task}</b><small>${a}–${b}</small></div>`).join(''),'irqline'):'';
 return finish(s,ctrl,labelCode('A / B / C 的屏蔽字',masks.join(' / '))+nav+graph+labelCode((s.offset?f.time+' μs · ':'')+f.title,path.join(' → '))+readouts(['待处理 IRR',bin(f.irr,3)],['当前 IMR',bin(f.mask,3)],['放行的请求',bin(f.open,3),'ok'],['暂停栈 · 右为顶',f.pause.join(' → ')||'空'])+explain(f.reason)+htmlBlock('位序 ABC，1 为屏蔽。硬件响应顺序恒为 A ＞ B ＞ C。'+(s.offset?'各服务需 20 μs，横条展示整个安排，着色段已执行。':'这里只演示响应与恢复顺序，忽略现场保护和响应耗时。'),'fine muted'))
});
lab('io','一秒钟的 CPU 够不够',{rate:20,f:200,n:512,cost:2045,seek:0},s=>{
 const ctrl=presets(s,[['例 9.4 · 20 MB/s',{rate:20,f:200,n:512,cost:2045,seek:0}],['60 MB/s',{rate:60,f:200,n:512,cost:2045,seek:0}]])+fields(rangeF(s,'rate','硬盘速率',1,120,' MB/s',.1),numeric(s,'f','CPU 主频',10,5000,'MHz'),numeric(s,'n','每块字节',1,4096,'B'),numeric(s,'cost','每块开销',1,100000,'拍'))+htmlBlock(labButton(s.seek?'回到设定速率':'找临界速度',{seek:+!s.seek},!!s.seek),'opts');
 const max=s.f*s.n/s.cost,r=s.seek?max:s.rate,{rate,pct:raw}=serviceRate(r,s.f,s.n,s.cost),pct=s.seek?100:raw;
 return finish(s,ctrl,labelCode(s.seek?'临界速率 · 代入理论值':'当前速率',fmt(r,5)+' MB/s')+barCompare([['CPU 可供',100,'100%'],['实际需求',pct,fmt(pct,3)+'%',pct>100?'orange':'teal']],100)+readouts(['每秒块数',fmt(rate,3)],['每秒需求',fmt(rate*s.cost/1e6,3)+' M拍'],['还能做别的',fmt(Math.max(0,100-pct),3)+'%'])+explain(`${pct>100?'需求超过 100%，这台 CPU 不能持续处理。':pct===100?'恰好用完所有时间，没有余量。':'理论上可处理，余下时间可用于别的工作。'}临界速度 ＝ ${s.f} × ${s.n} ÷ ${s.cost} ＝ ${fmt(max,5)} MB/s。修改块大小时开销独立保留，请按假设一起调整。`,pct>=100?'care':'good'))
},(s,p)=>{if('rate'in p)s.seek=0});


/* Paper-and-pencil mode.  A row is checked before later rows are shown. */
function pqInput(id,title,placeholder){
 return `<label><span>${title}</span><input type="text" data-pq="${id}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="30" placeholder="${placeholder}" aria-label="${title}"><small></small></label>`
}
function paperMultiply(s,isBooth,res,ctrl,display){
 const n=s.n,i=limit(s.step,0,res.rows.length-1),end=i===res.rows.length-1,lo=isBooth?2:1,skip=isBooth&&end;
 const [r,pair]=res.rows[i],p=i===0?fixed(0,n):res.rows[i-1][4],q=i===0?bin(res.frames[0][4],res.w):res.rows[i-1][5];
 const expected=(isBooth?['＋0','＋X','−X']:['＋0','＋|X|']);
 const actions=expected.map((op,k)=>`<label><input type="radio" name="pqop" value="${k}"><span>${op}</span></label>`).join('');
 const gap='00.'+'0'.repeat(n);
 const goal=`<div class="pqpad"><div class="row between flexwrap"><h3>第 ${r} / ${res.rows.length} 轮</h3><span class="fine muted">${skip?'最后一次只加不移':'先算 P，再把 P 和 Q 一起右移'}</span></div>
 <div class="regs"><div><small>本轮开始时 P</small><code>${p}</code></div><div><small>本轮开始时 Q${isBooth?'（含附加位）':''}</small><code>${q.slice(0,-lo)}<mark>${q.slice(-lo)}</mark></code></div></div>
 <div class="pqops"><span>看 ${pair}，本轮做什么？</span>${actions}</div>
 <div class="pqfields">${pqInput('add','加后 P',gap)}${skip?'':pqInput('p','移后 P',gap)+pqInput('q',isBooth?'移后 Q（含附加位）':'移后 Q','0'.repeat(res.w))}</div>
 <div class="row flexwrap">${act('pqcheck','核对本轮','btn primary sm') }${act('pqreveal','只看本轮答案','textbtn') }${i?labButton(icon('left',15)+'前一轮',{step:i-1}):''}</div>
 <div id="pqnudge" role="status"></div></div>`;
 const title=labelCode('X  '+display(s.x),'Y  '+display(s.y));
 const hist=i?tbl(['轮','判定','操作','加后 P','移后 P',isBooth?'Q 与附加位':'移后 Q'],res.rows.slice(0,i),i-1,'mulgrid'):'';
 return finish(s,ctrl,title+goal+explain(isBooth?'从高到低读最右两位。P 保留双符号位，Q 由乘数补码和右侧附加位组成。最后一次计算只写加后 P。':'符号单独存。P 有两格整数位置保存进位，Q 起始只装乘数的大小。请写全前导 0。')+hist)
}
function checkPQ(reveal){
 const {s,d}=sim,isBooth=d.id==='booth',res=mulTrace(s.n,s.x,s.y,isBooth),i=s.step,end=i===res.rows.length-1,skip=isBooth&&end;
 const [r,pair,op,after,p,q]=res.rows[i],selected=$('input[name=pqop]:checked'),opIx=['＋0',isBooth?'＋X':'＋|X|','−X'].indexOf(op),opOK=Number(selected?.value)===opIx;
 const curr=$('#pqnudge'),items=$$('[data-pq]'),test={add:after,p,q};
 let misses=[],hit=0;
 $('.pqops').classList.toggle('error',!reveal&&!opOK);
 for(const el of items){
  const k=el.dataset.pq,need=test[k],value=el.value.trim().normalize('NFKC').replace(/\s/g,'');
  const same=value===need||value===need.replace('.','');
  const hint=!value?'还没写':!/^[01]+(?:\.[01]+)?$/.test(value)?'只填二进制位，P 可带小数点':value.replace('.','').length!==need.replace('.','').length?'需要 '+need.replace('.','').length+' 位，核对前导位':k==='add'?'检查本轮加数和符号位':k==='p'?'检查最高位补入的值':'检查 P 的末位和 Q 的移位方向';
  el.classList.toggle('err',!reveal&&!same);el.classList.toggle('pass',!reveal&&same);
  el.nextElementSibling.textContent=reveal?'':same?'这一栏对了':hint;
  if(!same)misses.push(k);else hit++
 }
 const pass=opOK&&!misses.length;
 if(pass||reveal){
  const ans=`第 ${r} 轮做 ${op}，加后 P＝${after}。${skip?'处理到乘数符号，停止移位。':`移后 P＝${p}，Q＝${q}。`}`;
  const more=end?explain(`拼接结果为 <b>${res.ans}</b>，真值为 ${s.x*s.y}/${2**(s.n*2)}。${isBooth?'删去重复的符号位，接 Q 高端的 '+s.n+' 位。':'记得按两个操作数的符号异或得到积的符号。'}`,'good'):'';
  curr.innerHTML=explain((pass&&!reveal?'本轮全对。':'本轮参考。')+ans,pass&&!reveal?'good':'')+more+asRow(labButton(end?'从第一轮重练':'进入下一轮'+go,{step:end?0:i+1},false,'solid')+labButton('看这一轮的回放',{work:0,step:Math.min(2*i+2,res.frames.length-1)}),'flexwrap');
 }else{
  const first=!opOK?(isBooth?'先核对位对。01 加 X，10 减 X，00 或 11 加 0。':'先看 Q 的最低位。1 加 |X|，0 加 0。'):misses[0]==='add'?(isBooth?'先修正加后 P。若本轮需要 −X，先算双符号的相反数补码，再加到原 P。':'先修正加后 P。加法产生的进位仍要留在小数点左侧。'):misses[0]==='p'?(isBooth?'加后 P 对了。算术右移时复制 P 的最高位。':'加后 P 对了。P 逻辑右移，最高位补 0，原有进位也跟着右移。'):'P 对了。把加后 P 的最后一位接到原 Q 最左边，再删掉 Q 最右边一位。';
  curr.innerHTML=explain(first,'care')
 }
}

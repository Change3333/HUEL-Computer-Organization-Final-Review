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
function barCompare(rows,lim=0){
 const max=Math.max(...rows.map(x=>x[1]),lim,1);
 return htmlBlock(rows.map(([k,n,label,cl])=>`<div class="barrow ${cl||''}"><span>${k}</span><div class="barbg"><i style="width:${n/max*100}%"></i>${lim?`<em style="left:${100*lim/max}%"></em>`:''}</div><b>${label}</b></div>`).join(''),'bars')
}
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
 const values=stageTags.map(x=>s[x.toLowerCase()]),max=Math.max(...values),per=max+s.over,slow=stageTags.filter((x,i)=>values[i]===max);
 const ctrl=presets(s,[['五段示例',{if:2,id:3,ex:5,mem:4,wb:2,n:6,over:0}],['只缩短 IF',{if:1,id:3,ex:5,mem:4,wb:2,n:6,over:0}],['再缩短 EX',{if:1,id:3,ex:3,mem:4,wb:2,n:6,over:0}],['五段平衡',{if:3,id:3,ex:3,mem:3,wb:3,n:6,over:0}]])+fields(...stageTags.map(t=>rangeF(s,t.toLowerCase(),t,1,10,' ns')),rangeF(s,'over','寄存器开销',0,3,' ns',.1),numeric(s,'n','指令数',1,10000,'条'));
 const time=(s.n+4)*per;
 return finish(s,ctrl,barCompare(values.map((v,i)=>[stageTags[i],v,v+' ns',v===max?'orange':'']))+readouts(['同步拍长',fmt(per)+' ns'],['流水总时间',fmt(time)+' ns'],['首条用时',fmt(5*per)+' ns'])+explain(`最慢段为 ${slow.join('、')}。流水线共 ${s.n+4} 拍。首条占五拍，后续每拍完成一条。缩短较快的段不改变当前统一拍长。`))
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
 return finish(s,ctrl,labelCode('A / B / C 的屏蔽字',masks.join(' / '))+nav+graph+labelCode((s.offset?f.time+' μs · ':'')+f.title,path.join(' → '))+readouts(['待处理请求',bin(f.irr,3)],['当前屏蔽字',bin(f.mask,3)],['放行的请求',bin(f.open,3),'ok'],['暂停栈 · 右为顶',f.pause.join(' → ')||'空'])+explain(f.reason)+htmlBlock('位序 ABC，1 为屏蔽。硬件响应顺序恒为 A ＞ B ＞ C。'+(s.offset?'各服务需 20 μs，横条展示整个安排，着色段已执行。':'这里只演示响应与恢复顺序，忽略现场保护和响应耗时。'),'fine muted'))
});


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

/* The boundaries here are textbook sections. Exercise and example numbers are independent. */
lab('ram','断电和不刷新，哪个会丢数据',{part:0,power:1,refresh:1},s=>{
 const names=['SRAM','DRAM','ROM 类'], need=s.part===1, alive=s.part===2||s.power&&(!need||s.refresh);
 const ctrl=opts(s,'part',names.map((v,i)=>[i,v]),'器件')+opts(s,'power',[[1,'持续供电'],[0,'断电后再读']],'电源')+(need&&s.power?opts(s,'refresh',[[1,'正常刷新'],[0,'超过保持期限未刷新']],'刷新'):'');
 const note=['双稳态电路需要供电，正常供电时无须周期刷新。','电容电荷会泄漏。保持供电也要按时恢复电荷。','在没有执行擦写的前提下，启动固件可以断电保存。'][s.part];
 return finish(s,ctrl,rail([['初始内容','1010'],[names[s.part],!s.power?'断电':need?(s.refresh?'刷新':'未刷新'):'通电'],['再次读取',alive?'1010':'无法保证']],2)
 +explain(note+' 每次切换都从存有 1010 的新样本开始。',alive?'good':'care')+tbl(['常见器件','断电保持','通电需刷新','常见用途'],[['SRAM','否','否','高速缓存'],['DRAM','否','是','主存'],['ROM 类','是','否','固件']],s.part))
});
lab('expand','把芯片按字数和位宽排好',{depth:16,bits:16,addr:5000},s=>{
 const groups=s.depth/4,lanes=s.bits/8,n=groups*lanes,group=Math.floor(s.addr/4096),offset=s.addr%4096;
 const ctrl=opts(s,'depth',[4,8,16,32].map(x=>[x,x+'K 字']),'目标深度')+opts(s,'bits',[8,16,32].map(x=>[x,x+' 位']),'目标位宽')+fields(numeric(s,'addr','字地址（十进制）',0,s.depth*1024-1));
 const cols=arr(lanes).map(i=>'D'+(i*8+7)+'～D'+i*8);
 return finish(s,ctrl,readouts(['每片容量','4K × 8'],['片选组数',groups+' 组'],['并行片数',lanes+' 片'],['总计',n+' 片'])+
 tbl(['字地址区间',...cols],arr(groups).map(g=>[g*4096+'～'+((g+1)*4096-1),...arr(lanes).map(i=>'芯片 '+(g*lanes+i+1))]),group)+
 labelCode('选第 '+(group+1)+' 组','片内地址 '+offset)+explain('低 12 位 '+bin(offset,12)+' 决定片内位置。'+(groups>1?'高 '+Math.log2(groups)+' 位选组。':'只有一组，无需额外组选位。')+' 同组选中的芯片同时工作，各提供 8 位。'))
},s=>{s.addr=limit(s.addr,0,s.depth*1024-1)});
function cacheFields(s){
 const off=Math.log2(s.block),sets=s.kb*1024/(s.block*s.way),i=Math.log2(sets),n=Math.floor(s.addr/s.block);
 return {off,sets,i,tag:22-off-i,n,g:n%sets,t:Math.floor(n/sets),b:s.addr%s.block}
}
lab('cache','把地址拆成标记、组号和块内偏移',{kb:4,block:32,way:1,addr:4387},s=>{
 const ctrl=presets(s,[['例 4.3 · 直接映射',{kb:4,block:32,way:1,addr:4387}],['改成四路',{kb:4,block:32,way:4,addr:4387}]])+opts(s,'way',[[1,'直接映射'],[2,'二路'],[4,'四路'],[8,'八路']],'每组行数')+opts(s,'kb',[1,2,4,8].map(n=>[n,n+' KiB']),'数据区')+opts(s,'block',[16,32,64].map(n=>[n,n+' B']),'块长')+fields(numeric(s,'addr','字节地址（十进制）',0,4194303));
 const f=cacheFields(s),bits=bin(s.addr,22);
 return finish(s,ctrl,labelCode('主存 4 MiB · 按字节编址',hex(s.addr,6)+'H')+
 segments([[f.tag,'标记',f.tag+' 位'],[Math.max(5,f.i),'组号',f.i+' 位','c1'],[f.off,'偏移',f.off+' 位','c2']])+
 tbl(['字段','二进制','数值'],[['标记',bits.slice(0,f.tag),f.t],['组号',bits.slice(f.tag,22-f.off),f.g],['块内偏移',bits.slice(-f.off),f.b]],1)+
 readouts(['总行数',s.way*f.sets],['总组数',f.sets],['主存块号',f.n])+explain(`第 ${f.n} 块只能放进第 ${f.g} 组。组号从 0 起，取 ${f.n} mod ${f.sets}。组内共有 ${s.way} 个候选位置，还要检查有效位和标记才能知道是否命中。`))
});
lab('pages','虚页查表与地址拼接',{vpn:21,frame:53,offset:576,valid:1},s=>{
 const ctrl=presets(s,[['例 4.6 · 00015240H',{vpn:21,frame:53,offset:576,valid:1}],['03FFF180H',{vpn:16383,frame:0,offset:384,valid:0}]])+opts(s,'valid',[[1,'在主存'],[0,'不在主存']],'表项')+fields(numeric(s,'vpn','虚页号（十进制）',0,1048575),numeric(s,'frame','页框号（十进制）',0,4095),numeric(s,'offset','页内偏移（十进制）',0,4095));
 const off=hex(s.offset,3),vp=hex(s.vpn,5),pp=hex(s.frame,3);
 return finish(s,ctrl,labelCode('虚拟空间 4 GiB · 4 KiB 页',vp+off+'H')+segments([[20,'虚页号 · 20 位',vp+'H'],[12,'偏移 · 12 位',off+'H','c2']])+
 tbl(['虚页号','有效位','物理页号'],[[vp+'H',s.valid,s.valid?pp+'H':'不可用']],0)+
 (s.valid?segments([[12,'页框号 · 12 位',pp+'H','c1'],[12,'偏移 · 12 位',off+'H','c2']]):'')+
 labelCode('物理空间 16 MiB',s.valid?pp+off+'H':'缺页')+explain(s.valid?'替换页号，末三位十六进制数原样保留。单级页表有 2²⁰ 项。':'该表项无效。不能把当前页框号当成一次成功翻译的结果。',s.valid?'good':'care'))
});
lab('format','给不同地址数的指令分前缀',{three:15,two:14,one:22},s=>expandOpcodes(s));
lab('registers','指令取完，PC 移动几个位置',{unit:1,at:256,len:32},s=>{
 const n=s.len/(s.unit*8),next=s.at+n;
 const ctrl=opts(s,'unit',[[1,'按字节'],[2,'按 16 位字']],'编址')+opts(s,'len',[[16,'16 位'],[32,'32 位'],[48,'48 位']],'指令长')+fields(numeric(s,'at','起点 PC（十进制）',0,65535));
 return finish(s,ctrl,rail([['取指起点',s.at],['占用单元',n+' 个'],['顺序 PC',next]],2)+
 tbl(['寄存器','含义','本次取指'],[['PC','下次取指地址',s.at+' → '+next],['AR','送给主存的地址','从 '+s.at+' 开始'],['DR','暂存读出的信息','指令内容'],['IR','当前执行的指令','接收本条指令']],0)+
 explain(`一个地址对应 ${s.unit*8} 位。指令占 ${s.len} ÷ ${s.unit*8}＝${n} 个地址单位。这里按顺序取指，暂不考虑转移与地址回绕。`))
});
function transferPlayer(s,ctrl,rows,summary){
 const nav=steps(s,rows.length),r=rows[s.step];
 return finish(s,ctrl,nav+labelCode('第 '+(s.step+1)+' 拍 · '+r[0],r[1])+explain(r[2])+summary(s.step)+
 tbl(['拍','阶段','微操作'],rows.map(([tag,op],i)=>[i+1,tag,op]),s.step))
}
const busFetchRows=[
 ['取指','PC → AR、X','PC 是总线的唯一输出源，AR 和 X 可以同时接收。'],
 ['取指','X ＋ 4 → Z','按字节编址的 32 位指令占 4 B。此时 PC 还没收到新地址。'],
 ['取指','Z → PC，同拍 M[AR] → DR','Z 使用内部总线。主存通过另一条连接把指令送给 DR，地址仍由 AR 给出。'],
 ['取指','DR → IR','IR 收到这条指令，接下来可以按操作码安排执行步骤。']
];
lab('fetch','跟踪四拍取指',{pc:100},s=>transferPlayer(s,fields(numeric(s,'pc','取指前 PC（十进制）',0,65531)),busFetchRows,i=>
 readouts(['PC',s.pc+(i>=2?4:0)],['AR',s.pc],['X',s.pc],['Z',i>=1?s.pc+4:'—'],['DR',i>=2?'M['+s.pc+']':'—'],['IR',i>=3?'新指令':'原内容'])));
lab('buspath','九拍完成一次主存读或写',{write:0,base:1000,disp:12,reg:9,mem:77},s=>{
 const a=s.base+s.disp,w=s.write,ctrl=opts(s,'write',[[0,'读入寄存器'],[1,'写入主存']],'方向')+fields(numeric(s,'base','基址寄存器',128,65535),numeric(s,'disp','有符号位移',-128,127),numeric(s,'mem','此地址原内容',0,9999),numeric(s,'reg','R[rt] 原内容',0,9999));
 const rows=[...busFetchRows,['计算','R[rs] → X','准备基址 '+s.base+'。'],['计算','X ＋ 位移 → Z','按十进制求有效地址 '+a+'，此时没有读取操作数。'],['执行','Z → AR','选择主存地址 '+a+'。'],w?['执行','R[rt] → DR','待写数据是 '+s.reg+'，还没有改写主存。']:['执行','M[AR] → DR','从地址 '+a+' 读出 '+s.mem+'，暂存在 DR。'],w?['执行','DR → M[AR]','写操作只改变这个内存单元。']:['执行','DR → R[rt]','读操作把数据送到目的寄存器。']];
 return transferPlayer(s,ctrl,rows,i=>readouts(['访存地址',i>=5?a:'待算'],['DR',i>=7?(w?s.reg:s.mem):i>=2?'指令':'—'],['R[rt]',i===8&&!w?s.mem:s.reg],['M['+a+']',i===8&&w?s.reg:s.mem]))
});
function averageTime(s){
 const cpi=(9*s.share+7*(100-s.share))/100,ps=s.out+Math.max(s.p,s.q)+s.setup;
 return {cpi,ps,ghz:1000/ps,sec:s.ic*cpi*ps/10000}
}
lab('average','例 6.1 的指令组合与周期',{share:46,out:30,p:200,q:250,setup:20,ic:1000},s=>{
 const {cpi,ps,ghz,sec}=averageTime(s);
 return finish(s,presets(s,[['例 6.1',{share:46,out:30,p:200,q:250,setup:20,ic:1000}],['各一半',{share:50}],['全部 7 拍',{share:0}]])+fields(rangeF(s,'share','9 拍指令占比',0,100,'%'),numeric(s,'ic','指令数',1,10000,'亿'),numeric(s,'out','输出延迟',0,500,'ps'),numeric(s,'p','路径 A',1,1000,'ps'),numeric(s,'q','路径 B',1,1000,'ps'),numeric(s,'setup','建立时间',0,500,'ps')),
 barCompare([['9 拍',s.share,s.share+'%'],['7 拍',100-s.share,100-s.share+'%','orange']],100)+
 labelCode('平均 CPI',s.share+'% × 9 ＋ '+(100-s.share)+'% × 7 ＝ '+fmt(cpi))+
 rail([['起点',s.out+' ps'],['并行取最大',Math.max(s.p,s.q)+' ps'],['终点',s.setup+' ps']],1)+
 readouts(['最短周期',ps+' ps'],['最高主频',fmt(ghz,4)+' GHz'],['最短时间',fmt(sec,6)+' s'])+explain(`${s.ic} × 10⁸ 条 × ${cpi} 拍/条 × ${ps} × 10⁻¹² 秒/拍。试着只调短较快路径，观察总时间是否变化。`))
});
lab('microbase','一拍能发出这组微命令吗',{pc:1,dr:1,ar:1,x:0,ir:1},s=>{
 const out=[s.pc?'PC':'',s.dr?'DR':''].filter(Boolean),dest=[s.ar?'AR':'',s.x?'X':'',s.ir?'IR':''].filter(Boolean);
 const ctrl=presets(s,[['两源争用',{pc:1,dr:1,ar:1,x:0,ir:1}],['取指首拍',{pc:1,dr:0,ar:1,x:1,ir:0}],['取指末拍',{pc:0,dr:1,ar:0,x:0,ir:1}]])+
 [['输出使能',['pc','dr']],['接收使能',['ar','x','ir']]].map(([label,list])=>htmlBlock('<small>'+label+'</small>'+list.map(k=>labButton(k.toUpperCase(),{[k]:1-s[k]},!!s[k],'','aria-pressed="'+!!s[k]+'"')).join(''),'opts')).join('');
 const ok=out.length===1&&dest.length>0;
 return finish(s,ctrl,rail([['源',out.join('、')||'未选'],['共用总线',out.length>1?'冲突':out.length?'1 份数据':'空闲'],['接收',dest.join('、')||'未选']],1)+
 explain(ok?out[0]+' 可以同时送入 '+dest.join('、')+'。每个目的寄存器需要各自的写使能。':out.length>1?'两个源不能同时驱动同一总线。取消一个输出使能。':out.length?'还没有接收者。':'先选一个输出源。',ok?'good':'care')+labelCode('微地址由 μAR 给出','控存 → 微命令 → 微操作'))
});
lab('portaddr','给内存和端口分地址',{unified:1,bits:8,ports:16,a:248},s=>{
 const all=2**s.bits,first=all-s.ports,inPort=s.a>=first,n=all-(s.unified?s.ports:0),h=v=>hex(v,Math.ceil(s.bits/4))+'H';
 const ctrl=opts(s,'unified',[[1,'统一编址'],[0,'独立编址']])+opts(s,'bits',[8,10,12].map(n=>[n,n+' 位']),'地址宽')+opts(s,'ports',[16,32,64,128].map(n=>[n,n+' 个']),'端口数')+fields(numeric(s,'a','待查地址（十进制）',0,all-1));
 return finish(s,ctrl,labelCode('按字节编址','端口编号 '+h(first)+'～'+h(all-1))+
 segments(s.unified?[[n,'普通内存',n+' B'],[Math.max(s.ports,all*.2),'端口',s.ports+' 个','c1']]:[[1,'普通内存',n+' B'],[1,'独立端口',s.ports+' 个','c2']])+
 readouts([h(s.a)+' 访存',s.unified&&inPort?'端口':'普通内存'],['端口指令',s.unified?'无需单独指令':inPort?'端口':'无对应设备'])+
 explain('本例把端口编号固定在高地址区间。'+(s.unified?'统一编址从可用主存中扣除端口占用的位置。':'独立编址下编号可重合，由指令和控制信号选择空间。')))
},s=>{s.a=limit(s.a,0,2**s.bits-1)});


/* Related experiments that share a lesson and its read-along questions */
const extraLabs=[];
function modeSet(id,label,panes){
 const d=LABS[id],init=d.init,draw=d.draw,change=d.change;
 const all=[[label,{},draw,change],...panes];
 d.init=()=>Object.assign(init(),...panes.map(m=>m[1]),{panel:0});
 d.draw=s=>{
  const output=all[s.panel][2](s);
  output.ctrl=opts(s,'panel',all.map(([name],j)=>[j,name]),'实验')+output.ctrl;
  return output
 };
 d.change=(s,p,k)=>{if(Object.hasOwn(p,'panel'))s.step=0;else all[s.panel][3]?.(s,p,k)};
 panes.forEach(([t,defaults,f,c,desc],j)=>extraLabs.push({id,panel:j+1,title:t,desc:desc||t}))
}
function fractions(s){
 const n=s.places,b=2**n,m=s.num,ctrl=presets(s,[['−0.10101₂',{num:-21,places:5}],['读补码 1.10010',{num:-14,places:5}],['边界 −1',{num:-b}],['零',{num:0}]])+opts(s,'places',[3,4,5,6,7].map(k=>[k,k+' 位']),'小数部分')+fields(numeric(s,'num','带符号的分子',-b,b-1,'/'+b),rangeF(s,'num','拖动数值',-b,b-1));
 const values=codeNums(m,n+1);
 const rows=values.slice(0,3).map((v,j)=>[['原码','反码','补码'][j],v===null?'超出范围':fixed(v,n,1),v==null?'—':(m<0?['符号为 1，写绝对值','数值位反转','分子加 '+2*b][j]:'符号 0，写分子')]);
 return finish(s,ctrl,labelCode('把小数点固定在符号位后',m+' / '+b+' ＝ '+m/b)+tbl(['编码','机器码','怎么写'],rows,2)+htmlBlock(bitRow(fixed(m,n,1),'signedmode'),'bitcenter')+explain(`从补码反读，符号位权为 −1。${m<0?'−1':'0'} ＋ ${mod(m,b)}/${b} ＝ ${m/b}。${m===-b?'低位全 0，补码能表示 −1，原码、反码不能。':m===0?'这里显示正零。原码、反码还有负零，补码没有。':'小数点固定在这里，位串改变的是解释尺度。'}`))
}
modeSet('codes','整数编码',[['定点小数',{places:5,num:-21},fractions,(s,p)=>{s.num=limit(s.num,-(2**s.places),2**s.places-1)},'补码小数如何反读？最高位权值为 −1，试着写出 −0.10101₂ 的三种编码。']]);

function multiParity(s){
 const matrix=[[1,0,1,1],[0,1,1,0],[1,1,0,0],[0,1,0,0]];
 const xor=values=>values.reduce((v,b)=>v^b,0);
 const sent=matrix.map(r=>[...r,xor(r)]);
 sent.push(arr(5).map(j=>xor(sent.map(r=>r[j]))));
 const got=sent.map((r,i)=>r.map((v,j)=>v^(s.errors>>>(i*5+j)&1)));
 const rows=got.map(xor),cols=arr(5).map(j=>xor(got.map(r=>r[j]))),pos=s.errors.toString(2).split('1').length-1;
 const ctrl=presets(s,[['无误',{errors:0}],['单错',{errors:1<<7}],['同一行错两位',{errors:(1<<6)|(1<<7)}],['矩形四角',{errors:(1<<6)|(1<<7)|(1<<11)|(1<<12)}]]);
 const body=got.map((r,i)=>[(i===4?'列校验':'第 '+(i+1)+' 行'),...r.map((v,j)=>labButton(v,{errors:s.errors^(1<<(i*5+j))},!!(s.errors&(1<<(i*5+j))),'parityBit',`aria-label="第 ${i+1} 行第 ${j+1} 列，当前 ${v}"`)),rows[i]?'奇':'偶']);
 const r=rows.indexOf(1),c=cols.indexOf(1);
 const reason=pos===0?'收发一致，各行各列都为偶数个 1。点击任意一位把它翻转。':pos===1?`第 ${r+1} 行、第 ${c+1} 列同时变奇。只错一位时，交点就是它。`:r===-1&&c===-1?'每一条受影响的行和列刚好各错两位，全部漏检。通过校验并不能保证没有错误。':'实际错误多于一位，不能把任意奇行和奇列的交点直接当作唯一错位。';
 return finish(s,ctrl,tbl(['偶校验',1,2,3,4,'行校验','结果'],[...body,['结果',...cols.map(v=>v?'奇':'偶'),'—']],-1,'paritygrid')+labelCode('蓝色为人为翻转的位',pos+' 位改变，'+(r<0&&c<0?'未发现错误':'发现异常'))+explain(reason+'这是帮助理解“多重奇偶校验”的补充示意，右、下两边是校验位。',pos>1?'care':''))
}
modeSet('parity','海明分组',[['二维奇偶校验',{errors:0},multiParity,null,'习 2.1 多重奇偶校验。试着翻转矩形四角，为什么有错也能通过？']]);

function legacyAdd(s){
 const rows=[
 ['01 C2H',[['01','ADD'],['C2','11 000 010']],'ADD EDX, EAX','Mod＝11 表示两个操作数都在寄存器里。01H 把 Reg 当源。Reg 是 EAX，R/M 是 EDX。'],
 ['2E 03 3BH',[['2E','段前缀'],['03','ADD'],['3B','00 111 011']],'ADD EDI, CS:[EBX]','2EH 选择 CS，03H 的目的地是 Reg 指定的 EDI，R/M 为 011，从 EBX 指向的内存取另一个数。'],
 ['03 4C BB 66H',[['03','ADD'],['4C','01 001 100'],['BB','10 111 011'],['66','位移']],'ADD ECX, [EBX + EDI×4 + 66H]','Mod＝01，R/M＝100，需要 SIB 字节和 8 位位移。BBH 拆成 10、111、011，得到比例 4、EDI 和 EBX。66H 加进地址。'],
 ['83 04 BB 66H',[['83','立即数运算'],['04','00 000 100'],['BB','10 111 011'],['66','立即数']],'ADD [EBX + EDI×4], 66H','Reg 字段的 000 扩展操作码表示 ADD。本次 Mod＝00，这个地址不用位移。尾部 66H 是要加的数。']
 ];
 const [code,fields,asm,why]=rows[s.caseNo];
 return finish(s,opts(s,'caseNo',rows.map((r,i)=>[i,r[0]]),'例 5.5'),segments(fields.map(([k,v])=>[1,k+'H',v]))+labelCode('32 位环境',asm)+explain(why+' 对照后两题，先判断 66H 的身份，再写汇编。书 168～169 页。'))
}
function tinyProgram(s){
 let ctrl=opts(s,'program',[[0,'数组复制'],[1,'while 循环']],'正文 5.8');
 if(s.program===0){
  const i=s.idx,a=1000+i*4,b=2000+i*4,code=[5,13,22,6,9,12,30,48],v=code[i];
  ctrl+=fields(rangeF(s,'idx','数组下标 i',0,7));
  const frames=[['左移','sll $s2, $s0, 2',i*4+' B','一个元素占 4 字节。以 i 为单位的下标，要先乘 4 才能加到字节地址上。'],['找源','addu $s2, $s2, $s3',a,'A 的首地址为 1000。从首地址加上偏移，找到 A[i]。'],['读 A','lw $t0, 0($s2)','$t0 ＝ '+v,'将源元素的值暂存在寄存器。'],['再移','sll $s2, $s0, 2',i*4+' B','按书 177 页的写法重新计算一次字节偏移。'],['找目的','addu $s2, $s2, $s4',b,'B 的首地址为 2000，B[i] 使用相同的字节偏移。'],['写 B','sw $t0, 0($s2)','B['+i+'] ＝ '+v,'寄存器中的值送入目的地址，A 中的数据不变。']];
  return finish(s,ctrl,labelCode('示例程序','B[i] = A[i]')+running(s,frames,tbl(['下标',...arr(8)],[['A',...code],['B',...arr(8).map(k=>k===i&&s.step===5?`<mark>${v}</mark>`:0)]],-1,'arrays')))
 }
 ctrl+=fields(rangeF(s,'begin','初始 i',-8,2));
 const n=Math.max(0,-s.begin),nav=steps(s,2*n+1),j=Math.floor(s.step/2),value=s.begin+j,probe=s.step%2===0;
 return finish(s,ctrl,labelCode('书 179 页的循环语义','while (i < 0) i++;')+nav+readouts(['当前值',value],['已执行循环体',j+' 次'],['此步',probe?'判断 i < 0':'执行 i++'])+labelCode(probe?'判断是否跳转':'加一',probe?value<0?'成立，进入循环体':'不成立，退出':value+' → '+(value+1))+explain('先判断，再进入循环体。跳回条件处还要多做一次失败判断。本例忽略机器指令的细分节拍。'))
}
modeSet('mips','指令字段',[['例 5.5 · x86',{caseNo:0},legacyAdd,null,'解读 x86 例 5.5，比较位移与立即数，查 SIB 的比例和变址。'],['5.8 · 读程序',{program:0,idx:3,begin:-8},tinyProgram,null,'MIPS 数组寻址、循环、分支、移位和存取数据。']]);


function signalTrace(s){
 const {op}=s;
 const cal=['lw','sw','beq'].includes(op);
 const path=[0,1,2,3,...cal?[4,5]:[],6,7,8];
 const nav=steps(s,path.length),i=s.step,num=path[i],out=j=>j<4?['Mif',j+1]:j<6?['Mcal',j-3]:['Mex',j-5];
 const ctrl=opts(s,'op',opList,'表 6.12');
 const wave=['Mif','Mcal','Mex','T1','T2','T3','T4'].map((v,j)=>[v,...path.map((k,t)=>{
  const [group,beat]=out(k),on=v===group||v==='T'+beat;
  return `<button type="button" title="S${k} 的 ${v}＝${+on}" class="clk ${on?'hi':''} ${i===t?'now':''}" data-jump="${t}">${on?'1':'0'}</button>`
 })]);
 return finish(s,ctrl,nav+tbl(['状态',...path.map(j=>'S'+j)],wave,-1,'timings')+labelCode(`当前 S${num} · ${bin(num,4)}`,`${out(num)[0]} 和 T${out(num)[1]} 有效`)+readouts(['进入下一状态','S'+(path[i+1]??0)],['这条指令一共',path.length+' 拍'])+explain(`取指 Mif 占四拍，${cal?'本指令经 Mcal 两拍，再进执行。':'运算指令从 S3 直接去 S6，跳过 Mcal。'}执行 Mex 占三拍。纵向找同时为 1 的两行。T1 在 S0、S4、S6 都可能出现。此处的状态表示时序发生器，不能直接套用控制器图中的 S 编号。`))
}
function timingBudget(s){
 const ctrl=fields(rangeF(s,'tcq','寄存器输出延迟',0,5,' ns',.5),rangeF(s,'tlogic','组合路径 A',1,15,' ns',.5),rangeF(s,'tslow','组合路径 B',1,15,' ns',.5),rangeF(s,'tset','建立时间',0,5,' ns',.5),rangeF(s,'attempt','尝试的时钟频率',50,400,' MHz',5));
 const total=s.tcq+Math.max(s.tlogic,s.tslow)+s.tset,offer=1000/s.attempt;
 return finish(s,ctrl,barCompare([['路径 A',s.tcq+s.tlogic+s.tset,(s.tcq+s.tlogic+s.tset)+' ns'],['路径 B',s.tcq+s.tslow+s.tset,(s.tcq+s.tslow+s.tset)+' ns'],['一拍预算',offer,fmt(offer,3)+' ns',offer>=total?'teal':'orange']])+readouts(['最小时钟周期',total+' ns'],['最高主频',fmt(1000/total,3)+' MHz'],['剩余时间',fmt(offer-total,3)+' ns',offer<total?'hot':'ok'])+explain(`两路并行，看较慢的一条。${s.tcq} ＋ max(${s.tlogic}, ${s.tslow}) ＋ ${s.tset} ＝ ${total} ns。${offer<total?'数据在时钟边沿前来不及稳定，降低频率后试试。':'只按建立时间约束检查，本次满足。'}忽略时钟偏斜和抖动。`))
}
modeSet('cycles','整段用时',[['三级时序',{op:'lw'},signalTrace,null,'表 6.12 时序发生器。对照 Mif、Mcal、Mex 和 T1 到 T4。'],['关键路径',{tcq:1,tset:1,tlogic:4,tslow:6,attempt:125},timingBudget,null,'用建立时间、组合逻辑与寄存器输出延迟推导最高主频。'],['器件延迟',{ram:250,alu:200,rf:150,mux:25},partBudget,null,'例 6.1、6.2、6.4 的三台机器。分别调低存储器延迟与 ALU 延迟，看看哪台机器最受影响。']]);
function microPath(s){
 const op=s.operation,conditional=op==='beq',counter=s.counter;
 const ctrl=opts(s,'operation',opList,'指令')+opts(s,'counter',[[0,'下址字段法'],[1,'计数器法']],'下址规则')+(conditional?opts(s,'equal',[[0,'equal＝0'],[1,'equal＝1']],'PSW'):'');
 const seq=opStates[1][op],path=fetchB.concat(conditional&&!s.equal?seq.slice(0,2):seq);
 const nav=steps(s,path.length),i=s.step,[a,b,signals]=path[i],test0=a===3,test1=a===15,end=i===path.length-1,next=path[i+1]?.[0]??0,pend=test1||end;
 const controls=path.map(([a,f],j)=>`<button class="statebox ${i===j?'pick':''} ${j<4?'fetched':''}" type="button" data-jump="${j}"><b>${a}</b><small>${f}</small></button>`).join(icon('chev',12));
 const why=test0?'P0 有效，按 IR 中的操作码分派。lw、sw、beq、add、addi 的入口分别为 4、9、14、19、22。':test1?(s.equal?'P1 测试成功，转入地址 16 继续计算目标地址。即使 Pend＝1，本题的条件分支也优先。':'P1 测试失败。按下址 0 或结束标志返回取指。'):end?'本条指令已经完成，下一条从取指入口 0 开始。':counter?'当前微地址加一，按顺序执行。':'本行下址字段直接给出下一行。';
 const width=counter?25:29;
 return finish(s,ctrl,nav+htmlBlock(controls,'fsm')+labelCode('μAR ＝ '+bin(a,5)+' · '+b,signals)+segments([[3,'操作控制','22 位'],[1,'P0',+test0],[1,'P1',+test1],[2,counter?'Pend':'下址',counter?+pend:test0?'无关':bin(test1?0:next,5)]])+labelCode('下一个 μAR',bin(next,5)+' · '+next+' 号')+explain(why)+readouts(['本格式字长',width+' 位'],['实用 25 行',25*width+' bit'],['可寻址 32 行',32*width+' bit'])+htmlBlock('书 234～237 页的单总线示例。22 个直接控制位加 P0、P1。计数器法把 5 位下址改成 1 位 Pend，实用 25 行节省 100 位。例 6.6 另给了一种 24 位格式。','fine muted'))
}
modeSet('micro','例 6.6 · 字段计数',[['6.6.3 · 微地址',{operation:'beq',counter:0,equal:0},microPath,null,'图 6.56～6.61 微程序设计。切换 beq 的 equal 和计数器法，看 15 号微指令的 P1 怎样决定下一行。']]);
function irqHardware(s){
 const ctrl=opts(s,'ie',[[1,'开中断'],[0,'关中断']],'IE')+opts(s,'pending',[[1,'外设发出请求'],[0,'没有请求']])+opts(s,'boundary',[[0,'指令中途'],[1,'指令执行完毕']]);
 const granted=s.ie&&s.pending&&s.boundary;
 const reason=!s.pending?'没有外设请求。':!s.ie?'IE 为 0，暂时禁止响应可屏蔽中断。':!s.boundary?'执行中的指令先完成，再在边界检查请求。':'条件满足，以下模拟一次可屏蔽外中断。原定后继为 2044H，示例入口取 8000H。';
 const frames=[['检查','IE 与请求及指令边界',granted?'可以响应':'暂不响应',reason]];
 if(granted)frames.push(['响应','IE ← 0，EPC ← PC','EPC ＝ 2044H','保护断点并暂时关中断，避免在保护现场前被打断。'],['转入','PC ← 服务入口','PC ＝ 8000H','控制逻辑识别中断源并选择入口。'],['服务','保存寄存器，完成工作','随后恢复寄存器','硬件保留断点，软件还需要保护会被改写的现场。'],['返回','PC ← EPC，恢复 IE','PC ＝ 2044H','回到主程序原定后继。这里只跟踪教材的简化功能，不表示精确硬件节拍。']);
 return finish(s,ctrl,running(s,frames,readouts(['当前 IE',s.step>0&&s.step<4?0:s.ie],['断点寄存器 EPC',s.step?'2044H':'—'],['PC',s.step===2?'8000H':s.step===3?'服务程序内':s.boundary?'2044H':'执行中'])))
}
modeSet('exception','断点选择',[['6.7 · 响应条件',{ie:1,pending:1,boundary:0},irqHardware,null,'IE 开关、外部请求和指令边界。EPC 与中断现场各保存什么？']]);
function ioFamily(s){
 const list=[
 ['程序查询','CPU 不断或定期查状态','CPU 寄存器中转','查询可能多次失败。即使设备没就绪，查询程序也已经花掉时间。'],
 ['程序中断','设备就绪后主动通知','CPU 执行服务程序','等待时 CPU 可做其他事，搬运时仍有进入、保护现场和传送的成本。'],
 ['DMA','CPU 启动，完成时再通知','DMA 控制器搬运','数据块可直接在接口与内存之间交换，CPU 主要负责初始化和收尾。'],
 ['通道','CPU 发出通道命令','通道执行通道程序','一条通道程序可以组织一串 I/O 操作，进一步减轻 CPU 的控制工作。'],
 ['PPU','交给外围处理机','外围处理机独立管理','外围处理机具有更强的独立处理能力，可承担更复杂的外设管理任务。']
 ];
 const [name,wait,move,desc]=list[s.kind],ctrl=opts(s,'kind',list.map((r,j)=>[j,r[0]]),'书 325～326 页');
 return finish(s,ctrl,readouts(['启动后怎么等',wait],['谁负责数据交换',move])+rail(s.kind<2?['设备接口','CPU 寄存器','主存']:['设备接口',['由谁控制',name],'主存'],1)+explain(desc+' 图中间一栏在后三种方式中表示控制者，数据不用逐字经过 CPU 寄存器。此处只比较 9.3 的分类。'))
}
modeSet('ports','读设备端口',[['9.3 · 谁在搬数据',{kind:0},ioFamily,null,'程序查询、中断、DMA、通道与 PPU 只按 9.3 的总览比较。']]);
function maskLab(s){
 const candidates=s.irr&~s.imr&7,which=irqBits.findIndex(bit=>bit&candidates);
 return finish(s,presets(s,[['都请求',{irr:7,imr:0}],['屏蔽 A',{irr:7,imr:4}],['只放行 C',{irr:7,imr:6}],['全屏蔽',{irr:7,imr:7}]]),htmlBlock('请求寄存器 IRR · 1 表示有请求','fine muted')+toggles(s,'irr',3,irqNames)+htmlBlock('屏蔽寄存器 IMR · 1 表示不允许','fine muted')+toggles(s,'imr',3,irqNames)+labelCode(`${bin(s.irr,3)} AND ${bin(7^s.imr,3)}`,bin(candidates,3))+readouts(['候选设备',irqNames.filter((v,j)=>irqBits[j]&candidates).join('、')||'无'],['本次硬件选择',irqNames[which]||'无'])+explain('每列都要同时满足“有请求”和“没有被屏蔽”。最后在获准者中按 A ＞ B ＞ C 选一个。这里不模拟清除请求。'))
}
modeSet('irq','服务轨迹',[['IRR 与 IMR',{irr:7,imr:0},maskLab,null,'逐位修改请求寄存器和中断屏蔽字，判断下一次硬件选择。']]);


function partBudget(s){
 const ctrl=presets(s,[['教材表 6.8',{ram:250,alu:200,rf:150,mux:25}],['主存加快',{ram:110,alu:200,rf:150,mux:25}],['只加快 ALU',{ram:250,alu:90,rf:150,mux:25}]])+fields(rangeF(s,'ram','存储器读',50,500,' ps',5),rangeF(s,'alu','ALU',50,500,' ps',5),rangeF(s,'rf','寄存器堆读',50,250,' ps',5),rangeF(s,'mux','选择器',5,45,' ps',5));
 const {ram,alu,rf,mux}=s;
 const costs=[30+Math.max(ram,alu)+20,30+2*ram+rf+alu+mux+20,30+mux+Math.max(alu+mux,ram)+20];
 const titles=['单总线','单周期','多周期'],cpis=[7.92,1,4.12],totals=costs.map((v,i)=>v*cpis[i]*.1);
 return finish(s,ctrl,tbl(['例题','拍长 ps','主频 GHz','平均 CPI','用时 s'],costs.map((v,i)=>[['6.1','6.2','6.4'][i],v,fmt(1000/v,3),cpis[i],fmt(totals[i],3)]),totals.indexOf(Math.min(...totals)))+barCompare(totals.map((v,i)=>[titles[i],v,fmt(v,3)+' s',totals[i]===Math.min(...totals)?'teal':'']))+labelCode('单总线 · 例 6.1',`30 ＋ max(${alu}, ${ram}) ＋ 20`)+labelCode('单周期 · 例 6.2',`30 ＋ 2×${ram} ＋ ${rf} ＋ ${alu} ＋ ${mux} ＋ 20`)+labelCode('多周期 · 例 6.4',`30 ＋ ${mux} ＋ max(${alu}＋${mux}, ${ram}) ＋ 20`)+explain('表中同为 10¹¹ 条指令，折成秒只需把拍长的 ps 数乘 CPI 再乘 0.1。输出延迟取 30 ps，建立时间取 20 ps。按书 200、207、216 页的路径估算，单周期用式（6-3）简化。改变参数只比较这些路径，不重找其他关键路径。'))
}

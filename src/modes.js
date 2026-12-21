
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

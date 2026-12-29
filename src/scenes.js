/* Each scene describes one worked example. All controls are optional. */
function createScene(code,config={}){
 const steps=[],tools=[],lab=(title,calc,note,view)=>steps.push({title,calc,note,view});
 const choose=(k,label,opts,initial=0)=>{
  const i=Number.isInteger(config[k])?limit(config[k],0,opts.length-1):initial;
  const buttons=opts.map((x,j)=>`<button data-pick="${k}" data-val="${j}" aria-pressed="${i===j}">${esc(x)}</button>`).join('');
  tools.push(`<div class="variants" role="group" aria-label="${label}"><span>${label}</span>${buttons}</div>`);return i;
 }
 const dial=(k,label,min,max,val,unit='')=>{
  const x=Number.isFinite(config[k])?limit(Math.round(config[k]),min,max):val;
  tools.push(`<label class="dial">${label}<input type="range" min="${min}" max="${max}" value="${x}" data-dial="${k}" aria-label="${label}"><output>${x}${unit}</output></label>`);return x
 }
 const log=Math.log2,sign=x=>x<0?'−'+Math.abs(x):String(x),f=(x,n=2)=>String(+(x.toFixed(n))),pct=x=>f(100*x,4)+'%';
 const col=(...els)=>'<div class="artcol">'+els.join('')+'</div>';
 const cap=s=>'<div class="artcap">'+esc(s)+'</div>';
 const eq=(s,c='')=>`<div class="artmath ${c}">${esc(s)}</div>`;
 const stamp=(s,v,c='')=>`<div class="stamp ${c}"><span>${esc(s)}</span><b>${esc(v)}</b></div>`;
 const pair=(...items)=>'<div class="artpair">'+items.join('')+'</div>';
 const bits=(s,hi=[],labels=[])=>`<div class="bits" aria-label="${esc(s)}">${[...s].map((x,i)=>`<span class="${hi.includes(i)?'live':x==='.'||x==='｜'?'pointbit':''}">${esc(x)}${labels.length?'<small>'+esc(labels[i])+'</small>':''}</span>`).join('')}</div>`;
 const flow=(names,active=-1,kind='')=>`<div class="flow ${kind}">${names.map((n,i)=>`${i?icon('right',17):''}<span class="node ${active===i?'hot':active>i?'past':''}">${esc(n)}</span>`).join('')}</div>`;
 const fields=(parts,i=-1)=>`<div class="vfields">${parts.map(([label,v,w],j)=>`<span style="flex:${w||1}" class="${i===j?'hot':''}"><small>${esc(label)}</small><b>${esc(v)}</b></span>`).join('')}</div>`;
 const table=(rows,hi=-1,hc=-1)=>`<div class="arttable"><table>${rows.map((row,i)=>`<tr class="${i===hi?'hitrow':''}">${row.map((cell,j)=>i?`<td class="${j===hc&&(hi<0||hi===i)?'activecell':''}">${esc(cell)}</td>`:`<th>${esc(cell)}</th>`).join('')}</tr>`).join('')}</table></div>`;
 const lane=(lab,segments)=>`<div class="lane"><span>${esc(lab)}</span><div>${segments.map(([w,s,t])=>`<i style="flex:${w}" class="${t||''}">${esc(s)}</i>`).join('')}</div></div>`;
 const ledger=(labels,nums,mode=0)=>table([labels,...nums],mode);
 const addSteps=(data,view)=>data.forEach(([title,calc,note],i)=>lab(title,calc,note,view(i)));
 switch(code){
 case '11':{
  // A small teaching machine. The first add is expanded; the other instructions are grouped.
  const variation=choose('mode','算式',['3＋5＋2','3＋5－2','3＋9＋2'])
  const [x,y,z,op]=[[3,5,2,'＋'],[3,5,2,'－'],[3,9,2,'＋']][variation]
  const r=x+y,fin=op==='＋'?r+z:r-z,verb=op==='＋'?'加':'减'
  const contrast=['原算式。21 号存 5，12 号指令要求加上 2。','只改指令。12 号由加法改为减法，三个数保持不变。','只改数据。21 号的内容从 5 变成 9，指令保持不变。']
  tools.push(`<div class="hw-contrast" role="status">${contrast[variation]}</div>`)
  const program=['取 20','加 21',verb+' 22','存 23','显 23']
  const seq=[
   ['输入三个数',`${x}、${y}、${z} → 主存`,'程序已装入主存。输入经接口和程序处理，三个数分别放进 20、21、22 号单元。23 号先放 0，等着接收最后的结果。',
    null,[],[20,21,22],'接收输入','输入设备 → 主存',null,null,'等待'],
   ['装入第一个数',`累加器得到 ${x}`,`先从 10 号单元取出“取 20”并译码，再到 20 号单元读出 ${x}。这个数放进累加器，准备用来做第一次加法。`,
    10,[10],[20],'读 20 号，装入累加器',`主存 → 累加器　${x}`,x,null,'等待'],
   ['取加法指令','读 11 号单元','控制器要知道下一步做什么，先从 11 号单元取出指令，放入指令寄存器。此时读出的是“加 21”，还没有拿到要加的那个数。',
    11,[11],[],'取下一条指令','主存 → 指令寄存器',x,null,'等待'],
   ['译码','识别“加”和“21”','控制器分析指令。“加”规定这一步要相加，“21”告诉它去哪个地址找数。累加器里的数还没有改变。',
    11,[11],[],'识别加法，准备读 21 号','解析指令，暂不搬动数据',x,null,'等待'],
   ['读取操作数',`读 21 号，得到 ${y}`,`这次访问的是 21 号单元，取出的数据是 ${y}。另一个寄存器接收它，现在 ALU 所需的两个数都到齐了。`,
    11,[],[21],'读 21 号，装入寄存器',`主存 → 寄存器　${y}`,x,y,'等待'],
   ['第一次加法',`${x} ＋ ${y} ＝ ${r}`,`控制器选择加法，ALU 算出 ${r}。累加器在本步末接收 ${r}，替换先前的 ${x}。留意主存 23 号仍是 0，屏幕也没有显示结果。`,
    11,[],[],'相加，更新累加器',`ALU → 累加器　${r}`,r,y,`${x}＋${y}＝${r}`],
   [op==='＋'?'第二次加法':'换成减法',`${r} ${op} ${z} ＝ ${fin}`,`控制器从 12 号取出“${verb} 22”并译码，安排读出 ${z}。累加器把上一步的 ${r} 送回 ALU。运算结束，它接收新结果 ${fin}。`,
    12,[12],[22],'读 22 号，做'+verb+'法',`ALU → 累加器　${fin}`,fin,z,`${r}${op}${z}＝${fin}`],
   ['写回主存',`${fin} → 23 号单元`,`执行 13 号单元里的“存 23”。地址线上送 23，数据线上送 ${fin}，控制线上给出写命令。23 号的内容从 0 变为 ${fin}。`,
    13,[13],[23],'向 23 号写入结果',`累加器 → 主存　${fin}`,fin,z,'等待'],
   ['显示结果',`屏幕显示 ${fin}`,`“显 23”代表一组输出操作。程序读出 23 号单元的 ${fin}，准备好要显示的内容，经输出接口交给屏幕。到这一步，人才能看到答案。`,
    14,[14],[23],'读 23 号，安排输出','主存 → 输出接口 → 屏幕',fin,z,'等待']
  ]
  const slots=(data,start,lit)=>`<div class="hw-slots">${data.map((v,j)=>`<span class="${lit.includes(start+j)?'hw-lit':''} ${(variation===1&&start+j===12)||(variation===2&&start+j===21)?'hw-var':''}"><small>${j+start}</small><b>${v}</b></span>`).join('')}</div>`
  seq.forEach(([title,calc,note,pc,p,d,c,path,acc,reg,alu],i)=>{
   const box=(key,label,value,active)=>`<div data-hw-state="${key}" class="${active?'hw-lit':''}"><small>${label}</small><b>${value??'—'}</b></div>`
   const screen=`<div class="hw-run">
    <div class="hw-chiprow">${box('in','输入设备',`${x}、${y}、${z}`,i===0)}${box('out','输出设备',i===8?`显示 ${fin}`:'等待结果',i===8)}</div>
    <div class="hw-mag"><div class="hw-panelhead"><b>主存</b><span>上面是地址，下面是内容</span></div>
     <div class="hw-track"><small>指令</small>${slots(program,10,p)}</div>
     <div class="hw-track"><small>数据</small>${slots([x,y,z,i>=7?fin:0],20,d)}</div>
    </div>
    <div class="hw-run-cpu">
     <div class="hw-panelhead"><b>控制器</b><span>${pc==null?'程序已就绪':'当前指令　'+program[pc-10]}</span></div>
     <div class="hw-command">${c}</div>
     <div class="hw-panelhead"><b>运算器</b><span>本步结束时</span></div>
     <div class="hw-chiprow">${box('reg','寄存器',reg,i===4||i===6)}${box('alu','ALU',alu,i===5||i===6)}${box('acc','累加器',acc,[1,5,6,7].includes(i))}</div>
    </div>
    <div class="hw-path">${path}</div></div>`
   lab(title,calc,note,screen)
  })
  break
 }
 case '12':{
  const v=choose('task','示例',['写文档','查询成绩','编译程序']);
  const names=[['Word','文档内容','操作系统','写入硬盘'],['教务查询程序','成绩记录','DBMS','读取数据'],['代码编辑器','源程序文本','编译器','生成目标程序']][v];
  addSteps([['看用户在做什么',names[0],names[0]+' 直接解决用户的一项任务，属于应用软件。'],['分清数据与程序',names[1],names[1]+'是被软件处理的内容。在这个场景中，它是处理对象。'],['找公共支撑',names[2],names[2]+' 提供'+names[3]+'所需的支撑，按教材分为系统软件。']],i=>col(...['应用软件','处理对象','系统软件'].map((n,j)=>stamp(n,names[j],i===j?'hot':''))));break
 }
 case '13':{
  const clock=dial('clock','主频',100,900,400,' MHz'),mult=dial('mult','最后一类每条',1,12,8,' 拍');
  const ns=[60,18,12,10],cpi=[1,2,4,mult],s=ns.map((n,i)=>n*cpi[i]),sum=s.reduce((a,b)=>a+b),avg=sum/100;
  const rows=[['类别','条数','每条用时','总拍数'],...ns.map((n,i)=>['ABCD'[i],n,cpi[i]+' 拍',s[i]])];
  addSteps([['用 100 条表示比例','60 ＋ 18 ＋ 12 ＋ 10','把每类的执行比例写成具体条数，合起来恰好 100 条。'],
   ['逐类求总拍数',s.join(' ＋ ')+' ＝ '+sum,'每行的条数乘以每条需要的拍数。例如 B 类用 18×2＝36 拍。'],
   ['除以 100 条',sum+' ÷ 100 ＝ '+avg,'得到平均 CPI。可以调整最后一类用时，观察平均值如何随之改变。'],
   ['计算每秒执行量',clock+' ÷ '+avg+' ≈ '+f(clock/avg)+' MIPS','主频的单位已经是 MHz，直接除以平均 CPI 就得到 MIPS。主频变了，若各类指令拍数不变，平均 CPI 也不变。']],
   i=>col(table(rows,-1,i?3:1),pair(stamp('实际条数','100 条',i===0?'hot':''),stamp('总周期',sum+' 拍',i===1?'hot':''),stamp(i===3?'MIPS':'平均 CPI',i===3?f(clock/avg):avg,i>=2?'hot':''))));break
 }
 case '14':{
  const j=dial('clk','主频',100,1000,500,' MHz'),a=f(10000/j),b=f(9000/j);
  const view=i=>col(cap('每格代表 1 个时钟周期，相同字母是同类指令'),lane('甲',[...'AABBCCCCCC'].map(v=>[1,v,v])),lane('乙',[...'AAAABBCCC'].map(v=>[1,v,v]).concat([[1,'','off']])),pair(stamp('甲 · 5 条',a+' ns',i===0?'hot':''),stamp('乙 · 6 条',b+' ns',i===1||i===3?'hot':'')));
  addSteps([['代码甲','2×1 ＋ 1×2 ＋ 2×3 ＝ 10 拍','A、B、C 类指令分别花 1、2、3 拍。甲有 5 条指令，平均 CPI＝10÷5＝2。'],['代码乙','4×1 ＋ 1×2 ＋ 1×3 ＝ 9 拍','乙执行 6 条，平均 CPI＝9÷6＝1.5。乙的短指令更多。'],['每一拍多长','1000 ÷ '+j+' ≈ '+f(1000/j,3)+' ns','主频从 MHz 换算成每拍的纳秒数。这里的主频是为比较时间设定的演示值。'],['对照结束位置',a+' ns ＞ '+b+' ns','乙先结束。两者主频相同，比较总拍数就足够。']],view);break
 }

 case '21':{
  const n=dial('n','真值',-31,31,-11),s=(n<0?'1':'0')+bin(Math.abs(n),5),weights=['符号',16,8,4,2,1],marked=[...s].flatMap((b,i)=>i&&b==='1'?[i]:[]);
  const expr=marked.map(i=>weights[i]).join(' ＋ ')||'0';
  addSteps([['留出符号位',n<0?'负号 → 1':'非负 → 0','6 位原码中只有后 5 位用于绝对值。'],['分解绝对值',Math.abs(n)+' ＝ '+expr,'从大到小试 16、8、4、2、1。需要哪个权值，就把对应的格子设为 1。'],['拼成 6 位原码',s,'改变真值的正负时，数值位不变，只换开头的符号。']],i=>col(cap('从左向右，最高位是符号'),bits(s,i===0?[0]:i===1?marked:[0,...marked],weights),eq(i===0?sign(n):i===1?expr:sign(n)+' → '+s)));break
 }
 case '22':case '27':case '23':{
  const small=code!=='22',wide=code==='23',n=code==='27'?5:4;
  const val=dial('v',small?'小数的分子':'负数的绝对值',small?0:1,2**n-1,code==='27'?21:5,'');
  const sx=small?'.':'',a=bin(val,n),orig='1'+sx+a,reverse='1'+sx+bin(~val,n),raw=bin(-val,n+1),res=raw[0]+sx+raw.slice(1),modu=wide?raw[0]+res:res;
  const vs=[['写出原码',orig,'负号写成 1，后面放绝对值的二进制。'+(small?'小数点固定，这里最小一步为 1/'+2**n+'。':'')],['翻转数值位',reverse,'保留符号，右边 '+n+' 个数值位逐个 0 变 1、1 变 0。'],['最低位加一',res,val?'从最右一位加 1，遇到 1 就写 0 并向左进位。':'最高位外的进位舍弃，补码只有一个零。']];
  if(wide)vs.push(['复制符号位',modu,'把普通补码左边第一位再复制一份。小数点位置相对数值位不变，模为 4。']);
  addSteps(vs,i=>col(cap('真值　−'+(small?'0.'+a+'₂（−'+val+'/'+2**n+'）':val)),bits(vs[i][1],i===0||i===3?[0]:i===1?arr(n).map(j=>j+1+sx.length):[res.length-1]),ledger(['表示方法','位串'],[['原码',orig],['反码',reverse],['补码',res],...(wide?[['双符号',modu]]:[])],i+1)));break
 }
 case '24':{
  let ix=choose('sample','位串',['数值 ±3','零','非规格化数','无穷','NaN'],4),s=choose('sign','符号',['0','1']);
  let [e,v,cls,ex]=[[128,1,'规格化数','1.1₂ × 2¹ 的绝对值为 3。'],[0,0,'零','E 和 F 都为 0，两个零只差符号。'],[0,2,'非规格化数','隐含首位为 0，真阶固定为 −126。'],[255,0,'无穷','阶码全 1，尾数字段全 0。'],[255,1,'NaN','阶码全 1，尾数字段仍有 1。NaN 不按符号区分正负。']][ix];
  const tail=v===1?'100…000':v===2?'000…001':'000…000',full=(s*2**31+e*2**23+(v===1?2**22:v===2?1:0)).toString(16).toUpperCase().padStart(8,'0');
  const label=ix===4?'NaN':(s?'负':'正')+cls;
  addSteps([['切分位串',full+'H','一位十六进制对应四个二进制位。最高位单独给符号。'],['看 8 位阶码','E ＝ '+e,'阶码全零和全一是特殊值区间，其余按规格化数处理。'],['看 23 位尾数字段',v?'F 中含 1':'F 全为 0','只需判 F 是否全零。图中省略的中间位均为 0。'],['查分类',label,ex]],i=>col(cap('32 位单精度 · '+full+'H'),fields([['符号 1',s,.54],['阶码 8',bin(e,8),1.25],['尾数 23',tail,1.38]],i),pair(stamp('E',e),stamp('F',v?'非零':'全零'),stamp('分类',label,i===3?'hot':''))));break
 }
 case '25':{
  const odd=choose('odd','要求',['偶校验','奇校验']),v=Number.isInteger(config.bits)?config.bits:88,s=bin(v,7),ones=[...s].filter(x=>x==='1').length,bit=(ones+odd)%2;
  const bc=`<div class="tapbits">${[...s].map((b,i)=>`<button data-bit="${6-i}" aria-pressed="${b==='1'}" aria-label="更改左数第 ${i+1} 位">${b}</button>`).join('')}<b>${bit}</b></div>`;
  addSteps([['数数据位',ones+' 个 1','试着点任意一个数据位。右侧单独的一格是自动计算的校验位。'],['确定追加位','补 '+bit,'要求总数为'+(odd?'奇数':'偶数')+'。'+(bit?'原来不满足，多补一个 1。':'现在已经满足，补 0。')],['再数整个码字',ones+' ＋ '+bit+' ＝ '+(ones+bit),'若只翻转数据中的一位，正确的校验位也会跟着改变。']],i=>col(cap('点击前 7 位改变数据，最右一位是校验位'),bc,pair(stamp('数据中 1 的个数',ones,i===0?'hot':''),stamp('校验位',bit,i===1?'hot':''),stamp('最终 1 的个数',ones+bit,i===2?'hot':''))));break
 }
 case '26':{
  const k=dial('k','数据位 k',1,32,4);
  let r=1;while(2**r<k+r+1)r++;
  const rows=arr(r).map(i=>[i+1,2**(i+1),k+i+2,i+1===r?'足够':'不够']);
  arr(r).forEach(i=>lab('试 r ＝ '+(i+1),2**(i+1)+(i+1===r?' ≥ ':' ＜ ')+(k+i+2),i+1===r?'首次够用。总码长 '+(k+r)+' 位，含 '+k+' 位数据和 '+r+' 位校验。':'需要区分数据位错、校验位错和没有错误。当前结果数还不够，再增一位。',col(table([['r','可区分 2ʳ','需 k+r+1','结论'],...rows],i+1),eq(k+' 位数据 ＋ '+(i+1)+' 位校验'))));break
 }
 case '28':{
  const x=dial('x','原真值',-128,127,-24),n=dial('n','保留位数',3,7,5,' 位'),s=bin(x),low=s.slice(8-n),y=signed(x,n),w=arr(n).map(i=>(i?1:-1)*2**(n-1-i));
  addSteps([['写成 8 位补码',s,'固定 8 位。负数可以用 256 减它的绝对值得到对应编码。'],['从右往左数 '+n+' 格',s.slice(0,8-n)+' ｜ '+low,'只截取最低几位，数值不会自动保留原符号。'],['赋予新位权',low+' → '+sign(y),x===y?'原数仍在新范围内，真值不变。':'原数超出新范围，新符号位的权值为 '+w[0]+'，把所有为 1 的位置按权相加。']],i=>col(cap('原位串 · 8 位补码'),bits(s,i===1?arr(n).map(k=>k+8-n):[]),cap('新位串 · 下方是每格的位权'),bits(low,i===2?[0]:[],w),eq('截短后　'+sign(y))));break
 }

 case '31':{
  let x=dial('x','X',-8,7,-7),y=dial('y','Y',-7,7,6),a=mod(x,16),b=mod(-y,16),c=a+b,cd=+((a%8+b%8)>=8),cf=+(c>=16),over=cd!==cf;
  const rows=[['运算','符号位','数值位'],['X',bin(a,4)[0],bin(a,3)],['＋ (−Y)',bin(b,4)[0],bin(b,3)],['结果',bin(c,4)[0],bin(c,3)]];
  addSteps([['写出 X 和 Y',bin(x,4)+'，'+bin(y,4),'先按 4 位补码表示两个数。演示中 Y 的最小值为 −7，这样 −Y 也能用 4 位表示。'],['求 −Y 的补码',bin(~y,4)+' ＋ 1 → '+bin(b,4),'连同符号位逐位翻转，再在末尾加 1，只取低 4 位。'],['看两个进位','Cd ＝ '+cd+'，Cf ＝ '+cf,'低三位相加，向符号位送入 '+cd+'。再把两个符号位和它相加，向外送出 '+cf+'。'],['判定并核验',over?'两进位不同，溢出':'两进位相同，未溢出','真值 '+sign(x)+' − ('+sign(y)+') ＝ '+sign(x-y)+(over?'，超出 −8～7，保留的四位不能作为真值。':'，仍然在 −8～7 内。')]],i=>col(cap('4 位补码减法　'+sign(x)+' − ('+sign(y)+')'),table(i?rows:[rows[0],rows[1],['Y',bin(y,4)[0],bin(y,3)],['结果','—','—']],i+1),pair(stamp('进符号位 Cd',cd,i===2?'hot':''),stamp('出符号位 Cf',cf,i===2?'hot':''),stamp('OF',+over,i===3?'hot':''))));break
 }
 case '32':{
  const k=choose('op','例 3.9',['第 1 问','第 2 问','第 3 问']),[x,y]=[[11,7],[-11,-13],[11,-13]][k],v=x+y;
  const full=n=>bin(n,6).slice(0,2)+'.'+bin(n,4),s=full(v),tag=s.slice(0,2),type=tag==='01'?'正溢出':tag==='10'?'负溢出':'未溢出';
  addSteps([['扩展符号',full(x)+' 与 '+full(y),'每个数保留四位小数，两个符号位也参加运算。'],['对齐相加',s,'按普通二进制相加，只保留点前两位和点后四位。'],['比较双符号',tag+' → '+type,'和的真值为 '+v+'/16＝'+sign(v/16)+'，原格式范围为 −1 到 15/16。']],i=>col(ledger(['项目','双符号补码','真值'],[['X',full(x),x+'/16'],['Y',full(y),y+'/16'],['X＋Y',s,v+'/16']],i?3:1),bits(s,i===2?[0,1]:[]),eq(type)));break
 }
 case '33':{
  const mode=choose('demo','练习',['例 3.10','例 3.11','自选小数','自选整数'],config.which==null?0:3)
  const frac=mode!==3,n=frac?4:3
  const booth=mode<2?mode:choose('which','算法',['原码','补码 Booth'],1)
  const x=mode===0?13:mode===1?-9:frac?dial('a','X 的分子',-15,15,-9,'/16'):dial('x','被乘数 X',-7,7,-5)
  const y=mode===0?-11:mode===1?-13:frac?dial('b','Y 的分子',-15,15,-13,'/16'):dial('y','乘数 Y',-7,7,3)
  const yw=n+booth,pw=n+(booth?2:0),rounds=n+booth
  let p=0,q=booth?mod(y,2**yw):Math.abs(y),extra=0
  const xsign=+(x<0),ysign=+(y<0),sgn=(xsign^ysign)&&x*y!==0?1:0
  const val=v=>sign(v)+(frac?'/16':'')
  const flags=(booth?'补码 Booth':'原码一位乘')+'　X＝'+val(x)+'，Y＝'+val(y)
  const row=(txt,p,q,e,sum=false)=>{
   const digits=bin(p,frac?n+2:sum&&!booth?n+1:pw)
   return [txt,frac?digits.slice(0,2)+'.'+digits.slice(2):digits,bin(q,yw),...(booth?[e]:[])]
  }
  const headers=['位置','部分积 P','乘数 Y',...(booth?['附加']:[])]
  for(let j=0;j<rounds;j++){
   const low=q&1,what=''+low+(booth?extra:''),op=booth?extra-low:low
   const add=booth?op*x:op*Math.abs(x),sum=p+add,move=j<n
   const decision=op===0?'加 0':booth?(op>0?'加 X':'加 −X'):'加 |X|'
   const note=decision+(op?'，即加 '+val(add):'')
   const rows=[row('本轮开始',p,q,extra),row('加完',sum,q,extra,true)]
   const detail=booth?(move?'P 最高位补 '+(sum<0?1:0)+'，P 的末位 '+(sum&1)+' 移进 Y，Y 的末位 '+low+' 移到附加位。':'已右移 '+n+' 次，最后一次只加不移。'):'把进位 '+(sum>>n)+' 连同部分积一起右移，P 的末位 '+(sum&1)+' 移进 Y 的最高位。'
   if(move){
    p=Math.floor(sum/2);q=((sum&1)<<(yw-1))|(q>>>1);extra=low
    rows.push(row('右移 1 位',p,q,extra))
   }else p=sum
   const partial=p*2**n+(q>>>booth)
   const product=booth?partial:(sgn?-partial:partial)
   const result=booth?bin(product,2*n+1):String(sgn)+bin(partial,2*n)
   const output=frac?result[0]+'.'+result.slice(1):result
   const over=j+1===rounds
   const explain=booth?'P 取低 '+(n+1)+' 位，接上 Y 的高 '+n+' 位。':'积符取两符号异或，零积写成正零。'
   const ans=sign(product)+(frac?'/256':'')
   let fig=col(cap(flags),bits(rows[0][2]+(booth?rows[0][3]:''),booth?[yw-1,yw]:[yw-1]),
    table([headers,...rows],rows.length),over?eq('积的'+(booth?'补码':'原码')+' '+output+'　真值 '+ans):eq('本轮 '+note))
   lab('第 '+(j+1)+' 轮　看 '+what,decision+(move?'，右移':'，停止'),'看高亮位，'+note+'。'+detail+(over?explain+'验算 '+val(x)+' × ('+val(y)+') ＝ '+ans+'。':''),fig)
  }break
 }
 case '34':case '35':case '36':{
  // Integer significands, with the moving binary point tracked as a count of extra places.
  const intro=code==='34',left=code==='35',right=code==='36',n=intro?4:left?6:5,N=2**n
  const delta=intro?dial('gap','阶差',0,4,2):left?3:1
  const t=intro?dial('coef','Y 的尾数',-15,15,8,'/16'):left?14:23
  const drop=left?choose('early','附加位',['保留到舍入','过早丢弃对照']):0
  const exp=right?dial('peak','X 的真阶',3,7,7):intro?2:-2
  const odd=right?0:choose('round','舍入',['0 舍 1 入','末位恒置 1'])
  const x=intro?8:left?-43:25,small=left?x:t,big=left?t:x,se=exp-delta,name=left?'X':right?'−Y':'Y'
  const fs=(value,g=0)=>{
   const b=bin(value,n+g+2)
   return b.slice(0,2)+'.'+b.slice(2,n+2)+(g?'('+b.slice(n+2)+')':'')
  }
  const given=left?'X＝−43/64 × 2⁻⁵　Y＝14/64 × 2⁻²':right?'X＝25/32 × 2^'+exp+'　Y＝−23/32 × 2^'+se:'X＝8/16 × 2²　Y＝'+sign(t)+'/16 × 2^('+sign(se)+')'
  function draw(label,e,m,msg,clues){
   const expo=bin(e,5),[head,tail]=m.split('(')
   const work='<div class="carry">'+clues.map(([k,num])=>'<div><span>'+esc(k)+'</span><code>'+esc(String(num)).replace(/(\(\d+\))/,'<em>$1</em>')+'</code></div>').join('')+'</div>'
   const art=col(cap(given),pair(stamp('真阶',sign(e)),stamp('阶码',expo,e>7||e< -8?'danger':'hot')),work,fields([['双符号',head.slice(0,2),.7],['保留小数位',head.slice(3),1.3],['附加位',tail?.slice(0,-1)||'—',.8]],tail?2:1))
   lab(label,'阶 '+sign(e)+'　'+m,msg,art)
  }
  if(left)draw('写出 X',-5,fs(x),'负的 43/64，把 101011 逐位取反加 1。扩成双符号，真阶为 −5。',[['负数原码','1.101011'],['反码','1.010100'],['补码扩符',fs(x)]])
  if(right)draw('先求 −Y',se,fs(t),'减去一个负数等于加一个正数。取反加一只作用于尾数，真阶仍为 '+se+'。',[['Y 的尾数',fs(-23)],['逐位取反','00.10110'],['末位加一',fs(23)]])
  if(delta===0)draw('检查阶码',exp,fs(small),'阶差为 0，两个尾数直接相加，不需移位。',[['X 的尾数',fs(x)],['Y 的尾数',fs(t)]])
  for(let j=1;j<=delta;j++){
   draw('对阶右移 '+j+' 位',se+j,fs(small,j),name+' 的阶从 '+sign(se+j-1)+' 升到 '+sign(se+j)+'，尾数算术右移，左端补 '+(small<0?1:0)+'。括号中的位仍保留。'+(j===delta?'两阶已经相同。':'还需移动 '+(delta-j)+' 位。'),[['初始 '+name,fs(small)],['本步之前',fs(small,j-1)],['本步之后',fs(small,j)]])
  }
  let g=drop?0:delta,e=exp
  const aligned=drop?Math.floor(small/2**delta):small
  if(drop)draw('对照 · 过早丢位',e,fs(aligned),'这里故意演示错误做法，截去 101 后，尾数相加就已经不准确。切换“保留到舍入”可恢复教材的算法。',[['原本可用',fs(small,delta)],['误删附加位',fs(aligned)]])
  let v=big*2**g+aligned
  draw('尾数相加',e,fs(v,g),'共同阶保持 '+sign(e)+'，较大阶的低端补齐相同位数的 0，再把尾数连同附加位相加。'+(v===0?'两数完全抵消，直接写零。':'接着判断尾数的前几位。'),[[left?'Y':'X',fs(big*2**g,g)],['＋ '+name,fs(aligned,g)],['和',fs(v,g)]])
  if(v===0){
   draw('结果为零',0,fs(0),'两个数正好相反。零没有可供左规的首个 1，这里将阶码和尾数都写成零。',[['相抵结果',fs(0)],['真值','0']]);break
  }
  function normalize(){
   let changed=false,steps=0
   while(v>=N*2**g||v< -N*2**g||v>=-N*2**g/2&&v<N*2**g/2){
    const prior=fs(v,g),down=v>=N*2**g||v< -N*2**g
    changed=true;steps++
    if(down){g++;e++}
    else{if(g)g--;else v*=2;e--}
    const dir=down?'右':'左'
    draw(dir+'规第 '+steps+' 次',e,fs(v,g),'移位前是 '+prior.slice(0,4)+'…，尾数'+dir+'移一格，真阶'+(down?'加 1，右端移出的位仍保留。':'减 1，'+(prior.includes('(')?'括号首位移入保留区。':'右端补 0。')),[['移动前',prior],['移动后',fs(v,g)],['新阶码',bin(e,5)]])
    if(steps>18)throw Error('normalization did not converge')
   }
   return changed
  }
  if(!normalize())draw('检查规格化',e,fs(v,g),'非零尾数开头为 '+fs(v,g).slice(0,4)+'，已经符合规格化要求，阶码不动。',[['尾数',fs(v,g)],['规格化','无需移位']])
  const before=fs(v,g),low=mod(v,2**g),retained=Math.floor(v/2**g)
  const inc=odd?low!==0&&!(retained&1):g!==0&&low>=2**(g-1)
  v=retained+Number(inc);g=0
  draw('按位数舍入',e,fs(v),!low?'没有丢失任何非零位，直接保留。':odd?'丢失位含 1，把保留的最后一格置成 1。它原来'+(inc?'为 0，改为 1。':'已为 1，不再加一。'):'第一舍弃位为 '+Number(inc)+'，保留部分'+(inc?'末位加 1。':'不进位。'),[['舍入前',before],['留 '+n+' 位',fs(retained)],['舍入后',fs(v)]])
  if(v)normalize()
  if(g&&mod(v,2**g)===0){v/=2**g;g=0}
  const flag=bin(e,5).slice(0,2),over=flag==='01'||flag==='10'
  const val=sign(v/N*2**(e-g))
  draw('判断阶码',e,fs(v,g),'阶码 '+bin(e,5)+' 的阶符 '+flag+'，'+(over?'发生阶'+(e>7?'上':'下')+'溢，原格式不能保存该运算结果。':drop?'没有阶溢出，但丢位使数值有误。正确答案为 35/1024。':'没有溢出。按当前位宽还原为 '+val+'。'),[['阶码',bin(e,5)],['尾数',fs(v,g)],[over?'结论':drop?'错误示范':'保存值',over?(e>7?'阶上溢':'阶下溢'):val]])
  break
 }
 case '37':{
  const ix=choose('x','8 位运算',['FF ＋ 01','7F ＋ 01','80 ＋ 80','06 ＋ 01','00 − 01','80 − 01','自选'])
  const [x,y,sub]=ix===6?[dial('a','A 无符号值',0,255,127),dial('b','B 无符号值',0,255,1),choose('op','操作',['加法','减法'])]:[[255,1,0],[127,1,0],[128,128,0],[6,1,0],[0,1,1],[128,1,1]][ix]
  const op=sub?' − ':' ＋ ',s=sub?x-y:x+y,r=mod(s,256),actual=signed(x)+(sub?-1:1)*signed(y),cf=+(sub?s<0:s>255),zf=+(r===0),sf=+(r>=128),of=+(actual>127||actual< -128)
  const title=hex(x)+'H'+op+hex(y)+'H',limit=cf?(sub?'被减数小于减数，发生借位。':'和大于 255，有进位。'):(sub?'被减数不小于减数，无借位。':'和没有超过 255。')
  const withSign=a=>signed(a)<0?'('+sign(signed(a))+')':sign(signed(a))
  addSteps([['按 8 位相'+(sub?'减':'加'),title,bin(x)+op+bin(y)+'，按模 256 只保留低 8 位，得到 '+bin(r)+'。'],['看无符号'+(sub?'借位':'进位'),'CF ＝ '+cf,'把两数当无符号数，'+x+op+y+' ＝ '+sign(s)+'。'+limit],['看结果的位','ZF ＝ '+zf+'，SF ＝ '+sf,'保留位'+(zf?'全零':'并非全零')+'，最高位是 '+sf+'。'],['看带符号溢出','OF ＝ '+of,'按有符号数解释，'+withSign(x)+op+withSign(y)+' ＝ '+sign(actual)+'，'+(of?'超出':'没有超出')+' −128～127。']],i=>col(eq(title+' → '+hex(r)+'H'),bits(bin(r),i===2?[0]:[]),pair(...['CF','ZF','SF','OF'].map((n,j)=>stamp(n,[cf,zf,sf,of][j],i===[1,2,2,3][j]?'hot':'')))));break
 }
 case '41':{
  const a=dial('t','存取时间',20,140,80,' ns'),b=dial('r','恢复时间',0,80,20,' ns'),t=a+b,u=[1,2,4,8][choose('wide','每次传',['1 B','2 B','4 B','8 B'],2)],count=dial('visits','连续读取',1,10,3,' 次'),bw=f(1000*u/t),last=(count-1)*t+a;
  const row=[[a,'读','A'],...(b?[[b,b>18?'恢复':'','B']]:[])]
  addSteps([['启动读操作','0 ns','发出地址和读请求。每次读取 '+u+' B。'],['数据可用',a+' ns','从开始到读到第一份数据为止，经过的就是存取时间。'],['允许下次启动',t+' ns','存取结束后再等 '+b+' ns，下一次独立访问才可以启动。'],['连续读取',last+' ns','从第一个请求发出到第 '+count+' 份数据到手，经历 '+(count-1)+' 个启动间隔和最后一次读取。若还需恢复到空闲，则再加 '+b+' ns。'],['计算连续带宽',bw+' MB/s','每周期读出 '+u+' B。周期以 ns 给出，数据量除以周期再乘 1000 即为十进制 MB/s。']],i=>col(cap('相邻两次访问 · 两条带分别长 '+t+' ns'),lane('第 1 次',row),lane('第 2 次',row),pair(stamp('第一次完成',a+' ns',i===1?'hot':''),stamp('第二次启动',t+' ns',i===2?'hot':'')),i===3?eq((count-1)+' × '+t+' ＋ '+a+' ＝ '+last+' ns'):eq(i===4?u+' B ÷ '+t+' ns ≈ '+bw+' MB/s':'第二次数据到达 '+(t+a)+' ns')));break
 }
 case '42':{
  const entries=[['寄存器','CPU 内部','保存当前运算的输入、中间值或结果。'],['Cache','常用 SRAM','缓存近期可能使用的主存块。静态 RAM 通电时无须周期刷新。'],['主存','常用 DRAM','容纳正在运行的程序和数据。动态 RAM 的电荷会泄漏，需要刷新。'],['磁盘','外存','大容量、断电可保存，文件使用前通常先把相关内容调入主存。'],['光盘、网络存储系统','外存','教材图底层的例子，用于大量信息的存放或共享。图中位置表示典型关系。']];
  const ix=choose('view','读图方向',['由近到远','文件到计算','沿层次复用'])
  const order=ix===0?[0,1,2,3,4]:ix===1?[3,2,1,0]:[0,1,2,1,0,1,0]
  const intro=ix===2?['寄存器还没有要用的值，CPU 发起一次读。','Cache 查找，所需块还没有在这里。','主存提供这一块的数据。','Cache 留下一份块副本。','CPU 取走所需数据，送入寄存器。','下一次取同块里的另一个数，Cache 仍保留它，这次直接命中。','新值到达寄存器，此次不用再访问主存。']:null
  order.forEach((j,i)=>lab(entries[j][0],entries[j][1],intro?intro[i]:entries[j][2],col(cap(['上方更靠近 CPU，向下通常容量更大','已保存的文件参与一次计算','第一次读入，再访问同一块'][ix]),'<div class="tiers">'+entries.map(([x,y],k)=>'<div class="'+(j===k?'hot':'')+'" style="width:'+(51+12*k)+'%"><b>'+x+'</b>'+(k===4?'':'　'+y)+'</div>').join('')+'</div>')));break
 }
 case '43':{
  const k=choose('goal','目标',['4K×16','16K×8','16K×16'],2),width=k===1?1:2,height=k===0?1:4,gr=height===1?0:choose('sel','选中组',['0','1','2','3']);
  const chips='<div class="chipgrid" style="--cols:'+width+'">'+arr(width*height).map(i=>`<span class="${Math.floor(i/width)===gr?'hot':''}">第 ${Math.floor(i/width)} 组 · ${i%2&&width===2?'高':width===1?'':'低'} 8 位</span>`).join('')+'</div>';
  addSteps([['每组并排几片',8*width+' ÷ 8 ＝ '+width+' 片','一片提供 8 位。一个地址选中整组，组内各片同时工作。'],['沿地址分几组',4*height+'K ÷ 4K ＝ '+height+' 组',height===1?'地址数量没变，仍然是一组。':'高 2 位负责选组，下面的 12 位在各片内定位。'],['总片数',width+' × '+height+' ＝ '+width*height,'图中每格就是一片 4K×8 芯片，着色的芯片是这一拍共同工作的芯片。']],i=>col(cap('一格代表一片 4K × 8 芯片'),chips,eq('当前读出 '+width*8+' 位，共 '+height+' 组'),cap('选中地址段 '+hex(gr*4096,4)+'H～'+hex(gr*4096+4095,4)+'H'+(height===1?'，只需片内地址':'，高两位 '+bin(gr,2)))));break
 }
 case '44':{
  const word=dial('word','请求字号',0,47,10),block=Math.floor(word/8),start=block*8,next=dial('next','接着读',0,47,11),hit=Math.floor(next/8)===block;
  addSteps([['计算一块几字','32 B ÷ 4 B ＝ 8 字','一个字占 4 B。这里 8 个连续的字共用一个块号。'],['定位目标块',word+' ÷ 8 ＝ '+block+' 余 '+word%8,'第 '+word+' 号字在第 '+block+' 块内，从 0 编号的偏移为 '+word%8+'。'],['搬入整块',start+'～'+(start+7)+' 号字','Cache 初始为空。主存把目标所在的一整块传入，包含高亮字的相邻字也随之就位。'],['向 CPU 提供目标','只取第 '+word+' 号字','如果块仍留在 Cache，下一次请求该块内任一字就可以命中。'],['再读第 '+next+' 号字',hit?'同块，命中':'另一块，缺失',next+' 除以 8 的整数商为 '+Math.floor(next/8)+'，'+(hit?'和刚才的块号相同，直接从缓存选字。':'与刚才的块号不同，还要调入 '+Math.floor(next/8)*8+'～'+(Math.floor(next/8)*8+7)+' 号字。')]],i=>col(cap('主存 · 第 '+block+' 块'),'<div class="wordrow">'+arr(8).map(n=>`<b class="${(i===4?next:word)===n+start?'hot':''}">${n+start}</b>`).join('')+'</div>',eq(i===4?('第 '+next+' 号字　'+(hit?'命中':'缺失，需另取块')):'↓　按块调入'),lane('Cache',[[1,i>=2?start+'～'+(start+7)+' 号字':'空行',i>=2?'A':'off']]),stamp('CPU',i===4?'再请求第 '+next+' 号字':i===3?'收到第 '+word+' 号字':'请求第 '+word+' 号字',i===3?'hot':'')));break
 }
 case '45':case '49':{
  const direct=code==='45',N=direct?22:19,unit=direct?'B':'字';
  const groups=direct?1:[1,2,4,8][choose('ways','相联度',['直接','二路','四路','八路'],2)];
  const block=direct?[16,32,64][choose('len','每块',['16 B','32 B','64 B'],1)]:128,offset=log(block);
  const lines=direct?4096/block:64,buckets=lines/groups,index=log(buckets),tag=N-offset-index,label=groups===1?'行':'组';
  const number=dial('num','主存块号',0,300,133),off=dial('off','块内偏移',0,block-1,0),loc=number%buckets,signum=Math.floor(number/buckets);
  const formula=direct?'4 MiB ＝ 2²² B':'4096 × 128 ＝ 2¹⁹ 字';
  const p=[['标记',tag+' 位',tag], [label+'号',index+' 位',Math.max(index,4)],['块内偏移',offset+' 位',offset]];
  addSteps([['数总地址位',formula,'本题按'+(direct?'字节':'字')+'编址，主存地址共 '+N+' 位。'],['先分低位',block+' '+unit+' → '+offset+' 位','块内地址可区分 '+block+' 个'+(direct?'字节':'字')+'，从右边拿出 '+offset+' 位。'],['再分'+label+'号',(direct?'4096 ÷ '+block:lines+' ÷ '+groups)+' ＝ '+buckets+' '+label,'用块号除以 '+buckets+' 取余定位。需要 '+index+' 位'+label+'号。'],['最高位作为标记',N+' − '+offset+' − '+index+' ＝ '+tag,'按块号整除 '+buckets+'，得到要核对的标记。'+(direct?'行号一样的不同块就用它来区分。':'组选中后比较组内各路的标记。')],['代入块号',number+' → 第 '+loc+' '+label,'拖动主存块号，观察'+label+'号何时绕回到 0，标记何时加 1。']],i=>col(cap('主存地址 · 高位在左，共 '+N+' 位'),fields(p,[ -1,2,1,0,1][i]),pair(stamp('第 '+number+' 块','标记 '+signum),stamp('映射位置',label+'号 '+loc,'hot')),eq(bin(signum,tag)+' ｜ '+bin(loc,index)+' ｜ '+bin(off,offset)),cap('地址 '+number+' × '+block+' ＋ '+off+' ＝ '+(number*block+off)+(direct?'（字节地址）':'（字地址）'))));break
 }
 case '46':{
  const variant=choose('topic','对照',['例 4.3','数组按行','数组按列'])
  if(variant){
   const row=variant===1,step=dial('j','查看第几次',1,48,17)
   const info=i=>{
    const r=row?0:i,c=row?i:0,addr=320+(r*256+c)*4,bl=Math.floor(addr/64),line=bl%8,hit=row&&i%16!==0
    return {r,c,addr,bl,line,hit}
   }
   const {r,c,addr,bl,line,hit}=info(step-1)
   const bag=arr(48).map(i=>'<i style="'+(i===step-1?'outline:2px solid var(--ink);outline-offset:1px':'')+'" title="a['+info(i).r+']['+info(i).c+']" class="'+(info(i).hit?'':'miss')+'"></i>').join('')
   const list=arr(4).map(i=>i+Math.max(0,step-4))
   addSteps([['计算地址','a['+r+']['+c+'] → '+addr,'按行存储，每行 256 个元素，每个 4 B。地址为 320＋('+r+'×256＋'+c+')×4。'],['定位行号',bl+' 除以 8 余 '+line,'用 '+addr+' 除以 64 取整数商，得到主存块 '+bl+'。对 8 取余找到第 '+line+' 行。'],['查访问记录',hit?'命中':'缺失',row?(hit?'同一块在本段开头已经读入。':'这是包含十六个整数的新块，第一次访问要调入。'):(step===1?'起初为空，先调入第 5 块。':'隔一行就跳过 16 块，仍落在同一条 Cache 行，标记已经不同。')],['推到整个数组',row?'15 ÷ 16 ＝ 93.75%':'0 ÷ 65536 ＝ 0%',row?'每块一次缺失，后十五次命中。':'每次访问都和上一块冲突，换到下一列也无法找回要用的旧块。']],i=>col(cap('前 48 次访问 · 橙色缺失，绿色命中'),'<div class="accessmap">'+bag+'</div>',table([['次序','字节地址','块号','行号','结果'],...list.map(j=>{const t=info(j);return [j+1,t.addr,t.bl,t.line,t.hit?'命中':'缺失']})],list.indexOf(step-1)+1),eq(['地址 '+addr,'第 '+line+' 行',hit?'命中':'缺失',row?'命中率 93.75%':'命中率 0%'][i])))
   break
  }
  const rounds=dial('rounds','重复轮数',1,16,10),count=dial('count','每轮连续读',8,128,100,' 字'),extra=choose('cost','200 ns 表示',['缺失总时间','额外代价']);
  const miss=Math.ceil(count/8),n=rounds*count,h=(n-miss)/n,t=20+(1-h)*(extra?200:180),eff=20/t;
  const draw=i=>col(cap('每格代表一个字 · 橙色缺失，绿色命中'),'<div class="accessmap">'+arr(count).map(j=>`<i class="${j%8===0&&!(i===1&&rounds>1)?'miss':''}" title="第 ${j} 号字"></i>`).join('')+'</div>',cap(i===1&&rounds>1?'第 2 轮 · 全部命中':'第 1 轮 · 每块第一次访问缺失'),pair(stamp('总体命中率',pct(h),i===2?'hot':''),stamp('平均时间',f(t,3)+' ns',i===3?'hot':''),stamp('效率',pct(eff),i===4?'hot':'')));
  addSteps([['先读第一轮',count+' ÷ 8 向上取整 → '+miss,'每块 8 字，最后一块即使没读满，也会有 1 次首次缺失。'],['检查能否保留',miss+' 块 ≤ 128 行',rounds===1?'只有一轮，直接计算总体命中率。':'连续块映射到不同的行，后面 '+(rounds-1)+' 轮都命中。'],['计算命中率',n-miss+' ÷ '+n+' ≈ '+pct(h),'总访问次数为每轮字数乘以轮数。减掉 '+miss+' 次缺失，就是命中次数。'],['加权平均',(extra?'20 ＋ 缺失率 × 200':'20 × 命中率 ＋ 200 × 缺失率'),'切换上方 200 ns 的含义，观察平均时间。这里按未舍入的命中率计算。'],['算访问效率','20 ÷ '+f(t,3)+' ≈ '+f(eff*100,1)+'%','理想情况下每次只要 20 ns。用这个理想时间除以实际平均时间。']],draw);break
 }
 case '47':{
  const tab=choose('a','虚拟地址',['00015240H','03FFF180H','同页换偏移'])
  const isMiss=tab===1,vpn=isMiss?'03FFF':'00015',off=tab===0?'240':tab===1?'180':hex(dial('byte','页内第几号字节',0,4095,576),3)
  addSteps([['确定偏移','4096 B → 12 位','12 位二进制刚好对应 3 位十六进制，最后 3 位 '+off+'H 完整保留。'],['查虚拟页号',vpn+'H','从 32 位虚拟地址去掉偏移还剩 20 位，完整页表共有 2²⁰ 项。'],['检查有效位',isMiss?'0 · 不在主存':'1 · 页框 035H',isMiss?'页表表明不在主存，当前地址不能继续拼接。':'物理地址共 24 位，扣掉偏移，页框号占 12 位，刚好 3 位十六进制。'],['转换结果',isMiss?'发生缺页':'035'+off+'H',isMiss?'缺页处理完成后才能重新转换，不能拿无效行里的页框号去拼。':'页号被替换，低 12 位偏移 '+off+'H 完全没变。']],i=>col(cap('VA　'+vpn+off+'H'),fields([['虚页号 · 20 位',vpn],['偏移 · 12 位',off]],i?0:1),table([['虚页号','有效','页框号'],['00015','1','035'],['03FFF','0','—']],isMiss?2:1,i===2?1:0),i===3?(isMiss?eq('缺页 · 暂无物理地址','danger'):fields([['页框 · 12 位','035'],['偏移 · 12 位',off]],0)):cap('上表节选自例 4.6，地址字段用十六进制表示')));break
 }
 case '48':{
  const k=choose('k','情况',['快表命中','仅快表缺失','页面缺失'],1),names=k===0?['查快表','取得页框','拼地址','再读数据']:['查快表','查页表',...(k===1?['取得页框','拼地址','再读数据']:['缺页处理','调入再试','拼地址','再读数据'])]
  const miss=k===2,off=miss?'180':'240',vpn=miss?'03FFF':'00015',frame=miss?'02A':'035'
  names.forEach((n,i)=>{
   const loaded=miss&&i>=3,ok=!miss||loaded,fast=k===0||i>1&&!miss||loaded
   const result=({'查快表':k?'快表未命中':'快表命中','查页表':miss?'有效位 0':'有效位 1','取得页框':'页框 '+frame+'H','拼地址':frame+off+'H','缺页处理':'暂停这次访问','调入再试':'假设分配 02AH','再读数据':'向数据存储层次请求'})[n]
   const note=({'查快表':'处理器请求 '+vpn+off+'H，先用虚页号 '+vpn+'H 检查快表映射。','查页表':miss?'这张页表明确指出页面未驻留，不能拿偏移拼地址。':'页面仍在主存，只是 TLB 没有这条映射。','取得页框':k?'从页表取得 035H，回填快表。':'快表直接给出页框，无需等待慢表结果。','拼地址':'把物理页框号与原来的 '+off+'H 拼接，得到物理地址。','缺页处理':'保存本次访问的现场，请操作系统把所需页调入主存。','调入再试':'为展示后续过程，假设分到页框 02AH。更新映射后重试，原题没有给出这个页框号。','再读数据':'地址翻译完成后，才拥有找数据所需的地址。普通数据 Cache 是否命中还需另判。'})[n]
   lab(n,result,note,col(cap('请求的虚拟地址 '+vpn+off+'H'),fields([['VPN',vpn],['页内偏移',off]],i===0?0:1),table([['位置','对应虚页','映射状态'],['TLB',vpn,fast?frame+'H':'未缓存'],['页表',vpn,k===0?'无须等它':i===0?'待查':ok?frame+'H':'未驻留']],i===0?1:i===1&&k?2:0),eq(result)))
  });break
 }
 case '51':{
  const wide=choose('w','题设',['教材例 5.1','课件 6 位地址']);
  const n=wide?6:4,t=dial(wide?'oneWide':'t','一地址条数',0,wide?64:32,wide?34:22),mult=2**n;
  const rows=wide?[[2,16,15],[1,64,t]]:[[3,16,15],[2,16,14],[1,32,t]];
  const labels=['零','一','二','三'],final=(rows.at(-1)[1]-t)*mult;
  rows.push([0,final,final]);
  rows.forEach(([d,total,take],i)=>{
   let w=16-d*n;let title=labels[d]+'地址指令',left=total-take;
   const slots=[['操作码',w+' 位',w],...arr(d).map(j=>['地址 '+(j+1),n+' 位',n])];
   lab(title,d?total+' − '+take+' ＝ '+left:(rows[i-1][1]-t)+' × '+mult+' ＝ '+final,d?'还剩 '+left+' 个前缀。每个前缀再用 '+n+' 位地址后，都可以再分出 '+mult+' 种编码。':'最后一段地址也能被操作码使用，因此最多可以有 '+final+' 条零地址指令。',col(cap('16 位指令格式'),fields(slots,0),table([['地址数','候选数','分配数','未使用'],...rows.map(([v,y,z])=>[v,y,z,y-z])],i+1),eq('零地址最多 '+final+' 条')))
  });break
 }
 case '52':case '53':{
  const lesson=code==='52',names=['立即','直接','间接','相对','变址',lesson?'基址':'变址间址']
  const k=choose('kind','寻址',names,lesson?2:5),q=lesson?choose('preset','数据',['小数值练习','课件数据']):choose('changed','内存',['课件原表','改动 2100'])
  const basic=lesson&&q===0,rev=!lesson&&q===1,D=basic?30:100,pc=basic?100:1000,ix=basic?200:2000,br=basic?300:2000
  const mem=basic?[[30,60],[60,90],[130,75],[230,18],[330,42]]:[[100,200],[200,500],[500,800],[1100,100],[1102,350],[2100,rev?500:200]]
  const M=a=>mem.find(r=>r[0]===a)[1]
  const local=k===3?pc:k===5&&lesson?br:ix
  const add=k===3?'PC':k===5&&lesson?'BR':lesson?'IX':'R'
  const indirect=k===2||!lesson&&k===5,first=k>=3?local+D:D
  const ea=k===0?null:indirect?M(first):first,v=k===0?D:M(ea)
  const rows=[['主存地址','内容'],...mem]
  const actions=[['读形式地址','D ＝ '+D,'先看方式字段。现在选中的是'+names[k]+'寻址。'+(rev?'这是变式，仅将 2100 单元的内容改为 500。':''),0]]
  if(k>=3)actions.push(['相加',add+' ＋ D ＝ '+first,add+' 的内容为 '+local+'，D 为 '+D+'。'+(indirect?'这是指针所在的地址，还需要间接一次。':'这一步只得到地址，还没有取出操作数。'),0])
  if(indirect)actions.push(['第一次读表','M['+first+'] ＝ '+ea,'把这一次查到的 '+ea+' 当成真正的有效地址 EA。它还能带我们再查一行。',rows.findIndex(r=>r[0]===first)])
  if(k===1)actions.push(['确定地址','EA ＝ D ＝ '+D,'直接寻址，把形式地址直接当成实际要查的地址。',0])
  actions.push(['取得操作数',k?'M['+ea+'] ＝ '+v:'S ＝ D ＝ '+D,k?'在左栏找到 '+ea+'，右侧的 '+v+' 才是操作数。':'立即寻址已把数写在指令里，无需再取主存操作数。',k?rows.findIndex(r=>r[0]===ea):0])
  actions.forEach(([n,c,t,r],i)=>lab(n,c,t,col(cap('D＝'+D+'　PC＝'+pc+(lesson?'　IX＝'+ix+'　BR＝'+br:'　R＝'+ix)),table(rows,r||-1,r?1:-1),pair(stamp('寻址方式',names[k]),stamp('有效地址 EA',k?(i>=actions.length-2?ea:'待求'):'—',i===actions.length-2?'hot':''),stamp('操作数 S',i===actions.length-1?v:'待取',i===actions.length-1?'hot':'')))));break
 }
 case '61':{
  const k=choose('case','控制组合',['一发多收','两个内部输出','不同通路','取指第三拍','自选组合'])
  const src=k===4?choose('src','内总线源',['PC','DR','IR(A)','DR 和 IR(A)','无']):[0,3,2,0][k]
  const dst=k===4?choose('dst','接收端',['AR 与 X','PC 与 X','X']):[0,2,2,1][k]
  const port=k===4?choose('port','主存端',['空闲','DR 写主存','主存读入 DR']):[0,0,1,2][k]
  const giver=k===3?'Zout':['PCout','DRout','IR(A)out','DRout 与 IR(A)out','无'][src]
  const receiver=k===3?'PCin':['ARin 与 Xin','PCin 与 Xin','Xin'][dst]
  const outside=['空闲','DREout、Write','Read、DREin'][port]
  const clash=src===3,none=src===4
  const verdict=clash?'冲突':none?'缺少有效来源':'内总线无争用'
  const check=clash?'DRout 和 IR(A)out 在同一拍驱动同一条内总线。即使恰好数值相等，也不应同时打开。':none?'接收端虽可同时锁存，但这次没有指定有效数据来源，不能完成要求的传送。':(k===3?'Z 送回 PC 走内总线，主存读入 DR 走外部通路。':port===1?'DREout 把 DR 中的值送到主存，不会另外驱动内总线。':port===2?'主存把数据交给 DR，走另一条通路。':'只有一个信号驱动内总线，接收端取得同一个值。')+'还需满足地址、数据就绪和时钟条件。'
  const rows=[['内总线源',giver],['接收开关',receiver],['主存一侧',outside]]
  addSteps([['辨认发送端',giver,clash?'有两个输出端都想驱动内总线。':none?'没有向内总线提供值。':giver+' 是本拍唯一的内总线来源。'],['看接收开关',receiver,'输入信号只决定谁在有效时钟沿锁存。多个输入不会使一条内总线同时出现两个值。'],['看 DR 的另一侧',outside,['这一拍未使用主存数据通路。','DR 向 MEM 送写入数据，AR 须已有目标地址。','主存将 AR 指向的内容送回 DR，DR 通过 DREin 接收。'][port]],['判断组合',verdict,check]],i=>col(table([['路线','本拍有效信号'],...rows],i+1),flow([clash?'两个来源':none?'无来源':giver,'内总线',receiver],[0,2,1,1][i],clash?'contention':''),port?flow(port===1?['DR','主存端','MEM']:['MEM','主存端','DR'],i===2?1:-1):'',eq(verdict,clash||none?'danger':'')));break
 }
 case '62':case '63':{
  const ar=code==='63',names=ar?['addi','add']:['lw','sw','beq'],ix=choose('inst','指令',names),cmd=names[ix],branch=cmd==='beq',storeWord=cmd==='sw'
  const equal=branch?choose('eq','比较',['相等','不等'])===0:false
  const rs=ar?dial('rs','rs 的内容',-20,32,12):12
  const imm=ar?(ix?0:dial('imm','立即数',-12,12,3)):branch?dial('disp','分支位移',-8,8,3,' 字'):[4,-4,0][choose('dispMem','字节位移',['＋4','−4','0'])]
  const rt=branch&&equal?12:ar&&ix?dial('rt','rt 的内容',-12,12,5):5
  const addr=rs+imm,target=104+4*imm,mem=21,ans=rs+(ix?rt:imm)
  const given=cmd+'　'+(ar?'rs＝'+sign(rs)+(ix?'，rt＝'+sign(rt):'，imm＝'+sign(imm)):branch?'rs＝12，rt＝'+rt+'，位移 '+sign(imm)+' 字':'rs＝12，rt＝5，位移 '+sign(imm)+' B，M['+addr+']＝21')
  const first=[
   ['PC → AR、X','AR＝X＝100','PCout、ARin、Xin','同一份指令地址同时送到 AR 和 X，分别留给主存和 ALU。'],
   ['X ＋ 4 → Z','Z＝104','＋4','指令占 4 字节。把顺序下一条的地址暂存到 Z。'],
   ['Z → PC，M[AR] → DR','PC＝104，DR＝当前指令','Zout、PCin、Read、DREin','更新 PC 和读取指令走不同通路。AR 仍为 100。'],
   ['DR → IR','IR 中为 '+cmd,'DRout、IRin','把刚从 M[100] 取出的指令交给 IR，后面才会使用里面的不同字段。']
  ]
  const regs=['R[rs] → X','X＝'+sign(rs),'Rout、Xin',branch?'暂存第一个比较数。':ar?'保存第一个加数，下一拍另一端才能送来第二个数。':'暂存地址计算的基准值。']
  const extra=ar?[regs,
   [ix?'X ＋ R[rt] → Z':'X ＋ IR(I) → Z',sign(rs)+' ＋ ('+sign(ix?rt:imm)+') ＝ '+sign(ans),ix?'Rout、Rs/Rt、ADD':'IR(I)out、ADD',ix?'Rs/Rt 选择 rt，第二个加数来自寄存器。':'立即数字段为 '+hex(imm,4)+'H，符号扩展到 32 位得到 '+hex(imm,8)+'H。'],
   ['Z → R['+(ix?'rd':'rt')+']','R['+(ix?'rd':'rt')+']＝'+sign(ans),ix?'Zout、RegDst、Rin':'Zout、Rin',ix?'RegDst＝1 选择 rd，rt 只提供加数。':'RegDst 默认是 0，目的寄存器由 rt 字段指定。']
  ]:branch?[regs,
   ['比较 X 和 R[rt]','12 − '+rt+' ＝ '+(12-rt)+'，equal＝'+Number(equal),'Rout、Rs/Rt、SUB、PSWin','将相等标志存到 PSW。此后还要再用 ALU 计算地址。'],
   ['PC → X','X＝104','PCout、Xin','取指时 PC 已经更新，本次不再另加 4。'],
   ['X ＋ IR(A) → Z','104 ＋ ('+sign(imm*4)+') ＝ '+target,'IR(A)out、ADD','把位移 '+sign(imm)+' 符号扩展再左移两位，乘 4 得 '+sign(imm*4)+' 字节。'],
   [equal?'Z → PC':'PC 不写入','PC＝'+(equal?target:104),'Zout、PCin＝'+Number(equal),equal?'相等标志为 1，PC 采用分支目标。':'相等标志为 0，PCin 关闭，PC 保持顺序地址 104。']
  ]:[regs,
   ['X ＋ IR(I) → Z','12 ＋ ('+sign(imm)+') ＝ '+addr,'IR(I)out、ADD','立即数符号扩展后与基址相加。这里按字节计，无须乘 4。'],
   ['Z → AR','AR＝'+addr,'Zout、ARin','把地址交给 AR。取数和存数到这一步仍相同。'],
   storeWord?['R[rt] → DR','DR＝5','Rout、Rs/Rt、DRin','取出准备写入主存的寄存器值，先由 DR 接住。']:['M[AR] → DR','DR＝21','Read、DREin','主存返回地址 '+addr+' 中的内容，DR 从主存一侧接收。'],
   storeWord?['DR → M[AR]','M['+addr+']＝5','DREout、Write','把 DR 中的 5 写入主存。rt 的内容不变。']:['DR → R[rt]','R[rt]＝21','DRout、Rin','从 DR 经内总线写入 rt 指定的寄存器，内存里的数据不变。']
  ]
  const actions=[...first,...extra]
  actions.forEach(([way,val,signals,desc],i)=>{
   const name=i<4?'取指 T'+(i+1):ar?'执行 T'+(i-3):i<6?'计算 T'+(i-3):'执行 T'+(i-5)
   const path=i===2?pair(stamp('内总线','Z → PC','hot'),stamp('主存通路','M[AR] → DR','hot')):way.includes(' → ')?flow(way.split(' → '),1):eq(way)
   lab('第 '+(i+1)+' 拍 · '+name,way,desc,col(cap(given),lane('',actions.map((_,j)=>[1,j+1,j===i?'A':j<i?'C':'off'])),path,stamp('本拍读数',val,'hot'),cap('控制　'+signals)))
  });break
 }
 case '64':{
  const n=dial('n','机器指令数',1,70,32),avg=dial('avg','平均执行部分',1,8,4,' 条'),shared=dial('shared','公共取指',1,8,2,' 条'),sum=n*avg+shared,w=Math.ceil(log(sum));
  addSteps([['数专用部分',n+' × '+avg+' ＝ '+n*avg,'每种指令对应自己执行阶段的微程序。'],['加公共部分',n*avg+' ＋ '+shared+' ＝ '+sum,'所有指令使用同一段取指微程序，所以只加一次，共 '+shared+' 条。'],['试较小位数','2^'+(w-1)+' ＝ '+2**(w-1)+' ＜ '+sum,'再少一位就会缺少 '+(sum-2**(w-1))+' 个地址。'],['取最小的够用值','2^'+w+' ＝ '+2**w+' ≥ '+sum,'下址字段至少 '+w+' 位。实际占用地址 0～'+(sum-1)+'，还剩 '+(2**w-sum)+' 个空编号。']],i=>col(pair(stamp('执行部分',n*avg+' 条',i===0?'hot':''),stamp('公共取指',shared+' 条',i===1?'hot':'')),lane('所需',[[sum,sum,'A'],...(2**w===sum?[]:[[2**w-sum,'','off']])]),lane((w-1)+' 位',[[1,2**(w-1),'B'],[1,'','off']]),lane(w+' 位',[[1,2**w,'C']]),eq('至少 '+w+' 位')));break
 }
 case '71':{
  const k=choose('mode','方式',['顺序执行','时间并行','空间并行'],1);
  if(k===2){
   const n=dial('units','加法器数',1,3,2,' 个'),qs=['2＋3','4＋5','8＋1'],res=[5,9,9];
   const total=Math.ceil(3/n)
   lab('先看同类部件','有 '+n+' 个独立加法器','三次加法互不依赖。假定每个加法器一拍完成一次，忽略调度时间。',col(flow(qs),eq('每拍最多完成 '+n+' 道加法')))
   arr(total).forEach(i=>{
    const action=arr(n).map(j=>{let h=n*i+j;return ['加法器 '+(j+1),qs[h]||'空闲',res[h]??'—']})
    lab('第 '+(i+1)+' 拍',action.filter(a=>a[1]!=='空闲').map(a=>a[1]+'＝'+a[2]).join('，'),n===1?'同一部件依次处理三道题，没有同类部件并行。':'看同一拍有几台加法器在做相同种类的工作。若只剩一道题，多出来的部件会空闲。',col(table([['同类部件','本拍输入','拍末输出'],...action]),eq('已完成 '+Math.min(3,(i+1)*n)+' / 3 道'),cap('共需 '+total+' 拍')))
   });break
  }
  const shape=choose('shape','拆分方式',['三段示意','浮点加法四段','指令五段'])
  const names=[['取指','译码','执行'],['求阶差','对阶','尾数相加','规格化'],['取指','译码','执行','访存','写回']][shape],short=[['取','译','执'],['差','对','加','规'],['取','译','执','访','回']][shape]
  const d=names.length,n=dial('n','任务数',1,3,3,' 个'),gap=k?1:d,count=d+(n-1)*gap;
  arr(count).forEach(i=>{
   const states=arr(n).map(j=>i-j*gap),done=states.filter(s=>s>=d-1).length
   const step=states.map((s,j)=>s>=0&&s<d?'甲乙丙'[j]+names[s]:'').filter(Boolean).join('、')
   const note=k?(n===1?'只有一个任务，仍要依次经过全部阶段。':i===0?'第一份任务刚进入。等第一段空出来，下一拍就可以接第二份。':i<d-1?'不同任务使用不同部件。第一份尚未走到末段，暂时没有完整结果。':i===d-1?'第一个结果到来用满了 '+d+' 拍。后面每拍能再完成一个任务。':'前面的任务已经离开，后面的任务仍依次走完余下阶段。'):'前一个任务的全部阶段走完，下一个才能开始。空格表示该任务当拍没有动作。'
   lab('第 '+(i+1)+' 拍',step,note,col(cap('每段一拍，假定部件独立、没有等待'),...arr(n).map(j=>lane('甲乙丙'[j],arr(count).map(s=>{const ph=s-j*gap;return [1,short[ph]||'',ph<0||ph>=d?'off':s===i?'A':s<i?'C':'idle']}))),eq(step),pair(stamp('本拍末已完成',done+' / '+n,'hot'),stamp('总用时',count+' 拍')),cap(k?'第一份 '+d+' 拍，另外 '+(n-1)+' 份各多等一拍。':n+' 份任务，每份 '+d+' 拍。')))
  });break
 }
 case '81':{
  const n=dial('n','连续字数',1,8,4,' 字'),a=dial('a','每次寻址',1,3,1,' 拍')
  const max=[n,4,2][choose('limit','一次最多传',['整段','4 字','2 字'])],runs=Math.ceil(n/max)
  const ord=n*(a+1),burst=runs*a+n,save=ord-burst
  const make=(ordinary,i)=>{
   let segments=[];
   for(let j=0;j<n;j++){
    if(ordinary||j%max===0)segments.push([a,'址',i===0?'idle':'B'])
    segments.push([1,ord<=14?String(j+1):'',i===0||i===1&&!ordinary?'idle':'C'])
   }
   if(!ordinary&&save)segments.push([save,'','off'])
   if(ord>14)segments=segments.map(([w,s,t])=>[w,'',t])
   return lane(ordinary?'普通':'突发',segments)
  }
  const starts=arr(runs).map(j=>100+j*max*4)
  const data=[
   ['先标每个字的地址',arr(n).map(j=>100+4*j).join('、'),'从 100 开始，每字 4 B，后一字的首地址比前一字大 4。'],
   ['普通模式',n+' × ('+a+'＋1) ＝ '+ord+' 拍','每字都要先报地址再传数据。每次寻址 '+a+' 拍，每字传输 1 拍。'],
   ['数需要几次寻址',runs+' 次，首地址为 '+starts.join('、'),'每组最多传 '+max+' 字。'+(n%max?'最后 '+n%max+' 字也要单独寻一次址。':'正好分成 '+runs+' 组。')],
   ['突发模式',runs+' × '+a+' ＋ '+n+' ＝ '+burst+' 拍','各组分别报一次首地址，总共 '+runs*a+' 拍。数据仍有 '+n+' 拍。'],
   ['比较用时',ord+' − '+burst+' ＝ '+save+' 拍',save?'少了 '+(n-runs)+' 次重复寻址。传送同样的数据量，用时减少约 '+f(save/ord*100,2)+'%。':'一次只传一个字，没有重复的寻址可以省。']
  ]
  addSteps(data,i=>col(cap('同一时间尺度 · 橙色寻址，绿色传字，灰色为空余'),make(true,i),make(false,i),pair(stamp('普通',ord+' 拍',i===1?'hot':''),stamp('突发',burst+' 拍',i>=2?'hot':'')),cap('传 '+n+' 字，共 '+n*4+' B。每次寻址 '+a+' 拍，数据共 '+n+' 拍。')));break
 }
 case '82':{
  const mode=choose('mode','对比',['有效带宽','看 8 位怎样走'])
  if(mode===1){
   const word='01001111',rev=choose('first','先送',['高位','低位']),order=rev?[...word].reverse().join(''):word;
   arr(8).forEach(i=>{
    const got=rev?'·'.repeat(7-i)+word.slice(7-i):word.slice(0,i+1)+'·'.repeat(7-i)
    lab('串行第 '+(i+1)+' 次','送出 '+order[i]+'，已接收 '+(i+1)+' 位',i===7?'接收端按约定位置还原 01001111。每条串行通路一次一位。':'并行的八条数据线在第一次传送就把八位交齐，串行这一条路要等后续各位。',col(cap('并行 · 同一时刻沿 8 条线到达'),bits(word,arr(8)),cap('串行 · 依次填回相应位置'),bits(got,[rev?7-i:i]),eq('已收到 '+(i+1)+' / 8 位')))
   });break
  }
  const n=dial('n','串行原始速率',1,5,2,' Gbit/s'),e=dial('eff','有效率',20,100,80,'%'),y=f(n*125*e/100),mx=Math.max(100,+y);
  const bar=(t,z,c)=>lane(t,[[z,'',c],...(z===mx?[]:[[mx-z,'','off']])]);
  addSteps([['换算并行的速率','8 × 100 ÷ 8 ＝ 100 MB/s','每次 8 位，每秒 1 亿次，换成字节时除以 8。假定没有额外开销。'],['去掉编码开销',n+' × '+e+'% ＝ '+f(n*e/100)+' Gbit/s','先计算一条串行链路有效的每秒位数。'],['统一成字节每秒',f(n*e/100)+' × 1000 ÷ 8 ＝ '+y+' MB/s','1 Gbit/s＝1000 Mbit/s＝125 MB/s。'],['比较有效带宽','串行是并行的 '+f(y/100,5)+' 倍','调整串行速率或效率，找出两条柱子一样长的情况。']],i=>col(cap('有效带宽 · MB/s'),bar('并行',100,'A'),bar('串行',+y,'C'),pair(stamp('并行','100 MB/s',i===0?'hot':''),stamp('串行',y+' MB/s',i>0?'hot':'')),eq(+y===100?'两者一样快':+y>100?'串行有效带宽更高':'并行有效带宽更高')));break
 }
 case '83':{
  const n=dial('n','通路数',1,48,40,' 路'),rate=dial('rate','每路速率',1,16,8,' Gbit/s'),q=choose('eff','编码',['128/130','8/10','64/66']),[d,t]=[[128,130],[8,10],[64,66]][q]
  const eff=d/t,bw=eff*n*rate/8,gross=n*rate,frac=d+'/'+t,dec=x=>f(x,1)
  const steps=[
   ['算每组有效份额',frac+' ≈ '+f(eff*100,3)+'%','每发 '+t+' 位，其中 '+d+' 位是有效数据，其余 '+(t-d)+' 位属于编码开销。'],
   ['把单向通路合并',rate+' × '+n+' ＝ '+gross+' Gbit/s','这里加的是同一个方向的各路原始速率，尚未扣除开销。'],
   ['扣除编码开销',gross+' × '+frac+' ≈ '+f(8*bw,4)+' Gbit/s','有效位速率必须小于原始位速率，运算中保留分数。'],
   ['位换成字节',f(bw*8,4)+' ÷ 8 ≈ '+f(bw,4)+' GB/s','1 B 是 8 bit。单向结果取一位小数约 '+dec(bw)+' GB/s。'],
   ['两个方向同时工作','双向合计约 '+dec(2*bw)+' GB/s','用未舍入值计算 2 × '+gross+' × '+frac+' ÷ 8。仅问单向则不乘 2。']
  ]
  addSteps(steps,i=>col(cap('每路原始速率 '+rate+' Gbit/s · 每组 '+t+' bit'),lane('编码',[[d,'有效 '+d+' 位','C'],[t-d,'','B']]),cap('橙色为 '+(t-d)+' 位开销'),flow(['甲',f(bw,4)+' GB/s','乙'],i>=3?1:0),i===4?flow(['乙',f(bw,4)+' GB/s','甲'],1):cap('当前只计甲发往乙的方向'),eq(i===4?'合计 '+dec(bw*2)+' GB/s':'单向 '+dec(bw)+' GB/s')));break
 }
 case '84':{
  const k=choose('kind','查询',['链式','计数器']),begin=k?choose('start','首次检查',['1','2','3','4'],2):0,group=choose('group','申请者',['1、3','2、4','1、4','仅 4','全部','无人']);
  const busy=choose('busy','初始总线',['空闲','正在使用'])
  const req=[[1,3],[2,4],[1,4],[4],[1,2,3,4],[]][group],order=arr(4).map(i=>(i+begin)%4+1),end=order.findIndex(n=>req.includes(n));
  const view=(i,isBusy=false)=>col(cap(k?'按首个计数值依次检查':'BG 从控制器沿链传递'),flow(order.map(n=>'设备 '+n),i),table([['设备号',1,2,3,4],['是否请求',...arr(4).map(n=>req.includes(n+1)?'是':'否')]],i<0?-1:1,order[i]),eq(!req.length?'BR＝0，当前无人申请':isBusy?'BS＝1，等待总线空闲':i<0?'BR＝1，BS＝0，准备仲裁':i===end?'设备 '+order[i]+' 获得总线，BS＝1':'继续检查'))
  if(!req.length){lab('先看请求线','BR＝0','没有新的申请，控制器无须发起这轮仲裁。优先级高也不会自动分配。',view(-1));break}
  if(busy)lab('总线正忙','BR＝1，BS＝1','请求已经提出，但上一轮尚未完成。等当前使用者释放总线。',view(-1,true))
  lab('确定起点','从设备 '+order[0]+' 开始',k?'按计数器首次送出的编号开始，末端之后回到 1。':'授权信号从最靠近控制器的 1 号设备开始传递。',view(-1));
  order.slice(0,end+1).forEach((n,i)=>lab('检查设备 '+n,i===end?'已申请，获得授权':'未请求，继续',i===end?k?'编号相符且正在申请。设备置忙，控制器停止计数。':'当前设备截获 BG 并置忙。许可不再传给下一台。':k?'计数值与设备编号一致，但该设备不需要使用总线，所以继续计数。':'当前设备没提出请求，把 BG 交给下一台。',view(i)));break
 }
 case '85':{
  const k=choose('lock','方式',['非互锁','半互锁','全互锁'],2);
  const late=choose('delay','应答速度',['较快','较慢']),react=choose('act','主设备确认',['较快','较慢'])
  const ack=late?198:145,requestOff=k?ack+(react?78:42):236,answerOff=k===2?requestOff+68:ack+106;
  const ticks=[88,ack,requestOff,answerOff],handshakes=k+1;
  const stroke=k===0?'两边都靠定时。推迟 ACK，REQ 的结束时刻仍不动。主设备确认速度不参与定时。':k===1?'REQ 等 ACK，ACK 发出后保持固定时间。改变主设备确认速度，只影响 REQ 的结束。':'REQ 等 ACK，ACK 再等 REQ 撤销。推迟 REQ 的结束，ACK 也会跟着延后。'
  const data=[['主设备发请求','REQ ↑','请求线有效，通知从设备准备传输。'],['从设备回答','ACK ↑','从设备收到请求后作出应答。这是三种方式都有的第一处依赖。'],['主设备撤请求',k?'等到 ACK，再撤 REQ':'定时撤 REQ',k?'撤请求依赖应答，只有应答到达后才撤销。':'主设备只按自己的时间撤销请求，不依赖 ACK。'],['从设备撤应答',k===2?'确认 REQ 已撤，再撤 ACK':'定时撤 ACK',k===2?'两端的撤销都要等对方，这就是全互锁。':'从设备按规定时间撤销应答，不等待请求线恢复。'],['按依赖计数',handshakes+' 次握手','本图只示意一次成功传输。四个变化沿相同，由对方触发的后续动作有 '+handshakes+' 个。']]
  addSteps(data,i=>col(cap('时间向右 · 虚线连接有先后依赖的动作'),`<svg class="waveform" viewBox="0 0 425 146" role="img" aria-label="请求升起，应答升起，请求撤销，应答撤销。${stroke}"><text x="7" y="50">REQ</text><text x="7" y="116">ACK</text><path d="M53 57H88V22H${requestOff}V57H408 M53 124H${ack}V89H${answerOff}V124H408"/><path class="waitlink" d="M88 22L${ack} 89"/>${k?'<path class="waitlink" d="M'+ack+' 89L'+requestOff+' 57"/>':''}${k===2?'<path class="waitlink" d="M'+requestOff+' 57L'+answerOff+' 89"/>':''}${i<4?'<path class="wavepoint" d="M'+ticks[i]+' 6V137"/><circle cx="'+ticks[i]+'" cy="'+[22,89,57,124][i]+'" r="6"/>':''}</svg>`,pair(stamp('撤请求',k?'等应答':'定时',i===2?'hot':''),stamp('撤应答',k===2?'等请求撤销':'定时',i===3?'hot':'')),cap(stroke)));break
 }
 case '91':{
  const k=choose('obj','方式',['鼠标','硬盘 · 每扇区','硬盘 · 每字节']),mhz=dial('clk','主频',100,400,200,' MHz')
  const speed=k?dial('rate','目标速率',1,50,20,' MB/s'):0,paid=k?0:dial('ok','50 次中成功',0,50,50,' 次')
  const polls=k===1?dial('poll','每扇区轮询',1,5,1,' 次'):1
  const freq=[50,speed*1e6/512,speed*1e6][k],cycles=[400+13*paid/50,90+400*polls+1555,505][k],total=k?freq*cycles:400*50+13*paid,avail=mhz*1e6,usage=total/avail,percent=usage*100,rest=Math.max(0,100-percent)
  const detail=k===1?'90＋400×'+polls+'＋1555＝'+cycles:k===2?'90＋400＋15＝505':'400×50＋13×'+paid+'＝'+total
  const verdict=usage>1?'需求为可用量的 '+f(usage,5)+' 倍':f(percent,k?2:7)+'%'
  const view=i=>col(cap('CPU 每秒一共 '+mhz+' 百万拍'),pair(stamp(k?'每秒传输次数':'每秒查询次数',f(freq,6),i===1?'hot':''),stamp(k?'每次传输开销':'实际传数开销',(k?cycles:13*paid)+' 拍'+(k?'':'/秒'),i===2?'hot':'')),lane('使用',[[Math.min(percent,100),'',usage>1?'B':'A'],...(rest?[[rest,'','off']]:[])]),stamp('每秒需要',f(total,5)+' 拍',i===3?'hot':''),eq(verdict),cap(usage>1?'整条已用满，余下需求无法由这颗 CPU 满足。':'按总量比例绘制，占用极小时色带会很窄。'))
  addSteps([['算一秒总拍数',mhz+' × 10⁶ ＝ '+avail+' 拍','1 MHz 表示每秒一百万个周期。分母取同一秒内 CPU 的全部时钟周期。'],
   ['算一秒有几次',[50+' 次查询，'+paid+' 次成功',speed+' × 10⁶ ÷ 512 ＝ '+freq,speed+' × 10⁶ ÷ 1 ＝ '+freq][k],['每查询一次都要付 400 拍，成功才另外传数。','一个扇区含 512 B。这里数每秒传多少扇区，平均值可以带小数。','每次仅传 1 B，每个字节都要重新启动和查询。'][k]],
   [k?'求每次拍数':'区分查询和成功次数',detail,k===1?'每扇区启动一次、传输一次，中间可能反复查询。':k===2?'若传 512 B，逐字节开销共 505×512＝258560 拍。':'50 次都成功时，也可以直接算 (400＋13)×50。'],
   ['对齐到同一秒',k?f(freq,5)+' × '+cycles+' ＝ '+f(total,5):total+' 拍/秒','分子只计 CPU 为它花的拍数。设备忙而 CPU 在做别的工作时，那段时间不计入。'],
   ['比较供需',f(total,5)+' ÷ '+avail+' ＝ '+f(usage,10),usage>1?'比值大于 1，目标速率不可达。不能把它当作 CPU 真能使用的时间比例。':'把比值乘 100 再加百分号，得到 '+verdict+'。'],
   [k?'反推速率上限':'反算每秒忙多久',k?f(avail/cycles*(k===1?512:1)/1e6,6)+' MB/s':f(usage*1e6,6)+' 微秒',k?'假定这一秒全部用来服务硬盘。每秒可用拍数除以每次拍数，再乘每次字节数，最后除以一百万。':'一秒等于一百万微秒。用占比乘一百万，就是一秒中用于鼠标的微秒数。']
  ],view);break
 }
 case '92':{
  const reverse=choose('decode','方向',['给次序填表','给表反推']),orders=['CBA','BAC','ABC','ACB','BCA','CAB'],order=orders[choose('order',reverse?'屏蔽表':'处理优先级',orders.map((x,i)=>reverse?'表 '+(i+1):[...x].join('＞')))]
  const abc=[...'ABC'],masks=abc.map(a=>[a,...abc.map(b=>+(order.indexOf(b)>=order.indexOf(a)))]),rank=[...order].join(' ＞ ')
  const render=(done=-1,mark=-1,hc=-1)=>table([['当前服务','A 请求','B 请求','C 请求'],...masks.map(([a,...row],i)=>[a,...row.map((v,j)=>reverse||i<=done||i===j?v:'·')])],mark,hc)
  if(reverse){
   lab('先固定行列','行是当前任务，列是新请求','先读主对角线，A、B、C 都屏蔽自己。逐对比较交叉的两格。',col(render(),cap('列序固定为 A、B、C，1 阻挡，0 允许。')))
   for(const [p,q] of [[0,1],[1,2],[0,2]]){
    const higher=masks[p][q+1]?p:q,lower=higher===p?q:p
    const hi=abc[higher],lo=abc[lower]
    lab('比较 '+abc[p]+' 和 '+abc[q],hi+' ＞ '+lo,lo+' 正在服务时允许 '+hi+' 插入，反过来 '+hi+' 却屏蔽 '+lo+'。所以 '+hi+' 的处理优先级更高。',col(render(2,lower+1,higher+1),pair(stamp(lo+' 行 '+hi+' 列','0 · 允许','hot'),stamp(hi+' 行 '+lo+' 列','1 · 屏蔽')),eq(hi+' 可以打断 '+lo)))
   }
   lab('合并三对关系',rank,'在这张严格分层的表里，屏蔽自己和比自己低的设备。数每行的 1 也得到同一结果。',col(render(),cap(masks.map(([a,...r])=>a+' 行有 '+r.reduce((u,v)=>u+v)+' 个 1').join('，')),eq(rank)))
  }else{
   lab('先填主对角线','AA、BB、CC 均为 1','正在服务的设备不让自身再次插入。下面每一行都按固定的 ABC 列顺序填写。',col(cap('处理优先级　'+rank),render(),cap('中点表示尚未填写。')))
   masks.forEach(([a,...row],i)=>lab('正在服务 '+a,'屏蔽字 '+row.join(''),'屏蔽 '+abc.filter((_,j)=>row[j]).join('、')+'。'+(row.includes(0)?abc.filter((_,j)=>!row[j]).join('、')+' 的级别更高，允许插入。':'当前级别最高，三者都要屏蔽。'),col(cap('处理优先级　'+rank),render(i,i+1),cap('1 屏蔽　/　0 允许'),eq(a+' 行　'+row.join(' ')))))
   lab('逐行核对',masks.map(([a,...x])=>a+' '+x.join('')).join('，'),'每对设备交叉的两格，一个是 0，另一个是 1。屏蔽最多的是 '+order[0]+'，只屏蔽自己的是 '+order[2]+'。',col(render(2),eq(rank)))
  }break
 }
 case '93':{
  const orig=choose('table','屏蔽规则',['原表 A＞B＞C','改表 C＞B＞A'],1)===0,scenario=choose('arrive','请求时机',['同时到达','A 后 C 再 B','C 后 A 再 B','A 后 B 再 C'])
  const m=orig?['111','011','001']:['100','110','111'],abc=[...'ABC'],stack=['主'],pending=new Set(),timeline=[]
  const arrivals=['ABC','ACB','CAB','ABC'][scenario]
  const current=()=>stack.at(-1),mask=a=>a==='主'?'000':m[abc.indexOf(a)],name=a=>a==='主'?'主程序':a
  const eligible=()=>abc.filter((x,j)=>pending.has(x)&&mask(current())[j]==='0')
  function logEvent(title,note){
   const end=current(),queue=abc.filter(x=>pending.has(x)),available=eligible()
   timeline.push({title,note,end,saved:[...stack],queue,available})
  }
  function enter(x){
   const now=current(),avail=eligible()
   pending.delete(x);stack.push(x)
   logEvent('进入 '+x,name(now)+' 的屏蔽字为 '+mask(now)+'。'+(avail.length>1?'可响应 '+avail.join('、')+'，硬件按 A＞B＞C 先选 '+x+'。':'这时只有 '+x+' 能进入。')+'保存'+name(now)+'的断点，清除 '+x+' 的本次请求，装入 '+mask(x)+'。')
  }
  if(!scenario){
   abc.forEach(x=>pending.add(x));logEvent('同时请求','主程序使用 000，三者都在申请且都允许。硬件响应次序始终是 A＞B＞C。')
  }else{
   logEvent('主程序运行','变式中每次请求都在上一次进入或检查之后到达，期间各服务尚未结束。')
   for(const x of arrivals){
    pending.add(x)
    if(eligible().length)enter(eligible()[0])
    else logEvent(x+' 到达，等待',name(current())+' 运行，'+mask(current())+' 的 '+x+' 列为 1，本次请求保留。'+name(current())+' 继续运行。')
   }
  }
  while(stack.length>1||pending.size){
   const avail=eligible()
   if(avail.length)enter(avail[0])
   else{
    const done=stack.pop(),next=current()
    logEvent('恢复 '+name(next),done+' 完成，恢复最近暂停的'+name(next)+'和屏蔽字 '+mask(next)+'。'+(pending.size?(next==='主'?'按教材返回主程序执行一条指令，再检查等待的请求。':'重新查看仍在等待的请求。'):next==='主'?'所有请求都已处理。':'接着执行尚未做完的部分。'))
   }
  }
  function chart(u){
   const labels=['主','A','B','C'],n=timeline.length,dx=374/n,x=j=>39+j*dx,y=v=>126-labels.indexOf(v)*35
   return `<svg class="d-trace" viewBox="0 0 424 160" role="img" aria-label="${esc(timeline.slice(0,u+1).map(s=>name(s.end)).join(' → '))}">${labels.map(v=>'<text x="10" y="'+(y(v)+6)+'">'+v+'</text><path stroke="currentColor" opacity=".18" d="M33 '+y(v)+' H414"/>').join('')}${timeline.slice(0,u+1).map(({end},j)=>(j?'<path stroke="currentColor" stroke-dasharray="4 3" d="M'+x(j)+' '+y(timeline[j-1].end)+' V'+y(end)+'"/>':'')+'<path d="M'+x(j)+' '+y(end)+' H'+x(j+1)+'" stroke-width="5" stroke="'+(j===u?'#db6831':'currentColor')+'"/><text x="'+(x(j)+dx/2)+'" y="152" text-anchor="middle">'+(j+1)+'</text>').join('')}</svg>`
  }
  timeline.forEach(({title,note,end,saved,queue,available},i)=>{
   lab(title,name(end)+'　'+mask(end),note,col(cap('硬件响应 A ＞ B ＞ C · 横轴为步骤，线长不表示耗时'),chart(i),pair(stamp('待响应',queue.join('、')||'无'),stamp('其中未屏蔽',available.join('、')||'无',available.length?'hot':'')),table([['正在处理','A','B','C'],['主','0','0','0'],...m.map((s,j)=>[abc[j],...s])],end==='主'?1:abc.indexOf(end)+2),cap('从左到右保留各层，最右是当前运行者'),flow(saved.map(name),saved.length-1)))
  });break
 }
 default:throw Error('Missing lesson '+code)
 }
 return {steps,tools:tools.join('')}
}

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
  const booth=choose('which','算法',['原码','补码 Booth'],1),x=dial('x','被乘数 X',-7,7,-5),y=dial('y','乘数 Y',-7,7,3)
  // Three value bits. Booth uses a sign bit on Y and an extra sign bit on P.
  const yw=booth?4:3,pw=booth?5:3,n=3,rounds=n+booth
  let p=0,q=booth?mod(y,16):Math.abs(y),extra=0
  const xsign=+(x<0),ysign=+(y<0),sgn=(xsign^ysign)&&x*y!==0?1:0
  const flags=booth?'用 4 位补码写 Y，P 留两个符号位':'只乘绝对值，最后补上积的符号'
  const row=(txt,p,q,e,sum=false)=>[txt,bin(p,sum&&!booth?4:pw),bin(q,yw),...(booth?[e]:[])]
  const headers=['操作','部分积 P','乘数 Y',...(booth?['附加']:[])]
  for(let j=0;j<rounds;j++){
   const low=q&1,what=''+low+(booth?extra:''),op=booth?extra-low:low
   const add=booth?op*x:op*Math.abs(x),sum=p+add,move=j<n
   const decision=op===0?'加 0':booth?(op>0?'加 X':'加 −X'):'加 |X|'
   const note=decision+(op?'，即加 '+sign(add):'')
   const rows=[row('本轮开始',p,q,extra),row('加完',sum,q,extra,true)]
   const detail=booth?(move?'P 最高位补 '+(sum<0?1:0)+'，P 的末位 '+(sum&1)+' 移进 Y，Y 的末位 '+low+' 移到附加位。':'已右移 3 次，最后一次只加不移。'):'把进位连同部分积一起右移，P 的末位 '+(sum&1)+' 移进 Y 的最高位。'
   if(move){
    p=Math.floor(sum/2);q=((sum&1)<<(yw-1))|(q>>>1);extra=low
    rows.push(row('右移 1 位',p,q,extra))
   }else p=sum
   const partial=booth?p*8+(q>>>1):p*8+q
   const product=booth?partial:(sgn?-partial:partial)
   const result=booth?bin(product,7):String(sgn)+bin(partial,6)
   const over=j+1===rounds
   const explain=booth?'P 取低 4 位，接上 Y 的高 3 位。':'积符取两符号异或，零积写成正零。'
   let fig=col(cap(flags),bits(rows[0][2]+(booth?rows[0][3]:''),booth?[yw-1,yw]:[yw-1]),
    table([headers,...rows],rows.length),over?eq('积的'+(booth?'补码':'原码')+' '+result+'　真值 '+sign(product)):eq('本轮 '+note))
   lab('第 '+(j+1)+' 轮　看 '+what,decision+(move?'，右移':'，停止'),'看高亮位，'+note+'。'+detail+(over?explain+'验算 '+sign(x)+' × ('+sign(y)+') ＝ '+sign(product)+'。':''),fig)
  }break
 }
 case '34':case '35':case '36':{
  const tf=code==='34',left=code==='35';
  const rows=tf?[
   ['统一阶码','+2','00.0010','X＝0.1000₂×2²，Y＝0.1000₂×2⁰。把 Y 的阶增加 2，尾数向右移 2 位，得 00.0010。'],
   ['尾数相加','+2','00.1010','对齐后，00.1000＋00.0010＝00.1010，阶码仍为 +2。'],
   ['规格化','+2','00.1010','开头是 00.1，已经符合规格化要求，无需再移。'],
   ['按位数舍入','+2','00.1010','这里保留四位小数，没有丢失位，尾数不变。'],
   ['检查阶码','+2','00.1010','假设真阶可表示 −8 到 7，+2 在其中。0.1010₂×2²＝2.5，与原来的 2＋0.5 一致。']
  ]:left?[
   ['写出 X','−5','11.010101','−0.101011₂ 的小数位取反加 1，再复制负号。Y 的尾数为 00.001110，真阶为 −2。'],
   ['右移 3 位对阶','−2','11.111010(101)','小阶从 −5 增到 −2，负数从左边补 1，右边原来的 101 放入附加位。'],
   ['相加','−2','00.001000(101)','与 00.001110(000) 对齐相加，最高位之外的进位丢掉。'],
   ['第一次左规','−3','00.010001(01)','第一位附加位 1 移入保留区。首个小数位仍为 0，还要再移一次。'],
   ['第二次左规','−4','00.100010(1)','第二个附加位 0 移入保留区。开头变成 00.1，真阶减到 −4。'],
   ['舍入并检查','−4','00.100011','括号里的 1 使保留末位加 1。阶码 11100 的两位阶符同为 1，没有溢出。']
  ]:[
   ['先求 −Y','+6','00.10111','Y 本身为负，减去 Y 等价于加上 23/32×2⁶。X 的尾数是 00.11001，真阶 +7。'],
   ['向右移一位','+7','00.01011(1)','−Y 的阶从 6 增到 7，尾数除以 2。括号里保留移出的 1。'],
   ['相加','+7','01.00100(1)','加 00.11001(0)，得到 01.001001。现在只能确定要右规，尚未判断最终上溢。'],
   ['右规一次','+8','00.10010(01)','尾数右移，阶加 1。第一个舍弃位是 0，所以保留区不进位。'],
   ['检查阶符','+8','00.10010','原阶 00111 加 1 得 01000。阶符 01，真阶 +8 超界，最终发生阶上溢。']
  ];
  const clues=tf?[
   [['原 Y','00.1000'],['右移 2 位','00.0010']],
   [['X','00.1000'],['＋ Y','00.0010'],['相加','00.1010']],
   [['判开头','00.1…'],['已规格化','00.1010']],
   [['保留 4 位','00.1010'],['无附加位','00.1010']],
   [['阶符一致','00｜010'],['结果','0.1010₂ × 2²']]
  ]:left?[
   [['负数原码','1.101011'],['反码','1.010100'],['加 1 并扩符','11.010101']],
   [['原 X','11.010101'],['右移 1 位','11.101010(1)'],['共移 3 位','11.111010(101)']],
   [['调整后 X','11.111010(101)'],['＋ Y','00.001110(000)'],['相加','00.001000(101)']],
   [['移位前','00.001000(101)'],['左移 1 位','00.010001(01)']],
   [['移位前','00.010001(01)'],['再左移 1 位','00.100010(1)']],
   [['舍入前','00.100010(1)'],['＋ 末位 1','00.000001'],['结果','00.100011']]
  ]:[
   [['Y 的尾数','11.01001'],['逐位取反','00.10110'],['加 1 求 −Y','00.10111']],
   [['−Y','00.10111'],['右移 1 位','00.01011(1)']],
   [['X','00.11001(0)'],['＋ (−Y)','00.01011(1)'],['相加','01.00100(1)']],
   [['移位前','01.00100(1)'],['右规后','00.10010(01)']],
   [['原阶码','00｜111'],['阶码加 1','01｜000'],['结论','阶上溢']]
  ];
  const given=tf?'0.1000₂×2² ＋ 0.1000₂×2⁰':left?'X＝−0.101011₂×2⁻⁵　Y＝0.001110₂×2⁻²':'X＝25/32×2⁷　Y＝−23/32×2⁶'
  rows.forEach(([label,e,m,msg],i)=>{
   const expo=bin(Number(e.replace('−','-')),5),[head,tail]=m.split('(')
   const work='<div class="carry">'+clues[i].map(([k,num])=>`<div><span>${esc(k)}</span><code>${esc(num).replace(/(\(\d+\))/,'<em>$1</em>')}</code></div>`).join('')+'</div>'
   const art=col(cap(given),pair(stamp('真阶',e),stamp('阶码',expo,e==='+8'?'danger':'hot')),work,fields([['双符号',head.slice(0,2),.7],['保留小数位',head.slice(3),1.3],['附加位',tail?.slice(0,-1)||'—',.8]],tail?2:1))
   lab(label,'阶 '+e+'　'+m,msg,art)
  });break
 }
 case '37':{
  const x=[255,127,128,6][choose('x','8 位加法',['FF ＋ 01','7F ＋ 01','80 ＋ 80','06 ＋ 01'])],y=x===128?128:1,s=x+y,r=s%256,actual=signed(x)+signed(y),cf=+(s>255),zf=+(r===0),sf=+(r>=128),of=+(actual>127||actual< -128);
  addSteps([['按 8 位相加',hex(x)+'H ＋ '+hex(y)+'H',bin(x)+'＋'+bin(y)+'，保留低 8 位，得到 '+bin(r)+'。'],['看无符号进位','CF ＝ '+cf,'按无符号解释，和为 '+s+'，'+(cf?'大于 255，有进位。':'没有超过 255。')],['看结果的位','ZF ＝ '+zf+'，SF ＝ '+sf,'保留位'+(zf?'全零':'并非全零')+'，最高位是 '+sf+'。'],['看带符号溢出','OF ＝ '+of,'按有符号数解释，数学和是 '+sign(actual)+'，'+(of?'超出':'没有超出')+' −128～127。']],i=>col(eq(hex(x)+'H ＋ '+hex(y)+'H → '+hex(r)+'H'),bits(bin(r),i===2?[0]:[]),pair(...['CF','ZF','SF','OF'].map((n,j)=>stamp(n,[cf,zf,sf,of][j],i===[1,2,2,3][j]?'hot':'')))));break
 }

 case '41':{
  const a=dial('t','存取时间',20,140,80,' ns'),b=dial('r','恢复时间',0,80,20,' ns'),t=a+b,bw=f(4000/t);
  addSteps([['启动读操作','0 ns','发出地址和读请求。每次读取 4 B。'],['数据可用',a+' ns','从开始到读到数据为止，经过的就是存取时间。'],['允许下次启动',t+' ns','存取结束后再等 '+b+' ns，下一次独立访问才可以启动。'],['计算连续带宽',bw+' MB/s','每个周期读出 4 B。用 4 除以周期换成的秒数，再除以 10⁶。']],i=>col(cap('读一个 4 字节的字'),lane('时间',[[a,'读','A'],...(b?[[b,b>12?'恢复':'','B']]:[])]),pair(stamp('存取时间',a+' ns',i===1?'hot':''),stamp('存取周期',t+' ns',i===2?'hot':'')),eq('4 B ÷ '+t+' ns ≈ '+bw+' MB/s')));break
 }
 case '42':{
  const entries=[['寄存器','CPU 内部','保存当前运算的输入或结果。'],['Cache','常用 SRAM','紧邻处理器，缓存近期可能使用的主存块，通电时无须周期刷新。'],['主存','常用 DRAM','容纳正在运行的程序和数据，DRAM 需要刷新。'],['外存','磁盘等','容量较大，通常能够断电保存。']];
  addSteps(entries,i=>col(cap('上方更靠近 CPU，向下一般容量更大'),'<div class="tiers">'+entries.map(([x,y],j)=>`<div class="${i===j?'hot':''}" style="width:${55+15*j}%"><b>${x}</b>　${y}</div>`).join('')+'</div>'));break
 }
 case '43':{
  const k=choose('goal','目标',['4K×16','16K×8','16K×16'],2),width=k===1?1:2,height=k===0?1:4,gr=height===1?0:choose('sel','选中组',['0','1','2','3']);
  const chips='<div class="chipgrid" style="--cols:'+width+'">'+arr(width*height).map(i=>`<span class="${Math.floor(i/width)===gr?'hot':''}">第 ${Math.floor(i/width)} 组 · ${i%2&&width===2?'高':'低'} 8 位</span>`).join('')+'</div>';
  addSteps([['每组并排几片',8*width+' ÷ 8 ＝ '+width+' 片','一片提供 8 位。一个地址选中整组，组内各片同时工作。'],['沿地址分几组',4*height+'K ÷ 4K ＝ '+height+' 组',height===1?'地址数量没变，仍然是一组。':'高 2 位负责选组，下面的 12 位在各片内定位。'],['总片数',width+' × '+height+' ＝ '+width*height,'图中每格就是一片 4K×8 芯片，着色的芯片是这一拍共同工作的芯片。']],i=>col(cap('一格代表一片 4K × 8 芯片'),chips,eq('当前读出 '+width*8+' 位，共 '+height+' 组')));break
 }
 case '44':{
  const word=dial('word','请求字号',0,47,10),block=Math.floor(word/8),start=block*8;
  addSteps([['计算一块几字','32 B ÷ 4 B ＝ 8 字','一个字占 4 B。这里 8 个连续的字共用一个块号。'],['定位目标块',word+' ÷ 8 ＝ '+block+' 余 '+word%8,'第 '+word+' 号字在第 '+block+' 块内，从 0 编号的偏移为 '+word%8+'。'],['搬入整块',start+'～'+(start+7)+' 号字','Cache 初始为空。主存把目标所在的一整块传入，包含高亮字的相邻字也随之就位。'],['向 CPU 提供目标','只取第 '+word+' 号字','如果块仍留在 Cache，下一次请求该块内任一字就可以命中。']],i=>col(cap('主存 · 第 '+block+' 块'),'<div class="wordrow">'+arr(8).map(n=>`<b class="${word===n+start?'hot':''}">${n+start}</b>`).join('')+'</div>',eq('↓　按块调入'),lane('Cache',[[1,i>=2?start+'～'+(start+7)+' 号字':'空行',i>=2?'A':'off']]),stamp('CPU',i===3?'收到第 '+word+' 号字':'请求第 '+word+' 号字',i===3?'hot':'')));break
 }
 case '45':case '49':{
  const direct=code==='45',N=direct?22:19,unit=direct?'B':'字';
  const groups=direct?1:[1,2,4,8][choose('ways','相联度',['直接','二路','四路','八路'],2)];
  const block=direct?[16,32,64][choose('len','每块',['16 B','32 B','64 B'],1)]:128,offset=log(block);
  const lines=direct?4096/block:64,buckets=lines/groups,index=log(buckets),tag=N-offset-index,label=groups===1?'行':'组';
  const number=dial('num','主存块号',0,300,133),loc=number%buckets,signum=Math.floor(number/buckets);
  const formula=direct?'4 MiB ＝ 2²² B':'4096 × 128 ＝ 2¹⁹ 字';
  const p=[['标记',tag+' 位',tag], [label+'号',index+' 位',Math.max(index,4)],['块内偏移',offset+' 位',offset]];
  addSteps([['数总地址位',formula,'本题按'+(direct?'字节':'字')+'编址，主存地址共 '+N+' 位。'],['先分低位',block+' '+unit+' → '+offset+' 位','块内地址可区分 '+block+' 个'+(direct?'字节':'字')+'，从右边拿出 '+offset+' 位。'],['再分'+label+'号',(direct?'4096 ÷ '+block:lines+' ÷ '+groups)+' ＝ '+buckets+' '+label,'用块号除以 '+buckets+' 取余定位。需要 '+index+' 位'+label+'号。'],['最高位作为标记',N+' − '+offset+' − '+index+' ＝ '+tag,'按块号整除 '+buckets+'，得到要核对的标记。'+(direct?'行号一样的不同块就用它来区分。':'组选中后比较组内各路的标记。')],['代入块号',number+' → 第 '+loc+' '+label,'拖动主存块号，观察'+label+'号何时绕回到 0，标记何时加 1。']],i=>col(cap('主存地址 · 高位在左，共 '+N+' 位'),fields(p,[ -1,2,1,0,1][i]),pair(stamp('第 '+number+' 块','标记 '+signum),stamp('映射位置',label+'号 '+loc,'hot')),eq(bin(signum,tag)+' ｜ '+bin(loc,index)+' ｜ '+bin(0,offset)),cap('此处显示这个块的起始地址，块内偏移全为 0')));break
 }
 case '46':{
  const rounds=dial('rounds','重复轮数',1,16,10),count=dial('count','每轮连续读',8,128,100,' 字'),extra=choose('cost','200 ns 表示',['缺失总时间','额外代价']);
  const miss=Math.ceil(count/8),n=rounds*count,h=(n-miss)/n,t=20+(1-h)*(extra?200:180),eff=20/t;
  const draw=i=>col(cap('每格代表一个字 · 橙色缺失，绿色命中'),'<div class="accessmap">'+arr(count).map(j=>`<i class="${j%8===0&&!(i===1&&rounds>1)?'miss':''}" title="第 ${j} 号字"></i>`).join('')+'</div>',cap(i===1&&rounds>1?'第 2 轮 · 全部命中':'第 1 轮 · 每块第一次访问缺失'),pair(stamp('总体命中率',pct(h),i===2?'hot':''),stamp('平均时间',f(t,3)+' ns',i===3?'hot':''),stamp('效率',pct(eff),i===4?'hot':'')));
  addSteps([['先读第一轮',count+' ÷ 8 向上取整 → '+miss,'每块 8 字，最后一块即使没读满，也会有 1 次首次缺失。'],['检查能否保留',miss+' 块 ≤ 128 行',rounds===1?'只有一轮，直接计算总体命中率。':'连续块映射到不同的行，后面 '+(rounds-1)+' 轮都命中。'],['计算命中率',n-miss+' ÷ '+n+' ≈ '+pct(h),'总访问次数为每轮字数乘以轮数。减掉 '+miss+' 次缺失，就是命中次数。'],['加权平均',(extra?'20 ＋ 缺失率 × 200':'20 × 命中率 ＋ 200 × 缺失率'),'切换上方 200 ns 的含义，观察平均时间。这里按未舍入的命中率计算。'],['算访问效率','20 ÷ '+f(t,3)+' ≈ '+f(eff*100,1)+'%','理想情况下每次只要 20 ns。用这个理想时间除以实际平均时间。']],draw);break
 }
 case '47':{
  const isMiss=choose('a','虚拟地址',['00015240H','03FFF180H']),vpn=isMiss?'03FFF':'00015',off=isMiss?'180':'240';
  addSteps([['确定偏移','4096 B → 12 位','12 位二进制刚好对应 3 位十六进制，最后 3 位完整保留。'],['查虚拟页号',vpn+'H','从 32 位虚拟地址去掉偏移还剩 20 位，完整页表共有 2²⁰ 项。'],['检查有效位',isMiss?'0 · 不在主存':'1 · 页框 035H',isMiss?'页表表明不在主存，当前地址不能继续拼接。':'物理地址共 24 位，扣掉偏移，页框号占 12 位，刚好 3 位十六进制。'],['转换结果',isMiss?'发生缺页':'035240H',isMiss?'缺页处理完成后才能重新转换，不能拿无效行里的页框号去拼。':'页号被替换，低 12 位偏移 240H 完全没变。']],i=>col(fields([['虚页号 · 20 位',vpn],['偏移 · 12 位',off]],i?0:1),table([['虚页号','有效','页框号'],['00015','1','035'],['03FFF','0','—']],isMiss?2:1,i===2?1:0),i===3?(isMiss?eq('缺页 · 暂无物理地址','danger'):fields([['页框 · 12 位','035'],['偏移 · 12 位',off]],0)):cap('上表节选自例 4.6，地址字段用十六进制表示')));break
 }
 case '48':{
  const k=choose('k','情况',['快表命中','仅快表缺失','页面缺失'],1),names=k===0?['查快表','取得页框','拼地址']:['查快表','查页表',k===1?'取得页框':'缺页处理',...(k===1?['拼地址']:[])];
  names.forEach((n,i)=>lab(n,i===0?(k?'未命中':'命中'):n==='查页表'?(k===1?'有效位 1':'有效位 0'):(n==='缺页处理'?'调入并重试':n==='拼地址'?'保留页内偏移':k===0?'快表映射可用':'得到页框号'),({'查快表':'先查高速的地址映射缓存。没找到还要查页表。','查页表':k===1?'页面仍在主存，只是 TLB 没有这条映射。':'页表表明页面不在主存，无法直接得到物理地址。','取得页框':'取得可用映射。若从页表取得，还可以把它放进 TLB。','拼地址':'物理页框号与原来的页内偏移拼接，地址转换完成。','缺页处理':'需要把所需页面调入主存，更新页表后再继续。'})[n],col(flow(names,i),eq(n),cap(k===2?'主存中没有这页':'主存中有这页'))));break
 }

 case '51':{
  const wide=choose('w','题设',['教材例 5.1','课件 6 位地址']);
  const n=wide?6:4,t=dial('t','一地址条数',0,wide?64:32,wide?34:22),mult=2**n;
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
  const lesson=code==='52',names=['立即','直接','间接','相对','变址',lesson?'基址':'变址间址'];
  const k=choose('kind','寻址',names,lesson?2:5),ea=[null,100,200,1100,2100,lesson?2100:200][k],v=[100,200,500,100,200,lesson?200:500][k];
  const add=k===3?'PC':k===4?'IX':lesson?'BR':'R',idx=k===3?1000:2000;
  const rows=[['主存地址','内容'],[100,200],[200,500],[1100,100],[2100,200]];
  const actions=[['读形式地址','D ＝ 100','先看方式字段。现在选中的是'+names[k]+'寻址。',0]];
  if(k>=3)actions.push(['相加',add+' ＋ D ＝ '+(idx+100),add+' 的值为 '+idx+'，位移为 100。此时只是算地址，还没有取主存内容。',0]);
  if(k===2||(!lesson&&k===5)){
   const temp=k===2?100:2100;
   actions.push(['第一次访存','M['+temp+'] ＝ 200','有间接这一步，先把查到的 200 当作最终地址 EA。',k===2?1:4]);
  }
  if(k===1)actions.push(['确定地址','EA ＝ D ＝ 100','直接寻址，把形式地址直接当成实际要查的地址。',0]);
  actions.push(['取得操作数',k?'M['+ea+'] ＝ '+v:'S ＝ D ＝ 100',k?'到左栏找到 '+ea+'，右侧的 '+v+' 就是操作数。':'立即寻址已把数写在指令里，不需要再查主存。',k?rows.findIndex(r=>r[0]===ea):0]);
  actions.forEach(([n,c,t,r],i)=>lab(n,c,t,col(cap('D = 100　PC = 1000　寄存器值 = 2000'),table(rows,r||-1,r?1:-1),pair(stamp('寻址方式',names[k]),stamp('有效地址 EA',ea??'—',i===actions.length-2?'hot':''),stamp('操作数 S',v,i===actions.length-1?'hot':'')))));break
 }
 case '61':{
  const k=choose('case','信号组',['一发多收','两个内部输出','不同通路']),names=[['PCout','ARin、Xin'],['IR(A)out、DRout','同一总线'],['IR(A)out','内总线']][k];
  addSteps([['辨认发送端',names[0],['PC 正在向内总线提供一个地址。','指令寄存器和数据寄存器都想向内总线输出。','指令寄存器驱动内总线。另一路由 DR 把值送到主存。'][k]],['检查线路',k===2?'内外通路分开':'同一条内总线','内总线只允许一个发送源。多个输入端可以读取相同的数据。'],['判断控制组合',k===1?'冲突':'就总线资源而言可行',['AR 和 X 接收相同的 PC 值。','两个不同的驱动源争用一条线，不能同拍发出。','DREout 走外部通路，并未与 IR(A)out 同时驱动内总线。'][k]]],i=>col(cap('CPU 内总线'),k===1?flow(['IR(A)out','争用','DRout'],i,'contention'):flow(k===0?['PCout','内总线','ARin、Xin']:['IR(A)out','内总线','接收端'],i),k===2?flow(['DREout','外部通路','主存'],i):'',eq(k===1?'两个源同时驱动同一条线':'内总线仅有一个发送源',k===1?'danger':'')));break
 }
 case '62':case '63':{
  const ar=code==='63',names=ar?['addi','add']:['lw','sw','beq'],ix=choose('inst','指令',names);
  const equal=!ar&&ix===2?choose('eq','比较',['相等','不等'])===0:true;
  const cmd=names[ix],rs=12,rt=equal&&cmd==='beq'?12:5,imm=3;
  const first=[['PC','AR、X','100','把 PC 保存到地址寄存器，同时留给 ALU。'],['X ＋ 4','Z','104','下一条指令地址比当前地址大 4 字节。'],['Z → PC','M[AR] → DR','PC＝104','本拍有两条并行动作。一条更新 PC，另一条从主存装入指令，走不同通路。'],['DR','IR',cmd,'把刚取出的机器指令交给指令寄存器。']];
  const extra=ar?[
   ['R[rs]','X','12','第一操作数先暂存在 X。'],
   ['X ＋ '+(ix?'R[rt]':'立即数'),'Z',ix?'12 ＋ 5 ＝ 17':'12 ＋ 3 ＝ 15',ix?'第二个输入取自 rt 指定的寄存器。':'立即数 3 由指令提供，做符号扩展后送 ALU。'],
   ['Z',ix?'R[rd]':'R[rt]',ix?'17':'15',ix?'add 把 17 写入 rd。':'addi 把 15 写入 rt。']
  ]:ix===2?[
   ['R[rs]','X','12','先读第一个要比较的数。'],['比较 X 与 R[rt]','相等标志',equal?'12 ＝ 12':'12 ≠ 5','比较是否相等，留下标志供最后一拍判断。'],['PC','X','104','取指时 PC 已经更新，读取 104。'],['X ＋ 3×4','Z','116','偏移量 3 按字计，左移两位变成 12 字节。'],[equal?'Z':'原 PC','PC',equal?'116':'104',equal?'比较相等，更新 PC 为分支目标。':'比较不相等，不写回 PC，保持顺序执行。']
  ]:[
   ['R[rs]','X','12','读取基址。'],['X ＋ 立即数','Z','12 ＋ 4 ＝ 16','加上字节位移 4，地址是 16。'],['Z','AR','16','这一拍都把地址交给 AR。'],ix?['R[rt]','DR','5','sw 要写内存，先从寄存器取数据。']:['M[AR]','DR','21','lw 读取地址 16 的数据。'],ix?['DR','M[AR]','写入 5','sw 结束，主存 16 号位置变成 5。']:['DR','R[rt]','写入 21','lw 结束，把数据送到 rt 指定的寄存器。']
  ];
  const actions=[...first,...extra];
  actions.forEach(([a,b,v,desc],i)=>{
   const name=i<4?'取指 T'+(i+1):ar?'执行 T'+(i-3):i<6?'计算 T'+(i-3):'执行 T'+(i-5);
   lab('第 '+(i+1)+' 拍 · '+name,i===2?a+'，'+b:a+' → '+b,desc,col(cap(cmd+' 的控制节拍 · 取指与执行连续编号'),lane('',actions.map((_,j)=>[1,j+1,j===i?'A':j<i?'C':'off'])),i===2?pair(stamp('内总线',a,'hot'),stamp('主存通路',b,'hot')):flow([a,b],1),stamp('本拍的值或状态',v,'hot'),cap(ar?'示例初值　rs 中为 12，rt 中为 5，立即数为 3':ix===2?'示例初值　PC＝100，分支位移 3 个字':'示例初值　基址 12，位移 4，M[16]＝21')))
  });break
 }
 case '64':{
  const n=dial('n','机器指令数',1,70,32),avg=dial('avg','平均执行部分',1,8,4,' 条'),shared=2,sum=n*avg+shared,w=Math.ceil(log(sum));
  addSteps([['数专用部分',n+' × '+avg+' ＝ '+n*avg,'每种指令对应自己执行阶段的微程序。'],['加公共部分',n*avg+' ＋ 2 ＝ '+sum,'所有指令使用同一段取指微程序，所以只加 2 条。'],['试较小位数','2^'+(w-1)+' ＝ '+2**(w-1)+' ＜ '+sum,'再少一位就会缺少 '+(sum-2**(w-1))+' 个地址。'],['取最小的够用值','2^'+w+' ＝ '+2**w+' ≥ '+sum,'下址字段至少 '+w+' 位。尝试调到 31 条后再调回 32 条，观察越过 128 的变化。']],i=>col(pair(stamp('执行部分',n*avg+' 条',i===0?'hot':''),stamp('公共取指','2 条',i===1?'hot':'')),lane('所需',[[sum,sum,'A'],...(2**w===sum?[]:[[2**w-sum,'','off']])]),lane((w-1)+' 位',[[1,2**(w-1),'B'],[1,'','off']]),lane(w+' 位',[[1,2**w,'C']]),eq('至少 '+w+' 位')));break
 }
 case '71':{
  const k=choose('mode','方式',['顺序执行','时间并行','空间并行'],1);
  if(k===2){
   addSteps([['分开两份任务','甲算 2＋3，乙算 4＋5','有两套独立的同类硬件。'],['同时执行','两个加法器同时工作','同一拍内，两个加法器各做一次加法。'],['分别得到结果','甲 5，乙 9','空间并行的关键是增加同类部件。']],i=>col(flow(['2 ＋ 3','加法器 1','5'],i),flow(['4 ＋ 5','加法器 2','9'],i)));break
  }
  const count=k?5:9;
  arr(count).forEach(i=>{
   const states=arr(3).map(j=>i-j*(k?1:3));
   const step=states.map((s,j)=>s>=0&&s<3?'甲乙丙'[j]+['取指','译码','执行'][s]:'').filter(Boolean).join('、');
   lab('第 '+(i+1)+' 拍',step,k?'不同任务可以同拍使用不同阶段的部件。假设每一段各用一拍。':'顺序执行时，前一条指令全部完成后才开始下一条。',col(cap('为理解概念，这里用三个等长阶段'),...arr(3).map(j=>lane('甲乙丙'[j],arr(count).map(s=>{const ph=s-j*(k?1:3);return [1,['取','译','执'][ph]||'',ph<0||ph>2?'off':s===i?'A':s<i?'C':'idle']}))),eq(step),cap('三条指令一共用 '+count+' 拍')))
  });break
 }

 case '81':{
  const n=dial('n','字数',2,8,4,' 字');
  const make=(ordinary,i)=>lane(ordinary?'普通':'突发',arr(2*n).map(j=>{
    const addr=ordinary?!(j%2):j===0,empty=!ordinary&&j>n;
    return [1,empty?'':addr?'址':'数',empty?'off':i===0?'idle':i===1&&!ordinary?'idle':addr?'B':'C']
  }));
  addSteps([['看颜色','址 ＝ 地址，数 ＝ 数据','每个格子用一拍。地址用来说明要读哪里，数据才是需要的内容。'],['普通模式',n+' × 2 ＝ '+2*n+' 拍','每个字前都要重新指明地址。'],['突发模式','1 ＋ '+n+' ＝ '+(n+1)+' 拍','连续传送只需一次地址阶段。'],['对比','少 '+(n-1)+' 拍','两种方法传的数据量一样，省下的是后面 '+(n-1)+' 个地址阶段。']],i=>col(cap('每格 1 拍，连续传 '+n+' 个字'),make(true,i),make(false,i),pair(stamp('普通',2*n+' 拍'),stamp('突发',n+1+' 拍','hot'))));break
 }
 case '82':{
  const n=dial('n','串行原始速率',1,5,2,' Gbit/s'),e=dial('eff','有效率',20,100,80,'%'),y=f(n*125*e/100),mx=Math.max(100,+y);
  const bar=(t,z,c)=>lane(t,[[z,z,c],...(z===mx?[]:[[mx-z,'','off']])]);
  addSteps([['换算并行的速率','8 × 100 ÷ 8 ＝ 100 MB/s','每次 8 位，每秒 1 亿次，换成字节时除以 8。'],['去掉编码开销',n+' × '+e+'% ＝ '+f(n*e/100)+' Gbit/s','先计算一条串行链路有效的每秒位数。'],['统一成字节每秒',y+' MB/s','1 Gbit/s＝125 MB/s。调整串行速率或效率，就可以改变比较结果。']],i=>col(cap('有效带宽 · MB/s'),bar('并行',100,'A'),bar('串行',+y,'C'),eq(+y===100?'两者一样快':+y>100?'串行有效带宽更高':'并行有效带宽更高')));break
 }
 case '83':{
  const n=dial('n','通路数',1,48,40,' 路'),eff=128/130,bw=eff*n;
  addSteps([['计算编码效率','128 ÷ 130 ≈ '+f(eff*100,2)+'%','每 130 位中有 128 位有效，另 2 位用于编码。'],['合并所有通路','8 × 128/130 × '+n,'所有通路单向合计 '+f(8*bw,3)+' Gbit/s。先保留分数，最后再舍入。'],['位换成字节','单向约 '+f(bw,1)+' GB/s','1 B 是 8 bit。单向总位速率除以 8，得到字节速率。'],['两个方向同时工作','双向合计约 '+f(2*bw,1)+' GB/s','两个方向的单向能力相同，合计乘 2。仅问一个方向则不乘。']],i=>col(cap('每路原始速率 8 Gbit/s · 每组 130 bit'),lane('编码',[[128,'有效 128 位','C'],[2,'','B']]),flow(['发送端',f(bw,1)+' GB/s','接收端'],i>=2?1:0),i===3?flow(['接收端',f(bw,1)+' GB/s','发送端'],1):cap('橙色表示 2 位编码开销'),eq(i===3?'合计 '+f(bw*2,1)+' GB/s':'单向 '+f(bw,1)+' GB/s')));break
 }
 case '84':{
  const k=choose('kind','查询',['链式','计数器']),begin=k?choose('start','查询起点',['1','2','3','4'],2):0,group=choose('group','申请者',['1、3','2、4','1、4','仅 4']);
  const req=[[1,3],[2,4],[1,4],[4]][group],order=arr(4).map(i=>(i+begin)%4+1),end=order.findIndex(n=>req.includes(n));
  const view=i=>col(cap('按检查顺序排列'),flow(order.map(n=>'设备 '+n),i),table([['设备号',1,2,3,4],['是否请求',...arr(4).map(n=>req.includes(n+1)?'是':'否')]],1,order[i]),eq(i===end?'设备 '+order[i]+' 获得总线':'继续检查'));
  lab('确定起点','从设备 '+order[0]+' 开始',k?'按计数器当前编号开始，末端之后回到 1。':'授权信号从最靠近控制器的 1 号设备开始传递。',view(-1));
  order.slice(0,end+1).forEach((n,i)=>lab('检查设备 '+n,i===end?'已申请，获得授权':'未请求，继续',i===end?'遇到第一个正在请求的设备，授权到此停止。':'当前设备没提出请求，接着看下一台。',view(i)));break
 }
 case '85':{
  const k=choose('lock','方式',['非互锁','半互锁','全互锁'],2);
  const data=[['主设备发请求','REQ ↑','请求线有效，通知从设备准备传输。'],['从设备回答','ACK ↑','从设备收到请求后作出应答。'],['主设备撤请求',k?'等到 ACK，再撤 REQ':'定时撤 REQ',k?'撤请求依赖应答，只有应答到达后才撤销。':'主设备只按自己的时间撤销请求，不依赖 ACK。'],['从设备撤应答',k===2?'确认 REQ 已撤，再撤 ACK':'定时撤 ACK',k===2?'两端的撤销都要等对方，这就是全互锁。':'从设备按规定时间撤销应答，不等待请求线恢复。']];
  const late=choose('delay','应答速度',['较快','较慢']),ack=late?198:145,requestOff=k?ack+42:236,answerOff=k===2?requestOff+68:ack+106;
  const ticks=[88,ack,requestOff,answerOff]
  const stroke=k===0?'延后 ACK，REQ 仍按原定时间撤销。':k===1?'REQ 要等 ACK，应答脉冲的长度仍由从设备定时。':'REQ 等到 ACK 后撤销，ACK 还要等 REQ 撤销。'
  addSteps(data,i=>col(cap('切换应答速度，比较两条信号何时回到低电平'),`<svg class="waveform" viewBox="0 0 425 146" role="img" aria-label="请求升起，应答升起，请求撤销，应答撤销。${stroke}"><text x="7" y="50">REQ</text><text x="7" y="116">ACK</text><path d="M53 57H88V22H${requestOff}V57H408 M53 124H${ack}V89H${answerOff}V124H408"/>${k?'<path class="waitlink" d="M'+ack+' 89L'+requestOff+' 57"/>':''}${k===2?'<path class="waitlink" d="M'+requestOff+' 57L'+answerOff+' 89"/>':''}<path class="wavepoint" d="M${ticks[i]} 6V137"/><circle cx="${ticks[i]}" cy="${[22,89,57,124][i]}" r="6"/></svg>`,pair(stamp('撤请求',k?'等应答':'定时',i===2?'hot':''),stamp('撤应答',k===2?'等请求撤销':'定时',i===3?'hot':'')),cap(stroke)));break
 }
 case '91':{
  const k=choose('obj','方式',['鼠标','硬盘 · 每扇区','硬盘 · 每字节']),mhz=dial('clk','主频',100,400,200,' MHz');
  const freq=[50,20e6/512,20e6][k],cycles=[413,2045,505][k],usage=freq*cycles/(mhz*1e6),percent=usage*100,rest=Math.max(0,100-percent);
  const view=i=>col(cap('CPU 每秒一共 '+mhz+' 百万拍'),pair(stamp('每秒次数',freq,i===0?'hot':''),stamp('每次开销',cycles+' 拍',i===1?'hot':'')),lane('占用',[[Math.min(percent,100),'',usage>1?'B':'A'],...(rest?[[rest,'','off']]:[])]),eq(usage>1?'需求达可用量的 '+f(usage,2)+' 倍':f(percent,k?3:6)+'%'));
  addSteps([['求每秒访问次数',['每秒 50 次','20 000 000 ÷ 512','20 000 000 ÷ 1'][k],['已知每秒轮询次数，可以直接使用。','每次传一个 512 B 扇区，所以每秒约 39 062.5 次。','一次只传 1 B，每秒需要 2000 万次。'][k]],['求每次拍数',['400 ＋ 13','90 ＋ 400 ＋ 1555','90 ＋ 400 ＋ 15'][k],'把同一次访问中的启动、查询和传输费用加起来。'],['与每秒总拍数相比',f(freq*cycles/1e6,6)+' ÷ '+mhz,usage>1?'需求已超过一秒可用拍数，无法达到给定速率。':'分子、分母都换成每秒百万拍，再把比值写成百分数。']],view);break
 }
 case '92':{
  const orders=['CBA','BAC','ABC','ACB','BCA','CAB'],order=orders[choose('order','处理优先级',orders.map(x=>x.split('').join('＞')))];
  const masks=[...'ABC'].map(a=>[a,...[...'ABC'].map(b=>+(order.indexOf(b)>=order.indexOf(a)))]);
  masks.forEach(([a,...row],i)=>lab('正在服务 '+a,'屏蔽字 '+row.join(''),'按 ABC 列顺序，屏蔽 '+[...'ABC'].filter((_,j)=>row[j]).join('、')+'。'+(row.includes(0)?[...'ABC'].filter((_,j)=>!row[j]).join('、')+' 的级别更高，允许插入。':'当前级别最高，三者都要屏蔽。'),col(cap('处理优先级　'+order.split('').join(' ＞ ')),table([['当前服务','A 请求','B 请求','C 请求'],...masks],i+1),cap('1 屏蔽　/　0 允许'),eq(a+' 行　'+row.join(' ')))));break
 }
 case '93':{
  const orig=choose('table','屏蔽规则',['原表 A＞B＞C','改表 C＞B＞A'],1)===0;
  const stack=orig?['主','主A','主','主B','主','主C','主']:['主','主A','主AB','主ABC','主AB','主A','主'];
  const order=stack.map(s=>s.at(-1)),m=orig?['111','011','001']:['100','110','111'];
  const notes=orig?['三者都在请求。','A 行 111，其他设备都要等。','A 完成，再从 B、C 中选 B。','B 行 011，C 需要等 B 做完。','B 完成，回到主程序。','轮到剩下的 C。','所有请求都处理完了。']:['三者都在请求，硬件顺序始终是 A＞B＞C。','先响应 A。A 行 100 放行 B 和 C，硬件从中先选 B。','B 行 110 放行级别更高的 C。A 的工作地点已保存。','C 行 111，没有其他设备可以打断它。','C 完成，回到刚才中断的 B。','B 完成，再恢复 A。','A 也已完成，最后回到主程序。'];
  order.forEach((n,i)=>lab(i===0?'同时请求':(stack[i].length>stack[i-1].length?'进入 ':'恢复 ')+(n==='主'?'主程序':n),n==='主'?'主程序':'屏蔽字 '+m['ABC'.indexOf(n)],notes[i],col(cap('硬件响应 A ＞ B ＞ C　·　当前运行 '+(n==='主'?'主程序':n)),table([['正在处理','A','B','C'],...m.map((s,j)=>['ABC'[j],...s])],n==='主'?-1:'ABC'.indexOf(n)+1),lane('轨迹',order.map((v,j)=>[1,j<=i?v:'·',j===i?'A':j<i?'C':'off'])),cap('还没做完的任务，从左向右逐层进入'),flow([...stack[i]].map(x=>x==='主'?'主程序':x),stack[i].length-1))));break
 }
 default:throw Error('Missing lesson '+code)
 }
 return {steps,tools:tools.join('')}
}

/* Each book example has a reproducible set of operands. The user may then change them. */
const bookCode=v=>'m'+v[0].split(' ')[1].replace('.','-');
const bookRoute=(v)=>'lab/'+v[8].split('/')[0]+'/'+bookCode(v);
function findBookTrial(id,tag){
 return tag?.startsWith('m')?D.models.find(v=>bookCode(v)===tag&&v[8].split('/')[0]===id):null
}
function compareSpeed(s){
 const ctrl=fields(rangeF(s,'aC','A 每条平均拍数',1,10,' 拍',.5),rangeF(s,'aT','A 时钟周期',1,8,' ns',.5),rangeF(s,'bC','B 每条平均拍数',1,10,' 拍',.5),rangeF(s,'bT','B 时钟周期',1,8,' ns',.5));
 const a=s.aC*s.aT,b=s.bC*s.bT,fast=Math.min(a,b),slow=Math.max(a,b),name=a<b?'A':'B';
 return finish(s,ctrl,barCompare([['机器 A',a,fmt(a,2)+' ns',a<=b?'teal':''],['机器 B',b,fmt(b,2)+' ns',b<=a?'teal':'']])+readouts(['平均单条耗时',a===b?'相同':name+' 更短'],['省下的时间',fmt((1-fast/slow)*100,2)+'%'],['速度提高',fmt((slow/fast-1)*100,2)+'%'])+explain(`A 用 ${s.aC} × ${s.aT}＝${a} ns，B 用 ${s.bC} × ${s.bT}＝${b} ns。指令数相同时，总时间之比就是这两个数之比。${a===b?'现在两者一样快。':'速度提高了（慢耗时÷快耗时−1）×100%。节省的时间占原耗时的（1−快耗时÷慢耗时）×100%。'}`))
}
function compareCode(s){
 const ctrl=fields(...['A','B','C'].map((k,i)=>rangeF(s,'c'+i,k+' 类每条',1,8,' 拍')),...['A','B','C'].map((k,i)=>rangeF(s,'n'+i,'第二段 '+k+' 类',0,8,' 条')));
 const codes=[[2,1,2],[s.n0,s.n1,s.n2]],cnt=codes.map(a=>a.reduce((x,y)=>x+y)),tot=codes.map(a=>a.reduce((x,y,j)=>x+y*s['c'+j],0));
 const lower=tot[0]===tot[1]?-1:Number(tot[0]>tot[1]);
 const tab=tbl(['代码','A、B、C 条数','总条数','总拍数','CPI'],codes.map((a,j)=>['第 '+(j+1)+' 段',a.join('、'),cnt[j],tot[j],cnt[j]?fmt(tot[j]/cnt[j],3):'无指令']),cnt[1]?lower:-1);
 return finish(s,ctrl,tab+labelCode('第二段拍数',s.n0+'×'+s.c0+'＋'+s.n1+'×'+s.c1+'＋'+s.n2+'×'+s.c2+'＝'+tot[1])+explain(!cnt[1]?'请给第二段至少一条指令后再比较。':(lower<0?'两段总拍数相同。':'同频时第 '+(lower+1)+' 段更快。')+' 先按条数加权累加，再把总拍数除以条数求 CPI。改动第二段的条数时，仅用来观察计算开销，不假定程序功能相同。'))
}
function inspectCode(s){
 const n=s.width,h=2**(n-1),a=s.v;
 const ctrl=opts(s,'width',[[5,'5 位'],[7,'7 位'],[8,'8 位']],'单符号字长')+opts(s,'decimal',[[0,'定点整数'],[1,'定点小数']],'读法')+fields(rangeF(s,'v',s.decimal?'分子':'真值',-h,h-1,s.decimal?'/'+h:''))+presets(s,(n===5?[-8,-1,-5,0,5,-16]:n===7?[-21,-64,0,21]:[-21,-128,-86,86,0]).map(n=>[n+(s.decimal?'/'+h:''),{v:n}]));
 const val=bin(a,n),result=s.decimal?a/h:a,pt=str=>s.decimal?str.slice(0,-n+1)+'.'+str.slice(1-n):str;
 const controls=toggles(s,'v',n,arr(n).map(j=>(j===0?'−':'')+(s.decimal?(j?'1/'+2**j:'1'):2**(n-1-j))));
 const original=codeNums(a,n);
 const data=['原码','反码','补码',...(s.decimal?[]:['移码'])].map((k,i)=>[k,original[i]===null?'超出范围':pt(bin(original[i],n)),i===0?'最高位表示正负':i===1?'负数的数值位翻转':i===2?'最高位权为 −'+(s.decimal?1:h):'偏置 '+h]);
 data.push(['变形补码',pt(val[0]+val),'多用一位复制符号']);
 return finish(s,ctrl,labelCode('翻转补码任意位 · '+n+' 位',pt(val)+' → '+result)+controls+tbl(['写法','编码','提示'],data,2)+explain(`按整数读，最高位贡献 ${val[0]==='1'?-h:0}，其余位合计 ${mod(a,h)}。${s.decimal?'再除以 '+h+'，真值为 '+a+'/'+h+'＝'+result+'。':'真值为 '+result+'。'}${a===-h?'这是补码的最小值，原码和反码都不能表示。':!a?'这里显示的是正零。':'切换读法时，补码位串不变。'}`))
}
const fixedBookInputs=[
 ['3.1',10,5,0],['3.2',-10,-4,0],['3.3',9,6,1],['3.4',-9,-6,1],
 ['3.5 ①',11,12,0],['3.5 ②',-11,-12,0],['3.6',-11,12,1],
 ['3.7',-7,6,1,1],['3.8',-3,4,1,1],
 ['3.9 ①',11,7,0],['3.9 ②',-11,-13,0],['3.9 ③',11,-13,0]
];
const fixedInput=([name,a,b,sub,whole=0])=>({a,b,sub,whole});
function bookALUmath(a,b,sub,n){
 const h=2**(n-1),base=2*h,r=mod(a,base),t=mod(b,base),v=sub?base-1-t:t;
 const lo=(r%h)+(v%h)+sub,full=r+v+sub,result=signed(full,n),cd=+(lo>=h),cf=+(full>=base),math=a+(sub?-b:b);
 return {result,cd,cf,overflow:cf^cd,math,signs:bin(math,n+1).slice(0,2)}
}
function bookALU(s){
 const {a,b,sub,whole}=s,n=whole?4:5,h=2**(n-1),print=(v,twice=0)=>whole?bin(v,n+twice):fixed(v,4,1+twice),val=t=>!whole?t+'/16':t;
 const ctrl=presets(s,fixedBookInputs.map(v=>[v[0],fixedInput(v)]))+opts(s,'sub',[[0,'X ＋ Y'],[1,'X − Y']],'运算')+fields(...['a','b'].map((k,i)=>rangeF(s,k,(i?'Y':'X')+(whole?' 的真值':' 的分子'),-h,h-1,whole?'':'/16')));
 const r=bookALUmath(a,b,sub,n);
 const rows=[['X',print(a),print(a,1),val(a)],['Y',print(b),print(b,1),val(b)]];
 if(sub)rows.push(['−Y',b===-h?'单符号越界':print(-b),print(-b,1),val(-b)]);
 rows.push(['运算结果',print(r.result),print(r.math,1),val(r.math)]);
 return finish(s,ctrl,tbl(['对象','单符号补码','双符号补码','真值'],rows,rows.length-1)+labelCode('双符号位 '+r.signs,r.overflow?(r.math<0?'负溢出':'正溢出'):'未溢出')+readouts(['进入符号位 Cd',r.cd],['移出符号位 Cf',r.cf],['Cd ⊕ Cf',r.overflow,r.overflow?'hot':'ok'])+explain(`${whole?'4 位补码整数的范围是 −8～7。':'一位符号、四位小数的范围是 −16/16～15/16。'}${sub?'减法按 X＋非 Y＋1 统计进位。':''}数学结果为 ${val(r.math)}，${r.overflow?'超出单符号范围，保留下来的 '+print(r.result)+' 若作为单符号补码反读，只能读出 '+val(r.result)+'。':'两个进位相同，结果 '+print(r.result)+' 可以直接按补码读。'}`))
}


function expandOpcodes(s){
 const {three:a,two:b,one:c}=s;
 const ctrl=fields(rangeF(s,'three','三地址指令数',0,16,' 条'),rangeF(s,'two','二地址指令数',0,32,' 条'),rangeF(s,'one','一地址指令数',0,64,' 条'));
 let left=1,rows=[],ok=true;
 for(const [kind,need] of [['三地址',a],['二地址',b],['一地址',c]]){
   let states=left*16;left=states-need;
   rows.push([kind,states,need,left<0?'缺 '+(-left)+' 个':left]);if(left<0){ok=false;break}
 }
 if(ok)rows.push(['零地址',left*16,'最多 '+left*16,0]);
 return finish(s,ctrl,segments([[4,'OP','4 位'],[4,'A₁','4 位','c1'],[4,'A₂','4 位','c2'],[4,'A₃','4 位','c3']])+tbl(['当层','可用状态','用掉','余下前缀'],rows,rows.length-1)+labelCode('零地址指令最多',ok?left*16+' 条':'前缀不足')+explain(ok?'每展开 4 位，上一层留下的每个前缀可以变为 16 个新选择。试着少用一条一地址指令，观察最终增加多少条。':'本层所需的编码比可用的多。请从前面的指令里腾出编码，或减少本层指令数量。',ok?'':'care'))
}
function indirectMemory(s){
 const ctrl=opts(s,'kind',[[0,'直接寻址'],[1,'间接寻址']],'取数方法')+opts(s,'second',[[0,'指向 A0A0F000H'],[1,'改指 00003000H']],'2008H 单元内容');
 const ptr=s.second?'00003000H':'A0A0F000H',num=s.second?'00007777H':'00005000H';
 const list=[['读指令','地址字段','2008H','只看形式地址。下面读操作数的访存次数不含取指。'],['第一次读','M[2008H]',ptr,s.kind?'当前取到的是指针，它给出真正的有效地址。':'直接寻址中 2008H 就是有效地址，第一次读到的内容已经是操作数。']];
 if(s.kind)list.push(['第二次读','M['+ptr+']',num,'跟着指针，再查一次存储器。改变 2008H 单元的值，就能在不改变指令的条件下更换目标。']);
 return finish(s,ctrl,running(s,list)+tbl(['内存地址','内存内容'],[['00002008H',ptr],['A0A0F000H','00005000H'],['00003000H','00007777H']],s.step===0?-1:s.step===1?0:s.second?2:1)+readouts(['数据访存次数',s.step+' / '+(list.length-1)],['得到的操作数',s.step===list.length-1?s.kind?num:ptr:'待取出']))
}
function designFields(s){
 const ctrl=fields(rangeF(s,'ops','操作种数',2,512,' 种'),rangeF(s,'methods','寻址方式种数',2,8,' 种'));
 const op=Math.ceil(Math.log2(s.ops)),m=Math.ceil(Math.log2(s.methods)),d=16-op-m,h=2**(d-1);
 return finish(s,ctrl,segments([[op,'操作码',op+' 位','c1'],[m,'寻址',m+' 位','c2'],[d,'地址 D',d+' 位','c3']])+readouts(['可编码操作',2**op+' 种'],['直接寻址','0～'+(h*2-1)],['带符号位移',(-h)+'～'+(h-1)])+explain(`操作码要让 2 的幂至少达到 ${s.ops}，所以取 ${op} 位。寻址方式占 ${m} 位，剩 16−${op}−${m}＝${d} 位。直接寻址覆盖 ${h*2} 个单元。PC 可变时，相对寻址在整个程序中的可达范围还取决于 PC 宽度。`))
}
function subtractionExample(s){
 const {a,e,b,f,round}=s,ctrl=fields(numeric(s,'a','X 尾数分子',-31,31,'/32'),numeric(s,'e','X 真阶',-8,7),numeric(s,'b','Y 尾数分子',-31,31,'/32'),numeric(s,'f','Y 真阶',-8,7))+opts(s,'round',[[1,'0 舍 1 入'],[0,'截断']]);
 const x=complementFloat(a,e,-b,f,round,5),over=x.w>7||x.w< -8;
 const lines=[
  ['减变加',fixed(a,5)+' × 2^('+e+')',fixed(-b,5)+' × 2^('+f+')','先将 Y 的尾数变号。此例只有五位小数，加法器每次都处理 X 与 −Y。'],
  ['对阶',x.a,x.b,'对齐到 '+x.hi+'，小阶的尾数右移 '+x.g+' 位，括号里保留附加位。'],
  ['相加','双符号尾数和',x.sum,'若前两位是 01 或 10，需要向右规格化。'],
  ['规格化',!x.t?'完全抵消':x.stepsN<0?'右规一次':x.stepsN>0?'左规 '+x.stepsN+' 次':'无需移动',x.t?x.left:'00.00000',x.t?'临时真阶为 '+x.s0+'，执行舍入后再检查阶码。':'零不再规格化。'],
  ['检查',!x.t?'零':x.w>7?'阶码上溢':x.w< -8?'阶码下溢':'可以存储',x.t?(over?'真阶 '+x.w:bin(x.w,5)+'，'+fixed(x.m,5)):'0',`允许的真阶范围为 −8～7。${over?(x.w===8?'8 的五位表示为 01000，双符号 01，超过上界。':'阶码越界，不能把截断后的阶码当作正常值。'):'表示值为 '+x.stored+'。'}精确值为 ${x.math}。`]
 ];
 return finish(s,ctrl,running(s,lines)+tbl(['步骤','第一行 / 操作','第二行 / 结果'],lines.slice(0,s.step+1).map(r=>r.slice(0,3)),s.step,'history'))
}



function precisionSum(s){
 const exact=(1n<<BigInt(s.n+1))-1n,word=Number(BigInt.asUintN(32,exact)),i=Number(BigInt.asIntN(32,exact)),f=Math.fround(Number(exact));
 const ctrl=presets(s,[23,24,30,31,126,127].map(n=>['n＝'+n,{n}]))+fields(rangeF(s,'n','最高幂次 n',0,127));
 return finish(s,ctrl, labelCode('数学和 2ⁿ⁺¹ − 1',exact.toString())+
 tbl(['按哪种格式看','机器数','读出的值'],[['低 32 位作补码',hex(word,8)+'H',i],['单精度',hex(fbits(f),8)+'H',fret(f)]])+
 explain((s.n>=31?'按低 32 位读出的有符号整数已超出精确范围。本实验只演示位串截断。':'整数仍精确。')+(s.n<=23?'单精度也可精确表示。':s.n===127?'单精度舍入后上溢为正无穷。':'单精度已无法留下末尾全部的 1，舍入到相邻的 2 的幂。'))+explain('n＝0 时数学和是 1。若循环条件使用无符号 i ≤ n−1，右侧回绕到最大值，循环无法正常退出。'))
}
function minDistance(s){
 const legal=x=>!s.even||bin(x,4).split('1').length%2===1;
 const words=arr(16).filter(legal),recv=s.base^s.mask,ok=legal(recv);
 const ctrl=opts(s,'even',[[0,'全部 16 个'],[1,'仅偶数个 1']],'合法集合')+
 htmlBlock('<small>发送码</small>'+words.map(v=>labButton(bin(v,4),{base:v},v===s.base)).join(''),'opts')+
 labelCode('点亮要翻转的位')+toggles(s,'mask',4);
 return finish(s,ctrl,rail([['原码字',bin(s.base,4)],['翻转掩码',bin(s.mask,4)],['收到',bin(recv,4)]],2)+
 readouts(['最小码距',s.even?2:1],['合法性',ok?'仍合法':'检出错误'])+
 explain(s.mask===0?'再选一位翻转。收端只知道合法集合和收到的码字。':ok?'已翻转，但落到了另一个合法码上。单凭合法性无法发现。':'接收码不在合法集合内，能够发现这次错误。',ok&&s.mask?'care':'good'))
}
function hammingSeven(data){
 const h=Array(12).fill(0),places=[3,5,6,7,9,10,11];
 places.forEach((pos,i)=>h[pos]=(data>>i)&1);
 [1,2,4,8].forEach(p=>h[p]=places.reduce((v,i)=>v^((i&p)?h[i]:0),0));
 return h.slice(1).reverse().join('')
}
function bookHamming(s){
 const encoded=hammingSeven(s.data),received=bin(parseInt(encoded,2)^s.err,11);
 let syn=0;for(let i=0;i<11;i++)if(received[i]==='1')syn^=11-i;
 const odd=bin(s.err,11).split('1').length%2===0;
 const ctrl=labelCode('数据 D₇ 到 D₁')+toggles(s,'data',7,['D7','D6','D5','D4','D3','D2','D1'])+
 presets(s,[['例题原值',{data:106,err:0}],['错第 5 位',{data:106,err:16}],['错第 1、4 位',{data:106,err:9}]]);
 const test=tbl(['分组','位置','校验位','校验结果'],[1,2,4,8].map((p,i)=>['P'+(i+1),arr(11).map(n=>n+1).filter(n=>n&p).join('、'),encoded[11-p],syn&p?'异常':'通过']));
 return finish(s,ctrl,labelCode('H₁₁ 到 H₁',encoded)+test+labelCode('接收端',received)+
 readouts(['校验组综合值',syn],['若再加总偶校验',odd?'奇数位翻转':'偶数位翻转'])+
 explain('比较后两个预设。普通海明码里，1 与 4 两位一起错也会报出 5。加总偶校验且至多两位错时，才可区分这两种情况。'))
}
function bankBurst(s){
 const bits=64*s.n;
 const ctrl=fields(numeric(s,'t','存储周期',125,1000,'ns'),numeric(s,'tau','总线传输周期',1,125,'ns'),rangeF(s,'n','连续字数',1,8,' 字'));
 const actual=s.t*s.n;
 return finish(s,ctrl,barCompare([['顺序',actual,actual+' ns'],['交叉',s.t+(s.n-1)*s.tau,(s.t+(s.n-1)*s.tau)+' ns','orange']])+
 tbl(['字号','顺序到达 / ns','交叉到达 / ns'],arr(s.n).map(j=>[j,s.t+j*Math.max(s.t,s.tau),s.t+j*s.tau]))+
 readouts(['传送量',bits+' bit'],['顺序 Mbit/s',fmt(bits/actual*1000,3)],['交叉 Mbit/s',fmt(bits/(s.t+(s.n-1)*s.tau)*1000,3)])+
 explain('8 个模块，每个模块至多读一次。首字计完整存储周期，后续交叉读只计相邻两字之间的总线间隔。这里总线周期不超过存储周期。'))
}
function localityTrace(s){
 const a=s.i,ctrl=fields(rangeF(s,'i','当前循环下标',1,999))+opts(s,'kind',[[0,'数组元素'],[1,'累计值 sum'],[2,'循环体指令']],'观察对象');
 return finish(s,ctrl,rail([a-1,a,a+1].filter(i=>i<=999).map(i=>['第 '+(i+1)+' 轮',s.kind===0?'V['+i+']':s.kind===1?'sum':'相同循环体']),1)+
 explain(['相邻元素通常放在相邻地址中。这里突出空间局部性。','同一变量每次都要使用与更新，突出时间局部性。','一组相邻的指令重复执行，兼有空间和时间局部性。'][s.kind]))
}
function warmCache(s){
 const blocks=Math.ceil(s.words/8),total=s.words*s.rounds,miss=blocks,pct=(total-miss)/total,avg=pct*20+(1-pct)*200;
 return finish(s,fields(numeric(s,'words','连续字数',1,1024),rangeF(s,'rounds','总遍数',1,12,' 遍')),
 segments([[10,'标记','10 位'],[7,'行号','7 位','c1'],[5,'块内','5 位','c2']])+
 tbl(['轮次','各轮访问','未命中','命中'],arr(s.rounds).map(j=>[j+1,s.words,j?0:miss,j?s.words:s.words-miss]))+
 readouts(['命中率',fmt(pct*100,3)+'%'],['平均时间',fmt(avg,3)+' ns'],['效率',fmt(2000/avg,2)+'%'])+
 explain('从 0 号字开始。每块装 8 个字，最多访问 128 块，刚好都能留下。本例将 200 ns 作为未命中总时间。标记、行号和偏移的位数可在本讲主实验里改。'))
}
function matrixAccess(s){
 const pos=320+(s.r*256+s.c)*4,b=Math.floor(pos/64),idx=b%8;
 const ctrl=presets(s,[['a[0][31]',{r:0,c:31}],['a[1][1]',{r:1,c:1}]])+fields(numeric(s,'r','行下标',0,255),numeric(s,'c','列下标',0,255))+opts(s,'col',[[0,'按行遍历'],[1,'按列遍历']],'观察前 6 次');
 return finish(s,ctrl,rail([['元素地址',pos],['主存块号',b],['行号',idx]],2)+
 labelCode('总容量','8 × (1＋19＋512) ÷ 8＝532 B')+
 tbl(['从首元素开始','地址','映射行','访问'],arr(6).map(j=>{const a=320+j*(s.col?1024:4);return [s.col?'a['+j+'][0]':'a[0]['+j+']',a,Math.floor(a/64)%8,j&&!s.col?'命中':'未命中']}))+
 explain(s.col?'相邻访问跨 1024 B，增加 16 个块号，映射到同一行。整趟命中率为 0。':'16 个相邻整数同属一块，只有第一个未命中。整趟命中率为 15/16。'))
}
function replacementTrace(lfu){
 const seq=[1,2,3,2,1,3,1,4,4,5,6,7,5,6,7,5],lines=[];
 let hits=0;
 return seq.map((v,i)=>{
   let j=lines.findIndex(x=>x.v===v),hit=j>=0,evict='—';
   if(hit){hits++;lines[j].hits++;lines[j].last=i}
   else{
    j=lines.length;
    if(j===4){
     const rank=x=>lfu?x.hits*100+x.inAt:x.last;
     j=lines.reduce((pick,x,n)=>rank(x)<rank(lines[pick])?n:pick,0);evict=lines[j].v
    }
    lines[j]={v,last:i,inAt:i,hits:0}
   }
   return {v,hits,hit,j,evict,slots:lines.map(x=>({...x}))}
 })
}
function replaceCache(s){
 const rows=replacementTrace(s.lfu),nav=steps(s,rows.length),r=rows[s.step];
 const ctrl=opts(s,'lfu',[[1,'LFU · 看次数'],[0,'LRU · 看最近']],'替换策略')+labButton('直接看末步',{step:15});
 return finish(s,ctrl,nav+labelCode('访问块 '+r.v,r.hit?'命中':r.evict==='—'?'填入空行':'淘汰块 '+r.evict)+
 tbl(['行','块号','命中次数','最近访问步'],arr(4).map(j=>{const x=r.slots[j];return [j,x?.v??'空',x?.hits??'—',x?x.last+1:'—']}),r.j)+
 readouts(['累计命中',r.hits+' / '+(s.step+1)],['命中率',fmt(100*r.hits/(s.step+1),2)+'%'])+
 explain(s.lfu?'LFU 新装入时计数为 0。命中才加 1，同次数先淘汰更早装入的块。':'LRU 淘汰最后一次使用距离现在最久的块。'))
}


function trialDefinition(base,model){
 if(!model)return base;
 const code=model[0].split(' ')[1],lab=model[8].split('/'),pane=lab[1]?+lab[1].slice(1):0;
 const related={'2.7':{text:'20.59375'},'2.8':{text:'C1360000H'},'3.16':{x:1.5*2**-126,y:2**-126,minus:1},'5.3':{at:0x2003,to:0x200a,len:2,n:8},'7.4':{step:4},'8.3':{mode:1},'9.2':{mode:3}};
 const numValues={'2.1':[-5,5,1],'2.2':[-21,8,0],'2.3':[-8,5,0],'2.4':[-8,5,0],'2.5':[-5,5,1],'2.6':[86,8,0]};
 const dedicated={
   '1.2':[compareSpeed,{aC:3,aT:2,bC:2,bT:4}],
   '1.3':[compareCode,{c0:1,c1:2,c2:3,n0:4,n1:1,n2:1}],
   '3.15':[subtractionExample,{a:25,e:7,b:-23,f:6,round:1}],
   '5.1':[expandOpcodes,{three:15,two:14,one:22}],
   '5.2':[indirectMemory,{kind:1,second:0}],
   '5.4':[designFields,{ops:80,methods:4}],
   '2.9':[precisionSum,{n:24}],
   '2.10':[minDistance,{base:0,mask:1,even:1},s=>{if(s.even&&bin(s.base,4).split('1').length%2===0)s.base=0}],
   '2.11':[bookHamming,{data:106,err:0}],
   '4.1':[bankBurst,{t:200,tau:25,n:8}],
   '4.2':[localityTrace,{i:5,kind:0}],
   '4.3':[warmCache,{words:100,rounds:10}],
   '4.4':[matrixAccess,{r:0,c:31,col:0}],
   '4.5':[replaceCache,{lfu:1}]
 };
 if(numValues[code]){
  const [v,width,decimal]=numValues[code];
  dedicated[code]=[inspectCode,{v,width,decimal},(s,p)=>{
   const h=2**(s.width-1);
   if('width'in p)s.v=limit(s.v,-h,h-1);
   if('v'in p)s.v=signed(s.v,s.width)
  }]
 }
 const item=fixedBookInputs.find(row=>row[0].split(' ')[0]===code);
 if(item)dedicated[code]=[bookALU,fixedInput(item)];
 const spec=dedicated[code];
 const extraHints={'2.5':'第二问把单符号字长设为 7 位，读法选定点整数，真值取 −21。','3.9':'切换 3.9 的三组数据，比较双符号和两个进位。','5.3':'切换“例 5.3 ②”试一下负位移。','7.4':'从第 5 拍开始看，试着点回第 1 拍。','8.1':'再把总线改为 64 位、每拍 4 次。'};
 const common={id:base.id,name:model[0]+' · '+model[3],book:model,task:model[4]+(extraHints[code]?' '+extraHints[code]:'')};
 if(spec)return {...common,init:()=>({...spec[1],step:0}),draw:spec[0],change:spec[2]};
 return {...base,...common,init:()=>({...base.init(),...(pane?{panel:pane}:{}),...related[code]})}
}

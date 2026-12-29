// Cross-check the results of the interactive controls independently of the page renderer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(path.join(__dirname,'../src',p),'utf8'),core=read('core.js')
const create=Function(core.slice(core.indexOf('const icons='),core.indexOf('const ci='))+'\n'+read('scenes.js')+'\nreturn createScene')()
const counts={}
const steps=(c,args={})=>{counts[c]=(counts[c]||0)+1;return create(String(c),args).steps}
const last=(...args)=>steps(...args).at(-1),num=s=>Number(s.replace('−','-'))
const text=s=>s.view.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
const bin=(i,n)=>((i+(1<<n))%(1<<n)).toString(2).padStart(n,'0')
const dec=(v,n)=>v>=2**(n-1)?v-2**n:v
const rounded=(x,n)=>String(+x.toFixed(n))
for (const clock of [100,400,589,800,900]) for(let mult=1;mult<=12;mult++){
 const total=60+18*2+12*4+10*mult,s=steps(13,{clock,mult})
 assert.equal(s[2].calc.split('＝ ').at(-1),String(total/100))
 assert(Math.abs(parseFloat(s[3].calc.split('≈ ').at(-1))-clock*100/total)<=.005001)
}
for (let n=-31;n<=31;n++)assert.equal(last(21,{n}).calc,Number(n<0)+bin(Math.abs(n),5))
for(let v=1;v<=15;v++)assert.equal(last(22,{v}).calc,bin(-v,5))
for(let v=0;v<=15;v++)assert.equal(last(23,{v}).calc.replace('.',''),bin(-v,6))
for(let v=0;v<=31;v++)assert.equal(last(27,{v}).calc.replace('.',''),bin(-v,6))
for(let bits=0;bits<128;bits++)for(let odd of [0,1]){
 const s=steps(25,{bits,odd}),p=+s[1].calc.slice(-1)
 assert.equal((bits.toString(2).split('1').length-1+p)%2,odd)
}
for(let k=1;k<=32;k++){
 const r=steps(26,{k}).length
 assert(2**r>=k+r+1&&2**(r-1)<k+r)
}
for(let n=3;n<=7;n++)for(let x=-128;x<128;x++)
 assert.equal(num(last(28,{x,n}).calc.split(' → ')[1]),dec(x&((1<<n)-1),n))
for(let op=0;op<3;op++)assert.equal(steps(32,{op})[1].calc,['01.0010','10.1000','11.1110'][op])
for(const which of [0,1])for(let a=-15;a<=15;a++)for(let b=-15;b<=15;b++){
 const prod=last(33,{demo:2,which,a,b})
 const [,sign,digits,ans]=prod.view.match(/积的(?:原码|补码) ([01])\.([01]{8})　真值 ([0-9−]+)\/256/)
 assert.equal(num(ans),a*b||0)
 const low=parseInt(digits,2)
 assert.equal(which?dec(parseInt(sign+digits,2),9):Number(sign)?-low:low,a*b||0)
}
// The didactic floating-point format has two sign bits and a separate binary point.
for(let coef=-15;coef<=15;coef++)for(let gap=0;gap<=4;gap++)for(let round=0;round<2;round++){
 const x=2+coef/16*2**(2-gap),s=last(34,{coef,gap,round})
 if(x===0){assert.equal(s.title,'结果为零');continue}
 const [,k,m]=s.calc.match(/阶 ([−\d]+)　([01]{2}\.[01]{4})/)
 const y=dec(parseInt(m.replace('.',''),2),6)/16*2**num(k)
 let e=0
 while(x/(2**e)>=1||x/(2**e)<-1)e++
 while(x/(2**e)<.5&&x/(2**e)>=-.5)e--
 const quantum=2**e/16,v=x/quantum
 const units=round&&!Number.isInteger(v)?(Math.floor(v)|1):Math.floor(v+.5)
 assert.equal(y,units*quantum)
 assert(/^(00\.1|11\.0)/.test(m))
}
for(let round=0;round<=1;round++){
 assert.equal(last(35,{round}).calc,'阶 −4　00.100011')
 assert.notEqual(last(35,{early:1,round}).calc,'阶 −4　00.100011')
}
for(let peak=3;peak<=7;peak++){
 const s=last(36,{peak});assert.equal(s.calc,'阶 '+(peak+1)+'　00.10010')
 assert.equal(s.note.includes('发生阶上溢'),peak===7)
}
for(let a=0;a<256;a++)for(let b=0;b<256;b++)for(let op=0;op<2;op++){
 const s=steps(37,{x:6,op,a,b}),raw=op?a-b:a+b,r=raw&255
 const actual=s.slice(1).flatMap(t=>t.calc.match(/[01]/g)).join('')
 const overflow=(op?(a^b):~(a^b))&(a^r)&128
 const expected=[raw<0||raw>255,r===0,!!(r&128),!!overflow].map(Number).join('')
 assert.equal(actual,expected)
}
for(let visits=1;visits<=10;visits++)for(let r of [0,1,20,80])for(let t of [20,80,140]){
 const s=steps(41,{t,r,visits})
 assert.equal(s[3].calc,((t+r)*visits-r)+' ns')
 assert.equal(s[4].calc,rounded(4000/(t+r),2)+' MB/s')
}
for(let word=0;word<48;word++)for(let next=0;next<48;next++)
 assert.equal(last(44,{word,next}).calc.includes('命中'),(word>>3)===(next>>3))
for(let mode=0;mode<7;mode++)for(let num=0;num<=300;num++){
 const direct=mode<3,block=direct?16<<mode:128,bits=direct?22:19,off=block-1
 const s=last(direct?45:49,{len:mode,ways:mode-3,num,off})
 const a=text(s).match(/([01]+) ｜ ([01]+) ｜ ([01]+)/).slice(1)
 assert.equal(a.join(''),bin(num*block+off,bits))
 assert.equal(a[1].length,direct?8-mode:6-(mode-3))
}
for(let rounds=1;rounds<=16;rounds++)for(let count=8;count<=128;count++)for(let cost of [0,1]){
 const s=last(46,{rounds,count,cost})
 const cnt=count*rounds,miss=Math.floor((count+7)/8),t=((cnt-miss)*20+miss*(cost?220:200))/cnt
 assert(Math.abs(parseFloat(s.calc.split('÷ ')[1])-t)<.000501)
}
for(let topic of [1,2])for(let j=1;j<=48;j++){
 const s=steps(46,{topic,j})
 const address=320+4*(j-1)*(topic===1?1:256)
 assert(s[0].calc.endsWith(' '+address))
 assert.equal(s[2].calc==='命中',topic===1&&j%16!==1)
}
for(let byte=0;byte<4096;byte++)
 assert.equal(parseInt(last(47,{a:2,byte}).calc,16),0x35000+byte)
for(let t=0;t<=32;t++)assert(last(51,{t}).calc.endsWith('＝ '+(512-16*t)))
for(let oneWide=0;oneWide<=64;oneWide++)assert(last(51,{w:1,oneWide}).calc.endsWith('＝ '+((64-oneWide)*64)))
for(let kind=0;kind<6;kind++)for(let c of [52,53]){
 const val=(c===52?[30,60,90,75,18,42]:[100,200,500,100,200,500])[kind]
 assert(text(last(c,{kind})).endsWith('操作数 S '+val))
}
for(let disp=-8;disp<=8;disp++)for(let eq of [0,1]){
 const s=steps(62,{inst:2,disp,eq});assert.equal(s.length,9)
 assert(text(s.at(-1)).includes('PC＝'+(eq?104:104+4*disp)))
}
for(let n=1;n<=70;n++)for(let avg=1;avg<=8;avg++)for(let shared of [1,2,3,4,8]){
 const bits=(n*avg+shared-1).toString(2).length
 assert(text(last(64,{n,avg,shared})).endsWith('至少 '+bits+' 位'))
}
for(let shape=0;shape<3;shape++)for(let n=1;n<=3;n++)for(const mode of [0,1])
 assert.equal(steps(71,{shape,n,mode}).length,mode?shape+2+n:(shape+3)*n)
for(let n=1;n<=8;n++)for(let a=1;a<=3;a++)for(let limit=0;limit<=2;limit++){
 const k=Math.ceil(n/[n,4,2][limit])
 assert(last(81,{n,a,limit}).calc.endsWith('＝ '+(n-k)*a+' 拍'))
}
for(let n=1;n<=48;n++)for(let rate=1;rate<=16;rate++)for(let eff=0;eff<3;eff++){
 const factor=[128/130,.8,64/66][eff],s=steps(83,{n,rate,eff})
 assert(Math.abs(parseFloat(s[4].calc.split('约 ')[1])-n*rate*factor/4)<=.0500001)
}
for(let order=0;order<6;order++){
 const rank=['CBA','BAC','ABC','ACB','BCA','CAB'][order],s=steps(92,{order})
 const m=s.slice(1,4).map(t=>t.calc.slice(-3))
 const got=m.map((s,i)=>[s.split('1').length-1,'ABC'[i]]).sort((a,b)=>b[0]-a[0]).map(r=>r[1]).join('')
 assert.equal(got,rank);assert.equal(last(92,{order,decode:1}).calc.replace(/[^ABC]/g,''),rank)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)assert.equal(+m[i][j]+(+m[j][i]),i===j?2:1)
}
for(let table of [0,1])for(let arrive of [0,1,2,3]){
 const s=steps(93,{table,arrive}),trace=s.map(t=>t.calc[0]).join('').replace(/(.)\1+/g,'$1')
 assert.equal(trace,[['主A主B主C主','主A主B主C主','主CACBC主','主A主B主C主'],['主ABCBA主','主ACABA主','主C主ABA主','主ABCBA主']][table][arrive])
}
for(const clk of [100,389,500,800,1000]){
 const s=last(14,{clk})
 assert.equal(s.calc,rounded(10000/clk,2)+' ns ＞ '+rounded(9000/clk,2)+' ns')
}
for(let sample=0;sample<5;sample++)for(let sign=0;sign<2;sign++){
 const v=steps(24,{sample,sign}),buf=new DataView(new ArrayBuffer(4))
 buf.setUint32(0,parseInt(v[0].calc,16));const expected=[3,0,2**-149,Infinity,NaN][sample]*(sign?-1:1)
 assert.equal(buf.getFloat32(0),expected)
}
for(let goal=0;goal<3;goal++)for(let sel=0;sel<4;sel++)
 assert(last(43,{goal,sel}).calc.endsWith('＝ '+[2,4,8][goal]))
for(let src=0;src<5;src++)for(let dst=0;dst<3;dst++)for(let port=0;port<3;port++)
 assert.equal(last(61,{case:4,src,dst,port}).calc,src===3?'冲突':src===4?'缺少有效来源':'内总线无争用')
for(let inst of [0,1])for(let rs=-20;rs<=32;rs++)for(let term=-12;term<=12;term++){
 const s=steps(63,{inst,rs,imm:term,rt:term})
 assert.equal(s.length,7);assert(text(s[6]).includes((inst?'R[rd]':'R[rt]')+'＝'+String(rs+term).replace('-','−')))
}
for(let eff=20;eff<=100;eff++)for(let n=1;n<=5;n++)
 assert(text(last(82,{eff,n})).includes(rounded(n*1000*eff/800,2)+' MB/s'))
for(let group=0;group<6;group++)for(let start=0;start<4;start++)for(let kind=0;kind<2;kind++){
 const req=[[1,3],[2,4],[1,4],[4],[1,2,3,4],[]][group],order=[1,2,3,4].map(x=>(x-1+start*kind)%4+1)
 const s=last(84,{kind,start,group,busy:1})
 if(req.length)assert.equal(s.title,'检查设备 '+order.find(n=>req.includes(n)))
 else assert.equal(s.calc,'BR＝0')
}
for(let lock=0;lock<3;lock++)for(let delay=0;delay<2;delay++)for(let act=0;act<2;act++){
 const s=last(85,{lock,delay,act})
 assert.equal((s.view.match(/class="waitlink"/g)||[]).length,lock+1)
}
for(let clk of [100,129,200,373,400])for(let ok=0;ok<=50;ok++){
 const s=steps(91,{clk,ok,obj:0})
 assert.equal(s.at(-1).calc,rounded((400*50+13*ok)/clk,6)+' 微秒')
}
for(let clk of [100,200,400])for(let rate=1;rate<=50;rate++)for(let poll=1;poll<=5;poll++)for(let obj of [1,2]){
 const s=steps(91,{clk,rate,poll,obj}),expected=rate/clk*(obj===2?505:(1645+400*poll)/512)
 assert(Math.abs(parseFloat(s[4].calc.split('＝ ')[1])-expected)<1e-9)
}
console.log('Checked interactive calculations',Object.values(counts).reduce((a,b)=>a+b,0),counts)

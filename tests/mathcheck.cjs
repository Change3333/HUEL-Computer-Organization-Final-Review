process.chdir(require('node:path').join(__dirname,'..','src'));
const fs=require('node:fs'),vm=require('node:vm'), assert=require('node:assert/strict');
const data=fs.readFileSync('data.json','utf8').replace(/^\uFEFF/,'');
const sandbox={console,assert, document:{querySelector:s=>({textContent:data}),documentElement:{dataset:{},classList:{toggle(){}}}},localStorage:{getItem(){return null}}};vm.createContext(sandbox);
const run=code=>vm.runInContext(code,sandbox);
run(['core.js','labs.js','modes.js','booklab.js','goals.js'].map(s=>fs.readFileSync(s,'utf8')).join('\n'));
run(String.raw`
const eq=(a,b)=>assert.equal(a,b);
for(const def of Object.values(LABS)){
 const s=def.init(),out=def.draw(s);assert(!/undefined|\[object Object\]/.test(out.ctrl+out.view),def.id);
}
console.log(Object.keys(LABS).length,'interactive renderers');
for(let n=1;n<=7;n++)for(let x=1-(1<<n);x<1<<n;x++)for(let y=1-(1<<n);y<1<<n;y++)for(let b of [true,false]){
 if(n===7&&x%5)continue;
 const r=mulTrace(n,x,y,b);eq(r.val,b?(x*y||0):Math.abs(x*y));eq(r.rows.length,n+Number(b));eq(r.frames.length,1+n*2+Number(b))
}
console.log('P/Q and Booth final product, all legal operands n=1..6; n=7 subset');
eq(mulTrace(5,-31,29,false).ans,'1.1110000011');eq(mulTrace(5,22,-3,true).ans,'1.1110111110');
for(let x=0;x<256;x++)for(let y=0;y<256;y++)for(let sub of [0,1]){
 const r=flagCalc(x,y,sub),m=x+(sub?-y:y);
 eq(r.word,m&255);eq(r.cf,Number(m<0||m>255));eq(r.of,Number((r.word<128?r.word:r.word-256)!==r.math));
}
console.log('131072 add/subtract combinations');
for(const [x,e,y,f,m,w] of [[36,3,-26,2,46,2],[-34,-5,-22,-4,-39,-4],[-43,-5,14,-2,35,-4],[48,2,48,2,48,3],[-32,0,0,0,-64,-1],[40,2,-40,2,0,0]]){
 let r=complementFloat(x,e,y,f,1);eq(r.m,m);eq(r.w,w);
}
eq(hex(fbits(-8.25),8),'C1040000');eq(hex(fbits(.625+-12.25),8),'C13A0000');eq(hex(fbits(.625+12.25),8),'414E0000');
eq(cacheFields({kb:4,block:32,way:1,addr:4387}).tag,10);eq(cacheFields({kb:4,block:32,way:4,addr:4387}).i,5);
eq(hammingSeven(106),'11001010011');eq(replacementTrace(1).at(-1).hits,5);eq(replacementTrace(0).at(-1).hits,9);
console.log('Floating point, Hamming codes and cache examples verified');
`);

run(String.raw`
eq(Object.keys(LABS).length,ALL.length);
for(const [at,to,len,n,res] of [[256,290,3,16,'1F00'],[128,110,3,16,'EBFF'],[8200,8193,2,8,'F7']]){
 const r=relativePC({at,to,len,n});eq(r.lo+(n===16?r.hi:''),res);
}
for(const [a,b] of [[0x4420,0x20],[0x2244,0x1166],[0x1322,0x1256],[0x3521,0x58]])eq(calcEA(a>>8&3,a&255),b);
eq(averageTime(LABS.average.init()).sec,237.6);eq(busFetchRows.length,4);
eq(pipePlan(5,9,9).done,5);eq(pipePlan(5,9,5).done,1);
eq(arbResult(10,1,2,21,0).win,2);eq(arbResult(10,1,2,21,0).wires,6);
eq(arbResult(8,2,2,21,0).wires,17);
eq(fmt(serviceRate(60,200,512,2045).pct,2),'119.82');
eq(fmt(serviceRate(20,200,512,2045).pct,2),'39.94');
eq(irqTrace('ABC',0).frames.map(f=>f.who).join(''),'主A主B主C主');
eq(irqTrace('CBA',0).frames.map(f=>f.who).join(''),'主ABCBA主');
eq(irqTrace('ACB',1).masks.join(),'111,010,011');
eq(irqTrace('ACB',1).segments.join(';'),'A,0,20;主,20,30;B,30,40;C,40,60;B,60,70');
for(let order of seqNames)for(let time of [0,1]){
 const r=irqTrace(order,time);eq(r.frames.at(-1).who,'主');eq(r.frames.at(-1).irr,0);
 for(let a of irqNames)eq(r.segments.reduce((q,[w,b,e])=>q+(w===a?e-b:0),0),time?20:1)
}
console.log('Textbook PC, EA, path, pipeline, arbitration, disk and 12 interrupt cases passed');
`)


run(String.raw`
const attempts=[
 {a:9,step:4},{mode:1,step:3},{mem:1},{u:160,frac:1},{n:6,v:-32},{sign:0},{text:'41040000H'},{part:4},{mask:32},
 {b:1},{v:-5},{a:127},{v:5,booth:0},{step:3},{n:5,x:22,y:-3,step:11},{a:36,e:3,b:-26,f:2,step:3},{step:4,minus:1},
 {gap:0},{part:1,refresh:0},{bits:32,addr:12288},{way:4},{frame:54},
 {one:21},{to:258},{op:13,m:2,d:33},
 {unit:2},{step:2},{write:1,step:7},{share:25},{dr:0,x:1,ir:0},
 {n:9,step:8,sel:4},{ex:3,mem:3},{n:4,w:64},{par:0},{mode:1,start:4},{wait:6},{reg:65,status:3},{unified:0},{hits:0},{order:'CBA',step:3}
];
eq(attempts.length,ALL.length);
ALL.forEach((l,i)=>{
 const d=LABS[l.id],g=goals[l.id],s=d.init();
 assert(!g.check(s),'already met '+l.id);
 Object.assign(s,attempts[i]);const out=d.draw(s);assert(g.check(s),'not met '+l.id);
 assert(!/undefined|\[object Object\]/.test(out.ctrl+out.view),l.id)
});
for(let l of extraLabs){
 const d=LABS[l.id],s=d.init();s.panel=l.panel;
 const out=d.draw(s);assert(!/undefined|\[object Object\]/.test(out.ctrl+out.view),l.id);
}
eq(LABS.buspath.draw({...LABS.buspath.init(),write:1,step:8}).view.includes('DR → M[AR]'),true);
eq(LABS.fetch.draw({...LABS.fetch.init(),step:2}).view.includes('104'),true);
eq(LABS.pages.draw({...LABS.pages.init(),valid:0}).view.includes('缺页'),true);
eq(LABS.ram.draw({...LABS.ram.init(),part:1,refresh:0}).view.includes('无法保证'),true);
console.log('40 distinct active checks and',extraLabs.length,'additional modes passed');
`)

run(String.raw`
const resultsByCode=[];
for(const model of D.models){
 const [kind,id,tag]=bookRoute(model).split('/');
 eq(findBookTrial(id,tag),model);
 const def=trialDefinition(LABS[id],model),s=def.init();
 frameCount=0;
 const out=def.draw(s);let combined=out.view;
 if(frameCount>1){s.step=frameCount-1;combined+=' '+def.draw(s).view}
 assert(!/undefined|Infinity|\[object Object\]/.test(out.ctrl+combined)&&!combined.includes('NaN'),tag);
 const text=combined.replace(/<[^>]*>/g,' ').replace(/\s/g,'');
 const match={
 'm1-1':'2.24','m1-2':'33.33','m1-3':'1.5','m2-1':'1.1011','m2-2':'11101011','m2-3':'11000','m2-4':'11000','m2-5':'11.1011','m2-6':'11010110','m2-7':'41A4C000H','m2-8':'-11.375',
 'm3-1':'0.1111','m3-2':'1.0010','m3-3':'0.0011','m3-4':'1.1101','m3-5':'正溢出','m3-6':'负溢出','m3-7':'负溢出','m3-8':'未溢出','m3-9':'01.0010',
 'm3-10':'1.10001111','m3-11':'0.01110101','m3-14':'00.100011','m3-15':'阶码上溢','m3-16':'00400000H',
 'm2-9':'33554432','m2-10':'最小码距2','m2-11':'11001010011',
 'm4-1':'375ns','m4-2':'空间局部性','m4-3':'22.34ns','m4-4':'532B','m4-5':'31.25%','m4-6':'035240H',
 'm5-1':'160条','m5-2':'00005000H','m5-3':'05H','m5-4':'0～127',
 'm6-1':'237.6','m7-4':'8拍',
 'm8-1':'1.6GB/s','m8-2':'1200Bd','m8-3':'39.385GB/s','m8-4':'2GB/s','m9-1':'0.010325%','m9-2':'160%','m9-3':'主→A→主→B→主→C→主'
 }[tag];
 if(!match||!text.replaceAll('−','-').includes(match))resultsByCode.push([tag,match,text.slice(-180)])
}
eq(D.models.length,47);
assert(!resultsByCode.length,JSON.stringify(resultsByCode));
for(const n of [4,5]){
 const h=2**(n-1);
 for(let a=-h;a<h;a++)for(let b=-h;b<h;b++)for(const minus of [0,1]){
  const val=minus?a-b:a+b,r=bookALUmath(a,b,minus,n);
  eq(r.math,val);eq(r.overflow,Number(val< -h||val>=h));eq(r.overflow,Number(r.signs[0]!==r.signs[1]));
  eq(r.result,val< -h?val+h*2:val>=h?val-h*2:val);
 }
}
const rounding=complementFloat(25,7,23,6,1,5);eq(rounding.w,8);eq(rounding.left,'00.10010(01)');
for(const width of [5,6]){
 const unit=2**width;
 for(const r of [0,1])for(let a=1-unit;a<unit;a+=3)for(let b=1-unit;b<unit;b+=3)for(let e=-8;e<=7;e++){
  const f=7-e-8,a1=complementFloat(a,e,b,f,r,width);
  const exact=a/unit*2**e+b/unit*2**f;
  eq(a1.math,exact);
  if(!exact)eq(a1.stored,0);
  else{
    const spacing=2**a1.s0/unit;
    assert(Math.abs(a1.stored-exact)<=spacing*(r?.5:1));
    assert(a1.m>=-unit&&a1.m<unit&&(a1.m>=unit/2||a1.m< -unit/2));
  }
 }
}
console.log('47 book cases, 2560 short integer ops and complementary float precisions passed');
`);

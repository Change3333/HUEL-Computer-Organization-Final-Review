// Regression tests for course links, worked cases and recovery of mock exams.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8');
const data = read('data.json');
const sandbox = {
  console, assert,
  localStorage: {getItem() {return null}, setItem() {}},
  document: {
    querySelector() {return {textContent:data}},
    addEventListener() {},
    documentElement: {dataset:{}, classList:{toggle(){}}}
  }
};
vm.createContext(sandbox);
vm.runInContext(read('core.js')+'\n'+read('review.js'),sandbox);
vm.runInContext(String.raw`
const eq=(actual,expected)=>assert.deepEqual(actual,expected);
eq(studyCards.length,44);
eq(guideProgress(), [0,0]);
eq(D.models.filter(guideModel).map(m=>m[0].split(' ')[1]),
   '1.1 1.3 2.3 2.5 3.7 3.8 3.9 3.14 3.15 4.3 4.6 5.1 8.3 9.1 9.3'.split(' '));
for(const g of studyCards){
  assert.ok(D.days[L[g.lesson].day-1].gids.includes(g.code));
  const key='focusQ'+g.code;
  st.choices[key]=1+(1+g.ans)%3;
  assert.ok(guideRetry(g));
  st.choices[key]=g.ans+1;
  assert.ok(guideCorrect(g)&&!guideRetry(g));
}
eq(guideProgress(), [44,0]);
const table=k=>guidesByCode[k].table.slice(1);
for (const [v,sm,inv,twos] of table('27')) {
  const x=parseInt(v.slice(1).replace('.',''),2),neg=v.startsWith('−');
  const val=s=>parseInt(s.replace('.',''),2);
  eq(val(sm),x+(neg?32:0));
  eq(val(inv),neg?63-x:x);
  eq(val(twos),(neg?64-x:x)%64);
}
const mem={100:200,200:500,500:800,1100:100,1102:350,2100:200};
const addr=[null,100,mem[100],1000+100,2000+100,mem[2000+100]];
table('53').forEach(([code,mode,ea,value],i)=>{
  eq(ea,i?String(addr[i]):'—');
  eq(+value,i?mem[addr[i]]:100);
});
for(const [op,,len] of table('62'))eq(cpuPath[op].length+4,+len);
eq(cpuPath.addi.at(-1),'Z → R[rt]');
eq(cpuPath.add.at(-1),'Z → R[rd]');
for(const [order,trace] of Object.entries({
  ABC:'主A主B主C主',ACB:'主A主BCB主',BAC:'主ABA主C主',
  BCA:'主ABACA主',CAB:'主ACA主B主',CBA:'主ABCBA主'
}))eq(runMasks(maskBits(order)).replaceAll(' → ',''),trace);
eq(Math.ceil(Math.log2(32*4+2)),8);
eq((-24&31),8);
eq(Math.round(((-43/64)*2**-5+(14/64)*2**-2)*2**10),35);
eq(Math.round((0.987*20+0.013*200)*100),2234);
for(const id of ['A','B']){
  const q=finalPapers[id];
  eq(mockPath(id),'exam/'+id+'/part1');
  q.obj.forEach((row,i)=>setExamCell(id,'q'+i,row.ans));
  eq(mockPath(id),'exam/'+id+'/q21');
  setExamCell(id,'w0','演算过程');
  const snapshot=examValues(id);
  setExamCell(id,'locked',snapshot);
  setExamCell(id,'q0',(q.obj[0].ans+1)%4);
  eq(examGrade(id).objective,40);
  eq(examGrade(id).done,0);
  setExamCell(id,'p0',0);
  eq(examGrade(id).done,1);
  eq(examGrade(id).scores[0],0);
  q.free.forEach(({rub},i)=>setExamCell(id,'p'+i,(1<<rub.length)-1));
  eq(examGrade(id).scores,[5,5,5,5,5,5,5,5,10,10]);
  eq(examGrade(id).total,100);
  const restored=initial();
  acceptRevisionState(restored,st);
  st=restored;
  eq(examGrade(id).total,100);
  eq(examValues(id)[20],'演算过程');
}
const bad=initial();
acceptRevisionState(bad,{choices:{examAq1:{r:1,v:6},examAp1:{r:1,v:-1},examBw1:{r:1,v:'x'.repeat(901)},focusQ11:99}});
eq(Object.keys(bad.choices).length,0);
st.choices.examRoundA=2;
eq(examGrade('A').total,0);
eq(examGrade('B').total,100);
console.log('44 cards, 15 priority examples, six addressing modes, five CPU paths, six interrupt orders and two graded papers passed');
`,sandbox);

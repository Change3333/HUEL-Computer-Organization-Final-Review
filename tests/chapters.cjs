const fs=require('fs'),path=require('path'),read=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8'),assert=require('node:assert/strict')
const core=read('core.js')
const lib=core.slice(core.indexOf('const icons='),core.indexOf('const ci='))
const create=Function(lib+'\n'+read('scenes.js')+'\nreturn createScene')()
const points=JSON.parse(read('lessons.json'))
let frames=0,tools=0,states=0
for(const item of points){
 const scene=create(item.code)
 let cfgs=[{}]
 for(const m of scene.tools.matchAll(/data-pick="([^"]+)" data-val="(\d+)"/g)){cfgs.push({[m[1]]:+m[2]});tools++}
 for(const m of scene.tools.matchAll(/min="(-?\d+)" max="(\d+)" value="-?\d+" data-dial="([^"]+)"/g)){cfgs.push({[m[3]]:+m[1]},{[m[3]]:+m[2]});tools++}
 for(const config of cfgs){
  const s=create(item.code,config)
  states++
  assert.ok(s.steps.length>0)
  for(const row of s.steps){for(const k of ['title','calc','note','view'])assert.ok(typeof row[k]==='string'&&row[k].length&&!/undefined|\[object Object\]|Infinity/.test(row[k]),item.code+' '+k+String(row[k]).slice(0,150))}
 }
 frames+=scene.steps.length
}
console.log({lessons:points.length,frames,states,tools})

let products=0,subtractions=0
for(const which of [0,1]){
 for(let x=-7;x<=7;x++)for(let y=-7;y<=7;y++){
  const scene=create('33',{which,x,y})
  const s=scene.steps.at(-1).view
  const match=s.match(/积的(补码|原码) ([01]+)　真值 ([−\d]+)/)
  assert.ok(match,s)
  assert.equal(scene.steps.length,3+which)
  const code=match[2]
  const v=Number.parseInt(code.slice(1),2)
  assert.equal(code.length,7)
  const decoded=which?v-64*Number(code[0]):(Number(code[0])?-v:v)
  assert.ok(decoded===x*y&&+match[3].replace('−','-')===x*y,[x,y,which,decoded].join())
  products++
 }
}
for(let x=-8;x<=7;x++)for(let y=-7;y<=7;y++){
 const row=create('31',{x,y}).steps.at(-1)
 assert.equal(row.calc.includes('未溢出'),x-y>=-8&&x-y<8)
 subtractions++
}
console.log({products,subtractions})
const site=fs.readFileSync(path.join(__dirname,'..','docs','index.html'),'utf8')
const content=JSON.parse(site.match(/<script[^>]+id="data"[^>]*>(.*?)<\/script>/s)[1])
assert.equal(content.guide.length,44)
assert.equal(new Set(content.guide.map(g=>g.code)).size,44)
assert.deepEqual(content.chapters.map(c=>content.guide.filter(g=>g.ch===c.num).length),[4,8,7,9,3,4,1,5,3])
assert.equal(new Set(content.guide.flatMap(g=>g.models||[])).size,15)
assert.ok(!Object.hasOwn(content,'days'))
for(const it of content.guide){
 assert(it.parts.length>=3 && it.steps.length>=2)
 assert(it.reason.length>24&&it.ex.reason.length>20)
 assert(it.target>=17&&it.pdf.split('、').some(r=>{const [start,end]=r.split('～').map(Number);return it.target>=start&&it.target<=(end||start)}))
 assert.equal(it.pdf,it.book.replace(/\d+/g,s=>String(Number(s)+13)))
 assert(!/先猜|猜一猜|每日任务|第\s*\d+\s*天|3\.3\.5|9\.5\.2|整节跳过|本轮跳过/.test(JSON.stringify(it)))
}
for(const item of Object.values(content.finals)){
 assert.equal(item.obj.length,20);assert.equal(item.free.length,10)
 assert.equal(item.free.reduce((a,q)=>a+q.points,0),60)
 for(const q of item.free)assert.equal(q.rub.reduce((a,row)=>a+row[0],0),q.points)
}
console.log('Scope, page offsets, sample solutions, two papers and exercise pairs verified')

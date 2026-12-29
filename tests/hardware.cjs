// Exercises just the textbook's hardware lesson. No network, textbook or credentials needed.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright')
async function run(){
 const browser=await chromium.launch({headless:true,...(process.env.EDGE_BROWSER?{channel:'msedge'}:{})})
 const errors=[]
 try{
  const source=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../docs/index.html'))).href
  for(const w of [1440,390,320,840]){
   const p=await browser.newPage({viewport:{width:w,height:850},locale:'zh-CN',isMobile:w<600,hasTouch:w<600})
   p.on('pageerror',err=>errors.push(err.message))
   p.setDefaultTimeout(4500)
   await p.goto(source+'#guide/1/mark11')
   const loc=s=>p.locator(s).first(),hit=async s=>loc(s).click(),txt=async s=>loc(s).textContent()
   const fit=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.lesson *')].filter(n=>n.namespaceURI?.endsWith('xhtml')&&n.clientWidth>5&&n.scrollWidth-n.clientWidth>4&&n.tagName!=='INPUT').map(n=>n.className)),[])
   await loc('.hw-map').waitFor()
   assert.equal(await p.locator('.hw-unit').count(),5)
   assert.equal(await p.locator('.hw-detail').count(),6)
   assert.equal(await p.locator('#steps [data-frame]').count(),9)
   assert.equal(await p.locator('.hw-recall details').count(),4)
   assert.equal(await p.locator('.quiz').count(),2)
   assert.deepEqual(await p.locator('[data-hw-folio]').evaluateAll(a=>a.map(n=>+n.dataset.hwFolio)),[4,4,5,5,5,6,6])
   await fit()
   for(const id of ['input','output','memory','alu','cu']){
    await hit('.hw-map [data-hw-go="hw-'+id+'"]')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'hw-'+id)
    assert.ok(await p.evaluate(()=>document.activeElement.getBoundingClientRect().top>=document.querySelector('#top').getBoundingClientRect().bottom-1))
   }
   const cell=i=>'[data-hw-cell="'+i+'"]',op=name=>'[data-hw-op="'+name+'"]'
   for(const i of [1,0,2,3]){
    await hit(cell(i))
    const v=await txt(cell(i)+' b')
    await hit(op('read'));assert.equal(await txt(cell(i)+' b'),v)
    await hit(op('write'));assert.equal(await txt(cell(i)+' b'),'9')
    assert.equal(await txt(cell(i)+' span'),'地址 '+(20+i))
    if(i===1)assert.equal(await txt('.hw-consequence b'),'3＋9＝12')
    await hit(op('reset'));assert.equal(await txt('.hw-consequence b'),'3＋5＝8')
   }
   for(const [i,v] of ['3','3 → 8','8','8 → 10'].entries()){
    await hit('[data-hw-acc="'+i+'"]')
    assert.equal(await p.locator('.hw-acc-figure .hw-svg-num').last().textContent(),v)
    assert.ok((await txt('.hw-acc-note')).length>14)
   }
   await hit('[data-frame="8"]')
   for(const [mode,expected] of [10,6,14].entries()){
    await hit('[data-pick="mode"][data-val="'+mode+'"]')
    assert.equal(await txt('#position'),'9 / 9')
    assert.equal(await txt('[data-hw-state="out"] b'),'显示 '+expected)
    const seq=await p.evaluate(()=>{
     const frames=[]
     for(const b of document.querySelectorAll('[data-frame]')){
      b.click()
      const reg=what=>document.querySelector('[data-hw-state="'+what+'"] b').textContent
      const slots=Array.from(document.querySelectorAll('.hw-slots b'),n=>n.textContent)
      frames.push({reg:reg('reg'),acc:reg('acc'),out:reg('out'),stored:slots.at(-1),op:slots[2],data:slots[6]})
     }
     return frames
    })
    assert.deepEqual(seq.map(f=>f.acc),['—','3','3','3','3',mode===2?'12':'8',...Array(3).fill(String(expected))])
    assert.equal(seq[3].reg,'—')
    assert.equal(seq[4].reg,mode===2?'9':'5')
    assert(seq.every((r,i)=>r.stored===(i<7?'0':String(expected))&&r.data===(mode===2?'9':'5')&&r.op===(mode===1?'减 22':'加 22')&&r.out===(i<8?'等待结果':'显示 '+expected)))
    assert.equal(await p.locator('.hw-var').count(),mode===0?0:1)
   }
   await hit('[data-act="sim/reset"]')
   for(const s of await p.locator('.hw-recall summary').all())await s.click()
   assert.equal(await p.locator('details[open] p').count(),4)
   for(const i of [0,1])await hit('[data-act="solution/'+i+'"]')
   assert.equal(await txt('#result-count'),'答对 0 / 2')
   await p.evaluate(()=>{document.documentElement.classList.add('big');document.documentElement.dataset.theme='dark'})
   await fit()
   await p.evaluate(()=>location.hash='guide/1/mark12')
   await loc('.lesson[data-code="12"]').waitFor()
   assert.equal(await p.locator('.hw-map').count(),0)
   await p.goBack();await loc('.hw-map').waitFor()
   assert.equal(await txt('[data-hw-cell="1"] b'),'5')
   await p.close()
   console.log(w,'component jumps, memory I/O, accumulator, 27 frames, solutions, reload and large text OK')
  }
 }finally{await browser.close()}
 assert.deepEqual(errors,[])
}
run().catch(e=>{console.error(e.stack.slice(0,660));process.exitCode=1})

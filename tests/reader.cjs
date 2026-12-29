// Smoke-test the standalone site in a fresh browser profile. Does not contact any service.
const assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright')
const run=async()=>{
 const b=await chromium.launch({headless:true,...(process.env.EDGE_BROWSER?{channel:'msedge'}:{})})
 const allErrors=[]
 try{
 for(const w of [1366,390,320,810]){
  const p=await b.newPage({viewport:{width:w,height:w<500?844:900},isMobile:w<500,hasTouch:w<500,locale:'zh-CN'})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>allErrors.push(e.message+' '+e.stack?.split('\n')[1]?.split('file:')[0]))
  const source=process.argv[2]||path.join(__dirname,'../docs/index.html')
  await p.goto(pathToFileURL(path.resolve(source)).href)
  await p.addStyleTag({content:'*{transition:none!important;animation:none!important;scroll-behavior:auto!important}'})
  const t=await p.evaluate(async w=>{
   const issues=[],jumps=[],weeks=/先猜|猜一猜|第\s*\d+\s*天|每日安排|打卡|今日任务|冲刺计划|不考|不讲|undefined|null/;
   const note=(a,s)=>{if(!a)issues.push(activeTopic?.code+' '+s)}
   const click=sel=>document.querySelector(sel).click()
   const change=(sel,v)=>{const ele=document.querySelector(sel);ele.value=v;ele.dispatchEvent(new Event('input',{bubbles:true}))}
   let frames=0,edits=0,trials=0,figs=0
   const visit=async g=>{const frame=new Promise(r=>window.addEventListener('hashchange',r,{once:true})); location.hash=navTarget(g);await frame}
   const inspect=(hint='')=>{
    const left=document.documentElement.clientWidth
    note(document.documentElement.scrollWidth<=left+1,'overflow '+hint)
    for(const el of document.querySelectorAll('#picture *,#options *,#steps button,.player,#narration,.formula,.breadcrumb,.opts,.readpath,.endrow,.fill,.feedback,.qafoot,.neighbors,.worked h2')){
     if(el.clientWidth<5||['svg','g','path','text','rect','line'].includes(el.tagName)||el.closest('.arttable')||el.classList.contains('legend'))continue
     if(el.scrollWidth>el.clientWidth+4&&getComputedStyle(el).overflowX!=='auto')note(false,hint+' '+(el.className||el.nodeName)+' '+(el.scrollWidth-el.clientWidth)+'px '+el.textContent.slice(0,18))
    }
   }
   for(const g of allTopics){
    await visit(g)
    const code=g.code
    note(document.querySelectorAll('.nav-head').length===9,'chapters')
    note(document.querySelectorAll('.nav-item').length===44,'directory')
    note(document.querySelector('.lesson')?.dataset.code===code,'route')
    note(document.querySelector('#rail [aria-current=page]')?.dataset.n===code,'active link')
    note(document.querySelectorAll('.quiz').length===2,'questions')
    note(!weeks.test(main.innerText),'unexpected labels '+main.innerText.match(weeks))
    note(document.querySelectorAll('.reason h3').length>=2,'explanation')
    note(document.querySelectorAll('.worked .solution li').length>1,'example')
    note([...document.querySelectorAll('.lesson > section')].map(el=>el.id).join()===(code==='11'?'explain,visual,example,practice':'visual,explain,example,practice'),'order')
    const count=scene.model.steps.length
    note(count>=2,'empty scene'); note(code==='24'||!main.innerText.includes('NaN'),'not a number')
    const heights=[]
    for(let i=0;i<count;i++){
     click('[data-frame="'+i+'"]')
     note(scene.at===i&&+document.querySelector('#seek').value===i+1,'seek state')
     note(document.querySelector('#picture').innerHTML.length>20&&document.querySelector('#narration').innerText.length>7,'diagram '+i)
     note(!weeks.test(document.querySelector('#sim').innerText),'bad frame '+i)
     heights.push(document.querySelector('.player').getBoundingClientRect().top)
     inspect('s'+i)
     frames++
    }
    const delta=Math.max(...heights)-Math.min(...heights)
    if(delta>6){jumps.push([code,Math.round(delta)]);note(false,'unstable controls')}
    click('.ctrl.back');note(scene.at===count-2,'back');click('.ctrl.next');note(scene.at===count-1,'next')
    click('.ctrl.reset');note(scene.at===0,'reset');change('#seek',count);note(scene.at===count-1,'seek last')
    const variants=Array.from(document.querySelectorAll('[data-pick],[data-bit],[data-dial]')).filter(el=>!el.closest('[aria-hidden=true]')).map(el=>({...el.dataset}))
    for(const spec of variants){
     if(spec.dial){
      const sel='[data-dial="'+spec.dial+'"]',input=document.querySelector(sel)
      if(!input)continue
      change(sel,input.min);change(sel,input.max)
     }else if(spec.pick)document.querySelector('[data-pick="'+spec.pick+'"][data-val="'+spec.val+'"]')?.click()
     else click('[data-bit="'+spec.bit+'"]')
     edits++
     note(!weeks.test(document.querySelector('#sim').innerText),'control error')
    }
    inspect('edit');click('.ctrl.reset')
    if(w<=390&&w>320||w>1100)for(let i=0;i<2;i++){
     const q=qspec(g,i),k=qkey(g,i),btn=(cmd,v='')=>click('[data-act="'+cmd+'/'+i+v+'"]')
     const enter=(correct)=>{if(q.opts)btn('choose','/'+(1+(correct?q.ans:(q.ans+1)%3)))
      else{change('[data-fill="'+i+'"]',correct?q.value:'-123456');btn('grade')}}
     btn('solution');note(!qvalue(g,i)&&document.querySelector('#q'+i+' .feedback.view'),'solution must not score')
     btn('again');enter(false);note(!isRight(g,i)&&hasMiss(g)&&document.querySelector('#q'+i+' .miss'),'miss')
     btn('again');enter(true);note(isRight(g,i)&&document.querySelector('#q'+i+' .ok'),'correct '+i)
     trials++
    }
    inspect('done');figs++
   }
   return {w,figs,frames,edits,trials,jumps,problems:[...new Set(issues.map(x=>x.replace(/s\d|edit|done/,'').trim()))]}
  },w)
  console.log('UI',w,t.figs,t.frames,t.edits,t.trials,'problems',t.problems.length,t.problems.slice(0,12),'jump',JSON.stringify(t.jumps))
  if(t.problems.length)allErrors.push(...t.problems)
  assert.equal(t.figs,44)
  if(t.trials){
   assert.equal(t.trials,88);await p.reload()
   assert.deepEqual(await p.evaluate(()=>[allTopics.filter(showTick).length,activeTopic.code]),[44,'93'])
  }
  await p.close()
 }
 }finally{await b.close()}
 assert.equal(allErrors.length,0,JSON.stringify(allErrors.slice(0,8)))
 console.log('OK')
}
run().catch(e=>{console.error(e.stack?.slice(0,700));process.exitCode=1})

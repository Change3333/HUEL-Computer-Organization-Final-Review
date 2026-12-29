// The classroom is self-contained. All actions use disposable browser contexts.
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path'),{chromium}=require('playwright')
const file=path.resolve(process.argv[2]||path.join(__dirname,'../docs/index.html'))
async function exercise(width){
 const issue=[],mark=(ok,txt)=>{if(!ok&&issue.length<20)issue.push(activeTopic.code+' '+txt)}
 const list=sel=>Array.from(document.querySelectorAll(sel))
 const size={width,lessons:0,parts:0,steps:0,tables:0,cases:0,explanations:0,links:0}
 st.big=width===320;st.theme=width===320?'dark':'light';theme()
 const visit=g=>new Promise(r=>{window.addEventListener('hashchange',r,{once:true});location.hash=navTarget(g)})
 for(const g of allTopics){
  if(g.code==='11')continue
  await visit(g)
  size.lessons++
  mark(activeTopic.code===g.code,'route')
  mark(list('.d-part').length===g.parts.length,'subsections')
  mark(list('.d-solve > li').length===g.steps.length,'walkthrough')
  size.parts+=g.parts.length;size.steps+=g.steps.length
  mark(g.parts.length>=3&&g.steps.length>=4&&g.review.length===4,'depth')
  mark(!/(\*\*|\[object Object\]|undefined|Infinity|先猜|第\s*\d+\s*天)/.test(main.innerText),'template leak')
  for(const root of list('.d-grid')){
   size.tables++
   const cols=root.tHead.rows[0].cells.length
   mark(root.rows.length>=2&&[...root.rows].every(row=>row.cells.length===cols),'incomplete table')
  }
  const saved=JSON.stringify(st.choices)
  const before=document.querySelector('.d-panel').getBoundingClientRect().height
  for(const el of list('.d-changes button')){
   el.click()
   const j=Number(el.dataset.dmode),visible=list('.d-case[aria-hidden="false"]')
   mark(visible.length===1&&visible[0]===list('.d-case')[j],'comparison '+j)
   mark(el.getAttribute('aria-pressed')==='true'&&list('.d-changes [aria-pressed=true]').length===1,'comparison button')
   mark(Math.abs(document.querySelector('.d-panel').getBoundingClientRect().height-before)<=2,'jumping comparison')
   size.cases++
  }
  for(const el of list('.d-review details')){
   const trigger=el.querySelector('summary')
   trigger.click()
   mark(el.open&&el.querySelector('p').innerText.length>28,'answer')
   size.explanations++
  }
  mark(JSON.stringify(st.choices)===saved,'unsupported score update')
  mark(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'overflow')
  for(const e of list('.d-part p,.d-math,.d-solve li,.d-side,.d-review details,.d-case,.d-fields>div,.d-heading,.d-stem,.d-short button,.d-figure,.d-play,.d-tip,.d-visual .canvas,.d-path')){
   if(e.clientWidth&&e.scrollWidth-e.clientWidth>3)mark(false,'width '+e.className+' '+e.innerText.slice(0,18))
  }
  for(const btn of list('.d-short button')){
   btn.click();const target=document.getElementById(btn.dataset.dgoto)
   mark(target&&document.activeElement===target,'shortcut '+btn.dataset.dgoto)
  }
  const links=list('[data-dbook]')
  mark(links.length===g.parts.length+(g.examplePages?.length||1),'page count')
  if(width===390){
   const r=links[0];r.querySelector('button').click()
   mark(dialog.open&&dialog.innerText.includes('PDF 第 '+(+r.dataset.dbook+13)+' 页'),'folio dialog')
   closeOverlay()
  }
  bookName='test';bookUrl='blob:local-textbook';refreshBook()
  for(const el of links){
   const a=el.querySelector('a.d-book'),leaf=Number(el.dataset.dbook)
   mark(a&&a.getAttribute('href')==='blob:local-textbook#page='+(leaf+13)&&a.textContent.includes(String(leaf)),'folio '+leaf)
   size.links++
  }
  bookUrl='';bookName='';refreshBook()
  mark(list('button.d-book').length===links.length,'unlink')
 }
 search()
 for(const [s,codes] of [['例 3.10',['33']],['例 3.11',['33']],['例 4.4',['46']],['教材 156 页',['52','53']],['PDF 213 页',['62']],['例 9.3',['92','93']],['下址字段',['64']],['8.3',['83']]]){
  showHits(s)
  const got=list('#hits .result').map(a=>a.getAttribute('href').split('mark').at(-1))
  mark(codes.every(key=>got.includes(key)),'search '+s+' '+got)
 }
 closeOverlay()
 return {size,issue}
}
;(async()=>{
 const errors=[]
 const b=await chromium.launch({headless:true,...(process.env.EDGE_BROWSER?{channel:'msedge'}:{})})
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500,locale:'zh-CN'})
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(pathToFileURL(file).href+'#guide/1/mark11')
   await page.addStyleTag({content:'*{transition:none!important;animation:none!important;scroll-behavior:auto!important}'})
   const {size,issue}=await page.evaluate(exercise,width)
   assert.equal(size.lessons,43)
   assert.equal(size.explanations,172)
   errors.push(...issue);console.log(JSON.stringify(size),issue.slice(0,8))
   await page.close()
  }
 }finally{await b.close()}
 assert.deepEqual(errors,[])
})().catch(e=>{console.error(e.stack?.slice(0,900));process.exitCode=1})

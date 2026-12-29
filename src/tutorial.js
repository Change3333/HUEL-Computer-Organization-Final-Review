'use strict';
// Each lesson has an independent comparison, textbook sections, a visual model,
// a fully expanded worked example and four voluntary practice questions.
const chapterLesson=(()=>{
 const rich=s=>asText(s).replace(/2\^\(([^()<>\n]{1,16})\)/g,'2<sup>$1</sup>').replace(/2\^k\b/g,'2<sup>k</sup>')
 function ref(page){
  return bookLink({target:(+page+13),book:String(page),pdf:String(+page+13)}).replace('class="paperlink"','class="d-book"')
 }
 function jump(id,s){return `<button type="button" data-dgoto="${id}">${s}</button>`}
 const para=s=>`<p>${rich(s)}</p>`
 function blocks(rows){
  let html=''
  for(let i=0;i<rows.length;i++){
   const line=rows[i]
   if(line.startsWith('=')){
    const eq=[]
    do{eq.push(`<div>${rich(rows[i].slice(1))}</div>`);i++}while(rows[i]?.startsWith('='))
    html+='<div class="d-math">'+eq.join('')+'</div>';i--
   }else if(line.startsWith('T ')){
    const [title,...keys]=line.slice(2).split('|')
    const body=[]
    while(rows[i+1]?.startsWith('|')){
     const vals=rows[++i].slice(1).split('|')
     body.push('<tr>'+vals.map((cell,j)=>j?'<td>'+rich(cell)+'</td>':'<th scope="row">'+rich(cell)+'</th>').join('')+'</tr>')
    }
    html+=`<figure class="d-figure"><figcaption>${esc(title)}</figcaption><div class="d-gridwrap" tabindex="0" role="region" aria-label="${esc(title)}"><table class="d-grid d-cols${keys.length}"><thead><tr>${keys.map(h=>'<th scope="col">'+rich(h)+'</th>').join('')}</tr></thead><tbody>${body.join('')}</tbody></table></div></figure>`
   }else if(line.startsWith('! '))html+='<div class="d-tip">'+rich(line.slice(2))+'</div>'
   else if(line.startsWith('F '))html+='<div class="d-path">'+line.slice(2).split('|').map((v,j)=>(j?icon('right',17):'')+'<b>'+rich(v)+'</b>').join('')+'</div>'
   else html+=para(line)
  }
  return html
 }
 function overview(g){
  const [title,...fields]=g.compare[0],data=g.compare.slice(1)
  return `<p class="lead">${rich(g.lead)}</p>
  <div class="d-overview">
   <figure class="d-panel">
    <figcaption>${esc(title)}</figcaption>
    <div class="d-changes" role="group" aria-label="${esc(title)}">${data.map((row,i)=>`<button type="button" data-dmode="${i}" aria-pressed="${i===0}">${esc(row[0])}</button>`).join('')}</div>
    <div class="d-cases" aria-live="polite" aria-atomic="true">
    ${data.map((row,i)=>`<div class="d-case" aria-hidden="${i!==0}">
     <div class="d-fields">${fields.map((k,j)=>`<div><small>${esc(k)}</small><b>${rich(row[j+1])}</b></div>`).join('')}</div>${para(row[4])}
    </div>`).join('')}</div>
   </figure>
   <div class="d-side"><div><h2>通俗理解</h2>${para(g.plain)}</div><div class="d-focus"><h2>课堂重点</h2>${para(g.aim)}</div></div>
  </div>
  <nav class="d-short" aria-label="本节定位">${jump('explain','知识点详解')}${jump('visual','分步演示')}${jump('example','例题过程')}${jump('practice','配套练习')}</nav>`
 }
 function render(g){
  const s=g.steps,books=g.examplePages||[g.target-13]
  return `${overview(g)}
  <section id="explain" class="reason d-reason">
   ${g.parts.map(([title,page,...lines],i)=>`<section class="d-part">
    <div class="d-heading"><h3><span>${i+1}</span>${esc(title)}</h3><span data-dbook="${page}">${ref(page)}</span></div>
    ${blocks(lines)}
   </section>`).join('')}
  </section>
  <section id="visual" class="visual d-visual" aria-label="分步演示"><div class="hrow"><h2>${esc(g.caption)}</h2><span id="nsteps"></span></div>
   <p class="d-play">${rich(g.play)}</p><div class="sim" id="sim"></div>
  </section>
  <section class="worked d-example" id="example">
   <div class="d-heading"><h2>${esc(g.caseName)}</h2><span class="d-pages">${books.map(page=>`<span data-dbook="${page}">${ref(page)}</span>`).join('')}</span></div>
   <div class="d-stem">${rich(g.question)}</div>
   <ol class="solution d-solve">${s.map(([title,...lines],i)=>`<li><span class="d-idx">${i+1}</span><h3>${esc(title)}</h3>${blocks(lines)}</li>`).join('')}</ol>
   <div class="d-check"><b>${icon('check',17)}回看结果</b>${para(g.verify)}</div>
  </section>
  <div class="pit"><b>容易出错的地方</b>${para(g.warn)}</div>`
 }
 function review(g){
  return `<div class="hw-recall d-review"><h3>再练四道题</h3>
  <p>点题目展开解法，可直接对照过程。这四题不计入上面两题的得分。</p>
  ${g.review.map(([q,a])=>`<details><summary><span>${rich(q)}</span>${icon('down',16)}</summary>${para(a)}</details>`).join('')}
  <nav class="d-short" aria-label="回看本节">${jump('main','回到本节开头 ↑')}${jump('example','回到例题 ↑')}${jump('visual','再看一遍演示 ↑')}</nav>
  </div>`
 }
 function hasPage(g,n){
  return g.parts.some(r=>+r[1]===n)||g.examplePages?.includes(n)
 }
 function bind(){
  const el=$('.lesson',main)
  if(!el||!$('.d-panel',el))return
  el.addEventListener('click',e=>{
   const t=e.target.closest('button');if(!t)return
   if(t.hasAttribute('data-dgoto')){
    const target=document.getElementById(t.dataset.dgoto)
    if(!target)return
    pause();target.tabIndex=-1;target.focus({preventScroll:true})
    if(target===main)window.scrollTo(0,0)
    else target.scrollIntoView({block:'start'})
   }
   if(t.hasAttribute('data-dmode')){
    const ix=Number(t.dataset.dmode)
    for(const [j,button] of $$('[data-dmode]',el).entries())button.setAttribute('aria-pressed',String(j===ix))
    for(const [j,frame] of $$('.d-case',el).entries())frame.setAttribute('aria-hidden',String(j!==ix))
   }
  })
 }
 function refresh(){for(const el of $$('[data-dbook]',main))el.innerHTML=ref(el.dataset.dbook)}
 return {render,review,bind,refresh,hasPage}
})()

'use strict';
/* Lesson 1.2.1 only. The two original saved exercises still use the common reader. */
const hardwareLesson=(()=>{
 const txt=v=>'<p>'+asText(v)+'</p>';
 const labels=['','memory','alu','cu','input','output','links'];
 const ref=(n,fig='')=>{
  const b=bookLink({book:String(n),pdf:String(n+13),target:n+13})
  return b.replace('class="paperlink"','class="hw-ref"').replace('教材 '+n+' 页','第 '+n+' 页'+(fig?' · 图 1.'+fig:''))
 }
 const folio=(n,fig='')=>`<span data-hw-folio="${n}" data-hw-fig="${fig}">${ref(n,fig)}</span>`
 const jump=(key,words,css='')=>`<button type="button" data-hw-go="${key}" class="hw-go ${css}">${words}</button>`
 const home=()=>jump('hw-map','回到结构图 ↑','hw-back')
 const portSvg=(path)=>`<svg aria-hidden="true" viewBox="0 0 36 30" width="35" height="30" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="${path}"/></svg>`
 const keyPic=portSvg('M4 5H32Q34 5 34 7V23Q34 25 32 25H4Q2 25 2 23V7Q2 5 4 5Z M7 10h1 m4 0h1 m4 0h1 m4 0h1 m4 0h1 M7 15h1 m4 0h1 m4 0h1 m4 0h1 m4 0h1 M10 20h16')
 const lcdPic=portSvg('M4 2H32Q34 2 34 4V20Q34 22 32 22H4Q2 22 2 20V4Q2 2 4 2Z M18 22v5 M11 27h14 M12 9l2-1v8 M19 10q0-2 2-2h1q2 0 2 2v4q0 2-2 2h-1q-2 0-2-2Z')
 const part=(key,name,what,pic='')=>jump('hw-'+key,pic+'<b>'+name+'</b><small>'+what+'</small>','hw-unit hw-'+key)
 const overview=g=>`<div class="hw-opening">
 <p class="lead">${asText(g.lead)}</p>
 <div class="hw-head"><h2 id="hw-map" tabindex="-1">五大部件怎样组成一台计算机</h2>${folio(4,1)}</div>
 <div class="hw-overview">
 <figure class="hw-mapframe">
 <div class="hw-map" role="group" aria-label="输入、主机、输出的关系。点部件可直达详解">
  ${part('input','输入设备','送入信息',keyPic)}
  <span class="hw-side-arrow" aria-hidden="true"></span>
  <div class="hw-host"><strong>主机</strong>
   <div class="hw-processor"><b>CPU <span>· 中央处理器</span></b>
    ${part('cu','控制器','发出命令')}${part('alu','运算器','加工数据')}
   </div>
   <div class="hw-inout"><span>↓ 写入</span><span>↑ 读取</span></div>
   ${part('memory','存储器<span>（主存）</span>','存放程序和数据')}
  </div>
  <span class="hw-side-arrow" aria-hidden="true"></span>
  ${part('output','输出设备','呈现结果',lcdPic)}
 </div>
 <figcaption>点部件看详解。箭头表示信息传递方向。</figcaption>
 </figure>
 <div class="hw-layers">${g.overview.map(([h,words])=>`<div><h3>${esc(h)}</h3>${txt(words)}</div>`).join('')}</div>
 </div>
 <div class="hw-key"><b>课堂重点</b>${txt(g.plain)}</div>
 <nav class="hw-fast" aria-label="本节快速定位">${jump('hw-memory','五个部件详解')}${jump('visual','完整演示')}${jump('example','例题')}${jump('practice','练习')}</nav>
 </div>`;
 const memory=()=>`<figure class="hw-lab hw-memlab" aria-label="主存的读和写">
 <figcaption><b>动手试一次读和写</b><span>选一个地址再读或写，只影响这个示例。</span></figcaption>
 <div class="hw-bank" role="group" aria-label="选择存储单元">
 ${[3,5,2,0].map((x,i)=>`<button type="button" data-hw-cell="${i}" aria-pressed="${i===1}"><span>地址 ${i+20}</span><b>${x}</b></button>`).join('')}
 </div>
 <div class="hw-rw"><button type="button" data-hw-op="read">读出内容</button><button type="button" data-hw-op="write">写入 9</button><button type="button" class="hw-reset" data-hw-op="reset">${icon('again',14)}复原</button></div>
 <div class="hw-readout" role="status" aria-atomic="true"></div><div class="hw-consequence" role="status" aria-atomic="true"></div>
 </figure>`;
 // The accumulator stores the output only after the operation. Keep the two moments separate.
 const accStages=[
  ['准备好两个数','3','5','待计算','3','ALU 的两个输入分别来自累加器和另一个寄存器。现在累加器里的 3 还是第一个操作数。'],
  ['第一次相加','3','5','3 ＋ 5 ＝ 8','8','ALU 用原来的 3 加上 5，产生 8。本步结束时，累加器接收 8，原来的 3 被替换。'],
  ['换入第三个数','8','2','待计算','8','另一个寄存器换成 2，累加器里的 8 继续保留。上一步的结果现在成了下一次加法的输入。'],
  ['第二次相加','8','2','8 ＋ 2 ＝ 10','10','ALU 现在收到 8 和 2。本步结束时，累加器接收 10。8 是中间结果，10 是本算式的最终结果。']
 ];
 function accGraphic(t){
  const [label,a,r,eq,after,note]=accStages[t],write=t%2===1;
  return `<svg class="hw-alu-svg" role="img" viewBox="0 0 362 235" aria-label="${label}。寄存器 ${r}，累加器起初为 ${a}，${eq}，本步结束时累加器为 ${after}。">
  <defs><marker id="hw-tipa" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="var(--ac)"/></marker>
  <marker id="hw-tipb" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="var(--teal)"/></marker></defs>
  <g class="hw-storebox"><rect x="14" y="153" width="118" height="71" rx="8"/><rect x="166" y="153" width="126" height="71" rx="8"/></g>
  <g class="hw-feed"><path d="M73 153V114" marker-end="url(#hw-tipa)"/><path d="M229 153V114" marker-end="url(#hw-tipa)"/></g>
  <path class="hw-alugate" d="M20 109L60 36H242L282 109H170L151 94L132 109Z"/>
  <text x="151" y="58" class="hw-svg-name">ALU</text>
  <text x="151" y="82" class="hw-svg-sum">${eq}</text>
  <text x="73" y="177">寄存器</text><text x="229" y="177">累加器 ACC</text>
  <text x="73" y="208" class="hw-svg-num">${r}</text><text x="229" y="208" class="hw-svg-num">${a}${write?' → '+after:''}</text>
  <g class="hw-loop ${write?'writing':''}"><path d="M151 35V15H330V188H294" marker-end="url(#hw-tipb)"/>
  <rect x="181" y="1" width="128" height="28" rx="4"/><text x="245" y="20">${write?'送回结果 '+after:'等待运算结果'}</text></g>
  </svg>`
 }
 function accLab(){
  return `<figure class="hw-lab hw-acclab">
  <figcaption><b>顺着回路看累加器</b><span>点选步骤，观察两次加法之间的变化。</span></figcaption>
  <div class="hw-acc-flex"><div class="hw-acc-figure">${accGraphic(1)}</div>
  <div class="hw-acc-list" role="group" aria-label="选择累加器的状态">
  ${accStages.map((s,j)=>`<button type="button" data-hw-acc="${j}" aria-pressed="${j===1}"><span>${j+1}</span><b>${s[0]}</b><small>${['3、5','3＋5＝8','8、2','8＋2＝10'][j]}</small></button>`).join('')}
  </div></div><div class="hw-acc-note" role="status">${accStages[1][5]}</div>
  </figure>`
 }
 const decode=()=>`<figure class="hw-cu-steps" aria-label="一条加法指令的执行过程">
  <div><b>取指</b><span>读 11 号单元</span><p>把“加 21 号单元里的数”这条指令取到 CPU，暂存在<b>指令寄存器</b>中。</p></div>
  <div><b>译码</b><span>识别动作和地址</span><p>控制器分析指令，认出动作是<b>加法</b>，另一个数要去 <b>21 号单元</b>取。</p></div>
  <div><b>执行</b><span>读 21 号单元</span><p>取出 <b>5</b> 送到寄存器。ALU 把 3 和 5 相加，累加器接收 <b>8</b>。</p></div>
 </figure>`;
 const signal=()=>`<figure class="hw-delivery" aria-label="加法中控制流与数据流对照">
 <figcaption>同一次加法，谁发命令，谁传数据？</figcaption>
 <table><thead><tr><th scope="col">动作</th><th scope="col">控制器发出的命令</th><th scope="col">数据怎样走</th></tr></thead>
 <tbody><tr><th scope="row">取数</th><td>让主存读 21 号单元</td><td>5 从主存送到寄存器</td></tr>
 <tr><th scope="row">计算</th><td>让 ALU 做加法</td><td>3 和 5 进入 ALU，得到 8</td></tr>
 <tr><th scope="row">暂存</th><td>允许累加器接收结果</td><td>8 从 ALU 送到累加器</td></tr></tbody></table>
 </figure>`
 const bus=()=>`<figure class="hw-bus">
 <figcaption>读和写分别传送哪些信息</figcaption>
 <table aria-label="读主存和写主存的三类信号"><thead><tr><th scope="col">信号线</th><th scope="col">从 21 号读 5</th><th scope="col">向 23 号写 10</th></tr></thead><tbody>
 <tr><th scope="row">地址线<small>哪一格</small></th><td>CPU → 主存<b>21</b></td><td>CPU → 主存<b>23</b></td></tr>
 <tr><th scope="row">控制线<small>做什么</small></th><td>CPU → 主存<b>读命令</b></td><td>CPU → 主存<b>写命令</b></td></tr>
 <tr><th scope="row">数据线<small>传什么</small></th><td><em>主存 → CPU</em><b>5</b></td><td><em>CPU → 主存</em><b>10</b></td></tr>
 </tbody></table>
 <p>看最后一行。两次都是 CPU 给出地址。读的时候主存把内容送给 CPU，写的时候传送方向反过来。</p></figure>`
 const detail=g=>{
  const [start,...sections]=g.parts;
  return `<section class="reason hw-reading" id="explain">
  <h2>${esc(start[0])}</h2>${start.slice(1).map(txt).join('')}
  ${sections.map(([name,tag,...lines],j)=>{
   const k=j+1,pg=[4,5,5,5,6,6][j],f=[2,3,4,'','',5][j];
   const title=k===6?name:`<span class="hw-no">${k}</span>${esc(name)}<span class="hw-role">${esc(tag)}</span>`;
   const content=k===6?[tag,...lines]:lines;
   return `<section class="hw-detail" id="hw-${labels[k]}" tabindex="-1">
   <div class="hw-head"><h3>${title}</h3>${folio(pg,f)}</div>
   ${content.map((p,i)=>{
    let insert='';
    if(k===1&&i===2)insert=memory()
    if(k===2&&i===3)insert=accLab()
    if(k===3&&i===1)insert=decode()
    if(k===6&&i===0)insert=bus()
    if(k===6&&i===1)insert=signal()
    return txt(p)+insert
   }).join('')}
   ${k===2?'<p class="hw-word"><b>顺带读懂“机器字长”</b>　运算器一次能处理的二进制位数称为机器字长。例如一次处理 32 个二进制位，字长就是 32 位。这里数的是一次处理的位数。</p>':''}
   ${k===3||k===5?home():''}</section>`
  }).join('')}
 </section>`
 }
 const render=g=>`${overview(g)}${detail(g)}
 <section class="visual hw-walk" id="visual" tabindex="-1" aria-label="分步演示">
 <div class="hrow"><h2>${esc(g.caption)}</h2><span id="nsteps"></span></div>
 <p>这是一台简化的教学模型，用十进制和动作名称表示存储内容。10～14 号放程序，20～23 号放数据。第 3～6 步专门展开一条加法指令，其余操作合并展示。</p>
 <div class="sim" id="sim"></div><p class="hw-try">停在第 9 步切换算式。看主存里哪一格变了，再看输出结果。紫色表示控制命令，绿色标出当前传递或处理的信息。</p></section>
 <section class="worked" id="example" tabindex="-1"><div class="hrow"><h2>例题与解法</h2><span>把加法换成减法</span></div>
 <div class="prompt">${esc(g.question)}</div><ol class="solution">${g.steps.map(s=>'<li>'+asText(s)+'</li>').join('')}</ol>
 </section>
 <div class="pit"><b>简答题怎么写</b>${txt(g.warn)}</div>`
 const review=g=>`<div class="hw-recall">
 <h3>再练四道简答题</h3><p>可以直接展开看解法。这四题供自己对照，不计入上面两题的得分。</p>
 ${g.review.map(([question,answer])=>`<details><summary><span>${esc(question)}</span>${icon('down',16)}</summary>${txt(answer)}</details>`).join('')}
 <div class="hw-foot">${home()}${jump('visual','再看一遍完整演示 ↑','hw-back')}</div>
 </div>`
 function refresh(){
  for(const f of $$('[data-hw-folio]',main))f.innerHTML=ref(+f.dataset.hwFolio,f.dataset.hwFig)
 }
 function bind(){
  const el=$('.lesson[data-code="11"]',main)
  if(!el)return
  const cells=$$('[data-hw-cell]',el),reset=()=>[3,5,2,0];
  let address=1,contents=reset()
  function update(op){
   if(op==='reset'){address=1;contents=reset()}
   const was=contents[address],pos=20+address
   if(op==='write')contents[address]=9
   for(const [i,b] of cells.entries()){
    b.setAttribute('aria-pressed',String(i===address))
    $('b',b).textContent=contents[i]
   }
   const say=op==='read'?`主存 → CPU，送出 ${was}。读完后，格子里仍然是 ${was}。`:
     op==='write'?`CPU → 主存，写入 9。${was===9?'原来已经是 9，内容不变。':'内容从 '+was+' 变为 9，地址仍是 '+pos+'。'}`:
     `这里存着 ${was}。点“读出内容”取出一份，或点“写入 9”替换它。`
   const oldSum=3+5,newSum=contents[0]+contents[1]
   const changed=contents[0]!==3||contents[1]!==5
   $('.hw-consequence',el).innerHTML=`<span>取 20 号的数，加上 21 号的数</span><b>${contents[0]}＋${contents[1]}＝${newSum}</b>`
   $('.hw-consequence',el).setAttribute('aria-label',changed?'同一条指令，数据变了。结果从 '+oldSum+' 变为 '+newSum:'前两个单元相加得 '+newSum)
   $('.hw-readout',el).innerHTML=`<b>${pos} 号单元</b><span>${say}</span>`
  }
  update('reset')
  el.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b)return
   const d=b.dataset
   if('hwGo' in d){
    const node=el.querySelector('#'+d.hwGo)
    if(!node)return
    pause()
    node.tabIndex=-1;node.focus({preventScroll:true});node.scrollIntoView({block:'start'})
   }
   if('hwCell' in d){address=+d.hwCell;update('pick')}
   if('hwOp' in d)update(d.hwOp)
   if('hwAcc' in d){
    const stage=+d.hwAcc
    for(const x of $$('[data-hw-acc]',el))x.setAttribute('aria-pressed',String(x===b))
    $('.hw-acc-figure',el).innerHTML=accGraphic(stage)
    $('.hw-acc-note',el).textContent=accStages[stage][5]
   }
  })
 }
 return {render,review,bind,refresh}
})()

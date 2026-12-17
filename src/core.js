'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const D=JSON.parse($('#data').textContent), ALL=D.lessons, B=D.bank, CH=D.chapters;
const L=Object.fromEntries(ALL.map(l=>[l.id,l]));
const icons={
 cpu:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 home:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',
 book:'M12 6Q7 2 2 5v15Q7 17 12 21Q17 17 22 20V5Q17 2 12 6v15',
 lab:'M8 3h8M10 3v6l-7 11q0 1 2 1h14q2 0 2-1L14 9V3m-7 11q3 2 6 0t4 0',
 quiz:'M9 4H5v17h14V4h-4 M9 2h6v4H9z M8 11l1 1 2-2m2 1h3M8 16h8',
 chart:'M3 3v18h18 M7 17v-5m5 5V6m5 11v-8',
 search:'M20.5 20.5l-5-5M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0',
 menu:'M3 6h18M3 12h18M3 18h18',
 close:'M5 5l14 14M19 5L5 19',right:'M5 12h14m-6-6l6 6-6 6',left:'M19 12H5m6-6l-6 6 6 6',chev:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',
 check:'M4 12l5 5L20 6',bookmark:'M6 3h12v18l-6-4-6 4z',play:'M7 4l13 8-13 8z',pause:'M7 4v16m10-16v16',again:'M3 4v6h6M3 10a9 9 0 1 1 2 8',hint:'M9 17v-2a7 7 0 1 1 6 0v2zM10 21h4',
 bin:'M3 5h6v6H3zM15 5h5l-2 6M3 16h6M6 13v6M14 14l6 6m0-6-6 6',
 chip:'M3 4h18v6H3zM3 14h18v6H3z M6 7h1m-1 10h1',
 code:'M8 6l-6 6 6 6m8-12l6 6-6 6m-2-15l-4 18',bits:'M4 5h6v14H4zM14 9l4-4v14m-3 0h6',
 steps:'M3 5h9v3H3zM7 11h10v3H7zM12 17h9v3h-9z',
 bus:'M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4',
 io:'M4 7V2m6 5V2M2 7h10v2a5 5 0 0 1-5 5v3a4 4 0 0 0 8 0v-2m-2-4h8v4h-8zM17 11V4',
 pin:'M4 10a8 8 0 1 1 16 0q0 5-8 12-8-7-8-12 M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 target:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0m-5 0a4 4 0 1 1-8 0a4 4 0 1 1 8 0m-4 0 9-9',
 plan:'M3 5h18v16H3zM3 10h18M7 3v4m10-4v4m-10 7h2m3 0h2m3 0h1m-11 3h2m3 0h2',
 clock:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 6v6l4 2',eye:'M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 pen:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4 M14 21h7',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 upload:'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5',ext:'M13 3h8v8m0-8L10 14M9 5H4v15h15v-5',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',note:'M5 3h14v12l-6 6H5zM13 21v-6h6M8 7h8m-8 4h6',bolt:'M14 2L4 14h7l-1 8 10-12h-7z',alert:'M12 3L2 21h20zM12 9v5m0 3v.1',flag:'M5 22V3q4-2 8 0t7 0v11q-3 2-7 0t-8 0',
 moon:'M21 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 11 11z',sun:'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1m0-14-1 1M6 18l-1 1',
 sort:'M4 6h16M7 12h10m-7 6h4',list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16'
};
const icon=(name,size=18)=>`<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]||icons.cpu}"/></svg>`;
const esc=s=>String(s??'').replace(/[<>&'"]/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[ch]));
const fmt=(n,k=4)=>Number.isFinite(+n)?String(+Number(n).toFixed(k)):String(n), pad=(n,k=2)=>String(n).padStart(k,'0'), mod=(n,m)=>((n%m)+m)%m;
const bin=(v,n=8)=>mod(Math.trunc(v),2**n).toString(2).padStart(n,'0'),hex=(v,n=2)=>mod(Math.trunc(v),16**n).toString(16).toUpperCase().padStart(n,'0'),signed=(u,n=8)=>mod(u+2**(n-1),2**n)-2**(n-1);
const space4=x=>x.replace(/(.{4})(?=.)/g,'$1 '),limit=(n,a,b)=>Math.max(a,Math.min(b,n)),arr=n=>Array.from({length:n},(_,j)=>j);
const ci=['book','cpu','bits','bin','chip','code','cpu','steps','bus','io'];
const tones=['#3156dd','#3763d8','#315acb','#7852c0','#008373','#bd572e','#2756aa','#4e62bd','#0c7786','#a94b7a'];
const units=ch=>ALL.filter(x=>x.ch===+ch), forDay=day=>ALL.filter(x=>x.day===+day);
const link=(p,words,cl='',rest='')=>`<a class="${cl}" href="#${p}" ${rest}>${words}</a>`;
const act=(a,words,cl='',rest='')=>`<button type="button" class="${cl}" data-act="${esc(a)}" ${rest}>${words}</button>`;
const icoBtn=(a,i,label,cl='')=>act(a,icon(i),'icob '+cl,`aria-label="${esc(label)}" title="${esc(label)}"`);
const progress=(n,d)=>`<span class="meter" role="progressbar" aria-label="进度" aria-valuemin="0" aria-valuemax="${d||1}" aria-valuenow="${n}"><i style="width:${d?Math.min(100,100*n/d):0}%"></i></span>`;
const rowTitle=(tag,title,extra='')=>`<div class="rowtitle"><div>${tag?`<div class="eyebrow">${tag}</div>`:''}<h2>${title}</h2></div>${extra}</div>`;
const key='huel-computer-organization-public-v1';
const initial=()=>({version:1,edition:"HUEL-CO-1",done:{},visited:{},saved:{},notes:{},latest:{},choices:{},attempts:{},labs:{},last:'',view:'day',theme:'light',big:false});
let st=initial(),okSave=true;
try{const value=JSON.parse(localStorage.getItem(key)||'null');if(value&&value.version===1)st=Object.assign(st,value)}catch(e){okSave=false}
let bookOffset=13, bookUrl="", newBook=false, searchPref='', popTimer=0, current=[], viewQuiz=null;
function save(){
 try{localStorage.setItem(key,JSON.stringify(st));okSave=true}catch(e){okSave=false}
 $('#savefail').hidden=okSave;$('#savefail').textContent=okSave?'':'浏览器暂不能保存进度。离开前请在“学习记录”里导出备份。'
}
function toast(text){const box=$('#toast');box.textContent=text;box.classList.add('on');clearTimeout(popTimer);popTimer=setTimeout(()=>box.classList.remove('on'),2600)}
function focusAt(el){if(el){el.scrollIntoView({block:'start',behavior:'instant'});el.focus?.({preventScroll:true})}}
const docLink=(p,short=false)=>{
 const pg=String(p).split('-').map(Number),num=pg.map(v=>v+bookOffset),text=icon('book',15)+(short?'书':'教材')+' '+pg.join('～')+' 页';
 return bookUrl?'<a class="booklink" data-pg="'+esc(p)+'" rel="noopener" href="'+esc(bookUrl)+'#page='+num[0]+'" target="_blank" title="已关联的本机教材">'+text+' · PDF '+num.join('～')+icon('ext',13)+'</a>':act('book',text+' · 关联 PDF','booklink','data-pg="'+esc(p)+'" title="选择自己本机的教材文件"');
};
const sourceLabel=k=>({J:'基础卷判断 ',S:'基础卷单选 ',A:'专项 A',B:'专项 B',Z:'自编 Z'})[k[0]]?({J:'基础卷判断 ',S:'基础卷单选 ',A:'专项 A',B:'专项 B',Z:'自编 Z'})[k[0]]+k.slice(1):B[k].label;
const ansText=(k,v)=>!v?'未答':v==='?'?'待核':B[k].kind==='j'?B[k].opts[v]:v;
const allKeys=Object.keys(B),problemKeys=allKeys.filter(k=>!k.startsWith('P')),wrongKeys=()=>allKeys.filter(k=>st.latest[k]?.ok===false),learned=()=>ALL.filter(l=>!!st.done[l.id]).length;
const amount=ls=>ls.filter(l=>st.done[l.id]).length;
function theme(){document.documentElement.dataset.theme=st.theme==='dark'?'dark':'light';document.documentElement.classList.toggle('big',!!st.big)}
theme();

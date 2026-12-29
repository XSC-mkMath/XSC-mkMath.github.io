const $=x=>document.querySelector(x),all=x=>[...document.querySelectorAll(x)]
const key='mk.study.saves.1'
let marks=new Set(),persistent=true;const setHash=h=>{try{history.replaceState(null,'',h)}catch{}}
function read(){try{marks=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{persistent=false}}
read()
function update(){for(let b of all('[data-save]')){let on=marks.has(b.dataset.save);b.setAttribute('aria-pressed',on);b.title=on?'取消收藏':'收藏考点'}}
update()
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-save]');if(!b)return
 const id=b.dataset.save
 if(marks.has(id))marks.delete(id);else marks.add(id)
 try{localStorage.setItem(key,JSON.stringify([...marks]))}catch{persistent=false}
 update();if($('#catalog'))render()
 if(!persistent)alert('当前浏览器禁止本地存储，收藏只在本页临时保留。')
})
if($('.home')){
 const rows=all('.lessonrow'),catalog=$('#catalog'),search=$('input'),level=$('#level'),{names,weeks}=JSON.parse($('#planData').textContent)
 const original=[...catalog.children].map(x=>[x.querySelector('h2').outerHTML,[...x.querySelectorAll('.lessonrow')]])
 let mode='all',group=0
 const clean=s=>s.replace(/\s/g,'').toLowerCase()
 window.render=function(){
 const terms=search.value.trim().toLowerCase().split(/\s+/)
 const matches=r=>(!group||+r.dataset.g===group)&&(mode!=='saved'||marks.has(r.dataset.no))&&(!level.value||r.querySelector('.tags').textContent.includes(level.value))&&terms.every(q=>/^\d+\.\d+$/.test(q)?r.dataset.no===q:clean(r.dataset.search).includes(q))
 let count=0
 catalog.replaceChildren()
 const sections=mode==='plan'?weeks.map((ids,i)=>['<h2><em>'+(i===20?'选学':'第 '+(i+1)+' 周')+'</em>'+names[i]+'</h2>',ids.map(id=>rows[id-1])]):original
 sections.forEach(([heading,items],i)=>{
 const filtered=items.filter(matches);if(!filtered.length)return
 const b=document.createElement('section');b.className='block';if(mode==='plan')b.id='week-'+(i+1)
 b.innerHTML=heading;b.append(...filtered);catalog.append(b);count+=filtered.length
 })
 $('#title').textContent=mode==='plan'?'20 周学习计划':mode==='saved'?'我的收藏':$('[data-filter="'+group+'"]').firstChild.textContent
 $('#notice').textContent=(mode==='saved'?'点击书签图标收藏或取消，记录保存在当前浏览器。 ':mode==='plan'?'按周学习，附录可选。 ':'')+count+' 个考点'
 $('#empty').hidden=!!count
 $('#filter').hidden=mode==='plan';$('#weeklist').hidden=mode!=='plan'
 all('[data-mode]').forEach(b=>b.setAttribute('aria-current',b.dataset.mode===mode?'page':'false'))
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.filter===group))
 }
 function route(scroll=true){
 let h=location.hash.slice(1)
 mode=h.startsWith('week-')||h==='plan'?'plan':h==='saved'?'saved':'all'
 group=/^g-[1-6]$/.test(h)?+h.slice(2):0
 search.value=h.startsWith('topic-')?h.slice(6):'';level.value='';render()
 if(scroll&&h)(document.getElementById(h)||$('.hub')).scrollIntoView()
 }
 window.addEventListener('hashchange',()=>route())
 window.addEventListener('pageshow',()=>{read();update();render()})
 window.addEventListener('storage',()=>{read();update();render()})
 all('[data-mode],#weeklist a').forEach(b=>b.onclick=()=>{if(location.hash===b.hash)route()})
 all('[data-filter]').forEach(b=>b.onclick=()=>{
 group=+b.dataset.filter
 if(mode==='all')setHash('#g-'+group)
 render();$('.hub').scrollIntoView()
 })
 search.oninput=()=>{if(mode!=='all'||group){mode='all';group=0;setHash('#all')} render()}
 $('form').onsubmit=e=>{e.preventDefault();render();$('.hub').scrollIntoView()}
 level.onchange=()=>{render();$('.hub').scrollIntoView()}
 $('#reset').onclick=()=>{setHash('#all');route()}
 route()
}else{
 if(location.protocol==='file:'&&$('.top .mark')){const m=$('.top .mark');m.outerHTML='<a class="localmark" href="../index.html#topic-'+m.dataset.save+'">回目录收藏</a>'}const details=all('details'),expand=$('#expand')
 const sync=()=>expand.textContent=details.every(x=>x.open)?'收起答案':'展开答案'
 expand.onclick=()=>{const open=details.some(d=>!d.open);details.forEach(x=>x.open=open);sync()}
 details.forEach(d=>d.ontoggle=sync)
 let closed=[]
 window.onbeforeprint=()=>{closed=details.filter(d=>!d.open);closed.forEach(d=>d.open=true)}
 window.onafterprint=()=>closed.forEach(d=>d.open=false)
}



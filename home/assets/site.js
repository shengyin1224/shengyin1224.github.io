const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const modal=$('dialog'),detail=$('#detail')
modal.onclick=e=>{if(e.target===modal)modal.close()}
function filter(t){
  all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===t))
  all('article').forEach(el=>el.hidden=t!=='All'&&el.dataset.topic!==t)
  $('sup').textContent=String(all('article:not([hidden])').length).padStart(2,'0')
}
all('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter))
all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{if($(a.hash)?.hidden)filter('All')}))
all('[data-fig]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.fig,[name,caption,num]=figures[id]
  detail.innerHTML='<h3>'+name+'</h3><img src="assets/'+id+'.png" alt="'+caption+'"><a href="'+(id==='sigma'?'https://arxiv.org/pdf/2612.18396':'https://arxiv.org/pdf/'+num)+'">'+caption+' · PDF ↗</a>'
  modal.showModal()
})
all('[data-cite]').forEach(b=>b.onclick=()=>{
  detail.innerHTML='<h3>BibTeX</h3><pre></pre><button class="copy">Copy citation</button>'
  const pre=$('pre')
  pre.textContent=b.closest('article').querySelector('template').content.textContent
  modal.showModal()
  $('.copy').onclick=async e=>{
    try{await navigator.clipboard.writeText(pre.textContent);e.target.textContent='Copied ✓'}
    catch{window.getSelection().selectAllChildren(pre);e.target.textContent='Selected · Ctrl+C'}
  }
})

all('.film').forEach(group=>{
 const videos=[...group.querySelectorAll('video')],toggle=group.querySelector('.toggle')
 let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches
 function update(){
   const paused=videos.every(v=>v.paused)
   toggle.textContent=paused?'▶':'Ⅱ'
   toggle.setAttribute('aria-label',paused?'Play demo':'Pause demo')
 }
 function setPlay(enabled){videos.forEach(v=>{if(enabled)v.play().catch(update);else v.pause()})}
 videos.forEach(v=>{v.onplay=v.onpause=update})
 toggle.onclick=()=>{stopped=videos.some(v=>!v.paused);setPlay(!stopped)}
 new IntersectionObserver(([entry])=>setPlay(entry.isIntersecting&&!stopped)).observe(group)
})
let current=0
function move(step){
 const slides=all('.slide')
 current=(current+step+slides.length)%slides.length
 slides.forEach((el,i)=>el.hidden=i!==current)
 $('#num').textContent='0'+(current+1)+' / 08'
}
if($('#next')){
 $('#next').onclick=()=>move(1)
 $('#prev').onclick=()=>move(-1)
 window.addEventListener('keydown',e=>{if(!modal.open&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)})
}

const legacySections = {
  'cai-2024-ethical':'lens','liu-2021-trap':'trap','xu-2024-dynamic':'dyn',
  'zhao-2023-malicious':'made',publications:'work',research:'work'
}
function followLegacySection(){
  const id=legacySections[location.hash.slice(1)]
  if(typeof id==='string'){
    filter('All')
    document.getElementById(id).scrollIntoView({behavior:'instant'})
  }
}
window.addEventListener('load',followLegacySection)
window.addEventListener('hashchange',followLegacySection)


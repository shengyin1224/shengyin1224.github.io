const knot = document.querySelector('#knot'), wave = document.querySelector('#wave')
const play = document.querySelector('#play'), {sin,cos,PI} = Math
function setup(canvas) {
  const ratio = Math.min(devicePixelRatio,2)
  canvas.width = canvas.clientWidth*ratio
  canvas.height = canvas.clientHeight*ratio
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width/600,canvas.height/484)
  return ctx
}
let ctx, phase=0, turn=0, tilt=0, drag=null
function draw(){
  ctx.clearRect(0,0,600,484)
  ctx.save();ctx.translate(300,221);ctx.scale(.805,.805);ctx.translate(-300,-230)
  const points=[]
  const a=.46+.24*sin(phase)+tilt, b=turn+.18*cos(phase), s=sin(a),c=cos(a)
  for(let j=0;j<440;j++){
    const t=2*PI*j/440, r=153+57*cos(3*t+phase*.32)
    const x=r*cos(2*t+b), y=r*sin(2*t+b), z=92*sin(3*t+phase*.32)
    points.push([300+x,230+c*y-s*z,z*c+y*s])
  }
  const rings=points.map(([x,y,z],j)=>{
    const [u,v,w]=points[(j+1)%points.length]
    return {x,y,z,angle:Math.atan2(v-y,u-x),aspect:Math.abs(w-z)/Math.hypot(u-x,v-y,w-z)}
  }).sort((p,q)=>p.z-q.z)
  for(const {x,y,z,angle,aspect} of rings){
    const radius=56+z*.053
    ctx.beginPath()
    ctx.ellipse(x,y,Math.max(.2,radius*aspect),radius,angle,0,PI*2)
    ctx.fillStyle='rgba(231,246,227,.13)'
    ctx.fill()
    ctx.lineWidth=1.05
    ctx.strokeStyle='hsl('+(162+z*.044)+' 80% '+(26+z*.055)+'% / .85)'
    ctx.stroke()
  }
  ctx.restore()
}
function waves(){
  const g=setup(wave), mobile=wave.clientWidth<600
  const grad=g.createLinearGradient(0,0,600,0)
  grad.addColorStop(0,'#062e29');grad.addColorStop(.65,'#075747');grad.addColorStop(1,'#09352b')
  g.fillStyle=grad;g.fillRect(0,0,600,484)
  for(let j=0;j<100;j++){
    const t=j/99
    g.beginPath()
    for(let i=0;i<=600;i+=2){
      const x=i/600
      const y=240+165*sin(x*8+t*2.5)+88*cos(x*15-t*2)+180*(t-.5)
      g.lineTo(i,y)
    }
    g.strokeStyle='rgba(173,255,183,'+(.25+.6*t)+')'
    g.lineWidth=.69; g.stroke()
  }
  const shade=g.createLinearGradient(0,0,600,0)
  shade.addColorStop(0,'#052f29');shade.addColorStop(mobile?.4:.26,'#052f29f5');shade.addColorStop(mobile?.97:.65,'#052f2900')
  g.fillStyle=shade;g.fillRect(0,0,600,484)
}
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches, visible=true, last=0
function label(){play.textContent=paused?'▶':'Ⅱ';play.setAttribute('aria-label',paused?'Play motion':'Pause motion')}
function animate(now){
  if(!paused && visible && drag===null && now-last>42){phase+=Math.min(now-last,70)*.00038;last=now;draw()}
  requestAnimationFrame(animate)
}
play.onclick=()=>{paused=!paused;label()}
knot.onpointerdown=e=>{drag=[e.clientX,e.clientY,turn,tilt];knot.setPointerCapture(e.pointerId)}
knot.onpointermove=e=>{if(drag){turn=drag[2]+(e.clientX-drag[0])*.009;tilt=drag[3]+(e.clientY-drag[1])*.008;draw()}}
knot.onlostpointercapture=()=>drag=null
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(knot)
function resize(){ctx=setup(knot);draw();waves()}
window.addEventListener('resize',resize)
resize();label();requestAnimationFrame(animate)

// Only public metadata is requested. Never ship credentials in the page.
const project = document.querySelector('.sigma a')
if (location.protocol === 'https:') {
  fetch('https://api.github.com/repos' + new URL(project.href).pathname, {
    credentials:'omit', referrerPolicy:'no-referrer'
  }).then(response=>response.ok ? response.json() : null).then(repo=>{
    if(repo && repo.private===false){
      document.querySelector('.sigma small').lastChild.textContent=' Featured project'
    }
  }).catch(()=>{})
}

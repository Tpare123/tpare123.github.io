const root = document.documentElement
const theme = document.querySelector('.theme')
const modeGroup = document.querySelector('.modes')
const modes = [...modeGroup.querySelectorAll('button')]
const pic = document.querySelector('picture')
const canvas = document.querySelector('canvas')
const clock = document.querySelector('.time')
const sample = new Image()
const dark = () => root.dataset.theme === 'dark'

function save(key,value) {
  try { localStorage.setItem(key,value) } catch {}
}
function tick() {
  const now = new Date(Date.now()+8*3600000)
  const hour = now.getUTCHours(), minute = now.getUTCMinutes()
  clock.style.setProperty('--hour', (30*hour+minute/2)+'deg')
  clock.style.setProperty('--minute', minute*6+'deg')
  clock.querySelector('time').textContent = now.toISOString().slice(11,19)
}
tick()
clock.hidden = false
setInterval(tick,1000)

// Use a tiny embedded sample so Canvas also works when opening index.html offline.
const buffer = document.createElement('canvas')
const pixels = buffer.getContext('2d',{willReadFrequently:true})
const out = canvas.getContext('2d')
let current = 0
function paint(mode) {
  const n = mode === 1 ? 52 : 110
  buffer.width = buffer.height = n
  pixels.drawImage(sample,0,0,n,n)
  const rgba = pixels.getImageData(0,0,n,n).data
  const chars = ' .-+*X#%@'
  const step = mode === 1 ? 16 : 12
  canvas.width = canvas.height = n*step
  out.textBaseline = 'middle'
  out.textAlign = 'center'
  out.font = 'bold 15px Consolas,monospace'
  for(let i=0; i<n*n; i++){
    const [r,g,b,a]=rgba.subarray(i*4,i*4+4)
    if(a<120) continue
    const x=(i%n)*step, y=Math.floor(i/n)*step
    if(mode===1){
      const quantize=v=>Math.round(v/32)*32
      out.fillStyle='rgb('+[r,g,b].map(quantize).join(',')+')'
      out.fillRect(x,y,step,step)
    }else{
      const blue=b-r>35, red=r-g>55
      out.fillStyle=blue ? (dark()?'#7999ff':'#163de0') :
        red ? (dark()?'#ff685d':'#ed241c') : (dark()?'#eeeefa':'#151520')
      const brightness=(r*.3+g*.5+b*.2)/255
      out.fillText(chars[Math.round((1-brightness)*(chars.length-1))],x+6,y+6)
    }
  }
}
function selectMode(mode) {
  if(mode) paint(mode)
  current=mode
  pic.style.opacity=mode ? '0':'1'
  canvas.hidden=!mode
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)))
}
modes.forEach((button,i)=>button.addEventListener('click',()=>{
  selectMode(i)
  save('avatar',String(i))
}))
sample.onload=()=>{
  let initial=0
  try { initial=Number(localStorage.getItem('avatar')) } catch {}
  if(initial===1 || initial===2) selectMode(initial)
  modeGroup.hidden=false
}
sample.src=window.avatarSample
theme.hidden=false
theme.setAttribute('aria-pressed',String(dark()))
theme.addEventListener('click',()=>{
  root.dataset.theme=dark()?'light':'dark'
  theme.setAttribute('aria-pressed',String(dark()))
  save('theme',root.dataset.theme)
  if(current===2) paint(current)
})

const figure=document.querySelector('figure')
const motion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
function reset(){
  for(const key of ['--dx','--dy','--turn']) figure.style.removeProperty(key)
}
motion.addEventListener('change',reset)
figure.addEventListener('pointerleave',reset)
figure.addEventListener('pointermove',event=>{
  if(!motion.matches || event.pointerType!=='mouse') return
  const box=figure.getBoundingClientRect()
  const x=(event.clientX-box.left)/box.width-.5, y=(event.clientY-box.top)/box.height-.5
  figure.style.setProperty('--dx',18*x+'px')
  figure.style.setProperty('--dy',15*y+'px')
  figure.style.setProperty('--turn',8*x+'deg')
})
const links=document.querySelectorAll('nav a')
const about=document.querySelector('#about')
function syncNavigation(){
  const active=about.getBoundingClientRect().top<innerHeight*.55 ? 1:0
  links.forEach((link,i)=>i===active ? link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
}
addEventListener('scroll',syncNavigation,{passive:true})
addEventListener('resize',syncNavigation)
syncNavigation()
const lang=document.querySelector('.lang')
const languagePath=location.protocol==='file:' ? lang.href : new URL('./',lang.href).href
function syncLanguage(){
  lang.href=languagePath+(location.hash==='#about'?'#about':'')
}
addEventListener('hashchange',syncLanguage)
syncLanguage()

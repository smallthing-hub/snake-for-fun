const field=byId('field'),canvas=byId('game'),g=canvas.getContext('2d')
const step=20,dirs=[[1,0],[0,1],[-1,0],[0,-1]]
const keys={ArrowRight:0,ArrowDown:1,ArrowLeft:2,ArrowUp:3,d:0,s:1,a:2,w:3}
const panel=byId('panel'),play=byId('play'),pause=byId('pause'),sound=byId('audio')
let cols,rows,snake,direction,buffer,food,state,score,tall,board
let timer=0,last=0,ateAt=-1000,flash,muted=false,ctx,best=0
try {
  best=Number(localStorage.getItem('chestnutHigh'))||0
  muted=localStorage.getItem('chestnutMute')==='1'
}catch{}
function audioReady(){
  if(muted)return
  try{
    ctx??=new AudioContext()
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
}
function notes(freqs,duration=.075){
  if(!ctx||muted)return
  freqs.forEach((pitch,i)=>{
    const o=ctx.createOscillator(),vol=ctx.createGain(),start=ctx.currentTime+i*duration
    o.type='square';o.frequency.value=pitch
    vol.gain.setValueAtTime(.035,start)
    vol.gain.exponentialRampToValueAtTime(.0001,start+duration*1.65)
    o.connect(vol);vol.connect(ctx.destination)
    o.start(start);o.stop(start+duration*1.7)
  })
}
function updateSound(){
  iconArt('audio',!muted)
  sound.title=sound.ariaLabel=muted?'打开音效':'关闭音效'
}
function makeBoard(){
  board=document.createElement('canvas')
  board.width=canvas.width=cols*step
  board.height=canvas.height=rows*step
  const b=board.getContext('2d')
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    rect(b,(x+y)%2?'#412331':'#472736',x*step,y*step,step,step)
    if((x*73+y*19)%17===0){
      rect(b,'#562f39',x*step+6,y*step+10,2,2)
      rect(b,'#562f39',x*step+10,y*step+8,3,1)
    }
  }
  for(let i=0;i<5;i++)b.strokeStyle='#1a0c1f28',b.strokeRect(i+.5,i+.5,canvas.width-1-2*i,canvas.height-1-2*i)
}
function setLayout(){
  tall=innerWidth/innerHeight<.8
  document.body.classList.toggle('tall',tall)
  cols=tall?16:24
  rows=tall?16:14
  frame(tall)
  makeBoard()
}
function reset(){
  setLayout()
  const x=cols/2,y=tall?6:5
  snake=[[x,y],[x-1,y],[x-2,y],[x-3,y],[x-4,y],[x-4,y+1],[x-4,y+2],[x-5,y+2],[x-6,y+2]]
  food=[x+4,y]
  buffer=[];direction=0;score=0;timer=0;ateAt=-1000
  numberArt('score',score)
  numberArt('best',best)
  change('ready')
}
function change(next){
  state=next
  const ready=next==='ready',playing=next==='playing',paused=next==='paused'
  panel.hidden=playing;panel.classList.toggle('ready',ready)
  pause.disabled=!(playing||paused)
  pause.title=pause.ariaLabel=paused?'继续':'暂停'
  iconArt('pause',paused)
  if(!playing){
    play.querySelector('span').textContent=ready?'开始游戏':paused?'继续游戏':'再来一局'
    buttonArt(!ready&&!paused)
    byId('message').textContent=ready?'':paused?'已暂停':next==='won'?'收集完成！':'游戏结束'
    if(!ready&&!paused){
      const label=document.createElement('small')
      label.textContent='吃到了 '+score+' 颗栗子'
      byId('message').append(label)
    }
  }
  draw(performance.now())
}
function start(){
  audioReady()
  if(state==='playing')return
  if(state==='over'||state==='won')reset()
  notes(state==='paused'?[660]:[392,523,659])
  last=performance.now()
  change('playing')
}
function toggle(){
  if(state==='playing')change('paused')
  else start()
}
function turn(d){
  if(state==='ready')start()
  if(state!=='playing'||buffer.length>=2)return
  const prev=buffer.at(-1)??direction
  if(d%2!==prev%2)buffer.push(d)
}
function spawn(){
  const occupied=new Set(snake.map(([x,y])=>y*cols+x))
  let n=Math.floor(Math.random()*(cols*rows-snake.length))
  for(let i=0;i<cols*rows;i++){
    if(!occupied.has(i)&&n--===0)return [i%cols,Math.floor(i/cols)]
  }
}
function move(t){
  direction=buffer.shift()??direction
  const [dx,dy]=dirs[direction]
  const x=snake[0][0]+dx,y=snake[0][1]+dy
  const eat=x===food[0]&&y===food[1]
  // The last cell is free on this tick unless the snake grows.
  if(x<0||x>=cols||y<0||y>=rows||snake.some(([a,b],i)=>(eat||i<snake.length-1)&&a===x&&b===y)){
    notes([330,247,196,123],.115);change('over')
    return
  }
  snake.unshift([x,y])
  if(!eat){snake.pop();return}
  flash=food;ateAt=t
  score++
  numberArt('score',score)
  if(score>best){
    best=score;numberArt('best',best)
    try{localStorage.setItem('chestnutHigh',String(best))}catch{}
  }
  food=spawn()
  if(!food){
    notes([392,523,659,784,1046],.15);change('won')
  }else notes([784,1046,1318],.055)
}
function drawBody() {
  // Join each colour band across all bends before painting the next one.
  const layers=[['#251120',10,0,2],['#1c2519',10,0,0],['#45842c',9,0,0],
    ['#ffe55a',8,0,0],['#78bd21',8,0,-1],['#b1e535',7,-1,-2]]
  for(const [color,r,ox,oy] of layers){
    for(let i=snake.length-1;i>0;i--){
      const [a,b]=snake[i],x=a*step+10+ox,y=b*step+10+oy
      const dx=snake[i-1][0]-a,dy=snake[i-1][1]-b
      const tail=i===snake.length-1
      for(let j=0;j<step;j+=4){
        const radius=tail?r-Math.max(0,5-j/3|0):r
        bevel(g,color,x+dx*j-radius,y+dy*j-radius,radius*2,radius*2,Math.floor(radius*.36))
      }
    }
  }
  for(let i=1;i<snake.length-1;i++){
    const [a,b]=snake[i],x=a*step+10,y=b*step+10
    const top=snake[i+1][1]>=b&&snake[i-1][1]>=b
    if(top)rect(g,'#e9ff79',x-6,y-8,9,2)
    else rect(g,'#e9ff79',x-7,y-5,2,9)
    bevel(g,'#83c52b',x-3,y-3,6,5,1)
    rect(g,'#83c52b',x+3,y+2,3,2)
  }
}
function face(x,y,t){
  g.save();g.translate(x,y)
  if(direction===2)g.scale(-1,1)
  if(direction===1||direction===3)g.rotate(direction===1?Math.PI/2:-Math.PI/2)
  const flick=t%2200<1550?6:3
  rect(g,'#f24552',10,3,flick+1,2)
  rect(g,'#ff6570',11+flick,2,2,1)
  rect(g,'#ff6570',11+flick,5,2,1)
  bevel(g,'#201022',-11,-11,24,24,5)
  bevel(g,'#1a2318',-10,-12,22,24,4)
  bevel(g,'#5f9e18',-10,-10,22,21,4)
  bevel(g,'#b1e535',-10,-10,22,18,4)
  rect(g,'#d8f54f',-7,-9,15,3)
  rect(g,'#f5fc89',-6,-10,12,2)
  rect(g,'#f5fc89',-8,-8,4,2)
  bevel(g,'#fff38b',-7,4,18,6,2)
  rect(g,'#edc147',-4,9,12,1)
  for(let ex of [-5,5]){
    if(t%3700>3540){
      rect(g,'#25201b',ex,-2,5,2)
    }else{
      bevel(g,'#fffdda',ex-1,-6,6,8)
      bevel(g,'#271523',ex,-5,5,7)
      rect(g,'white',ex+1,-5,2,2)
    }
    rect(g,'#ff9362',ex-2,2,4,2)
  }
  if(t-ateAt<240)bevel(g,'#602033',1,4,5,4)
  else{
    rect(g,'#4c3117',1,4,1,1)
    rect(g,'#4c3117',2,5,4,1)
    rect(g,'#4c3117',6,4,1,1)
  }
  g.restore()
}
function draw(t) {
  g.drawImage(board,0,0)
  if(food){
    const x=food[0]*step+10,y=food[1]*step+10
    bevel(g,'#281423',x-9,y+6,18,5,2)
    g.save()
    g.translate(x,y+(Math.sin(t*.004)>0?0:-1))
    g.imageSmoothingEnabled=false
    g.scale(1.5,1.5)
    chestnut(g,-9,-9)
    g.restore()
    sparkle(g,x+12,y-11)
    if(t%1500<1000)sparkle(g,x-13,y-6)
    rect(g,'#ffb033',x+10,y+7,2,2)
  }
  drawBody()
  face(snake[0][0]*step+10,snake[0][1]*step+10,t)
  const age=t-ateAt
  if(age<420&&flash){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,r=10+age*.055
      rect(g,i%2?'#ff9f34':'#fff16b',Math.round(flash[0]*20+10+r*Math.cos(a)),Math.round(flash[1]*20+10+r*Math.sin(a)),age<250?3:1,age<250?3:1)
    }
  }
}
let painted=0
function loop(t){
  let changed=false
  if(state==='playing'){
    timer+=Math.max(0,Math.min(250,t-last))
    const speed=Math.max(86,205-score*5)
    while(timer>=speed&&state==='playing'){
      timer-=speed;move(t);changed=true
    }
  }
  last=t
  if(changed||((state==='ready'||state==='playing')&&t-painted>65)){draw(t);painted=t}
  requestAnimationFrame(loop)
}
play.onclick=start
pause.onclick=toggle
sound.onclick=()=>{
  muted=!muted
  try{localStorage.setItem('chestnutMute',muted?'1':'0')}catch{}
  updateSound();audioReady();notes([523,784])
}
byId('restart').onclick=()=>{reset();start()}
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const k=e.key.length===1?e.key.toLowerCase():e.key
  if(k in keys){e.preventDefault();if(!e.repeat)turn(keys[k]);return}
  if(e.repeat)return
  if(k===' '||k==='p'){e.preventDefault();toggle()}
  else if(k==='r'){reset();start()}
  else if(k==='Enter'&&e.target===document.body)start()
  else if(k==='Escape'&&state==='playing')change('paused')
})
document.querySelectorAll('[data-key]').forEach(b=>{
  b.onpointerdown=e=>{e.preventDefault();turn(keys[b.dataset.key])}
  b.onclick=e=>{if(e.detail===0)turn(keys[b.dataset.key])}
})
let origin=null
field.addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return
  field.setPointerCapture(e.pointerId)
  origin=[e.clientX,e.clientY]
})
field.addEventListener('pointermove',e=>{
  if(!origin)return
  const dx=e.clientX-origin[0],dy=e.clientY-origin[1]
  if(Math.max(Math.abs(dx),Math.abs(dy))<14)return
  turn(Math.abs(dx)>Math.abs(dy)?dx>0?0:2:dy>0?1:3)
  origin=[e.clientX,e.clientY]
})
field.onlostpointercapture=()=>origin=null
window.addEventListener('blur',()=>{if(state==='playing')change('paused')})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')change('paused')})
window.addEventListener('resize',()=>{if(state==='ready'&&tall!==(innerWidth/innerHeight<.8))reset()})
titleArt()
chestnut(byId('nut').getContext('2d'))
trophy(byId('cup').getContext('2d'))
updateSound()
reset()
requestAnimationFrame(loop)

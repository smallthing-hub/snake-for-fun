// Preview cards and the live board share the same pixel renderer.
const skins=[
  {id:'lime',name:'青柠团子',story:'秋林里的第一位栗子猎手',tone:'#506239',
    base:'#b1e535',edge:'#78bd21',shadow:'#45842c',light:'#e9ff79',belly:'#fff38b',spot:'#83c52b'},
  {id:'sakura',name:'樱花奶糖',story:'每走一步，留下一颗小爱心',tone:'#98455f',
    base:'#ff93b1',edge:'#df5081',shadow:'#a13858',light:'#ffdee8',belly:'#fff2cc',spot:'#fff3f4',
    dx:-13,colors:{r:'#be325e',p:'#ff6981',w:'#fff4f4',y:'#ffd644',g:'#83d64b'},
    hat:['....rrr.....','..rrpwwr..gg','rrwppppr.gg.','rwppyyprrr..','rppyyyyppwr.','.rppyypppr..','..rpprppr...','..rrr.rr....']},
  {id:'mint',name:'薄荷猫猫',story:'悄悄竖起耳朵，听栗子落地',tone:'#22626d',
    base:'#5fe9da',edge:'#2fbbb9',shadow:'#227099',light:'#c1fff2',belly:'#fffae3',spot:'#259eac',
    dx:-11,colors:{k:'#212038',b:'#53d9ca',p:'#ff8fa9'},
    hat:['.kk...............kk.','.kbk.............kbk.','.kbbk...........kbbk.','.kbpbk.........kbpbk.','.kbppbk.......kbppbk.','.kbpppbk.....kbpppbk.','.kbbbbbbk...kbbbbbbk.']},
  {id:'honey',name:'蜂蜜松饼',story:'戴着小触角，循着甜味出发',tone:'#8f5225',
    base:'#ffcc36',edge:'#ef8920',shadow:'#9a441b',light:'#fff29a',belly:'#fff3a7',spot:'#703126',
    dx:-10,colors:{k:'#421d29',y:'#ffd638'},
    hat:['.kkk............kkk.','kyyyk..........kyyyk','kyyyk..........kyyyk','.kkk............kkk.','...kk..........kk...','....kk........kk....','.....kk......kk.....','......kk....kk......']},
  {id:'star',name:'星夜魔法师',story:'把夜空里的星星缝在斗篷上',tone:'#513f86',
    base:'#b298ff',edge:'#8563e6',shadow:'#563696',light:'#efd9ff',belly:'#f7e5ff',spot:'#7549c9',
    dx:-14,colors:{k:'#281837',p:'#6236bf',b:'#9a70ff',y:'#ffd839',w:'#fffbb2'},
    hat:['...kkkkkk..........','..kbbbpppk.........','..kkkbbpppk........','....kbbppppk.......','....kbppwyppk......','...kbbpywyypk......','...kbpppwypppk.....','..kyyyyyyyyyyk.....','kkbbbbbbbbbbbbbkkk.','kppppppppppppppppk.','.kkkkkkkkkkkkkkkk..']},
  {id:'panda',name:'芝麻熊猫',story:'顶着两颗芝麻丸子去野餐',tone:'#526178',
    base:'#f3ede0',edge:'#bbc0ce',shadow:'#657095',light:'#ffffff',belly:'#fff6dd',spot:'#36334c',
    dx:-13,colors:{k:'#1a1524',b:'#40374e',w:'#766888'},
    hat:['..kkkkk.............kkkkk..','.kwwbbbk...........kwwbbbk.','kwbbbbbbk.........kwbbbbbbk','kbbbbbbbk.........kbbbbbbbk','kbbbbbbbk.........kbbbbbbbk','.kbbbbbk...........kbbbbbk.','..kkk.................kkk..']}
]
let activeSkin=skins[0]
try{
  activeSkin=skins.find(s=>s.id===localStorage.getItem('chestnutSkin'))||skins[0]
}catch{}

function paintSnake(g,snake,direction,t,ateAt,skin){
  drawBody(g,snake,skin)
  face(g,snake[0][0]*step+10,snake[0][1]*step+10,t,direction,ateAt,skin)
}
function drawBody(g,snake,skin) {
  // Join each colour band across all bends before painting the next one.
  const layers=[['#251120',10,0,2],['#1c2519',10,0,0],[skin.shadow,9,0,0],
    [skin.belly,8,0,0],[skin.edge,8,0,-1],[skin.base,7,-1,-2]]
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
    if(top)rect(g,skin.light,x-6,y-8,9,2)
    else rect(g,skin.light,x-7,y-5,2,9)
    if(skin.id==='honey'){
      if(snake[i+1][0]!==a)rect(g,skin.spot,x-3,y-9,6,16)
      else rect(g,skin.spot,x-8,y-3,16,6)
    }else if(skin.id==='star'){
      sparkle(g,x,y-1)
    }else if(skin.id==='sakura'){
      sprite(g,['.ww.ww.','wwwwwww','wwwwwww','.wwwww.','..www..','...w...'],{w:skin.light},x-4,y-4)
    }else{
      bevel(g,skin.spot,x-3,y-3,6,5,1)
      rect(g,skin.spot,x+3,y+2,3,2)
    }
  }
}
function face(g,x,y,t,direction,ateAt,skin){
  g.save();g.translate(x,y)
  if(direction===2)g.scale(-1,1)
  if(direction===1||direction===3)g.rotate(direction===1?Math.PI/2:-Math.PI/2)
  const flick=t%2200<1550?6:3
  rect(g,'#f24552',10,3,flick+1,2)
  rect(g,'#ff6570',11+flick,2,2,1)
  rect(g,'#ff6570',11+flick,5,2,1)
  bevel(g,'#201022',-11,-11,24,24,5)
  bevel(g,'#1a2318',-10,-12,22,24,4)
  bevel(g,skin.shadow,-10,-10,22,21,4)
  bevel(g,skin.base,-10,-10,22,18,4)
  rect(g,skin.base,-7,-9,15,3)
  rect(g,skin.light,-6,-10,12,2)
  rect(g,skin.light,-8,-8,4,2)
  bevel(g,skin.belly,-7,4,18,6,2)
  rect(g,skin.edge,-4,9,12,1)
  if(skin.hat)sprite(g,skin.hat,skin.colors,skin.dx,-9-skin.hat.length)
  for(let ex of [-5,5]){
    if(skin.id==='panda')bevel(g,skin.spot,ex-2,-7,8,10,2)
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

function setupGallery(){
  const dialog=byId('gallery'),trigger=byId('skinButton'),wear=byId('wear')
  const icon=trigger.querySelector('canvas').getContext('2d')
  let choice=activeSkin
  function drawIcon(){
    icon.clearRect(0,0,36,30)
    face(icon,15,17,0,0,-1000,activeSkin)
  }
  function select(skin){
    choice=skin
    cards.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(skins[i]===choice))
      button.classList.toggle('active',skins[i]===activeSkin)
      button.ariaLabel=skins[i].name+(skins[i]===activeSkin?'，使用中':'')
    })
    byId('skinName').textContent=choice.name
    byId('skinStory').textContent=choice.story
    wear.textContent=choice===activeSkin?'返回游戏':'换上皮肤'
  }
  const cards=skins.map((skin,i)=>{
    const card=document.createElement('button'),preview=document.createElement('canvas')
    preview.width=116;preview.height=52
    const p=preview.getContext('2d')
    bevel(p,'#1b0b214d',10,40,82,5,2)
    p.save()
    p.translate(3,20)
    paintSnake(p,[[4,0],[3,0],[2,0],[1,0],[0,0]],0,0,-1000,skin)
    p.restore()
    card.style.setProperty('--tone',skin.tone)
    card.append(preview,skin.name)
    card.onclick=()=>select(skin)
    card.onkeydown=e=>{
      const columns=getComputedStyle(card.parentElement).gridTemplateColumns.split(' ').length
      const offset={ArrowRight:1,ArrowLeft:-1,ArrowUp:-columns,ArrowDown:columns}[e.key]
      if(!offset)return
      e.preventDefault()
      const next=(i+offset+skins.length)%skins.length
      cards[next].focus()
      select(skins[next])
    }
    dialog.querySelector('.collection').append(card)
    return card
  })
  trigger.onclick=()=>{
    if(state==='playing')change('paused')
    select(activeSkin)
    dialog.showModal()
    cards[skins.indexOf(activeSkin)].focus({focusVisible:false})
  }
  byId('closeBook').onclick=()=>dialog.close()
  wear.onclick=()=>{
    activeSkin=choice
    try{localStorage.setItem('chestnutSkin',activeSkin.id)}catch{}
    drawIcon()
    draw(performance.now())
    dialog.close()
  }
  drawIcon()
}

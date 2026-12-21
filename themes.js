const themes=[
  {id:'autumn',name:'枫林晚照',tiles:['#412331','#472736','#562f39'],sky:'#ff9562',hill:'#b03f26'},
  {id:'spring',name:'樱花溪谷',tiles:['#47253f','#502c47','#603953'],sky:'#ffd2de',hill:'#e64f84'},
  {id:'summer',name:'晴空海岸',tiles:['#123448','#163a51','#204960'],sky:'#79eaff',hill:'#1291b6'},
  {id:'winter',name:'极光雪原',tiles:['#22203d','#292646','#35335a'],sky:'#324581',hill:'#706acf'}
]
let selectedTheme=themes[0]
try{
  selectedTheme=themes.find(item=>item.id===localStorage.getItem('chestnutTheme'))||themes[0]
}catch{}

function setupThemes(){
  const dialog=byId('themes'),apply=byId('applyTheme'),trigger=byId('themeButton')
  let index=themes.indexOf(selectedTheme),origin=null
  const pages=themes.map((theme,i)=>{
    const dot=document.createElement('button')
    dot.ariaLabel=theme.name
    dot.onclick=()=>preview(i)
    byId('themePages').append(dot)
    return dot
  })
  function icon(){
    const ctx=trigger.querySelector('canvas').getContext('2d')
    sprite(ctx,[
      '.################.',
      '#ssssssssssssssss#',
      '#sssssssssssyyyss#',
      '#ssssssssssyyyyys#',
      '#sssssmmsssyyyyys#',
      '#ssssmwwmsssyyyss#',
      '#sssmwwwwmsssssss#',
      '#ssmmwmwwmmssmmss#',
      '#smmmmmwmmmmmwwms#',
      '#mmmmmmmmmmmmmmwm#',
      '#mmmmmmmmmmmmmmmm#',
      '#bbbbbbbbbbbbbbbb#',
      '#bbwwwwbbbbbbbbbb#',
      '#bbbbbbbbbbwwwbbb#',
      '.################.'
    ],{'#':'#34182b',s:selectedTheme.sky,m:selectedTheme.hill,y:'#ffed77',w:'#fffbda',b:'#50c8db'})
  }
  function preview(n){
    index=(n+themes.length)%themes.length
    const theme=themes[index]
    landscape.show(theme.id)
    byId('sceneName').textContent=theme.name
    byId('themeCount').textContent=[index+1,themes.length].map(n=>String(n).padStart(2,'0')).join(' / ')
    pages.forEach((page,i)=>page.setAttribute('aria-current',String(i===index)))
    apply.textContent=theme===selectedTheme?'返回游戏':'使用主题'
  }
  function close(){
    landscape.show(selectedTheme.id)
    dialog.close()
  }
  trigger.onclick=()=>{
    if(state==='playing')change('paused')
    preview(themes.indexOf(selectedTheme))
    dialog.showModal()
    apply.focus({focusVisible:false})
  }
  byId('backToBoard').onclick=close
  dialog.oncancel=e=>{e.preventDefault();close()}
  apply.onclick=()=>{
    selectedTheme=themes[index]
    try{localStorage.setItem('chestnutTheme',selectedTheme.id)}catch{}
    icon()
    makeBoard()
    draw(performance.now())
    close()
  }
  byId('previousTheme').onclick=()=>preview(index-1)
  byId('nextTheme').onclick=()=>preview(index+1)
  dialog.onkeydown=e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
    e.preventDefault()
    preview(index+(e.key==='ArrowRight'?1:-1))
  }
  dialog.onpointerdown=e=>{
    if(e.target.closest('button'))return
    dialog.setPointerCapture(e.pointerId)
    origin=[e.clientX,e.clientY]
  }
  dialog.onpointerup=e=>{
    if(!origin)return
    const dx=e.clientX-origin[0],dy=e.clientY-origin[1]
    if(Math.abs(dx)>Math.max(36,Math.abs(dy)))preview(index+Math.sign(-dx))
    origin=null
  }
  dialog.onlostpointercapture=()=>origin=null
  icon()
  landscape.show(selectedTheme.id)
}

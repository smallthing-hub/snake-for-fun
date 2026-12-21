// The avatar is independent of the skin worn in the game.
function setupProfile(){
  const trigger=byId('profileButton'),dialog=byId('profile')
  const form=byId('profileForm'),input=byId('nickname'),view=byId('profileView')
  const pageSize=3
  let draft,page=0

  function avatar(canvas,id){
    const skin=skins.find(s=>s.id===id)||skins[0]
    const ctx=canvas.getContext('2d')
    ctx.clearRect(0,0,40,40)
    face(ctx,17,skin.hat?23:20,0,0,-1000,skin)
    canvas.style.setProperty('--tone',skin.tone)
  }
  function badge(){
    avatar(trigger.querySelector('canvas'),records.profile().avatar)
  }
  function portrait(player){
    avatar(byId('playerAvatar'),player.avatar)
    byId('playerName').textContent=player.name
    byId('playerCaption').textContent=form.hidden?'本地玩家':'头像预览'
    for(const button of byId('avatarList').children){
      button.setAttribute('aria-pressed',String(button.dataset.id===player.avatar))
    }
  }
  for(const skin of skins){
    const button=document.createElement('button')
    button.type='button'
    button.title=button.ariaLabel=skin.name
    button.dataset.id=skin.id
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=40
    avatar(canvas,skin.id)
    button.append(canvas)
    button.onclick=()=>{
      draft.avatar=skin.id
      portrait(draft)
    }
    byId('avatarList').append(button)
  }

  const pad=value=>String(value).padStart(2,'0')
  function gameRow(run){
    const row=document.createElement('li')
    const date=new Date(run.time)
    const when=document.createElement('time')
    when.textContent=pad(date.getMonth()+1)+'/'+pad(date.getDate())+' '+pad(date.getHours())+':'+pad(date.getMinutes())
    when.title=date.toLocaleString('zh-CN')
    const icon=document.createElement('canvas')
    icon.width=icon.height=40
    avatar(icon,run.skin)
    icon.title=skins.find(s=>s.id===run.skin).name
    const scene=document.createElement('span')
    scene.textContent=themes.find(t=>t.id===run.theme).name
    const grid=document.createElement('small')
    grid.textContent=run.cols+'×'+run.rows
    const points=document.createElement('strong')
    points.textContent=(run.result==='won'?'通关 ':'')+run.score+' 分'
    row.append(icon,scene,grid,when,points)
    return row
  }
  function history(){
    const runs=records.recent(),count=Math.ceil(runs.length/pageSize)
    byId('noGames').hidden=runs.length!==0
    byId('historyPages').hidden=count<=1
    byId('olderBack').disabled=page===0
    byId('olderNext').disabled=page>=count-1
    byId('historyCount').textContent=(page+1)+' / '+count
    const start=page*pageSize
    byId('recentGames').replaceChildren(...runs.slice(start,start+pageSize).map(gameRow))
  }
  byId('olderBack').onclick=()=>{page--;history()}
  byId('olderNext').onclick=()=>{page++;history()}

  function overview(){
    form.hidden=true
    view.hidden=false
    byId('profileHeading').textContent='个人主页'
    byId('editProfile').hidden=false
    portrait(records.profile())
    const stats=records.stats()
    byId('playerBest').textContent=Math.max(stats.best,best)
    byId('playerTotal').textContent=stats.total
    byId('playerGames').textContent=stats.games
    history()
    badge()
  }
  function editPreview(){
    const name=input.value.trim()
    const chars=Array.from(name)
    const length=chars.length
    const error=records.nameError(name)
    input.setCustomValidity(error)
    byId('nicknameCount').textContent=error||length+' / 12'
    byId('saveProfile').disabled=!!error
    draft.name=error?records.profile().name:name
    portrait(draft)
  }
  input.oninput=editPreview
  byId('editProfile').onclick=()=>{
    draft=records.profile()
    input.value=draft.name
    form.hidden=false
    view.hidden=true
    byId('profileHeading').textContent='编辑资料'
    byId('editProfile').hidden=true
    editPreview()
    input.focus()
    input.select()
  }
  function leaveEdit(){
    overview()
    byId('editProfile').focus()
  }
  byId('cancelProfile').onclick=leaveEdit
  form.onsubmit=event=>{
    event.preventDefault()
    records.saveProfile(input.value,draft.avatar)
    leaveEdit()
  }
  dialog.oncancel=event=>{
    if(!form.hidden){
      event.preventDefault()
      leaveEdit()
    }
  }
  trigger.onclick=()=>{
    if(state==='playing')change('paused')
    const landscape=byId('landscape')
    const ctx=byId('profileScene').getContext('2d')
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(landscape,0,landscape.height*.34,landscape.width,landscape.height*.38,0,0,210,40)
    page=0
    overview()
    dialog.showModal()
  }
  byId('closeProfile').onclick=()=>dialog.close()
  window.addEventListener('storage',badge)

  trophy(byId('playerHigh').getContext('2d'))
  chestnut(byId('playerNut').getContext('2d'))
  sprite(byId('playerPad').getContext('2d'),[
    '...####...####....',
    '..#wwww###wwww#...',
    '.#wwwwwwwwwwwww#..',
    '.#wwbwwwwwwrwww#..',
    '#wwbbbwwwwrwwyw#..',
    '#wwwbwwwwwwwywwww#',
    '#wwwwwwwwwwwwwwww#',
    '#wssssssssssssssw#',
    '#ssss########ssss#',
    '#sss#........#sss#',
    '.###..........###.'
  ],{'#':'#280e1b',w:'#fff1b9',b:'#512237',r:'#e24233',y:'#efb026',s:'#c27857'},0,4)
  const ctx=byId('noGames').querySelector('canvas').getContext('2d')
  chestnut(ctx,13,6)
  chestnut(ctx,34,6)
  chestnut(ctx,23,0)
  sparkle(ctx,7,10)
  sparkle(ctx,57,7)
  badge()
}

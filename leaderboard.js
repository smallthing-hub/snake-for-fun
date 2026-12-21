// Show completed runs only. HUD best is independent and may include unfinished games.
const leaderboard=(()=>{
  const pageSize=5
  const dialog=byId('ranks'),pager=byId('rankPager'),empty=byId('rankEmpty')
  const name=byId('rankName'),hint=byId('rankHint')
  const tip='1–12 个字符，保存后在下次结算时生效'
  let today=false,width=0,page=0,latest=null

  function podium(g,x,y){
    for(const [left,height,color,light] of [[0,8,'#94a6d9','#e6edff'],[14,6,'#d96f45','#ffc987'],[7,13,'#ffa522','#fff6af']]){
      bevel(g,ink,x+left,y-height,10,height)
      rect(g,color,x+left+1,y-height+1,8,height-2)
      rect(g,light,x+left+1,y-height+1,8,2)
    }
    sparkle(g,x+12,y-15)
  }
  function result(run){
    latest=run
    const top=records.top()
    const index=top.findIndex(r=>r.time===run.time)
    const title=index<0?'本机排行榜':index===0&&run.score>(top[1]?.score??0)
      ?'✦ 总榜新纪录！':'本局总榜第 '+(index+1)+' 名'
    byId('viewRank').textContent=title+'   ›'
  }
  function addCell(row,value){
    const cell=row.insertCell()
    cell.textContent=value
    return cell
  }
  function addRow(run,place){
    const tr=byId('rankRows').insertRow()
    const isCurrent=latest?.time===run.time&&(state==='over'||state==='won')
    if(isCurrent)tr.classList.add('this-run')
    const badge=document.createElement('strong')
    badge.textContent=place
    if(place<=3)badge.className='medal place-'+place
    addCell(tr,'').append(badge)
    const player=document.createElement('div')
    player.className='rank-identity'
    addCell(tr,'').append(player)
    const skin=skins.find(s=>s.id===run.skin)
    const faceIcon=document.createElement('canvas')
    faceIcon.width=36;faceIcon.height=36
    face(faceIcon.getContext('2d'),15,22,0,0,-1000,skin)
    const identity=document.createElement('div')
    const nickname=document.createElement('bdi')
    nickname.textContent=run.name
    nickname.title=run.name
    const caption=document.createElement('small')
    caption.textContent=(isCurrent?'本局 · ':'')+skin.name
    identity.append(nickname,caption)
    player.append(faceIcon,identity)
    addCell(tr,run.cols+'×'+run.rows)
    const date=new Date(run.time)
    const two=n=>String(n).padStart(2,'0')
    const dateCell=addCell(tr,two(date.getMonth()+1)+'/'+two(date.getDate()))
    dateCell.title=date.toLocaleString('zh-CN')
    const time=document.createElement('small')
    time.textContent=two(date.getHours())+':'+two(date.getMinutes())
    dateCell.append(time)
    const score=document.createElement('strong')
    score.textContent=run.score
    addCell(tr,'').append(score)
  }
  function update(){
    for(const b of dialog.querySelectorAll('[data-period]')){
      b.setAttribute('aria-pressed',String(today===(b.dataset.period==='today')))
    }
    for(const b of dialog.querySelectorAll('[data-cols]')){
      b.setAttribute('aria-pressed',String(width===Number(b.dataset.cols)))
    }
    const list=records.top({today,cols:width})
    const pages=Math.ceil(list.length/pageSize)
    page=Math.max(0,Math.min(page,pages-1))
    byId('rankRows').replaceChildren()
    const start=page*pageSize
    list.slice(start,start+pageSize).forEach((run,i)=>addRow(run,start+i+1))
    pager.hidden=pages<=1
    byId('rankPage').textContent=(page+1)+' / '+pages
    byId('rankPrev').disabled=page===0
    byId('rankNext').disabled=page===pages-1
    empty.hidden=list.length>0
    if(!list.length){
      const filtered=today||width
      empty.querySelector('strong').textContent=filtered?'暂无符合条件的对局':'等你来上榜'
      empty.querySelector('span').textContent=filtered?'试试其他时间或棋盘尺寸':'完成一局，这里就会留下你的成绩'
      byId('rankAction').textContent=filtered?'查看总榜':state==='paused'?'继续游戏':'开始游戏'
    }
  }
  function resetFilters(){
    today=false;width=0;page=0
    update()
  }
  function open(){
    if(state==='playing')change('paused')
    resetFilters()
    if(latest&&(state==='over'||state==='won')){
      const rank=records.top().findIndex(r=>r.time===latest.time)
      if(rank>=pageSize){page=1;update()}
    }
    name.value=records.profile().name
    name.setCustomValidity('')
    hint.textContent=tip
    dialog.showModal()
    dialog.scrollTop=0
  }
  function setup(){
    podium(byId('ranksButton').querySelector('canvas').getContext('2d'),0,18)
    trophy(byId('rankCup').getContext('2d'))
    const picture=empty.querySelector('canvas').getContext('2d')
    podium(picture,17,35)
    sparkle(picture,7,16)
    sparkle(picture,51,11)
    chestnut(picture,20,0)
    byId('ranksButton').onclick=byId('bestButton').onclick=byId('viewRank').onclick=open
    byId('closeRanks').onclick=()=>dialog.close()
    byId('rankAction').onclick=()=>{
      if(today||width){resetFilters();return}
      dialog.close()
      start()
    }
    for(const b of dialog.querySelectorAll('[data-period]')){
      b.onclick=()=>{today=b.dataset.period==='today';page=0;update()}
    }
    for(const b of dialog.querySelectorAll('[data-cols]')){
      b.onclick=()=>{width=Number(b.dataset.cols);page=0;update()}
    }
    byId('rankPrev').onclick=()=>{page--;update()}
    byId('rankNext').onclick=()=>{page++;update()}
    name.oninput=()=>{name.setCustomValidity('');hint.textContent=tip}
    byId('rankPlayer').onsubmit=e=>{
      e.preventDefault()
      const value=name.value.trim()
      const error=records.nameError(value)
      if(error){
        name.setCustomValidity(error)
        name.reportValidity()
        return
      }
      name.value=records.saveProfile(value,records.profile().avatar).name
      hint.textContent='昵称已保存，历史成绩保留原名'
      name.blur()
    }
  }
  return {setup,result}
})()

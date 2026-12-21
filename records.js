// One local player per browser storage area. Completed runs retain the name
// and avatar used at the time, even when the player later edits the profile.
const records=(()=>{
  const key='chestnutRecords.v1'
  const count=n=>Number.isSafeInteger(n)&&n>=0
  function nameError(value){
    const name=value.trim()
    if(!/[^\s\p{Cf}\p{Cc}\p{M}]/u.test(name))return '请输入昵称'
    return Array.from(name).length>12?'最多 12 个字符':''
  }
  const skinId=id=>skins.some(s=>s.id===id)?id:skins[0].id
  const themeId=id=>themes.some(t=>t.id===id)?id:themes[0].id
  const cleanName=value=>typeof value==='string'
    ?Array.from(value.replace(/[\u0000-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,12).join('').trim()
    :''
  const player=data=>({name:cleanName(data?.name)||'栗子玩家',avatar:skinId(data?.avatar)})
  const ranked=(a,b)=>b.score-a.score||a.time-b.time
  const isToday=(run,day)=>new Date(run.time).toDateString()===day
  const empty=()=>({player:player(),games:0,total:0,best:0,recent:[],leaders:[]})
  let data=empty(),volatile=false

  function readRuns(list){
    if(!Array.isArray(list))return []
    return list.filter(r=>r&&count(r.score)&&count(r.time)&&
      ((r.cols===16&&r.rows===16)||(r.cols===24&&r.rows===14))&&
      r.score<=r.cols*r.rows-9&&(r.result==='over'||r.result==='won')
    ).map(r=>({...player(r),skin:skinId(r.skin),theme:themeId(r.theme),
      score:r.score,time:r.time,cols:r.cols,rows:r.rows,result:r.result}))
  }
  function load(){
    if(volatile)return
    try{
      const raw=JSON.parse(localStorage.getItem(key)||'null')
      const next=empty()
      if(raw){
        next.player=player(raw.player)
        for(const field of ['games','total','best'])if(count(raw[field]))next[field]=raw[field]
        next.recent=readRuns(raw.recent).slice(0,10)
        next.leaders=readRuns(raw.leaders).sort(ranked)
      }
      data=next
    }catch{
      // Keep the session usable if access is blocked or saved JSON is invalid.
    }
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data))}
    catch{volatile=true}
  }
  load()
  window.addEventListener('storage',event=>{
    if(event.key===key||event.key===null)load()
  })
  function profile(){return {...data.player}}
  function saveProfile(name,avatar){
    load()
    data.player=player({name:cleanName(name)||data.player.name,avatar:avatar??data.player.avatar})
    save()
    return profile()
  }
  function stats(){
    const {games,total,best}=data
    return {games,total,best}
  }
  function recent(){return data.recent.map(run=>({...run}))}
  function top({today=false,cols=0}={}){
    const day=new Date().toDateString()
    return data.leaders.filter(run=>(!cols||run.cols===cols)&&(!today||isToday(run,day)))
      .slice(0,10).map(run=>({...run}))
  }
  function finish(score,skin,theme,cols,rows,result){
    load()
    const run={...profile(),score,skin,theme,cols,rows,result,time:Date.now()}
    data.games++
    data.total+=score
    data.best=Math.max(data.best,score)
    data.recent=[run,...data.recent.slice(0,9)]

    // The combined top ten is a subset of the two grid-specific lists.
    // Retain at most 40 qualifying runs plus the ten most recent ones.
    const day=new Date(run.time).toDateString()
    const ordered=[...data.leaders,run].sort(ranked)
    const keep=new Set()
    for(const width of [16,24]){
      const board=ordered.filter(entry=>entry.cols===width)
      for(const entry of board.slice(0,10))keep.add(entry)
      for(const entry of board.filter(r=>isToday(r,day)).slice(0,10))keep.add(entry)
    }
    data.leaders=ordered.filter(entry=>keep.has(entry))
    save()
    return {...run}
  }
  return {profile,saveProfile,nameError,stats,recent,top,finish}
})()

const byId = id => document.getElementById(id)
function rect(g,color,x,y,w,h) {
  g.fillStyle=color
  g.fillRect(x,y,w,h)
}
function bevel(g,c,x,y,w,h,n=1) {
  rect(g,c,x+n,y,w-n*2,h)
  rect(g,c,x,y+n,w,h-2*n)
}
function sprite(g,rows,colors,x=0,y=0) {
  rows.forEach((row,j)=>[...row].forEach((k,i)=>{
    if(colors[k])rect(g,colors[k],x+i,y+j,1,1)
  }))
}
const ink='#301426'
function chestnut(g,x=0,y=0){
  sprite(g,[
    '........##........',
    '.......#y#........',
    '......#yoo##......',
    '.....#yfoorr#.....',
    '....#yfooorrr#....',
    '...#yfoooorrrr#...',
    '..#yfwwooorrrrb#..',
    '..#fwwfooorrrrb#..',
    '.#yfwfoooorrrrbb#.',
    '.#fffoooorrrrbbb#.',
    '.#oooorrrrrrbbbb#.',
    '.#orroorrbbbbbyy#.',
    '.#byyyyyyyyyyyds#.',
    '..#ywyyydyyydds#..',
    '...#sdyddyddss#...',
    '....##ssssss##....',
    '......######......',
    '..................'
  ],{'#':'#260f1a',y:'#ffcb64',o:'#dd521a',f:'#ff8830',r:'#a52a11',b:'#691829',w:'#fff8c9',s:'#b85524',d:'#f89434'},x,y)
}
function trophy(g){
  sprite(g,[
    '..................',
    '...############...',
    '...#wwwwwwwwww#...',
    '.###ywwyyyyyyo###.',
    '#yyy#wyffffyo#yyy#',
    '#y#y#wyffyfyo#y#o#',
    '#f#o#fyfffyyo#o#o#',
    '.#yo#fyyyyyyo#oo#.',
    '..#oo#fyyyyo#oo#..',
    '...###ofyyoo###...',
    '......#ooo#.......',
    '.......#yf#.......',
    '.......#yf#.......',
    '.....##yyyy##.....',
    '....#ooffffoo#....',
    '....#byyyyyyb#....',
    '....##########....',
    '..................'
  ],{'#':'#2a1017',w:'#fffcd4',y:'#ffe357',f:'#ffaf14',o:'#ca5e12',b:'#83321c'})
}
function sparkle(g,x,y,c='#ffde54') {
  rect(g,c,x,y-3,1,7)
  rect(g,c,x-2,y,5,1)
  rect(g,'#fff8b0',x-1,y-1,3,3)
}
function titleArt(){
  const g=byId('title').getContext('2d')
  // Hand-lettered 19 pixel glyphs.
  const glyphs=[
    [[0,0,19,2],[5,2,3,2],[11,2,3,2],[1,3,17,2],[1,5,3,4],[5,5,3,4],[11,5,3,4],[15,5,3,4],[1,8,17,2],
     [8,10,3,9],[0,11,19,2],[5,13,3,2],[3,14,3,3],[0,16,4,3],[11,13,3,2],[13,14,3,3],[15,16,4,3]],
    [[1,0,17,3],[14,3,4,1],[12,4,4,1],[10,5,4,1],[8,6,4,2],[0,8,19,3],[8,11,4,7],[5,16,6,3]],
    [[7,0,5,2],[5,1,4,2],[10,1,4,2],[3,2,4,2],[12,2,4,2],[0,3,5,2],[14,3,5,2],[8,3,3,2],
     [3,6,13,2],[11,8,4,1],[10,9,3,1],[2,10,15,2],[2,12,3,4],[14,12,3,4],[8,13,3,3],[6,15,4,2],[10,15,3,2],[3,16,4,2],[12,16,4,2],[0,17,5,2],[14,17,5,2]],
    [[0,2,7,14],[10,0,3,3],[9,2,3,3],[8,4,3,2],[11,2,8,3],[9,7,9,3],[13,10,4,1],[12,11,4,1],[11,12,4,1],[10,13,4,1],[9,14,4,3],[10,16,8,3],[16,14,3,4]],
    [[3,0,3,19],[0,3,9,2],[0,5,2,7],[7,5,2,7],[0,10,9,2],[0,16,8,2],[7,14,2,5],
     [13,0,3,3],[10,2,9,3],[10,5,2,2],[17,5,2,2],[11,7,3,11],[16,8,3,3],[14,10,3,2],[12,16,7,3],[17,14,2,3]]
  ]
  function letters(dx,dy,color){
    glyphs.forEach((parts,i)=>{
      for(const [x,y,a,b] of parts)rect(g,color,19+i*22+x+dx,2+y+dy,a,b)
    })
  }
  for(let j=-2;j<=4;j++)for(let i=-2;i<=2;i++)if(Math.abs(i)+Math.abs(j-1)<=4)letters(i,j,'#41172a')
  letters(0,2,'#bf4619')
  letters(0,1,'#ed8224')
  let fill=g.createLinearGradient(0,2,0,21)
  ;[[0,'#fffde3'],[.47,'#fff2ac'],[.48,'#ffe079'],[1,'#ffc341']].forEach(([s,c])=>fill.addColorStop(s,c))
  letters(0,0,fill)
  // Cut out the centre of 口.
  rect(g,'#41172a',88,7,2,8)
  for(let x of [7,137])sparkle(g,x,12)
  for(let x of [12,132])rect(g,'#fffbc8',x,5,2,2)
}
const digits=['11111100011000110001100011000111111','00100011000010000100001000010011111','11111000010000111111100001000011111','11111000010000101111000010000111111','10001100011000111111000010000100001','11111100001000011111000010000111111','11111100001000011111100011000111111','11111000010001000100010000100001000','11111100011000111111100011000111111','11111100011000111111000010000111111']
function numberArt(id,value){
  const c=byId(id),g=c.getContext('2d')
  c.setAttribute('aria-label',String(value))
  g.clearRect(0,0,25,9)
  ;[...String(value).padStart(3,'0')].forEach((n,i)=>{
    for(let p=0;p<35;p++)if(digits[n][p]==='1'){
      const x=i*8+p%5,y=Math.floor(p/5)
      rect(g,'#260e1e',x,y+1,2,2)
      rect(g,y<4?'#fff0a1':'#ffce57',x,y,2,2)
    }
  })
}
function iconArt(id,on) {
  const g=byId(id).firstElementChild.getContext('2d'),c='#ffebac'
  bevel(g,ink,0,0,16,16,2)
  bevel(g,'#853b28',1,1,14,13)
  bevel(g,'#b86132',1,1,14,11)
  rect(g,'#ffa445',2,1,12,1)
  if(id==='audio'){
    rect(g,c,3,6,3,4)
    rect(g,c,5,5,2,6)
    rect(g,c,6,4,2,8)
    if(on){
      rect(g,c,9,6,1,4)
      rect(g,c,11,5,1,1)
      rect(g,c,12,6,1,4)
      rect(g,c,11,10,1,1)
    }else for(let i=0;i<4;i++){
      rect(g,c,9+i,6+i,1,1);rect(g,c,9+i,9-i,1,1)
    }
  }else if(on){
    for(let i=0;i<5;i++)rect(g,c,6+i,4+i,1,9-2*i)
  }else{
    rect(g,c,5,4,2,8);rect(g,c,9,4,2,8)
  }
}
function buttonArt(replay) {
  const g=byId('playArt').getContext('2d')
  bevel(g,'#210e19',0,1,94,27,3)
  bevel(g,'#702517',1,0,92,26,2)
  bevel(g,'#e96913',2,1,90,24,2)
  bevel(g,'#ffb21e',2,1,90,21,2)
  bevel(g,'#ffcf36',3,1,88,17)
  rect(g,'#fff192',4,1,86,2)
  rect(g,'#fff6a8',3,3,2,5)
  rect(g,'#ffdc65',4,20,86,1)
  if(replay){
    sprite(g,['..#####..','.#######.','##.....##','##.....##','##....###','##...####','.##......','..#####..'],{'#':'#542112'},11,9)
  }else{
    for(let i=0;i<8;i++)rect(g,'#542112',12+i,7+Math.floor(i*.7),1,11-Math.floor(i*.7)*2)
  }
}
function frame(tall,compact) {
  const canvas=byId('wood'),g=canvas.getContext('2d')
  const top=compact?41:30,h=top+(tall?308:180)+8
  canvas.width=320;canvas.height=h
  bevel(g,'#240f1d',0,0,320,h,4)
  bevel(g,'#74301f',2,2,316,h-4,2)
  bevel(g,'#bd5a28',2,2,316,h-6,2)
  rect(g,'#ffb954',4,2,312,1)
  rect(g,'#ed8632',3,3,314,1)
  rect(g,'#ff9935',2,4,1,h-10)
  rect(g,'#e47c2c',317,4,1,h-10)
  rect(g,'#f58c30',4,h-5,312,1)
  for(let x=13;x<304;x+=17){
    rect(g,'#91371f',x,h-4,8,1)
    rect(g,'#fa9737',x+7,4,6,1)
  }
  for(let i=12;i<h-12;i+=25) {
    rect(g,'#8c3723',3,i,1,12);rect(g,'#ffa335',316,i+4,1,9)
  }
  rect(g,'#3a1420',5,5,310,h-12)
  rect(g,'#612724',6,6,308,top-9)
  rect(g,'#773124',6,6,308,2)
  rect(g,'#4c1b1e',6,top-5,308,2)
  rect(g,'#b05526',5,top-2,310,1)
  for(let i=0;i<56;i++)rect(g,i%2?'#4d1b203d':'#bb573222',7+(i*123)%287,8+(i*47)%(top-14),3+(i*7)%18,1)
  for(let x of [2,312])for(let y of [2,h-9]){
    bevel(g,'#571821',x,y,6,6)
    bevel(g,'#ffa626',x+1,y+1,4,4)
    rect(g,'#fff09a',x+1,y+1,3,1)
    rect(g,'#9d4123',x+2,y+3,2,1)
  }
}

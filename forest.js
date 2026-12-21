// Paint the landscape once per viewport change, on a low resolution pixel grid.
const landscape = (() => {
  let current='autumn',painted=false
  const scene = document.getElementById('landscape'), wind = document.getElementById('wind')
  const g = scene.getContext('2d'), air = wind.getContext('2d')
  let w,h,seed,leaves
  function rand(n=1) {
    seed = (Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296*n
  }
  function box(x,y,a,b,c) {
    g.fillStyle=c
    g.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))
  }
  function oval(x,y,a,b,c) {
    for(let j=-b;j<=b;j++){
      let dx=Math.round(a*Math.sqrt(1-j*j/(b*b)))
      box(x-dx,y+j,dx*2+1,1,c)
    }
  }
  function gradient(top,bottom,colors) {
    const grad=g.createLinearGradient(0,top,0,bottom)
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
    box(0,top,w,bottom-top,grad)
  }
  function cloud(x,y,size,shade,light) {
    for(let i=0;i<11;i++){
      const r=2+Math.floor(rand(size/7))
      oval(x+rand(size)-size/2,y-r*.6,r*2,r,shade)
    }
    box(x-size*.63,y,size*1.26,4,shade)
    for(let i=0;i<7;i++)box(x-size*.7+rand(size),y+2+rand(6),rand(size*.5)+2,1,light)
    box(x-size*.6,y+3,size*1.18,1,light)
  }
  function hills(y,amp,color,highlight,phase) {
    let drift=0
    for(let x=0;x<w;x++){
      drift=drift*.87+rand(2.2)-1.1
      const j=Math.round(y+amp*(Math.sin(x*.038+phase)+.34*Math.sin(x*.093-phase)) +drift)
      box(x,j,1,196-j,color)
      if(Math.cos(x*.038+phase)<-.2)box(x,j,1,rand(2)+2+Math.sin(x*.13)*2,highlight)
    }
  }
  function pine(x,base,s,c) {
    box(x-1,base-s,2,s,c)
    for(let j=3;j<s*.91;j++){
      let a=Math.max(0,Math.round(j*.23*(.68+.32*Math.sin(j*41/s))+rand(2)-1))
      box(x-a,base-s+j,a*2+1,1,c)
    }
  }
  // Small stepped clusters, illuminated from above.
  function crown(x,y,r,pal) {
    for(let i=0;i<15;i++){
      const angle=rand(Math.PI*2), d=rand(r*.8)
      oval(x+Math.cos(angle)*d,y+Math.sin(angle)*d*.72,Math.round(r*.54),Math.round(r*.38),pal[0])
    }
    for(let j=0;j<3;j++){
      const count=Math.round(r*r/4)
      for(let i=0;i<count;i++){
        let a=rand(6.28),d=Math.sqrt(rand())*r*(1-.14*j)
        const xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d*.66-j*r*.19
        const l=rand(5)+1
        box(xx,yy,l,2,pal[j+1])
        box(xx+1,yy-1,l*.65,1,pal[j+1])
        if(rand()<.3)box(xx-2,yy+2,2,1,pal[j+1])
      }
    }
  }
  const gold=['#842637','#ce4020','#f47716','#ffc130']
  const rust=['#471c32','#882138','#bd3023','#ee551d']
  const dark=['#291629','#45172e','#701e33','#a72e2a']
  function branch(x,y,a,b,r,c) {
    const n=Math.max(Math.abs(a-x),Math.abs(b-y))
    for(let i=0;i<=n;i++){
      const t=i/n, size=Math.round(r*(1-t*.78))
      box(x+(a-x)*t-size,y+(b-y)*t-size,size*2+1,size*2+1,c)
    }
  }
  function tree(edge,side) {
    const wood='#321529',lit='#6e2230'
    branch(1,277,16,118,22,wood)
    branch(15,139,1,-4,14,wood)
    branch(14,148,30,98,9,wood)
    branch(29,99,76,64,6,wood)
    branch(41,89,47,51,5,wood)
    branch(26,110,33,97,2,lit)
    let fork=Math.min(edge*.44,54),fy=side?135:155
    branch(14,fy+10,fork,fy,5,wood)
    branch(fork,fy,fork+11,fy-13,3,wood)
    branch(fork+7,fy-8,fork+20,fy-10,2,wood)
    branch(fork,fy,fork+18,fy-3,2,wood)
    branch(fork+17,fy-3,fork+23,fy-7,1,wood)
    branch(fork-8,fy+2,fork-5,fy-14,3,wood)
    for(let i=0;i<14;i++) {
      const y=rand(115)+139
      box(20+rand(5)-.045*(y-135),y,rand(2),rand(28),lit)
    }
    for(let layer=0;layer<3;layer++){
      for(let i=0;i<10;i++){
        let x=rand(edge*.93),y=75-Math.pow(x/edge,1.5)*76+rand(30)-layer*31
        crown(x,y,14+Math.floor(rand(18)),[gold,rust,dark][layer])
      }
    }
    for(let i=0;i<4;i++)crown(rand(28),90+rand(38),12+rand(9),i<2?gold:rust)
    crown(fork+16,fy-15,10,gold)
    crown(fork+7,fy-12,8,rust)
    crown(fork+23,fy-8,6,side?rust:gold)
    for(let i=0;i<15;i++)box(fork+rand(31),fy+rand(13)-6,2,1,'#ef5619')
  }
  function mushroom(x,y,s) {
    const sprite=['...####...','..#RRrr#..','.#RwwRrR#.','#rRwwRRwr#','#rwRRRrwr#','.########.','...#bb#...','...#ww#...','..#wwbb#..','..######..']
    const p={'#':'#2b1427',R:'#ff5720',r:'#ba2421',w:'#ffebac',b:'#e28a49'}
    sprite.forEach((row,j)=>[...row].forEach((v,i)=>{
      if(p[v])box(x+i*s,y+(j-10)*s,s,s,p[v])
    }))
  }
  function bank(edge,side){
    for(let i=0;i<20;i++){
      let x=rand(edge),y=201+rand(9)
      pine(x,y,15+rand(69)*(1-x/edge),'#783043')
    }
    for(let i=0;i<13;i++){
      let x=rand(edge*.82)
      crown(x,190+rand(20),10+rand(10),i<6?gold:rust)
    }
    for(let i=0;i<8;i++)pine(rand(edge*.52),225,47+rand(67),'#421931')
    tree(edge,side)
    for(let i=0;i<13;i++)crown(rand(edge*.85),236+rand(18),14+rand(18),i<6?rust:dark)
  }
  // Keep the main scenery visible on both sides of the board and on narrow screens.
  function mirror(draw){
    for(let side=0;side<2;side++){
      g.save()
      if(side){g.translate(w,0);g.scale(-1,1)}
      draw(side)
      g.restore()
    }
  }
  function water(y,colors,shine,shadow){
    gradient(y,h,colors)
    for(let i=0;i<w*1.4;i++){
      box(rand(w),y+rand(h-y),1+rand(17),1,rand()<.5?shine:shadow)
    }
  }
  function spring(edge){
    const bark='#572c49',pink=['#a03d69','#e76689','#ff97af','#ffcccf']
    const rosy=['#802e65','#b64072','#ec6288','#ffa4b5']
    gradient(0,198,['#73c8ed','#ffdaee','#ffedca','#ffa6aa'])
    for(let i=0;i<10;i++)cloud(rand(w),30+rand(91),rand(32)+16,'#fff3e2','#fff9ed')
    oval(w*.68,91,24,24,'#fffcd8')
    hills(143,15,'#b08ab6','#dda3c3',1)
    hills(163,11,'#816ba2','#a37fae',4)
    // Distant roofs among the flowering hills.
    for(let i=0;i<w;i+=14){
      const y=166+rand(17)
      box(i,y,13,20,'#e8928d')
      for(let j=0;j<5;j++)box(i-j+1,y-5+j,10+2*j,2,'#694272')
      box(i+4,y+3,4,7,'#813956')
    }
    for(let i=0;i<w;i+=7)crown(i,192,6+rand(7),rand()<.5?pink:rosy)
    water(196,['#ffccd5','#8ad9e2','#3c8eb8','#442469'],'#fff7d871','#bf679644')
    const span=Math.round(w*.31)
    for(let x=-span;x<=span;x++){
      const height=Math.round(Math.pow(x/span,2)*22)
      const y=181+height
      box(w/2+x,y,1,5,'#903457')
      box(w/2+x,y,1,2,'#ffb196')
      box(w/2+x,y-8,1,2,'#d44955')
      if(x%10===0)box(w/2+x,y-10,2,11,'#b7314d')
      if(Math.abs(x)>span*.68)box(w/2+x,y+4,1,221-y,'#592749')
      if(rand()<.5)box(w/2+x,235-height+rand(5),5,1,'#c8495977')
    }
    mirror(side=>{
      // Banks at the ends of the footbridge.
      const bankWidth=w/2-span+8
      oval(0,218,Math.round(bankWidth+4),7,'#704166')
      oval(0,213,Math.round(bankWidth+1),8,'#4c815f')
      oval(0,210,Math.round(bankWidth),5,'#9dca65')
      for(let i=0;i<bankWidth/4;i++)crown(rand(bankWidth-6),201+rand(9),6+rand(6),i%2?pink:rosy)
      const reach=Math.min(edge*.85,w*.32,130)
      branch(-6,279,19,168,16,bark)
      branch(18,179,6,87,13,bark)
      branch(9,110,reach,51,8,bark)
      branch(19,175,reach*.75,144,6,bark)
      branch(reach*.72,145,reach*.83,123,3,bark)
      branch(12,174,4,243,2,'#ac5363')
      for(let i=0;i<18;i++)crown(rand(reach),125+rand(25),8+rand(9),i<6?rosy:pink)
      for(let i=0;i<46;i++){
        const x=rand(reach*1.6)
        crown(x,rand(85)-x*.35,12+rand(17),i%3===0?rosy:pink)
      }
      for(let i=0;i<14;i++)crown(rand(reach*.88),250+rand(16),12+rand(9),['#193552','#276365','#54a077','#b6db76'])
      for(let i=0;i<9;i++)crown(rand(reach*.65),263+rand(22),10+rand(12),rosy)
    })
    for(let x=0;x<w;x++){
      let y=286-24*Math.cos(x/w*6.28)+Math.sin(x*.09)*4
      box(x,y,1,70,'#342646')
      box(x,y-rand(5),1,rand(13),'#396062')
      box(x,y-rand(5),1,rand(6),'#8fc351')
      if(rand()<.15){
        box(x,y-9,1,8,'#74bd6a')
        oval(x,y-9,3,2,'#ff9aca')
        box(x-1,y-10,2,2,'#fff3a1')
      }
    }
  }
  function summer(edge){
    gradient(0,183,['#1c79d2','#44c8fa','#aff8ed','#fffdc2'])
    const sunX=Math.max(35,edge*.7)
    for(const [r,col] of [[38,'#fff8ad33'],[29,'#fff8ad55'],[22,'#fffbb4'],[19,'#fffede']])oval(sunX,82,r,r,col)
    for(let i=0;i<w/36;i++){
      const x=rand(w),y=35+rand(97)
      cloud(x,y,rand(42)+24,'#d8f6fe','#b3eefa')
      cloud(x-3,y-5,rand(30)+16,'#fffef0','#fffdf4')
    }
    for(let i=0;i<w/50;i++){
      const x=rand(w),y=42+rand(80)
      for(let j=-6;j<=6;j++)box(x+j,y-3*Math.sin(Math.abs(j)/3),1,1,'#325179')
    }
    hills(174,8,'#458eb7','#73c9d8',2)
    water(181,['#158ccd','#1fbbe0','#40e4df','#b1f3d0','#f4db92'],'#cffdf77c','#146fb43d')
    const island=Math.min(Math.max(49,edge*.85),w*.32)
    g.save();g.translate(Math.round(w-island),0)
    oval(0,187,44,12,'#215473')
    oval(-4,182,37,8,'#328970')
    oval(-2,178,32,5,'#71bb52')
    // Striped lighthouse with a brass lantern.
    for(let j=0;j<56;j++){
      const a=6+Math.floor(j/13)
      box(-a,123+j,a*2,1,j%24<12?'#fff9d9':'#ed5140')
      box(a-4,123+j,4,1,'#66355655')
    }
    for(let j=0;j<3;j++)box(-2,130+j*17,4,7,'#193350')
    box(-11,120,22,4,'#182849');box(-7,109,14,11,'#384368')
    box(-5,110,10,9,'#ffdf5b');box(-3,111,4,6,'#fff7bd')
    for(let i=0;i<8;i++)box(-i-2,101+i,i*2+4,2,'#c5353c')
    box(0,95,1,7,'#333754')
    g.restore()
    for(let x of [w*.32,w*.51,w*.59]){
      let y=200+rand(28)
      box(x,y-22,1,23,'#4c3150')
      for(let j=0;j<18;j++)box(x+1,y-21+j,1+j*.55,1,'#fffbe6')
      for(let j=0;j<12;j++)box(x-j*.6-1,y-15+j,1+j*.6,1,'#fb7952')
      box(x-10,y,24,3,'#563656')
      box(x-7,y+3,18,2,'#8c4035')
    }
    for(let x=0;x<w;x++){
      const y=260+Math.sin(x*.055)*4+9*Math.sin(x*.025)
      box(x,y-6,1,40,'#fffbda')
      box(x,y,1,94,'#f7d184')
      box(x,y+rand(10),1,3,'#fac07b')
      if(rand()<.4)box(x,y+rand(36),rand(3),1,'#d9894c')
    }
    mirror(side=>{
      const x0=Math.min(w*.12,edge*.29,52),y0=side?63:125
      for(let j=0;j<274-y0;j++){
        const x=x0-j*.31+Math.sin(j/40)*9
        box(x-6,y0+j,12+j*.035,1,'#502b43')
        box(x,y0+j,5,j%10===0?2:1,j%10<7?'#bb6841':'#813941')
      }
      for(let i=0;i<10;i++){
        const slope=i*.31-1.8,len=Math.min(1,w/350)*(39+rand(34))
        for(let j=0;j<len;j++){
          const x=x0+j*Math.cos(slope),y=y0+j*Math.sin(slope)+j*j*.009
          const size=Math.sin(Math.PI*j/len)*(j%6<2?6:11)
          box(x,y-size*.46,2,size+2,i%2?'#115965':'#147769')
          box(x,y-size*.46,2,2,i%2?'#249c67':'#70ca58')
        }
      }
      for(let i=0;i<11;i++)crown(rand(Math.min(96,w/4)),303+rand(18),17+rand(18),['#102448','#103f58','#167264','#44b459'])
    })
  }
  function winter(edge){
    gradient(0,197,['#100f3d','#20276d','#495aa6','#ff90b6'])
    for(let x=0;x<w;x++){
      const y=67+Math.sin(x*.035)*18+13*Math.sin(x*.017)
      const a=24+Math.sin(x*.039)*18+rand(10)
      for(let j=0;j<a;j++){
        g.globalAlpha=.55*(1-j/a)
        box(x,y-j,1,1,x<w*.55?'#45ffdd':'#99a1ff')
      }
    }
    g.globalAlpha=1
    for(let i=0;i<w*.5;i++){
      const x=rand(w),y=rand(144)
      box(x,y,1,1,'#edfaff')
      if(i%18===0){box(x-2,y,5,1,'#acdeff');box(x,y-2,1,5,'#fffbd7')}
    }
    const moonX=Math.max(34,edge*.66)
    for(let [r,c] of [[33,'#a1edff18'],[25,'#adfaff30'],[18,'#fffddd']])oval(moonX,93,r,r,c)
    for(let j=0;j<2;j++){
      for(let x=0;x<w;x++){
        const z=(x+45*j)%96,d=Math.abs(z-48)
        const y=107+j*30+d*1.12+Math.sin(x*.27)*2+rand(3)
        box(x,y,1,207-y,z>48?'#353470':'#686aaf')
        if(d<15+Math.sin(x*.6)*5)box(x,y,1,Math.max(1,20-d+rand(7)),z>48?'#968fd4':'#ffdcf1')
      }
    }
    for(let x=0;x<w;x+=3)pine(x,202,13+rand(35),'#29265d')
    water(201,['#be91eb','#6e83d3','#483a94','#25255e'],'#e8dbf873','#3b2c7e6b')
    for(let x=0;x<w;x++){
      const y=259+Math.sin(x*.029)*10+Math.sin(x*.009)*5
      box(x,y,1,90,'#e3e9ff')
      box(x,y+7,1,90,'#888ee2')
      box(x,284+Math.sin(x*.038)*12,1,70,'#393476')
    }
    function spruce(x,y,size){
      box(x-3,y-size,6,size,'#261e46')
      for(let j=0;j<6;j++){
        const t=y-size+j*size*.12,a=size*(.09+j*.026)
        for(let i=-a;i<=a;i++){
          const top=t+Math.abs(i)*1.35+rand(2)
          box(x+i,top,1,a*.63,'#12183c')
          box(x+i,top,1,a*.32,'#5651aa')
          box(x+i,top,1,a*.15+rand(2),'#c6e2ff')
        }
      }
    }
    mirror(side=>{
      for(let i=0;i<5;i++)spruce(rand(Math.min(edge,w*.18)),254+rand(10),48+rand(36))
      spruce(7,288,side?206:140)
    })
    const cx=Math.round(w*.5)
    oval(cx,263,62,9,'#dddafa')
    box(cx-32,222,64,40,'#482344')
    for(let i=0;i<5;i++)box(cx-32,230+i*7,64,2,'#703555')
    box(cx+13,192,9,20,'#502451')
    for(let j=0;j<26;j++){
      box(cx-17-j,202+j,34+j*2,1,'#392353')
      box(cx-15-j,198+j,30+j*2,2,j<20?'#e1e9ff':'#9793e1')
    }
    box(cx-6,238,12,24,'#241a39')
    for(let d of [-21,21]){
      box(cx+d-8,234,16,17,'#ff954a')
      for(let x of [-6,1])for(let y of [236,243])box(cx+d+x,y,5,6,'#fff193')
    }
    oval(cx,263,44,3,'#ffccdc')
    for(let x=0;x<w;x+=23)if(x<50||x>w-60)spruce(x,326,40+rand(42))
  }
  function paint(){
    painted=true
    seed=83152
    h=320
    w=Math.round(innerWidth/innerHeight*h)
    scene.width=wind.width=w
    scene.height=wind.height=h
    const edge=Math.max(w*.15,(w-300)/2),sunX=Math.round(edge*.68)
    const paintScene={autumn,summer,winter,spring}[current]
    paintScene(edge,sunX)
    leaves=Array.from({length:Math.ceil(w/(current==='winter'?6:18))},()=>[rand(w),rand(h),rand(6),rand(9)+8])
  }
  function autumn(edge,sunX){
    gradient(0,196,['#bd5366','#f88257','#ffb951','#ffdf75','#ff9947'])
    for(let i=0;i<50;i++)box(rand(w),rand(130),rand(36),1,'#ffd98644')
    for(let i=0;i<12;i++)cloud(rand(w),rand(60)+12,rand(45)+26,'#ff995c','#ffc06c')
    for(const [r,c] of [[52,'#ffdc572e'],[36,'#ffe66c4d'],[25,'#fff18c66'],[19,'#fff9af']])oval(sunX,111,r,r,c)
    for(let i=0;i<14;i++)cloud(rand(w),rand(46)+93,rand(60)+16,'#ffbe59','#ffea8a')
    box(sunX-35,117,28,1,'#fff4a4')
    hills(147,14,'#e97744','#fa9348',1.2)
    hills(162,11,'#bf4b41','#d96038',3.3)
    for(let x=0;x<w;x+=1+rand(5))pine(x,193,14+rand(14)+Math.sin(.042*x)*6,'#963448')
    for(let x=0;x<w;x+=rand(5)+2)pine(x,197,6+rand(14),'#732c42')
    gradient(195,280,['#ffbb53','#eb6350','#a3324c','#532137'])
    for(let i=0;i<w*1.1;i++){
      let y=rand(70)+195
      box(rand(w),y,rand(24),rand(2),rand()<.5?'#ffe37566':'#94324b55')
    }
    for(let i=0;i<100;i++){
      let y=195+rand(54)
      box(sunX+(rand()-.5)*(y-161)-8,y,rand(16),1,'#ffef8d')
    }
    for(let side=0;side<2;side++){
      g.save()
      if(side){g.translate(w,0);g.scale(-1,1)}
      bank(Math.min(170,edge),side)
      g.restore()
    }
    for(let x=0;x<w;x++){
      const d=Math.min(x,w-x)
      const base= Math.round(272-29*Math.max(0,1-d/(edge*1.6))+4*Math.sin(.06*x)+2*Math.sin(.1*x))
      box(x,base,1,99,'#29152a')
      box(x,base,1,rand(17)+4,'#621c30')
      box(x,base-rand(4),1,rand(8)+2,'#bc3825')
      box(x,base-rand(5),1,rand(4),'#f38924')
      for(let i=0;i<3;i++)box(x,base+rand(34),rand(6),rand(2),['#8b2330','#45152e','#29152a'][i])
    }
    for(let i=0;i<180;i++)box(rand(w),rand(43)+273,rand(4),1,rand()<.5?'#511b34':'#39162e')
    for(let side=0;side<2;side++){
      g.save()
      if(side){g.translate(w,0);g.scale(-1,1)}
      mushroom(edge*.39,262,2)
      mushroom(edge*.39+21,264,1)
      mushroom(edge*.85,284,1)
      for(let i=0;i<35;i++){
        let x=rand(edge*1.4),y=278+rand(53)
        for(let j=0;j<6;j++)branch(x,y,x+rand(24)-12,y-rand(16),2,['#41152d','#5e1a30','#170f22'][i%3])
        if(i%3===0)box(x,y-9,3,2,'#b93624')
      }
      g.restore()
    }
  }
  function drift(t) {
    if(!leaves)return
    air.clearRect(0,0,w,h)
    for(const [x,y,a,v] of leaves) {
      const dx=Math.round((x+Math.sin(t*.001+a)*9+t*.006)%w),dy=Math.round((y+t*.001*v)%h)
      if(current==='summer'){
        air.fillStyle='#fffde2cc'
        if(Math.sin(t*.004+a*9)>.6){
          const waveY=201+Math.floor(y%43)
          air.fillRect(dx-2,waveY,5,1)
          air.fillRect(dx,waveY-2,1,5)
        }
        continue
      }
      if(current==='winter'){
        air.fillStyle='#fffafa'
        const size=a>4?2:1
        air.fillRect(dx,dy,size,size)
        continue
      }
      if(current==='spring'){
        air.fillStyle='#ffd7ea'
        air.fillRect(dx,dy,3,2)
        air.fillStyle='#ff90ba'
        air.fillRect(dx+2,dy-1,2,2)
        continue
      }
      air.fillStyle=a>3?'#ffb321':'#f05216'
      air.fillRect(dx,dy,3,2)
      air.fillRect(dx+2,dy-1,2,2)
      air.fillStyle=a>3?'#ffeb73':'#ff9630'
      air.fillRect(dx+Math.round(Math.sin(t*.004+a)),dy+1,2,1)
    }
  }
  addEventListener('resize',paint)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>drift(performance.now()),65)
  return {show(id){
    if(painted&&id===current)return
    current=id
    paint()
  }}
})()

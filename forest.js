// Paint the landscape once per viewport change, on a low resolution pixel grid.
(() => {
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
  function paint(){
    seed=83152
    h=320
    w=Math.round(innerWidth/innerHeight*h)
    scene.width=wind.width=w
    scene.height=wind.height=h
    const edge=Math.max(w*.15,(w-300)/2),sunX=Math.round(edge*.68)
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
    leaves=Array.from({length:Math.ceil(w/25)},()=>[rand(w),rand(h),rand(6),rand(9)+8])
  }
  function drift(t) {
    air.clearRect(0,0,w,h)
    for(const [x,y,a,v] of leaves) {
      const dx=Math.round((x+Math.sin(t*.001+a)*9+t*.006)%w),dy=Math.round((y+t*.001*v)%h)
      air.fillStyle=a>3?'#ffb321':'#f05216'
      air.fillRect(dx,dy,3,2)
      air.fillRect(dx+2,dy-1,2,2)
      air.fillStyle=a>3?'#ffeb73':'#ff9630'
      air.fillRect(dx+Math.round(Math.sin(t*.004+a)),dy+1,2,1)
    }
  }
  paint()
  addEventListener('resize',paint)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>drift(performance.now()),65)
})()

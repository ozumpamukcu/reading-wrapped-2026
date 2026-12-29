const ink='#492a25', cream='#fff9e3', rose='#bd3656', yellow='#ffd54a'
const palette=[
  ['#f5a8b7','#84243d',55,305,'Soft','cherry'],
  ['#a2bedf','#19395c',64,349,'Moda','stars'],
  ['#ffe29a','#91402b',40,276,'Tall','sun'],
  ['#afc6a0','#2f5039',66,326,'Soft','vine'],
  ['#f6ceb7','#923b29',47,356,'Pen','heart'],
  ['#c8b5df','#492960',75,303,'Moda','moon'],
  ['#f8ecce','#37445e',52,335,'Hand','wave'],
  ['#ef8a86','#722237',56,281,'Soft','daisy'],
  ['#97c6bc','#184745',69,361,'Tall','leaf'],
  ['#ffdb7c','#794021',44,317,'Moda','sun'],
  ['#eebad0','#8a2846',63,340,'Pen','bow'],
  ['#b2c9e2','#1e3a6d',48,293,'Soft','wave'],
  ['#b8c89d','#30452a',60,327,'Moda','daisy'],
  ['#fcbd96','#8d3420',53,309,'Soft','stars']
]
const sample=[
 ['Normal People','Sally Rooney',5,273],['The Bell Jar','Sylvia Plath',4,244],['Yellowface','R. F. Kuang',3,336],
 ['Little Women','Louisa May Alcott',5,449],['Just Kids','Patti Smith',4,304],['The Night Circus','Erin Morgenstern',5,387],
 ['The Odyssey','Homer',4,541],['Happy Place','Emily Henry',4,400],['The Secret History','Donna Tartt',5,559],
 ['Circe','Madeline Miller',5,393],['Pride and Prejudice','Jane Austen',4,279],['Blue Sisters','Coco Mellors',3,352],
 ['Emma','Jane Austen',4,474],['Tomorrow, and Tomorrow, and Tomorrow','Gabrielle Zevin',4,416]]
export const demo=sample.map(([title,author,rating,pages],i)=>({title,author,rating,pages,style:i}))
export const ready=Promise.all(['Pen','Hand','Soft','Tall','Moda','Sans'].map(f=>document.fonts.load('24px '+f,'öyle Şğİ')))
const paper=document.createElement('canvas')
paper.width=paper.height=320
const px=paper.getContext('2d'),grain=px.createImageData(320,320)
for(let i=0;i<grain.data.length;i+=4) grain.data[i+3]=Math.random()*192
px.putImageData(grain,0,0)
document.body.style.setProperty('--grain','url('+paper.toDataURL()+')')
function path(c,d,fill,line,width=1) {
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
  return p
}
function oval(c,x,y,a,b,color,tilt=0){
  c.beginPath();c.ellipse(x,y,a,b,tilt,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function star(c,x,y,r,color,rot=0){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(r/20,r/20)
  path(c,'M-1 -21 Q1 -23 3 -16 L7 -6 L20 -5 Q23 -4 17 0 L9 6 L12 20 L0 12 L-13 19 L-10 5 L-21 -4 L-6 -7Z',color,color,1.8)
  c.restore()
}
function sparkle(c,x,y,r,color){
  c.save();c.translate(x,y);c.scale(r/10,r/10)
  path(c,'M0 -14Q1 -1 10 0Q1 1 0 14Q-1 1 -10 0Q-1 -1 0 -14Z',color,color,1.3)
  c.restore()
}
function motif(c,key,x,y,size,color){
  c.save();c.translate(x,y);c.scale(size/40,size/40)
  const line=(d,w=2,col=color)=>path(c,d,null,col,w)
  if(key==='cherry'){
    line('M-11 7Q4 1 7 -16Q15 -5 10 9',2.3,'#465735')
    path(c,'M6 -14Q-8 -22 -15 -9Q-1 -5 6 -14','#506c39')
    oval(c,-10,9,8,8,'#b9203c');oval(c,10,12,8,8,'#cb2136')
    line('M-14 8l2-3M6 11l2-3',2,cream)
  }else if(key==='sun'){
    oval(c,0,0,10,10,'#db683d')
    for(let i=0;i<13;i++){c.rotate(.483);line('M0 13l1 6',2,'#c5532f')}
  }else if(key==='stars'){
    star(c,0,-1,14,cream,-.2);sparkle(c,15,-12,4,cream);sparkle(c,-16,10,5,cream)
  }else if(key==='moon'){
    path(c,'M2 -18C-9 -9 -6 13 16 9C-6 38 -35 -7 2 -18',cream)
    sparkle(c,11,-5,7,color);sparkle(c,0,19,3,cream)
  }else if(key==='vine'||key==='leaf'){
    line('M-8 22Q5 6 0 -15',1.6)
    for(let j=0;j<3;j++){
      path(c,'M0 10Q2 -2 17 -5Q16 6 0 10M-2 5Q-15 2 -15 -8Q-3 -7 -2 5',color)
      c.translate(0,-10);c.rotate(-.09)
    }
    if(key==='vine'){oval(c,0,11,6,6,'#bd4e57');oval(c,6,8,3,3,'#eb8990')}
  }else if(key==='wave'){
    for(let i=0;i<4;i++){line('M-18 -10q6 -8 12 0t12 0t12 0',2.5);c.translate(0,7)}
  }else if(key==='daisy'){
    for(let i=0;i<8;i++){oval(c,0,11,4.1,9,cream);c.rotate(.785)}
    oval(c,0,0,6,6,'#efa521')
  }else if(key==='bow'){
    line('M0 0C-32 -31 -22 13 0 0C34 -25 22 17 0 0M-2 2Q-10 6 -9 20M1 0Q4 14 13 18',3.2)
  }else path(c,'M0 16C-42 -12 -10 -27 0 -8C10 -28 40 -11 0 16',rose)
  c.restore()
}
function label(c,str,x,y,face,size,width,color){
  c.save();c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  str=String(str)
  while(size>10 && (c.font=size+'px '+face,c.measureText(str).width>width*1.32)) size-=.5
  c.font=size+'px '+face
  c.fillText(str,x,y,width)
  c.restore()
}
function spine(c,b,i,w,h) {
  const [base,tone,,,font,key]=palette[i]
  const color=b.tint?ink:tone
  c.save()
  c.lineJoin=c.lineCap='round'
  const outline='M1 5 Q2 1 6 1 Q'+w*.56+' -3 '+(w-3)+' 2 Q'+w+' 3 '+w+' 8 L'+(w-.4)+' '+(h-6)+' Q'+w+' '+(h-1)+' '+(w-4)+' '+(h-1)+' Q'+(w*.47)+' '+(h+2)+' 3 '+(h-1)+' Q0 '+(h-1)+' 0 '+(h-6)+' Z'
  const shape=path(c,outline,b.tint||base,ink,1.8)
  c.clip(shape)
  if(b.photo) c.drawImage(b.photo,0,0,w,h)
  else{
    const rule=(y,t=1,col=color)=>path(c,'M1 '+y+'q'+w*.5+' -1 '+w+' 0',null,col,t)
    const fancy=['moon','stars','vine','sun','leaf'].includes(key)
    if(fancy){
      for(const y of [8,13,h-13,h-8])rule(y,y%2===0?2:1, key==='stars'||key==='leaf'?cream:color)
      if(w>60) {
        path(c,'M6 16v'+(h-32)+' M'+(w-6)+' 16v'+(h-32),null,cream,1.5)
        for(const x of [7,w-7])for(const y of [18,h-18])sparkle(c,x,y,4,cream)
      }
    }
    if(key==='wave'){
      for(const y of [10,17,24,h-27,h-20,h-13])path(c,'M0 '+y+' q6 -6 12 0t12 0t12 0t12 0t12 0',null,color,2)
    }
    if(key==='heart'||key==='cherry'||key==='bow'){
      for(let y=6;y<h;y+=9)for(const x of [5,w-5])oval(c,x,y,1.5,1.5,cream)
      rule(h-42,1);rule(h-39,1)
    }
    if(key==='daisy'){
      for(let j=0;j<3;j++){motif(c,key,w/2+(j-1)*w*.32,j===1?19:30,w*.28,color)}
      rule(h-47,1.3,cream)
    }else if(key!=='wave')motif(c,key,w/2,fancy?39:28,Math.min(40,w*.67),color)
    if(key==='leaf'||key==='bow') {
      c.fillStyle=cream;c.fillRect(8,66,w-16,h-121)
    }
    const begin=fancy?66:key==='wave'?39:53, end=h-(key==='wave'?44:55)
    const title=b.title.replace(/\s*\([^()]*#\d.*\)$/,'').split(': ')[0]
    c.save();c.translate(w*.51,(begin+end)/2);c.rotate(Math.PI/2)
    const short=title.length+b.author.length<19
    const stacked=w>51 && !short || font==='Pen'||title.length>16
    const upper=font==='Tall'||i===1||i===5||i===9
    const name=upper?title.toUpperCase():title
    if(stacked){
      label(c,name,0,-w*.15,font,w*(font==='Pen'||font==='Tall'?.49:.38),end-begin,color)
      label(c,b.author,0,w*.22,i%2?'Hand':'Sans',Math.min(w*.235,16),end-begin-4,color)
    }else{
      const n=end-begin
      const t=short?.57:.62
      label(c,name,-n*(1-t)/2,0,font,w*(font==='Tall'?.88:.57),n*t-6,color)
      label(c,b.author,n*t/2,0,'Hand',14,n*(1-t)-5,color)
    }
    c.restore()
    const by=h-(fancy?34:key==='wave'?39:22)
    if(i%3===1){
      oval(c,w/2,by,10,12,cream);oval(c,w/2,by,7.5,10,color)
      path(c,'M'+(w/2-4)+' '+(by+4)+'q4 -19 8 0z',cream)
    }else if(i%3===0)motif(c,i===0?'heart':key,w/2,by,19,color)
    else{
      sparkle(c,w/2,by,8,color);oval(c,w/2-12,by,1.5,1.5,color);oval(c,w/2+12,by,1.5,1.5,color)
    }
  }
  const shade=c.createLinearGradient(0,0,w,0)
  ;[[0,'#29100d45'],[.055,'#4d281820'],[.13,'#fffeea40'],[.32,'#fffffa14'],[.76,'#ffffff00'],[.95,'#52302420'],[1,'#371c1240']].forEach(v=>shade.addColorStop(...v))
  c.fillStyle=shade;c.fillRect(0,-2,w,h+4)
  c.restore()
}
export function row(c,books,mid,bottom,maxWidth,maxHeight,decor=true) {
  const dims=books.map((b,j)=>{
    const i=b.style??j%palette.length
    const [,,width,h]=palette[i]
    const w=b.pages && b.style==null ? Math.min(87,Math.max(38,28+b.pages*.088)):width
    const lean=j===books.length-1 && j>3?.217:0
    return {i,w,h,lean,extra:lean*h}
  })
  const total=dims.reduce((a,d)=>a+d.w+1.4+d.extra,0)
  const scale=Math.min(maxWidth/total,maxHeight/367)
  c.save();c.translate(mid,bottom);c.scale(scale,scale);c.translate(-total/2,0)
  const shadow=c.createRadialGradient(0,0,0,0,0,1)
  shadow.addColorStop(0,'#57382555');shadow.addColorStop(1,'#60302100')
  c.save();c.translate(total*.51,1);c.scale(total*.59,11);c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore()
  let x=0
  dims.forEach(({i,w,h,lean,extra},j)=>{
    c.save();c.translate(x+extra,(-1+j%3)*1.3);c.rotate(-lean);c.translate(0,-h)
    spine(c,books[j],i,w,h);c.restore();x+=w+extra+1.4
  })
  if(decor){
    star(c,-57,-255,22,yellow,-.3);sparkle(c,-90,-197,10,'#e57894')
    star(c,total+30,-102,16,yellow,.2);sparkle(c,total+52,-148,8,rose)
    motif(c,'heart',total-15,-328,30,rose)
    path(c,'M-18 -62l-32 -10M-17 -76l-24 -24M-19 -48l-21 3M'+(total-40)+' -266l18 -24m-7 38l32 -11',null,ink,3.7)
  }
  c.restore()
}
export function texture(c,opacity=.11){
  c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=opacity
  c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()
}
export function paint(canvas,books,compact=false){
  canvas.width=2200;canvas.height=compact?1000:780
  const c=canvas.getContext('2d')
  row(c,books,1100,canvas.height-30,compact?1820:1750,canvas.height-50)
  texture(c)
}
export async function tint(b) {
  if(!b.cover)return
  const img=new Image()
  img.src=b.cover
  try{
    await img.decode()
    const c=document.createElement('canvas').getContext('2d')
    c.drawImage(img,0,0,24,32)
    const p=c.getImageData(0,0,24,32).data
    const bucket=new Map()
    for(let j=0;j<p.length;j+=4){
      const rgb=[p[j],p[j+1],p[j+2]]
      const chroma=Math.max(...rgb)-Math.min(...rgb)
      if(chroma<35)continue
      const key=rgb.map(x=>Math.round(x/64)).join()
      const group=bucket.get(key)||{score:0,rgb}
      group.score+=chroma;bucket.set(key,group)
    }
    const best=[...bucket.values()].sort((a,b)=>b.score-a.score)[0]
    if(best) b.tint='rgb('+best.rgb.map((v,j)=>Math.round(v*.46+[255,248,237][j]*.54)).join(',')+')'
  }catch{}
}

export function story(group,stats,name,page,pages){
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=1920
  const c=canvas.getContext('2d')
  c.fillStyle='#fff9ef';c.fillRect(0,0,1080,1920)
  c.lineJoin=c.lineCap='round'
  const logo=document.querySelector('#results h1 img')
  c.drawImage(logo,52,245,976,169)
  label(c,name?name+'’s year in books':'My year in books',540,475,'Pen',64,800,ink)
  star(c,118,186,34,yellow,-.4);sparkle(c,169,225,16,rose)
  star(c,936,472,24,yellow,.35);sparkle(c,888,507,14,rose)
  motif(c,'heart',804,196,52,rose)
  const n=Math.ceil(group.length/12), size=Math.ceil(group.length/n)
  const block=760/n
  for(let j=0;j<n;j++){
    const chunk=group.slice(j*size,(j+1)*size)
    const height=Math.min(block-26,660,910*365/(chunk.length*57+72))
    row(c,chunk,540,560+block*(j+.5)+height/2,900,block-30,false)
  }
  path(c,'M120 1373Q299 1363 482 1372M599 1371Q811 1360 960 1373',null,'#bc8a76',2)
  motif(c,'bow',540,1372,58,rose)
  const entries=statEntries(stats)
  entries.forEach(([key,value],i)=>{
    const x=i<3?[211,540,869][i]:[313,767][i-3],y=i<3?1460:1618
    label(c,value,x,y,'Soft',i<3?64:45,i<3?268:405,ink)
    label(c,key.toLowerCase(),x,y+61,'Hand',30,265,ink)
  })
  sparkle(c,106,1636,20,'#ea9caa');star(c,990,1406,13,yellow)
  if(pages>1)label(c,(page+1)+' / '+pages,540,1780,'Hand',32,300,ink)
  texture(c,.058)
  return canvas
}
export function statEntries(s){
  return [['Books read',s.count],['Pages read',s.pages?s.pages.toLocaleString('en-US')+(s.partial?'+':''):'—'],['Average rating',s.average?s.average.toFixed(2):'—'],['Favorite book',s.favorite||'—'],['Favorite author',s.author||'—']]
}

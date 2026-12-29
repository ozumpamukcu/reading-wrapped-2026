const ink='#101010', ivory='#fffae9', black='#19191b'
const sample=[
 ['Normal People','Sally Rooney',5,273],['The Bell Jar','Sylvia Plath',4,244],['Yellowface','R. F. Kuang',3,336],
 ['Little Women','Louisa May Alcott',5,449],['Just Kids','Patti Smith',4,304],['The Night Circus','Erin Morgenstern',5,387],
 ['The Odyssey','Homer',4,541],['Happy Place','Emily Henry',4,400],['The Secret History','Donna Tartt',5,559],
 ['Circe','Madeline Miller',5,393],['Pride and Prejudice','Jane Austen',4,279],['Blue Sisters','Coco Mellors',3,352],
 ['Emma','Jane Austen',4,474],['Tomorrow, and Tomorrow, and Tomorrow','Gabrielle Zevin',4,416]]
export const demo=sample.map(([title,author,rating,pages],i)=>({title,author,rating,pages,style:i}))
export const ready=Promise.all(['Pen','Hand','Soft','Tall','Moda','Sans','Poster','Narrow','Block','Garamond'].map(f=>document.fonts.load('24px '+f,'öyle Şğİ')))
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
function label(c,str,x,y,face,size,width,color){
  c.save();c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  str=String(str)
  while(size>10 && (c.font=size+'px '+face,c.measureText(str).width>width*1.32)) size-=.5
  c.font=size+'px '+face
  c.fillText(str,x,y,width)
  c.restore()
}
// The type and artwork below are drawn in a 60 x 360 design space.
// A book keeps its design when the order of the shelf changes.
const jackets={
 'ai superpowers':[48,349,'#ce443a'],
 'bizum rize':[44,306,'#f9f7eb'],
 'blue sisters':[48,321,'#91aeca'],
 'circe':[51,336,'#17232a'],
 'dschinns':[56,331,'#655499'],
 'emma':[55,308,'#87b6a9'],
 'flights':[52,315,'#f6cc47'],
 'happy place':[43,313,'#ef9783'],
 'just kids':[42,308,'#201a20'],
 'little women':[73,345,'#385246'],
 'never split the difference':[42,323,'#fcfaf4'],
 'normal people':[39,313,'#a2b5a0'],
 'pride and prejudice':[48,324,'#efcfc9'],
 'shoe dog':[64,358,'#191a1b'],
 'the bell jar':[40,325,'#802847'],
 'the body keeps the score':[65,350,'#587fb9'],
 'the night circus':[54,346,'#202027'],
 'the odyssey':[62,356,'#f5e8c9'],
 'the secret history':[67,334,'#24201f'],
 'tomorrow, and tomorrow, and tomorrow':[58,342,'#a3cace'],
 'yas':[32,293,'#8fb9d0'],
 'yellowface':[45,328,'#f6d141']
}
const stock=['#b4ced5','#ede7df','#d3a4a1','#f0d177','#9fb5a5','#ccc0d6','#e9bb83']
function bookSpec(b){
  const title=b.title.split(':')[0].split(' (')[0].trim()
  let hash=27
  for(const x of title)hash=(hash*31+x.codePointAt(0))>>>0
  const key=title.toLowerCase()
  const defaultWidth=Math.min(74,Math.max(27,b.pages?16+b.pages*.09:34+hash%22))
  const [w,h,base]=jackets[key]||[defaultWidth,294+hash%65,b.tint||stock[hash%stock.length]]
  return {w:b.photo?Math.max(22,Math.min(95,h*b.photo.width/b.photo.height)):w,h,base,key,hash,title}
}
function randomFor(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
// Set each letter on a slightly uneven baseline, as in an ink drawing.
function print(c,words,x,y,end,font,size,color,track=0,up=false){
  const letters=Array.from(words)
  const rnd=randomFor(letters.length*175+Math.round(x))
  c.save();c.translate(x,up?end:y);c.rotate(up?-Math.PI/2:Math.PI/2)
  c.font=size+'px '+font;c.fillStyle=color
  const widths=letters.map(a=>c.measureText(a).width)
  const width=widths.reduce((a,b)=>a+b,0)+track*(letters.length-1)
  const glyph=c.measureText('H')
  const scale=Math.min(1.65,(end-y)/width)
  let start=((end-y)/scale-width)/2
  c.scale(scale,1)
  for(let i=0;i<letters.length;i++){
    const w=widths[i]
    c.save()
    c.translate(start+w*.5,(rnd()-.5)*size*.049)
    c.rotate((rnd()-.5)*.051)
    c.scale(.99+.024*rnd(),.976+.047*rnd())
    c.fillText(letters[i],-w/2,glyph.actualBoundingBoxAscent*.47)
    c.restore()
    start+=w+track
  }
  c.restore()
}
function jacket(c,b,s){
  const {title,key,hash}=s, author=b.author
  const txt=(...a)=>print(c,...a)
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const fill=(d,color)=>path(c,d,color)
  const stroke=(d,color,w)=>path(c,d,null,color,w)
  const stamp=(name,y,size,color)=>label(c,name,30,y,'Garamond',size,47,color)
  const rand=randomFor(hash)
  function penguin(y){
    c.save();c.translate(30,y)
    oval(c,0,0,13,14,'#e7772e');oval(c,0,0,9,12,ivory)
    fill('M-4 8C-9 3 -5 -3 -4 -7Q-2 -12 3 -9L6 -7L3 -6Q3 -3 7 2Q6 5 4 2L4 8L6 10L0 9L-6 10Z',black)
    oval(c,1,2,3.4,5,ivory);oval(c,1,-7,1,1,ivory);c.restore()
  }
  function tree(x,y,scale,cloud){
    c.save();c.translate(x,y);c.scale(scale,scale)
    stroke('M-1 3Q-6 -13 1 -29M-2 -12L-12 -20M-1 -17L10 -25M-3 -9L8 -14','#634a39',2.8)
    for(let i=0;i<135;i++){
      const t=rand()*Math.PI*2,r=Math.sqrt(rand())
      oval(c,18*r*Math.cos(t),-25+13*r*Math.sin(t),rand()*6,rand()*5,cloud?['#fdfaf0','#fffefe','#f3f3f1','#fffdf8'][i%4]:['#626b3e','#7e8a58','#454e32','#9da36b'][i%4])
    }
    c.restore()
  }
  function landscape(){
    rect(0,256,61,105,'#d0d5c1')
    fill('M0 289L22 269L40 276L60 263V361H0Z','#9ba78b')
    fill('M0 278L33 302L60 286V361H0Z','#62745a')
    fill('M0 313Q51 282 60 316V362H0Z','#3f5339')
    for(let i=0;i<340;i++){
      const x=rand()*62,y=288+rand()*76
      oval(c,x,y,rand()*2.4,rand()*1.1,['#272f2155','#d5d27c66','#47522c66','#f3e4b466'][i%4],-.3)
    }
    tree(6,296,1.2,false);tree(56,310,1.05,false)
    fill('M10 318L11 306L30 302L28 317Z','#eccda1')
    fill('M7 308L14 298L25 297L33 305Z','#993d31')
    rect(14,309,4,6,black);rect(22,309,3,4,black)
  }
  switch(key){
    case 'ai superpowers':
      txt('AI',30,15,56,'Block',49,ivory)
      txt('SUPERPOWERS',30,65,227,'Narrow',29,ivory,1)
      txt('KAI-FU LEE',30,242,309,'Block',21,'#231d17',.5)
      stamp('HMH',338,16,ivory)
      break
    case 'bizum rize':
      landscape()
      for(let i=0;i<6;i++)fill('M51 '+(12+i*12)+'l12 -6v8l-12 6z',i%2?'#8da749':'#456991')
      txt('Alper Taş',26,21,94,'Sans',19,'#a93229',.2)
      txt('Bizum Rize',31,116,240,'Block',38,black,1)
      stamp('İletişim',339,14,ivory)
      break
    case 'dschinns':{
      const purple=c.createLinearGradient(0,0,0,360)
      purple.addColorStop(0,'#503576');purple.addColorStop(1,'#647fc2');rect(0,0,60,360,purple)
      txt('FATMA AYDEMIR',31,16,93,'Block',17,'#f3bcc5',1.2,true)
      txt('DSCHINNS',30,104,295,'Poster',52,'#110c1d',-.45,true)
      stamp('HANSER',335,12,'#17101f')
      break}
    case 'flights':
      fill('M15 360Q10 346 23 336Q33 326 30 304Q29 297 38 283Q31 309 39 326L49 341L51 360Z','#282525')
      for(let j=0;j<42;j++){
        const t=j/42
        stroke('M32 328Q'+(t*62)+' 337 '+(-5+70*t)+' 363',j%2?'#e1ca94':'#644d39',1.5)
      }
      fill('M29 33Q39 11 51 17Q42 35 29 33','#f6ecb7')
      txt('FLIGHTS',30,46,153,'Narrow',36,ivory,2)
      txt('OLGA TOKARCZUK',30,169,280,'Narrow',19,'#262024',1.3)
      break
    case 'just kids':
      txt('PATTI SMITH',30,24,138,'Garamond',23,ivory,2)
      txt('JUST KIDS',30,171,299,'Garamond',29,ivory,2.5)
      stamp('ecco',335,20,ivory)
      break
    case 'never split the difference':
      txt('NEVER SPLIT THE DIFFERENCE',30,15,227,'Block',26,black)
      c.save()
      c.clip(new Path2D('M0 138L60 77V237H0Z'))
      txt('NEVER SPLIT THE DIFFERENCE',30,15,227,'Block',26,'#c9352c')
      c.restore()
      txt('CHRIS VOSS',30,246,308,'Garamond',23,'#682523')
      penguin(337)
      break
    case 'shoe dog':
      txt('SHOE DOG',29,17,144,'Block',42,'#cd965e',.2)
      fill('M36 151C11 169 14 181 25 187L49 201L30 176Q22 166 36 151','#df473a')
      txt('PHIL KNIGHT',30,210,311,'Block',29,'#ce945d',.2)
      stamp('S&S',338,15,ivory)
      break
    case 'the body keeps the score':
      txt('THE BODY KEEPS THE SCORE',30,16,186,'Narrow',17,'#131829',1.1)
      rect(11,198,38,43,ivory);rect(14,201,32,37,'#476997')
      fill('M27 215Q23 207 17 207Q26 205 30 211Q41 209 44 217L32 215L34 223L41 233L37 235L29 226L23 235L20 234Z','#212125')
      oval(c,31,208,3.4,3.7,black)
      for(const [a,z] of [[18,225],[40,207],[41,224],[28,234]])oval(c,a,z,2,2,'#ecc654')
      txt('BESSEL VAN DER KOLK',30,247,322,'Narrow',12,ivory,.2)
      penguin(339)
      break
    case 'yas':
      txt('Şengül Hablemitoğlu',30,18,147,'Sans',19,ivory,.15)
      txt('yas',30,166,233,'Moda',48,'#fffef9')
      txt('Uzun Bir Veda',30,239,275,'Garamond',14,'#622825')
      tree(31,324,.95,true);stamp('DK',343,17,ivory)
      break
    case 'normal people':
      rect(9,15,42,62,'#344c78')
      oval(c,29,41,11,12,'#faefd8');oval(c,31,58,11,11,'#f3c8ad')
      fill('M18 44Q10 26 31 26Q46 30 38 45L30 36ZM22 57Q37 74 41 47L41 68H16Z','#25272a')
      txt('Normal People',30,91,208,'Garamond',31,'#26251c')
      txt('Sally Rooney',30,227,313,'Garamond',25,ivory)
      stamp('ff',337,23,black)
      break
    case 'the bell jar':
      for(let i=0;i<9;i++){
        stroke('M-3 '+(4+i*5)+' Q38 '+(57+i*3)+' 63 '+(-13+i*4),'#efada6',2)
      }
      txt('THE BELL JAR',31,67,208,'Poster',35,'#f9c9bc',.5)
      txt('SYLVIA PLATH',30,223,310,'Narrow',22,ivory,1)
      stamp('ff',337,26,ivory)
      break
    case 'yellowface':
      oval(c,29,28,19,9,ivory);oval(c,33,28,9,9,'#1c1712')
      stroke('M11 28Q26 9 48 26',black,3)
      txt('YELLOWFACE',30,56,239,'Poster',41,black,.4)
      txt('R. F. KUANG',30,252,315,'Block',22,black)
      stamp('Borough',338,14,black)
      break
    case 'emma':
      rect(0,0,60,360,'#ed8a4c')
      rect(0,61,60,228,'#faf5df')
      txt('PENGUIN',31,9,53,'Sans',13,black,.6)
      txt('Jane Austen',30,73,157,'Garamond',22,black)
      txt('Emma',30,177,269,'Garamond',37,black)
      penguin(323)
      break
    case 'pride and prejudice':
      txt('JANE AUSTEN',30,20,101,'Narrow',15,'#832b35',2)
      txt('Pride and Prejudice',30,117,298,'Moda',26,'#371d22')
      stamp('Vintage',332,16,'#832b35')
      break
    case 'circe':{
      const copper='#d9a16a'
      for(let i=0;i<36;i++){
        const a=i*Math.PI/18
        const r=i%2===0?45:31
        stroke('M30 35L'+(30+Math.cos(a)*r)+' '+(35+Math.sin(a)*r),copper,1.7)
      }
      oval(c,30,35,15,15,copper)
      oval(c,30,35,11,11,'#1f2527')
      oval(c,30,35,8,8,copper)
      txt('CIRCE',31,90,198,'Moda',32,copper,3)
      txt('MADELINE MILLER',30,215,316,'Garamond',17,copper,1.1)
      stamp('B',339,20,copper)
      break}
    case 'little women':{
      const shade='#d9ba7d'
      for(let j=0;j<2;j++){
        c.save()
        if(j===1){c.translate(60,360);c.rotate(Math.PI)}
        for(let i=0;i<3;i++){
          c.save();c.translate(10+i*20,i===1?0:-10)
          stroke('M0 0C5 34 -8 33 0 56',shade,1.6)
          for(let t=6;t<48;t+=9){
            fill('M0 '+t+'q-11 2 -9 -7q10 0 9 7M1 '+(t+5)+'q11 0 8 -8q-9 2 -8 8',shade)
          }
          c.restore()
        }
        c.restore()
      }
      txt(title.toUpperCase(),32,66,210,'Moda',26,shade,.75)
      txt(author,28,220,291,'Garamond',20,shade)
      break}
    case 'the night circus':
      fill('M-3 335L31 263L64 332V360H0Z',ivory)
      fill('M0 337L31 263L15 337V360H0ZM29 338L31 263L45 340V360H29Z','#25232a')
      stroke('M31 264L31 246','#e8d3c9',1)
      fill('M31 247L52 251L31 255','#be362e')
      txt('THE NIGHT CIRCUS',30,18,141,'Moda',20,ivory,1.2)
      txt('Erin Morgenstern',30,163,238,'Garamond',19,'#f2c1ba')
      break
    case 'the odyssey':
      for(let j=0;j<7;j++)stroke('M-5 '+(13+j*6)+'Q14 '+(38+j*6)+' 27 '+(13+j*6)+'T65 '+(25+j*6),'#305d7a',2.5)
      txt('HOMER',30,77,138,'Garamond',23,'#b74124',2)
      txt('The Odyssey',30,152,288,'Moda',24,'#162e4b')
      penguin(334)
      break
    case 'the secret history':
      fill('M15 45L16 25L29 15L42 18L46 27L42 38L46 50L37 50L35 61L22 60L22 52Z','#cac0a7')
      fill('M29 14L13 18L9 30L19 47L27 40L26 25L43 24Z','#827660')
      stroke('M31 35L39 36M36 52L41 52',black,1.7)
      txt('THE SECRET HISTORY',30,78,224,'Garamond',21,'#e8d5ae',.7)
      txt('DONNA TARTT',30,238,315,'Garamond',19,'#d88c61',1)
      stamp('Vintage',338,13,ivory)
      break
    case 'blue sisters':
      fill('M0 31Q53 -18 60 38L46 89L20 97L0 68Z','#4e6594')
      fill('M0 48Q24 43 42 23L31 70L42 78L20 93L0 88Z','#cf9d97')
      txt('Blue Sisters',30,110,215,'Moda',34,'#233665')
      txt('COCO MELLORS',30,235,310,'Narrow',19,ivory,1)
      stamp('4th Estate',339,14,black)
      break
    case 'happy place':
      rect(0,0,60,55,'#73b2bb')
      fill('M0 40L11 34L24 42L45 22L60 37V55H0Z','#425e47')
      txt('HAPPY PLACE',30,70,219,'Block',35,ivory)
      txt('Emily Henry',30,226,306,'Pen',32,'#9a2435')
      penguin(337)
      break
    case 'tomorrow, and tomorrow, and tomorrow':
      for(let j=0;j<2;j++){
        for(let i=0;i<7;i++)stroke('M-5 '+(10+i*6+j*300)+'q17 -13 34 0t36 0',i%2?'#205381':ivory,3.1)
      }
      txt('Tomorrow, and Tomorrow,',42,62,227,'Block',22,'#1f314c')
      txt('and Tomorrow',19,64,225,'Block',22,'#1f314c')
      txt('Gabrielle Zevin',31,241,295,'Garamond',19,'#73282d')
      break
    default:{
      const color=b.foreground||'#28211d'
      const face=['Garamond','Narrow','Block','Moda','Sans'][hash%5]
      const line=face==='Narrow'||face==='Block'?title.toUpperCase():title
      if(s.w>=55&&title.length>13){
        txt(line,41,22,334,face,27,color,.45)
        txt(author,16,38,324,'Sans',14,color,1.3)
      }else{
        const edge=author?Math.round(123+141*title.length/(title.length+author.length)):340
        txt(line,31,18,edge,face,32,color,.3)
        if(author)txt(author,30,edge+15,340,'Garamond',21,color,.45)
      }
    }
  }
}

function spine(c,b,s){
  c.save()
  c.scale(s.w/60,s.h/360)
  c.lineJoin=c.lineCap='round'
  const rnd=randomFor(s.hash)
  const arch=1+rnd()*4,slant=rnd()*2
  const silhouette='M1 4Q2 2 5 2Q31 '+(-arch)+' 56 '+slant+'Q59 1 59 4L60 121L59 240L60 356Q58 359 54 359Q28 '+(360+arch)+' 3 358Q1 357 1 354L0 245L1 123Z'
  const shape=path(c,silhouette,s.base,'#1d1a18',1.15)
  c.clip(shape)
  if(b.photo)c.drawImage(b.photo,0,0,60,360)
  else {
    jacket(c,b,s)
    // Uneven pigment and pen strokes within the boards.
    for(let i=0;i<95;i++){
      const x=60*rnd(),y=rnd()*385-55
      path(c,'M'+x+' '+y+'l'+(rnd()*3-1.5)+' '+(25+rnd()*110),null,rnd()<.5?'#ffeecd0c':'#27170408',rnd()*1.8+.35)
    }
  }
  const shade=c.createLinearGradient(0,0,60,0)
  ;[[0,'#17120754'],[.055,'#17120709'],[.085,'#fffad41a'],[.4,'#ffffff02'],[.89,'#17120705'],[1,'#1712073b']].forEach(v=>shade.addColorStop(...v))
  c.fillStyle=shade;c.fillRect(0,0,60,360)
  c.restore()
}
// A continuous, seeded distortion keeps the ink edges irregular at Story resolution.
function inkTexture(c,scale){
  const w=c.canvas.width,h=c.canvas.height
  const img=c.getImageData(0,0,w,h),pixels=img.data,src=pixels.slice()
  const rnd=randomFor(w+h)
  const waveX=new Float32Array(w),waveY=new Float32Array(h)
  for(let x=0;x<w;x++)waveX[x]=scale*(Math.sin(x*.31/scale)*.25+Math.sin(x*.093/scale)*.38)
  for(let y=0;y<h;y++)waveY[y]=scale*(Math.sin(y*.32/scale)*.24+Math.cos(y*.075/scale)*.36)
  for(let y=1;y<h-1;y++){
    for(let x=1;x<w-1;x++){
      const idx=(y*w+x)*4
      const a=Math.round(x+waveY[y]+(rnd()-.5)*.49*scale)
      const b=Math.round(y+waveX[x]+(rnd()-.5)*.54*scale)
      const pos=(b*w+a)*4
      if(!src[pos+3]&&!src[idx+3])continue
      const grain=(rnd()+rnd()-1)*24
      for(let k=0;k<3;k++)pixels[idx+k]=src[pos+k]*.73+src[idx+k]*.27+grain
      pixels[idx+3]=src[pos+3]*.73+src[idx+3]*.27
    }
  }
  c.putImageData(img,0,0)
}
function layout(books){
  const specs=books.map(bookSpec)
  const width=specs.reduce((sum,s)=>sum+s.w+.8,0)
  const height=Math.max(...specs.map(s=>s.h))+12
  return {specs,width,height}
}
export function paint(canvas,books){
  const {specs,width,height}=layout(books)
  const scale=Math.min(4,2300/(width+14))
  canvas.width=Math.ceil((width+14)*scale)
  canvas.height=Math.ceil(height*scale)
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.scale(scale,scale)
  let x=7
  const skew=[-1.8,-1.2,0,1.5,2.4,1.8,1.2,.3,-.8,-1.6]
  specs.forEach((s,i)=>{
    c.save();c.translate(x,height-s.h-6+(s.hash%5-2)*1.3)
    const shift=skew[i%skew.length]
    c.transform(1,0,-shift/s.h,1,shift,0)
    spine(c,books[i],s);c.restore();x+=s.w+.8
  })
  if(!books.some(b=>b.photo))inkTexture(c,scale)
}
export async function tint(b){
  if(!b.cover||jackets[bookSpec(b).key])return
  const img=new Image()
  img.src=b.cover
  try{
    await img.decode()
    const c=document.createElement('canvas').getContext('2d')
    c.drawImage(img,0,0,32,48)
    const p=c.getImageData(0,0,32,48).data
    const bucket=new Map()
    for(let j=0;j<p.length;j+=4){
      const rgb=[p[j],p[j+1],p[j+2]]
      const key=rgb.map(x=>Math.round(x/36)).join()
      const group=bucket.get(key)||{score:0,rgb}
      group.score+=(j/4%32<5?3:1)
      bucket.set(key,group)
    }
    const colors=[...bucket.values()].sort((a,b)=>b.score-a.score).map(x=>x.rgb)
    const lum=([r,g,b])=>r*.299+g*.587+b*.114
    const bg=colors[0],fg=colors.find(a=>Math.abs(lum(a)-lum(bg))>137)
    b.tint='rgb('+bg.join(',')+')'
    b.foreground=fg?'rgb('+fg.join(',')+')':lum(bg)>135?black:ivory
  }catch{}
}
export function story(group,stats,name,page,pages){
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=1920
  const c=canvas.getContext('2d')
  c.fillStyle='#fffdf7';c.fillRect(0,0,1080,1920)
  const logo=document.querySelector('#results h1 img')
  c.drawImage(logo,74,216,932,161)
  label(c,name?name+'’s year in books':'My year in books',540,431,'Garamond',54,810,ink)
  const n=Math.ceil(group.length/12),size=Math.ceil(group.length/n),block=790/n
  for(let j=0;j<n;j++){
    const row=document.createElement('canvas')
    paint(row,group.slice(j*size,(j+1)*size))
    const scale=Math.min(970/row.width,(block-22)/row.height)
    const w=row.width*scale,h=row.height*scale
    c.drawImage(row,540-w/2,528+block*(j+.5)-h/2,w,h)
  }
  statEntries(stats).forEach(([key,value],i)=>{
    const x=i<3?[219,540,861][i]:[310,770][i-3],y=i<3?1430:1605
    label(c,value,x,y,'Garamond',i<3?77:54,i<3?262:410,ink)
    label(c,key.toLowerCase(),x,y+56,'Sans',27,258,ink)
  })
  if(pages>1)label(c,(page+1)+' / '+pages,540,1780,'Sans',27,300,ink)
  c.globalAlpha=.02;c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(0,0,1080,1920)
  return canvas
}
export function statEntries(s){
  return [['Books read',s.count],['Pages read',s.pages?s.pages.toLocaleString('en-US')+(s.partial?'+':''):'—'],['Average rating',s.average?s.average.toFixed(2):'—'],['Favorite book',s.favorite||'—'],['Favorite author',s.author||'—']]
}

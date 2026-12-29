const ink='#101010', ivory='#fffae9', black='#19191b'
const sample=[
 ['The Body Keeps the Score','Bessel van der Kolk',0,464,'1594559067i/18693771','Van der Kolk explores how trauma changes the brain and body and what can help people recover.'],
 ['Yas','Şengül Hablemitoğlu',4,200,'1622403118i/58203936','Hablemitoğlu reflects on grief and the slow work of rebuilding a life after loss.'],
 ['Dschinns','Fatma Aydemir',4,368,'1634821849i/59425363','A sudden death brings a family together in Istanbul, where each person remembers a different version of their past.'],
 ['Flights','Olga Tokarczuk',0,416,'1512417961i/36885304','Travelers, anatomists and collectors cross paths in a novel about the urge to keep moving.'],
 ['AI Superpowers','Kai-Fu Lee',4,255,'1521228712i/38242135','Lee compares the rise of AI in China and the US and asks how it will reshape work.'],
 ['Never Split the Difference','Chris Voss',0,274,'1680014152i/123857637','A former hostage negotiator shows how listening closely can change the course of difficult conversations.'],
 ['Shoe Dog','Phil Knight',5,400,'1457284880i/27220736','Phil Knight traces Nike’s unlikely beginnings, from selling running shoes out of his car to building a global brand.'],
 ['Just Kids','Patti Smith',0,262,'1706691407i/206318521','Patti Smith remembers her friendship with Robert Mapplethorpe as two young artists finding their way in New York.'],
 ['Bizum Rize','Alper Taş',4,438,'1788981766i/258642353','Taş revisits the people and political history of Rize on Turkey’s Black Sea coast.'],
 ['Der Steppenwolf','Hermann Hesse',0,230,'1346841170i/69827','Harry Haller, torn between solitude and the desire to belong, encounters a mysterious theater that challenges his sense of self.']
]
export const demo=sample.map(([title,author,rating,pages,path,summary])=>({
  title,author,rating,pages,reading:!pages,cover:'/cover/'+path+'.jpg',summary,id:path.split('/')[1]
}))
const fontsReady=Promise.all(['Pen','Hand','Soft','Tall','Moda','Sans','Poster','Narrow','Block','Garamond'].map(f=>document.fonts.load('24px '+f,'öyle Şğİ')))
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
 'der steppenwolf':[43,314,'#eae3c8'],
 'steppenwolf':[43,314,'#eae3c8'],
 'there are rivers in the sky':[62,356,'#2bbabc'],
 'the name of the rose':[73,327,'#9d3226'],
 'mujeres del alma mía':[33,311,'#b22622'],
 'limited edition of one':[51,346,'#b7bdbf'],
 'you have not yet heard your favourite song':[47,321,'#195e9b'],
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
  const [w,h,base]=Object.hasOwn(jackets,key)?jackets[key]:[defaultWidth,294+hash%65,b.tint||stock[hash%stock.length]]
  return {w:b.photo?Math.max(22,Math.min(95,h*b.photo.width/b.photo.height)):w,h,base,key,hash,title}
}
function randomFor(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
// Set each letter on a slightly uneven baseline, as in an ink drawing.
function print(c,words,x,y,end,font,size,color,track=0){
  const letters=Array.from(words)
  const rnd=randomFor(letters.length*175+Math.round(x))
  c.save();c.translate(x,y);c.rotate(Math.PI/2)
  c.font=size+'px '+font;c.fillStyle=color
  const widths=letters.map(a=>c.measureText(a).width)
  const width=widths.reduce((a,b)=>a+b,0)+track*(letters.length-1)
  const glyph=c.measureText('H')
  const scale=Math.min(1,(end-y)/width)
  let start=0
  c.scale(scale,1)
  for(let i=0;i<letters.length;i++){
    const w=widths[i]
    c.save()
    c.translate(start+w*.5,(rnd()-.5)*size*.015)
    c.rotate((rnd()-.5)*.014)
    c.scale(.99+.024*rnd(),.991+.018*rnd())
    c.fillText(letters[i],-w/2,glyph.actualBoundingBoxAscent*.47)
    c.restore()
    start+=w+track
  }
  c.restore()
}
// Measure the actual ink, including overhangs. Fit the whole line uniformly
// so a short name keeps the font's kerning and a long one stays on the spine.
function typeset(c,text,face,size,x,y,width,height,color,align='center'){
  if(!text)return
  c.save()
  c.font=size+'px '+face
  const measure=str=>{
    const m=c.measureText(str)
    return {str,w:m.actualBoundingBoxLeft+m.actualBoundingBoxRight,left:m.actualBoundingBoxLeft,
      up:m.actualBoundingBoxAscent,down:m.actualBoundingBoxDescent}
  }
  const layout=lines=>{
    const gap=size*.19
    const h=lines.reduce((total,l)=>total+l.up+l.down,0)+gap*(lines.length-1)
    const scale=Math.min(1,width/Math.max(...lines.map(l=>l.w)),height/h)
    return {lines,scale,h,gap}
  }
  let best=layout([measure(text)])
  if(best.scale<.76){
    const words=text.split(/\s+/)
    for(let i=1;i<words.length;i++){
      const two=layout([measure(words.slice(0,i).join(' ')),measure(words.slice(i).join(' '))])
      if(two.scale>best.scale)best=two
    }
  }
  c.fillStyle=color
  c.translate(x,y+(height-best.h*best.scale)/2)
  c.scale(best.scale,best.scale)
  for(const line of best.lines){
    const spare=width/best.scale-line.w
    const inset=align==='start'?0:align==='end'?spare:spare/2
    c.fillText(line.str,inset+line.left,line.up)
    c.translate(0,line.up+line.down+best.gap)
  }
  c.restore()
}

function editionType(c,b,s){
  const {hash,title,w,h}=s
  const by=b.author?.trim()
  const color=b.foreground||black
  const accent=b.accent||['#873942','#335963','#884724','#39453c','#784556'][hash%5]
  const variant=(hash>>>6)%8
  const face=['Garamond','Narrow','Block','Moda','Sans','Poster','Soft','Garamond'][hash%8]
  const line=['Block','Poster','Narrow'].includes(face)?title.toUpperCase():title
  const authorFace=['Garamond','Sans','Narrow','Soft'][(hash>>>13)%4]
  const end=h-(b.publisher?.trim()?44:17)
  const inset=16,pad=Math.max(4,w*.11)
  // Work in the final spine dimensions, before the artwork's aspect ratio
  // can distort the type. Both lines run from head to tail.
  c.save()
  c.scale(60/w,360/h)
  c.translate(w,0)
  c.rotate(Math.PI/2)
  const titleSize=Math.min(34,w*.72)
  const bySize=Math.min(18,w*.48)
  if(by && w>=48 && (variant===3||line.length+by.length>42)){
    const height=w-2*pad
    typeset(c,line,face,titleSize,inset,pad,end-inset,height*.56,color,'start')
    typeset(c,by,authorFace,bySize,inset,pad+height*.67,end-inset,height*.33,color,'end')
  }else{
    c.font=bySize+'px '+authorFace
    const authorSpace=by?Math.min((end-inset)*.44,Math.max(65,c.measureText(by).width)):0
    const split=end-authorSpace
    const band=by&&[1,4,5].includes(variant)
    if(band){
      c.fillStyle=accent
      c.fillRect(split-10,0,h-split+10,w)
    }
    typeset(c,line,face,titleSize,inset,pad,split-inset-(by?23:0),w-pad*2,color,'start')
    typeset(c,by,authorFace,bySize,split,pad,authorSpace,w-pad*2,band?b.accentInk||ivory:color)
    c.restore()
    return band?b.accentInk||ivory:color
  }
  c.restore()
  return color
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
  const top=18*360/s.h
  switch(key){
    case 'steppenwolf':
    case 'der steppenwolf':
      txt('Der Steppenwolf',30,top,176,'Garamond',30,'#171d2e')
      fill('M7 215L16 193L21 203L32 206L43 198L42 211L56 219L41 222L36 232L16 229Z','#203454')
      fill('M10 220L25 209L22 221L37 215L26 228L10 226Z','#435b72')
      oval(c,38,213,1.8,1.4,ivory)
      txt('Hermann Hesse',30,244,316,'Narrow',18,'#30344a',.65)
      stamp('suhrkamp',339,14,'#351c18')
      break
    case 'there are rivers in the sky':{
      const river=c.createLinearGradient(0,0,0,355)
      river.addColorStop(0,'#1dabc7');river.addColorStop(.47,'#2ebbad');river.addColorStop(.9,'#efd95e')
      rect(0,0,60,360,river)
      for(let k=0;k<12;k++){
        c.save();c.translate(-8+k*1.7,1)
        stroke('M28 -5C103 52 -6 74 27 112S67 154 19 191S75 245 30 302Q10 333 22 369',k%3?'#d19639aa':'#f4c342',1)
        c.restore()
      }
      txt('THERE ARE RIVERS IN THE SKY',30,14,204,'Moda',23,'#16161c',.6)
      txt('ELIF SHAFAK',30,225,307,'Moda',22,'#181824',.2)
      stamp('Knopf',337,15,black)
      break}
    case 'the name of the rose':{
      const fresco=c.createLinearGradient(0,0,0,357)
      fresco.addColorStop(0,'#3b1b16');fresco.addColorStop(.22,'#be3027');fresco.addColorStop(.64,'#973328');fresco.addColorStop(1,'#d5a282')
      rect(0,0,60,360,fresco)
      for(let i=0;i<520;i++)oval(c,rand()*60,rand()*360,rand()*3,rand()*5,i%2?'#ffdda017':'#23110113')
      for(let i=0;i<3;i++){
        const x=10+i*20
        oval(c,x,24,8,10,'#bb4135')
        rect(x-5,29,10,9,'#b94a39')
        oval(c,x-3,25,2,3,black);oval(c,x+3,25,2,3,black)
        stroke('M'+(x-4)+' 33h8',black,1.5)
      }
      txt('THE NAME',42,55,209,'Soft',22,ivory,.85)
      txt('OF THE ROSE',18,55,209,'Soft',22,ivory,.5)
      txt('UMBERTO ECO',30,236,313,'Garamond',21,ivory,.45)
      stamp('H M H',339,13,'#43231c')
      break}
    case 'mujeres del alma mía':
      for(let k=0;k<100;k++)rect(rand()*64,rand()*104-25,rand()*18,rand()*40,k%2?'#faac4170':'#e655353b')
      txt('ISABEL ALLENDE',30,17,139,'Block',21,ivory,1.4)
      txt('MUJERES DEL ALMA MÍA',30,156,305,'Block',23,'#ffe683',1.4)
      stamp('P & J',336,15,ivory)
      break
    case 'limited edition of one':
      rect(0,279,60,81,'#261931')
      fill('M-1 294L55 287L60 293L5 302L10 325L0 325Z','#bf2e64')
      txt('STEVEN WILSON',30,17,122,'Block',22,black,.7)
      txt('LIMITED EDITION OF ONE',30,135,266,'Block',25,'#fffdfa')
      stamp('Little',323,15,ivory);stamp('Brown',337,15,ivory)
      break
    case 'you have not yet heard your favourite song':
      oval(c,55,63,38,55,'#101317')
      stroke('M18 45Q59 11 56 65','#d52d34',8)
      oval(c,49,71,15,15,'#ef3a33')
      fill('M56 88Q47 114 54 135L60 150V91Z',ivory)
      fill('M-3 244Q38 231 62 273V360H-3Z','#dd3c2b')
      txt('You have not yet heard',42,12,215,'Block',25,ivory,.1)
      txt('your favourite song',17,12,212,'Block',25,ivory,.1)
      txt('Glenn McDonald',30,257,314,'Block',22,ivory)
      stamp('Canbury',337,14,ivory)
      break
    case 'ai superpowers':
      txt('AI',30,top,56,'Block',49,ivory)
      txt('SUPERPOWERS',30,65,227,'Narrow',29,ivory,1)
      txt('KAI-FU LEE',30,242,309,'Block',21,'#231d17',.5)
      stamp('Harper',338,15,ivory)
      break
    case 'bizum rize':
      landscape()
      for(let i=0;i<6;i++)fill('M51 '+(12+i*12)+'l12 -6v8l-12 6z',i%2?'#8da749':'#456991')
      txt('Alper Taş',30,177,242,'Sans',19,'#a93229',.2)
      txt('Bizum Rize',28,top,158,'Block',36,black,1)
      stamp('İletişim',339,14,ivory)
      break
    case 'dschinns':{
      const purple=c.createLinearGradient(0,0,0,360)
      purple.addColorStop(0,'#503576');purple.addColorStop(1,'#647fc2');rect(0,0,60,360,purple)
      txt('FATMA AYDEMIR',30,221,307,'Block',18,'#ffe1d9',.95)
      txt('DSCHINNS',30,top,203,'Poster',46,'#110c1d',-.45)
      stamp('HANSER',335,12,'#17101f')
      break}
    case 'flights':
      fill('M15 360Q10 346 23 336Q33 326 30 304Q29 297 38 283Q31 309 39 326L49 341L51 360Z','#282525')
      for(let j=0;j<42;j++){
        const t=j/42
        stroke('M32 328Q'+(t*62)+' 337 '+(-5+70*t)+' 363',j%2?'#e1ca94':'#644d39',1.5)
      }

      txt('FLIGHTS',30,top,150,'Block',36,'#372615',2)
      txt('OLGA TOKARCZUK',30,169,280,'Narrow',19,'#262024',1.3)
      break
    case 'just kids':
      txt('PATTI SMITH',30,186,299,'Garamond',24,ivory,2)
      txt('JUST KIDS',30,top,156,'Garamond',32,ivory,2)
      stamp('ecco',335,20,ivory)
      break
    case 'never split the difference':
      txt('NEVER SPLIT',43,top,188,'Block',24,black,.6)
      txt('THE DIFFERENCE',18,top,188,'Block',23,'#be2923',.1)
      txt('CHRIS VOSS',30,215,302,'Garamond',24,'#682523')
      penguin(337)
      break
    case 'shoe dog':
      txt('SHOE DOG',29,top,144,'Block',42,'#cd965e',.2)
      fill('M36 151C11 169 14 181 25 187L49 201L30 176Q22 166 36 151','#df473a')
      txt('PHIL KNIGHT',30,210,311,'Block',29,'#ce945d',.2)
      stamp('Scribner',338,15,ivory)
      break
    case 'the body keeps the score':
      txt('THE BODY KEEPS',43,top,180,'Narrow',20,'#101728',.8)
      txt('THE SCORE',18,top,151,'Narrow',20,'#101728',1.6)
      rect(11,198,38,43,ivory);rect(14,201,32,37,'#476997')
      fill('M27 215Q23 207 17 207Q26 205 30 211Q41 209 44 217L32 215L34 223L41 233L37 235L29 226L23 235L20 234Z','#212125')
      oval(c,31,208,3.4,3.7,black)
      for(const [a,z] of [[18,225],[40,207],[41,224],[28,234]])oval(c,a,z,2,2,'#ecc654')
      txt('Bessel van der Kolk',30,247,321,'Block',16,ivory,.2)
      penguin(339)
      break
    case 'yas':
      txt('Şengül Hablemitoğlu',30,134,260,'Narrow',22,'#1c3545',.25)
      txt('yas',30,top,78,'Moda',45,'#fffef9')
      txt('Uzun Bir Veda',30,87,124,'Garamond',15,'#622825')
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
      const pub=b.publisher?.trim()||''
      const color=editionType(c,b,s)
      if(pub){
        const imprints=[[/faber/i,'ff'],[/harpercollins/i,'HC'],[/harper perennial/i,'Perennial'],[/vintage/i,'Vintage'],[/knopf/i,'Knopf'],[/bloomsbury/i,'Bloomsbury'],[/simon & schuster/i,'S&S'],[/can yayın/i,'Can'],[/macmillan/i,'Macmillan'],[/penguin/i,'Penguin'],[/yapı kredi/i,'YKY'],[/scribner/i,'Scribner'],[/random house/i,'RH'],[/houghton mifflin/i,'HMH'],[/gallimard/i,'Gallimard']]
        const imprint=imprints.find(([pattern])=>pattern.test(pub))?.[1]||pub.replace(/\b(books|publishing|publishers|press|verlag)\b/ig,'').trim()||pub
        if(imprint==='Penguin')penguin(336)
        else if(imprint.length<=12)stamp(imprint,336,imprint.length<4?23:15,color)
        else{
          const parts=imprint.split(' ')
          if(parts.length===1)txt(imprint,30,316,352,'Sans',12,color)
          else{
            stamp(parts[0],329,14,color)
            stamp(parts.slice(1).join(' '),342,12,color)
          }
        }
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
  for(let x=0;x<w;x++)waveX[x]=scale*(Math.sin(x*.31/scale)*.13+Math.sin(x*.093/scale)*.23)
  for(let y=0;y<h;y++)waveY[y]=scale*(Math.sin(y*.32/scale)*.14+Math.cos(y*.075/scale)*.23)
  for(let y=1;y<h-1;y++){
    for(let x=1;x<w-1;x++){
      const idx=(y*w+x)*4
      const a=Math.round(x+waveY[y]+(rnd()-.5)*.49*scale)
      const b=Math.round(y+waveX[x]+(rnd()-.5)*.54*scale)
      const pos=(b*w+a)*4
      if(!src[pos+3]&&!src[idx+3])continue
      const grain=(rnd()+rnd()-1)*17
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
export function paint(canvas,books,tile=false,lean=books.length>1){
  const {specs,width,height:natural}=layout(books)
  const height=tile?372:natural
  const pad=tile?1.6:7
  // Rotate the last volume as one object. Leave room for its foot on the right.
  const angle=lean?-5.5*Math.PI/180:0
  const span=width+2*pad-specs.at(-1).h*Math.sin(angle)
  const scale=tile?2.25:Math.min(4,2300/span)
  canvas.width=Math.ceil(span*scale)
  canvas.height=Math.ceil(height*scale)
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.scale(scale,scale)
  let x=pad
  const skew=[-1.8,-1.2,0,1.5,2.4,1.8,1.2,.3,-.8,-1.6]
  const bounds=[]
  specs.forEach((s,i)=>{
    const turn=i===specs.length-1?angle:0
    const y=turn?Math.max(2-s.w*Math.sin(turn),height-6-s.h*Math.cos(turn))
                :height-s.h-6+(s.hash%5-2)*1.3
    bounds.push({left:x*scale/canvas.width,top:y*scale/canvas.height,
      width:s.w*scale/canvas.width,height:s.h*scale/canvas.height,base:s.base,turn})
    c.save();c.translate(x,y)
    if(turn)c.rotate(turn)
    else{
      const shift=skew[i%skew.length]
      c.transform(1,0,-shift/s.h,1,shift,0)
    }
    spine(c,books[i],s);c.restore();x+=s.w+.8
  })
  if(!books.some(b=>b.photo))inkTexture(c,scale)
  return bounds
}
// Share in-flight downloads and decoded covers between the shelf and dialog.
// Bound retained images on large shelves and allow retry after an error.
const covers=new Map()
export function coverImage(url,priority='low'){
  let entry=covers.get(url)
  if(entry)covers.delete(url)
  else{
    const img=new Image()
    img.alt=''
    img.fetchPriority=priority
    img.src=url
    entry={img,ready:img.decode().then(()=>img,()=>{
      if(covers.get(url)===entry)covers.delete(url)
      return null
    })}
  }
  if(priority==='high')entry.img.fetchPriority='high'
  covers.set(url,entry)
  if(covers.size>24)covers.delete(covers.keys().next().value)
  return entry.ready
}
export async function tint(b){
  if(!b.cover||Object.hasOwn(jackets,bookSpec(b).key))return
  const img=await coverImage(b.cover)
  if(!img)return
  try{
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
    // Pick a contrasting secondary ink from the actual cover.
    const accent=colors.slice(1,26).filter(rgb=>Math.abs(lum(bg)-lum(rgb))>52)
      .sort((a,b)=>Math.max(...b)-Math.min(...b)-Math.max(...a)+Math.min(...a))[0]
    if(accent){
      b.accent='rgb('+accent.join(',')+')'
      b.accentInk=lum(accent)>155?black:ivory
    }
    b.tint='rgb('+bg.join(',')+')'
    b.foreground=fg?'rgb('+fg.join(',')+')':lum(bg)>135?black:ivory
  }catch{}
}
// The first line reuses the actual pen paths from the wordmark.
const glyphs=new Map()
const wordmark=document.querySelector('#welcome h1 img')
const lettering=fetch(wordmark.src).then(r=>r.text()).then(svg=>{
  const doc=new DOMParser().parseFromString(svg,'image/svg+xml')
  for(const el of doc.querySelectorAll('path[data-advance]')){
    glyphs.set(el.id,{path:new Path2D(el.getAttribute('d')),width:Number(el.getAttribute('data-advance'))})
  }
}).catch(()=>{}) // The image and native text still work if SVG parsing fails.
export const ready=Promise.all([fontsReady,lettering,wordmark.decode()])
const marks={
  '\u0308':'M-14-13v1M12-13v1','\u0327':'M2 86Q14 96-7 103',
  '\u0306':'M-16-20Q0-1 16-20','\u0301':'M-7-9L9-24',
  '\u0300':'M7-9L-9-24','\u0302':'M-15-9L0-22L15-9',
  '\u0303':'M-18-11C-8-27 6 0 17-17','\u030a':'M0-7a10 10 0 1 1 .1 0'
}
export function ownerLine(name){
  const owner=name?.trim().replaceAll('İ','i').toLowerCase()
  return owner?owner+'’s':''
}
export function headline(canvas,name){
  const c=canvas.getContext('2d')
  const owner=ownerLine(name)
  c.font='130px Garamond'
  const letters=Array.from(owner.normalize('NFC'),letter=>{
    const [base,...accents]=letter.normalize('NFD')
    const key=base==='-'?'dash':base==="'"?'’':base==='i'&&accents.length?'ı':base
    const glyph=accents.every(a=>marks[a])&&glyphs.get(key)
    return {letter,accents,glyph,advance:glyph?glyph.width+6:c.measureText(letter).width+7}
  })
  const width=letters.reduce((sum,item)=>sum+item.advance,0)
  const scale=Math.min(1,1400/(width||1))
  const offset=owner?Math.ceil((/[gjpqy]/.test(owner)?190:141)*scale):0
  canvas.width=1490
  canvas.height=258+offset
  c.drawImage(wordmark,0,offset,1490,258)
  if(!owner)return
  c.save()
  c.translate((1490-(width-16)*scale)/2,74*scale)
  c.scale(scale,scale)
  c.lineJoin=c.lineCap='round'
  c.strokeStyle=c.fillStyle=ink
  c.font='130px Garamond'
  for(const {letter,accents,glyph,advance} of letters){
    if(glyph){
      c.lineWidth=14
      c.stroke(glyph.path)
      c.save()
      c.translate((glyph.width-11)/2,0)
      for(const mark of accents)path(c,marks[mark],null,ink,mark==='\u0308'?16:10)
      c.restore()
    }else c.fillText(letter,0,75)
    c.translate(advance,0)
  }
  c.restore()
}
export function story(group,stats,name){
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=1920
  const c=canvas.getContext('2d')
  c.fillStyle='#fffdf7';c.fillRect(0,0,1080,1920)
  const logo=document.createElement('canvas')
  headline(logo,name)
  const titleH=964*logo.height/logo.width
  c.drawImage(logo,58,343-titleH/2,964,titleH)
  const row=document.createElement('canvas')
  paint(row,group)
  const scale=Math.min(970/row.width,788/row.height)
  const w=row.width*scale,h=row.height*scale
  c.drawImage(row,540-w/2,914-h/2,w,h)
  const items=statEntries(stats)
  const first=items.filter(([key])=>!key.startsWith('Favorite')).length
  items.forEach(([key,value],i)=>{
    const top=i<first
    const count=top?first:items.length-first
    const x=count===1?540:count===2?[310,770][top?i:i-first]:[219,540,861][i]
    const y=top?1430:1605
    label(c,String(value).toLowerCase(),x,y,'Garamond',top?77:54,top?262:410,ink)
    label(c,key.toLowerCase(),x,y+56,'Sans',27,258,ink)
  })
  c.globalAlpha=.02;c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(0,0,1080,1920)
  return canvas
}
export function statEntries(s){
  return [['Books read',s.count],['Pages read',s.pages?s.pages.toLocaleString('en-US')+(s.partial?'+':''):'—'],['Average rating',s.average?s.average.toFixed(2):'—'],['Favorite book',s.favorite||'—'],['Favorite author',s.author||'—']].filter(([,value])=>!s.manual||value!=='—')
}

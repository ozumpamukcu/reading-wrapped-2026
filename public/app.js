import {paint,demo,ready,tint,story,statEntries,headline,ownerLine} from './art.js'
import {profileId,parseCSV,exclusions,stats,storyRows} from './books.js'
import {picks,swapPick} from './picks.js'
const $=s=>document.getElementById(s)
const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
let data, totals, skipped=[], revision=0, page=0, rows=[]
const small=matchMedia('(max-width:760px)')
const shelf=$('shelf')
let pan=null
shelf.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button!==0||shelf.scrollWidth<=shelf.clientWidth)return
  shelf.setPointerCapture(e.pointerId)
  pan={x:e.clientX,left:shelf.scrollLeft}
}
shelf.onpointermove=e=>{if(pan)shelf.scrollLeft=pan.left+pan.x-e.clientX}
shelf.onlostpointercapture=()=>{pan=null}
function drawShelf(){
  const left=shelf.scrollLeft
  const strip=document.createElement('div')
  strip.className='strip'
  // Adjacent tiles keep a single scrolling shelf sharp beyond canvas size limits.
  const {books}=data
  for(let i=0;i<books.length;i+=10){
    const group=books.slice(i,i+10)
    const canvas=document.createElement('canvas')
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label',group.map(b=>b.title+(b.reading?' (currently reading)':'')).join(', '))
    paint(canvas,group,books.length>10)
    strip.append(canvas)
  }
  shelf.replaceChildren(strip)
  shelf.scrollLeft=left
  measureShelf()
}
function measureShelf(){
  const scrollable=shelf.scrollWidth>shelf.clientWidth+2
  shelf.classList.toggle('scrollable',scrollable)
  shelf.tabIndex=scrollable?0:-1
}
new ResizeObserver(measureShelf).observe(shelf)
function fitStats(){
  for(const el of $('totals').querySelectorAll('strong')){
    el.style.fontSize=''
    const width=el.parentElement.clientWidth
    if(width>0 && el.scrollWidth>width){
      const size=parseFloat(getComputedStyle(el).fontSize)
      el.style.fontSize=Math.max(14,Math.floor(size*width/el.scrollWidth))+'px'
    }
  }
}
new ResizeObserver(fitStats).observe($('totals'))
function drawTitle(){
  const title=$('resultTitle')
  const prefix=ownerLine(data.name)
  title.setAttribute('aria-label',(prefix?prefix+' ':'')+'reading wrapped '+'2026')
  headline(title,data.name)
}
function draw(){
  if(!data)return
  drawTitle()
  drawShelf()
  $('totals').replaceChildren(...statEntries(totals).map(([title,value])=>{
    const box=make('div',title)
    box.append(make('strong',value));return box
  }))
}
function drawHome(){
  const group=demo
  $('sample').setAttribute('aria-label',group.map(b=>b.title).join(', '))
  paint($('sample'),group)
}
small.onchange=()=>{drawHome();draw()}
function matches(){
  const blocked=[data.blocked||'',...skipped].join('\n')
  const books=[...data.books,...(data.history||[])]
  document.querySelector('.recommend').hidden=false
  if(data.loading){
    $('matches').replaceChildren()
    $('matchnote').textContent='finding books for you…'
    $('matchnote').hidden=false
    return
  }
  const next=picks(books,totals.favorite,blocked)
  $('matchnote').textContent=''
  $('matchnote').hidden=true
  const initialBest=next[0]?.title
  $('matches').replaceChildren()
  document.querySelector('.recommend').hidden=!next.length && !skipped.length
  $('filter').hidden=!!data.demo || data.checked==='public' || data.checked==='personal'
  function cardAt(i){
    const b=next[i]
    const card=make('article','')
    const a=make('a',b.title)
    a.target='_blank';a.rel='noreferrer'
    a.href='https://www.goodreads.com/search?q='+encodeURIComponent(b.title+' '+b.author)
    const skip=make('button','I know this one')
    skip.className='skip'
    skip.onclick=()=>{
      if(!swapPick(next,i,books,totals.favorite,data.blocked,skipped)){
        skip.textContent='No more matches'
        skip.disabled=true
        return
      }
      const updated=cardAt(i)
      card.replaceWith(updated)
      updated.querySelector('.skip').focus({preventScroll:true})
    }
    const head=make('div',''), body=make('div','')
    if(i===0 && b.title===initialBest)head.append(make('small','Best match'))
    head.append(a,make('span',b.author))
    const reason=make('p',b.why)
    reason.className='reason'
    body.append(make('p',b.copy),reason,skip)
    card.append(head,body)
    return card
  }
  next.forEach((_,i)=>$('matches').append(cardAt(i)))
  if(!next.length){
    $('matchnote').hidden=false
    $('matchnote').textContent=''
    if(skipped.length){
      const reset=make('button','Reset skipped books')
      reset.onclick=()=>{skipped=[];matches()};$('matches').append(reset)
    }
  }
}
function options(key,items,selected){
  const list=[...new Set(items.filter(Boolean))]
  $(key).replaceChildren(new Option('Choose…',''),...list.map(s=>new Option(s,s)))
  $(key).value=selected
}
function buttonText(){
  $('download').textContent=rows.length>1?'Save Story '+(page+1)+' of '+rows.length:'save instagram story'
}
function show(result){
  revision++
  data=result;totals=stats(data);skipped=[];page=0
  $('paste').value=''
  $('want').href='https://www.goodreads.com/review/list/'+(data.id||'')+'?shelf=to-read'
  $('error').hidden=true;$('welcome').hidden=true;$('results').hidden=false
  $('name').value=data.name
  options('favorite',data.books.map(b=>b.title),totals.favorite)
  options('author',data.books.map(b=>b.author),totals.author)
  $('chosen').replaceChildren(...data.books.map((b,i)=>new Option(b.title,i)))
  $('rating').value=String(data.books[0].rating||0)
  rows=storyRows(data.books);buttonText()
  $('details').textContent=totals.partial?'missing page counts are excluded.':''
  $('details').hidden=!totals.partial
  data.loading=!!data.id
  shelf.scrollLeft=0
  draw();matches();window.scrollTo(0,0)
  if(data.loading)enrich(data)
  const current=data
  let index=0
  async function worker(){
    while(index<current.books.length&&current===data){
      await tint(current.books[index++])
    }
  }
  if(current.books.some(b=>b.cover))Promise.all(Array.from({length:5},worker)).then(()=>{if(current===data)drawShelf()})
}
async function enrich(current){
  const request=async(path,timeout)=>{
    try{
      const r=await fetch(path,{signal:AbortSignal.timeout(timeout)})
      return r.ok?await r.json():{}
    }catch{return {}}
  }
  const want=request('/want/'+current.id,10500).then(({titles})=>{
    if(Array.isArray(titles)){
      current.blocked=[current.blocked||'',...titles].join('\n')
      current.checked='public'
    }
  })
  const queue=current.books.slice().sort((a,b)=>Number(b.rating>=4)-Number(a.rating>=4))
  let progress=0
  async function worker(){
    while(current===data&&queue.length){
      const b=queue.shift()
      if(!b.edition)continue
      const info=await request('/edition/'+b.edition,8200)
      if(data!==current)return
      Object.assign(b,info)
      if(++progress%10===0)drawShelf()
    }
  }
  const all=Promise.all([worker(),worker(),worker()])
  await Promise.all([want,Promise.race([all,new Promise(resolve=>setTimeout(resolve,9000))])])
  if(data!==current)return
  current.loading=false
  drawShelf()
  matches()
  // Late jacket metadata may refresh artwork, never an already visible pick.
  await all
  if(current===data&&progress>9)drawShelf()
}
function home(){
  revision++;data=null;$('welcome').hidden=false;$('results').hidden=true
  $('url').value='';$('error').hidden=true;window.scrollTo(0,0)
}
function fail(text){
  $('error').hidden=false
  $('error').textContent=text+' '
  const other=make('button','Choose CSV')
  other.className='upload';other.onclick=()=>$('csv').click();$('error').append(other)
}
$('lookup').onsubmit=async e=>{
  e.preventDefault()
  const id=profileId($('url').value)
  if(!id)return fail('Paste a Goodreads profile link like goodreads.com/user/show/123456.')
  $('error').hidden=true
  const job=++revision
  $('submit').disabled=true;$('submit').firstChild.textContent='reading…'
  try{
    const response=await fetch('/year/'+id,{signal:AbortSignal.timeout(14500)})
    if(!response.ok)throw Error()
    const result=await response.json()
    if(job===revision)show({...result,id})
  }catch{
    if(job===revision)fail('We couldn’t read your public 2026 Year in Books. Check the link or use a library CSV.')
  }finally{$('submit').disabled=false;$('submit').firstChild.textContent='unwrap my shelf'}
}
document.querySelector('.back').onclick=home
$('demo').onclick=()=>show({books:demo.map(b=>({...b})),name:'',demo:true,average:3.47})
$('help').onclick=()=>$('guide').showModal()
$('edit').onclick=()=>$('editor').showModal()
$('filter').onclick=()=>{$('editor').close();$('exclusion').showModal()}
for(const el of document.querySelectorAll('.close,.closeDone'))el.onclick=()=>el.closest('dialog').close()
for(const el of document.querySelectorAll('.upload'))el.onclick=()=>$('csv').click()
$('apply').onclick=()=>{
  const text=$('paste').value.trim()
  if(!text){$('paste').focus();return}
  data.blocked=[data.blocked||'',text].join('\n');data.checked='paste'
  $('paste').value='';matches();$('exclusion').close()
}
$('csv').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  const filtering=$('exclusion').open
  document.querySelector('dialog[open]')?.close()
  try{
    const source=await file.text()
    if(filtering){
      data.blocked=(data.blocked||'')+'\n'+exclusions(source)
      data.checked='CSV';matches()
    }else show(parseCSV(source))
  }catch(err){
    if(filtering){$('matchnote').hidden=false;$('matchnote').textContent=err.message}
    else {home();fail(err.message)}
  }
}
$('name').oninput=()=>{data.name=$('name').value.trim();drawTitle()}
for(const field of ['favorite','author'])$(field).onchange=()=>{totals[field]=$(field).value;draw();matches()}
$('photo').onclick=()=>$('pic').click()
$('pic').onchange=async e=>{
  const item=data.books[$('chosen').value]
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
    const img=await createImageBitmap(file)
    if(img.width>img.height)throw Error()
    item.photo=img;draw();$('photoNote').textContent='Spine added to '+item.title+'.'
  }catch{$('photoNote').textContent='Choose a vertical PNG, JPEG or WebP photo.'}
}
$('chosen').onchange=()=>{
  $('rating').value=String(data.books[$('chosen').value].rating||0)
  $('photoNote').textContent='use a tightly cropped upright photo. it stays in this tab.'
}
$('rating').onchange=()=>{
  data.books[$('chosen').value].rating=Number($('rating').value)
  const updated=stats(data)
  totals.average=updated.average
  if(!totals.favorite && updated.favorite){
    totals.favorite=updated.favorite
    $('favorite').value=updated.favorite
  }
  if(!totals.author && updated.author){
    totals.author=updated.author
    $('author').value=updated.author
  }
  draw();matches()
}
$('reset').onclick=()=>{delete data.books[$('chosen').value].photo;draw();$('chosen').onchange()}
$('download').onclick=async()=>{
  await ready
  const canvas=story(rows[page],totals,data.name,page,rows.length)
  const a=$('save')
  a.download='Reading-Wrapped-2026'+(rows.length>1?'-'+(page+1):'')+'.png'
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href)
  $('storyImage').src=a.href=URL.createObjectURL(blob)
  a.textContent=rows.length===1?'save png':'Save '+(page+1)+' of '+rows.length
  $('next').hidden=rows.length===1
  if(!$('preview').open)$('preview').showModal()
}
$('next').onclick=()=>{page=(page+1)%rows.length;buttonText();$('download').onclick()}
await ready
drawHome()
if(window.personalShelf)show(window.personalShelf)

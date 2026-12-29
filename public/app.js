import {paint,demo,ready,tint,coverImage,story,statEntries,headline,ownerLine} from './art.js'
import {profileId,parseCSV,includeLibrary,stats,storyBooks,storyLimit,copiedYear} from './books.js'
import {picks,swapPick,catalogueSummary,normalize} from './picks.js'
const $=s=>document.getElementById(s)
const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
let data, totals, skipped=[], revision=0
const small=matchMedia('(max-width:760px)')
const shelf=$('shelf')
const detail=$('bookDetail')
const requests=new WeakMap()
function requestEdition(book){
  const slug=book.edition||book.id
  if(!slug||location.protocol==='file:'||!/^\d{1,15}(?:[.-][\w-]{1,180})?$/.test(slug))return Promise.resolve({})
  if(!requests.has(book)){
    const job=fetch('/edition/'+slug,{signal:AbortSignal.timeout(8200)})
      .then(r=>r.ok?r.json():{}).catch(()=>({}))
    requests.set(book,job)
  }
  return requests.get(book)
}
detail.onclick=e=>{
  if(e.target!==detail)return
  const r=detail.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)detail.close()
}
function coverSources(book){
  if(location.protocol==='file:'&&demo.includes(book))return new Set()
  const sample=location.protocol==='file:'?null:demo.find(b=>b.id===book.id)?.cover
  return new Set([book.editionCover,sample,book.cover].filter(Boolean))
}
function warmCover(book,priority){
  if(!priority&&navigator.connection?.saveData)return
  const [url]=coverSources(book)
  if(url)coverImage(url,priority)
}
// Only prepare jackets near the viewport. Do not request edition pages on hover.
const visibleSpines=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(isIntersecting){
      target.warm()
      visibleSpines.unobserve(target)
    }
  }
},{rootMargin:'0px 100px'})
let detailVersion=0
async function showBook(book,base){
  const version=++detailVersion
  const sampleBook=demo.find(b=>b.id===book.id)
  $('bookTitle').textContent=book.title
  $('bookAuthor').textContent=book.author||''
  const rating=$('bookRating')
  if(book.rating){
    const stars=make('span','★'.repeat(book.rating)+'☆'.repeat(5-book.rating))
    stars.setAttribute('aria-label',book.rating+' out of 5 stars')
    stars.setAttribute('role','img')
    rating.replaceChildren(document.createTextNode('your rating '),stars)
  }else rating.textContent=book.reading?'currently reading':book.edition?'rating unavailable':'unrated'

  const jacket=$('jacket')
  const fallback=make('div',book.title)
  fallback.className='coverType'
  fallback.style.backgroundColor=base
  fallback.style.color=book.foreground||'#fffdf7'
  jacket.replaceChildren(fallback)
  // A closed or replaced dialog must ignore late image and metadata responses.
  const current=()=>detail.open&&version===detailVersion
  async function loadCover(){
    const sources=coverSources(book)
    // Look up an alternative edition image only if the existing images fail.
    for(const src of [...sources,null]){
      if(!current())return
      const url=src||(await requestEdition(book)).editionCover
      if(!current()||!url||(!src&&sources.has(url)))return
      const img=await coverImage(url,'high')
      if(!img)continue
      if(current())jacket.replaceChildren(img)
      return
    }
  }
  const summary=$('bookSummary')
  const copy=sampleBook?.summary||catalogueSummary(book)||book.summary
  summary.textContent=copy||'loading…'
  detail.showModal()
  loadCover()
  if(copy)return
  const info=await requestEdition(book)
  if(current()){
    summary.textContent=info.summary||'no summary available'
  }
}

// Buttons follow the same geometry as the painted books, even as a tile resizes.
function interactiveRow(row,canvas,books,tile=false,lean=true){
  const bounds=paint(canvas,books,tile,lean)
  canvas.setAttribute('aria-hidden','true')
  const buttons=bounds.map(({left,top,width,height,base,turn},i)=>{
    const button=make('button','')
    const book=books[i]
    button.className='spine'
    button.setAttribute('aria-label',[book.title,book.author].filter(Boolean).join(' by '))
    button.setAttribute('aria-haspopup','dialog')
    for(const [prop,value] of Object.entries({left,top,width,height}))button.style[prop]=value*100+'%'
    if(turn){
      button.style.transformOrigin='top left'
      button.style.transform='rotate('+turn+'rad)'
    }
    button.warm=()=>warmCover(book)
    button.onpointerenter=button.onfocus=()=>warmCover(book,'high')
    button.onclick=()=>showBook(book,base)
    return button
  })
  row.querySelectorAll('.spine').forEach(b=>visibleSpines.unobserve(b))
  row.replaceChildren(canvas,...buttons)
  buttons.forEach(b=>visibleSpines.observe(b))
}
let pan=null
shelf.onpointerdown=e=>{
  pan=null
  if(e.pointerType!=='mouse'||e.button!==0||shelf.scrollWidth<=shelf.clientWidth)return
  pan={id:e.pointerId,x:e.clientX,left:shelf.scrollLeft,dragging:false}
}
shelf.onpointermove=e=>{
  if(!pan||pan.id!==e.pointerId)return
  if(!(e.buttons&1)){pan=null;return}
  const dx=e.clientX-pan.x
  if(!pan.dragging){
    if(Math.abs(dx)<5)return
    shelf.setPointerCapture(e.pointerId)
    pan.dragging=true
    shelf.classList.add('dragging')
  }
  shelf.scrollLeft=pan.left-dx
}
shelf.onpointerup=shelf.onpointercancel=shelf.onlostpointercapture=()=>{
  pan=null
  shelf.classList.remove('dragging')
}
function drawShelf(){
  const left=shelf.scrollLeft
  const active=Array.from(shelf.querySelectorAll('.spine')).indexOf(document.activeElement)
  const strip=document.createElement('div')
  strip.className='strip'
  const {books}=data
  for(let i=0;i<books.length;i+=10){
    const row=make('div','')
    row.className='bookRow'
    interactiveRow(row,document.createElement('canvas'),books.slice(i,i+10),books.length>10,books.length>1&&i+10>=books.length)
    strip.append(row)
  }
  shelf.querySelectorAll('.spine').forEach(b=>visibleSpines.unobserve(b))
  shelf.replaceChildren(strip)
  shelf.scrollLeft=left
  if(active>=0)shelf.querySelectorAll('.spine')[active]?.focus({preventScroll:true})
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
  drawTotals()
}
function drawTotals(){
  $('totals').replaceChildren(...statEntries(totals).map(([title,value])=>{
    const box=make('div',title)
    box.append(make('strong',value));return box
  }))
}
function drawHome(){
  interactiveRow($('illustration'),$('sample'),demo)
}
small.onchange=()=>{drawHome();draw()}
function matches(){
  const blocked=[data.blocked||'',...skipped].join('\n')
  const books=[...data.books,...(data.history||[])]
  $('library').hidden=!!data.demo||data.checked==='CSV'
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
  $('filter').hidden=!!data.demo || data.checked==='public' || data.checked==='personal' || data.checked==='CSV'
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
function show(result){
  selection=undefined
  $('copyYear').hidden=true
  $('openYear').removeAttribute('href')
  $('yearPaste').value=''
  revision++
  data=result;totals=stats(data);skipped=[]
  $('url').value=''
  $('paste').value=''
  $('want').href='https://www.goodreads.com/review/list/'+(data.id||'')+'?shelf=to-read'
  $('error').hidden=true;$('welcome').hidden=true;$('results').hidden=false
  $('name').value=data.name
  options('favorite',data.books.map(b=>b.title),totals.favorite)
  options('author',data.books.map(b=>b.author),totals.author)
  $('chosen').replaceChildren(...data.books.map((b,i)=>new Option(b.title,i)))
  $('rating').value=String(data.books[0].rating||0)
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
  const loadWant=async()=>{
    try{
      const r=await fetch('/want',{method:'POST',body:current.id,signal:AbortSignal.timeout(10500)})
      return r.ok?await r.json():{}
    }catch{return {}}
  }
  const want=loadWant().then(({titles})=>{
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
      const info=await requestEdition(b)
      if(data!==current)return
      if(b.pages)delete info.pages
      Object.assign(b,info)
      if(current.source&&totals.partial&&info.pages){
        const {pages,partial}=stats(current)
        Object.assign(totals,{pages,partial})
        $('details').hidden=!partial
        drawTotals()
      }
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
function offerPaste(id,message){
  $('error').hidden=false
  $('error').textContent=message
  $('openYear').href='https://www.goodreads.com/user/year_in_books/2026/'+id
  $('copyYear').hidden=false
  $('pasteError').hidden=true
}
$('yearPaste').onpaste=e=>{
  e.preventDefault()
  const html=e.clipboardData.getData('text/html')
  const result=html&&copiedYear(html)
  if(result)show(result)
  else $('pasteError').hidden=false
}
$('url').oninput=()=>{
  $('copyYear').hidden=true
  $('error').hidden=true
}
$('lookup').onsubmit=async e=>{
  e.preventDefault()
  const id=profileId($('url').value)
  if(!id)return fail('Paste a Goodreads profile link like goodreads.com/user/show/123456.')
  $('error').hidden=true
  $('copyYear').hidden=true
  const job=++revision
  $('submit').disabled=true;$('submit').firstChild.textContent='reading…'
  try{
    const response=await fetch('/year',{method:'POST',body:id,signal:AbortSignal.timeout(14500)})
    const result=await response.json()
    if(!response.ok){if(job===revision)offerPaste(id,result.error||'could not read this year.');return}
    if(job===revision)show({...result,id})
  }catch{
    if(job===revision)offerPaste(id,'we couldn’t reach goodreads. you can still import your year below.')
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
  const filtering=$('exclusion').open||$('editor').open
  document.querySelector('dialog[open]')?.close()
  try{
    const source=await file.text()
    if(filtering){
      includeLibrary(data,source)
      const updated=stats(data)
      if(!totals.favorite)totals.favorite=$('favorite').value=updated.favorite
      if(!totals.author)totals.author=$('author').value=updated.author
      totals.average=updated.average
      $('rating').value=String(data.books[$('chosen').value].rating||0)
      draw();matches()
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
  data.books[$('chosen').value].edited=true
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
const picker=$('storyPicker')
let selection
function chooseStoryBooks(){
  $('preview').close()
  const draft=new Set(selection||data.books.slice(0,12).map((_,i)=>i))
  const search=$('storySearch')
  search.value=''
  const list=$('storyList')
  const choices=data.books.map((book,i)=>{
    const row=make('label','')
    const box=make('input','')
    box.type='checkbox'
    box.onchange=()=>{
      if(!box.checked)draft.delete(i)
      else if(draft.size<storyLimit)draft.add(i)
      refresh()
    }
    const text=make('span',book.title)
    text.append(make('small',book.author||''))
    row.append(box,text)
    return {row,box,key:normalize([book.title,book.author].join(' '))}
  })
  list.replaceChildren(...choices.map(c=>c.row))
  function refresh(){
    $('storyCount').textContent=draft.size+' of '+storyLimit+' selected'
    $('storyApply').disabled=!draft.size
    $('storyClear').disabled=!draft.size
    choices.forEach(({box},i)=>{
      box.checked=draft.has(i)
      box.disabled=!box.checked&&draft.size>=storyLimit
    })
  }
  search.oninput=()=>{
    const query=normalize(search.value)
    let found=0
    for(const {row,key} of choices){
      row.hidden=!key.includes(query)
      if(!row.hidden)found++
    }
    $('storyEmpty').hidden=!!found
    list.scrollTop=0
  }
  $('storyClear').onclick=()=>{draft.clear();refresh()}
  $('storyReset').onclick=()=>{
    draft.clear()
    data.books.slice(0,12).forEach((_,i)=>draft.add(i))
    search.value='';search.oninput();refresh()
  }
  $('storyApply').onclick=()=>{
    if(!draft.size)return
    selection=draft
    picker.close()
    previewStory()
  }
  search.oninput();refresh();picker.showModal()
}
$('chooseStory').onclick=$('changeStory').onclick=chooseStoryBooks
$('download').onclick=previewStory
async function previewStory(){
  await ready
  const chosen=storyBooks(data.books,selection)
  const canvas=story(chosen,totals,data.name)
  $('storyImage').alt='story with '+chosen.map(b=>b.title).join(', ')
  const a=$('save')
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href)
  $('storyImage').src=a.href=URL.createObjectURL(blob)
  if(!$('preview').open)$('preview').showModal()
}
// Start while lettering and the shelf canvas are being prepared.
if(!$('welcome').hidden)demo.forEach(b=>warmCover(b))
await ready
drawHome()

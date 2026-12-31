import {paint,demo,homeReady,ready,tint,coverImage,clothCover,papers,story,statEntries,headline,ownerLine} from './art.js'
import {uniqueBooks,annualKey,manualBook,profileId,parseCSV,includeLibrary,stats,moveBook,storyBooks,storyLimit,copiedYear} from './books.js'
// The catalogue and ranking index are not needed to open the home page.
let pickJob
function loadPicks(){
  if(!pickJob)pickJob=import('./picks.js').catch(error=>{pickJob=null;throw error})
  return pickJob
}
const normalize=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replaceAll('ı','i').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const $=s=>document.getElementById(s)
const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
let data, totals, skipped=[], revision=0
const small=matchMedia('(max-width:760px)')
const shelf=$('shelf')
const detail=$('bookDetail')
const requests=new WeakMap()
function requestEdition(book,signal){
  const slug=book.edition||book.id
  if(!slug||location.protocol==='file:'||!/^\d{1,15}(?:[.-][\w-]{1,180})?$/.test(slug))return Promise.resolve({})
  if(!requests.has(book)){
    const timeout=AbortSignal.timeout(8200)
    const job=fetch('/edition/'+slug,{signal:signal?AbortSignal.any([signal,timeout]):timeout})
      .then(r=>r.ok?r.json():{}).then(info=>{
        if(info.summary&&/(?:…|\.{2,})/.test(info.summary))delete info.summary
        return info
      }).catch(()=>({}))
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
function turnCover(button,jacket){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!jacket.animate)return
  const from=button.getBoundingClientRect(),to=jacket.getBoundingClientRect()
  const side=make('canvas','')
  const source=button.firstChild
  side.width=source.width
  side.height=source.height
  side.getContext('2d').drawImage(source,0,0)
  side.className='turning'
  side.style.cssText='left:'+to.left+'px;top:'+to.top+'px;width:'+from.width+'px;height:'+to.height+'px'
  detail.append(side)
  const flight=side.animate([
    {transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scaleY('+from.height/to.height+')'},
    {transform:'perspective(650px) rotateY(85deg)',opacity:0}
  ],{duration:260,easing:'ease-out',fill:'both'})
  flight.onfinish=()=>side.remove()
  jacket.animate([{transform:'perspective(650px) rotateY(-85deg)',opacity:0},
    {transform:'perspective(650px) rotateY(0deg)',opacity:1}],
    {duration:290,delay:95,easing:'ease-out',fill:'backwards'})
}
async function showBook(book,base,button){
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
  summary.textContent=sampleBook?.summary||book.summary||''
  detail.showModal()
  turnCover(button,jacket)
  loadCover()
  if(sampleBook?.summary)return
  const module=await loadPicks().catch(()=>null)
  if(!current())return
  const copy=module?.catalogueSummary(book)||book.summary
  if(copy){summary.textContent=copy;return}
  const info=await requestEdition(book)
  if(current()){
    summary.textContent=info.summary||(info.topics?.length&&module?module.recommendationCopy({tags:info.topics}):'no summary available')
  }
}

// Buttons follow the same geometry as the painted books, even as a tile resizes.
function interactiveRow(row,canvas,books,tile=false,lean=true,start=-1){
  const sampleRow=row===$('illustration')
  const bounds=paint(canvas,books,tile,lean,{separate:true,...(sampleRow?{maxWidth:1400}:{})})
  canvas.setAttribute('aria-hidden','true')
  const buttons=bounds.map(({left,top,width,height,base,turn,art,shift},i)=>{
    const button=make('button','')
    const book=books[i]
    button.className='spine'
    art.style.transform='skewX('+(-shift)+'rad)'
    if(start>=0&&start+i<18){
      art.className='arriving'
      art.style.animationDelay=(start+i)*32+'ms'
      art.onanimationend=()=>art.classList.remove('arriving')
    }
    button.append(art)
    button.setAttribute('aria-label',[book.title,book.author].filter(Boolean).join(' by '))
    button.setAttribute('aria-haspopup','dialog')
    for(const [prop,value] of Object.entries({left,top,width,height}))button.style[prop]=value*100+'%'
    if(turn){
      button.style.transformOrigin='top left'
      button.style.transform='rotate('+turn+'rad)'
    }
    button.warm=()=>warmCover(book)
    button.onpointerenter=button.onfocus=()=>warmCover(book,'high')
    button.onclick=()=>{
      if(!ordering||!shelf.contains(button))showBook(book,base,button)
    }
    return button
  })
  row.querySelectorAll('.spine').forEach(b=>visibleSpines.unobserve(b))
  row.replaceChildren(canvas,...buttons)
  // Sample covers are downloaded only when a visitor targets a book.
  if(!sampleRow)buttons.forEach(b=>visibleSpines.observe(b))
}
// Keep horizontal panning as the default, including on touch screens.
let ordering=false,move=null
function positionHint(index){
  $('orderHint').textContent=index===undefined?'drag a book or use the left and right arrow keys':
    data.books[index].title+' moved to position '+(index+1)+' of '+data.books.length
}
function setOrdering(value){
  stopMove()
  ordering=value
  $('reorder').textContent=value?'done':'reorder books'
  $('reorder').setAttribute('aria-pressed',value)
  $('orderHint').hidden=!value
  if(value)positionHint()
  shelf.classList.toggle('ordering',value)
}
$('reorder').onclick=()=>setOrdering(!ordering)
function place(from,to){
  if(from===to||to<0||to>=data.books.length)return
  const {books}=data
  const prior=books[$('chosen').selectedIndex]
  selection=moveBook(books,from,to,selection)
  $('chosen').replaceChildren(...books.map((b,i)=>new Option(b.title,i)))
  $('chosen').selectedIndex=books.indexOf(prior)
  $('chosen').onchange()
  drawShelf()
  const button=shelf.querySelectorAll('.spine')[to]
  button.focus({preventScroll:true})
  button.scrollIntoView({block:'nearest',inline:'nearest'})
  positionHint(to)
}
shelf.onkeydown=e=>{
  if(!ordering)return
  if(e.key==='Escape')return setOrdering(false)
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||!e.target.matches('.spine'))return
  e.preventDefault()
  const index=[...shelf.querySelectorAll('.spine')].indexOf(e.target)
  place(index,index+(e.key==='ArrowLeft'?-1:1))
}
function trackMove(){
  if(!move)return
  const {x,from,items,initial,scroll,button}=move
  const box=shelf.getBoundingClientRect()
  const dx=x>box.right-35?10:x<box.left+35?-10:0
  if(dx)shelf.scrollLeft=Math.min(move.max,Math.max(0,shelf.scrollLeft+dx))
  const delta=Math.min(box.right,Math.max(box.left,x))-initial+shelf.scrollLeft-scroll
  button.style.translate=delta+'px -10px'
  const pos=items[from].mid+delta
  const target=items.reduce((a,b)=>Math.abs(b.mid-pos)<Math.abs(a.mid-pos)?b:a)
  if(target.index!==move.to){
    items[move.to].el.removeAttribute('data-drop')
    move.to=target.index
    if(move.to!==from)target.el.dataset.drop=move.to<from?'before':'after'
  }
  move.frame=requestAnimationFrame(trackMove)
}
function startMove(e){
  const button=e.target.closest('.spine')
  if(!button||e.button!==0||move)return
  const items=Array.from(shelf.querySelectorAll('.spine'),(el,index)=>{
    const r=el.getBoundingClientRect()
    return {el,index,mid:r.left+r.width/2}
  })
  const from=items.findIndex(item=>item.el===button)
  move={button,items,from,to:from,id:e.pointerId,x:e.clientX,initial:e.clientX,scroll:shelf.scrollLeft,max:shelf.scrollWidth-shelf.clientWidth}
  button.classList.add('held')
  shelf.setPointerCapture(e.pointerId)
}
function stopMove(commit=false){
  if(!move)return
  const {button,items,to,from,frame,id}=move
  move=null
  cancelAnimationFrame(frame)
  button.style.translate=''
  button.classList.remove('held')
  items[to].el.removeAttribute('data-drop')
  if(shelf.hasPointerCapture(id))shelf.releasePointerCapture(id)
  if(commit)place(from,to)
}
let pan=null
shelf.onpointerdown=e=>{
  pan=null
  if(ordering)return startMove(e)
  if(e.pointerType!=='mouse'||e.button!==0||shelf.scrollWidth<=shelf.clientWidth)return
  pan={id:e.pointerId,x:e.clientX,left:shelf.scrollLeft,dragging:false}
}
shelf.onpointermove=e=>{
  if(move&&move.id===e.pointerId){
    move.x=e.clientX
    if(!move.frame)trackMove()
    return
  }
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
shelf.onpointerup=shelf.onpointercancel=shelf.onlostpointercapture=e=>{
  if(move&&move.id===e.pointerId)stopMove(e.type==='pointerup')
  pan=null
  shelf.classList.remove('dragging')
}
function drawShelf(enter=false){
  stopMove()
  const left=shelf.scrollLeft
  const active=Array.from(shelf.querySelectorAll('.spine')).indexOf(document.activeElement)
  const strip=document.createElement('div')
  strip.className='strip'
  const {books}=data
  for(let i=0;i<books.length;i+=10){
    const row=make('div','')
    row.className='bookRow'
    interactiveRow(row,document.createElement('canvas'),books.slice(i,i+10),books.length>10,books.length>1&&i+10>=books.length,enter?i:-1)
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
      el.style.fontSize=Math.max(11,Math.floor(size*width/el.scrollWidth))+'px'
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
function draw(enter=false){
  if(!data)return
  drawTitle()
  drawShelf(enter)
  drawTotals()
}
function drawTotals(){
  $('totals').replaceChildren(...statEntries(totals).map(([title,value])=>{
    const box=make('div',title)
    box.className=title.startsWith('Favorite')?'favoriteStat':'numberStat'
    box.append(make('strong',value));return box
  }))
}
function drawHome(enter=false){
  const row=$('illustration')
  const active=[...row.querySelectorAll('.spine')].indexOf(document.activeElement)
  interactiveRow(row,$('sample'),demo,false,true,enter?0:-1)
  if(active>=0)row.querySelectorAll('.spine')[active]?.focus({preventScroll:true})
}
small.onchange=()=>{drawHome();draw()}
let matchVersion=0
let fullyReady=false
function prepareArtwork(){
  return ready().then(()=>{fullyReady=true})
}
async function matches(){
  const id=++matchVersion,currentData=data
  const blocked=[data.blocked||'',...skipped].join('\n')
  const books=[...data.books,...(data.history||[])]
  $('library').hidden=!!data.manual||!!data.demo||data.checked==='CSV'
  document.querySelector('.recommend').hidden=false
  $('filter').hidden=!!data.manual||!!data.demo || data.checked==='public' || data.checked==='personal' || data.checked==='CSV'
  $('matches').replaceChildren()
  $('matchnote').textContent='finding your next reads…'
  $('matchnote').hidden=false
  let module
  try{[module]=await Promise.all([loadPicks(),prepareArtwork()])}
  catch{
    if(id===matchVersion&&data===currentData){
      $('matchnote').textContent='couldn’t load picks. '
      const retry=make('button','try again')
      retry.onclick=matches
      $('matchnote').append(retry)
    }
    return
  }
  if(id!==matchVersion||data!==currentData)return
  const {picks,bookPage,swapPick,recommendationCopy}=module
  const next=picks(books,totals.favorite,blocked)
  $('matchnote').textContent=''
  $('matchnote').hidden=true
  const initialBest=next[0]?.title
  $('matches').replaceChildren()
  document.querySelector('.recommend').hidden=!next.length && !skipped.length
  $('filter').hidden=!!data.manual||!!data.demo || data.checked==='public' || data.checked==='personal' || data.checked==='CSV'
  function cardAt(i){
    const b=next[i]
    const card=make('article','')
    const a=make('a',b.title)
    const cover=make('span','')
    cover.className='pickCover'
    cover.setAttribute('aria-hidden','true')
    cover.append(clothCover(b))
    a.prepend(cover)
    a.target='_blank';a.rel='noreferrer'
    a.href=bookPage(b)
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
    const summary=make('p',recommendationCopy(b))
    summary.lang='en'
    requestEdition(b).then(async info=>{
      if(!summary.isConnected)return
      if(!b.copy)summary.textContent=recommendationCopy(b,info)
      const url=info.editionCover||b.cover
      const image=url&&await coverImage(url)
      if(!image||!cover.isConnected)return
      cover.replaceChildren(image.cloneNode())
    })
    body.append(summary,reason,skip)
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
function resetDraft(){
  draftOpen=false
  entries=[]
  $('entry').reset()
  $('entryList').replaceChildren()
}
function updateDetails(){
  const notes=[]
  const n=data.books.length
  if(data.reportedCount>n){
    notes.push('goodreads counts '+data.reportedCount+' reads in 2026. '+n+(n===1?' distinct title is':' distinct titles are')+' available for your shelf.')
  }
  if(data.repeatCount)notes.push('repeat entries appear only once.')
  if(data.incomplete)notes.push('goodreads returned part of your read shelf. the stats cover only the books shown.')
  if(totals.partial&&totals.pages)notes.push('missing page counts are excluded.')
  $('details').textContent=notes.join(' ')
  $('details').hidden=!notes.length
}
function show(result,{prepared=false}={}){
  if(!prepared)result.books=uniqueBooks(result.books)
  resetDraft()
  $('manageBooks').hidden=$('addAnother').hidden=!result.manual
  selection=undefined
  $('copyYear').hidden=true
  $('openYear').removeAttribute('href')
  $('yearPaste').value=''
  revision++
  data=result;totals=stats(data);skipped=[]
  if(data.manual||data.challengeTotal)totals.manual=true
  if(data.challengeTotal)Object.assign(totals,{pages:null,average:null,favorite:'',author:''})
  $('url').value=''
  $('paste').value=''
  $('want').href='https://www.goodreads.com/review/list/'+(data.id||'')+'?shelf=to-read'
  $('error').hidden=true;$('welcome').hidden=true;$('results').hidden=false
  $('name').value=data.name
  options('favorite',data.books.map(b=>b.title),totals.favorite)
  options('author',data.books.map(b=>b.author),totals.author)
  $('chosen').replaceChildren(...data.books.map((b,i)=>new Option(b.title,i)))
  $('rating').value=String(data.books[0].rating||0)
  updateDetails()
  shelf.scrollLeft=0
  setOrdering(false)
  $('reorder').hidden=data.books.length<2
  draw(true);fitStats();matches();window.scrollTo(0,0)
  // If full artwork was still loading, repaint the current shelf with its proper fonts.
  if(!fullyReady)prepareArtwork().then(()=>{if(data===result){draw();fitStats()}})
}
let pendingImport
function startLoading(){
  const controller=new AbortController()
  pendingImport=controller
  $('loadingText').textContent='reading your goodreads shelf'
  $('loadingBar').removeAttribute('value')
  $('welcome').hidden=true
  $('results').hidden=true
  $('loading').hidden=false
  $('help').hidden=true
  window.scrollTo(0,0)
  $('cancelLoading').focus({preventScroll:true})
  return controller
}
function stopLoading(){
  pendingImport=null
  $('loading').hidden=true
  $('help').hidden=false
  $('welcome').hidden=false
  $('submit').disabled=false
}
$('cancelLoading').onclick=()=>{
  revision++
  pendingImport?.abort()
  stopLoading()
  $('url').focus()
}

// Keep draft artwork off screen until it is ready. A slow response can
// populate the detail cache, but cannot change a spine after the reveal.
async function prepareShelf(result,controller){
  const signal=controller.signal
  const books=uniqueBooks(result.books)
  const editions=books.filter(b=>b.edition)
  // Prioritize visible spines, then higher-rated books used for matching.
  const rest=editions.splice(12).sort((a,b)=>(b.rating||0)-(a.rating||0))
  editions.push(...rest)
  const images=books.filter(b=>b.cover)
  const bar=$('loadingBar')
  $('loadingText').textContent='illustrating your shelf'
  bar.max=editions.length+images.length+1
  bar.value=0
  let finished=false
  const active=()=>!signal.aborted&&!finished
  async function pool(list,limit,task){
    let next=0
    async function worker(){
      while(active()&&next<list.length){
        const book=list[next++]
        await task(book)
        if(active())bar.value++
      }
    }
    await Promise.all(Array.from({length:Math.min(limit,list.length)},worker))
  }
  const colors=pool(images,5,async book=>{
    const draft={title:book.title,cover:book.cover}
    await tint(draft)
    if(active())Object.assign(book,draft)
  })
  const metadata=pool(editions,4,async book=>{
    const info=await requestEdition(book,signal)
    if(active())Object.assign(book,info,{pages:book.pages||info.pages})
  })
  async function want(){
    if(!result.id)return
    try{
      const response=await fetch('/want',{method:'POST',body:result.id,signal:AbortSignal.any([signal,AbortSignal.timeout(6500)])})
      const {titles}=response.ok?await response.json():{}
      if(active()&&Array.isArray(titles)){
        result.blocked=[result.blocked||'',...titles].join('\n')
        result.checked='public'
      }
    }catch{} // The shelf works even if Want to Read is unavailable.
  }
  let timer
  try{
    await Promise.race([
      Promise.all([metadata,colors,want()]),
      new Promise(resolve=>{timer=setTimeout(resolve,7000)})
    ])
  }finally{
    clearTimeout(timer)
    finished=true
  }
  if(signal.aborted)return
  bar.value=bar.max
  result.books=books
  stopLoading()
  show(result,{prepared:true})
  $('results').focus({preventScroll:true})
}
function home(){
  clearPreview()
  setOrdering(false)
  resetDraft()
  revision++;data=null;$('welcome').hidden=false;$('results').hidden=true
  $('url').value='';$('error').hidden=true;window.scrollTo(0,0)
}
function fail(text){
  $('error').hidden=false
  $('copyYear').hidden=true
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
  if(result)prepareShelf(result,startLoading())
  else $('pasteError').hidden=false
}
$('url').oninput=()=>{
  $('copyYear').hidden=true
  $('error').hidden=true
}
$('lookup').onsubmit=async e=>{
  e.preventDefault()
  const challenge=annualKey($('url').value)
  const id=profileId($('url').value)
  if(!id&&!challenge)return fail('paste a goodreads profile or 2026 reading challenge link.')
  $('error').hidden=true
  $('copyYear').hidden=true
  const job=++revision
  $('submit').disabled=true
  const controller=startLoading()
  try{
    const response=await fetch(challenge?'/challenge':'/year',{method:'POST',body:challenge||id,signal:AbortSignal.any([controller.signal,AbortSignal.timeout(challenge?24000:14500)])})
    const result=await response.json()
    if(!response.ok){
      if(job===revision){
        stopLoading()
        if(challenge||result.reason==='empty'||[result.reason,result.shelf,result.challenge].includes('private'))fail(result.error||'could not read this list.')
        else offerPaste(id,result.error||'could not read this year.')
      }
      return
    }
    if(job===revision)await prepareShelf({...result,id:id||result.id},controller)
  }catch{
    if(job!==revision)return
    stopLoading()
    if(challenge)fail('we couldn’t reach this challenge.')
    else offerPaste(id,'we couldn’t reach goodreads. you can still import your year below.')
  }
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
// The manual shelf is local to this tab. A draft can be closed and reopened
// before creating the shelf. Editing an existing result works on a copy.
const manualDialog=$('manualShelf')
let suggestions=new Map(demo.map(b=>[normalize(b.title),b])),suggestionJob
function loadSuggestions(){
  if(!suggestionJob)suggestionJob=Promise.all([loadPicks(),import('./catalogue.js')])
    .then(([{candidates},{catalogue}])=>{
      suggestions=new Map([...catalogue,...candidates,...demo].map(b=>[normalize(b.title),b]))
      if(manualDialog.open)$('entryTitle').oninput()
    }).catch(()=>{suggestionJob=null})
  return suggestionJob
}
let entries=[],editing=-1,score=0,autoAuthor='',draftOpen=false
const starButtons=Array.from({length:5},(_,index)=>{
  const button=make('button','☆')
  const value=index+1
  button.type='button'
  button.setAttribute('aria-label',value+(value===1?' star':' stars'))
  button.onclick=()=>setScore(score===value?0:value)
  return button
})
$('stars').replaceChildren(...starButtons)
function setScore(value){
  score=value
  starButtons.forEach((button,i)=>{
    button.classList.toggle('filled',i<score)
    button.textContent=i<score?'★':'☆'
    button.setAttribute('aria-pressed',String(i+1===score))
  })
}
function entryFields(index=-1){
  editing=index
  const b=entries[index]?.book
  $('titles').replaceChildren()
  $('entryTitle').value=b?.title||''
  $('entryAuthor').value=b?.author||''
  $('entryPages').value=b?.pages||''
  $('entryError').hidden=true
  $('addBook').textContent=b?'save changes':data?'add & continue':'add another book'
  autoAuthor=''
  setScore(b?.rating||0)
}
$('entryTitle').oninput=()=>{
  const query=normalize($('entryTitle').value)
  const results=[]
  if(query.length>=2)for(const [title,b] of suggestions){
    if(title.startsWith(query))results.push(new Option(b.author,b.title))
    if(results.length>=12)break
  }
  $('titles').replaceChildren(...results)
  const author=$('entryAuthor')
  if(!author.value.trim()||author.value===autoAuthor){
    autoAuthor=suggestions.get(normalize($('entryTitle').value))?.author||''
    author.value=autoAuthor
  }
}
$('entry').oninput=()=>{$('entryError').hidden=true}
function renderEntries(){
  $('entryCount').textContent=entries.length?entries.length+(entries.length===1?' book added':' books added'):''
  $('entryList').replaceChildren(...entries.map(({book},i)=>{
    const li=make('li',''),text=make('div',book.title)
    text.append(make('span',book.author+(book.rating?'  '+book.rating+' ★':'')))
    const edit=make('button',i===editing?'cancel':'edit')
    edit.setAttribute('aria-label',edit.textContent+' '+book.title)
    edit.onclick=()=>{
      entryFields(i===editing?-1:i)
      renderEntries()
      $('entryTitle').focus()
    }
    const remove=make('button','remove')
    remove.setAttribute('aria-label','remove '+book.title)
    remove.onclick=()=>{
      entries.splice(i,1)
      if(editing===i)entryFields()
      else if(editing>i)editing--
      renderEntries()
    }
    li.append(text,edit,remove)
    return li
  }))
}
function openManual(event){
  const adding=event.currentTarget===$('addAnother')
  $('manualHeading').textContent=adding?'add another book':'your books in 2026'
  $('readerName').parentElement.hidden=adding
  $('unwrap').textContent=data?'save to shelf':'unwrap my shelf'

  $('editor').close()
  if(data||!draftOpen){
    entries=(data?.books||[]).map((book,original)=>({book,original}))
    $('readerName').value=data?.name||''
    entryFields()
    renderEntries()
  }
  if(!data)revision++
  draftOpen=true
  manualDialog.showModal()
  loadSuggestions()
}
$('manual').onclick=$('manageBooks').onclick=$('addAnother').onclick=openManual
let entryPending=false
$('entry').onsubmit=async e=>{
  e.preventDefault()
  if(entryPending)return
  entryPending=true
  try{await loadSuggestions()}finally{entryPending=false}
  if(!manualDialog.open)return
  const finish=e.submitter===$('unwrap')
  const title=$('entryTitle').value,author=$('entryAuthor').value,pages=$('entryPages').value
  if(!finish||!entries.length||editing>=0||title.trim()||author.trim()||pages||score){
    try{
      const book=manualBook({title,author,rating:score,pages:Number(pages)},entries.map(e=>e.book),editing)
      const match=suggestions.get(normalize(book.title))
      if(match?.id&&normalize(match.author)===normalize(book.author))book.id=match.id
      if(editing<0)entries.push({book})
      else entries[editing].book=book
    }catch(error){
      $('entryError').textContent=error.message
      $('entryError').hidden=false
      const field=title.trim()?'entryAuthor':'entryTitle'
      $(field).focus()
      return
    }
    entryFields()
    renderEntries()
    $('entryList').scrollTop=$('entryList').scrollHeight
  }
  if(!finish){$('entryTitle').focus();return}
  const keep=selection&&new Set(entries.flatMap(({original},i)=>selection.has(original)?[i]:[]))
  const books=entries.map(e=>e.book)
  const name=$('readerName').value.trim()
  const favorite=data?.manual?totals.favorite:''
  const authorChoice=data?.manual?totals.author:''
  const previous=data?.manual?stats(data):null
  manualDialog.close()
  const appended=data&&books.length>data.books.length
  show({name,books,manual:true})
  if(appended)shelf.scrollLeft=shelf.scrollWidth
  if(keep?.size)selection=keep
  if(previous){
    if(favorite!==previous.favorite&&books.some(b=>b.title===favorite))totals.favorite=$('favorite').value=favorite
    if(authorChoice!==previous.author&&books.some(b=>b.author===authorChoice))totals.author=$('author').value=authorChoice
    drawTotals()
    matches()
  }
}

const picker=$('storyPicker')
let selection
function chooseStoryBooks(){
  $('preview').close()
  $('pickerTitle').textContent=poster?'choose poster books':'choose story books'
  $('storyApply').textContent=poster?'preview poster':'preview story'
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
let poster=false,theme='original',renderId=0
const includeStats={story:true,poster:false}
const preview=$('preview')
$('chooseStory').onclick=()=>{poster=false;chooseStoryBooks()}
$('changeStory').onclick=chooseStoryBooks
$('download').onclick=$('storyFormat').onclick=()=>{poster=false;previewStory()}
$('poster').onclick=$('posterFormat').onclick=()=>{poster=true;previewStory()}
$('showStats').onchange=e=>{
  includeStats[poster?'poster':'story']=e.target.checked
  previewStory()
}
for(const [name,background] of Object.entries(papers)){
  const dot=make('input','')
  dot.type='radio'
  dot.name='paper'
  dot.title=name
  dot.setAttribute('aria-label',name)
  dot.checked=theme===name
  dot.style.backgroundColor=background
  dot.onchange=()=>{theme=name;previewStory()}
  $('papers').append(dot)
}

// A4 at 300 dpi. Canvas PNG encoders may omit the pHYs chunk or set it to 96 dpi.
async function printDensity(blob){
  const tag=0x70485973
  const density=new Uint8Array([0, 0, 0, 9, 112, 72, 89, 115, 0, 0, 46, 35, 0, 0, 46, 35, 1, 120, 165, 63, 118])
  const parts=[blob.slice(0,33),density]
  let offset=33
  while(offset+12<=blob.size){
    const chunk=new DataView(await blob.slice(offset,offset+8).arrayBuffer())
    const type=chunk.getUint32(4)
    if(type===0x49444154)break
    const next=offset+chunk.getUint32(0)+12
    if(type!==tag)parts.push(blob.slice(offset,next))
    offset=next
  }
  return new Blob([...parts,blob.slice(offset)],{type:'image/png'})
}
function clearPreview(){
  renderId++
  const link=$('save')
  if(link.href.startsWith('blob:'))URL.revokeObjectURL(link.href)
  link.removeAttribute('href')
  $('storyImage').removeAttribute('src')
}
preview.addEventListener('close',clearPreview)
async function previewStory(){
  const id=++renderId
  const forPrint=poster
  const showStats=includeStats[poster?'poster':'story']
  $('showStats').checked=showStats
  $('storyFormat').setAttribute('aria-pressed',!poster)
  $('posterFormat').setAttribute('aria-pressed',poster)
  $('dimensions').textContent=poster?'2480 × 3508 px at 300 dpi':'1080 × 1920 px'
  $('colorName').textContent=theme
  const a=$('save'),image=$('storyImage')
  const old=a.href
  a.removeAttribute('href')
  a.setAttribute('aria-disabled','true')
  a.textContent='preparing'
  $('exportNote').textContent=''
  await ready()
  if(id!==renderId)return
  try{
    const chosen=storyBooks(data.books,selection)
    const canvas=story(chosen,totals,data.name,{theme,poster:forPrint,showStats})
    let blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    if(!blob)throw Error('PNG encoding failed')
    if(forPrint)blob=await printDensity(blob)
    if(id!==renderId)return
    image.alt=(poster?'poster':'story')+' with '+chosen.map(b=>b.title).join(', ')
    a.download=poster?'Reading-Wrapped-2026-A4.png':'Reading-Wrapped-2026.png'
    image.src=a.href=URL.createObjectURL(blob)
    a.removeAttribute('aria-disabled')
    a.textContent='save png'
    $('exportNote').textContent=poster?'print at actual size on a4 paper.':'press and hold the image to save it on your phone.'
  }catch{
    if(id!==renderId)return
    a.textContent='unable to save'
    image.removeAttribute('src')
    $('exportNote').textContent='couldn’t create the image. try selecting fewer books.'
  }finally{
    if(old.startsWith('blob:'))URL.revokeObjectURL(old)
  }
  if(!preview.open){
    if(!data||$('results').hidden||document.querySelector('dialog[open]'))return clearPreview()
    preview.showModal()
  }
}
// Paint immediately instead of waiting on every font and remote cover.
drawHome(true)
homeReady.then(()=>{
  // Repaint once the sample typefaces are available; do not restart the animation.
  drawHome()
})

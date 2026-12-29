import {paint,demo,ready,tint,story,statEntries} from './art.js'
import {profileId,parseCSV,exclusions,stats} from './books.js'
import {picks,swapPick} from './picks.js'
const $=s=>document.getElementById(s)
const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
let data, totals, skipped=[], revision=0, page=0, shots=1
const small=matchMedia('(max-width:760px)')
function draw(){
  if(!data)return
  const {books}=data
  const n=Math.ceil(books.length/(small.matches?9:15)),size=Math.ceil(books.length/n)
  $('shelf').replaceChildren()
  for(let i=0;i<n;i++){
    const group=books.slice(i*size,(i+1)*size), canvas=document.createElement('canvas')
    canvas.style.maxWidth=Math.min(940,group.length*65+50)+'px'
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label',group.map(b=>b.title).join(', '))
    paint(canvas,group)
    $('shelf').append(canvas)
  }
  $('owner').hidden=!!data.demo
  $('owner').textContent=data.demo?'':data.name?data.name+'’s year in books':'My year in books'
  $('totals').replaceChildren(...statEntries(totals).map(([title,value])=>{
    const box=make('div',title)
    box.append(make('strong',value));return box
  }))
}
function drawHome(){
  const group=small.matches?demo.slice(0,8):demo
  $('sample').setAttribute('aria-label',group.map(b=>b.title).join(', '))
  paint($('sample'),group)
}
small.onchange=()=>{drawHome();draw()}
function matches(){
  const blocked=[data.blocked||'',...skipped].join('\n')
  const books=[...data.books,...(data.history||[])]
  $('matchnote').textContent=data.demo?'':
    data.checked==='CSV'?'Books from your library CSV are filtered out.':
    data.checked==='paste'?'Your 2026 books and pasted titles are filtered out.':
    data.checked||'Only books from 2026 have been excluded.'
  const next=picks(books,totals.favorite,blocked)
  const initialBest=next[0]?.title
  $('matches').replaceChildren()
  $('matchnote').hidden=!$('matchnote').textContent && !!next.length
  $('filter').hidden=!!data.demo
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
    $('matchnote').textContent+=' No more matches for this shelf.'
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
  $('download').textContent=shots>1?'Save Story '+(page+1)+' of '+shots:'Save Instagram Story'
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
  $('list').replaceChildren(...data.books.map(b=>make('p',b.title+' — '+b.author)))
  $('booklist').open=false
  shots=Math.ceil(data.books.length/36);buttonText()
  $('details').textContent='Missing page counts are excluded.'
  $('details').hidden=!totals.partial
  draw();matches();window.scrollTo(0,0)
  const current=data
  let index=0
  async function worker(){
    while(index<current.books.length&&current===data){
      await tint(current.books[index++])
    }
  }
  if(current.books.some(b=>b.cover))Promise.all(Array.from({length:5},worker)).then(()=>{if(current===data)draw()})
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
  $('submit').disabled=true;$('submit').firstChild.textContent='Reading…'
  try{
    const response=await fetch('/year/'+id,{signal:AbortSignal.timeout(14500)})
    if(!response.ok)throw Error()
    const result=await response.json()
    if(job===revision)show({...result,id})
  }catch{
    if(job===revision)fail('We couldn’t read your public 2026 Year in Books. Check the link or use a library CSV.')
  }finally{$('submit').disabled=false;$('submit').firstChild.textContent='Unwrap my shelf'}
}
document.querySelector('.back').onclick=home
$('demo').onclick=()=>show({books:demo.map(b=>({...b})),name:'',demo:true})
$('help').onclick=()=>$('guide').showModal()
$('edit').onclick=()=>$('editor').showModal()
$('filter').onclick=()=>$('exclusion').showModal()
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
    if(filtering)$('matchnote').textContent=err.message
    else {home();fail(err.message)}
  }
}
$('name').oninput=()=>{data.name=$('name').value.trim();draw()}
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
$('chosen').onchange=()=>$('photoNote').textContent='Use a tightly cropped upright photo. It stays in this tab.'
$('reset').onclick=()=>{delete data.books[$('chosen').value].photo;draw();$('chosen').onchange()}
$('download').onclick=async()=>{
  await document.querySelector('#results h1 img').decode()
  const size=Math.ceil(data.books.length/shots)
  const canvas=story(data.books.slice(page*size,(page+1)*size),totals,data.name,page,shots)
  const a=$('save')
  a.download='Reading-Wrapped-2026'+(shots>1?'-'+(page+1):'')+'.png'
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href)
  $('storyImage').src=a.href=URL.createObjectURL(blob)
  a.textContent=shots===1?'Save PNG':'Save '+(page+1)+' of '+shots
  $('next').hidden=shots===1
  if(!$('preview').open)$('preview').showModal()
}
$('next').onclick=()=>{page=(page+1)%shots;buttonText();$('download').onclick()}
await ready
drawHome()
if(window.personalShelf)show(window.personalShelf)

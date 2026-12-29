import {extractTopics} from './public/picks.js'
import {readYear,readWant,readFinished,challengeId,challengeBooks,editionSignals,editionCover,shortDescription,publication} from './goodreads.js'

const mime={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2',txt:'text/plain'}
const headers={
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'Cache-Control':'no-store'
}
function respond(body,type='text/plain',status=200){
  return new Response(body,{status,headers:{...headers,'Content-Type':type}})
}
const json=(data,status)=>respond(JSON.stringify(data),'application/json',status)
async function get(url,signal=AbortSignal.timeout(10000)){
  const r=await fetch(url,{redirect:'manual',signal,
    headers:{'User-Agent':'ReadingWrapped/1.0 (+https://github.com/ozumpamukcu/reading-wrapped-2026)',
      Accept:url.includes('/books/')?'image/*':'text/html,application/xhtml+xml','Accept-Language':'en-US,en;q=0.9'}})
  if(r.status!==200){
    // Classify the failure without logging URLs, IDs, response bodies or tokens.
    const source=r.headers.has('x-amz-cf-id')?'distribution':
      r.headers.has('cf-mitigated')?'challenge':r.headers.has('x-amzn-requestid')?'origin':'unknown'
    const signin=r.status>=300&&r.status<400&&/^(?:https:\/\/www\.goodreads\.com)?\/user\/sign_in(?:[/?]|$)/.test(r.headers.get('location')||'')
    await r.body?.cancel()
    throw Object.assign(Error('Unavailable'),{status:r.status,source,signin})
  }
  return r
}
export async function fetchText(url){
  return (await get(url)).text()
}

const failure=e=>e.signin?'year_signin':e.status?'upstream_'+e.status:'connection'
async function importYear(id,requestSignal){
  const base='https://www.goodreads.com'
  const signal=AbortSignal.any([requestSignal,AbortSignal.timeout(12500)])
  const load=async path=>(await get(base+path,signal)).text()
  let reason,source
  try{
    const html=await load('/user/year_in_books/2026/'+id)
    try{return json(readYear(html))}
    catch{
      reason=html.includes('heroImageContainer__count')?'incomplete':'missing_year'
      if(reason==='incomplete')return json({reason,error:'we couldn’t verify the full book count for 2026.'},422)
    }
  }catch(e){
    reason=failure(e)
    source=e.source
    if(!e.signin&&e.status!==404)return json({reason,source,error:'goodreads didn’t let us load your year automatically.'},502)
  }
  let shelf='incomplete',challenge='unavailable'
  try{
    const result=await readFinished(page=>load('/review/list/'+id+'?shelf=read&sort=date_read&order=d&per_page=100&page='+page))
    if(result)return json(result)
  }catch(e){shelf=e.signin?'signin':failure(e)}
  try{
    const key=challengeId(await load('/user/show/'+id))
    if(key){
      const result=challengeBooks(await load('/user_challenges/'+key))
      if(result)return json(result)
      challenge='incomplete'
    }
  }catch(e){challenge=e.signin?'signin':failure(e)}
  const error=reason==='year_signin'
    ?'goodreads asked us to sign in to see this year in books. we couldn’t verify a complete public book list from the read shelf or challenge.'
    :'we couldn’t find a complete public book list. check that your books have 2026 finish dates.'
  return json({reason,source,shelf,challenge,error},422)
}

// Store only public edition metadata. Never cache a reader or their shelves.
const editions=new Map()
async function editionData(slug,load){
  if(editions.has(slug))return editions.get(slug)
  const html=await load('https://www.goodreads.com/book/show/'+slug)
  if(!html)return {}
  const {genres,description}=editionSignals(html)
  const info={...publication(html,slug),topics:extractTopics(genres,description),
    summary:shortDescription(description),editionCover:editionCover(html)}
  if(editions.size>=600)editions.delete(editions.keys().next().value)
  editions.set(slug,info)
  return info
}

// A POST keeps reader IDs out of request URLs and ordinary path logs.
async function readerId(request){
  if(!request.body||Number(request.headers.get('content-length'))>15)return
  const reader=request.body.getReader()
  let value=''
  for(;;){
    const {done,value:chunk}=await reader.read()
    if(done)break
    if(value.length+chunk.length>15){await reader.cancel();return}
    value+=String.fromCharCode(...chunk)
  }
  return /^\d{1,15}$/.test(value)?value:undefined
}

export async function serve(request,asset,loadBook=fetchText){
  const path=new URL(request.url).pathname
  if(path==='/year'||path==='/want'){
    if(request.method!=='POST')return respond('POST only','text/plain',405)
    const id=await readerId(request)
    if(!id)return json({error:'Invalid profile.'},400)
    if(path==='/want'){
      let titles=null
      try{
        titles=await readWant(page=>{
          if(request.signal.aborted)throw Error('Cancelled')
          return fetchText('https://www.goodreads.com/review/list/'+id+'?shelf=to-read&per_page=100&page='+page)
        })
      }catch{}
      return json({titles})
    }
    return importYear(id,request.signal)
  }
  if(request.method!=='GET'&&request.method!=='HEAD')return respond('Method not allowed','text/plain',405)
  const edition=path.match(/^\/edition\/(\d{1,15}(?:[.-][a-zA-Z0-9_-]{1,180})?)$/)?.[1]
  if(edition){
    try{return json(await editionData(edition,loadBook))}
    catch{return json({})}
  }
  try{
    if(/^\/cover\/\d{1,15}[a-z]?\/\d+[\w.]{0,100}\.jpg$/i.test(path)){
      const cover=await get('https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/'+path.slice(7))
      const response=respond(cover.body,'image/jpeg')
      response.headers.set('Cache-Control','private, max-age=86400')
      return response
    }
    const file=path==='/'?'index.html':path.slice(1)
    const type=mime[file.split('.').at(-1)]
    if(type&&/^(?:fonts\/)?[\w-]+\.[a-z0-9]+$/.test(file)){
      const body=await asset(file)
      if(body!=null)return respond(request.method==='HEAD'?null:body,type)
    }
  }catch{}
  return respond('Not found','text/plain',404)
}

import {extractTopics} from './public/picks.js'
import {publicChallenge,yearSummary,yearCards,readWant,readFinished,challengeId,challengeBooks,editionSignals,editionCover,shortDescription,publication} from './goodreads.js'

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
  let reason,source,annual
  try{
    const html=await load('/user/year_in_books/2026/'+id)
    const {more,expected,...summary}=yearSummary(html)
    if(expected===0)return json({reason:'empty',error:'goodreads shows no books finished in 2026.'},422)
    if(expected&&summary.books.length<=expected){
      if(summary.books.length===expected)return json(summary)
      annual={...summary,reportedCount:expected}
      if(more){
        const first=annual.books
        // Each response is a new slice of the public "show more books" grid.
        // Bound the loop, reject repeated pages and keep genuine rereads.
        const pageData=async page=>{
          const payload=JSON.parse(await load('/year_in_books/covers/show/2026/'+id+'/'+page))
          if(typeof payload.html!=='string')throw Error('Missing book list')
          return {books:yearCards(payload.html),last:payload.last_page===true}
        }
        const seen=new Set()
        const signature=books=>books.map(b=>b.id||b.title).join('|')
        seen.add(signature(first))
        try{
          for(let n=2;n<=Math.min(expected,40);n++){
            const {books,last}=await pageData(n)
            const key=signature(books)
            if(!books.length||seen.has(key)||annual.books.length+books.length>expected)break
            seen.add(key)
            annual.books=annual.books.concat(books)
            if(last||annual.books.length===expected)break
          }
          // The dedicated first page sometimes contains a title missing
          // from the initial layout. Only replace it with a verified superset.
          if(annual.books.length<expected){
            const {books}=await pageData(1)
            const keys=new Set(books.map(b=>b.id))
            const size=annual.books.length-first.length+books.length
            if(size<=expected&&books.length>first.length&&first.every(b=>b.id&&keys.has(b.id))){
              annual.books=books.concat(annual.books.slice(first.length))
            }
          }
        }catch{} // A public shelf or challenge can still supply missing books.
        if(annual.books.length===expected)return json(annual)
      }
    }
    reason=expected?'incomplete':'missing_year'
  }catch(e){
    reason=failure(e)
    source=e.source
    if(!e.signin&&e.status!==404)return json({reason,source,error:'goodreads didn’t let us load your year automatically.'},502)
  }
  function verified(list){
    if(!list||!annual)return list
    if(list.books.length!==annual.reportedCount)return
    const known=new Map(annual.books.map(b=>[b.id,b]))
    const books=list.books.map(b=>{
      const card=known.get(b.id)
      return card?{...b,rating:b.rating||card.rating,cover:b.cover||card.cover}:b
    })
    return {...annual,books}
  }
  let shelf='incomplete',challenge='unavailable'
  try{
    const result=await readFinished(page=>load('/review/list/'+id+'?shelf=read&sort=date_read&order=d&per_page=100&page='+page))
    const complete=verified(result)
    if(complete)return json(complete)
  }catch(e){shelf=e.signin?'signin':failure(e)}
  try{
    const key=challengeId(await load('/user/show/'+id))
    if(key){
      const result=challengeBooks(await load('/user_challenges/'+key))
      const complete=verified(result)
      if(complete)return json(complete)
      challenge='incomplete'
    }
  }catch(e){challenge=e.signin?'signin':failure(e)}
  // Preserve verified annual totals even if Goodreads omits a cover.
  if(annual?.books.length)return json(annual)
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
async function lookupKey(request,challenge){
  const limit=challenge?160:15
  if(!request.body||Number(request.headers.get('content-length'))>limit)return
  const reader=request.body.getReader()
  let value=''
  for(;;){
    const {done,value:chunk}=await reader.read()
    if(done)break
    if(value.length+chunk.length>limit){await reader.cancel();return}
    value+=String.fromCharCode(...chunk)
  }
  if(challenge)return /^[a-zA-Z0-9_-]{12,160}$/.test(value)?value:undefined
  return /^\d{1,15}$/.test(value)?value:undefined
}

export async function serve(request,asset,loadBook=fetchText){
  const path=new URL(request.url).pathname
  if(path==='/year'||path==='/want'||path==='/challenge'){
    if(request.method!=='POST')return respond('POST only','text/plain',405)
    const id=await lookupKey(request,path==='/challenge')
    if(!id)return json({error:'Invalid profile.'},400)
    if(path==='/challenge'){
      try{
        const info=publicChallenge(await fetchText('https://www.goodreads.com/readingchallenges/gr/annual/2026/'+id))
        if(info){
          const result=await importYear(info.id,request.signal)
          if(!result.ok)return result
          const year=await result.json()
          if(info.total>Math.max(year.books.length,year.reportedCount||0)){
            // The challenge may count books whose details are not shared.
            // Do not present the smaller collection's page or rating totals.
            year.challengeTotal=info.total
            year.reportedCount=info.total
            delete year.average
            delete year.pages
          }
          return json({...year,id:info.id})
        }
      }catch{}
      return json({error:'we couldn’t open this 2026 challenge. try a goodreads profile link.'},422)
    }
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

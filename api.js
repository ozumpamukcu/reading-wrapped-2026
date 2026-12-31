import {uniqueBooks} from './public/books.js'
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
const profilePrivate=html=>/<(?:h[1-4]|p|div)\b[^>]*>\s*(?:this (?:profile|user’s profile) is private|this (?:user|member) has set (?:their|his|her) profile to private|(?:[^<>]{1,100})(?:’|'|&#39;)s profile is private)\s*[.!]?\s*<\//i.test(html)

function importError(reason,shelf,challenge){
  const sources=[reason,shelf,challenge]
  if(sources.includes('private'))return 'goodreads marks this profile as private. only books visible while signed out can be imported.'
  if(reason==='empty')return 'goodreads shows no finished books for 2026. check that your books are marked read with a 2026 finish date.'
  if(reason==='year_signin')return 'goodreads asks us to sign in to see this year in books. your profile may be public while the book list is restricted. try a public 2026 reading challenge link.'
  if(sources.includes('upstream_429'))return 'goodreads is limiting requests right now. please try again later.'
  if(reason==='connection'||reason==='timeout'||/^upstream_5/.test(reason))return 'we couldn’t reach goodreads in time. please try again shortly.'
  if(reason==='upstream_404'&&shelf==='upstream_404'&&challenge==='upstream_404')return 'goodreads couldn’t find this profile. check the link and try again.'
  if(sources.some(s=>['upstream_202','upstream_403','upstream_401'].includes(s)))return 'goodreads blocked automatic access to the book list. this can happen even with a public profile. try again later or use a 2026 reading challenge link.'
  if(sources.includes('signin'))return 'goodreads requires a login to see the book list. check whether your 2026 titles are visible while signed out.'
  return 'we couldn’t find any public titles with a 2026 finish date. check the year or try your 2026 reading challenge link.'
}

function distinctShelf(result){
  const books=uniqueBooks(result.books)
  const reportedCount=result.reportedCount??result.books.length
  if(books.length===result.books.length)return result
  return {...result,books,reportedCount,repeatCount:Math.max(0,Math.min(reportedCount,result.books.length)-books.length)}
}

async function loadAnnual(summary,load,id){
  const {expected,more,...result}=summary
  const first=result.books
  if(first.length===expected)return distinctShelf(result)
  result.reportedCount=expected
  const pageData=async page=>{
    const payload=JSON.parse(await load('/year_in_books/covers/show/2026/'+id+'/'+page))
    if(typeof payload.html!=='string')throw Error('Missing book list')
    return {books:yearCards(payload.html),last:payload.last_page===true}
  }
  // Some grids omit a title in the first row or overlap the next page.
  // Keep only verified books, never pad a short list to the reported count.
  if(more){
    const signature=books=>books.map(b=>b.id||b.title).join('|')
    const seen=new Set([signature(first)])
    try{
      for(let n=2;n<=40;n++){
        const {books,last}=await pageData(n)
        const key=signature(books)
        if(!books.length||seen.has(key))break
        seen.add(key)
        const combined=result.books.concat(books)
        const distinct=uniqueBooks(combined)
        if(distinct.length>expected)break
        result.books=combined
        if(last||distinct.length===expected)break
      }
    }catch{} // Retain any complete public pages obtained before the failure.
  }
  if(uniqueBooks(result.books).length<expected){
    try{
      const {books}=await pageData(1)
      const combined=uniqueBooks([...first,...books,...result.books.slice(first.length)])
      if(combined.length<=expected&&combined.length>uniqueBooks(result.books).length)result.books=combined
    }catch{}
  }
  return distinctShelf(result)
}

async function importYear(id,requestSignal,provided){
  const base='https://www.goodreads.com'
  const signal=AbortSignal.any([requestSignal,AbortSignal.timeout(12500)])
  const load=async path=>{
    const timeout=AbortSignal.timeout(5500)
    return (await get(base+path,AbortSignal.any([signal,timeout]))).text()
  }
  let reason,source,annual,partial
  let shelf='incomplete',challenge='unavailable',progress=provided
  function finish(result){
    let year=distinctShelf(result)
    if(progress?.total>(year.reportedCount??year.books.length)){
      year={...year,challengeTotal:progress.total,reportedCount:progress.total}
      delete year.average
      delete year.pages
    }
    if(provided)year.id=id
    return json(year)
  }
  function combine(list){
    if(!list?.books.length)return
    if(!annual)return distinctShelf(list)
    const books=uniqueBooks([...annual.books,...list.books])
    if(books.length<=annual.reportedCount){
      annual={...annual,books}
      if(books.length===annual.reportedCount){delete annual.repeatCount;return annual}
    }
  }
  try{
    const html=await load('/user/year_in_books/2026/'+id)
    const summary=yearSummary(html)
    if(summary.expected>0&&uniqueBooks(summary.books).length<=summary.expected){
      annual=await loadAnnual(summary,load,id)
      if(annual.books.length===summary.expected||summary.books.length===summary.expected){
        if(provided?.books.length)combine(provided)
        return finish(annual)
      }
    }
    reason=summary.expected===0?'empty':summary.expected?'incomplete':
      profilePrivate(html)?'private':/<title[^>]*>\s*sign in/i.test(html)?'year_signin':'missing_year'
  }catch(e){
    reason=failure(e)
    source=e.source
  }
  // Access is checked independently by Goodreads for each public resource.
  // Do not follow login redirects, retry a rate limit or use a signed-in session.
  if(!['upstream_429','private'].includes(reason)&&!signal.aborted){
    try{
      const list=await readFinished(async page=>{
        const html=await load('/review/list/'+id+'?shelf=read&sort=date_read&order=d&per_page=100&page='+page)
        if(profilePrivate(html))shelf='private'
        return html
      })
      const result=combine(list)
      if(result&&!result.incomplete)return finish(result)
      if(result)partial=result
    }catch(e){shelf=e.signin?'signin':failure(e)}
    if(!signal.aborted&&shelf!=='upstream_429'&&shelf!=='private'&&!provided){
      try{
        const profile=await load('/user/show/'+id)
        if(profilePrivate(profile))challenge='private'
        const key=challengeId(profile)
        if(key){
          const result=combine(challengeBooks(await load('/user_challenges/'+key)))
          if(result)return finish(result)
          challenge='incomplete'
        }
        const modern=profile.match(/href=["'](?:https:\/\/www\.goodreads\.com)?\/readingchallenges\/gr\/annual\/2026\/([a-zA-Z0-9_-]{12,160})(?:\?[^"']*)?["']/i)?.[1]
        if(modern){
          const info=publicChallenge(await load('/readingchallenges/gr/annual/2026/'+modern))
          if(info?.id===id)progress=info
        }
      }catch(e){challenge=e.signin?'signin':failure(e)}
    }
  }
  if(progress?.books.length){
    const result=combine({source:'challenge',name:progress.name,books:progress.books})
    if(result&&result.books.length>=(partial?.books.length||0))return finish(result)
  }
  if(annual?.books.length)return finish(annual)
  if(partial)return finish(partial)
  const error=progress?.total
    ?'this challenge shows a total but no public book titles. check whether the book list opens while signed out.'
    :importError(reason,shelf,challenge)
  return json({reason,source,shelf,challenge,error},reason.startsWith('upstream_')||reason==='connection'?502:422)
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
        if(info)return importYear(info.id,request.signal,info)
      }catch(e){
        return json({error:importError(failure(e))},502)
      }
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
      if(body!=null){
        // Only bundled public assets are cacheable; reader/API responses remain no-store.
        const bytes=typeof body==='string'?new TextEncoder().encode(body):body
        const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
        const etag='"'+Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')+'"'
        const notModified=request.headers.get('If-None-Match')?.split(',').some(tag=>tag.trim().replace(/^W\//,'')===etag||tag.trim()==='*')
        const response=respond(notModified||request.method==='HEAD'?null:body,type,notModified?304:200)
        response.headers.set('ETag',etag)
        response.headers.set('Cache-Control',file.endsWith('.woff2')?'public, max-age=86400':'public, max-age=0, must-revalidate')
        return response
      }
    }
  }catch{}
  return respond('Not found','text/plain',404)
}

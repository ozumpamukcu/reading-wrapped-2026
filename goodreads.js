function decode(s) {
  return s.replace(/&(#x[\da-f]+|#\d+|amp|apos|quot|gt|lt|nbsp|rsquo|lsquo|mdash|ndash);/gi,(_,k)=>
    k[0]==='#' ? String.fromCodePoint(parseInt(k.slice(k[1]==='x'?2:1),k[1]==='x'?16:10)) :
    ({amp:'&',apos:"'",quot:'"',gt:'>',lt:'<',nbsp:' ',rsquo:'’',lsquo:'‘',mdash:'—',ndash:'–'})[k])
}
export function yearCards(html){
  const books = []
  const cards = html.split(/<span\b[^>]*?\bclass=["'][^"']*\b(?:standardCover|doubleSizeCover)\b[^"']*["'][^>]*>/i)
  for (const chunk of cards.slice(1)) {
    const card = chunk.split(/<\/span>\s*<\/div>\s*<\/div>|<hr\b|<h[1-6]\b/)[0]
    const img = card.match(/<img\b[^>]*>/i)?.[0]||''
    const label = decode(img.match(/\balt=(["'])(.*?)\1/i)?.[2]||img.match(/\btitle=(["'])(.*?)\1/i)?.[2]||'').trim()
    const cut = label.lastIndexOf(' by ')
    const id = card.match(/\/book\/show\/(\d+)/)?.[1]
    const path = img.match(/src="https:\/\/i\.gr-assets\.com\/images\/S\/compressed\.photo\.goodreads\.com\/books\/(\d+[a-z]?\/\d+[\w.]*\.jpg)"/i)?.[1]
    if (!label) continue
    const edition=card.match(/href=["']\/book\/show\/(\d{1,15}(?:[.-][a-zA-Z0-9_-]{1,180})?)["']/)?.[1]||id
    books.push({id,edition,title:cut<0?label:label.slice(0,cut),author:cut<0?'':label.slice(cut+4),
      rating:Math.min(5,(card.match(/class="readOnlyStar full"/g)||[]).length),
      cover:path ? '/cover/'+path : undefined})
  }
  return books
}
export function yearSummary(html){
  const name = decode(html.match(/<title>\s*([^<]+?)(?:’|&#39;|')s Year in Books/i)?.[1] || '')
  const counts = [...html.matchAll(/class=["']heroImageContainer__count["']>\s*([\d,]+)/g)].map(m=>Number(m[1].replaceAll(',','')))
  const average = parseFloat(html.match(/class=["']yyibAverageRatingData__pageCount["']>\s*([\d.]+)/)?.[1])
  const section=html.split(/class=["']bookCovers["']/i)[1]||html
  const books=yearCards(section.split(/class=["'](?:widgetBreak|gr-button loadMoreButton)["']/i)[0])
  const more=/<button\b[^>]*\bloadMoreButton\b[^>]*>/i.test(section)
  return {name,books,expected:counts[1],more,pages:counts[0],average:Number.isFinite(average)?average:null}
}
export function readYear(html){
  const {expected,more, ...result}=yearSummary(html)
  if(!result.books.length||result.books.length!==expected)throw Error('Incomplete annual shelf')
  return result
}

// Read just the public genre chips and the publisher description for this edition.
export function editionSignals(html){
  const genres = Array.from(html.matchAll(/BookPageMetadataSection__genreButton[^>]*>\s*<a[^>]*\/genres\/([a-z0-9-]+)["']/gi),m=>m[1].replaceAll('-',' ')).slice(0,16)
  const start = html.indexOf('BookPageMetadataSection__description')
  const description = start<0?'':decode((html.slice(start,start+16000).match(/<span class="Formatted">([\s\S]*?)<\/span>/)?.[1]||'').replace(/<[^>]*>/g,' '))
  return {genres,description}
}

// Only send a brief excerpt of the public edition description to the shelf.
const sentences=new Intl.Segmenter('en',{granularity:'sentence'})
export function shortDescription(description){
  const text=description.replace(/\s+/g,' ').trim()
  const lines=Array.from(sentences.segment(text),s=>s.segment.trim())
  const candidates=lines.filter(line=>line.length>18&&!/^(?:#\d|winner of|a (?:new york times|sunday times)|praise for|“|")/i.test(line))
  const lead=candidates.slice(0,3).find(line=>line.length<=175&&line.split(' ').length<=24)||candidates[0]
  if(!lead)return ''
  const words=lead.split(' ')
  if(words.length<=24&&lead.length<=175)return lead
  const brief=words.slice(0,24).join(' ').slice(0,174)
  return (brief.length===174?brief.replace(/\s+\S*$/,''):brief).replace(/[,.:;!?–—-]+$/,'')+'…'
}

export function editionCover(html){
  const url=html.match(/<meta\b[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)?.[1]
  const path=url?.match(/\/compressed\.photo\.goodreads\.com\/books\/(\d+[a-z]?\/\d+[\w.]*\.jpg)$/i)?.[1]
  return path?'/cover/'+path:undefined
}

export function publication(html,edition){
  const fallback=Number(html.match(/data-testid="pagesFormat">([\d,]+) pages/i)?.[1].replaceAll(',',''))||0
  const metadata=html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1]
  if(metadata){
    try{
      const state=JSON.parse(metadata).props.pageProps.apolloState
      const id=edition.match(/^\d+/)[0]
      const book=Object.values(state).find(b=>b?.__typename==='Book' && String(b.legacyId)===id)
      if(book?.details){
        const {numPages,publisher}=book.details
        return {language:book.details.language?.name||'',pages:Number(numPages)||fallback,publisher:typeof publisher==='string'?publisher.slice(0,90):''}
      }
    }catch{}
  }
  return {pages:fallback,publisher:''}
}

// Accept only the requested shelf, with its reported total. Sign-in and
// challenge pages have no verifiable count and are never treated as empty.
export function wantPage(html){
  const heading=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||''
  const match=decode(heading.replace(/<[^>]*>/g,' ')).match(/Want to Read[^()]{0,40}\(([\d,]+)\)/i)
  if(!match)return null
  const total=Number(match[1].replaceAll(',',''))
  const titles=[]
  for(const row of html.matchAll(/<td\b[^>]*class=["'][^"']*\btitle\b[^"']*["'][^>]*>([\s\S]*?)<\/td>/gi)){
    const label=row[1].match(/<a\b[^>]*\/book\/show\/\d+[^>]*>([\s\S]*?)<\/a>/i)?.[1]
    const title=decode((label||'').replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim()
    if(title) titles.push(title)
  }
  return {total,titles}
}
export async function readWant(getPage){
  const titles=[]
  let total
  for(let page=1;page<=30;page++){
    const parsed=wantPage(await getPage(page))
    if(!parsed || (total!=null&&parsed.total!==total))return null
    total=parsed.total
    if(!parsed.titles.length&&total)return null
    if(titles.length&&parsed.titles.length&&titles.slice(-parsed.titles.length).join('\n')===parsed.titles.join('\n'))return null
    titles.push(...parsed.titles)
    if(titles.length===total)return titles
    if(titles.length>total)return null
  }
  return null
}

// A public Read shelf is independent of the annual summary. Use finish dates
// only, and stop once the newest-first list reaches a previous year.
const plain=html=>decode((html||'').replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim()
function shelfBook(row){
  const fields={}
  for(const [,classes,html] of row.matchAll(/<td\b[^>]*class=["']([^"']*)["'][^>]*>([\s\S]*?)<\/td>/gi)){
    const key=classes.split(/\s+/).find(c=>['title','author','num_pages','date_read','rating','cover'].includes(c))
    if(key)fields[key]=html
  }
  const link=fields.title?.match(/<a\b[^>]*href=["']\/book\/show\/(\d{1,15}(?:[.-][\w-]{1,180})?)(?:\?[^"']*)?["'][^>]*>([\s\S]*?)<\/a>/i)
  if(!link||!plain(link[2])||fields.date_read==null)return
  const dates=plain(fields.date_read).match(/\b(?:19|20)\d{2}\b/g)||[]
  const year=dates.includes('2026')?2026:Number(dates[0])||0
  const author=plain(fields.author?.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i)?.[1]).replace(/^([^,]+),\s*(.+)$/,'$2 $1')
  const rating=Math.min(5,(fields.rating?.match(/class=["'](?:readOnlyStar full|staticStar p10)["']/g)||[]).length)
  const pages=Number(plain(fields.num_pages).match(/[\d,]+/)?.[0].replaceAll(',',''))||0
  const path=fields.cover?.match(/\/compressed\.photo\.goodreads\.com\/books\/(\d+[a-z]?\/\d+[\w.]*\.jpg)["']/i)?.[1]
  return {year,book:{id:link[1].match(/^\d+/)[0],edition:link[1],title:plain(link[2]),author,rating,pages,cover:path?'/cover/'+path:undefined}}
}
export async function readFinished(getPage){
  const books=[],seen=new Set()
  let total,name,prior=Infinity
  for(let page=1;page<=10;page++){
    let html
    try{html=await getPage(page)}catch(e){
      if(books.length)return {name,books,source:'read',incomplete:true}
      throw e
    }
    const heading=plain(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1])
    const match=heading.match(/^(.*?)(?:’s|'s)\s+(?:books\s*[:–-]\s*)?['‘“"]?read['’”"]?(?: books)?(?:\s*\(([\d,]+)\))?$/i)
    if(!match)return books.length?{name,books,source:'read',incomplete:true}:undefined
    const count=match[2]?Number(match[2].replaceAll(',','')):Infinity
    if(page>1&&(total!==count||name!==match[1]))return
    total=count
    name=match[1]
    const rows=[...html.matchAll(/<tr\b[^>]*\bid=["']review_(\d+)["'][^>]*>([\s\S]*?)<\/tr>/gi)]
    if(!rows.length)return books.length?{name,books,source:'read',incomplete:true}:undefined
    const before=seen.size
    for(const [,key,row] of rows){
      const item=shelfBook(row)
      if(!item||seen.has(key))continue
      seen.add(key)
      if(!item.year)continue
      prior=item.year
      if(item.year===2026)books.push(item.book)
    }
    if(seen.size===before||seen.size>total)break
    if(seen.size===total||prior<2026)return books.length?{name,books,source:'read'}:undefined
  }
  if(books.length)return {name,books,source:'read',incomplete:true}
}

// Use only a 2026 link provided by this reader's public profile. The challenge
// ID is independent of the reader ID, and progress alone is insufficient.
export function challengeId(html){
  for(const [,id,label] of html.matchAll(/<a\b[^>]*href=["'](?:https:\/\/www\.goodreads\.com)?\/user_challenges\/(\d{1,15})(?:[.-][\w-]+)?(?:\?[^"']*)?["'][^>]*>([\s\S]*?)<\/a>/gi)){
    if(/\b2026 reading challenge\b/i.test(plain(label)))return id
  }
}
export function challengeBooks(html){
  const heading=plain(html.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1])
  const name=heading.match(/^(.+?)(?:’s|'s) 2026 reading challenge\b/i)?.[1]
  const count=Number(plain(html).match(/\b(?:has read |read )?([\d,]+) (?:of [\d,]+ )?books read\b|\bhas read ([\d,]+) (?:of [\d,]+ )?books\b/i)?.slice(1).find(Boolean)?.replaceAll(',',''))
  if(!name||!count)return
  const books=new Map()
  for(const [,edition,img] of html.matchAll(/<a\b[^>]*href=["']\/book\/show\/(\d{1,15}(?:[.-][\w-]{1,180})?)(?:\?[^"']*)?["'][^>]*>\s*(<img\b[^>]*>)/gi)){
    const label=decode(img.match(/\balt="([^"]+)"/)?.[1]||'')
    const cut=label.lastIndexOf(' by ')
    if(cut<1)return
    const id=edition.match(/^\d+/)[0]
    const path=img.match(/\/compressed\.photo\.goodreads\.com\/books\/(\d+[a-z]?\/\d+[\w.]*\.jpg)["']/i)?.[1]
    books.set(id,{id,edition,title:label.slice(0,cut),author:label.slice(cut+4),cover:path?'/cover/'+path:undefined})
  }
  if(books.size===count)return {name,books:[...books.values()],source:'challenge'}
}

// Read the two public fields needed for an annual challenge link. Never
// forward the embedded page state, tokens, display details or request headers.
export function publicChallenge(html){
  const raw=html.match(/window\.urcData\s*=\s*(\{[^\n]*\})/)?.[1]
  if(!raw)return
  const {displayUser,readingProgress,booksRead}=JSON.parse(raw)
  const user=typeof displayUser==='string'?JSON.parse(displayUser):displayUser
  const profile=user?.goodreadsProfileUrl
  const id=profile?.match(/^https:\/\/www\.goodreads\.com\/user\/show\/(\d{1,15})(?:[-.][\w-]*)?\/?$/)?.[1]
  if(!id||!/^\d{1,7}$/.test(readingProgress))return
  const books=[]
  // A public progress number may include events without a public book title.
  // Use only explicit titles, never opaque account, purchase or event IDs.
  try{
    const rows=typeof booksRead==='string'?JSON.parse(booksRead):booksRead
    for(const row of Array.isArray(rows)?rows:[]){
      if(row?.dateRead&&!/^2026-/.test(row.dateRead))continue
      const title=row?.title||row?.bookTitle
      const author=row?.author||row?.authorName
      if(typeof title!=='string'||!title.trim()||typeof author!=='string'||!author.trim())continue
      const id=String(row.bookId||'').match(/^\d{1,15}$/)?.[0]
      books.push({title:title.trim(),author:author.trim(),id,edition:id})
    }
  }catch{}
  const name=user.name
  return {id,total:Number(readingProgress),name:typeof name==='string'?name:'',books}
}

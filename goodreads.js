function decode(s) {
  return s.replace(/&(#x[\da-f]+|#\d+|amp|apos|quot|gt|lt|nbsp|rsquo|lsquo|mdash|ndash);/gi,(_,k)=>
    k[0]==='#' ? String.fromCodePoint(parseInt(k.slice(k[1]==='x'?2:1),k[1]==='x'?16:10)) :
    ({amp:'&',apos:"'",quot:'"',gt:'>',lt:'<',nbsp:' ',rsquo:'’',lsquo:'‘',mdash:'—',ndash:'–'})[k])
}
export function readYear(html) {
  const name = decode(html.match(/<title>\s*([^<]+?)(?:’|&#39;|')s Year in Books/i)?.[1] || '')
  const counts = [...html.matchAll(/class=["']heroImageContainer__count["']>\s*([\d,]+)/g)].map(m=>Number(m[1].replaceAll(',','')))
  const average = parseFloat(html.match(/class=["']yyibAverageRatingData__pageCount["']>\s*([\d.]+)/)?.[1])
  const books = []
  const cards = html.split(/<span\s+class=["'][^"']*\b(?:standardCover|doubleSizeCover)\b[^"']*["']>/i)
  for (const chunk of cards.slice(1)) {
    const card = chunk.split(/<\/span>\s*<\/div>\s*<\/div>|<hr\b|<h[1-6]\b/)[0]
    const img = card.match(/<img\b[^>]*>/i)?.[0]||''
    const label = decode(img.match(/\balt="([^"]*)"/)?.[1]||'')
    const cut = label.lastIndexOf(' by ')
    const id = card.match(/\/book\/show\/(\d+)/)?.[1]
    const path = img.match(/src="https:\/\/i\.gr-assets\.com\/images\/S\/compressed\.photo\.goodreads\.com\/books\/(\d+[a-z]?\/\d+[\w.]*\.jpg)"/i)?.[1]
    if (!label) continue
    const edition=card.match(/href=["']\/book\/show\/(\d{1,15}(?:[.-][a-zA-Z0-9_-]{1,180})?)["']/)?.[1]||id
    books.push({id,edition,title:cut<0?label:label.slice(0,cut),author:cut<0?'':label.slice(cut+4),
      rating:Math.min(5,(card.match(/class="readOnlyStar full"/g)||[]).length),
      cover:path ? '/cover/'+path : undefined})
  }
  if (counts[1]===0) throw Error('This profile has no books in its 2026 year in books.')
  if (!books.length || books.length !== counts[1]) throw Error('Goodreads didn’t return the complete 2026 shelf. Try your Goodreads CSV instead.')
  return {name,books,pages:counts[0],average:Number.isFinite(average)?average:null}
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
        return {pages:Number(numPages)||fallback,publisher:typeof publisher==='string'?publisher.slice(0,90):''}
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

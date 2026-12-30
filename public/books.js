// Keep distinct volumes and different authors separate. Only ignore explicit
// format suffixes, not subtitles or part numbers.
function identityText(text){
  return (text||'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
    .replaceAll('ı','i').replace(/[’'ʼ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
}
function identityKeys(book){
  const keys=[]
  const id=String(book.id||book.edition||'').match(/^\d+/)?.[0]
  if(id)keys.push('id:'+id)
  const title=identityText(book.title.replace(/\s*[(\[](?:(?:kindle|audio|digital|paperback|hardcover|illustrated|revised|unabridged|e-?book)(?: edition)?|audiobook|ciltli|karton kapak|taschenbuch)[)\]]\s*$/i,''))
  const author=identityText(book.author).replace(/\b(\p{L}) (?=\p{L}\b)/gu,'$1')
  if(title&&author)keys.push('work:'+title+'|'+author)
  return keys
}
export function uniqueBooks(input){
  const books=[],index=new Map()
  for(const book of input){
    const keys=identityKeys(book)
    let item=keys.map(key=>index.get(key)).find(Boolean)
    if(!item){
      item={...book}
      books.push(item)
    }else{
      // Keep the first shelf position and fill gaps without mixing edition IDs.
      if(!item.id&&book.id)Object.assign(item,{id:book.id,edition:book.edition})
      for(const field of ['rating','pages','author','cover','summary','publisher']){
        if(!item[field]&&book[field])item[field]=book[field]
      }
    }
    for(const key of keys)index.set(key,item)
  }
  return books
}

export function annualKey(input){
  try{
    const url=new URL(input.trim().replace(/^(?:www\.|m\.)?goodreads\.com\//i,'https://www.goodreads.com/'))
    if(!/^https?:$/.test(url.protocol)||!/^(?:www\.|m\.)?goodreads\.com$/i.test(url.hostname))return
    return url.pathname.match(/^\/readingchallenges\/gr\/annual\/2026\/([a-zA-Z0-9_-]{12,160})\/?$/)?.[1]
  }catch{}
}
export function profileId(input) {
  try {
    const url = new URL(input.trim().replace(/^(?:www\.)?goodreads\.com\//i, 'https://www.goodreads.com/'))
    if (!/^(?:www\.|m\.)?goodreads\.com$/i.test(url.hostname) || !/^https?:$/.test(url.protocol)) return
    return url.pathname.match(/^\/(?:user\/show|review\/list|user\/year_in_books\/2026)\/(\d{1,15})(?:[.-][^/]*)?\/?$/)?.[1]
  } catch {}
}

function rowsFromCSV(source) {
  const rows = []
  let quoted = false, cell = '', row = []
  for (let i=0; i<=source.length; i++) {
    const ch = source[i]
    if (ch === '"') {
      if (quoted && source[i+1] === '"') {cell += '"'; i++}
      else quoted = !quoted
    } else if (!quoted && (ch === ',' || ch === '\n' || ch === undefined)) {
      row.push(cell.trim())
      cell = ''
      if (ch !== ',') {rows.push(row); row = []}
    } else if (ch !== '\r') cell += ch
  }
  const headers = rows.shift() || []
  if (quoted || !headers.includes('Title')) throw Error('Choose a Goodreads library CSV with Title, Author and Date Read columns.')
  return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]||'']))).filter(r=>r.Title)
}

export function exclusions(source) {
  return rowsFromCSV(source).map(b=>b.Title).join('\n')
}
function library(source){
  const rows=rowsFromCSV(source)
  const books=[], history=[]
  for(const r of rows){
    const date=r['Date Read']||''
    const shelf=r['Exclusive Shelf']
    if(shelf && shelf!=='read'||!shelf&&!date)continue
    const rating=Number(r['My Rating'])
    const book={title:r.Title,author:r.Author||'',shelves:r.Bookshelves||'',
      rating:Number.isInteger(rating)&&rating>=1&&rating<=5?rating:0,
      pages:parseInt((r['Number of Pages']||'').replaceAll(',',''))||0,id:r['Book Id'],date}
    if(/^2026(?:[/-]|$)/.test(date))books.push(book)
    else history.push(book)
  }
  return {books:uniqueBooks(books.reverse()),history:uniqueBooks(history),blocked:rows.map(b=>b.Title).join('\n'),checked:'CSV'}
}
export function parseCSV(source){
  const result=library(source)
  if(!result.books.length)throw Error('No books marked read with a 2026 finish date. Check Date Read in Goodreads.')
  return {...result,name:''}
}

// A supplemental library enriches recommendations without changing the year's
// book count, order, manual selections or page total.
export function includeLibrary(data,source){
  const {books,history,blocked}=library(source)
  const all=[...history,...books]
  const ids=new Map(all.filter(b=>b.id).map(b=>[b.id,b]))
  const titles=new Map(all.map(b=>[b.title.toLowerCase(),b]))
  const matched=new Set()
  for(const book of data.books){
    const match=ids.get(book.id)||titles.get(book.title.toLowerCase())
    if(!match)continue
    matched.add(match)
    if(!book.rating&&!book.edited)book.rating=match.rating
    book.shelves=match.shelves||book.shelves
  }
  data.history=all.filter(b=>!matched.has(b))
  data.blocked=[data.blocked,blocked].filter(Boolean).join('\n')
  data.checked='CSV'
}
export function stats({books,pages,average,reportedCount}) {
  books=books.filter(b=>!b.reading)
  const rated = books.filter(b=>b.rating)
  const best = rated.filter(b=>b.rating>=4).sort((a,b)=>b.rating-a.rating)[0]
  const counts = new Map()
  for (const {author} of books) if(author) counts.set(author,(counts.get(author)||0)+1)
  const top = [...counts].sort((a,b)=>b[1]-a[1])
  const author = top[0]?.[1] > (top[1]?.[1]||0) ? top[0][0] : best?.author
  return {count:reportedCount??books.length, pages:pages??(books.reduce((n,b)=>n+(b.pages||0),0)||null),
    partial: pages==null && books.some(b=>!b.pages), average:average??(rated.length ? rated.reduce((n,b)=>n+b.rating,0)/rated.length : null),
    favorite:best?.title||'', author:author||''}
}

// The picker stores positions. Keep an explicit selection attached to the
// same books when reordering. An untouched picker follows the new first 12.
export function moveBook(books,from,to,selection){
  const keep=selection&&new Set([...selection].map(i=>books[i]))
  books.splice(to,0,books.splice(from,1)[0])
  return keep&&new Set(books.flatMap((book,i)=>keep.has(book)?[i]:[]))
}

export const storyLimit=16
export function storyBooks(books,selection){
  const chosen=selection&&books.filter((_,i)=>selection.has(i))
  return chosen?.length?chosen.slice(0,storyLimit):books.slice(0,12)
}

// Inspect a detached template. Never attach copied markup or upload the page.
export function copiedYear(html){
  const template=document.createElement('template')
  template.innerHTML=html
  const page=template.content
  const text=selector=>page.querySelector(selector)?.textContent.trim()||''
  const heading=text('.coverTitle')||text('title')
  if(!/\b2026\b/.test(heading)&&!page.querySelector('a[href*="/year_in_books/2026/"]'))return
  const counts=Array.from(page.querySelectorAll('.heroImageContainer__count'),e=>Number(e.textContent.replace(/[^\d]/g,'')))
  const books=[]
  for(const card of page.querySelectorAll('.standardCover,.doubleSizeCover')){
    const img=card.querySelector('img[alt]')
    const link=card.querySelector('a[href*="/book/show/"]')?.getAttribute('href')||''
    const edition=link.match(/\/book\/show\/(\d{1,15}(?:[.-][\w-]{1,180})?)/)?.[1]
    const label=img?.getAttribute('alt')?.trim()
    if(!label)continue
    const cut=label.lastIndexOf(' by ')
    const cover=img.getAttribute('src')?.match(/\/compressed\.photo\.goodreads\.com\/books\/(\d+[a-z]?\/\d+[\w.]*\.jpg)$/i)?.[1]
    books.push({title:cut<0?label:label.slice(0,cut),author:cut<0?'':label.slice(cut+4),
      id:edition?.match(/^\d+/)?.[0],edition,cover:cover?'/cover/'+cover:undefined,
      rating:Math.min(5,card.querySelectorAll('.readOnlyStar.full').length)})
  }
  if(!books.length||!counts[1])return
  const distinct=uniqueBooks(books)
  if(distinct.length>counts[1])return
  return {books:distinct,reportedCount:counts[1],repeatCount:Math.max(0,Math.min(books.length,counts[1])-distinct.length),name:text('.headerName'),pages:counts[0]||null,
    average:parseFloat(text('.yyibAverageRatingData__pageCount'))||null}
}

// Manual entries are kept in memory. An omitted score or page count is unknown.
export function manualBook({title,author,rating=0,pages=0},books,editing=-1){
  const clean=value=>value.trim().replace(/\s+/g,' ')
  title=clean(title)
  author=clean(author)
  if(!title||!author)throw Error('enter both the title and author.')
  if(!Number.isInteger(rating)||rating<0||rating>5)throw Error('choose a rating from 1 to 5.')
  if(!Number.isInteger(pages)||pages<0||pages>99999)throw Error('check the page count.')
  const keys=identityKeys({title,author})
  const same=b=>identityKeys(b).some(key=>keys.includes(key))
  if(books.some((b,i)=>i!==editing&&same(b)))
    throw Error('this book is already on your shelf. you can edit it below.')
  const original=books[editing]
  const keep=original&&same(original)
  return {...(keep?original:{}),title,author,rating,pages}
}

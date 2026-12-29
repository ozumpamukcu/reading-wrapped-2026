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
export function parseCSV(source) {
  const rows=rowsFromCSV(source)
  const books = []
  for (const r of rows) {
    const get = key => r[key] || ''
    if (!get('Title') || !/^2026(?:[/-]|$)/.test(get('Date Read')) || (get('Exclusive Shelf') && get('Exclusive Shelf') !== 'read')) continue
    const rating = +get('My Rating')
    books.push({title:get('Title'), shelves:get('Bookshelves'), author:get('Author'), rating:rating>0 && rating<=5 ? rating : 0,
      pages:parseInt(get('Number of Pages').replaceAll(',','')) || 0, id:get('Book Id'), date:get('Date Read')})
  }
  if (!books.length) throw Error('No books marked read with a 2026 finish date. Check Date Read in Goodreads.')
  return {books:books.reverse(), name:'', blocked:rows.map(b=>b.Title).join('\n'), checked:'CSV'}
}

export function stats({books,pages,average}) {
  books=books.filter(b=>!b.reading)
  const rated = books.filter(b=>b.rating)
  const best = rated.filter(b=>b.rating>=4).sort((a,b)=>b.rating-a.rating)[0]
  const counts = new Map()
  for (const {author} of books) if(author) counts.set(author,(counts.get(author)||0)+1)
  const top = [...counts].sort((a,b)=>b[1]-a[1])
  const author = top[0]?.[1] > (top[1]?.[1]||0) ? top[0][0] : best?.author
  return {count:books.length, pages:pages??(books.reduce((n,b)=>n+(b.pages||0),0)||null),
    partial: pages==null && books.some(b=>!b.pages), average:average??(rated.length ? rated.reduce((n,b)=>n+b.rating,0)/rated.length : null),
    favorite:best?.title||'', author:author||''}
}

// Balance the rows so the last Story never has just one leftover book.
export function storyRows(books){
  const pages=Math.ceil(books.length/12)
  return Array.from({length:pages},(_,i)=>books.slice(
    Math.round(i*books.length/pages),Math.round((i+1)*books.length/pages)
  ))
}

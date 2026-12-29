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
    books.push({id,title:cut<0?label:label.slice(0,cut),author:cut<0?'':label.slice(cut+4),
      rating:Math.min(5,(card.match(/class="readOnlyStar full"/g)||[]).length),
      cover:path ? '/cover/'+path : undefined})
  }
  if (counts[1]===0) throw Error('This profile has no books in its 2026 year in books.')
  if (!books.length || books.length !== counts[1]) throw Error('Goodreads didn’t return the complete 2026 shelf. Try your Goodreads CSV instead.')
  return {name,books,pages:counts[0],average:Number.isFinite(average)?average:null}
}

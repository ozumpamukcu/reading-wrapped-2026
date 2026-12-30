import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readYear,readWant,editionSignals,editionCover,shortDescription} from './goodreads.js'
import {profileId,parseCSV,stats,exclusions,moveBook,storyBooks,includeLibrary} from './public/books.js'
import {catalogue} from './public/catalogue.js'
import {candidates,bookPage,picks,swapPick,extractTopics,catalogueSummary,normalize,topics} from './public/picks.js'

test('only Goodreads profile, year or shelf URLs yield a numeric ID',()=>{
  for(const u of ['https://www.goodreads.com/user/show/123?ref=nav_profile_l','goodreads.com/user/show/123-name','https://goodreads.com/user/year_in_books/2026/123','https://m.goodreads.com/review/list/123?shelf=read']) assert.equal(profileId(u),'123')
  for(const u of ['https://example.com/user/show/123','http://goodreads.com.example.com/user/show/123','goodreads.com/book/show/123','1234'])assert.equal(profileId(u),undefined)
})
const year=`<title>Lee’s Year in Books</title>
<div class='heroImageContainer__count'>1,240</div><div class='heroImageContainer__count'>2</div>
<div class='yyibAverageRatingData__pageCount'>4.5</div>
<span class='p1 standardCover'><a href="/book/show/555"><img alt="A &amp; B by İpek" /></a></span>
<span class='doubleSizeCover p2'><a href="/book/show/556"><img alt="ABC by René" /></a>
<span class="readOnlyStars">${'<span class="readOnlyStar full"></span>'.repeat(5)}</span></span>`
test('parses counts, Unicode, entities and the reader’s favorite',()=>{
 const result=readYear(year)
 assert.equal(result.books[0].title,'A & B')
 assert.equal(result.name,'Lee')
 assert.deepEqual(stats(result),{count:2,average:4.5,pages:1240,partial:false,favorite:'ABC',author:'René'})
})
test('rejects a partial year instead of fabricating statistics',()=>{
 assert.throws(()=>readYear(year.replace('>2<','>4<')))
 assert.throws(()=>readYear('Sign in'))
})
const csv='\ufeffTitle,Author,Date Read,My Rating,Number of Pages,Exclusive Shelf,My Review\r\n"Love, Again",A,2026/02/09,5,231,read,"one,\n""two"""\nShoe Dog,B,2026-09-21,0,,read,\nAnything You Want,C,,,,to-read,\nThe Door,D,2024/10/09,4,200,read,'
test('year uses finish dates, never counts to-read or missing ratings',()=>{
 const info=parseCSV(csv),s=stats(info)
 assert.equal(s.favorite,'Love, Again')
 assert.equal(s.average,5)
 assert.equal(s.count,2)
 assert.equal(s.partial,true)
 assert.equal(s.pages,231)
 assert.match(exclusions(csv),/Anything You Want/)
 assert.throws(()=>parseCSV('Title,Author,Date Read\nTest,A,2025/12/03'))
})
test('recommendations respond to taste, exclude titles in all shelves, and replace familiar picks',()=>{
 const books=[{title:'Shoe Dog',rating:5},{title:'How Music Works',rating:5}]
 const initial=picks(books,'Shoe Dog')
 assert.equal(initial.length,3)
 assert.deepEqual(new Set(initial.map(b=>b.source)),new Set(['shoe dog','how music works']))
 assert.ok(new Set(initial.map(b=>b.topic)).size>1)
 const next=picks(books,'Shoe Dog',exclusions(csv))
 assert.ok(next.every(b=>b.title!=='Anything You Want'))
 const again=picks(books,'Shoe Dog',exclusions(csv)+'\n'+next[0].title)
 assert.ok(again.every(b=>b.title!==next[0].title))
 assert.match(initial[0].why,/^because you liked /)
 assert.ok(initial[0].why.includes('How Music Works')&&initial[0].why.includes('Shoe Dog'))
 assert.ok(initial.every(b=>b.copy?.endsWith('.')||b.id))
})
test('does not invent a taste when theme data is missing',()=>{
 assert.equal(picks([{title:'xyz'}],'').length,0)
 assert.ok(picks([{title:'xyz',shelves:'music'}],'').length>0)
})
test('skipping replaces just the chosen slot, including on repeated clicks',()=>{
 const books=[{title:'Normal People',rating:5},{title:'The Bell Jar',rating:4},{title:'Circe',rating:5}]
 const blocked='The Blue Castle'
 const current=picks(books,'Normal People',blocked),skipped=[]
 assert.equal(current.length,3)
 for(const i of [0,1,2,2,0,1]){
   const previous=current.slice()
   assert.ok(swapPick(current,i,books,'Normal People',blocked,skipped))
   previous.forEach((book,j)=>j===i?assert.notEqual(book.title,current[j].title):assert.equal(book,current[j]))
   assert.equal(new Set(current.map(b=>b.title)).size,3)
   assert.ok(current.every(b=>b.title!==blocked&&!skipped.includes(b.title)))
 }
})
test('exhausting a topic keeps the current cards intact',()=>{
 const books=[{title:'abc',shelves:'graphic',rating:5}]
 const current=picks(books,''),before=current.slice()
 assert.equal(current.length,3)
 const blocked=candidates.filter(b=>!current.some(p=>p.title===b.title)).map(b=>b.title).join('\n')
 assert.equal(swapPick(current,0,books,'',blocked,[]),false)
 assert.deepEqual(current,before)
})

test('recommendation copy uses the reader’s own title and avoids assuming unrated books were liked',()=>{
 const source=[{title:'Normal People',rating:5}]
 const results=picks(source,'Normal People')
 assert.ok(results.length)
 assert.equal(results[0].why,'because you liked Normal People')
 assert.ok(results.slice(1).every(b=>b.why.startsWith('for your interest in ')))
 const unrated=picks([{title:'Normal People',rating:0},{title:'Shoe Dog',rating:0}],'')
 assert.equal(unrated.length,3)
 assert.equal(new Set(unrated.map(b=>b.source)).size,2)
 assert.ok(unrated.every(b=>!b.why.includes('liked')))
})

test('one Story shows the first twelve books and preserves the full shelf and stats',()=>{
 for(const count of [1,9,12,13,16,24,25,36,37,45,120,501]){
   const books=Array.from({length:count},(_,i)=>({title:'Book '+i,pages:100,rating:i===count-1?5:4}))
   const row=storyBooks(books)
   assert.equal(row.length,Math.min(12,count))
   row.forEach((book,i)=>assert.equal(book.title,'Book '+i))
   const totals=stats({books})
   assert.equal(totals.count,count)
   assert.equal(totals.pages,count*100)
   assert.equal(totals.favorite,'Book '+(count-1))
 }
})

test('never use low ratings or unfinished books as a taste signal',()=>{
 const low=[{title:'Normal People',rating:1},{title:'Shoe Dog',rating:2},{title:'Circe',rating:3}]
 const favorite='Shoe Dog'
 assert.deepEqual(picks(low,favorite),[])
 const mixed=[...low,{title:'The Bell Jar',rating:5,reading:true},{title:'Dschinns',rating:0}]
 const results=picks([...mixed,{title:'How Music Works',rating:4}],favorite)
 assert.equal(results.length,3)
 assert.ok(results.every(b=>b.source==='how music works'))
 const selected=picks([{title:'Normal People',rating:0},{title:'Shoe Dog',rating:0}],'Normal People')
 assert.equal(selected.length,3)
 assert.ok(selected.every(b=>b.source==='normal people'))
})

test('combine edition genres with clues in the description',()=>{
 const html='<div class="BookPageMetadataSection__genreButton"><a href="/genres/music">Music</a></div>'+
   '<div class="BookPageMetadataSection__description"><span class="Formatted">A family of musicians</span></div>'
 const {genres,description}=editionSignals(html)
 const tags=extractTopics(genres,description)
 assert.ok(tags.includes('family'))
 assert.ok(tags.includes('music'))
})

test('only accept a complete, public Want to Read shelf',async()=>{
 const page=title=>'<h1>Want to Read (2)</h1><td class="field title"><a href="/book/show/123">'+title+'</a></td>'
 assert.deepEqual(await readWant(n=>page(n===1?'A &amp; B':'C')),['A & B','C'])
 assert.equal(await readWant(n=>n===1?page('A'):'Sign in'),null)
 assert.equal(await readWant(()=>page('A')),null)
 assert.deepEqual(await readWant(()=>'<h1>Want to Read (0)</h1>'),[])
})

test('book details prefer a short complete sentence and omit promotional headers',()=>{
 const lead='A traveler comes home after twenty years away.'
 assert.equal(shortDescription('Winner of a literary prize. '+lead+' The rest of the plot follows.'),lead)
 assert.equal(shortDescription('Very long '.repeat(25)+'. '+lead),lead)
 assert.equal(shortDescription(''), '')
 const brief=shortDescription('Another chapter '.repeat(38))
 assert.ok(brief.length<=175&&brief.split(' ').length<=24)
 assert.equal(brief,'')
 assert.equal(shortDescription('A girl watches from her place in the store…'), '')
 assert.equal(shortDescription('An unfinished sentence... '+lead),lead)
 assert.ok(catalogueSummary({title:'Klara and the Sun',author:'Kazuo Ishiguro'}).endsWith('.'))
})

test('extract only local cover paths and match editorial blurbs by both title and author',()=>{
 const html='<meta property="og:image" content="https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/999i/123.jpg">'
 assert.equal(editionCover(html),'/cover/999i/123.jpg')
 assert.equal(editionCover(html.replace('999i/123.jpg','../other.jpg')),undefined)
 assert.equal(editionCover(''),undefined)
 assert.ok(catalogueSummary({title:'Anything You Want',author:'Derek Sivers'}))
 assert.equal(catalogueSummary({title:'Anything You Want',author:'Another Author'}),undefined)
})

test('reader IDs stay out of request URLs and private responses are uncached',async t=>{
 const {serve}=await import('./api.js')
 const asset=()=>null
 const base='https://example.org'
 const upstream=t.mock.method(globalThis,'fetch',async url=>{
   assert.equal(url,'https://www.goodreads.com/user/year_in_books/2026/123')
   return new Response(year)
 })
 const call=(path,body)=>serve(new Request(base+path,body?{method:'POST',body}:{}),asset)
 assert.equal((await call('/year/123')).status,404)
 assert.equal((await call('/year')).status,405)
 assert.equal((await call('/year','123/profile')).status,400)
 assert.equal((await call('/want','1'.repeat(16))).status,400)
 assert.equal(upstream.mock.callCount(),0)
 const result=await call('/year','123')
 assert.equal(result.headers.get('cache-control'),'no-store')
 assert.deepEqual(await result.json(),JSON.parse(JSON.stringify(readYear(year))))
 assert.equal(upstream.mock.callCount(),1)
})

test('optional Story selection uses shelf positions and never changes totals',()=>{
 const shelf=Array.from({length:45},(_,i)=>({title:'A book',id:i,pages:100}))
 assert.deepEqual(storyBooks(shelf,new Set([44,3,20])).map(b=>b.id),[3,20,44])
 assert.equal(storyBooks(shelf,new Set(shelf.map(b=>b.id))).length,16)
 assert.equal(storyBooks(shelf,new Set()).length,12)
 assert.equal(stats({books:shelf}).pages,4500)
})
test('unavailable Goodreads imports distinguish refusal from incomplete data',async t=>{
 const {serve}=await import('./api.js')
 const mock=t.mock.method(globalThis,'fetch',async()=>new Response('',{status:403}))
 const query=()=>serve(new Request('https://example.org/year',{method:'POST',body:'123'}))
 assert.equal((await (await query()).json()).reason,'upstream_403')
 mock.mock.mockImplementation(async()=>new Response('Sign in'))
 assert.equal((await (await query()).json()).reason,'missing_year')
})

test('a full CSV uses older rated reads while excluding the entire library',()=>{
 const libraryCSV='Title,Author,Date Read,My Rating,Exclusive Shelf,Bookshelves\n'+
 'Unknown Book,A,2026/01/01,0,read,\nHow Music Works,B,2024/12/31,5,read,music\n'+
 'Normal People,C,2023/01/01,2,read,\nWays of Hearing,D,,0,to-read,\nShoe Dog,E,,5,currently-reading,'
 const parsed=parseCSV(libraryCSV)
 assert.equal(parsed.books.length,1)
 assert.equal(parsed.history.length,2)
 const recs=picks([...parsed.books,...parsed.history],'',parsed.blocked)
 assert.equal(recs.length,3)
 assert.ok(recs.every(b=>b.source==='how music works'&&b.title!=='Ways of Hearing'))
 const data={books:[{title:'Unknown Book',pages:300,rating:4,edited:true}]}
 includeLibrary(data,libraryCSV)
 assert.equal(data.history.length,2)
 assert.equal(stats(data).pages,300)
 assert.equal(stats(data).average,4)
 assert.ok(data.blocked.includes('Ways of Hearing'))
})
test('a strong genre preference outweighs incidental secondary themes',()=>{
 for(const titles of [['Mistborn','Dune','The Hobbit'],['Project Hail Mary','The Martian','Dune']]){
   const recs=picks(titles.map(title=>({title,rating:5})),titles.at(-1))
   assert.equal(recs.length,3)
   assert.ok(recs.every(b=>b.tags.some(t=>['fantasy','scifi'].includes(t))))
 }
})
test('repeated shelf entries do not inflate taste and low ratings do not become positive anchors',()=>{
 const book={title:'How Music Works',rating:5}
 assert.deepEqual(picks([book,book,book],''),picks([book],''))
 const rated=picks([book,{title:'Shoe Dog',rating:1},{title:'Normal People',rating:0}],'Normal People')
 assert.ok(rated.every(b=>b.source==='how music works'))
})

test('catalogue entries have unique titles, supported themes and concise blurbs',()=>{
  assert.ok(catalogue.length>=450)
  assert.equal(new Set(catalogue.map(b=>normalize(b.title))).size,catalogue.length)
  for(const book of catalogue){
    assert.ok(book.title&&book.author&&book.copy.endsWith('.')&&book.copy.length<=140,book.title)
    assert.ok(book.tags.every(tag=>Object.hasOwn(topics,tag)),book.title)
  }
})
test('a translated title contributes taste and blocks the same book in English',()=>{
  const translated=[{title:'Kürk Mantolu Madonna',author:'Sabahattin Ali',rating:5}]
  const results=picks(translated,'')
  assert.ok(results.length)
  assert.ok(results.every(b=>b.title!=='Madonna in a Fur Coat'))
  assert.equal(catalogueSummary(translated[0]),catalogueSummary({title:'Madonna in a Fur Coat',author:'Sabahattin Ali'}))
})

test('annual sign-in falls back to a dated public Read shelf without following login',async t=>{
 const {serve}=await import('./api.js')
 const row=(id,year)=>`<tr id="review_${id}"><td class="field title"><a href="/book/show/${id}-example">Test &amp; more</a></td>
 <td class="field author"><a href="/author/show/9">Writer, A.</a></td>
 <td class="field num_pages">1,024 pp</td><td class="field date_read">${year}</td>
 <td class="field date_added">2026</td><td class="field rating">${'<span class="readOnlyStar full"></span>'.repeat(4)}</td></tr>`
 const start="<h1>Lee’s Read books (3)</h1>"
 const mock=t.mock.method(globalThis,'fetch',async url=>{
   if(url.includes('/year_in_books/'))return Response.redirect('https://www.goodreads.com/user/sign_in',302)
   assert.ok(url.includes('/review/list/123?shelf=read&sort=date_read&order=d'))
   return new Response(start+(url.endsWith('page=1')?row(1,'Oct 2026'):row(2,'2025')+row(3,'')))
 })
 const result=await serve(new Request('https://example.org/year',{method:'POST',body:'123'}))
 assert.equal(result.headers.get('cache-control'),'no-store')
 const body=await result.json()
 assert.equal(body.source,'read')
 assert.equal(body.books.length,1)
 assert.equal(body.books[0].author,'A. Writer')
 assert.equal(stats(body).pages,1024)
 assert.equal(stats(body).average,4)
 assert.equal(mock.mock.callCount(),3)
})
test('challenge import requires a matching year link and a complete list',async t=>{
 const {serve}=await import('./api.js')
 const query=()=>serve(new Request('https://example.org/year',{method:'POST',body:'123'}))
 let count=2
 t.mock.method(globalThis,'fetch',async url=>{
   if(url.includes('/user/show/'))return new Response('<a href="/user_challenges/88">2025 reading challenge</a><a href="/user_challenges/99">2026 reading challenge</a>')
   if(url.endsWith('/user_challenges/99'))return new Response(`<title>Lee’s 2026 Reading Challenge</title>Lee has read ${count} of 12 books <a href="/book/show/321"><img alt="Example by Writer"></a>`)
   return Response.redirect('https://www.goodreads.com/user/sign_in',302)
 })
 const partial=await (await query()).json()
 assert.equal(partial.reason,'year_signin')
 assert.equal(partial.challenge,'incomplete')
 count=1
 const complete=await (await query()).json()
 assert.equal(complete.source,'challenge')
 assert.equal(complete.books[0].title,'Example')
 assert.equal(stats(complete).average,null)
})
test('only successful edition images get a private browser cache',async t=>{
 const {serve}=await import('./api.js')
 const mock=t.mock.method(globalThis,'fetch',async()=>new Response('image'))
 const query=()=>serve(new Request('https://example.org/cover/999i/123.jpg'))
 assert.equal((await query()).headers.get('cache-control'),'private, max-age=86400')
 mock.mock.mockImplementation(async()=>new Response('',{status:404}))
 assert.equal((await query()).headers.get('cache-control'),'no-store')
})

test('manual shelves accept unlisted titles, ignore unrated books and prevent duplicates',async()=>{
 const {manualBook}=await import('./public/books.js')
 const input={title:'  A   Title ',author:'A Writer',rating:5,pages:200}
 const first=manualBook(input,[])
 assert.equal(first.title,'A Title')
 assert.throws(()=>manualBook(input,[first]))
 assert.throws(()=>manualBook({...input,rating:6},[]))
 assert.throws(()=>manualBook({...input,author:'  '},[]))
 const books=[manualBook(input,[first],0),manualBook({title:'Next',author:'Other'},[first])]
 assert.equal(stats({books}).average,5)
 assert.equal(stats({books}).count,2)
 assert.equal(stats({books}).partial,true)
})
test('public annual continuation loads the last title and preserves the reported totals',async t=>{
 const {serve}=await import('./api.js')
 const page=year.replace('>2<','>3<')+'<button class="gr-button loadMoreButton" data-page="2"></button>'
 const mock=t.mock.method(globalThis,'fetch',async url=>{
   if(url.endsWith('/year_in_books/2026/123'))return new Response(page)
   if(url.endsWith('/year_in_books/covers/show/2026/123/2'))return Response.json({last_page:true,html:'<span class="standardCover"><a href="/book/show/557"><img alt="Final by Writer"></a></span>'})
   return new Response('',{status:404})
 })
 const query=()=>serve(new Request('https://example.org/year',{method:'POST',body:'123'}))
 const result=await (await query()).json()
 assert.equal(result.books.length,3)
 assert.equal(result.books.at(-1).title,'Final')
 mock.mock.mockImplementation(async url=>url.endsWith('/year_in_books/2026/123')?new Response(page):new Response('',{status:404}))
 const partial=await (await query()).json()
 assert.equal(partial.books.length,2)
 assert.equal(stats(partial).count,3)
 assert.equal(stats(partial).pages,1240)
})
test('annual links import public progress without passing on embedded page state',async t=>{
 const {serve}=await import('./api.js')
 const {annualKey}=await import('./public/books.js')
 const path='/readingchallenges/gr/annual/2026/exampleChallenge'
 assert.equal(annualKey('https://example.org'+path),undefined)
 const key=annualKey('https://www.goodreads.com'+path+'?ref=test')
 assert.equal(key,'exampleChallenge')
 const info={readingProgress:'12',displayUser:JSON.stringify({goodreadsProfileUrl:'https://www.goodreads.com/user/show/123'}),internal:'ignored'}
 t.mock.method(globalThis,'fetch',async url=>new Response(url.endsWith(path)?'window.urcData = '+JSON.stringify(info)+';':year))
 const response=await serve(new Request('https://example.org/challenge',{method:'POST',body:key}))
 assert.equal(response.headers.get('cache-control'),'no-store')
 const d=await response.json()
 assert.equal(d.reportedCount,12)
 assert.equal(d.books.length,2)
 assert.equal(d.pages,undefined)
 assert.equal(d.internal,undefined)
})

test('recommendations and replacement cards always have a unique Goodreads book page',()=>{
 assert.ok(candidates.length>5000)
 assert.equal(new Set(candidates.map(b=>normalize(b.title))).size,candidates.length)
 assert.equal(new Set(candidates.map(b=>b.id)).size,candidates.length)
 for(const book of candidates){
   assert.match(bookPage(book),/^https:\/\/www\.goodreads\.com\/book\/show\/\d+$/)
   assert.ok(book.tags.length&&book.tags.every(t=>Object.hasOwn(topics,t)),book.title)
 }
 assert.throws(()=>bookPage({id:'../search'}))
 const source=[{title:'The Hobbit',author:'J.R.R. Tolkien',rating:5}]
 const current=picks(source,'The Hobbit')
 const skipped=[]
 for(let n=0;n<4;n++){
   assert.ok(current.every(b=>b.id!=='5907'&&bookPage(b).endsWith('/'+b.id)))
   assert.ok(swapPick(current,n%3,source,'The Hobbit','',skipped))
 }
})

test('repeated editions share a spine, but different writers and volumes stay separate',async()=>{
  const {uniqueBooks,manualBook}=await import('./public/books.js')
  const rows=[
    {id:'31',title:'Same Title',author:'A. B. Writer',rating:0},
    {id:'32',title:'Same Title (Kindle Edition)',author:'AB Writer',rating:4,pages:320},
    {id:'31',title:'Another spelling',author:'Writer'},
    {id:'33',title:'Same Title',author:'A Different Author'},
    {id:'34',title:'Same Title (Volume 2)',author:'A. B. Writer'}
  ]
  const books=uniqueBooks(rows)
  assert.deepEqual(books.map(b=>b.id),['31','33','34'])
  assert.equal(books[0].rating,4)
  assert.equal(books[0].pages,320)
  assert.equal(rows[0].rating,0)
  assert.throws(()=>manualBook(rows[1],books),/already/)
  const csv='Title,Author,Book Id,Date Read,Number of Pages\nSome Title,Test,456,2026/10/11,300\nSome title,Test,789,2026/11/09,300'
  const parsed=parseCSV(csv)
  assert.equal(parsed.books.length,1)
  assert.equal(stats(parsed).pages,300)
})
test('public year keeps official read count and combines repeat ratings',async t=>{
  const {serve}=await import('./api.js')
  const html=year.replace('ABC by René','A &amp; B by İpek')
  t.mock.method(globalThis,'fetch',async()=>new Response(html))
  const data=await (await serve(new Request('https://example.org/year',{method:'POST',body:'123'}))).json()
  assert.equal(data.books.length,1)
  assert.equal(data.repeatCount,1)
  assert.equal(data.books[0].rating,5)
  assert.equal(stats(data).count,2)
  assert.equal(stats(data).pages,1240)
})
test('overlapping continuation pages preserve new titles without duplicate spines',async t=>{
  const {serve}=await import('./api.js')
  const html=year.replace('>2<','>3<')+'<button class="loadMoreButton"></button>'
  const extra=year.split('<span class=\'doubleSizeCover')[0].split('</div>').at(-1)+'<span class="standardCover"><a href="/book/show/777"><img alt="Third by Writer"></a></span>'
  t.mock.method(globalThis,'fetch',async url=>url.endsWith('/123/2')?
    Response.json({html:extra,last_page:true}):new Response(html))
  const data=await (await serve(new Request('https://example.org/year',{method:'POST',body:'123'}))).json()
  assert.deepEqual(data.books.map(b=>b.id),['555','556','777'])
  assert.equal(data.reportedCount,3)
})
test('blocked annual pages can still use explicitly dated public reads',async t=>{
  const {serve}=await import('./api.js')
  const query=()=>serve(new Request('https://example.org/year',{method:'POST',body:'123'}))
  const read='<h1>Lee’s books: read (1)</h1><tr id="review_44"><td class="field title"><a href="/book/show/888">A Book</a></td><td class="field date_read">May 2026</td></tr>'
  let status=403
  t.mock.method(globalThis,'fetch',async url=>{
    if(url.includes('/review/list/123?'))return new Response(read)
    return new Response('',{status})
  })
  for(status of [202,403,503]){
    const r=await query()
    assert.equal(r.status,200)
    assert.equal((await r.json()).books[0].id,'888')
  }
})
test('sign-in, blocked requests, private profiles and rate limits have distinct explanations',async t=>{
  const {serve}=await import('./api.js')
  const query=async()=>await (await serve(new Request('https://example.org/year',{method:'POST',body:'123'}))).json()
  const mock=t.mock.method(globalThis,'fetch',async()=>new Response('',{status:429}))
  assert.match((await query()).error,/limiting requests/)
  assert.equal(mock.mock.callCount(),1)
  mock.mock.mockImplementation(async()=>new Response('',{status:202}))
  assert.match((await query()).error,/even with a public profile/)
  mock.mock.mockImplementation(async()=>Response.redirect('https://www.goodreads.com/user/sign_in'))
  const gated=await query()
  assert.match(gated.error,/sign in/)
  assert.doesNotMatch(gated.error,/profile is private/)
  mock.mock.mockImplementation(async()=>new Response('<p>This profile is private.</p>'))
  assert.match((await query()).error,/marks this profile as private/)
})
test('a supported public challenge must belong to the requested reader',async t=>{
  const {serve}=await import('./api.js')
  const query=()=>serve(new Request('https://example.org/year',{method:'POST',body:'123'}))
  let reader='999'
  t.mock.method(globalThis,'fetch',async url=>{
    if(url.endsWith('/user/show/123'))return new Response('<a href="/readingchallenges/gr/annual/2026/exampleChallenge">challenge</a>')
    if(url.endsWith('/exampleChallenge'))return new Response('window.urcData = '+JSON.stringify({
      displayUser:JSON.stringify({goodreadsProfileUrl:'https://www.goodreads.com/user/show/'+reader}),
      readingProgress:'2',booksRead:JSON.stringify([{title:'Visible',author:'Writer'},{readEventId:'unknown'}])
    })+';')
    return Response.redirect('https://www.goodreads.com/user/sign_in')
  })
  assert.equal((await query()).status,422)
  reader='123'
  const data=await (await query()).json()
  assert.equal(data.books.length,1)
  assert.equal(data.books[0].title,'Visible')
  assert.equal(data.reportedCount,2)
})
test('recommendation blurbs stay in English even when the edition is translated',async()=>{
  const {recommendationCopy}=await import('./public/picks.js')
  const book={tags:['literary','family']}
  const english='A family leaves home to start over in a new city.'
  const greek='Μια οικογένεια ξεκινά μια νέα ζωή σε μια άλλη πόλη.'
  assert.equal(recommendationCopy(book,{summary:english,language:'English'}),english)
  for(const info of [{summary:greek},{summary:greek,language:'English'},{summary:'Una familia se muda a una nueva ciudad.',language:'Spanish'},{}]){
    assert.equal(recommendationCopy(book,info),recommendationCopy(book))
  }
  for(const candidate of candidates){
    const line=recommendationCopy(candidate)
    assert.ok(line&&!line.includes('undefined')&&!/\p{Script=Greek}/u.test(line),candidate.title)
  }
})

test('reordering keeps chosen books across tiles and updates the default row',()=>{
  const books=Array.from({length:25},(_,id)=>({id}))
  const selected=moveBook(books,24,0,new Set([1,4,24]))
  assert.deepEqual(storyBooks(books,selected).map(book=>book.id),[24,1,4])
  assert.equal(moveBook(books,0,18),undefined)
  assert.deepEqual(storyBooks(books).map(book=>book.id),Array.from({length:12},(_,i)=>i))
  assert.equal(books.length,25)
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readYear} from './goodreads.js'
import {profileId,parseCSV,stats,exclusions} from './public/books.js'
import {picks,swapPick} from './public/picks.js'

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
 assert.equal(initial[0].title,'Anything You Want')
 const next=picks(books,'Shoe Dog',exclusions(csv))
 assert.ok(next.every(b=>b.title!=='Anything You Want'))
 const again=picks(books,'Shoe Dog',exclusions(csv)+'\n'+next[0].title)
 assert.ok(again.every(b=>b.title!==next[0].title))
 assert.ok(initial.every(b=>b.why.startsWith('Because you liked ') && b.copy.endsWith('.')))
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
 assert.ok(current.length>0)
 assert.equal(swapPick(current,0,books,'','',[]),false)
 assert.deepEqual(current,before)
})

test('recommendation copy uses the reader’s own title and avoids assuming unrated books were liked',()=>{
 const source=[{title:'Normal People',rating:5}]
 const results=picks(source,'Normal People')
 assert.ok(results.length)
 assert.ok(results.every(b=>b.why==='Because you liked Normal People'))
 assert.equal(picks([{title:'Normal People',rating:0}],'')[0].why,'Because you read Normal People')
})

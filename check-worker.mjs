import worker from './dist/server/index.js'
import assert from 'node:assert/strict'
const check=(path,init)=>worker.fetch(new Request('https://example.org'+path,init))
const home=await check('/')
assert.match(await home.text(),/reading wrapped 2026/)
for(const name of ['app.js','books.js','picks.js','catalogue.js','discoveries.js','art.js','style.css','title.svg','favicon.svg','fonts.css']){
  const res=await check('/'+name)
  assert.equal(res.status,200,name)
  assert.equal(res.headers.get('cache-control'),'public, max-age=0, must-revalidate')
  const tag=res.headers.get('etag')
  assert.ok(tag,name)
  const unchanged=await check('/'+name,{headers:{'If-None-Match':tag}})
  assert.equal(unchanged.status,304,name)
  assert.equal(await unchanged.text(),'')
  const text=await res.text()
  assert.ok(text.length>0)
  if(name==='fonts.css'){
    for(const [,path] of text.matchAll(/url\(([^)]+)\)/g)){
      const font=await check('/'+path)
      assert.equal(font.status,200,path)
      assert.equal(font.headers.get('content-type'),'font/woff2')
      assert.equal(font.headers.get('cache-control'),'public, max-age=86400')
    }
  }
}
const invalid=await check('/year',{method:'POST',body:'invalid'})
assert.equal(invalid.status,400)
assert.equal(invalid.headers.get('cache-control'),'no-store')
const startup=await (await check('/app.js')).text()
assert.doesNotMatch(startup,/^import .*['"]\.\/(?:catalogue|picks|discoveries)\.js['"]/m)
assert.match(startup,/import\('\.\/picks\.js'\)/)
for(const path of ['/year/123','/want/123','/server.js','/api.js','/private.html','/shelf.test.js']){
  assert.equal((await check(path)).status,404,path)
}
console.log('Worker routes, fonts and private file exclusions verified.')

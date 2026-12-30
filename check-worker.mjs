import worker from './dist/server/index.js'
import assert from 'node:assert/strict'
const check=(path,init)=>worker.fetch(new Request('https://example.org'+path,init))
const home=await check('/')
assert.match(await home.text(),/reading wrapped 2026/)
for(const name of ['app.js','books.js','picks.js','catalogue.js','discoveries.js','art.js','style.css','title.svg','favicon.svg','fonts.css']){
  const res=await check('/'+name)
  assert.equal(res.status,200,name)
  const text=await res.text()
  assert.ok(text.length>0)
  if(name==='fonts.css'){
    for(const [,path] of text.matchAll(/url\(([^)]+)\)/g)){
      const font=await check('/'+path)
      assert.equal(font.status,200,path)
      assert.equal(font.headers.get('content-type'),'font/woff2')
    }
  }
}
assert.equal((await check('/year',{method:'POST',body:'invalid'})).status,400)
for(const path of ['/year/123','/want/123','/server.js','/api.js','/private.html','/shelf.test.js']){
  assert.equal((await check(path)).status,404,path)
}
console.log('Worker routes, fonts and private file exclusions verified.')

import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { readYear } from './goodreads.js'

const types = {html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2',txt:'text/plain'}
const port = Number(process.env.PORT || 4326)
const host = process.env.HOST || '127.0.0.1'
async function get(url) {
  const response = await fetch(url,{signal:AbortSignal.timeout(10000),redirect:'error'})
  if(response.status!==200) throw Error('Unavailable')
  return response
}
createServer(async (req,res)=>{
  const url = new URL(req.url,'http://localhost')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
  res.setHeader('Cache-Control','no-store')
  function send(status,type,data) {
    res.writeHead(status,{'Content-Type':type})
    res.end(data)
  }
  if (req.method!=='GET') return send(405,'text/plain','GET only')
  const path = url.pathname
  const id = path.match(/^\/year\/(\d{1,15})$/)?.[1]
  if(id){
    try{
      const result = await get('https://www.goodreads.com/user/year_in_books/2026/'+id)
      return send(200,'application/json',JSON.stringify(readYear(await result.text())))
    } catch {
      return send(422,'application/json',JSON.stringify({error:'We couldn’t read a complete public 2026 Year in Books. Check the link or upload your Goodreads CSV.'}))
    }
  }
  try{
    if(/^\/cover\/\d+[a-z]?\/\d+[\w.]*\.jpg$/i.test(path)) {
      const cover = await get('https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/'+path.slice(7))
      return send(200,'image/jpeg',Buffer.from(await cover.arrayBuffer()))
    }
    const file = path==='/'?'index.html':path.slice(1)
    const type = types[file.split('.').at(-1)]
    if (type && /^(?:fonts\/)?[\w-]+\.[a-z0-9]+$/.test(file)) {
      return send(200,type,await readFile(new URL('./public/'+file,import.meta.url)))
    }
  } catch {}
  send(404,'text/plain','Not found')
}).listen(port,host,()=>console.log('Reading Wrapped at http://'+host+':'+port))

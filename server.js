import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {Readable} from 'node:stream'
import {fetchText,serve} from './api.js'

const port=Number(process.env.PORT||4326)
const host=process.env.HOST||'127.0.0.1'
const runFile=promisify(execFile)
async function publicBook(url){
  try{
    const {stdout}=await runFile('curl',['-q','--silent','--fail','--max-time','7',url],{maxBuffer:4*1024*1024,timeout:8000})
    return stdout
  }catch(error){
    if(error.code!=='ENOENT')throw error
    return fetchText(url)
  }
}
const asset=file=>readFile(new URL('./public/'+file,import.meta.url))
createServer(async(req,res)=>{
  const abort=new AbortController()
  res.on('close',()=>abort.abort())
  try{
    const request=new Request(new URL(req.url,'http://localhost'),{
      method:req.method,headers:req.headers,signal:abort.signal,
      body:req.method==='POST'?Readable.toWeb(req):undefined,duplex:'half'
    })
    const response=await serve(request,asset,publicBook)
    res.writeHead(response.status,Object.fromEntries(response.headers))
    if(!response.body)return res.end()
    Readable.fromWeb(response.body).on('error',()=>res.destroy()).pipe(res)
  }catch{res.writeHead(400).end()}
}).listen(port,host,()=>console.log('Reading Wrapped at http://'+host+':'+port))

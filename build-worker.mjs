// Package only the release assets and shared request handler, without Node dependencies.
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
const files=['index.html','app.js','art.js','books.js','picks.js','catalogue.js','discoveries.js','style.css','fonts.css','favicon.svg','title.svg']
for(const file of await readdir('public/fonts')){
  if(/\.(woff2|txt)$/.test(file))files.push('fonts/'+file)
}
const assets={}
for(const file of files)assets[file]=(await readFile('public/'+file)).toString('base64')
const source=[]
for(const file of ['public/books.js','goodreads.js','public/picks.js','api.js']){
  // The server extracts subjects. Ranking and catalogue data stay client-side.
  let code=await readFile(file,'utf8')
  if(file==='public/books.js')code=code.split('export function annualKey')[0]
  if(file==='public/picks.js')code=code.split('const originals=')[0]
  source.push(code.replace(/^import .*$/gm,'').replace(/^export /gm,''))
}
source.push('const assets='+JSON.stringify(assets))
source.push('const decoded=new Map();function asset(file){if(!Object.hasOwn(assets,file))return;if(decoded.has(file))return decoded.get(file);const raw=atob(assets[file]),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);decoded.set(file,bytes);return bytes}')
source.push('export default {fetch(request){return serve(request,asset)}}')
await mkdir('dist/server',{recursive:true})
await writeFile('dist/server/index.js',source.join('\n'))

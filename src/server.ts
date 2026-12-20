import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {code,token,sessions,cookie,guestFor} from './store'
import {GET,POST} from './shop'
const host='127.0.0.1:8787',base='http://'+host
const types={'.js':'text/javascript','.html':'text/html','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css','.ttf':'font/ttf','.pdf':'application/pdf','.txt':'text/plain'}
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'")
 const end=(status:number,msg:string)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify({error:msg}))}
 try{
 if(req.headers.host!==host||!req.url?.startsWith('/')||req.url.startsWith('//'))return end(403,'Use the local address.')
 const url=new URL(base+req.url),path=url.pathname,post=req.method==='POST'
 if(req.method!=='GET'&&!post)return end(405,'Invalid method')
 if(post&&(req.headers.origin!==base||req.headers['x-turbo']!=='1'))return end(403,'Invalid request')
 if(path!=='/api/shop'&&path!=='/access'){
 const file=path==='/'?'/index.html':path
 if(post||!/^\/(deck\/)?[a-zA-Z0-9_.-]+$/.test(file)||!Object.hasOwn(types,extname(file)))return end(404,'Missing')
 const bytes=await readFile('public'+file)
 res.setHeader('Content-Type',types[extname(file)]);res.end(bytes);return
 }
 const parts=[];let size=0
 for await(const chunk of req){size+=chunk.length;if(size>3300000)return end(413,'Upload an image up to 3 MB.');parts.push(chunk)}
 const body=Buffer.concat(parts)
 const r=new Request(url,{method:req.method,headers:req.headers,body:post?body:undefined})
 const set=(key:string,value:string,age:number)=>res.setHeader('Set-Cookie',key+'='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age)
 if(path==='/access'){
 if(!post)return end(405,'POST only')
 const input=body.toString().trim()
 if(input&&input!==code)return end(403,'Invalid owner code')
 sessions.delete(cookie(r,'ts_admin')||'')
 const id=token()
 if(input)sessions.set(id,Date.now()+1800000)
 set('ts_admin',id,input?1800:0);res.end('{}');return
 }
 if(!/^[a-f0-9]{64}$/.test(guestFor(r)||'')){
 if(post)return end(403,'Reload the shop and enable cookies.')
 const id=token();set('ts_guest',id,2592000);r.headers.set('cookie','ts_guest='+id+'; '+(r.headers.get('cookie')||''))
 }
 const result=await (post?POST(r):GET(r))
 result.headers.forEach((v,k)=>res.setHeader(k,v))
 res.statusCode=result.status;res.end(Buffer.from(await result.arrayBuffer()))
 }catch(e){end(e.code==='ENOENT'?404:400,'Check the details or reload the shop.')}
})
server.listen(8787,'127.0.0.1',()=>console.log('Shop     '+base+'\nOwner    '+base+'/#Orders\nPrivate owner code    '+code+'\nKeep this window open. Press Ctrl+C to stop.'))

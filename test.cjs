const {spawn}=require('node:child_process'),assert=require('node:assert/strict'),fs=require('node:fs')
const dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'turbo-'))
fs.copyFileSync('receiver.jpg',dir+'/receiver.jpg')
const child=spawn(process.execPath,[process.cwd()+'/server.cjs'],{cwd:dir,env:{...process.env,NODE_PATH:''}})
child.stderr.on('data',x=>console.error(String(x).slice(-450)))
const origin='http://127.0.0.1:8787'
let guest='',admin=''
async function call(path,body,cookie=guest,status=200){
 const r=await fetch(origin+path,{method:body===undefined?'GET':'POST',body,headers:{origin,cookie,'x-turbo':'1'}})
 const c=r.headers.get('set-cookie')?.split(';')[0]
 if(c?.startsWith('ts_guest')&&!guest)guest=c
 if(c?.startsWith('ts_admin'))admin=guest+'; '+c
 const x=await r.json();assert.equal(r.status,status,x.error);return x
}
const list='/api/shop?list=1'
function post(action,data,cookie,status,photo){
 const f=new FormData();f.set('action',action);f.set('data',JSON.stringify(data))
 if(photo)f.set('photo',new Blob([fs.readFileSync('receiver.jpg')]),'test.jpg')
 return call('/api/shop',f,cookie,status)
}
child.stdout.once('data',async out=>{
 try{
 const x=await call(list);assert(!x.admin&&!x.config.open)
 await call('/access','wrong',guest,403)
 await call('/access',String(out).match(/code +([0-9a-f]+)/)[1])
 const owner=await call(list,undefined,admin);assert(owner.admin)
 const cfg={...owner.config,open:true}
 await post('settings',cfg,admin)
 await post('catalog',{},guest,403)
 await post('catalog',{catalog:{player0:{standard:29,custom:40,colour:0}},ranks:{0:'Rare'}},admin)
 const data={grade:'5',division:'B',items:[{id:0,style:0,qty:1}],total:29,payee:cfg.payee,upi:cfg.upi}
 await post('buy',data,guest,400)
 const {id}=await post('buy',data,guest,200,true)
 assert.equal((await call(list)).records.length,1)
 assert.equal((await call(list,undefined,'')).records.length,0)
 const path='/api/shop?proof='+id
 await call(path,undefined,guest,403)
 assert.equal((await fetch(origin+path,{headers:{cookie:admin}})).status,200)
 await post('status',{id,status:'Confirmed'},admin)
 await call(path,undefined,admin,404)
 await post('contact',{message:'Card enquiry',email:'parent@example.org'},guest)
 await call('/access','',admin)
 assert(!(await call(list,undefined,admin)).admin)
 console.log('PASS')
 }finally{child.kill()}
})
child.on('exit',()=>fs.rmSync(dir,{recursive:true,force:true}))

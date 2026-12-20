import {unit,rarity,type Catalog,type Rarities} from './catalog'
import {db,adminFor,guestFor,receiver} from './store'

import {z} from 'zod'

export const dynamic='force-dynamic'
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=(error:string,status=400)=>reply({error},status)
const settings=z.object({qr:z.string().max(750000).regex(/^(data:image\/(?:png|gif|jpeg);base64,[A-Za-z0-9+\/=]+)?$/),upi:z.string().trim().regex(/^([\w.-]{2,120}@[a-zA-Z0-9.-]{2,64})?$/),payee:z.string().trim().max(65),contact:z.union([z.literal(''),z.string().email().max(150)]),pickup:z.string().trim().min(4).max(220),open:z.boolean()})
const amount=z.number().int().min(1).max(99999)
const rarityValue=z.enum(['Normal','Rare','Ultra rare','Legendary'])
const rarityMap=z.record(z.string().regex(/^(?:[0-9]|[1-9][0-9]|1[0-4][0-9])$/),rarityValue)
const prices=z.record(z.string().regex(/^(all|Normal|Rare|Ultra rare|Legendary|player(?:[0-9]|[1-9][0-9]|1[0-4][0-9]))$/),z.object({standard:amount,custom:amount,colour:z.number().int().min(0).max(3)}).strict())
const defaults={qr:'',upi:'',payee:'',contact:'',pickup:'Collect at school. Sharvil Joharapurkar will deliver to your grade and division. Show your order code at handover.',open:false}
function context(req:Request){
 const user={userId:guestFor(req)},admin=adminFor(req)
 const get=(id:string)=>{const row=db.prepare('SELECT body FROM shop WHERE id=?').get(id);return row?JSON.parse(row.body):null}
 const config=get('settings')??{...defaults,qr:receiver,payee:'Shweta Helwade',upi:'shweta.helwade@okicici'}
 return {user,admin,config,db,catalog:get('catalog')??{},ranks:get('rarities')??{}}
}
export async function GET(req:Request){
 const {user,admin,config,db,catalog,ranks}=context(req)
 const url=new URL(req.url),proof=url.searchParams.get('proof')
 if(proof){
  if(!admin||!/^TS-[0-9A-F]{12}$/.test(proof))return fail('Private',403)
  const file=db.prepare('SELECT image,type FROM shop WHERE id=?').get(proof)
  if(!file?.image)return fail('No proof file',404)
  return new Response(file.image,{headers:{'Content-Type':file.type||'application/octet-stream','Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}})
 }
 let records:any[]=[]
 if(user && url.searchParams.has('list')){
 const columns=admin?'id,body,status,created,reference':'id,body,status,created'
 const recordsQuery=db.prepare("SELECT "+columns+" FROM shop WHERE id NOT IN ('settings','catalog','rarities')"+(admin?'':' AND owner=?')+" ORDER BY created DESC")
 records=recordsQuery.all(...(admin?[]:[user.userId])).map((r:any)=>({...r,body:JSON.parse(r.body)}))
 }
 return reply({admin,catalog,ranks,config:admin||(user&&config.open)?config:{...config,qr:'',upi:'',payee:''},records})
}
const lines=z.array(z.object({id:z.number().int().min(0).max(149),style:z.number().int().min(0).max(3),tier:rarityValue.optional(),qty:z.number().int().min(1).max(50)})).min(1).max(150)
export async function POST(req:Request){
 if(req.headers.get('x-turbo')!=='1'||(req.headers.get('origin')&&new URL(req.url).origin!==req.headers.get('origin')))return fail('Invalid request',403)
 if(Number(req.headers.get('content-length'))>3300000)return fail('Use an image under 3 MB.')
 const {user,admin,config,db,catalog,ranks}=context(req)

 const f=await req.formData(),action=f.get('action')
 const data=JSON.parse(String(f.get('data')||'{}'))
 const now=new Date().toISOString()
 if(action==='catalog'){
  if(!admin)return fail('Only the shop owner can change prices, colours and rarity.',403)
  const v=prices.safeParse(data.catalog??data)
  const tiers=rarityMap.safeParse(data.ranks??ranks)
  if(!tiers.success)return fail('Check the selected player and rarity.')
  if(!v.success)return fail('Check the prices and colour choices.')
  db.prepare("INSERT OR REPLACE INTO shop(id,owner,body,status,created) VALUES('catalog',?,?,'config',?),('rarities',?,?,'config',?)").run(user.userId,JSON.stringify(v.data),now,user.userId,JSON.stringify(tiers.data),now)
 return reply({ok:true})
 }
 if(admin && action==='settings'){
  const v=settings.safeParse(data)
  if(!v.success||(v.data.open&&(!v.data.qr&&!v.data.upi||!v.data.payee)))return fail('Check the UPI ID, payee, email and pickup instructions.')
  await db.prepare("INSERT OR REPLACE INTO shop(id,owner,body,status,created) VALUES('settings',?,?,'config',?)").run(user.userId,JSON.stringify(v.data),now)
  return reply({ok:true})
 }
 if(admin&&action==='status'){
  const before:any={'Confirmed':'Pending review','Declined':'Pending review','Collected':'Confirmed','Answered':'Question'}
  if(!Object.hasOwn(before,data.status))return fail('Invalid status')
  const r=await db.prepare('UPDATE shop SET status=?,image=NULL WHERE id=? AND status=?').run(data.status,data.id,before[data.status])
  if(!r.changes)return fail('Refresh this order before updating.')

  return reply({ok:true})
 }
 const id='TS-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase()
 if(action==='contact'){
  const email=z.string().email().max(150).safeParse(data.email)
  if(!email.success)return fail('Enter a reply email.')
  const msg=z.string().trim().min(4).max(700).safeParse(data.message)
  if(!msg.success)return fail('Enter a question.')
  await db.prepare("INSERT INTO shop(id,owner,body,status,created) VALUES(?,?,?,'Question',?)").run(id,user.userId,JSON.stringify({message:msg.data,email:email.data}),now)
  return reply({id})
 }
 if(action!=='buy'||!config.open||(!config.upi&&!config.qr)||config.upi!==data.upi||config.payee!==data.payee)return fail('Checkout unavailable. Refresh before paying.')
 const place=z.object({grade:z.string().regex(/^(KG|[1-9]|1[0-2])$/),division:z.string().trim().regex(/^[a-zA-Z0-9 -]{1,12}$/)}).safeParse(data)
 if(!place.success)return fail('Add your grade and division.')
 const items=lines.safeParse(data.items)
 if(!items.success)return fail('Check your cart.')
 if(items.data.some(x=>x.tier!==undefined && x.tier!==rarity(ranks,x.id)))return fail('A card rarity changed. Refresh your cart. If already paid, contact the stall team.')
 const priced=items.data.map(x=>({...x,tier:rarity(ranks,x.id),unitPrice:unit(catalog,x.id,x.style,ranks)}))
 const total=priced.reduce((s,x)=>s+x.qty*x.unitPrice,0)
 if(data.total!==total)return fail('Prices changed. Refresh your cart. If you already paid, contact the stall team before paying again.')
 const ref=String(f.get('ref')||'').trim().toUpperCase()
 const photo=f.get('photo')
 if(ref&&!/^[A-Z0-9]{10,35}$/.test(ref))return fail('Use a 10–35 character transaction ID.')
 if(!(photo instanceof File)||!photo.size)return fail('Upload your payment screenshot to submit the order.')
  if(photo.size>3000000||photo.size<16)return fail('Use a JPG or PNG under 3 MB.')
  const bytes=new Uint8Array(await photo.arrayBuffer())
  const type=bytes[0]===255&&bytes[1]===216&&bytes[2]===255?'image/jpeg':bytes.slice(0,8).join()==='137,80,78,71,13,10,26,10'?'image/png':''
  if(!type)return fail('Use a JPG or PNG.')
 try{
 await db.prepare("INSERT INTO shop(id,owner,body,status,created,reference,image,type) VALUES(?,?,?,'Pending review',?,?,?,?)").run(id,user.userId,JSON.stringify({...place.data,items:priced,total,photo:true}),now,ref||null,bytes,type)
 }catch(e){return fail('Could not save. Check for a duplicate transaction ID or contact the stall. Do not pay again.')}
 return reply({id})
}

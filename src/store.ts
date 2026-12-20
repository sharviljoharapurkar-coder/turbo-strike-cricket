import {DatabaseSync} from 'node:sqlite'
import {readFileSync,mkdirSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
process.umask(0o077)
mkdirSync('private',{recursive:true})
export const db=new DatabaseSync('private/shop.sqlite')
db.exec("PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS shop(id TEXT PRIMARY KEY,owner TEXT,body TEXT,status TEXT,created TEXT,reference TEXT UNIQUE,image BLOB,type TEXT)")
export const receiver='data:image/jpeg;base64,'+readFileSync('receiver.jpg').toString('base64')
export const token=()=>randomBytes(32).toString('hex')
export const code=randomBytes(12).toString('hex')
export const cookie=(r:Request,name:string)=>r.headers.get('cookie')?.split(/; */).find(s=>s.startsWith(name+'='))?.slice(name.length+1)
export const guestFor=(r:Request)=>cookie(r,'ts_guest')
export const sessions=new Map<string,number>()
export const adminFor=(r:Request)=>(sessions.get(cookie(r,'ts_admin')||'')||0)>Date.now()

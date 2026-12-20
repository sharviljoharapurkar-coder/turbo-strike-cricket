'use client'
import React,{useState as state,useEffect as effect} from 'react'
import {Dices,Grid3X3,Gamepad2,Layers,ShoppingBag,Search,Menu,X,Plus,Minus,RotateCw,Sparkles,Check,Trophy,SlidersHorizontal,ChevronDown,ChevronRight,ChevronLeft,Trash2,Zap,Mail,Package,ShieldCheck} from 'lucide-react'
import qr from 'qrcode-generator'
import players from './players.json'
const styles=['Original','Cherry Rush','Lime Blast','Ice Storm'],colors=['#ffcd43','#ff5298','#baff33','#72c6ff']
const links=['Shop','Card Studio','Games','Cricket Zone','About Us','Contact Us']
const url=(i:number,s=0)=>'/deck/'+i+'-'+s+'.webp'
import PriceEditor from './PriceEditor'
import Artwork from './Artwork'
import {unit,rule,rarity,type Catalog} from './catalog'
type Line={id:number,style:number,qty:number,unitPrice?:number,tier?:string}
import {questions,size,key as quizKey,answer,next,restore,startQuiz,type Game} from './quiz'
function Logo(){return <a href="#Shop" className="logo"><span className="ball"/><span>TURBO<span>STRIKE</span></span></a>}
const games=[
 {name:'Sixes & Wickets',icon:Dices,play:'Roll the dice to score runs or lose a wicket. Take turns batting and see who can chase the target.',custom:'Choose two team names and the number of overs.'},
 {name:'Match Day Bingo',icon:Grid3X3,play:'Watch a match and tick off big moments, from a diving catch to a free hit. The first full row wins.',custom:'Pick a team theme and the number of bingo sheets.'},
 {name:'Cricket Pairs',icon:Layers,play:'Turn over two cards at a time. Find a matching pair to keep it and take another turn.',custom:'Choose your favourite players and a set of 6 or 12 pairs.'}
]
function Games(){
 return <section className="games">
 <div className="gamesTop"><div className="eyebrow"><Gamepad2/> COMING SOON</div>
 <h2>Made-to-order <em>cricket games</em></h2>
 <p>Pick a game for your friends, class or family. These ideas are still in the works. Orders aren’t open yet.</p></div>
 <div className="gameList">{games.map(({name,icon:Icon,play,custom})=><article key={name}><Icon size={38}/><h3>{name}</h3><p>{play}</p><p><b>Make it yours</b><br/>{custom}</p></article>)}</div>
 <div className="between"><strong>Which game should we make first?</strong><a className="btn" href="#Contact Us">Suggest a game</a></div>
 </section>
}
function Quiz(){
 const [g,set]=state<Game|null>(null)
 effect(()=>{
   try {set(restore(localStorage.getItem(quizKey)))} catch {set(startQuiz())}
 },[])
 effect(()=>{if(g)try{localStorage.setItem(quizKey,JSON.stringify(g))}catch{}},[g])
 if(!g)return <div className="box">Preparing the pitch…</div>
 const n=g.answers.length, total=g.deck.length
 const pos=n-Number(g.feedback)
 const score=g.answers.filter(i=>i===0).length
 const overScore=g.answers.slice(Math.floor((g.breakTime?n-1:pos)/size)*size).filter(i=>i===0).length
 if(g.breakTime)return <div className="box"><Trophy size={48}/>
   <h2>Over {n/size} of {total/size} · {overScore}/{size}</h2>
   <p>{n===total?'Final score':'Series score'} · {score} correct from {n} balls</p>
   <button className="btn" onClick={()=>set(next(g))}>{n===total?'Play new series':'Next over'}</button>
 </div>
 const q=questions[g.deck[pos]],pick=g.answers[pos]
 return <div className="box quiz">
   <b>Over {Math.floor(pos/size)+1} of {total/size} · Ball {pos%size+1} of {size} · Score {overScore}/{size}</b>
   <p>{q.cat} · Question {pos+1} of {total}</p>
   <h3>{q.prompt}</h3>
   {g.choices[pos].map(i=><button key={i} disabled={g.feedback} className={!g.feedback?'':i===0?'yes':i===pick?'no':''} onClick={()=>set(answer(g,i))}>{q.options[i]} {g.feedback&&i===0?'✓':''}</button>)}
   {g.feedback&&<><p role="status"><strong>{pick===0?'Spot on!':'Good try!'}</strong> {q.fact}</p>
   <button className="btn" onClick={()=>set(next(g))}>{n%size===0?'See score':'Next ball'}</button></>}
 </div>
}
function PayCode({link}:{link:string}){const code=qr(0,'M');code.addData(link);code.make();return <img className="qr" alt="Scan with a UPI app" src={code.createDataURL(6,24)}/>}
export default function Page(){
 const [page,P]=state('Shop'),[menu,M]=state(false),[bag,B]=state<Line[]>([]),[ready,R]=state(false),[shop,H]=state<any>({config:{},records:[]}),[search,F]=state(''),[team,T]=state('All teams'),[tier,Y]=state('All cards'),[limit,L]=state(12),[id,I]=state(7),[style,V]=state(0),[back,K]=state(false),[qty,N]=state(1),[msg,G]=state(''),[busy,W]=state(false),[ref,U]=state(''),[pic,D]=state<File>(),[receipt,O]=state(''),[demo,E]=state(false),[slide,Z]=state(0),[sort,J]=state('Featured')
 const catalog:Catalog=shop.catalog??{}
 const ranks=shop.ranks??{}
 const rank=(i:number)=>rarity(ranks,i)
 const standard=(i:number)=>rule(catalog,i,ranks).colour
 const price=(i:number,k:number)=>unit(catalog,i,k,ranks)
 const config=shop.config,admin=shop.admin
 async function refresh(){try{const r=await fetch('/api/shop?list=1',{cache:'no-store'});if(!r.ok)throw 0;H(await r.json())}catch{G('Shop services are temporarily unavailable. Please reload.')}}
 effect(()=>{try{B(JSON.parse(localStorage.getItem('ts-bag')||'[]'))}catch{}R(true)
 function nav(){let p=decodeURIComponent(location.hash.slice(1))||'Shop';P(p);M(false);G('');window.scrollTo(0,0);if(['Orders','Checkout','Management','Shop','Bag'].includes(p))refresh()}
 nav();refresh();window.addEventListener('hashchange',nav);return()=>window.removeEventListener('hashchange',nav)},[])
 effect(()=>{if(ready)localStorage.setItem('ts-bag',JSON.stringify(bag))},[ready,bag])
 function studio(i:number,s=standard(i)){I(i);V(s);K(false);N(1);location.hash='Card Studio'}
 function add(i:number,s=standard(i),n=1){const c=bag.find(x=>x.id===i&&x.style===s);B(c?bag.map(x=>x===c?{...x,qty:Math.min(50,x.qty+n)}:x):[...bag,{id:i,style:s,qty:n}]);location.hash='Bag'}
 function change(x:Line,n:number){B(bag.map(y=>x===y?{...y,qty:Math.min(50,n)}:y).filter(y=>y.qty))}
 const count=bag.reduce((s,x)=>s+x.qty,0),total=bag.reduce((s,x)=>s+x.qty*price(x.id,x.style),0)
 const p=players[id],featured=[7,18,15,1,6,8,16,10,27,32,9,4],pool=Array.from(players.keys()).sort((a,b)=>(featured.includes(a)?featured.indexOf(a):a+20)-(featured.includes(b)?featured.indexOf(b):b+20))
 const filtered=pool.filter(i=>{let a=players[i];return (a.name+' '+a.title+' '+a.team+' '+a.role).toLowerCase().includes(search.toLowerCase().trim())&&(tier==='All cards'||tier===rank(i))&&(team==='All teams'||team===a.team)})
 if(sort==='Highest MVP')filtered.sort((a,b)=>players[b].mvp-players[a].mvp)
 if(sort==='Name A–Z')filtered.sort((a,b)=>players[a].name.localeCompare(players[b].name))
 async function send(action:string,data:any){
 W(true);G('');try{
 const body=new FormData();body.set('action',action);body.set('data',JSON.stringify(data));if(action==='buy'){body.set('ref',ref);if(pic)body.set('photo',pic)}
 const res=await fetch('/api/shop',{method:'POST',headers:{'x-turbo':'1'},body}),x:any=await res.json()
 if(!res.ok){G(x.error||'Please check the details.');return}
 if(action==='buy'){O(x.id);B([]);D(undefined);U('');location.hash='Receipt'}
 else G(action==='catalog'?'Prices, colours and rarity saved.':action==='contact'?'Message sent. Check your email for a reply.':action==='settings'?'Shop settings saved.':'Order updated.')
 await refresh()
 }catch{G('Could not confirm submission. Check Orders before retrying.')}finally{W(false)}}
 async function access(code:string){
 const r=await fetch('/access',{method:'POST',headers:{'x-turbo':'1'},body:code})
 if(!r.ok){G('Check the owner code in the server window.');return}
 location.replace('/#Orders');location.reload()
 }
 const pay='upi://pay?pa='+encodeURIComponent(config.upi)+'&pn='+encodeURIComponent(config.payee)+'&am='+total.toFixed(2)+'&cu=INR&tn='+encodeURIComponent('Turbo Strike cards')
 const go=()=>document.getElementById('collection')?.scrollIntoView({behavior:'smooth'})
 const stage=[[6,7,18],[8,15,10],[4,1,16]][slide]
 const amount=(n:number,set:(v:number)=>void)=><div className="qty"><button aria-label="Decrease" disabled={n<=1} onClick={()=>set(n-1)}><Minus/></button>{n}<button aria-label="Increase" disabled={n>=50} onClick={()=>set(n+1)}><Plus/></button></div>
 return <><header><div className="wrap bar"><Logo/><nav className={menu?'open':''}>{links.map(l=><a key={l} className={page===l?'active':''} onClick={()=>{if(l==='Card Studio'){V(standard(id));K(false);N(1)}M(false)}} href={'#'+l}>{l}</a>)}<a className="mobile" href="#Orders">{admin?'Stall dashboard':'My orders'}</a></nav><a href="#Bag" className="bag"><ShoppingBag size={19}/>Cart <b>{count}</b></a><button className="mobile" aria-label="Toggle menu" onClick={()=>M(!menu)}>{menu?<X/>:<Menu/>}</button></div></header>
 {page==='Shop'?<>
 <section className="hero"><div className="wrap heroIn">
 <div className="intro"><div className="eyebrow"><i/> SERIES 01 &nbsp; / &nbsp; CRICKET TRADING CARDS</div>
 <h1>COLLECT THE<br/><em>LEGENDS.</em></h1>
 <p>150 cricket stars. Four rarity tiers. Pick your favourites or create a card of your own.</p>
 <div className="row"><button className="btn" onClick={go}>Shop cards</button><button className="outline" onClick={()=>studio(7,standard(7)===1?2:1)}><Sparkles size={18}/>Design a card</button></div></div>
 <div className="arena"><div className="speed"/><div className="dots"/><div className="fan">{stage.map((i,k)=><button className={'fan'+k} key={i} onClick={()=>studio(i)}><Artwork id={i} style={standard(i)} tier={rank(i)}/></button>)}</div><div className="stars">✦</div><span className="star2">✦</span>
 <div className="switcher"><button aria-label="Previous featured cards" onClick={()=>Z((slide+2)%3)}><ChevronLeft/></button>{[0,1,2].map(k=><button key={k} aria-label={'Set '+(k+1)} className={slide===k?'mark':''} onClick={()=>Z(k)}/>)}<button aria-label="Next featured cards" onClick={()=>Z((slide+1)%3)}><ChevronRight/></button></div></div>
 </div></section>
 <main id="collection" className="wrap collection"><div className="between head"><h2>THE COLLECTION <small>{filtered.length}</small></h2><label className="search"><Search size={20}/><input aria-label="Search players" value={search} onChange={e=>{F(e.target.value);L(12)}} placeholder="Search players…"/></label></div>
 <div className="between filters"><div className="chips">{['All cards','Legendary','Ultra rare','Rare','Normal'].map((t,i)=><button key={t} className={tier===t?'selected':''} onClick={()=>{Y(t);L(12)}}>{i>0&&<i style={{background:['','#ffb627','#bb6cf8','#19addf','#2ac786'][i]}}/>}{t}</button>)}</div>
 <div className="row"><label className="select"><select aria-label="Team" value={team} onChange={e=>T(e.target.value)}>{['All teams',...Array.from(new Set(players.map(a=>a.team))).sort()].map(n=><option key={n}>{n}</option>)}</select><ChevronDown/></label><label className="select"><select aria-label="Sort" value={sort} onChange={e=>J(e.target.value)}><option>Featured</option><option>Highest MVP</option><option>Name A–Z</option></select><ChevronDown/></label></div></div>
 <div className="grid">{filtered.slice(0,limit).map(i=><article key={i}><button className="tile" onClick={()=>studio(i)}><Artwork id={i} style={standard(i)} tier={rank(i)}/></button><div className="between product"><button onClick={()=>studio(i)}><strong>{players[i].name}</strong><span>₹{price(i,standard(i))}</span></button><button className="plus" aria-label={'Add '+players[i].name} onClick={()=>add(i)}><Plus/></button></div></article>)}</div>
 {limit<filtered.length?<button className="btn dark more" onClick={()=>L(limit+12)}>Load more cards</button>:!filtered.length?<div className="box"><p>No matching cards.</p><button className="btn" onClick={()=>{Y('All cards');T('All teams');F('')}}>Clear filters</button></div>:null}<Games/></main></>:<main className="wrap inner">
 {page==='Games'?<Games/>:page==='Card Studio'?<><h2>Card Studio</h2><div className="split"><div className="canvas">{back?<img src="/back.jpg" alt="Turbo Strike card back"/>:<Artwork id={id} style={style} tier={rank(id)}/>}<button onClick={()=>K(!back)}><RotateCw size={17}/> {back?'See front':'Flip card'}</button></div>
 <div className="box"><h3>{p.name}</h3><p>{p.team} · {p.role} · {p.mvp} MVP · {rank(id)}</p>
 <label>Choose a player<select value={id} onChange={e=>{I(+e.target.value);V(standard(+e.target.value));K(false)}}>{pool.slice().sort((a,b)=>players[a].name.localeCompare(players[b].name)).map(i=><option key={i} value={i}>{players[i].name}</option>)}</select></label>
 <b>Choose a template</b><div className="templates">{styles.map((n,k)=><button key={n} className={style===k?'chosen':''} onClick={()=>{V(k);K(false)}}><i style={{background:colors[k]}}/>{n}{style===k&&<Check size={17}/>}</button>)}</div><p>{styles[standard(id)]} ₹{rule(catalog,id,ranks).standard} · Other colours ₹{rule(catalog,id,ranks).custom}. Made to order on a 63 × 88 mm card with a matching back. Ratings stay the same.</p>
 <div className="row">{amount(qty,N)}<button className="btn dark" onClick={()=>add(id,style,qty)}>Add to cart · ₹{price(id,style)*qty}</button></div></div></div></>:
 page==='Cricket Zone'?<><h2>Cricket Zone</h2><div className="split"><Quiz/><div className="box pitch"><Trophy/><h3>Did you know?</h3><p>A cricket pitch is 22 yards long. That’s just over 20 metres between the two sets of stumps.</p><h3>Try a card battle</h3><p>Shuffle the cards and deal them evenly. Pick batting, bowling or fielding. Reveal one card each. The higher score takes both cards and picks the next stat. Replay ties. Most cards after six rounds wins.</p></div></div></>:
 page==='About Us'?<><h2>About us</h2><div className="split"><div className="box"><h3>From our school stall</h3><p>Turbo Strike is our school entrepreneurship project. We made a set of cricket cards that you can collect, trade and play with friends.</p><p>Our 150-player collection mixes greats of the past with today’s stars. Each card has a nickname, a flag and three skill scores. The ratings are our own game scores, independent of official rankings.</p><a href="/credits.pdf" target="_blank">Player photo credits and sources</a><p>Independent fan project. No player or team endorsement is implied.</p><a className="btn" href="#Shop">Browse cards</a></div><div className="canvas"><img alt="Card back" src="/back.jpg"/></div></div></>:
 page==='Contact Us'?<><h2>Contact us</h2><div className="box narrow"><h3>Ask the stall team</h3><p>{config.pickup}</p>{config.contact&&<a href={'mailto:'+config.contact}>{config.contact}</a>}<p>Ask a parent or guardian to send your question. We’ll use your reply email to reply. Please leave out children’s personal information and payment details.</p>{<form onSubmit={e=>{e.preventDefault();send('contact',{email:new FormData(e.currentTarget).get('email'),message:new FormData(e.currentTarget).get('message')})}}><label>Parent’s reply email<input required type="email" name="email"/></label><textarea name="message" aria-label="Question" required minLength={4} maxLength={700} placeholder="Ask a question or suggest a cricket game…"/><button className="btn dark" disabled={busy}>Send question</button></form>}</div></>:
 page==='Bag'||page==='Checkout'?<><h2>{page==='Bag'?'Your cart':'Checkout'}</h2>{!bag.length?<div className="box"><p>Your cart is empty.</p><a className="btn" href="#Shop">Shop cards</a></div>:<div className="split"><div className="box"><h3>{count} {count===1?'card':'cards'}</h3>
 {bag.map(x=><div key={x.id+'-'+x.style} className="line"><Artwork id={x.id} style={x.style} tier={rank(x.id)}/><div><strong>{players[x.id].name}</strong><p>{rank(x.id)} · {styles[x.style]} · ₹{price(x.id,x.style)} each</p>{page==='Bag'?amount(x.qty,n=>change(x,n)):'× '+x.qty}</div><strong>₹{price(x.id,x.style)*x.qty}</strong>{page==='Bag'&&<button aria-label="Remove" onClick={()=>change(x,0)}><Trash2 size={18}/></button>}</div>)}
 <div className="between"><h3>Total</h3><h3>₹{total}</h3></div><a href={page==='Bag'?'#Shop':'#Bag'}>{page==='Bag'?'Keep shopping':'Edit cart'}</a></div>
 <div className="box"><Package/><h3>School delivery</h3><p>{config.pickup}</p>
 {page==='Bag'?<a className="btn dark" href="#Checkout">Checkout · ₹{total}</a>:<form onSubmit={async e=>{e.preventDefault();let f=new FormData(e.currentTarget);if(!config.open){E(true);return}if(!pic){G('Upload your payment screenshot to submit the order.');return}if(pic.size>3000000){G('Choose a JPG or PNG up to 3 MB.');return}await send('buy',{grade:f.get('grade'),division:f.get('division'),items:bag.map(x=>({...x,tier:rank(x.id)})),total,upi:config.upi,payee:config.payee})}}>
 <div className="row"><label>Grade<select name="grade" required defaultValue=""><option disabled value="">Select</option>{['KG',...Array.from({length:12},(_,k)=>k+1)].map(n=><option key={n}>{n}</option>)}</select></label><label>Division<input name="division" placeholder="e.g. A" required maxLength={12} pattern="[A-Za-z0-9 \-]{1,12}"/></label></div>
 <h3>UPI payment · ₹{total}</h3>
 {!config.open?<p className="notice">Preview only. The stall team has paused payments and orders. Do not pay or enter real payment details.</p> :<><p>Ask a parent to scan the QR code. {config.qr?<>Enter <b>₹{total}</b> in the UPI app. </>:null}Check that the recipient is <b>{config.payee}</b> and the amount is <b>₹{total}</b> before paying.</p>{config.qr?<img className="qr" src={config.qr} alt="Scan this UPI QR code"/>:<><PayCode link={pay}/><a href={pay}>Pay using a UPI app</a></>}{config.qr&&<a download="Turbo-Strike-UPI" href={config.qr}>Save QR for your UPI app</a>}<p>Already paid? Upload your payment screenshot below. We confirm your order after checking the payment.</p></>}
 {<><label>Transaction ID (optional)<input value={ref} maxLength={35} placeholder={config.open?'UPI transaction ID':'Sample ID only'} onChange={e=>U(e.target.value)}/></label><label>Payment screenshot (required)<input required={config.open} type="file" accept="image/jpeg,image/png" disabled={!config.open} onChange={e=>D(e.target.files?.[0])}/></label><p>PNG or JPG up to 3 MB. Crop out balances and unrelated transactions. Never share a PIN or OTP. Screenshots are removed after review.</p>
 <button disabled={busy} className="btn dark">{config.open?'Submit for review':'Preview order'}</button>{demo&&!config.open&&<p className="notice">Preview · {count} cards for ₹{total}. No payment or order was sent.</p>}</>}
 </form>}</div></div>}</>:
 page==='Receipt'?<div className="box narrow"><Check/><h2>Order submitted</h2><h3>{receipt}</h3><p>Payment is pending review. Once confirmed, Sharvil will deliver to your class. Save the order code.</p><a href="#Orders">Track your order</a></div>:
 page==='Management'||page==='Orders'?<><h2>{admin?'Stall dashboard':'My orders'}</h2>
 {admin&&<PriceEditor key={JSON.stringify([catalog,ranks])} catalog={catalog} ranks={ranks} busy={busy} save={data=>send('catalog',data)}/>}
 {admin&&<details className="box"><summary>Shop settings · {config.open?'Open':'Closed'}</summary><Settings config={config} busy={busy} save={(x:any)=>send('settings',x)}/></details>}
 {admin?<button className="btn" onClick={()=>access('')}>Lock dashboard</button>:<><p>Orders are linked to this browser. Keep your order code.</p><details className="box"><summary>Owner access</summary><form onSubmit={e=>{e.preventDefault();access(String(new FormData(e.currentTarget).get('code')))}}><label>Owner code from the server window<input name="code" type="password" autoComplete="off" required/></label><button className="btn">Unlock dashboard</button></form></details></>}
 {<><button className="btn dark" onClick={refresh}>Refresh</button>{!shop.records.length&&<p>No orders or messages yet.</p>}
 {shop.records.map(({id,body:b,status,created,reference}:any)=><div className="box record" key={id}><b>{id} · {status}</b><p>{new Date(created).toLocaleString('en-IN')}</p>
 {b.message?<><p>{b.message}</p>{admin&&<a href={'mailto:'+b.email}>Reply by email</a>}</>:<><h3>₹{b.total} · Grade {b.grade} / {b.division}</h3>{b.items.map((x:Line,k:number)=><div className="line" key={k}><Artwork id={x.id} style={x.style} tier={x.tier??players[x.id].tier}/><div>{players[x.id].name} · {x.tier??players[x.id].tier} · {styles[x.style]} × {x.qty}{x.unitPrice?' · ₹'+x.unitPrice+' each':''}{admin&&<div><Artwork id={x.id} style={x.style} tier={x.tier??players[x.id].tier} view/></div>}</div></div>)}{admin&&reference&&<p>Transaction ID · {reference}</p>}{admin&&b.photo&&status==='Pending review'&&<a href={'/api/shop?proof='+id} target="_blank">View proof privately</a>}</>}
 {admin&&<div className="row">{(status==='Pending review'?['Confirmed','Declined']:status==='Confirmed'?['Collected']:status==='Question'?['Answered']:[]).map(n=><button className="btn dark" key={n} disabled={busy} onClick={()=>{if(confirm(n==='Confirmed'?'Have you verified the amount and unique payment in your bank account?':'Mark as '+n+'?'))send('status',{id,status:n})}}>{n==='Confirmed'?'Confirm payment':n==='Declined'?'Decline':'Mark '+n.toLowerCase()}</button>)}</div>}</div>)}</>}</>:<a href="#Shop">Return to shop</a>}
 {msg&&<div className="notice toast" role="status">{msg}<button aria-label="Dismiss" onClick={()=>G('')}><X size={18}/></button></div>}
 </main>}
 <footer><div className="wrap between"><Logo/><span>School entrepreneurship project · Pune</span><a href="#Orders">{admin?'Stall dashboard':'My orders'}</a><a href="#Contact Us">Contact us</a><a href="/credits.pdf" target="_blank">Photo credits</a></div></footer></>
}
function Settings({config,busy,save}:any){
 const [image,set]=state(config.qr),[error,err]=state('')
 async function choose(file?:File){
 if(!file)return
 try{const im=await createImageBitmap(file);const canvas=document.createElement('canvas'),k=Math.min(1,900/Math.max(im.width,im.height));canvas.width=im.width*k;canvas.height=im.height*k;canvas.getContext('2d')!.drawImage(im,0,0,canvas.width,canvas.height);im.close();const src=canvas.toDataURL('image/png');if(src.length>750000)throw 0;set(src);err('')}catch{err('Upload a smaller, tightly cropped QR image.')}}
 return <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);save({...Object.fromEntries(f),qr:image,open:f.has('open')})}}>
 <p>Upload a receiving QR with no fixed amount. Verify it in your UPI app before opening. A QR image takes priority over the optional UPI ID.</p>
 <label>Receiving QR image<input type="file" accept="image/png,image/jpeg" onChange={e=>choose(e.target.files?.[0])}/></label>{error&&<p>{error}</p>}
 {image&&<><img className="qr" src={image} alt="Receiving code"/><button type="button" onClick={()=>set('')}>Remove QR</button></>}
 <label>Payee name<input name="payee" defaultValue={config.payee}/></label><label>UPI ID (optional with image)<input name="upi" defaultValue={config.upi}/></label>
 <label>Public contact email (optional)<input name="contact" type="email" defaultValue={config.contact}/></label><label>School delivery instructions<textarea required name="pickup" defaultValue={config.pickup}/></label>
 <label><input type="checkbox" name="open" defaultChecked={config.open}/> Open orders and accept payments</label><button className="btn dark" disabled={busy}>Save settings</button></form>
}

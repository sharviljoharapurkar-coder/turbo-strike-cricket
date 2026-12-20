import {useState} from 'react'
import PriceList from './PriceList'
import players from './players.json'
import Artwork from "./Artwork"
import {base,rule,rarity,type Rarities,type Catalog,type Rule} from './catalog'
const tiers=Array.from(new Set(players.map(p=>p.tier)))
const names=['Original','Cherry Rush','Lime Blast','Ice Storm']
export default function PriceEditor({catalog,ranks,busy,save}:{catalog:Catalog,ranks:Rarities,busy:boolean,save:(x:{catalog:Catalog,ranks:Rarities})=>void}){
 const [scope,setScope]=useState('list')
 const [id,select]=useState(7)
 const [draft,edit]=useState(catalog)
 const [changes,setRanks]=useState(ranks)
 function changeTier(t:string){
  const next={...changes}
  if(t===players[id].tier)delete next[id]
  else next[id]=t
  setRanks(next)
 }
 const key=scope==='one'?'player'+id:scope
 const current=scope==='one'?rule(draft,id,changes):draft[key]??draft.all??base
 const update=(patch:Partial<Rule>)=>edit({...draft,[key]:{...current,...patch}})
 const preview=scope==='one'?id:players.findIndex((p,i)=>(scope==='all'||rarity(changes,i)===scope)&&!draft['player'+i]&&(scope!=='all'||!draft[rarity(changes,i)]))
 const sample=preview<0?id:preview
 const valid=Object.values(draft).every(r=>[r.standard,r.custom].every(v=>Number.isSafeInteger(v)&&v>0&&v<=99999))
 const dirty=JSON.stringify(changes)!==JSON.stringify(ranks)||JSON.stringify(draft)!==JSON.stringify(catalog)
 return <details className="box" open><summary>Player price list · 150 cards</summary>
 <p>Edit each player separately. Standard is the price of the displayed card. Custom is the price for any other colour. Individual settings take priority over tier and shop defaults.</p>
 <label>Edit mode<select value={scope} onChange={e=>setScope(e.target.value)}><option value="list">All players · separate prices</option><option value="all">Shop default</option>{tiers.map(t=><option key={t} value={t}>{t} cards{draft[t]?' • customised':''}</option>)}<option value="one">Individual player</option></select></label>
 <fieldset className="priceFields" disabled={busy}>
 {scope==='list'?<PriceList {...{catalog,ranks,draft,edit,changes,setRanks}} preview={i=>{select(i);setScope('one')}}/>:<div className="split"><div>

 {scope==='one'&&<label>Player<select value={id} onChange={e=>select(+e.target.value)}>{players.map((p,i)=>({i,name:p.name})).sort((a,b)=>a.name.localeCompare(b.name)).map(({i,name})=><option key={i} value={i}>{name}{draft['player'+i]||changes[i]?' • customised':''}</option>)}</select></label>}
 {scope==='one'&&<><label>Card rarity<select value={rarity(changes,id)} onChange={e=>changeTier(e.target.value)}>{['Normal','Rare','Ultra rare','Legendary'].map((t,j)=><option key={t} value={t}>{t} {'★'.repeat(j+1)}{t===players[id].tier?' (original)':''}</option>)}</select></label>
 <p>{draft[key]?'This player has individual prices and a colour. Remove the override to use tier settings.':'Prices and colour follow the selected tier or shop default.'}</p></>}
 <div className="row">{(['standard','custom'] as const).map(k=><label key={k}>{k==='standard'?'Standard price':'Other colours'} (₹)<input type="number" min="1" max="99999" step="1" value={current[k]||''} onChange={e=>update({[k]:Number(e.target.value)})}/></label>)}</div>
 <b>Standard colour</b><div className="templates">{names.map((n,i)=><button key={n} aria-pressed={current.colour===i} className={current.colour===i?'chosen':''} onClick={()=>update({colour:i})}><i style={{background:['#ffcd43','#ff5298','#baff33','#72c6ff'][i]}}/>{n}</button>)}</div>
 <p>The shop displays the standard colour first. Buyers can still choose any of the other three colours in Card Studio.</p>
 {draft[key]&&<button onClick={()=>{let copy={...draft};delete copy[key];edit(copy)}}>{scope==='all'?'Restore ₹10 / ₹15 and Original':'Remove this override'}</button>}
 </div><div className="canvas"><Artwork id={sample} style={current.colour} tier={scope==='one'||scope==='all'?rarity(changes,sample):scope}/><b>{scope==='one'||scope==='all'?rarity(changes,sample):scope} · {names[current.colour]} · ₹{current.standard}</b></div></div>
 }
 </fieldset>
 {!valid&&<p role="alert">Enter whole rupee amounts between ₹1 and ₹99,999 before saving.</p>}
 <div className="row" style={{marginTop:20}}><button className="btn dark" disabled={busy||!dirty||!valid} onClick={()=>save({catalog:draft,ranks:changes})}>{busy?'Saving…':'Save all changes'}</button>{dirty&&<button onClick={()=>{edit(catalog);setRanks(ranks)}}>Discard changes</button>}{scope!=='list'&&<button onClick={()=>setScope('list')}>Back to price list</button>}</div>
 </details>
}

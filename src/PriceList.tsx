import {useState} from 'react'
import players from './players.json'
import {rule,rarity,type Rule,type Catalog,type Rarities} from './catalog'

const sorted=players.map((p,i)=>({...p,i})).sort((a,b)=>a.name.localeCompare(b.name))
const tiers=['Normal','Rare','Ultra rare','Legendary']
const names=['Original','Cherry Rush','Lime Blast','Ice Storm']
export default function PriceList({catalog,ranks,draft,edit,changes,setRanks,preview}:{
 catalog:Catalog,ranks:Rarities,draft:Catalog,edit:(x:Catalog)=>void,
 changes:Rarities,setRanks:(x:Rarities)=>void,preview:(i:number)=>void
}){
 const [query,search]=useState('')
 const [filter,setFilter]=useState('')
 const changed=(i:number)=>JSON.stringify(draft['player'+i])!==JSON.stringify(catalog['player'+i])||changes[i]!==ranks[i]
 const invalid=(i:number)=>{const r=rule(draft,i,changes);return [r.standard,r.custom].some(n=>!Number.isInteger(n)||n<1||n>99999)}
 const rows=sorted.filter(({name,team,i})=>(name+' '+team).toLowerCase().includes(query.trim().toLowerCase())&&(!filter||(filter==='Edited'?changed(i):filter==='Invalid'?invalid(i):rarity(changes,i)===filter)))
 const update=(i:number,patch:Partial<Rule>)=>edit({...draft,['player'+i]:{...rule(draft,i,changes),...patch}})
 function changeTier(i:number,t:string){
  const next={...changes}
  if(players[i].tier===t)delete next[i]
  else next[i]=t
  setRanks(next)
 }
 function undo(i:number){
  const next={...draft},ts={...changes},key='player'+i
  if(catalog[key])next[key]=catalog[key];else delete next[key]
  if(ranks[i])ts[i]=ranks[i];else delete ts[i]
  edit(next);setRanks(ts)
 }
 return <>
 <div className="priceTools">
 <label>Search cards<input type="search" placeholder="Player or team" value={query} onChange={e=>search(e.target.value)}/></label>
 <label>Show<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All 150 players</option>{[...tiers,'Edited','Invalid'].map(t=><option key={t}>{t}</option>)}</select></label>
 </div>
 <p aria-live="polite">{rows.length} shown · {sorted.filter(p=>changed(p.i)).length} edited · Changes are kept while you search.</p>
 <div className="priceScroll" tabIndex={0} aria-label="Player price list">
 <table className="priceList"><thead><tr><th>Player</th><th>Standard ₹</th><th>Custom ₹</th><th>Rarity</th><th>Standard colour</th><th>Actions</th></tr></thead>
 <tbody>{rows.map(({name,team,i})=>{
  const r=rule(draft,i,changes)
  return <tr key={i} className={invalid(i)?'invalid':changed(i)?'edited':''}>
   <th scope="row">{name}<span>{team} · {draft['player'+i]?'Individual':'Inherited'}</span></th>
   {(['standard','custom'] as const).map(k=><td key={k}><input type="number" inputMode="numeric" min={1} max={99999} step={1} required aria-label={name+' '+k+' price'} value={r[k]||''} onChange={e=>update(i,{[k]:Number(e.target.value)})}/></td>)}
   <td><select aria-label={name+' rarity'} value={rarity(changes,i)} onChange={e=>changeTier(i,e.target.value)}>{tiers.map(t=><option key={t}>{t}</option>)}</select></td>
   <td><select aria-label={name+' colour'} value={r.colour} onChange={e=>update(i,{colour:+e.target.value})}>{names.map((n,k)=><option key={n} value={k}>{n}</option>)}</select></td>
   <td><button onClick={()=>preview(i)}>Preview</button>{changed(i)&&<button onClick={()=>undo(i)}>Undo</button>}</td>
  </tr>
 })}</tbody></table>
 {!rows.length&&<p>No matching players. Try another search or filter.</p>}
 </div></>
}

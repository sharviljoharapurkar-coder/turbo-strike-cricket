import players from './players.json'
export type Rule={standard:number,custom:number,colour:number}
export type Catalog=Record<string,Rule>
export const base:Rule={standard:10,custom:15,colour:0}
export function rule(c:Catalog,i:number,r:Rarities={}):Rule{
 return c['player'+i]??c[rarity(r,i)]??c.all??base
}
export function unit(c:Catalog,i:number,style:number,tiers:Rarities={}){
 const r=rule(c,i,tiers)
 return style===r.colour?r.standard:r.custom
}
export type Rarities=Record<string,string>
export function rarity(r:Rarities,i:number){return r[i]??players[i].tier}

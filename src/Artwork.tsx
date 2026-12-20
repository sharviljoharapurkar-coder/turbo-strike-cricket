import {useEffect,useState} from 'react'
import players from './players.json'
const ranks=['Normal','Rare','Ultra rare','Legendary']
const tones=['#86F9B3','#5EF7FF','#F7A0FF','#FFDA55','#FF9DB8','#ACFF47','#96F2FF']
const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
const cache=new Map<string,string>()
function draw(img:HTMLImageElement,i:number,s:number,tier:string){
 const canvas=document.createElement('canvas')
 const w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight
 const c=canvas.getContext('2d')!,rank=ranks.indexOf(tier),ink='#07132b',accent=tones[s?s+3:rank]
 c.drawImage(img,0,0)
 if(!s){
  const src=rgb(tones[ranks.indexOf(players[i].tier)]),dst=rgb(accent)
  const pixels=c.getImageData(0,0,w,h),d=pixels.data
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const X=x*180/w,Y=y*252/h
   if(X>6&&X<174&&Y>39&&Y<228&&!(X>132&&X<172&&Y>58&&Y<102))continue
   const j=4*(y*w+x)
   const strength=Math.max(0,Math.min(1,(110-Math.hypot(d[j]-src[0],d[j+1]-src[1],d[j+2]-src[2]))/70))
   for(let n=0;n<3;n++)d[j+n]+=strength*(dst[n]-src[n])
  }
  c.putImageData(pixels,0,0)
 }
 c.scale(w/180,h/252)
 function polygon(col:string,points:number[]){
  c.fillStyle=col;c.beginPath();c.moveTo(points[0],points[1])
  for(let n=2;n<points.length;n+=2)c.lineTo(points[n],points[n+1])
  c.closePath();c.fill()
 }
 polygon(ink,[5,140,94,140,82,160,5,160])
 polygon(accent,[6,142,90,142,80,158,6,158])
 c.font='11px Strike, sans-serif';c.textAlign='center';c.fillStyle=ink;c.fillText(tier.toUpperCase(),43,154,69)
 c.fillStyle=ink;c.beginPath();c.roundRect(132,104,40,12,3);c.fill()
 for(let j=0;j<=rank;j++){
  const points=[]
  for(let n=0;n<10;n++){const a=n*Math.PI/5,r=n%2?2:4.4;points.push(152+(j-rank/2)*9+r*Math.sin(a),110-r*Math.cos(a))}
  polygon(accent,points)
 }
 return canvas.toDataURL('image/png')
}
export default function Artwork({id,style,tier,view=false}:{id:number,style:number,tier:string,view?:boolean}){
 const src='/deck/'+id+'-'+style+'.webp',key=src+tier
 const [render,set]=useState({key:'',url:''})
 const changed=tier!==players[id].tier
 useEffect(()=>{
  if(!changed||cache.has(key))return
  let active=true
  const img=new Image();img.src=src
  Promise.all([img.decode(),document.fonts.load('11px Strike')]).then(()=>{
   if(!active)return
   const url=cache.get(key)??draw(img,id,style,tier)
   if(cache.size>48)cache.delete(cache.keys().next().value!)
   cache.set(key,url);set({key,url})
  })
  return()=>{active=false}
 },[key,changed,id,style,tier,src])
 const link=changed?(render.key===key?render.url:cache.get(key)):src
 if(view)return <a href={link} download={changed?players[id].name+'-'+tier+'.png':undefined} target="_blank">{changed?'Download design':'View design'}</a>
 return <img src={link} alt={players[id].name+' · '+tier} loading="lazy"/>
}

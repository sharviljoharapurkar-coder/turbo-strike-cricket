import bank from './questions.json'
export const questions = bank.flat()
export const size = bank.length
export const key = 'turbo-strike-quiz-150-v1'
function shuffle<T>(items:T[]) {
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
export function startQuiz(){
  const groups=bank.map((group,i)=>{
    const ids=group.map((_,j)=>i*group.length+j)
    const warmup=ids.pop()!
    shuffle(ids).splice(i*4+3,0,warmup)
    return ids
  })
  const deck=groups[0].flatMap((_,i)=>shuffle(groups.map(g=>g[i])))
  return {deck,choices:deck.map(()=>shuffle([0,1,2])),answers:[] as number[],breakTime:false,feedback:false}
}
export type Game=ReturnType<typeof startQuiz>
const index=(n:number)=>Number.isInteger(n)&&n>=0&&n<3
export function restore(raw:string|null):Game {
  try {
    const g:Game=JSON.parse(raw||'null')
    const n=g.answers.length
    if(Array.isArray(g.deck)&&g.deck.length===questions.length&&new Set(g.deck).size===questions.length&&
      g.deck.every(i=>Number.isInteger(i)&&questions[i])&&g.choices.length===g.deck.length&&
      g.choices.every(a=>a.length===3&&new Set(a).size===3&&a.every(index))&&
      n<=g.deck.length&&g.answers.every(index)&&typeof g.feedback==='boolean'&&typeof g.breakTime==='boolean'&&
      (!g.breakTime||(!g.feedback&&n>0&&n%size===0))&&(!g.feedback||n>0)&&
      (n<g.deck.length||g.feedback||g.breakTime))return g
  } catch {}
  return startQuiz()
}
export function answer(g:Game,i:number){
  if(g.breakTime||g.feedback||!index(i))return g
  return {...g,answers:[...g.answers,i],feedback:true}
}
export function next(g:Game){
  if(g.breakTime)return g.answers.length===g.deck.length?startQuiz():{...g,breakTime:false}
  return g.feedback?{...g,feedback:false,breakTime:g.answers.length%size===0}:g
}

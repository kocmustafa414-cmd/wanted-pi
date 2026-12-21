export type Step = 'buyer' | 'provider' | 'offer'
export type Action = Step | 'review' | 'cancel' | 'reset'
export type Trial = { events: Step[], pending: boolean }
export const initialTrial: Trial = { events: [], pending: false }
export const points = {buyer:5,provider:10,offer:-2}
export const balance = (s:Trial) => s.events.reduce((sum,k)=>sum+points[k],0)
export function allowed(origin:string) {
  return origin==='https://wanted-pi-chi.vercel.app' || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
}
export function advance(s:Trial, action:Action):Trial {
  if(action==='reset') return initialTrial
  if(action==='cancel') return {...s,pending:false}
  if(action==='review'||action==='offer'){
    if(!s.events.includes('provider')||s.events.includes('offer')||balance(s)<-points.offer) return s
    if(action==='review') return {...s,pending:true}
    if(!s.pending) return s
  }
  if(s.events.includes(action)) return s
  return {events:[...s.events,action],pending:false}
}

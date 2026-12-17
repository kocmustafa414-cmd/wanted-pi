'use client'
import {useRef,useState} from 'react'
import {MapPin, Minus, Plus, LocateFixed} from 'lucide-react'

export type Point={lat:number;lng:number}
const size=256
function project({lat,lng}:Point,z:number){
  const w=size*2**z
  return {x:(lng+180)/360*w,y:(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*w/2}
}
function inverse(x:number,y:number,z:number){
  const w=size*2**z
  return {lng:+(((x/w*360)%360+360)%360-180).toFixed(6),
    lat:+Math.max(-85,Math.min(85,Math.atan(Math.sinh(Math.PI*(1-2*y/w)))*180/Math.PI)).toFixed(6)}
}
export default function PinMap({point,onPick,en}:{point?:Point;onPick?:(v:Point)=>void;en:boolean}){
  const [active,open]=useState(false)
  const [center,move]=useState(point||{lat:39,lng:35})
  const [zoom,setZoom]=useState(point?14:4)
  const [failed,fail]=useState(false)
  const start=useRef<{x:number;y:number;id:number}|null>(null)
  const c=project(center,zoom),pin=point&&project(point,zoom)
  const tiles=[]
  const n=2**zoom
  if(!active)return <button type="button" className="mapOpen" onClick={()=>open(true)}><MapPin size={18}/>{en?'Load OpenStreetMap':'OpenStreetMap haritasını aç'}</button>
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    const x=Math.floor(c.x/size)+i,y=Math.floor(c.y/size)+j
    if(y<0||y>=n)continue
    const url='https://tile.openstreetmap.org/'+zoom+'/'+((x%n+n)%n)+'/'+y+'.png'
    tiles.push(<img alt="" key={x+'-'+url} draggable={false} src={url} onError={()=>fail(true)}
      style={{position:'absolute',width:size,height:size,maxWidth:'none',left:'calc(50% + '+(x*size-c.x)+'px)',top:'calc(50% + '+(y*size-c.y)+'px)'}}/>)
  }
  return <>
    <div className="geo">
      <div className="tiles" onPointerDown={e=>{
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current={x:e.clientX,y:e.clientY,id:e.pointerId}
      }} onPointerCancel={()=>start.current=null} onPointerUp={e=>{
        const s=start.current
        if(!s||s.id!==e.pointerId)return
        start.current=null
        const dx=e.clientX-s.x,dy=e.clientY-s.y
        if(Math.hypot(dx,dy)>5)move(inverse(c.x-dx,c.y-dy,zoom))
        else if(onPick){
          const r=e.currentTarget.getBoundingClientRect()
          const p=inverse(c.x+e.clientX-r.left-r.width/2,c.y+e.clientY-r.top-r.height/2,zoom)
          onPick(p);move(p)
        }
      }}>{tiles}{pin&&<MapPin size={36} fill="#12864f" color="white" style={{position:'absolute',left:'calc(50% + '+(pin.x-c.x-18)+'px)',top:'calc(50% + '+(pin.y-c.y-36)+'px)'}}/>}</div>
      <aside>{[1,-1].map(d=><button key={d} type="button" aria-label={d>0?(en?'Zoom in':'Yaklaş'):(en?'Zoom out':'Uzaklaş')} onClick={()=>{fail(false);setZoom(Math.max(2,Math.min(19,zoom+d)))}}>{d>0?<Plus/>:<Minus/>}</button>)}
      {point&&<button type="button" aria-label={en?'Center on pin':'İşarete dön'} onClick={()=>move(point)}><LocateFixed/></button>}</aside>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
    </div>
    {failed&&<p role="alert">{en?'Some map tiles failed to load. Check your connection.':'Haritanın bazı bölümleri yüklenemedi. Bağlantınızı kontrol edin.'}</p>}
    {onPick&&<small>{en?'Drag to pan. Tap to place the pin.':'Kaydırmak için sürükleyin. İşaret koymak için dokunun.'}</small>}
  </>
}


export async function sendCertificate(file:File,job:string,token:string){
 if(!['image/jpeg','image/png'].includes(file.type)||file.size>10000000)throw Error()
 const bitmap=await createImageBitmap(file)
 const canvas=document.createElement('canvas')
 try{
  const ratio=Math.min(1,1600/Math.max(bitmap.width,bitmap.height))
  canvas.width=Math.max(1,Math.round(bitmap.width*ratio))
  canvas.height=Math.max(1,Math.round(bitmap.height*ratio))
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
 }finally{bitmap.close()}
 for(const q of [0.87,0.72,0.55]){
  const photo=canvas.toDataURL('image/jpeg',q).split(',')[1]
  if(!photo||photo.length>600000)continue
  const r=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'credential',job,photo})})
  if(!r.ok||!(await r.json()).uploaded)throw Error()
  return
 }
 throw Error()
}

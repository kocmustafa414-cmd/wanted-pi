const el=id=>document.getElementById(id)
let session=''
const labels={pending:'Bekliyor',completed:'Simülasyon tamamlandı',submitted:'Kontrol gerekli',review:'İnceleme gerekli'}
async function run(action,slot) {
  el('note').textContent='Kontrol ediliyor…'
  try {
    const r=await fetch('/api/a2u',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session},body:JSON.stringify({action,slot})})
    if(!r.ok)throw Error()
    const {rows}=await r.json()
    el('panel').hidden=false
    el('login').hidden=true
    el('init').hidden=rows.length===5
    el('rows').replaceChildren()
    el('count').textContent=rows.filter(r=>r.status==='completed').length+' / 5 simülasyon'
    for(const row of rows) {
      const item=document.createElement('li')
      item.textContent='Örnek '+row.slot+' · 0,001 Test-Pi · '+(labels[row.status]||'Kilitli')
      const ready=row.status==='pending'&&(row.slot===1||rows[0].status==='completed')
      if(ready||row.status==='submitted'){
        const btn=document.createElement('button')
        btn.textContent=ready?'Simüle et':'Kontrol et'
        btn.onclick=()=>{btn.disabled=true;run(ready?'simulate':'reconcile',row.slot)}
        item.append(btn)
      }
      el('rows').append(item)
    }
    el('note').textContent='Yalnızca yerel deneme verileri.'
  } catch {el('note').textContent='İstek engellendi. Yetkiyi ve kayıt durumunu kontrol edin.'}
}
el('enter').onclick=()=>{session=el('key').value;el('key').value='';run('list')}
el('exit').onclick=()=>location.reload()
el('init').onclick=()=>run('init')

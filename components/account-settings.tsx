'use client'
import {useState} from 'react'
import {Sparkles,Truck,PaintRoller,Wrench,HeartPulse,GraduationCap,Leaf,House,HeartHandshake,Warehouse,Package,HardHat,Car,PawPrint,Laptop,Scale,Calculator,Scissors,Flower2,PartyPopper,Search,Armchair,Droplets,PanelsTopLeft,Brush,Baby,Check,Plus,ChevronRight,UserRound,ShieldCheck,Wallet,Send,Star,Mail,CircleHelp,Megaphone,LogOut,BriefcaseBusiness,MapPin, type LucideIcon} from 'lucide-react'
import {MenuPanel,type Panel} from './menu-panel'

type Job={id:string;icon:string;title:string;sector:string}
const symbols:Record<string,LucideIcon>={clean:Sparkles,moving:Truck,paint:PaintRoller,repair:Wrench,health:HeartPulse,education:GraduationCap,garden:Leaf,home:House,care:HeartHandshake,storage:Warehouse,logistics:Package,construction:HardHat,auto:Car,pet:PawPrint,digital:Laptop,legal:Scale,finance:Calculator,textile:Scissors,beauty:Flower2,event:PartyPopper,search:Search}
const specific:Record<string,LucideIcon>={'Koltuk Yıkama':Armchair,'Halı Yıkama':Droplets,'Cam Temizliği':PanelsTopLeft,'Temizlikçi':Brush,'Çocuk Bakıcısı':Baby}
const palette=['#087650','#1d62b1','#b45510','#7153ac','#b23a68','#166d87']
export function JobIcon({job}:{job:Job}){
  const Icon=specific[job.title]||symbols[job.icon]||BriefcaseBusiness
  const color=palette[Math.max(0,Object.keys(symbols).indexOf(job.icon))%palette.length]
  return <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-xl align-middle" style={{width:38,height:38,color,backgroundColor:color+'12'}}><Icon size={22} strokeWidth={1.9}/></span>
}

export function ServiceGrid({jobs,en,selected,change,save,canSave}:{jobs:Job[];en:boolean;selected:string[];change:(items:string[])=>void;save:()=>void;canSave:boolean}){
  const [term,search]=useState('')
  const [only,filter]=useState(false)
  const label=(s:Job)=>s.sector+' / '+s.title
  const visible=jobs.filter(s=>(!only||selected.includes(label(s)))&&label(s).toLocaleLowerCase('tr').includes(term.trim().toLocaleLowerCase('tr')))
  return <section id="service-grid" className="bg-white rounded-3xl shadow-sm border border-slate-200 p-3.5 text-slate-900 space-y-3 mb-8">
    <div className="flex justify-between items-center gap-2 flex-wrap">
      <h3 className="text-xl font-bold">{en?'My services':'Hizmetlerim'}</h3>
      <button type="button" aria-pressed={only} className={'rounded-full text-xs font-semibold px-3 py-2 '+(only?'bg-emerald-800 text-white':'bg-emerald-50 text-emerald-800')} onClick={()=>filter(!only)}>{only?(en?'Show all':'Tümünü göster'):selected.length+(en?' selected':' seçili')}</button>
    </div>
    <label className="flex gap-2 items-center rounded-xl border border-slate-200 px-3 text-slate-500"><Search size={18}/><input type="search" aria-label={en?'Find service':'Hizmet ara'} value={term} onChange={e=>search(e.target.value)} placeholder={en?'Search services':'Meslek veya hizmet ara'} className="min-w-0 flex-1 text-base py-2.5 text-slate-900"/></label>
    <div className="grid grid-cols-2 gap-2.5">
      {visible.map(job=>{
        const value=label(job), active=selected.includes(value)
        const Mark=active?Check:Plus
        return <button type="button" aria-pressed={active} key={job.id} onClick={()=>change(active?selected.filter(x=>x!==value):[...selected,value])}
          className={'text-left p-3 rounded-2xl border flex flex-col gap-1 [overflow-wrap:anywhere] '+(active?'border-emerald-600 bg-emerald-50':'bg-white border-slate-200 hover:border-emerald-500')}>
          <span className="flex items-start justify-between w-full mb-1"><JobIcon job={job}/><Mark aria-hidden size={19} className={active?'bg-emerald-700 rounded-full text-white p-0.5':'text-slate-400'}/></span>
          <strong className="text-sm leading-tight">{job.title}</strong><span className="text-xs text-slate-600">{job.sector}</span>
        </button>
      })}
    </div>
    {!visible.length&&<p className="text-sm">{only&&!selected.length?(en?'No services selected':'Henüz hizmet seçmedin'):(en?'No matches':'Sonuç bulunamadı')}</p>}
    <div className="bg-white py-1 rounded-xl">
    {canSave?<button className="bg-emerald-700 text-white w-full font-semibold py-3 rounded-xl" onClick={save}>{en?'Save profile':'Profili kaydet'}</button>:<p className="text-sm text-slate-600">{en?'Enter your name above to save.':'Kaydetmek için yukarıda adını gir.'}</p>}
    </div>
  </section>
}

type Row=[LucideIcon,string,string,()=>void]
export function AccountSettings({en,provider,profile,edit,services,logout,payment,status}:{
  en:boolean;provider:boolean;profile:{fullName?:string;location?:string;company?:string;services?:string[]}
  edit:()=>void;services:()=>void;logout:()=>void;payment:()=>void;status:string
}){
  const [panel,show]=useState<Panel|null>(null)
  const name=profile.fullName?.trim()||(provider?(en?'Service provider':'Hizmet veren'):(en?'Customer':'Hizmet alan'))
  const initials=profile.fullName?.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toLocaleUpperCase('tr')||'W'
  const account:Row[]=[[UserRound,en?'My profile':'Profilim',en?'Personal details and location':'Kişisel bilgiler ve konum',edit]]
  if(provider)account.push([BriefcaseBusiness,en?'Services and documents':'Hizmetler ve belgeler',en?'Manage specialties':'Meslek ekle, belgelerini yönet',services])
  account.push([ShieldCheck,en?'Sign-in and security':'Giriş ve güvenlik',en?'Pi account safety':'Pi hesabını koru',()=>show('security')],[Wallet,en?'Payments':'Ödemeler',en?'Testnet status and limits':'Testnet durumu ve sınırları',()=>show('pay')])
  const help:Row[]=[
    [CircleHelp,en?'Ask Wanted':'Wanted’a sor',en?'Guides and common questions':'Rehber ve sık sorulan sorular',()=>show('ask')],
    [Mail,en?'Contact us':'Bize ulaş',en?'Support and issue reports':'Destek ve sorun bildirimi',()=>show('contact')],
    [Send,en?'Invite a friend':'Arkadaşını davet et',en?'Share Wanted.pi':'Wanted.pi bağlantısını paylaş',()=>show('invite')],
    [Star,en?'Rate the app':'Uygulamayı değerlendir',en?'Send feedback':'Deneyimini paylaş',()=>show('rate')],
    [Megaphone,en?'Advertise':'Reklam ver',en?'Prepare an inquiry':'Reklam talebi hazırla',()=>show('ads')]
  ]
  function group(title:string,rows:Row[]){
    return <section><h3 className="font-semibold text-sm text-slate-600 mb-2 ml-1">{title}</h3>
      <div className="rounded-3xl bg-white divide-y divide-slate-100 border border-slate-200 shadow-sm overflow-hidden">
        {rows.map(([Icon,label,caption,action])=><button key={label} type="button" onClick={action} className="flex items-center gap-3 p-3 w-full text-left hover:bg-slate-50 active:bg-emerald-50">
          <span className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl"><Icon size={19}/></span>
          <span className="flex-1 min-w-0"><strong className="block text-[15px] leading-5">{label}</strong><span className="block text-xs mt-0.5 text-slate-600">{caption}</span></span>
          <ChevronRight size={17} className="text-slate-400 shrink-0"/>
        </button>)}
      </div>
    </section>
  }
  return <div className="space-y-5 pb-32 text-slate-900">
    <h2 className="text-2xl font-extrabold">{en?'Settings':'Ayarlar'}</h2>
    <button onClick={edit} className="flex w-full items-center text-left gap-3 p-4 text-white rounded-3xl bg-gradient-to-br from-[#102339] to-[#075b49]">
      <span className="shrink-0 rounded-full bg-white/15 text-lg font-bold border border-white/30 grid place-items-center size-12">{initials}</span>
      <span className="min-w-0 flex-1"><strong className="block text-lg [overflow-wrap:anywhere]">{name}</strong>
      <span className="flex gap-1 items-center text-sm text-emerald-100">{profile.location&&<MapPin size={14}/>}<span className="truncate">{profile.location||profile.company||(en?'Edit profile':'Profili düzenle')}</span></span></span>
      <ChevronRight size={18}/>
    </button>
    {group(en?'Account':'Hesabım',account)}
    {group(en?'Help and community':'Destek ve topluluk',help)}
    <button onClick={logout} className="w-full flex gap-2 items-center justify-center rounded-xl p-3 bg-white border border-red-100 text-red-700 font-bold"><LogOut size={17}/>{en?'Sign out':'Çıkış yap'}</button>
    {panel&&<MenuPanel kind={panel} lang={en?'en':'tr'} status={status} close={()=>show(null)} payment={payment}/>}
  </div>
}

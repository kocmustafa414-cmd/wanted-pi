export function RewardBanner({en,onClick}:{en:boolean,onClick:()=>void}){
 return <button type="button" onClick={onClick} aria-haspopup="true"
 className="relative isolate flex w-full items-center gap-3 overflow-hidden rounded-[23px] px-3 py-3.5 text-left text-white shadow-md"
 style={{background:'radial-gradient(ellipse at 3% 0%,#19855d,transparent 55%),linear-gradient(118deg,#075643,#053c36 85%)'}}>
 <style>{'@keyframes wantedGlint{50%{opacity:.45;transform:scale(.88)}}@media(prefers-reduced-motion:no-preference){.goldstar{animation:wantedGlint 2.4s ease-in-out infinite;transform-origin:center}}'}</style>
 <svg width="190" height="170" className="absolute -right-20 -top-10 -z-10 opacity-15" fill="none" stroke="#8eeeb9" aria-hidden>{[79,70,61].map(r=><circle key={r} cx="95" cy="85" r={r}/>)}</svg>
 <svg width="61" height="72" viewBox="0 0 68 78" className="shrink-0" aria-hidden="true"><defs><linearGradient id="gold" x2=".6" y2="1"><stop stopColor="#fff8b4"/><stop offset=".48" stopColor="#ffdc69"/><stop offset="1" stopColor="#f3a02c"/></linearGradient></defs><g transform="rotate(-12 34 39)"><ellipse cx="34" cy="43" rx="27" ry="28" fill="#ab5f10"/><ellipse cx="32" cy="39" rx="27" ry="28" fill="url(#gold)" stroke="#ffe598" strokeWidth="1.5"/><ellipse cx="32" cy="39" rx="22" ry="23" stroke="#be741a" fill="none"/><path d="M17 29h7l3 13 3-12h5l3 12 3-13h7l-6 21h-7l-3-10-3 10h-7z" fill="#89500c"/></g><path className="goldstar" fill="#fff1ad" d="M56 1l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM8 56l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>
 <span className="min-w-0 flex-1">
 <span className="flex flex-wrap items-center gap-2"><strong className="text-[17px] font-black leading-tight tracking-tight">{en?'Earn WANTED!':'WANTED Kazan!'}</strong><span className="rounded-full border border-white/30 px-1.5 text-[9px] font-bold leading-4 tracking-wider text-emerald-100">TESTNET</span></span>
 <span className="my-1 block text-[12.5px] leading-[17px]">{en?'Create a profile and post listings.':'Profilini oluştur, ilan ver.'}<br/>{en?'Earn up to ':null}<b className="text-[#ffe292]">{en?'30 WANTED points':'30 WANTED puanına'}</b>{en?'.':' kadar kazan.'}</span>
 <span className="block text-[13px] font-extrabold text-[#ffe292]">{en?'View tasks':'Görevleri Gör'} →</span>
 </span></button>
}

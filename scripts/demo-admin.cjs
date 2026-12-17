// Local operator only. No HTTP write route or database access.
const fs=require('node:fs')
const marker=require('node:path').join(__dirname,'..','.demo-disabled')
const mode=process.argv[2]
if(mode==='off')fs.writeFileSync(marker,'Demo listings disabled\n',{flag:'a'})
else if(mode==='on'){if(fs.existsSync(marker))fs.unlinkSync(marker)}
else if(mode!=='status')throw Error('node scripts/demo-admin.cjs on|off|status')
console.log(fs.existsSync(marker)?'DEMO OFF':'DEMO ON')


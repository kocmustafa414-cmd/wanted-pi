const assert=require('node:assert/strict'),ts=require('typescript')
const trial={}
new Function('exports',ts.transpile(require('fs').readFileSync('lib/reward-trial.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(trial)
for(const origin of ['https://wanted-mainnet.vercel.app','https://wantedpi9750.pinet.com','https://wanted-pi-chi.vercel.app.invalid']) assert.equal(trial.allowed(origin),false)
for(const origin of ['http://localhost:3000','https://wanted-pi-chi.vercel.app']) assert.equal(trial.allowed(origin),true)
let state=trial.initialTrial
for(const [action,expected] of [['review',0],['offer',0],['buyer',5],['buyer',5],['offer',5],['provider',15],['provider',15],['offer',15],['review',15],['cancel',15],['offer',15],['review',15],['offer',13],['offer',13],['reset',0]]){
 state=trial.advance(state,action)
 assert.equal(trial.balance(state),expected)
}
console.log('PASS 5 origins, 15 transitions')

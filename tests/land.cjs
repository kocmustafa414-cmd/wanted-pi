// Pure filter tests. No database, network, or persistent listings.
const assert = require('node:assert/strict')
const ts = require('typescript')
const fs = require('node:fs')
const code = ts.transpile(fs.readFileSync('components/land/model.ts','utf8'), {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022
})
const api = {}
new Function('exports', code)(api)
const {filterPlots,blank,empty} = api
const unit = {...empty, city:'İzmir',district:'Çeşme',country:'TR',area:'80',block:'5',parcel:'9',
  price:'200',photos:[],favorite:false,created:1,zone:'0',deed:'1'}
const values = [unit,{...unit,city:'Bursa',price:'10',currency:'TRY',favorite:true,photos:['x'],created:2}]
const run = patch => filterPlots(values,{...blank,...patch})
assert.equal(run({})[0],values[1])
assert.equal(run({q:'izmir cesme 5/9'})[0],unit)
assert.equal(run({currency:'Pi',minUnit:'2.5',maxUnit:'2.5'})[0],unit)
assert.equal(run({currency:'Pi',maxUnit:'2.49'}).length,0)
assert.equal(run({minArea:'81'}).length,0)
assert.equal(run({maxArea:'80',zone:'0',deed:'1',country:'TR'}).length,2)
assert.equal(run({currency:'TRY',maxPrice:'9'}).length,0)
assert.equal(run({favorite:true,photos:true}).length,1)
assert.equal(run({country:'US'}).length,0)
assert.equal(run({city:'izmir',district:'cesme'})[0],unit)
assert.equal(run({zone:'1'}).length,0)
assert.equal(filterPlots([],blank).length,0)
console.log('PASS 12 land filter assertions')

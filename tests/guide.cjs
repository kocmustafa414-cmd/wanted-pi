const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const guide = {}
Function('exports', ts.transpile(fs.readFileSync('lib/wanted-guide.ts','utf8'), {module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(guide)
for(const [q,title] of [
 ['Takaslarım nerede','Takaslarımı'],['teslim alamadım','Teslimde'],['Şifremi paylaşmalı mıyım','Şüpheli'],['Takas yapabilir miyim','Takas'],['İLANLAR ALINAMADI','İlanlar'],
 ['pending payment','Test ödemesi'],['login failed','Pi ile'],['araç','Araç'],['kiralık daire','Daire'],
 ['update','Menüde'],['whitepaper','Beyaz'],['post listing','Nasıl'],['service request','Hizmet']
]) assert(guide.suggest(q)[0]?.title[0].startsWith(title),q)
assert.equal(guide.suggest('zzzzz').length,0)
assert.equal(guide.suggest('').length,guide.topics.length)
for(const topic of guide.topics)for(const lang of [0,1])assert(topic.answer[lang]&&topic.title[lang])
console.log('PASS local guide, 13 topics, Turkish and English, fallback')

const assert=require('node:assert/strict'),ts=require('typescript'),api={}
new Function('exports',ts.transpile(require('fs').readFileSync('lib/home-search.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api)
for(const q of ['Hasta ba','HASTA BAKIMI','hasta bakimi','bakımı  hasta','patient care']){
 for(const name of ['Hasta Bakıcı','Hasta Refakatçisi','Evde Hemşire','Yaşlı Bakımı','Engelli Bakımı'])assert(api.serviceMatch(name,'',q),name+' '+q)
 assert(!api.serviceMatch('Boyacı','Painter',q))
}
assert(api.matches(api.categoryWords.rent,'kiralik ev'))
assert(api.matches(api.categoryWords.land,'satılık tarla'))
assert(api.serviceMatch('Elektrikçi','Electrician','electric'))
assert(!api.matches('Hizmet Al','xyzzy'))
console.log('home search OK')

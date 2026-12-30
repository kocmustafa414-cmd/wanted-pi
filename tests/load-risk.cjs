const ts=require('typescript')
new Function('exports',ts.transpile(require('fs').readFileSync('lib/risk.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(exports)

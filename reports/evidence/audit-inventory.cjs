const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const roots = ['app','components','lib','data','scripts'];
const files = roots.flatMap(root => fs.readdirSync(root,{recursive:true}).filter(f=>/\.tsx?$/.test(f)).map(f=>`${root}/${f.replaceAll('\\','/')}`));
const texts = Object.fromEntries(files.map(f=>[f,fs.readFileSync(f,'utf8')]));
const edges = {}; const packages = new Set();
for(const f of files) {
  edges[f]=[];
  const ast=ts.createSourceFile(f,texts[f],ts.ScriptTarget.Latest,true);
  function visit(n){
    const s=(ts.isImportDeclaration(n)||ts.isExportDeclaration(n))?n.moduleSpecifier:ts.isCallExpression(n)&&n.expression.kind===ts.SyntaxKind.ImportKeyword?n.arguments[0]:null;
    if(s&&ts.isStringLiteral(s)) {
      const spec=s.text;
      if(spec.startsWith('.')||spec.startsWith('@/')) {
        const base=spec.startsWith('@/')?spec.slice(2):path.posix.normalize(path.posix.join(path.posix.dirname(f),spec));
        const match=[base,base+'.ts',base+'.tsx',base+'/index.ts',base+'/index.tsx'].find(x=>texts[x]!==undefined);
        if(match) edges[f].push(match);
      } else packages.add(spec.startsWith('@')?spec.split('/').slice(0,2).join('/'):spec.split('/')[0]);
    }
    ts.forEachChild(n,visit);
  }visit(ast);
}
const seen=new Set();
function walk(f){if(seen.has(f))return;seen.add(f);(edges[f]||[]).forEach(walk)}
files.filter(f=>/^app\/(.*\/)?(page|layout|route|metadata)\.tsx?$/.test(f)||f.startsWith('scripts/')).forEach(walk);
const result={files:files.length,unreachable:files.filter(f=>!seen.has(f)),packagesWithoutSourceImports:Object.keys(JSON.parse(fs.readFileSync('package.json','utf8')).dependencies).filter(p=>!packages.has(p)),edges};
fs.writeFileSync('reports/evidence/audit-inventory.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({...result,edges:undefined},null,2));

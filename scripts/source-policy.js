import ts from 'typescript';
import {pathToFileURL} from 'node:url';
import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
export function inspect(source, mode) {
 const ast=ts.createSourceFile('source.js',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 const errors=ast.parseDiagnostics.map(d=>String(d.messageText));
 const deny=new Set(['eval','Function','fetch','XMLHttpRequest','WebSocket','EventSource','sendBeacon','localStorage','sessionStorage','indexedDB','cookie','innerHTML','outerHTML','insertAdjacentHTML','write','writeln','console']);
 function visit(n){
  if(mode==='lint'){
   if(ts.isDebuggerStatement(n)) errors.push('debugger statement');
   if(ts.isVariableDeclarationList(n)&&!(n.flags & ts.NodeFlags.BlockScoped)) errors.push('var declaration');
   if(ts.isBinaryExpression(n)&&[ts.SyntaxKind.EqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsToken].includes(n.operatorToken.kind)) errors.push('loose equality');
  } else if(mode==='security') {
   if((ts.isIdentifier(n)||ts.isStringLiteral(n))&&deny.has(n.text)) errors.push('guest source policy: '+n.text);
   if(ts.isCallExpression(n)&&n.expression.kind===ts.SyntaxKind.ImportKeyword) errors.push('dynamic import');
  } else throw new Error('Unknown policy mode');
  ts.forEachChild(n,visit);
 }
 visit(ast);return errors;
}
function files(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(dir,e.name)):e.name.endsWith('.js')?[join(dir,e.name)]:[]);}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const mode=process.argv[2];if(!['lint','security'].includes(mode)) throw new Error('Expected lint or security');
 const paths=files('src');if(!paths.length) throw new Error('No application sources');
 const errors=paths.flatMap(p=>inspect(readFileSync(p,'utf8'),mode).map(e=>p+': '+e));
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log(mode+': '+paths.length+' application files checked');
}

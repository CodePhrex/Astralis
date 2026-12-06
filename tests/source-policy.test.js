import test from 'node:test';
import assert from 'node:assert/strict';
import {inspect} from '../scripts/source-policy.js';
test('lint detects prohibited constructs and invalid syntax',()=>{
 for(const code of ['var x=1','debugger;','1 == 2','const =']) assert.ok(inspect(code,'lint').length);
 assert.deepEqual(inspect('const x=1; x === 2;','lint'),[]);
});
test('guest privacy policy flags direct network, persistence, logging and HTML injection',()=>{
 for(const code of ['fetch(url)','window.localStorage.setItem(k,v)','console.log(value)','node.innerHTML=value','node["innerHTML"]=value','import(url)','eval(code)','document.cookie=value']) assert.ok(inspect(code,'security').length,code);
 assert.deepEqual(inspect('node.textContent=value;','security'),[]);
});

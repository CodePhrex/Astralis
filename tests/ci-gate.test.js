import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

const names=['lint','typecheck','build','test','security','CI gate'];
const head='0123456789abcdef0123456789abcdef01234567';
const repo='CodePhrex/Astralis';
const jobs=names.map(name=>name+'\tsuccess').join('\n');
const base='a'.repeat(40);
const linked=['4',head,base].join('\t');
const pr=[head,repo,base,repo].join('\t');
function body(file){
 const text=readFileSync(new URL('../.github/workflows/'+file,import.meta.url),'utf8');
 const marker='        run: |\n';
 assert.equal(text.split(marker).length,2,'expected exactly one inline script');
 const lines=text.split(marker)[1].trimEnd().split('\n');
 assert.ok(lines.every(line=>line.startsWith('          ')));
 return lines.map(line=>line.slice(10)).join('\n');
}
const gate=body('ci.yml'), merge=body('auto-merge.yml');
function runGate(overrides={}){
 const env={...process.env,...Object.fromEntries(names.slice(0,5).map(n=>[n.toUpperCase()+'_RESULT','success'])),...overrides};
 const result=spawnSync('bash',['-c',gate],{env,encoding:'utf8'});
 assert.ifError(result.error);return result.status;
}
function runMerge(jobFixture=jobs,prFixture=pr,linkedFixture=linked,baseFixture=base){
 const cwd=mkdtempSync(join(tmpdir(),'astralis-ci-'));
 try{
  // Replace the gh client with an in-process shell stub. No network or token.
  const stub=`gh(){
   if [[ "$1" == api && "$3" == *'/attempts/2/jobs?per_page=100' ]]; then
     printf '%s\\n' "$JOB_FIXTURE"
   elif [[ "$1" == api && "$2" == *'/actions/runs/123' ]]; then
     printf '%s\\n' "$LINKED_FIXTURE"
   elif [[ "$1" == api && "$2" == *'/branches/main' ]]; then
     printf '%s\\n' "$BASE_FIXTURE"
   elif [[ "$1" == api && "$2" == *'/pulls/4' ]]; then
     [[ "$4" == *'.draft == false'* && "$4" == *'.mergeable_state == "clean"'* ]] || return 99
     printf '%s\\n' "$PR_FIXTURE"
   elif [[ "$1" == pr && "$2" == merge ]]; then
     printf '%s\\n' "$@" >> merge-call
   else return 98
   fi
  }
  `;
  const result=spawnSync('bash',['-c',stub+merge],{cwd,env:{PATH:process.env.PATH,GH_REPO:repo,HEAD_SHA:head,RUN_ID:'123',RUN_ATTEMPT:'2',JOB_FIXTURE:jobFixture,PR_FIXTURE:prFixture,LINKED_FIXTURE:linkedFixture,BASE_FIXTURE:baseFixture},encoding:'utf8'});
  assert.ifError(result.error);
  return {status:result.status,call:existsSync(join(cwd,'merge-call'))?readFileSync(join(cwd,'merge-call'),'utf8').trim().split('\n'):[]};
 }finally{rmSync(cwd,{recursive:true,force:true});}
}
test('CI gate passes only when every dependency succeeds',()=>{
 assert.equal(runGate(),0);
 for(const n of names.slice(0,5)) for(const status of ['failure','skipped','cancelled','']) assert.notEqual(runGate({[n.toUpperCase()+'_RESULT']:status}),0,n+' '+status);
});
test('auto-merge rejects absent, duplicate, skipped or failed mandatory jobs',()=>{
 for(const n of names){
  for(const fixture of [jobs.replace(n+'\tsuccess','').trim(),jobs+'\n'+n+'\tsuccess',jobs.replace(n+'\tsuccess',n+'\tskipped'),jobs.replace(n+'\tsuccess',n+'\tfailure')]){
   const result=runMerge(fixture);assert.notEqual(result.status,0);assert.deepEqual(result.call,[]);
  }
 }
});
test('auto-merge rejects unsuccessful extra jobs',()=>{
 const result=runMerge(jobs+'\nextra\tcancelled');assert.notEqual(result.status,0);assert.deepEqual(result.call,[]);
});
test('auto-merge ignores draft or otherwise ineligible PRs',()=>{
 assert.deepEqual(runMerge(jobs,''),{status:0,call:[]});
});
test('auto-merge rejects mismatched current PR head, repository or base',()=>{
 for(const fixture of [pr.replace(head,'stale'),pr.replace(repo,'other/fork'),pr.replace(base,'b'.repeat(40)),pr.slice(0,-repo.length)+'other/base']){
  const result=runMerge(jobs,fixture);assert.notEqual(result.status,0);assert.deepEqual(result.call,[]);
 }
});
test('auto-merge rejects missing, ambiguous or stale run association',()=>{
 for(const fixture of ['',linked+'\n'+linked,linked.replace(head,'stale'),linked.replace(base,'invalid')]){
  const result=runMerge(jobs,pr,fixture);assert.notEqual(result.status,0);assert.deepEqual(result.call,[]);
 }
 assert.notEqual(runMerge(jobs,pr,linked,'b'.repeat(40)).status,0);
 assert.deepEqual(runMerge(jobs,pr,linked,'b'.repeat(40)).call,[]);
});
test('auto-merge requests squash only for the exact tested head',()=>{
 assert.deepEqual(runMerge(),{status:0,call:['pr','merge','4','--repo',repo,'--auto','--squash','--match-head-commit',head]});
});

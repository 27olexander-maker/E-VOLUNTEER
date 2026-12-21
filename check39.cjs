const assert=require('node:assert/strict');
global.window={};global.location={search:'',assign(x){this.url=x}};
let nodes={};function el(id){return nodes[id]??={dataset:{},addEventListener(k,f){this[k]=f},setAttribute(){},removeAttribute(){},focus(){},showModal(){this.open=true}}}
global.document={getElementById:el,documentElement:{classList:{add(){}}},querySelectorAll:()=>[],addEventListener(k,f){this[k]=f}};
for(let f of ['config','programs','vacancies','app'])require('./site/'+f);
let {UAGZ_APP:A,UAGZ_PROGRAMS:P,UAGZ_VACANCIES:V}=window;
assert(A.live);assert.equal(V.length,12);assert.equal(new Set(V.map(v=>v.id)).size,12)
function click(dataset,id=''){document.click({target:{closest:()=>({dataset,id,matches:()=>id==='catalog',getAttribute:()=>''})}})}
function links(id){return [...el(id).innerHTML.matchAll(/data-apply href="([^"]+)"/g)].map(m=>new URL(m[1].replaceAll('&amp;','&')).searchParams)}
for(let l of ['uk','de']){
 el(l).click();let urls=links('programs');assert.equal(urls.length,15);
 click({},'catalog');assert.equal(links('dlgBody').length,12);
 for(let p of P.active){
 assert.equal(A.vacanciesFor(V,{program:p.id}).length,4)
 click({program:p.id});assert.equal(links('dlgBody').length,5)
 for(let r of p.roles){let x=V.find(v=>v.program===p.id&&v.role===r.id);assert(x);
 let q=urls.find(u=>u.get('entry.574937422').endsWith(': '+x.id));assert(q);assert.equal(q.get('entry.1810883159'),p.direction);assert(q.get('entry.574937422').includes(r.uk));
 click({vacancy:x.id});assert.equal(links('dlgBody')[0].toString(),q.toString());assert(el('dlgBody').innerHTML.includes(x.tasks[l].split('.')[0]));assert(!el('dlgBody').innerHTML.includes('undefined'))}
 }
 for(let p of P.waiting){click({lead:p.id});let s=new URL(location.url).searchParams.get('entry.574937422');assert(s.includes(p.title.uk)&&s.includes(P.leadRole.uk))}
 console.log(l,'PASS')
}

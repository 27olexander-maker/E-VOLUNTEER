const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const path=require('node:path');
const base=path.join(__dirname,'..','site');
const config=fs.readFileSync(path.join(base,'config.js'),'utf8');
const app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const ctx={window:{}};vm.runInNewContext(config,ctx);
const cfg=ctx.window.UAGZ_CONFIG;
const form='https://docs.google.com/forms/d/e/1FAIpQLSd3cMh2qvbMn_Z1fRN1fqeQU43cOey8N97ZM3YjObVtjDbopw/viewform';
assert.equal(cfg.formUrl,form);
assert.equal(cfg.mode,'production');
assert.equal(cfg.registrationEnabled,true);
assert.equal(cfg.privacyUrl,'https://volunteer.ua-zurich.ch/datenschutz.html');
assert.equal(cfg.codeUrl,'https://volunteer.ua-zurich.ch/kodex.html');
for(const f of ['datenschutz.html','kodex.html']){const h=fs.readFileSync(path.join(base,f),'utf8');assert.ok(!/\{\{|ENTWURF|Entwurf|Проєкт —|БЛОКЕР|FREIGABESPERRE|НЕ ПУБЛІКУВАТИ/.test(h),f+' has draft markers');}
const dsh=fs.readFileSync(path.join(base,'datenschutz.html'),'utf8');for(const m of ['UAGZ-A-01','Version: 2.0','UAGZ-VOL-001','Google Ireland Limited','Swiss-U.S. Data Privacy Framework','europe-west6','id="ua"','id="de"'])assert.ok(dsh.includes(m),'A-01 page lacks '+m);
function run(c){
 const els={};
 for(const id of ['apply','privacy','code','uk','de','status']){
  const a={attrs:{},dataset:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k];if(k==='href')delete this.href},addEventListener(k,v){this[k]=v}};
  els[id]=a;
 }
 const document={documentElement:{},getElementById:id=>els[id],querySelectorAll:()=>[]};
 vm.runInNewContext(app,{window:{UAGZ_CONFIG:c},URL,document});
 return {els,document};
}
const doc='https://docs.google.com/document/d/e/mock/pub';
const good={...cfg,mode:'production',registrationEnabled:true,privacyUrl:doc,codeUrl:doc};
assert.equal(run(cfg).els.apply.href,form);
const sbx={...cfg,mode:'sandbox',registrationEnabled:false};
assert.equal(run(sbx).els.apply.href,undefined);
assert.equal(run({...good,mode:'sandbox'}).els.apply.href,undefined);
assert.equal(run({...good,registrationEnabled:false}).els.apply.href,undefined);
assert.equal(run({...good,privacyUrl:''}).els.apply.href,undefined);
assert.equal(run({...good,codeUrl:''}).els.apply.href,undefined);
assert.equal(run({...good,formUrl:'https://docs.google.com/forms/d/private/edit'}).els.apply.href,undefined);
assert.equal(run({...good,formUrl:'https://evil.example/viewform'}).els.apply.href,undefined);
assert.equal(run(good).els.apply.href,form);
assert.equal(run({...good,privacyUrl:'https://ua-zurich.ch/privacy'}).els.apply.href,undefined);
assert.equal(run({...good,privacyUrl:'https://volunteer.ua-zurich.ch/privacy',codeUrl:'https://volunteer.ua-zurich.ch/code'}).els.apply.href,form);
assert.ok(fs.readFileSync(path.join(base,'index.html'),'utf8').includes('href="https://volunteer.ua-zurich.ch/"'));
const {els,document}=run(sbx);els.de.click();
assert.equal(document.documentElement.lang,'de');
assert.match(els.status.textContent,/deaktiviert/);
console.log('PASS: configuration, production config, legal pages, production gates, exact route, edit URL rejection, language switch.');

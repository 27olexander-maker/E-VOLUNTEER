'use strict';
// UAGZ E-VOLUNTEER — лендинг (завдання №37). Без зовнішніх бібліотек і запитів.
(function(){
const FORM_FIELD_DIRECTION='entry.1810883159'; // «У яких напрямах ви хотіли б долучитися?»
const FORM_FIELD_NOTE='entry.574937422';       // «Досвід, навички та сертифікати (необов’язково)»

const i18n={
 uk:{heroKicker:"УКРАЇНСЬКИЙ ЦЕНТР ІНТЕГРАЦІЇ",heroT1:"Реалізуймо свій потенціал",heroT2:"у Швейцарії разом!",heroLead:"Знайомся з людьми, застосовуй свій досвід і створюй разом із командою UAGZ програми для українців у Цюриху!",btnChoose:"Обрати програму ↓",btnVacancies:"Переглянути вакансії →",
  fmtT1:"Обери свій",fmtT2:"формат участі",f1h:"Волонтерство",f1p:"Зустрічай учасників Sprachcafé або допомагай готувати театральні вистави.",f1n:"Без оплати",f2h:"Робота у правлінні",f2p:"Визначай пріоритети UAGZ і плануй розвиток програм разом із командою.",f2n:"Виборна роль · на громадських засадах",f3h:"Офіційне працевлаштування",f3p:"Координуй програму або керуй командою за трудовим договором.",f3n:"За наявності оплачуваних вакансій",
  expKicker:"УЧАСТЬ У ПРОГРАМАХ UAGZ",expT1:"Твій досвід важливий",expT2:"для нашої спільноти",b1h:"Знайди своє коло",b1p:"Знайомся з людьми, які поділяють твої інтереси. Спілкуйся українською та практикуй німецьку.",b2h:"Застосуй свої знання",b2p:"Допоможи комусь підготуватися до співбесіди, проведи мовну зустріч або організуй подію.",b3h:"Впливай на життя громади",b3p:"Запропонуй ідею, збери команду й разом створіть програму, якої бракує українцям у Цюриху.",b4h:"Відкривай нові перспективи",b4p:"Спробуй себе в новій ролі, здобувай досвід у Швейцарії та знаходь партнерів для спільних проєктів чи власної справи.",btnChoose2:"Обрати програму →",
  actH:"Наші активні програми",actP:"Обери напрям, у якому хочеш реалізувати свій потенціал разом із нами.",team:"Формуємо команду:",examples:"Відкриті вакансії",more:"Детальніше про програму →",allVac:"Переглянути всі вакансії →",activeK:"АКТИВНІ ПРОГРАМИ UAGZ",
  waitK1:"ПРОГРАМИ UAGZ",waitK2:"ОЧІКУЮТЬ НА ЗАПУСК",waitT1:"Стань тим, хто",waitT2:"розпочне!",waitP:"У нас є ідеї та підготовлені програми. Можливо, саме твого досвіду та лідерства бракує для їхнього запуску.",leadBtn:"Хочу очолити програму →",
  steps:"Як долучитися",s1:"Заповни єдину анкету UAGZ.",s2:"Узгодь напрям і роль. Керівництво UAGZ зв’яжеться з тобою, щоб разом визначити твій напрям і роль.",s3:"Після офіційного оформлення та допуску отримай власний електронний робочий простір для участі в програмі та її реалізації.",info:"Інформація перед реєстрацією",privacy:"Політика конфіденційності",code:"Кодекс волонтера",
  back:"← Назад",close:"Закрити",catalog:"Вакансії UAGZ",search:"Пошук за вакансією",program:"Програма",allPrograms:"Усі програми",noVac:"Наразі відкритих вакансій немає",found:"Знайдено вакансій: ",
  apply:"Подати заявку →",applyOff:"Реєстрація зараз недоступна.",goal:"Мета програми",what:"Що ми робимо",needed:"Потрібно для запуску",openVac:"Відкриті вакансії",
  chooseDir:"Обери програму, яку хочеш очолити",chooseHint:"Програму й роль буде передано в анкету.",
  tasks:"Завдання",fmt_flex:"За домовленістю",req:"Що цінуємо",format:"Формат участі",lang:"Мова",place:"Місце",schedule:"Графік",pay:"Умови оплати",
  fmt_volunteer:"Волонтерство · без оплати",fmt_board:"Робота у правлінні · виборна роль на громадських засадах",fmt_employment:"Офіційне працевлаштування · трудовий договір",
  altHero:"Ілюстрація: команда планує програму за столом у Цюриху",altFormat:"Ілюстрація: підготовка заходу",altExp:"Ілюстрація: зустріч учасників програми"},
 de:{heroKicker:"UKRAINISCHES INTEGRATIONSZENTRUM",heroT1:"Gemeinsam unser Potenzial",heroT2:"in der Schweiz entfalten!",heroLead:"Lerne Menschen kennen, bring deine Erfahrung ein und gestalte mit dem UAGZ-Team Programme für Ukrainerinnen und Ukrainer in Zürich!",btnChoose:"Programm wählen ↓",btnVacancies:"Offene Stellen ansehen →",
  fmtT1:"Wähle deine",fmtT2:"Form der Mitwirkung",f1h:"Freiwilligenarbeit",f1p:"Empfange Teilnehmende im Sprachcafé oder hilf bei der Vorbereitung von Theateraufführungen.",f1n:"Unentgeltlich",f2h:"Ehrenamtliche Vorstandstätigkeit",f2p:"Bestimme die Prioritäten des UAGZ und plane die Entwicklung der Programme gemeinsam mit dem Team.",f2n:"Wahlamt · ehrenamtlich",f3h:"Anstellung bei UAGZ",f3p:"Koordiniere ein Programm oder leite ein Team im Rahmen eines Arbeitsvertrags.",f3n:"Sofern bezahlte Stellen offen sind",
  expKicker:"MITWIRKUNG IN DEN UAGZ-PROGRAMMEN",expT1:"Deine Erfahrung ist wichtig",expT2:"für unsere Gemeinschaft",b1h:"Finde deinen Kreis",b1p:"Lerne Menschen mit ähnlichen Interessen kennen. Sprich Ukrainisch und übe Deutsch.",b2h:"Bring dein Wissen ein",b2p:"Hilf jemandem bei der Vorbereitung auf ein Vorstellungsgespräch, leite ein Sprachtreffen oder organisiere eine Veranstaltung.",b3h:"Gestalte das Gemeinschaftsleben",b3p:"Bring eine Idee ein, stelle ein Team zusammen und schafft gemeinsam ein Programm, das Ukrainerinnen und Ukrainern in Zürich fehlt.",b4h:"Entdecke neue Perspektiven",b4p:"Probiere eine neue Rolle aus, sammle Erfahrung in der Schweiz und finde Partner für gemeinsame Projekte oder ein eigenes Unternehmen.",btnChoose2:"Programm wählen →",
  actH:"Unsere aktiven Programme",actP:"Wähle den Bereich, in dem du dein Potenzial gemeinsam mit uns entfalten möchtest.",team:"Wir bilden ein Team:",examples:"Offene Stellen",more:"Mehr zum Programm →",allVac:"Alle offenen Stellen ansehen →",activeK:"AKTIVE UAGZ-PROGRAMME",
  waitK1:"UAGZ-PROGRAMME",waitK2:"WARTEN AUF DEN START",waitT1:"Sei die Person, die",waitT2:"den Anfang macht!",waitP:"Wir haben Ideen und vorbereitete Programme. Vielleicht fehlt gerade deine Erfahrung und Führung für ihren Start.",leadBtn:"Ich möchte ein Programm leiten →",
  steps:"So kannst du mitmachen",s1:"Fülle das UAGZ-Anmeldeformular aus.",s2:"Kläre deinen Einsatzbereich und deine Rolle. Die UAGZ-Leitung meldet sich bei dir, um gemeinsam deinen Bereich und deine Rolle festzulegen.",s3:"Nach der offiziellen Aufnahme und Zulassung erhältst du einen eigenen digitalen Arbeitsbereich für deine Mitwirkung im Programm und dessen Umsetzung.",info:"Informationen vor der Anmeldung",privacy:"Datenschutzerklärung",code:"Verhaltenskodex",
  back:"← Zurück",close:"Schliessen",catalog:"Offene Stellen bei UAGZ",search:"Suche nach Stelle",program:"Programm",allPrograms:"Alle Programme",noVac:"Zurzeit gibt es keine offenen Stellen",found:"Gefundene Stellen: ",
  apply:"Bewerben →",applyOff:"Die Anmeldung ist zurzeit nicht verfügbar.",goal:"Ziel des Programms",what:"Was wir tun",needed:"Für den Start benötigt",openVac:"Offene Stellen",
  chooseDir:"Wähle das Programm, das du leiten möchtest",chooseHint:"Programm und Rolle werden ins Formular übernommen.",
  tasks:"Aufgaben",fmt_flex:"Nach Absprache",req:"Was uns wichtig ist",format:"Form der Mitwirkung",lang:"Sprache",place:"Ort",schedule:"Zeitplan",pay:"Vergütung",
  fmt_volunteer:"Freiwilligenarbeit · unentgeltlich",fmt_board:"Vorstandstätigkeit · Wahlamt, ehrenamtlich",fmt_employment:"Anstellung bei UAGZ · Arbeitsvertrag",
  altHero:"Illustration: Ein Team plant ein Programm an einem Tisch in Zürich",altFormat:"Illustration: Vorbereitung einer Veranstaltung",altExp:"Illustration: Treffen von Programmteilnehmenden"}
};

function respondentUrl(raw){try{const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||u.port)return false;return u.hostname==="volunteer.ua-zurich.ch"&&u.pathname==="/apply.html"||u.hostname==="docs.google.com"&&/^\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform\/?$/.test(u.pathname)||u.hostname==="forms.gle"&&/^\/[A-Za-z0-9]+\/?$/.test(u.pathname);}catch{return false}}
function approvedDocUrl(raw){try{const u=new URL(raw);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&((u.hostname==="docs.google.com"&&/^\/document\/d\/e\/[A-Za-z0-9_-]+\/pub\/?$/.test(u.pathname))||(u.hostname==="volunteer.ua-zurich.ch"&&u.pathname!=="/"));}catch{return false}}

const cfg=window.UAGZ_CONFIG||{};
const P=window.UAGZ_PROGRAMS||{active:[],waiting:[],leadRole:{id:'lead',uk:'',de:''}};
const V=Array.isArray(window.UAGZ_VACANCIES)?window.UAGZ_VACANCIES:[];
const docsReady=approvedDocUrl(cfg.privacyUrl)&&approvedDocUrl(cfg.codeUrl);
const live=cfg.mode==="production"&&cfg.registrationEnabled===true&&docsReady&&respondentUrl(cfg.formUrl);
const allPrograms=()=>[...P.active,...P.waiting];
const findProgram=id=>allPrograms().find(p=>p.id===id);
const findRole=(p,id)=>id===P.leadRole.id?(p.roles||[]).find(r=>r.id===id)||P.leadRole:(p.roles||[]).find(r=>r.id===id);

// Посилання на анкету з переданими програмою та роллю (Google Forms prefill).
function buildApplyUrl(formUrl,programId,roleId,vacancyId){
 if(!respondentUrl(formUrl))return null;
 const p=findProgram(programId);const r=p&&findRole(p,roleId);
 const u=new URL(formUrl);u.searchParams.set('usp','pp_url');
 if(p&&p.direction)u.searchParams.set(FORM_FIELD_DIRECTION,p.direction);
 if(p&&!r&&!roleId)u.searchParams.set(FORM_FIELD_NOTE,'UAGZ-Website · Programm / Програма: '+p.title.uk+' · Rolle / Роль: Ще обираю / Noch offen');
 if(p&&r){let note=`UAGZ-Website · Programm / Програма: ${p.title.uk}${p.title.de&&p.title.de!==p.title.uk?' / '+p.title.de:''} · Rolle / Роль: ${r.uk} / ${r.de}`;if(vacancyId)note+=` · Stelle / Вакансія: ${vacancyId}`;u.searchParams.set(FORM_FIELD_NOTE,note);}
 return u.toString();
}
function vacanciesFor(list,{program='',query='',role=''}={}){
 const q=String(query).trim().toLowerCase();
 return list.filter(v=>(!program||v.program===program)&&(!role||v.role===role)&&(!q||[v.title&&v.title.uk,v.title&&v.title.de,v.tasks&&v.tasks.uk,v.tasks&&v.tasks.de].join(' ').toLowerCase().includes(q)));
}
window.UAGZ_APP=Object.freeze({respondentUrl,approvedDocUrl,buildApplyUrl,vacanciesFor,live,i18n});

if(typeof document==='undefined'||!document.getElementById('programs'))return;

let L='uk';const t=k=>(i18n[L]&&i18n[L][k])||i18n.uk[k]||'';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tx=o=>o?(o[L]||o.uk||''):'';

function setLink(id,url,on){const a=$(id);if(!a)return;if(on){a.href=url;a.removeAttribute("aria-disabled");a.removeAttribute("tabindex");a.rel="noopener noreferrer";}else{a.removeAttribute("href");a.setAttribute("aria-disabled","true");a.setAttribute("tabindex","-1");}}
setLink("privacy",cfg.privacyUrl,docsReady);setLink("formLink",cfg.formUrl,live);setLink("code",cfg.codeUrl,docsReady);

function applyLink(programId,roleId,vacancyId){
 const url=live?buildApplyUrl(cfg.formUrl,programId,roleId,vacancyId):null;
 if(!url)return `<p class="btn btn-y wide" aria-disabled="true">${esc(t('apply'))}</p><p class="muted">${esc(t('applyOff'))}</p>`;
 return `<a class="btn btn-y wide" data-apply href="${esc(url)}" rel="noopener noreferrer">${esc(t('apply'))}</a>`;
}

// ---- №04 активні програми
function item(x){
 const p=findProgram(x.program),name=esc(tx(x.title)),de=L==='de';
 const link=applyLink(x.program,x.role,x.id).replace('btn btn-y wide','direct').replace(esc(t('apply')),name+' →');
 return `<li class="pick"><small>${esc(tx(p.title))}</small>${link}<button class="info39" type="button" data-vacancy="${esc(x.id)}" aria-label="${de?'Aufgaben':'Обов’язки'} · ${name}">${de?'Aufgaben ansehen':'Переглянути обов’язки'}</button></li>`;
}
function renderPrograms(){
 const n=P.active.length;
 $('programs').innerHTML=P.active.map((p,i)=>`<article class="prog" id="prog-${p.id}" aria-labelledby="pt-${p.id}">
 <header class="proghead"><p class="progk"><span>${esc(t('activeK'))}</span><span class="yellow">${String(i+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}</span></p>
 <h3 id="pt-${p.id}">${esc(tx(p.title))}</h3><p class="yellow progsub">${esc(tx(p.sub))}</p></header>
 <img src="${p.img}" alt="${esc(tx(p.alt))}" loading="lazy" width="941" height="442">
 <div class="progbody"><p>${esc(tx(p.text))}</p>
 <button type="button" class="teamtoggle" aria-expanded="true" aria-controls="roles-${p.id}"><span class="teamh">${esc(t('team'))}</span><span class="teams">${esc(t('examples'))}</span><span class="chev" aria-hidden="true"></span></button>
 <ul class="choices" id="roles-${p.id}">${V.filter(x=>x.program===p.id).map(item).join('')}</ul>
 <button type="button" class="btn btn-y wide" data-program="${p.id}">${esc(t('more'))}</button>
 <div class="join39">${applyLink(p.id,null,null).replace(esc(t('apply')),L==='de'?'Ohne Rollenwahl zum Formular →':'Долучитися без вибору ролі →')}</div>
 <button type="button" class="linkbtn" data-open-catalog="">${esc(t('allVac'))}</button></div></article>`).join('');
}
// ---- №05 програми, що очікують на запуск
function renderWaiting(){
 $('waiting').innerHTML=P.waiting.map(w=>`<button type="button" class="wcard" data-waiting="${w.id}"><img src="${w.img}" alt="" loading="lazy" width="488" height="258"><span>${esc(tx(w.title))}</span></button>`).join('');
}

// ---- діалог (каталог і деталі відкриваються лише за дією користувача)
const dlg=$('dlg');let stack=[];let lastFocus=null;
function view(v){const b=$('dlgBody');
 if(v.type==='catalog'){
  const list=vacanciesFor(V,{program:v.program||'',query:v.query||''});
  b.innerHTML=`<h2 id="dlgTitle">${esc(t('catalog'))}</h2><div class="filters"><label>${esc(t('search'))}<input id="vq" type="search" value="${esc(v.query||'')}" autocomplete="off"></label><label>${esc(t('program'))}<select id="vp"><option value="">${esc(t('allPrograms'))}</option>${P.active.map(p=>`<option value="${p.id}"${p.id===v.program?' selected':''}>${esc(tx(p.title))}</option>`).join('')}</select></label></div><div id="vlist">${vacList(list)}</div>`;
  const upd=()=>{v.query=$('vq').value;v.program=$('vp').value;$('vlist').innerHTML=vacList(vacanciesFor(V,{program:v.program,query:v.query}));};
  $('vq').addEventListener('input',upd);$('vp').addEventListener('change',upd);
 }else if(v.type==='program'){
  const p=findProgram(v.id);const vac=vacanciesFor(V,{program:p.id});
  b.innerHTML=`<p class="eyebrow dk">${esc(t('activeK'))}</p><h2 id="dlgTitle">${esc(tx(p.title))}</h2><p class="progsub dk">${esc(tx(p.sub))}</p><img class="dlgimg" src="${p.img}" alt="${esc(tx(p.alt))}"><p>${esc(tx(p.text))}</p><h3>${esc(t('openVac'))}</h3>${vacList(vac)}${applyLink(p.id,null,null).replace(esc(t('apply')),L==='de'?'Weiter zum Formular →':'Перейти до анкети →')}`;
 }else if(v.type==='vacancy'){
  const x=V.find(q=>q.id===v.id);const p=findProgram(x.program);
  const row=(k,val)=>val?`<dt>${esc(t(k))}</dt><dd>${esc(tx(val))}</dd>`:'';
  b.innerHTML=`<p class="eyebrow dk">${esc(p?tx(p.title):'')}</p><h2 id="dlgTitle">${esc(tx(x.title))}</h2><dl class="vac"><dt>${esc(t('tasks'))}</dt><dd><ul>${tx(x.tasks).split(/(?<=\.) /).map(z=>`<li>${esc(z)}</li>`).join('')}</ul></dd>${row('req',x.requirements)}<dt>${esc(t('format'))}</dt><dd>${esc(t('fmt_'+x.format))}</dd>${row('lang',x.language)}${row('place',x.place)}${row('schedule',x.schedule)}${x.format==='board'?'':row('pay',x.pay)}</dl>${applyLink(x.program,x.role,x.id)}`;
 }else if(v.type==='waiting'){
  const w=findProgram(v.id);const r=P.leadRole;
  b.innerHTML=`<p class="eyebrow dk">${esc(t('waitK1'))} — ${esc(t('waitK2'))}</p><h2 id="dlgTitle">${esc(tx(w.title))}</h2><p class="progsub dk">${esc(tx(w.full))}</p><img class="dlgimg" src="${w.img}" alt=""><h3>${esc(t('goal'))}</h3><p>${esc(tx(w.goal))}</p><h3>${esc(t('what'))}</h3><p>${esc(tx(w.what))}</p><h3>${esc(t('needed'))}</h3><ul class="plain"><li>${esc(tx(r))}</li></ul>${applyLink(w.id,r.id)}`;
 }else if(v.type==='choose'){
  b.innerHTML=`<h2 id="dlgTitle">${esc(t('chooseDir'))}</h2><p class="muted">${esc(t('chooseHint'))}</p><div class="choose">${P.waiting.map(w=>`<button type="button" class="wchip" ${live?'':'disabled'} data-lead="${w.id}">${esc(tx(w.title))}</button>`).join('')}</div>`;
 }else if(v.type==='lead'){
  const w=findProgram(v.id);
  b.innerHTML=`<p class="eyebrow dk">${esc(t('waitK1'))} — ${esc(t('waitK2'))}</p><h2 id="dlgTitle">${esc(tx(w.title))}</h2><p><strong>${esc(tx(P.leadRole))}</strong></p>${applyLink(w.id,P.leadRole.id)}`;
 }
 $('dlgBack').hidden=stack.length<2;
 const h=$('dlgTitle');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
}
function vacList(list){
 if(!list.length)return `<p class="empty" role="status">${V.length?(L==='de'?'Keine Treffer. Bitte ändere die Suche.':'Збігів немає. Зміни запит або фільтр.'):esc(t('noVac'))}</p>`;
 return `<p class="muted">${esc(t('found'))}${list.length}</p><ul class="choices">${list.map(item).join('')}</ul>`;
}
function open(v){if(!dlg.open){lastFocus=document.activeElement;stack=[];}stack.push(v);view(v);if(!dlg.open){if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');}document.documentElement.classList.add('noscroll');dlg.scrollTop=0;}
function back(){if(stack.length>1){stack.pop();view(stack[stack.length-1]);}}
function close(){if(dlg.open){dlg.close?dlg.close():dlg.removeAttribute('open');}}
dlg.addEventListener('close',()=>{stack=[];document.documentElement.classList.remove('noscroll');if(lastFocus&&lastFocus.focus)lastFocus.focus();});
dlg.addEventListener('click',e=>{if(e.target===dlg)close();});
$('dlgClose').addEventListener('click',close);$('dlgBack').addEventListener('click',back);

document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 if(el.matches('[data-open-catalog]')){open({type:'catalog',program:el.getAttribute('data-open-catalog')||'',query:''});}
 else if(el.matches('.teamtoggle')){const ul=$(el.getAttribute('aria-controls'));const o=el.getAttribute('aria-expanded')==='true';el.setAttribute('aria-expanded',String(!o));ul.hidden=o;}
 else if(el.dataset.program){open({type:'program',id:el.dataset.program});}
 else if(el.dataset.vacancy){open({type:'vacancy',id:el.dataset.vacancy});}
 else if(el.dataset.waiting){open({type:'waiting',id:el.dataset.waiting});}
 else if(el.id==='leadBtn'){open({type:'choose'});}
 else if(el.dataset.lead){if(live&&!el.disabled){el.disabled=true;setTimeout(()=>el.disabled=false,3000);location.assign(buildApplyUrl(cfg.formUrl,el.dataset.lead,P.leadRole.id));}}
 else if(el.hasAttribute('data-apply')){ // захист від повторного натискання
  if(el.dataset.busy){e.preventDefault();return;}el.dataset.busy='1';el.setAttribute('aria-disabled','true');setTimeout(()=>{delete el.dataset.busy;el.removeAttribute('aria-disabled');},4000);}
});

function lang(l){L=l;document.documentElement.lang=l;
 document.querySelectorAll("[data-i]").forEach(el=>{const v=i18n[l][el.dataset.i];if(v!=null)el.textContent=v;});
 document.querySelectorAll("[data-alt]").forEach(el=>el.alt=i18n[l][el.dataset.alt]||'');
 document.querySelectorAll("[data-i-aria]").forEach(el=>el.setAttribute('aria-label',i18n[l][el.dataset.iAria]));
 for(const k of ["uk","de"])$(k).setAttribute("aria-pressed",String(k===l));
 const open=[...document.querySelectorAll('.teamtoggle[aria-expanded="true"]')].map(b=>b.getAttribute('aria-controls'));
 renderPrograms();renderWaiting();
 open.forEach(id=>{const b=document.querySelector(`[aria-controls="${id}"]`);if(b){b.setAttribute('aria-expanded','true');$(id).hidden=false;}});
 if(dlg.open&&stack.length)view(stack[stack.length-1]);
 try{localStorage.setItem('uagz-lang',l);}catch{}
}
for(const k of ["uk","de"])$(k).addEventListener("click",()=>lang(k));
let start='uk';try{const s=localStorage.getItem('uagz-lang');if(s==='de')start='de';}catch{}
if(/[?&]lang=de\b/.test(location.search))start='de';
lang(start);
})();

// QA для volunteer.ua-zurich.ch (оновлено для завдання №37). Запуск: node qa/check.cjs
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const base=path.join(__dirname,'..','site');
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const ctx={window:{},URL};vm.runInNewContext(read('config.js'),ctx);
const cfg=ctx.window.UAGZ_CONFIG;
const form='https://volunteer.ua-zurich.ch/apply.html';
// 1. Чинний режим реєстрації не змінено
assert.equal(cfg.formUrl,form);assert.equal(cfg.mode,'production');assert.equal(cfg.registrationEnabled,true);
assert.equal(cfg.privacyUrl,'https://volunteer.ua-zurich.ch/datenschutz.html');assert.equal(cfg.codeUrl,'https://volunteer.ua-zurich.ch/kodex.html');
// 2. Публічні документи A-01 / A-03 без чернеткових позначок
for(const f of ['datenschutz.html','kodex.html'])assert.ok(!/\{\{|ENTWURF|Entwurf|Проєкт —|БЛОКЕР|FREIGABESPERRE|НЕ ПУБЛІКУВАТИ/.test(read(f)),f+' has draft markers');
const dsh=read('datenschutz.html');for(const m of ['UAGZ-A-01','Version: 2.0','UAGZ-VOL-001','id="ua"','id="de"'])assert.ok(dsh.includes(m),'A-01 page lacks '+m);
// 3. Логіка застосунку (без DOM)
function load(c,vac=[]){const w={UAGZ_CONFIG:c,UAGZ_VACANCIES:vac};const x={window:w,URL};vm.runInNewContext(read('programs.js'),x);vm.runInNewContext(read('app.js'),x);return w.UAGZ_APP;}
const app=load(cfg);const P=(()=>{const x={window:{}};vm.runInNewContext(read('programs.js'),x);return x.window.UAGZ_PROGRAMS;})();
assert.equal(app.live,true,'production config must be live');
for(const bad of [{...cfg,mode:'sandbox'},{...cfg,registrationEnabled:false},{...cfg,privacyUrl:''},{...cfg,codeUrl:''},{...cfg,formUrl:'https://docs.google.com/forms/d/private/edit'},{...cfg,formUrl:'https://evil.example/viewform'},{...cfg,privacyUrl:'https://ua-zurich.ch/privacy'}])assert.equal(load(bad).live,false);
// 4. Обсяг: 3 активні програми (P02/P01/P05) і 6 карток №05 у затвердженому порядку
assert.equal(JSON.stringify(P.active.map(p=>p.code)),JSON.stringify(['P02','P01','P05']));
assert.equal(JSON.stringify(P.waiting.map(p=>p.title.uk)),JSON.stringify(['Спорт і рух','Культурна спадщина','Підтримка сімей','Продовольча допомога','Музика й культура','Екологія']));
for(const p of P.active)assert.equal(p.roles.length,4);
// 5. Передавання програми й ролі в анкету (prefill), з усіх трьох входів
const FORM_DIRS=['Integration / Інтеграція','Bildung und Sprachcafé / Освіта та Sprachcafé','Familien-, Kinder- und Jugendbereich / Сімейний, дитячий і молодіжний напрям','Humanitäre Hilfe / Гуманітарна допомога','Employment and career / Працевлаштування та кар’єра','Sport und Gesundheit / Спорт і здоров’я','Fundraising und Kommunikation / Фандрейзинг і комунікація','IT, Recht, Finanzen und Administration / ІТ, право, фінанси й адміністрація','Freiwilligenzentrum / Волонтерський центр'];
for(const p of [...P.active,...P.waiting]){if(p.direction)assert.ok(FORM_DIRS.includes(p.direction),'unknown form option '+p.direction);}
const u1=new URL(app.buildApplyUrl(form,'sprachcafe','trainer'));
assert.equal(u1.origin+u1.pathname,form);assert.equal(u1.searchParams.get('usp'),'pp_url');
assert.equal(u1.searchParams.get('entry.1810883159'),'Bildung und Sprachcafé / Освіта та Sprachcafé');
assert.match(u1.searchParams.get('entry.574937422'),/Мовна інтеграція.*Тренер німецької мови/);
const u2=new URL(app.buildApplyUrl(form,'ecology','lead'));assert.equal(u2.searchParams.get('entry.1810883159'),null);assert.match(u2.searchParams.get('entry.574937422'),/Екологія.*Керівник програми/);
const u3=new URL(app.buildApplyUrl(form,'beruf','hr','TEST-01'));assert.match(u3.searchParams.get('entry.574937422'),/TEST-01/);
assert.equal(app.buildApplyUrl('https://evil.example/viewform','beruf','hr'),null);
// 6. Каталог: одне джерело, пошук за програмою та вакансією, порожній стан
const T=[{id:'TEST-01',program:'beruf',role:'hr',format:'employment',title:{uk:'HR-спеціаліст (тест)',de:'HR (Test)'}},{id:'TEST-02',program:'sprachcafe',role:'trainer',format:'volunteer',title:{uk:'Тренер німецької мови (тест)',de:'Deutschtrainer (Test)'}},{id:'TEST-03',program:'beruf',role:'lead',format:'board',title:{uk:'Член правління (тест)',de:'Vorstand (Test)'}}];
assert.equal(app.vacanciesFor(T,{program:'beruf'}).length,2);assert.equal(app.vacanciesFor(T,{query:'тренер'}).length,1);assert.equal(app.vacanciesFor(T,{query:'deutsch'}).length,1);assert.equal(app.vacanciesFor(T,{program:'theater'}).length,0);
const vx={window:{}};vm.runInNewContext(read('vacancies.js'),vx);assert.ok(Array.isArray(vx.window.UAGZ_VACANCIES));
for(const v of vx.window.UAGZ_VACANCIES){assert.ok(['volunteer','board','employment','flex'].includes(v.format));assert.ok([...P.active,...P.waiting].some(p=>p.id===v.program));}
// 7. Тексти UA/DE повні, затверджені формулювання присутні дослівно
const i=app.i18n;assert.equal(JSON.stringify(Object.keys(i.uk).sort()),JSON.stringify(Object.keys(i.de).sort()));
const html=read('index.html');for(const k of new Set([...html.matchAll(/data-i="([^"]+)"/g)].map(m=>m[1])))assert.ok(k in i.uk,'missing i18n '+k);
for(const s of ['Реалізуймо свій потенціал','у Швейцарії разом!','Знайомся з людьми, застосовуй свій досвід і створюй разом із командою UAGZ програми для українців у Цюриху!','Зустрічай учасників Sprachcafé або допомагай готувати театральні вистави.','Визначай пріоритети UAGZ і плануй розвиток програм разом із командою.','Координуй програму або керуй командою за трудовим договором.','За наявності оплачуваних вакансій','Спробуй себе в новій ролі, здобувай досвід у Швейцарії та знаходь партнерів для спільних проєктів чи власної справи.','У нас є ідеї та підготовлені програми. Можливо, саме твого досвіду та лідерства бракує для їхнього запуску.','Наразі відкритих вакансій немає','разом створюють вистави німецькою мовою.','Керівництво UAGZ зв’яжеться з тобою, щоб разом визначити твій напрям і роль.','Після офіційного оформлення та допуску отримай власний електронний робочий простір для участі в програмі та її реалізації.'])assert.ok(html.includes(s)||Object.values(i.uk).includes(s)||read('programs.js').includes(s),'approved text missing: '+s);
assert.ok(!html.includes('не є автоматичним допуском'),'notice must be removed (зауваження №1/5)');
assert.equal(vx.window.UAGZ_VACANCIES.length,12);assert.equal(new Set(vx.window.UAGZ_VACANCIES.map(v=>v.id)).size,12);for(const p of P.active)assert.equal(vx.window.UAGZ_VACANCIES.filter(v=>v.program===p.id).length,4);
assert.ok(html.includes('<span>Ukrainisches Integrations- und</span><span>Gemeinschaftszentrum Zürich</span>'));assert.ok(html.includes('id="formLink"'));
// 8. Шапка/футер: без іконки U і «Volunteer Hub»; футер чинний
assert.ok(!/class="logo"|Volunteer Hub/.test(html));assert.ok(html.includes('Ukrainisches Integrations- und Gemeinschaftszentrum Zürich Verein · UAGZ')&&html.includes('href="https://volunteer.ua-zurich.ch/"'));
// 9. Без кодів програм на сторінці і без зовнішніх ресурсів
assert.ok(!/P0\d/.test(html));assert.ok(!/<(script|link|img)[^>]+(src|href)="https?:/.test(html));
for(const p of [...P.active,...P.waiting])assert.ok(fs.existsSync(path.join(base,p.img)),'missing image '+p.img);
// 10. Анкета на сайті (EV7): затверджені тексти дослівно, адреса прийому, без зовнішніх ресурсів
const ap=read('apply.html');for(const s of ['🎉 Вітаємо! Вашу заявку до UAGZ успішно подано!','Дякуємо, що вирішили долучитися до Українського інтеграційного та громадського центру Цюриха. Далі — кілька простих кроків:','Крок 1. Підключіть Telegram просто зараз.','Натисніть кнопку нижче, відкриється наш бот @UAGZ_GemeinsamBot, натисніть у ньому «Start». Telegram — наш основний канал зв’язку з волонтерами: рішення, документи й усі повідомлення ви отримуватимете саме там.','Крок 2. Перевірте пошту.','Ми надіслали вам вітальний лист. Якщо його немає — загляньте в папку «Спам».','Крок 3. Очікуйте на розгляд.','Президент UAGZ особисто розгляне вашу заявку. За потреби ми запросимо вас на коротку розмову — повідомлення прийде в Telegram.','Крок 4. Ознайомтеся з документами.','Після позитивного рішення ви отримаєте свої документи волонтера й підтвердите кожен кнопкою «Приймаю» в Telegram.','Крок 5. Ласкаво просимо до команди!','Після підписання угоди та короткого інструктажу ви отримаєте допуск і доступ до своєї робочої папки.','До зустрічі в Telegram! 💙💛','Підключити Telegram'])assert.ok(ap.includes(s),'apply.html lacks '+s);
assert.ok(!/<(script|link|img)[^>]+(src|href)="https?:/.test(ap));assert.match(cfg.intakeUrl,/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/);
const aj=read('apply.js');for(const s of ['Integration / Інтеграція','Flexibel / Гнучко','Ich habe die Datenschutzinformation A-01, Version 2.0, erhalten und zur Kenntnis genommen. / Я отримав(ла) та ознайомився(лась) з інформацією про обробку даних A-01 редакції 2.0.','Ich bestätige, dass ich mindestens 18 Jahre alt bin. / Підтверджую, що мені виповнилося 18 років.',"'entry.1810883159'","'entry.574937422'"])assert.ok(aj.includes(s),'apply.js lacks '+s);
console.log('PASS: production config unchanged, legal pages, gates, scope 01–07, program/role prefill, catalog search & empty state, UA/DE keys, approved texts, header/footer, no codes, images.');

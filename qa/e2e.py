# Браузерні тести лендингу (Playwright + Chrome). Запуск: python3 qa/e2e.py http://localhost:8765/
import sys, json, re
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/'
FORM='docs.google.com/forms'
TESTVAC="""'use strict';window.UAGZ_VACANCIES=Object.freeze([
{id:'TEST-01',program:'beruf',role:'hr',format:'employment',title:{uk:'HR-спеціаліст (ТЕСТ)',de:'HR-Fachperson (TEST)'},tasks:{uk:'Тестове завдання',de:'Testaufgabe'},requirements:{uk:'Тест',de:'Test'},language:{uk:'UA/DE',de:'UA/DE'},place:{uk:'Цюрих',de:'Zürich'},schedule:{uk:'Тест',de:'Test'},pay:{uk:'Тест',de:'Test'}},
{id:'TEST-02',program:'sprachcafe',role:'trainer',format:'volunteer',title:{uk:'Тренер німецької мови (ТЕСТ)',de:'Deutschtrainer/in (TEST)'},tasks:{uk:'Т',de:'T'}},
{id:'TEST-03',program:'beruf',role:'lead',format:'board',title:{uk:'Член правління (ТЕСТ)',de:'Vorstand (TEST)'},pay:{uk:'НЕ ПОВИННО ПОКАЗУВАТИСЬ',de:'X'}}]);"""
res=[];fail=[]
def ok(name,cond,info=''):
    (res if cond else fail).append(f"{'PASS' if cond else 'FAIL'} {name} {info}".strip())
def note(u):
    q=parse_qs(urlparse(u).query);return q.get('entry.574937422',[''])[0],q.get('entry.1810883159',[''])[0]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for lang in ['uk','de']:
      for w in [360,390,768,1440]:
        ctx=b.new_context(viewport={'width':w,'height':800})
        pg=ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        formreq=[];ctx.route(re.compile(r'https://docs\.google\.com/forms/.*'),lambda r:(formreq.append(r.request.url),r.fulfill(status=200,body='TEST FORM STUB')))
        pg.goto(BASE+('?lang=de' if lang=='de' else ''));pg.wait_for_load_state('networkidle')
        tag=f'[{lang} {w}]'
        ok(tag+' html lang',pg.evaluate('document.documentElement.lang')==lang)
        ov=pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth');ok(tag+' no horizontal overflow',ov<=0,str(ov))
        clipped=pg.evaluate('''[...document.querySelectorAll('.btn,.linkbtn,.lang button,h1,h2,h3,.wcard span')].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+1)).map(e=>e.textContent.trim().slice(0,30))''')
        ok(tag+' text/buttons not clipped',not clipped,json.dumps(clipped,ensure_ascii=False))
        yellow=pg.evaluate("getComputedStyle(document.getElementById('%s')).color"%lang);ok(tag+' active lang yellow',yellow=='rgb(255, 207, 31)',yellow)
        ok(tag+' 7 blocks + footer',pg.evaluate("['s01','s02','s03','s04','s05','s06','s07'].every(i=>document.getElementById(i))&&!!document.querySelector('footer a[href=\"https://volunteer.ua-zurich.ch/\"]')"))
        # 01 → 04
        pg.click('#s01 a[href="#s04"]');pg.wait_for_timeout(900)
        ok(tag+' 01 choose → #s04',pg.evaluate("Math.abs(document.getElementById('s04').getBoundingClientRect().top)<120"))
        # 01 vacancies → catalog empty
        pg.evaluate("scrollTo({top:0,behavior:'instant'})");pg.click('#s01 [data-open-catalog]')
        ok(tag+' 01 vacancies opens catalog',pg.is_visible('#dlg') and pg.is_visible('#vq') and pg.is_visible('#vp'))
        ok(tag+' empty catalog message',pg.locator('.empty').inner_text().strip() in ['Наразі відкритих вакансій немає','Zurzeit gibt es keine offenen Stellen'])
        pg.keyboard.press('Escape');ok(tag+' Esc closes dialog',not pg.is_visible('#dlg'))
        # 02 / 03 buttons
        pg.click('#s02 [data-open-catalog]');ok(tag+' 02 vacancies → catalog',pg.is_visible('#vq'));pg.click('#dlgClose')
        pg.click('#s03 a[href="#s04"]');pg.wait_for_timeout(900);ok(tag+' 03 choose → #s04',pg.evaluate("Math.abs(document.getElementById('s04').getBoundingClientRect().top)<120"))
        # 04 programs
        for pid,rid,rname in [('sprachcafe','trainer','Тренер німецької мови'),('beruf','hr','HR-спеціаліст'),('theater','director','Режисер')]:
            t=pg.locator(f'[aria-controls="roles-{pid}"]');ok(tag+f' {pid} roles collapsed',t.get_attribute('aria-expanded')=='false' and not pg.is_visible(f'#roles-{pid}'))
            t.click();ok(tag+f' {pid} one tap expands 4 roles',pg.locator(f'#roles-{pid} li').count()==4 and pg.is_visible(f'#roles-{pid}'))
            pg.click(f'#roles-{pid} [data-role="{pid}:{rid}"]');href=pg.locator('#dlgBody a[data-apply]').get_attribute('href')
            n,d=note(href);ok(tag+f' {pid}/{rid} prefill role',rname in n,n[:90])
            pg.click('#dlgClose')
            pg.click(f'#prog-{pid} [data-program="{pid}"]');ok(tag+f' {pid} details',pg.is_visible('#dlgTitle'))
            pg.click(f'#dlgBody [data-role="{pid}:lead"]');ok(tag+f' {pid} role from details',pg.is_visible('#dlgBack'))
            pg.click('#dlgBack');ok(tag+f' {pid} back to list',pg.locator('#dlgBody .roles li').count()==4)
            pg.click('#dlgClose')
        # 05 six cards
        names=pg.eval_on_selector_all('.wcard span','e=>e.map(x=>x.textContent)');ok(tag+' 05 six cards',len(names)==6,str(names))
        cols=pg.evaluate("new Set([...document.querySelectorAll('.wcard')].map(e=>Math.round(e.getBoundingClientRect().left))).size");ok(tag+' 05 two columns',cols==2)
        for i in range(6):
            pg.locator('.wcard').nth(i).click()
            href=pg.locator('#dlgBody a[data-apply]').get_attribute('href');n,d=note(href)
            ok(tag+f' 05 card {i+1} opens + lead prefill',pg.locator('#dlgBody h3').count()==3 and 'Керівник програми' in n and names[i].split()[0] in pg.inner_text('#dlgTitle'))
            pg.click('#dlgClose')
        # Lead button: no direction → choose → lead
        pg.click('#leadBtn');ok(tag+' lead: choose direction first',pg.locator('.wchip').count()==6 and pg.locator('#dlgBody a[data-apply]').count()==0)
        pg.locator('.wchip').nth(3).click();n,d=note(pg.locator('#dlgBody a[data-apply]').get_attribute('href'))
        ok(tag+' lead → prefill program+role','Продовольча допомога' in n and 'Керівник програми' in n and d.startswith('Humanitäre'))
        # Duplicate click protection
        a=pg.locator('#dlgBody a[data-apply]');pg.evaluate("document.querySelector('#dlgBody a[data-apply]').addEventListener('click',e=>{window.__c=(window.__c||0)+(e.defaultPrevented?0:1);e.preventDefault()})")
        a.click();a.click(force=True);ok(tag+' double click → one navigation',pg.evaluate('window.__c')==1,str(pg.evaluate('window.__c')))
        pg.click('#dlgClose')
        # Keyboard: focus card, Enter, Esc returns focus
        pg.locator('.wcard').first.focus();pg.keyboard.press('Enter');ok(tag+' keyboard opens 05 card',pg.is_visible('#dlg'))
        pg.keyboard.press('Escape');ok(tag+' focus returns to card',pg.evaluate("document.activeElement.classList.contains('wcard')"))
        pg.locator('#leadBtn').focus();pg.keyboard.press('Enter');pg.keyboard.press('Tab');pg.keyboard.press('Enter') if False else None
        pg.keyboard.press('Escape')
        # 07 documents
        for i,f in [('privacy','datenschutz.html'),('code','kodex.html')]:
            h=pg.get_attribute('#'+i,'href');ok(tag+f' 07 {i} link public',h=='https://volunteer.ua-zurich.ch/'+f)
        ok(tag+' notice visible',pg.is_visible('#s07 p'))
        ok(tag+' no JS errors',not errs,str(errs))
        ok(tag+' no form request made during tests',not formreq,str(formreq))
        ctx.close()
    # Test vacancies (test data injected, not published)
    for lang in ['uk','de']:
        ctx=b.new_context(viewport={'width':390,'height':800});pg=ctx.new_page()
        ctx.route('**/vacancies.js',lambda r:r.fulfill(status=200,content_type='text/javascript',body=TESTVAC))
        pg.goto(BASE+('?lang=de' if lang=='de' else ''));pg.wait_for_load_state('networkidle');tag=f'[{lang} test-vacancies]'
        pg.click('#s01 [data-open-catalog]');ok(tag+' catalog lists 3',pg.locator('.vaclist li').count()==3)
        pg.select_option('#vp','beruf');ok(tag+' filter by program',pg.locator('.vaclist li').count()==2)
        pg.select_option('#vp','');pg.fill('#vq','тренер' if lang=='uk' else 'deutsch');ok(tag+' search by vacancy',pg.locator('.vaclist li').count()==1)
        pg.fill('#vq','zzz');ok(tag+' search no result → empty msg',pg.is_visible('.empty'))
        pg.fill('#vq','');pg.click('[data-vacancy="TEST-01"]');n,d=note(pg.locator('#dlgBody a[data-apply]').get_attribute('href'))
        txt=pg.inner_text('#dlgBody');ok(tag+' vacancy card fields',all(k in txt for k in (['Завдання','Вимоги','Формат участі','Мова','Місце','Графік','Умови оплати'] if lang=='uk' else ['Aufgaben','Anforderungen','Form der Mitwirkung','Sprache','Ort','Zeitplan','Vergütung'])))
        ok(tag+' vacancy → prefill program/role/vacancy','HR-спеціаліст' in n and 'TEST-01' in n and d.startswith('Employment'))
        pg.click('#dlgBack');pg.click('[data-vacancy="TEST-03"]');txt=pg.inner_text('#dlgBody')
        ok(tag+' board not shown as employment contract',('трудовий договір' not in txt and 'Arbeitsvertrag' not in txt) and 'НЕ ПОВИННО' not in txt)
        pg.click('#dlgClose');pg.click('#prog-beruf [data-program="beruf"]');ok(tag+' program shows its vacancies (same source)',pg.locator('#dlgBody .vaclist li').count()==2)
        pg.click('#dlgClose');pg.click('[aria-controls="roles-sprachcafe"]');pg.click('[data-role="sprachcafe:trainer"]');ok(tag+' role shows matching vacancy',pg.locator('#dlgBody .vaclist li').count()==1)
        ctx.close()
    # Registration disabled → no apply links (gate)
    ctx=b.new_context(viewport={'width':390,'height':800});pg=ctx.new_page()
    ctx.route('**/config.js',lambda r:r.fulfill(status=200,content_type='text/javascript',body="window.UAGZ_CONFIG=Object.freeze({mode:'sandbox',registrationEnabled:false,formUrl:'',privacyUrl:'',codeUrl:''});"))
    pg.goto(BASE);pg.wait_for_load_state('networkidle');pg.locator('.wcard').first.click()
    ok('[gate] registration off → no apply link',pg.locator('#dlgBody a[data-apply]').count()==0 and pg.is_visible('#dlgBody .muted'))
    ctx.close();b.close()
print('\n'.join(res+fail));print(f'\nTOTAL {len(res)} passed, {len(fail)} failed')
sys.exit(1 if fail else 0)

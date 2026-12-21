# Браузерні тести лендингу (завдання №37 + №39). Запуск: python3 -m http.server -d site 8765 & python3 qa/e2e.py http://localhost:8765/
import sys, json, re
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/'
FORM='https://docs.google.com/forms/d/e/1FAIpQLSd3cMh2qvbMn_Z1fRN1fqeQU43cOey8N97ZM3YjObVtjDbopw/viewform'
res=[];fail=[]
def ok(n,c,i=''): (res if c else fail).append(f"{'PASS' if c else 'FAIL'} {n} {i}".strip())
def q(u):
    x=parse_qs(urlparse(u).query);return x.get('entry.574937422',[''])[0],x.get('entry.1810883159',[None])[0],u.split('?')[0]
DIR={'sprachcafe':'Bildung und Sprachcafé / Освіта та Sprachcafé','beruf':'Employment and career / Працевлаштування та кар’єра','theater':'Familien-, Kinder- und Jugendbereich / Сімейний, дитячий і молодіжний напрям'}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for lang in ['uk','de']:
      for w in [360,390,768,1440]:
        ctx=b.new_context(viewport={'width':w,'height':800});pg=ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        ctx.route(re.compile(r'https://docs\.google\.com/forms/.*'),lambda r:r.fulfill(status=200,content_type='text/html',body='<html><body>FORM STUB</body></html>'))
        pg.goto(BASE+('?lang=de' if lang=='de' else ''));pg.wait_for_load_state('networkidle');T=f'[{lang} {w}]'
        ov=pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth');ok(T+' no horizontal overflow',ov<=0,str(ov))
        cl=pg.evaluate('''[...document.querySelectorAll('.btn,.linkbtn,.lang button,h1,h2,h3,.wcard span,.brand-name span,.pick a,.pick button')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.trim().slice(0,30))''');ok(T+' nothing clipped',not cl,json.dumps(cl,ensure_ascii=False))
        hdr=pg.evaluate("[...document.querySelectorAll('.brand-name span')].map(s=>[s.textContent,Math.round(s.getBoundingClientRect().height)])")
        ok(T+' header name = 2 lines',len(hdr)==2 and hdr[0][0]=='Ukrainisches Integrations- und' and hdr[1][0]=='Gemeinschaftszentrum Zürich' and all(h<30 for _,h in hdr),str(hdr))
        # 04: 12 вакансій, прямі посилання
        links=pg.eval_on_selector_all('#programs .pick a[data-apply]','a=>a.map(x=>x.href)')
        ok(T+' 12 direct vacancy links',len(links)==12 and len(set(links))==12)
        ids=[q(l)[0].split(': ')[-1] for l in links];ok(T+' 3 leads have distinct IDs',{'sprachcafe-lead','beruf-lead','theater-lead'}<=set(ids))
        for l in links:
            n,d,base=q(l);pid=n.split(': ')[-1].split('-')[0]
            ok(T+f' {n.split(": ")[-1]} → form, role+program+ID, own direction',base==FORM and 'Роль' in n and d==DIR[pid])
        for pid in DIR:
            j=pg.locator(f'#prog-{pid} .join39 a[data-apply]').get_attribute('href');n,d,_=q(j)
            ok(T+f' {pid} «без вибору ролі» → «Ще обираю», not lead',('Ще обираю' in n) and 'Керівник' not in n and 'Вакансія' not in n and d==DIR[pid])
        # каталог
        pg.click('#s01 [data-open-catalog]');ok(T+' catalog 12',pg.locator('#vlist .pick').count()==12)
        for pid in DIR: pg.select_option('#vp',pid);ok(T+f' filter {pid} = 4',pg.locator('#vlist .pick').count()==4)
        pg.select_option('#vp','');pg.fill('#vq','HR');ok(T+' search HR',pg.locator('#vlist .pick').count()>=1)
        pg.fill('#vq','zzzz');t=pg.inner_text('#vlist');ok(T+' 0 matches ≠ «no vacancies»',('Збігів немає' in t or 'Keine Treffer' in t) and 'Наразі' not in t)
        pg.fill('#vq','');pg.keyboard.press('Escape')
        # «Переглянути обов’язки» → той самий URL
        for i in range(12):
            pg.locator('#programs .info39').nth(i).click()
            h=pg.locator('#dlgBody a[data-apply]').get_attribute('href');txt=pg.inner_text('#dlgBody')
            ok(T+f' duties {i+1}: same URL, 3 tasks, no undefined',h==links[i] and pg.locator('#dlgBody .vac dd ul li').count()==3 and 'undefined' not in txt)
            pg.keyboard.press('Escape')
        # деталі програми
        for pid in DIR:
            pg.click(f'#prog-{pid} [data-program="{pid}"]');ok(T+f' {pid} details: 4 vacancies + general',pg.locator('#dlgBody a[data-apply]').count()==5);pg.keyboard.press('Escape')
        # №05 — 6 карток, керівники окремо, без чужого напряму
        nodir={'Культурна спадщина','Музика й культура','Екологія','Kulturerbe','Musik und Kultur','Umwelt'}
        for i in range(6):
            pg.locator('.wcard').nth(i).click();nm=pg.inner_text('#dlgTitle');n,d,_=q(pg.locator('#dlgBody a[data-apply]').get_attribute('href'))
            ok(T+f' 05 «{nm}» → lead, no vacancy ID'+(', no foreign direction' if nm in nodir else ''),'Керівник програми' in n and 'Вакансія' not in n and (d is None if nm in nodir else d is not None))
            pg.keyboard.press('Escape')
        pg.click('#leadBtn');ok(T+' lead: choose 6',pg.locator('[data-lead]:enabled').count()==6)
        with pg.expect_navigation():pg.locator('[data-lead]').nth(5).click()
        n,d,base=q(pg.url);ok(T+' lead → direct to form (Екологія, керівник, без напряму)',base==FORM and 'Екологія' in n and 'Керівник програми' in n and d is None)
        pg.go_back();pg.wait_for_load_state('networkidle');ok(T+' back from form → landing intact',pg.locator('#programs .pick').count()==12 and not pg.locator('#dlg').is_visible())
        # повторний клік
        pg.evaluate("window.__n=0;document.addEventListener('click',e=>{const a=e.target.closest('a[data-apply]');if(a){if(!e.defaultPrevented)window.__n++;e.preventDefault()}})")
        a=pg.locator("#programs .pick a[data-apply]").first;a.click();a.click(force=True)
        ok(T+' double click → 1 navigation',pg.evaluate('window.__n')==1,str(pg.evaluate('window.__n')))
        # №06/07
        ok(T+' step 1 links to form',pg.get_attribute('#formLink','href')==FORM)
        ok(T+' notice removed',pg.locator('text=не є автоматичним допуском').count()==0 and pg.locator('text=keine automatische Zulassung').count()==0)
        ok(T+' docs public',pg.get_attribute('#privacy','href').endswith('/datenschutz.html') and pg.get_attribute('#code','href').endswith('/kodex.html'))
        # клавіатура
        pg.locator('.wcard').first.focus();pg.keyboard.press('Enter');ok(T+' keyboard opens card',pg.is_visible('#dlg'));pg.keyboard.press('Escape');ok(T+' focus returns',pg.evaluate("document.activeElement.classList.contains('wcard')"))
        # контраст діалогу (світле тло)
        bg=pg.evaluate("(()=>{document.querySelector('.info39').click();const s=getComputedStyle(document.getElementById('dlgBody'));const r=[s.backgroundColor,s.color];document.getElementById('dlgClose').click();return r})()")
        ok(T+' dialog light bg, dark text',bg[0]=='rgb(255, 255, 255)' and bg[1]!='rgb(255, 255, 255)',str(bg))
        ok(T+' no JS errors',not errs,str(errs));ctx.close()
    ctx=b.new_context(viewport={'width':390,'height':800});pg=ctx.new_page()
    ctx.route('**/config.js',lambda r:r.fulfill(status=200,content_type='text/javascript',body="window.UAGZ_CONFIG=Object.freeze({mode:'sandbox',registrationEnabled:false,formUrl:'',privacyUrl:'',codeUrl:''});"))
    pg.goto(BASE);pg.wait_for_load_state('networkidle')
    ok('[off] no apply links',pg.locator('a[data-apply]').count()==0);ok('[off] step-1 link inactive',pg.get_attribute('#formLink','href') is None)
    pg.click('#leadBtn');ok('[off] lead chips disabled',pg.locator('[data-lead]:enabled').count()==0);ctx.close();b.close()
print('\n'.join(res+fail));print(f'\nTOTAL {len(res)} passed, {len(fail)} failed');sys.exit(1 if fail else 0)

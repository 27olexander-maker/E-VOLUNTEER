from playwright.sync_api import sync_playwright
from pathlib import Path
import urllib.parse as u
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=__import__('os').getenv('CHROME'),args=['--no-sandbox'])
 for width in [360,390,768,1440]:
  p=b.new_page(viewport={'width':width,'height':844});p.on('pageerror',lambda e:print(e));p.set_default_timeout(2200)
  p.goto(Path('site/index.html').resolve().as_uri())
  for lang in ['uk','de']:
   p.click('#'+lang)
   links=p.locator('#programs .pick a[data-apply]').evaluate_all('a=>a.map(x=>x.href)')
   assert len(set(links))==12,len(links)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   for l in links:
    q=u.parse_qs(u.urlsplit(l).query);assert 'entry.1810883159' in q and 'Вакансія:' in q['entry.574937422'][0]
   p.locator('[data-open-catalog]').first.click()
   assert p.locator('#vlist a').count()==12
   for x in ['theater','sprachcafe','beruf']:
    p.select_option('#vp',x);assert p.locator('#vlist a').count()==4
   p.click('#dlgClose')
   for i in range(12):
    p.locator('#programs .info39').nth(i).evaluate('x=>x.click()')
    assert p.locator('#dlgBody a[data-apply]').get_attribute('href')==links[i]
    assert p.locator('#dlgBody li').count()==3
    p.click('#dlgClose')
   for i in range(3):
    p.locator('[data-program]').nth(i).evaluate('x=>x.click()')
    assert p.locator('#dlgBody a[data-apply]').count()==5
    p.click('#dlgClose')
   p.click('#leadBtn');assert p.locator('[data-lead]:enabled').count()==6;p.click('#dlgClose')
   print(width,lang,'OK')

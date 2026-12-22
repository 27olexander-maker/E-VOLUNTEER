'use strict';
// UAGZ E-VOLUNTEER — анкета волонтера на сайті (EV7, 22.12.2026). Тексти питань і варіантів — дослівно з анкети Google Forms.
(function(){
const AREAS=['Integration / Інтеграція','Bildung und Sprachcafé / Освіта та Sprachcafé','Familien-, Kinder- und Jugendbereich / Сімейний, дитячий і молодіжний напрям','Humanitäre Hilfe / Гуманітарна допомога','Employment and career / Працевлаштування та кар’єра','Sport und Gesundheit / Спорт і здоров’я','Fundraising und Kommunikation / Фандрейзинг і комунікація','IT, Recht, Finanzen und Administration / ІТ, право, фінанси й адміністрація','Freiwilligenzentrum / Волонтерський центр'];
const HOURS=['Bis 5 Stunden / До 5 годин','5–10 Stunden / 5–10 годин','Mehr als 10 Stunden / Понад 10 годин','Flexibel / Гнучко'];
const CONSENT='Ich habe die Datenschutzinformation A-01, Version 2.0, erhalten und zur Kenntnis genommen. / Я отримав(ла) та ознайомився(лась) з інформацією про обробку даних A-01 редакції 2.0.';
const ADULT='Ich bestätige, dass ich mindestens 18 Jahre alt bin. / Підтверджую, що мені виповнилося 18 років.';
// Параметри передачі програми/ролі з лендингу (ті самі назви, що були в Google Forms).
const P_DIRECTION='entry.1810883159', P_NOTE='entry.574937422';
const ERR={MINOR:'Teilnahme ab 18 Jahren. / Участь можлива лише з 18 років.',EMAIL:'Bitte prüfen Sie die E-Mail-Adresse. / Перевірте адресу електронної пошти.',PHONE:'Bitte prüfen Sie die Telefonnummer. / Перевірте номер телефону.',
 DATE_FORMAT:'Bitte geben Sie das Geburtsdatum an. / Вкажіть дату народження.',DATE_INVALID:'Bitte prüfen Sie das Geburtsdatum. / Перевірте дату народження.',DOB_FUTURE:'Bitte prüfen Sie das Geburtsdatum. / Перевірте дату народження.',DOB_IMPLAUSIBLE:'Bitte prüfen Sie das Geburtsdatum. / Перевірте дату народження.',
 FORMULA:'Bitte beginnen Sie Textfelder nicht mit =, +, - oder @. / Текстові поля не можуть починатися з =, +, - або @.',
 RATE:'Zu viele Anfragen. Bitte versuchen Sie es später erneut. / Забагато запитів. Спробуйте, будь ласка, пізніше.',RATE_EMAIL:'Mit dieser E-Mail-Adresse wurden heute bereits Anträge gesendet. / З цієї адреси сьогодні вже надіслано заявки.',
 CLOSED:'Die Anmeldung ist zurzeit nicht verfügbar. / Реєстрація зараз недоступна.',
 REQUIRED:'Bitte füllen Sie alle Pflichtfelder aus. / Заповніть, будь ласка, усі обов’язкові поля.',
 NET:'Senden fehlgeschlagen. Bitte versuchen Sie es erneut oder schreiben Sie uns: info@ukr-zurich.com / Не вдалося надіслати заявку. Спробуйте ще раз або напишіть нам: info@ukr-zurich.com'};
const $=id=>document.getElementById(id);
function opts(id,type,name,list){const fs=$(id);list.forEach((v,i)=>{const l=document.createElement('label');l.className='opt';const x=document.createElement('input');x.type=type;x.name=name;x.value=v;x.id=id+'_'+i;const s=document.createElement('span');s.textContent=v;l.append(x,s);fs.append(l);});}
opts('f7','checkbox','7',AREAS);opts('f8','radio','8',HOURS);opts('f9','checkbox','9',[CONSENT]);opts('f11','radio','11',[ADULT]);
const q=new URLSearchParams(location.search);
const dir=q.get(P_DIRECTION);if(dir){const b=[...document.querySelectorAll('input[name="7"]')].find(x=>x.value===dir);if(b)b.checked=true;}
const note=q.get(P_NOTE);if(note)$('f6').value=note.slice(0,3000);
const cfg=window.UAGZ_CONFIG||{};
function fail(code){const e=$('err');e.textContent=ERR[code]||ERR.NET;e.hidden=false;e.scrollIntoView({block:'center'});}
$('af').addEventListener('submit',async ev=>{
 ev.preventDefault();$('err').hidden=true;
 const f=ev.target,val=n=>(($(n==='website'?'website':'f'+n)||{}).value||'').trim(),checked=n=>[...f.querySelectorAll('input[name="'+n+'"]:checked')].map(x=>x.value);
 const v={1:val('1'),2:val('2'),3:val('3'),4:val('4'),5:val('5'),6:val('6'),7:checked('7'),8:checked('8')[0]||'',9:checked('9')[0]||'',10:val('10'),11:checked('11')[0]||''};
 if(!v[1]||!v[2]||!v[4]||!v[5]||!v[7].length||!v[8]||!v[9]||!v[10]||!v[11])return fail('REQUIRED');
 if(!$('f2').checkValidity())return fail('EMAIL');
 if(!cfg.intakeUrl)return fail('CLOSED');
 const btn=$('send');btn.disabled=true;const old=btn.textContent;btn.textContent='Wird gesendet… / Надсилаємо…';
 try{
  const r=await fetch(cfg.intakeUrl,{method:'POST',body:JSON.stringify({v,website:val('website')}),redirect:'follow'});
  const j=await r.json();
  if(!j||j.ok!==true){btn.disabled=false;btn.textContent=old;return fail(j&&j.code);}
  $('af').hidden=true;$('done').hidden=false;
  if(j.telegram&&/^https:\/\/t\.me\/UAGZ_GemeinsamBot\?start=ev_[A-Za-z0-9_-]{43}$/.test(j.telegram)){$('tg').href=j.telegram;}else{$('tg').hidden=true;$('tgLater').hidden=false;}
  window.scrollTo(0,0);
 }catch(e){btn.disabled=false;btn.textContent=old;fail('NET');}
});
})();

/* Language layer: one page, seven languages. */
(function () {
  var SEL = {
    'nav.about': 'a[href="#about"]', 'nav.journey': 'a[href="#journey"]', 'nav.teaching': 'a[href="#teaching"]',
    'nav.rushd': 'a[href="#rushd"]', 'nav.journal': 'a[href="#journal"]', 'nav.roles': 'a[href="#roles"]',
    'nav.writing': 'a[href="#writing"]', 'nav.talks': 'a[href="#talks"]', 'nav.gallery': 'a[href="#gallery"]',
    'nav.channels': 'a[href="#channels"]', 'nav.contact': 'a[href="#contact"]',
    'sec.about': '#about .sec-head h2', 'sec.journey': '#journey .sec-head h2', 'sec.teaching': '#teaching .sec-head h2',
    'sec.rushd': '#rushd .sec-head h2', 'sec.journal': '#journal .sec-head h2', 'sec.roles': '#roles .sec-head h2',
    'sec.writing': '#writing .sec-head h2', 'sec.talks': '#talks .sec-head h2', 'sec.gallery': '#gallery .sec-head h2',
    'sec.channels': '#channels .sec-head h2',
    'hero.eyebrow': '.hero .eyebrow', 'hero.lede': '.hero .lede',
    'hero.m1': '.hero-meta span:nth-child(1)', 'hero.m2': '.hero-meta span:nth-child(2)', 'hero.m3': '.hero-meta span:nth-child(3)',
    'hero.s1': '.stat:nth-child(1) small', 'hero.s2': '.stat:nth-child(2) small', 'hero.s3': '.stat:nth-child(3) small',
    'gallery.intro': '#gallery .prose',
    'contact.h': '#contact h2', 'contact.p': '#contact p.en',
    'btn.insta': '.btns a:nth-child(1)', 'btn.chan': '.btns a:nth-child(2)',
    'wel.h': '#welcome h4', 'wel.p': '#welcome p', 'wel.go': '#welcome .go2', 'wel.x': '#welcome .x2'
  };
  var T = {
    en: {}, ml: {},
    ar: {
      'nav.about':'نبذة','nav.journey':'المسار','nav.teaching':'التدريس','nav.rushd':'معهد رشد','nav.journal':'مجلة المدينة',
      'nav.roles':'المسؤوليات','nav.writing':'الكتابة','nav.talks':'المحاضرات','nav.gallery':'الصور','nav.channels':'القنوات','nav.contact':'تواصل',
      'sec.about':'من هو','sec.journey':'المسار','sec.teaching':'ما يدرّسه','sec.rushd':'معهد رشد','sec.journal':'مجلة المدينة',
      'sec.roles':'المؤسسات والمسؤوليات','sec.writing':'الكتابة','sec.talks':'المحاضرات والظهور','sec.gallery':'الصور','sec.channels':'أين تجده',
      'hero.eyebrow':'ثيروفانانثابورام · المدينة المنورة',
      'hero.lede':'حافظ للقرآن الكريم. طالب في كلية اللغة العربية والعلوم الإنسانية بالجامعة الإسلامية بالمدينة المنورة. مدرّس وكاتب ومتحدث باللغة المليبارية.',
      'hero.m1':'سلسلة السيرة · ١٠٣ دروس','hero.m2':'معهد رشد','hero.m3':'مجلة المدينة',
      'hero.s1':'درس سيرة أُلقيت','hero.s2':'مقال ودراسة','hero.s3':'لغات · المليبارية والعربية والإنجليزية',
      'gallery.intro':'عشر صور من المدينة المنورة ومن قاعة الدرس ومن المنصة. افتح أي صورة لتراها بحجم أكبر.',
      'contact.h':'الدعوات والتدريس والكتابة',
      'contact.p':'للدروس والبرامج والمقابلات أو لطلب إعادة نشر كتاباته، أسرع طريق هو رسالة مباشرة على إنستغرام. وقناة واتساب لنشر المقالات والملاحظات.',
      'btn.insta':'أرسل رسالة على إنستغرام','btn.chan':'تابع القناة',
      'wel.h':'السلام عليكم — أنا أجمل فوزان الهيكمي',
      'wel.p':'مدرّس وكاتب ومتحدث باللغة المليبارية. عشرة أقسام أدناه: التدريس والكتابة والمؤسسات والصور.',
      'wel.go':'ابدأ من هنا','wel.x':'إغلاق'
    },
    ur: {
      'nav.about':'تعارف','nav.journey':'سفر','nav.teaching':'تدریس','nav.rushd':'مؤسسہ رشد','nav.journal':'جرنل',
      'nav.roles':'ذمہ داریاں','nav.writing':'تحریر','nav.talks':'خطابات','nav.gallery':'تصاویر','nav.channels':'چینلز','nav.contact':'رابطہ',
      'sec.about':'وہ کون ہیں','sec.journey':'سفر','sec.teaching':'کیا پڑھاتے ہیں','sec.rushd':'مؤسسہ رشد','sec.journal':'مدینہ جرنل',
      'sec.roles':'ادارے اور ذمہ داریاں','sec.writing':'تحریر','sec.talks':'خطابات اور حاضری','sec.gallery':'تصاویر','sec.channels':'کہاں ملیں',
      'hero.eyebrow':'تریواننت پورم · مدینہ',
      'hero.lede':'حافظِ قرآن۔ جامعہ اسلامیہ مدینہ منورہ کی کلیۃ العربیہ میں طالبِ علم۔ ملیالم میں مدرّس، مصنف اور مقرر۔',
      'hero.m1':'سیرت سیریز · ۱۰۳ سبق','hero.m2':'مؤسسہ رشد','hero.m3':'مدینہ جرنل',
      'hero.s1':'سیرت کے سبق','hero.s2':'مضامین و مطالعے','hero.s3':'زبانیں · ملیالم، عربی، انگریزی',
      'gallery.intro':'مدینہ، درسگاہ اور اسٹیج کی دس تصاویر۔ بڑا دیکھنے کے لیے کسی بھی تصویر پر کلک کریں۔',
      'contact.h':'دعوتیں، تدریس، تحریر',
      'contact.p':'کلاسوں، پروگراموں، انٹرویوز یا تحریر کے دوبارہ اشاعت کی اجازت کے لیے سب سے آسان راستہ انسٹاگرام پر پیغام ہے۔ واٹس ایپ چینل مضامین اور نوٹس کے لیے ہے۔',
      'btn.insta':'انسٹاگرام پر پیغام','btn.chan':'چینل فالو کریں',
      'wel.h':'السلام علیکم — میں اجمل فوزان الہکمی ہوں',
      'wel.p':'ملیالم میں مدرّس، مصنف اور مقرر۔ نیچے دس حصے: تدریس، تحریر، ادارے اور تصاویر۔',
      'wel.go':'یہاں سے شروع کریں','wel.x':'بند کریں'
    },
    ta: {
      'nav.about':'அறிமுகம்','nav.journey':'பயணம்','nav.teaching':'கற்பித்தல்','nav.rushd':'ருஷ்த் நிறுவனம்','nav.journal':'இதழ்',
      'nav.roles':'பொறுப்புகள்','nav.writing':'எழுத்து','nav.talks':'உரைகள்','nav.gallery':'படங்கள்','nav.channels':'சேனல்கள்','nav.contact':'தொடர்பு',
      'sec.about':'அவர் யார்','sec.journey':'பயணம்','sec.teaching':'கற்பிப்பது என்ன','sec.rushd':'ருஷ்த் நிறுவனம்','sec.journal':'மதீனா இதழ்',
      'sec.roles':'நிறுவனங்களும் பொறுப்புகளும்','sec.writing':'எழுத்து','sec.talks':'உரைகளும் நிகழ்வுகளும்','sec.gallery':'புகைப்படங்கள்','sec.channels':'எங்கே காணலாம்',
      'hero.eyebrow':'திருவனந்தபுரம் · மதீனா',
      'hero.lede':'குர்ஆன் ஹாஃபிஸ். மதீனா இஸ்லாமிய பல்கலைக்கழகத்தில் அரபு மொழியும் மனிதவியலும் பயில்கிறார். மலையாளத்தில் ஆசிரியர், எழுத்தாளர், பேச்சாளர்.',
      'hero.m1':'சீரா வகுப்புகள் · 103','hero.m2':'ருஷ்த் நிறுவனம்','hero.m3':'மதீனா இதழ்',
      'hero.s1':'சீரா வகுப்புகள்','hero.s2':'கட்டுரைகள்','hero.s3':'மொழிகள் · மலையாளம், அரபு, ஆங்கிலம்',
      'gallery.intro':'மதீனாவிலிருந்தும் வகுப்பறையிலிருந்தும் மேடையிலிருந்தும் பத்து படங்கள். பெரிதாகக் காண ஏதேனும் ஒன்றைத் திறக்கவும்.',
      'contact.h':'அழைப்புகள், கற்பித்தல், எழுத்து',
      'contact.p':'வகுப்புகள், நிகழ்ச்சிகள், நேர்காணல்கள் அல்லது அவரது எழுத்தை மீள்பதிவு செய்ய அனுமதி பெற இன்ஸ்டாகிராமில் நேரடிச் செய்தியே எளிய வழி. வாட்ஸ்அப் சேனலில் கட்டுரைகளும் குறிப்புகளும் வெளிவரும்.',
      'btn.insta':'இன்ஸ்டாகிராமில் செய்தி','btn.chan':'சேனலைப் பின்தொடர',
      'wel.h':'சலாம் — நான் அஜ்மல் ஃபௌசான் அல்ஹிகமி',
      'wel.p':'மலையாளத்தில் ஆசிரியர், எழுத்தாளர், பேச்சாளர். கீழே பத்து பகுதிகள்: கற்பித்தல், எழுத்து, நிறுவனங்கள், படங்கள்.',
      'wel.go':'இங்கே தொடங்கு','wel.x':'மூடு'
    },
    fr: {
      'nav.about':'À propos','nav.journey':'Parcours','nav.teaching':'Enseignement','nav.rushd':'Institut Rushd','nav.journal':'Revue',
      'nav.roles':'Fonctions','nav.writing':'Écrits','nav.talks':'Conférences','nav.gallery':'Photos','nav.channels':'Canaux','nav.contact':'Contact',
      'sec.about':'Qui il est','sec.journey':'Le parcours','sec.teaching':'Ce qu’il enseigne','sec.rushd':'L’Institut Rushd','sec.journal':'Madinah Journal',
      'sec.roles':'Institutions et fonctions','sec.writing':'Écrits','sec.talks':'Conférences et interventions','sec.gallery':'Photographies','sec.channels':'Où le trouver',
      'hero.eyebrow':'Thiruvananthapuram · Médine',
      'hero.lede':'Hafiz du Coran. Étudiant en langue arabe et sciences humaines à l’Université islamique de Médine. Enseignant, auteur et conférencier en malayalam.',
      'hero.m1':'Série sur la Sîra · 103 cours','hero.m2':'Institut Rushd','hero.m3':'Madinah Journal',
      'hero.s1':'Cours sur la Sîra','hero.s2':'Essais et études','hero.s3':'Langues · malayalam, arabe, anglais',
      'gallery.intro':'Dix images de Médine, de la salle de cours et de la scène. Ouvrez-en une pour la voir en grand.',
      'contact.h':'Invitations, enseignement, écriture',
      'contact.p':'Pour des cours, des programmes, des entretiens ou une autorisation de republication, le plus sûr est un message direct sur Instagram. La chaîne WhatsApp sert aux articles et aux notes.',
      'btn.insta':'Écrire sur Instagram','btn.chan':'Suivre la chaîne',
      'wel.h':'Salam — je suis Ajmal Fouzan Alhikami',
      'wel.p':'Enseignant, auteur et conférencier en malayalam. Dix sections ci-dessous : l’enseignement, les écrits, les institutions et les photographies.',
      'wel.go':'Commencer ici','wel.x':'Fermer'
    },
    es: {
      'nav.about':'Quién es','nav.journey':'Trayectoria','nav.teaching':'Enseñanza','nav.rushd':'Instituto Rushd','nav.journal':'Revista',
      'nav.roles':'Cargos','nav.writing':'Escritos','nav.talks':'Conferencias','nav.gallery':'Fotos','nav.channels':'Canales','nav.contact':'Contacto',
      'sec.about':'Quién es','sec.journey':'La trayectoria','sec.teaching':'Qué enseña','sec.rushd':'El Instituto Rushd','sec.journal':'Madinah Journal',
      'sec.roles':'Instituciones y cargos','sec.writing':'Escritos','sec.talks':'Conferencias y apariciones','sec.gallery':'Fotografías','sec.channels':'Dónde encontrarlo',
      'hero.eyebrow':'Thiruvananthapuram · Medina',
      'hero.lede':'Hafiz del Corán. Estudiante de lengua árabe y humanidades en la Universidad Islámica de Medina. Profesor, escritor y conferenciante en malayalam.',
      'hero.m1':'Serie sobre la Sira · 103 clases','hero.m2':'Instituto Rushd','hero.m3':'Madinah Journal',
      'hero.s1':'Clases sobre la Sira','hero.s2':'Ensayos y estudios','hero.s3':'Idiomas · malayalam, árabe, inglés',
      'gallery.intro':'Diez imágenes de Medina, del aula y del escenario. Abra cualquiera para verla más grande.',
      'contact.h':'Invitaciones, enseñanza, escritura',
      'contact.p':'Para clases, programas, entrevistas o permiso para republicar sus textos, la vía más segura es un mensaje directo por Instagram. El canal de WhatsApp publica artículos y notas.',
      'btn.insta':'Escribir por Instagram','btn.chan':'Seguir el canal',
      'wel.h':'Salam — soy Ajmal Fouzan Alhikami',
      'wel.p':'Profesor, escritor y conferenciante en malayalam. Diez secciones abajo: la enseñanza, los escritos, las instituciones y las fotografías.',
      'wel.go':'Empezar aquí','wel.x':'Cerrar'
    }
  };

  var orig = new WeakMap();
  function restore(root) {
    root.querySelectorAll('.en').forEach(function (el) {
      if (orig.has(el)) el.textContent = orig.get(el);
    });
  }
  window.applyLang = function (lang) {
    var html = document.documentElement;
    restore(document);
    if (lang === 'ml') { html.setAttribute('lang', 'ml'); html.setAttribute('dir', 'ltr'); return; }
    if (lang === 'en') { html.setAttribute('lang', 'en'); html.setAttribute('dir', 'ltr'); return; }
    html.setAttribute('lang', lang);
    html.setAttribute('dir', (lang === 'ar' || lang === 'ur') ? 'rtl' : 'ltr');
    var dict = T[lang] || {};
    Object.keys(SEL).forEach(function (k) {
      var v = dict[k]; if (!v) return;
      document.querySelectorAll(SEL[k]).forEach(function (el) {
        var target = el.classList.contains('en') ? el : el.querySelector('.en');
        if (!target) return;
        if (!orig.has(target)) orig.set(target, target.textContent);
        target.textContent = v;
      });
    });
  };
})();

/* Phone visitors, any page: Android gets one tap to Google Play, iPhone gets the "tell me when it's out" list
   in the page's own language (HappyHuman is not on iPhone yet, so a Google Play link helps nobody there).
   No tracking: the Play link carries the page's name, the list stores what privacy.html says. */
(function () {
  var ua = navigator.userAgent, D = document;
  var android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if ((!android && !ios) || window.top !== window.self) return; // never inside somebody else's page
  // [Play bar, iPhone bar, heading, text, email, button, promise, done, error, close]
  var T = {
    en: ['Free for 7 days on Google Play', 'On iPhone? Get one email when it’s out', 'HappyHuman for iPhone is on its way', 'Leave your email. We write once, on the day it’s out.', 'Your email', 'Tell me when it’s ready', 'We use your email for this one message only.', 'You’re on the list. One email, on the day it’s out.', 'That didn’t go through. Please try again.', 'Close'],
    fi: ['7 päivää ilmaiseksi Google Playssa', 'iPhone? Saat yhden viestin, kun se julkaistaan', 'HappyHuman iPhonelle on tulossa', 'Jätä sähköpostisi. Kirjoitamme kerran, julkaisupäivänä.', 'Sähköpostisi', 'Kerro, kun se on valmis', 'Käytämme sähköpostiasi vain tähän yhteen viestiin.', 'Olet listalla. Yksi viesti, julkaisupäivänä.', 'Lähetys ei onnistunut. Yritä uudelleen.', 'Sulje'],
    es: ['7 días gratis en Google Play', '¿Tienes iPhone? Te avisamos cuando salga', 'HappyHuman para iPhone está en camino', 'Deja tu correo. Te escribimos una sola vez, el día que salga.', 'Tu correo', 'Avísame cuando esté lista', 'Usamos tu correo solo para este único mensaje.', 'Ya estás en la lista. Un solo correo, el día que salga.', 'No se ha podido enviar. Inténtalo de nuevo.', 'Cerrar'],
    pt: ['7 dias grátis no Google Play', 'Tem iPhone? Avisamos quando sair', 'O HappyHuman para iPhone está a caminho', 'Deixe seu e-mail. Escrevemos uma única vez, no dia do lançamento.', 'Seu e-mail', 'Me avise quando sair', 'Usamos seu e-mail só para esta única mensagem.', 'Você está na lista. Um único e-mail, no dia do lançamento.', 'Não foi possível enviar. Tente de novo.', 'Fechar'],
    de: ['7 Tage gratis bei Google Play', 'iPhone? Wir melden uns, wenn es so weit ist', 'HappyHuman fürs iPhone kommt', 'Lass deine E-Mail da. Wir schreiben genau einmal, am Tag der Veröffentlichung.', 'Deine E-Mail', 'Sag mir Bescheid', 'Wir nutzen deine E-Mail nur für diese eine Nachricht.', 'Du stehst auf der Liste. Eine E-Mail, am Tag der Veröffentlichung.', 'Das hat nicht geklappt. Bitte versuch es noch einmal.', 'Schließen'],
    fr: ['7 jours gratuits sur Google Play', 'Sur iPhone ? Un e-mail le jour de la sortie', 'HappyHuman pour iPhone arrive', 'Laissez votre e-mail. Nous écrirons une seule fois, le jour de la sortie.', 'Votre e-mail', 'Prévenez-moi', 'Votre e-mail ne sert qu’à ce seul message.', 'Vous êtes sur la liste. Un seul e-mail, le jour de la sortie.', 'L’envoi a échoué. Réessayez.', 'Fermer'],
    it: ['7 giorni gratis su Google Play', 'Hai un iPhone? Ti avvisiamo quando esce', 'HappyHuman per iPhone è in arrivo', 'Lascia la tua email. Ti scriviamo una volta sola, il giorno dell’uscita.', 'La tua email', 'Avvisami quando è pronta', 'Usiamo la tua email solo per questo messaggio.', 'Sei nella lista. Una sola email, il giorno dell’uscita.', 'Invio non riuscito. Riprova.', 'Chiudi'],
    nl: ['7 dagen gratis op Google Play', 'iPhone? Eén e-mail zodra het zover is', 'HappyHuman voor iPhone komt eraan', 'Laat je e-mail achter. We schrijven één keer, op de dag dat hij uitkomt.', 'Je e-mail', 'Laat het me weten', 'We gebruiken je e-mail alleen voor dit ene bericht.', 'Je staat op de lijst. Eén e-mail, op de dag dat hij uitkomt.', 'Dat lukte niet. Probeer het opnieuw.', 'Sluiten'],
    sv: ['7 dagar gratis på Google Play', 'iPhone? Få ett mejl när den är ute', 'HappyHuman för iPhone är på väg', 'Lämna din e-post. Vi skriver en gång, dagen då den släpps.', 'Din e-post', 'Säg till när den är klar', 'Vi använder din e-post bara till detta enda mejl.', 'Du står på listan. Ett mejl, dagen då den släpps.', 'Det gick inte. Försök igen.', 'Stäng'],
    no: ['7 dager gratis på Google Play', 'iPhone? Få én e-post når den er ute', 'HappyHuman for iPhone er på vei', 'Legg igjen e-posten din. Vi skriver én gang, dagen den kommer.', 'E-posten din', 'Si fra når den er klar', 'Vi bruker e-posten din bare til denne ene meldingen.', 'Du står på listen. Én e-post, dagen den kommer.', 'Det gikk ikke. Prøv igjen.', 'Lukk'],
    da: ['7 dage gratis på Google Play', 'iPhone? Få én mail, når den er ude', 'HappyHuman til iPhone er på vej', 'Skriv din e-mail. Vi skriver én gang, den dag den udkommer.', 'Din e-mail', 'Sig til, når den er klar', 'Vi bruger kun din e-mail til denne ene besked.', 'Du er på listen. Én mail, den dag den udkommer.', 'Det lykkedes ikke. Prøv igen.', 'Luk'],
    pl: ['7 dni za darmo w Google Play', 'Masz iPhone’a? Damy znać, gdy będzie gotowa', 'HappyHuman na iPhone’a już powstaje', 'Zostaw e-mail. Napiszemy raz, w dniu premiery.', 'Twój e-mail', 'Daj mi znać', 'Używamy Twojego e-maila tylko do tej jednej wiadomości.', 'Jesteś na liście. Jeden e-mail, w dniu premiery.', 'Nie udało się wysłać. Spróbuj ponownie.', 'Zamknij'],
    cs: ['7 dní zdarma na Google Play', 'Máte iPhone? Napíšeme, až vyjde', 'HappyHuman pro iPhone se chystá', 'Nechte nám e-mail. Napíšeme jednou, v den vydání.', 'Váš e-mail', 'Dejte mi vědět', 'Váš e-mail použijeme jen pro tuto jednu zprávu.', 'Jste na seznamu. Jeden e-mail, v den vydání.', 'Odeslání se nezdařilo. Zkuste to znovu.', 'Zavřít'],
    hu: ['7 nap ingyen a Google Playen', 'iPhone-od van? Szólunk, amikor megjelenik', 'Készül a HappyHuman iPhone-ra', 'Add meg az e-mail-címed. Egyszer írunk, a megjelenés napján.', 'E-mail-címed', 'Szóljatok, ha kész', 'Az e-mail-címedet csak ehhez az egy üzenethez használjuk.', 'Felkerültél a listára. Egy e-mail, a megjelenés napján.', 'Nem sikerült elküldeni. Próbáld újra.', 'Bezárás'],
    ro: ['7 zile gratuit pe Google Play', 'Ai iPhone? Te anunțăm când apare', 'HappyHuman pentru iPhone este pe drum', 'Lasă-ne e-mailul. Scriem o singură dată, în ziua lansării.', 'E-mailul tău', 'Anunță-mă când e gata', 'Folosim e-mailul tău doar pentru acest mesaj.', 'Ești pe listă. Un singur e-mail, în ziua lansării.', 'Nu s-a trimis. Încearcă din nou.', 'Închide'],
    tr: ['Google Play’de 7 gün ücretsiz', 'iPhone mu? Çıktığında tek bir e-posta', 'iPhone için HappyHuman yolda', 'E-postanı bırak. Çıktığı gün yalnızca bir kez yazarız.', 'E-posta adresin', 'Hazır olunca haber ver', 'E-postanı yalnızca bu tek mesaj için kullanırız.', 'Listedesin. Çıktığı gün tek bir e-posta.', 'Gönderilemedi. Lütfen tekrar dene.', 'Kapat'],
    ru: ['7 дней бесплатно в Google Play', 'У вас iPhone? Напишем, когда выйдет', 'HappyHuman для iPhone уже в работе', 'Оставьте почту. Мы напишем один раз, в день выхода.', 'Ваша почта', 'Сообщите мне', 'Мы используем ваш адрес только для одного этого письма.', 'Вы в списке. Одно письмо, в день выхода.', 'Не удалось отправить. Попробуйте ещё раз.', 'Закрыть'],
    uk: ['7 днів безкоштовно в Google Play', 'Маєте iPhone? Напишемо, коли вийде', 'HappyHuman для iPhone вже готується', 'Залиште пошту. Ми напишемо один раз, у день виходу.', 'Ваша пошта', 'Повідомте мене', 'Ми використаємо вашу адресу лише для цього одного листа.', 'Ви у списку. Один лист, у день виходу.', 'Не вдалося надіслати. Спробуйте ще раз.', 'Закрити'],
    el: ['7 ημέρες δωρεάν στο Google Play', 'Έχεις iPhone; Θα σου γράψουμε όταν βγει', 'Το HappyHuman για iPhone έρχεται', 'Άφησε το email σου. Γράφουμε μία φορά, την ημέρα που θα βγει.', 'Το email σου', 'Ειδοποίησέ με', 'Χρησιμοποιούμε το email σου μόνο για αυτό το ένα μήνυμα.', 'Είσαι στη λίστα. Ένα email, την ημέρα που θα βγει.', 'Δεν στάλθηκε. Δοκίμασε ξανά.', 'Κλείσιμο'],
    ar: ['مجانًا لمدة 7 أيام على Google Play', 'لديك iPhone؟ رسالة واحدة عند صدوره', 'HappyHuman لأجهزة iPhone في الطريق', 'اترك بريدك الإلكتروني. نكتب إليك مرة واحدة، يوم الإصدار.', 'بريدك الإلكتروني', 'أخبرني عندما يصبح جاهزًا', 'نستخدم بريدك لهذه الرسالة الوحيدة فقط.', 'أنت في القائمة. رسالة واحدة، يوم الإصدار.', 'تعذّر الإرسال. حاول مرة أخرى.', 'إغلاق'],
    he: ['7 ימים חינם ב-Google Play', 'יש לך iPhone? מייל אחד ביום ההשקה', 'HappyHuman ל-iPhone בדרך', 'השאירו מייל. נכתוב פעם אחת, ביום ההשקה.', 'המייל שלך', 'עדכנו אותי', 'נשתמש במייל שלך רק להודעה האחת הזאת.', 'נרשמת. מייל אחד, ביום ההשקה.', 'השליחה נכשלה. נסו שוב.', 'סגירה'],
    fa: ['۷ روز رایگان در Google Play', 'آیفون دارید؟ روز انتشار یک ایمیل می‌فرستیم', 'HappyHuman برای آیفون در راه است', 'ایمیلتان را بگذارید. فقط یک بار، در روز انتشار، می‌نویسیم.', 'ایمیل شما', 'خبرم کنید', 'از ایمیل شما فقط برای همین یک پیام استفاده می‌کنیم.', 'در فهرست هستید. یک ایمیل، در روز انتشار.', 'ارسال نشد. دوباره امتحان کنید.', 'بستن'],
    ur: ['Google Play پر 7 دن مفت', 'iPhone ہے؟ آتے ہی ایک ای میل', 'iPhone کے لیے HappyHuman آ رہا ہے', 'اپنا ای میل چھوڑیں۔ ہم صرف ایک بار، اجرا کے دن لکھیں گے۔', 'آپ کا ای میل', 'مجھے بتائیں', 'ہم آپ کا ای میل صرف اس ایک پیغام کے لیے استعمال کرتے ہیں۔', 'آپ فہرست میں ہیں۔ ایک ای میل، اجرا کے دن۔', 'بھیجا نہیں جا سکا۔ دوبارہ کوشش کریں۔', 'بند کریں'],
    hi: ['Google Play पर 7 दिन मुफ़्त', 'iPhone है? आते ही एक ईमेल पाएँ', 'iPhone के लिए HappyHuman आ रहा है', 'अपना ईमेल छोड़ें। हम सिर्फ़ एक बार लिखेंगे, लॉन्च के दिन।', 'आपका ईमेल', 'मुझे बताएँ', 'हम आपका ईमेल सिर्फ़ इसी एक संदेश के लिए इस्तेमाल करते हैं।', 'आप सूची में हैं। एक ईमेल, लॉन्च के दिन।', 'भेजा नहीं जा सका। फिर कोशिश करें।', 'बंद करें'],
    bn: ['Google Play-তে ৭ দিন ফ্রি', 'iPhone আছে? এলে একটি ইমেল পাবেন', 'iPhone-এর জন্য HappyHuman আসছে', 'আপনার ইমেল দিন। আমরা একবারই লিখব, প্রকাশের দিনে।', 'আপনার ইমেল', 'আমাকে জানান', 'আপনার ইমেল শুধু এই একটি বার্তার জন্য ব্যবহার করি।', 'আপনি তালিকায় আছেন। একটি ইমেল, প্রকাশের দিনে।', 'পাঠানো যায়নি। আবার চেষ্টা করুন।', 'বন্ধ করুন'],
    id: ['Gratis 7 hari di Google Play', 'Pakai iPhone? Satu email saat rilis', 'HappyHuman untuk iPhone segera hadir', 'Tinggalkan emailmu. Kami menulis sekali saja, di hari rilis.', 'Emailmu', 'Kabari saya', 'Emailmu hanya dipakai untuk satu pesan ini.', 'Kamu sudah terdaftar. Satu email, di hari rilis.', 'Gagal terkirim. Coba lagi.', 'Tutup'],
    vi: ['Miễn phí 7 ngày trên Google Play', 'Dùng iPhone? Nhận một email khi ra mắt', 'HappyHuman cho iPhone sắp ra mắt', 'Để lại email. Chúng tôi chỉ viết một lần, vào ngày ra mắt.', 'Email của bạn', 'Báo cho tôi', 'Chúng tôi chỉ dùng email của bạn cho một tin nhắn này.', 'Bạn đã có trong danh sách. Một email, vào ngày ra mắt.', 'Chưa gửi được. Vui lòng thử lại.', 'Đóng'],
    th: ['ใช้ฟรี 7 วันบน Google Play', 'ใช้ iPhone? รับอีเมลหนึ่งฉบับเมื่อเปิดตัว', 'HappyHuman สำหรับ iPhone กำลังมา', 'ฝากอีเมลไว้ เราจะเขียนถึงคุณครั้งเดียวในวันเปิดตัว', 'อีเมลของคุณ', 'แจ้งฉันเมื่อพร้อม', 'เราใช้อีเมลของคุณสำหรับข้อความนี้ข้อความเดียว', 'คุณอยู่ในรายชื่อแล้ว อีเมลหนึ่งฉบับในวันเปิดตัว', 'ส่งไม่สำเร็จ ลองอีกครั้ง', 'ปิด'],
    ja: ['Google Playで7日間無料', 'iPhoneの方へ：公開日に1通だけお知らせ', 'iPhone版HappyHumanを準備中です', 'メールアドレスを残してください。公開日に一度だけお送りします。', 'メールアドレス', '公開されたら知らせる', 'メールアドレスはこの1通のためだけに使います。', '登録しました。公開日に1通だけお送りします。', '送信できませんでした。もう一度お試しください。', '閉じる'],
    ko: ['Google Play에서 7일 무료', 'iPhone인가요? 출시일에 메일 한 통', 'iPhone용 HappyHuman을 준비 중입니다', '이메일을 남겨 주세요. 출시일에 딱 한 번만 보냅니다.', '이메일 주소', '출시되면 알려 주세요', '이메일은 이 메시지 한 통에만 사용합니다.', '목록에 추가되었습니다. 출시일에 메일 한 통을 보냅니다.', '전송하지 못했습니다. 다시 시도해 주세요.', '닫기'],
    zh: ['Google Play 免费试用 7 天', '用 iPhone？上线当天给你发一封邮件', 'iPhone 版 HappyHuman 即将推出', '留下邮箱。我们只在上线当天写一次。', '你的邮箱', '上线时告诉我', '你的邮箱只用于这一封邮件。', '已加入名单。上线当天，一封邮件。', '发送失败，请重试。', '关闭'],
    'zh-TW': ['Google Play 免費試用 7 天', '用 iPhone？上線當天寄一封信給你', 'iPhone 版 HappyHuman 即將推出', '留下信箱。我們只在上線當天寫一次。', '你的信箱', '上線時通知我', '你的信箱只用於這一封信。', '已加入名單。上線當天，一封信。', '傳送失敗，請再試一次。', '關閉']
  };
  var full = D.documentElement.lang || 'en', q = (/[?&]lang=([\w-]+)/.exec(location.search) || [])[1];
  if (q) full = q;
  var L = T[full] || T[full.slice(0, 2)] || T.en;
  var page = location.pathname.replace(/^\/+|\/+$/g, '').replace(/(^|\/)index(\.html)?$/, '').replace('.html', '').replace(/\//g, '-') || 'home';
  var BAR = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:9000;display:block;box-sizing:border-box;' +
    'text-align:center;background:#15181D;color:#fff;font:600 16px/1.3 system-ui,sans-serif;padding:15px 18px;border-radius:999px;' +
    'text-decoration:none;box-shadow:0 6px 24px rgba(0,0,0,.3);border:1px solid #E8C27A;transition:transform .25s,opacity .25s;cursor:pointer';
  function mount(bar) {
    bar.id = 'device-bar'; bar.setAttribute('style', BAR); D.body.appendChild(bar); D.body.style.paddingBottom = '88px';
  }
  // The bar steps aside while a real store button is on screen, so there are never two at once.
  function quiet(bar, els) {
    if (!('IntersectionObserver' in window) || !els.length) return;
    var on = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { on[e.isIntersecting ? 'add' : 'delete'](e.target); });
      var h = on.size > 0; bar.style.transform = h ? 'translateY(140%)' : ''; bar.style.opacity = h ? '0' : ''; bar.style.pointerEvents = h ? 'none' : '';
    }, { rootMargin: '0px' });
    els.forEach(function (e) { io.observe(e); });
  }
  var play = [].slice.call(D.querySelectorAll('a[href*="play.google.com/store/apps/details?id=info.lewetech.happyhuman"]'));

  if (android) {
    if (!play.length || D.querySelector('.hh-sticky,#android-bar')) return;
    var url = 'https://play.google.com/store/apps/details?id=info.lewetech.happyhuman&referrer=' + encodeURIComponent('utm_source=site&utm_medium=android_bar&utm_campaign=' + page);
    // Pages built around "start free" buttons: send Android straight to the store.
    [].forEach.call(D.querySelectorAll('a.btn[href="#pricing"]'), function (a) { a.href = url; play.push(a); });
    var a = D.createElement('a'); a.href = url; a.textContent = L[0] + ' →'; mount(a); quiet(a, play); return;
  }

  // iPhone
  [].forEach.call(D.querySelectorAll('.hh-sticky,#android-bar'), function (e) { e.remove(); });
  var P = 'projects/happy-human-z8lr83/databases/(default)/documents', sheet;
  function open(ev) {
    if (ev) ev.preventDefault();
    if (!sheet) build();
    sheet.style.display = 'flex'; var i = sheet.querySelector('input'); if (i) i.focus();
  }
  function build() {
    var c = function (t, s, x) { var e = D.createElement(t); e.setAttribute('style', s); if (x) e.textContent = x; return e; };
    sheet = c('div', 'position:fixed;inset:0;z-index:9100;background:rgba(10,12,16,.6);display:flex;align-items:flex-end;justify-content:center');
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', L[2]);
    var box = c('div', 'box-sizing:border-box;width:100%;max-width:520px;background:#15181D;color:#fff;border-radius:22px 22px 0 0;padding:26px 22px calc(26px + env(safe-area-inset-bottom));font:400 16px/1.5 system-ui,sans-serif;text-align:start');
    if (/^(ar|he|fa|ur)/.test(full)) box.dir = 'rtl';
    var h = c('div', 'font:700 21px/1.25 system-ui,sans-serif;margin:0 0 8px', L[2]), p = c('p', 'margin:0 0 16px;opacity:.82', L[3]);
    var f = c('form', 'display:grid;gap:10px;margin:0');
    var i = c('input', 'box-sizing:border-box;width:100%;padding:14px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.28);background:#1f242c;color:#fff;font:400 16px/1.3 system-ui,sans-serif');
    i.type = 'email'; i.required = true; i.maxLength = 254; i.autocomplete = 'email'; i.placeholder = L[4]; i.setAttribute('aria-label', L[4]);
    var b = c('button', 'padding:14px 16px;border-radius:14px;border:0;background:#E8C27A;color:#15181D;font:700 16px/1.3 system-ui,sans-serif;cursor:pointer', L[5]); b.type = 'submit';
    var n = c('p', 'margin:12px 0 0;font-size:13.5px;opacity:.72', L[6]); n.setAttribute('aria-live', 'polite');
    var x = c('button', 'margin:14px 0 0;padding:8px 0;border:0;background:none;color:#fff;opacity:.8;font:500 15px/1.3 system-ui,sans-serif;text-decoration:underline;cursor:pointer', L[9]); x.type = 'button';
    x.onclick = function () { sheet.style.display = 'none'; };
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.style.display = 'none'; });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') sheet.style.display = 'none'; });
    f.append(i, b); box.append(h, p, f, n, x); sheet.append(box); D.body.append(sheet);
    f.addEventListener('submit', async function (e) {
      e.preventDefault(); var email = i.value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) { i.focus(); return; }
      b.disabled = true;
      try {
        var hs = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email));
        var id = Array.from(new Uint8Array(hs)).map(function (v) { return v.toString(16).padStart(2, '0'); }).join('').slice(0, 40);
        var r = await fetch('https://firestore.googleapis.com/v1/' + P + ':commit?key=AIzaSyAV6Nxg7B4z46jN2Su1E9MDWtguUGrlf10', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ writes: [{ update: { name: P + '/waitlist/' + id, fields: { email: { stringValue: email }, consent: { stringValue: L[6] } } }, updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] })
        });
        if (!r.ok && r.status !== 409) throw new Error(r.status); // 409 = already on the list: same answer
        f.remove(); p.remove(); n.textContent = L[7]; n.style.fontSize = '16px'; n.style.opacity = '1'; bar.remove();
      } catch (_) { b.disabled = false; n.textContent = L[8]; }
    });
  }
  var bar = D.createElement('button'); bar.type = 'button'; bar.textContent = L[1]; bar.onclick = open; mount(bar); bar.style.width = 'calc(100% - 24px)';
  play.forEach(function (l) { l.addEventListener('click', open); });
  // "Start free" buttons lead to prices an iPhone cannot buy yet: they open the list instead.
  var start = [].slice.call(D.querySelectorAll('a.btn[href="#pricing"]'));
  start.forEach(function (l) { l.textContent = l.closest('nav,header:not(.hero)') ? 'iPhone' : L[5]; l.addEventListener('click', open); });
  quiet(bar, start.filter(function (l) { return !l.closest('nav,header:not(.hero)'); }));
  // The day Apple lists the app, the bar becomes the download link by itself.
  fetch('https://itunes.apple.com/lookup?id=6845003992&country=us').then(function (r) { return r.json(); }).then(function (j) {
    if (!(j.resultCount > 0)) return; var s = 'https://apps.apple.com/app/id6845003992';
    bar.textContent = 'HappyHuman – App Store →'; bar.onclick = function () { location.href = s; };
    play.concat(start).forEach(function (l) { l.removeEventListener('click', open); l.href = s; }); start.forEach(function (l) { l.textContent = 'App Store →'; });
  }).catch(function () {});
})();

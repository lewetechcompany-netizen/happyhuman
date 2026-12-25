/* Android visitors: one tap from any page to Google Play. */
(function () {
  if (!/Android/i.test(navigator.userAgent)) return;
  var link = document.querySelector('a[href*="play.google.com/store/apps/details?id=info.lewetech.happyhuman"]');
  if (!link) return;
  var page = (location.pathname.split('/').pop() || 'home').replace('.html', '') || 'home';
  if (page === 'index') page = 'home';
  var url = 'https://play.google.com/store/apps/details?id=info.lewetech.happyhuman&referrer=' +
    encodeURIComponent('utm_source=site&utm_medium=android_bar&utm_campaign=' + page);
  var t = {
    en: 'Free for 7 days on Google Play', fi: '7 päivää ilmaiseksi Google Playssa',
    es: '7 días gratis en Google Play', pt: '7 dias grátis no Google Play',
    de: '7 Tage gratis bei Google Play', fr: '7 jours gratuits sur Google Play',
    it: '7 giorni gratis su Google Play', pl: '7 dni za darmo w Google Play',
    tr: "Google Play'de 7 gün ücretsiz", nl: '7 dagen gratis op Google Play',
    sv: '7 dagar gratis på Google Play', no: '7 dager gratis på Google Play',
    nb: '7 dager gratis på Google Play', da: '7 dage gratis på Google Play',
    id: 'Gratis 7 hari di Google Play', ja: 'Google Playで7日間無料',
    ko: 'Google Play에서 7일 무료', vi: 'Miễn phí 7 ngày trên Google Play',
    hi: 'Google Play पर 7 दिन मुफ़्त', ar: 'مجانًا لمدة 7 أيام على Google Play',
    sw: 'Bure kwa siku 7 kwenye Google Play', zh: 'Google Play 免费试用 7 天'
  };
  var lang = (document.documentElement.lang || 'en').slice(0, 2);
  // Pages built around "start free" buttons: send Android straight to the store.
  [].forEach.call(document.querySelectorAll('a.btn[href="#pricing"]'), function (a) { a.href = url; });
  var bar = document.createElement('a');
  bar.href = url;
  bar.id = 'android-bar';
  bar.textContent = (t[lang] || t.en) + ' →';
  bar.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:12px;z-index:70;display:block;' +
    'text-align:center;background:#15181D;color:#fff;font:600 16px/1.3 system-ui,sans-serif;' +
    'padding:15px 18px;border-radius:999px;text-decoration:none;box-shadow:0 6px 24px rgba(0,0,0,.3);' +
    'border:1px solid #E8C27A');
  document.body.appendChild(bar);
  document.body.style.paddingBottom = '80px';
})();

/* Our own films on a page: a picture and a button. Nothing is loaded from YouTube before the visitor presses play.
   data-from: the time the film becomes public. Until then the page shows nothing. */
(function () {
  [].forEach.call(document.querySelectorAll('.film'), function (d) {
    if (d.dataset.from && Date.now() < Date.parse(d.dataset.from)) return;
    var css = document.getElementById('film-css');
    if (!css) {
      css = document.createElement('style'); css.id = 'film-css';
      css.textContent = '.film{max-width:760px;margin:26px auto}.film button{display:block;position:relative;width:100%;padding:0;border:0;border-radius:18px;overflow:hidden;cursor:pointer;background:#0d1512;aspect-ratio:16/9}.film img,.film iframe{display:block;width:100%;height:100%;border:0;object-fit:cover}.film iframe{aspect-ratio:16/9;border-radius:18px}.film button:after{content:"";position:absolute;left:50%;top:50%;width:72px;height:72px;margin:-36px 0 0 -36px;border-radius:50%;background:rgba(13,21,18,.82) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'%23fff\'%3E%3Cpath d=\'M8 5v14l11-7z\'/%3E%3C/svg%3E") center/40px no-repeat}.film button:focus-visible{outline:3px solid var(--ink);outline-offset:3px}.film p{margin:8px 2px 0;font-size:14px;color:var(--muted)}@media print{.film{display:none}}';
      document.head.appendChild(css);
    }
    var b = document.createElement('button'), i = document.createElement('img'), p = document.createElement('p');
    b.type = 'button'; b.setAttribute('aria-label', d.dataset.play); i.src = d.dataset.img; i.alt = ''; i.width = 960; i.height = 540; i.loading = 'lazy';
    b.appendChild(i); p.textContent = d.dataset.note; d.appendChild(b); d.appendChild(p); d.hidden = false;
    /* data-over: the film takes the place of the page's own picture, which becomes its cover. */
    var o = d.hasAttribute('data-over') && d.nextElementSibling, c = o && o.querySelector('img');
    if (c) { i.src = c.currentSrc || c.src; i.loading = 'eager'; o.style.display = 'none'; d.style.maxWidth = '780px'; d.style.margin = '22px 0 28px'; }
    /* Tells search engines that the page has a film, from the day it is public. */
    var l = document.createElement('script'), g = document.querySelector('meta[name="description"]');
    l.type = 'application/ld+json';
    l.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoObject', name: (document.querySelector('h1') || document).textContent.trim() || document.title, description: d.dataset.note + (g ? ' ' + g.content : ''), thumbnailUrl: [i.src], uploadDate: d.dataset.from, embedUrl: 'https://www.youtube-nocookie.com/embed/' + d.dataset.yt, inLanguage: document.documentElement.lang });
    document.head.appendChild(l);
    b.addEventListener('click', function () {
      var f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + d.dataset.yt + '?autoplay=1&rel=0&hl=' + encodeURIComponent(document.documentElement.lang || 'en'); f.title = d.dataset.play; // hl: the speech in the page's own language, when the film has it
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; d.replaceChild(f, b); f.focus();
    });
  });
})();

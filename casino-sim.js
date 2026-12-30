/* Three small simulations for the gambling pages: data-tool="sim" | "mart" | "rtp".
   Everything runs in the browser. No money, no account, nothing is sent anywhere. */
(function () {
  var root = document.getElementById('cs'); if (!root) return;
  var T = JSON.parse(document.getElementById('cs-t').textContent), tool = root.dataset.tool, $ = function (i) { return document.getElementById('cs-' + i); };
  var q = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var n0 = new Intl.NumberFormat(T.loc, { maximumFractionDigits: 0 }), n1 = new Intl.NumberFormat(T.loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function money(v, d) {
    var a = Math.abs(v), s = new Intl.NumberFormat(T.loc, { style: 'currency', currency: T.cur, minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: d ? 2 : 0 }).format(a);
    return (v < -0.004 ? '−' : '') + s;
  }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function seed() { return Math.floor(Math.random() * 1e9); }
  // ?embed=1: only the tool, for an <iframe> on somebody else's page, with one plain link home.
  if (q.has('embed')) {
    var css = document.createElement('style'); css.textContent = 'body>header,main>.hero,main>.doc,.film,footer,.hh-sticky,#device-bar,.emb{display:none!important}html,body{background:transparent}main{padding:0;margin:0;max-width:none}.hhc{max-width:none;margin:0;padding:14px 16px}.hhc.sim canvas{height:300px}.hhc.mart canvas{height:240px}.hhc.rtp canvas{height:200px}.hhc p{margin:8px 0}.hhc p:has(#cs-share){display:none}.hhc .res{gap:8px;margin:10px 0 4px}.hhc .res b{font-size:27px!important}.hhc .res div{padding:9px 11px}@media(max-width:560px){.hhc .res{grid-template-columns:1fr 1fr!important}.hhc.mart .row{grid-template-columns:1fr 1fr 1fr}.hhc.mart label{font-size:13px;min-height:2.6em}}';
    document.head.appendChild(css); var by = document.createElement('p'); by.className = 'small'; by.style.margin = '10px 4px 0';
    var home = document.createElement('a'); home.href = location.pathname; home.target = '_blank'; home.rel = 'noopener'; home.textContent = 'happyhuman.info'; by.appendChild(home); root.appendChild(by);
  }
  var cv = $('cv'), x = cv && cv.getContext('2d'), W = 0, H = 0;
  function size() { var r = Math.min(2, devicePixelRatio || 1), b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * r; cv.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); }
  function font(px, w) { return (w || 600) + ' ' + px + 'px Inter,system-ui,sans-serif'; }
  function title(t) { var px = W < 500 ? 12 : 14; do { x.font = font(px); px -= .5; } while (px > 8 && x.measureText(t).width > W - 24); x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText(t, 12, 20); x.font = font(W < 500 ? 12 : 14); }
  function val(id, lo, hi, def) { var e = $(id), v = parseFloat(e.value); return Math.min(hi, Math.max(lo, isFinite(v) ? v : def)); }
  function fromUrl(ids) { ids.forEach(function (i) { if (q.has(i) && $(i)) $(i).value = q.get(i); }); }
  function share(ids, extra) {
    $('share').addEventListener('click', function () {
      var p = new URLSearchParams(); ids.forEach(function (i) { p.set(i, $(i).value); }); if (extra) extra(p);
      var u = location.origin + location.pathname + '?' + p, done = function () { $('cp').textContent = T.copied; };
      if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ title: document.title, url: u }).catch(function () {}); return; }
      try { navigator.clipboard.writeText(u).then(done, function () { $('cp').textContent = u; }); } catch (e) { $('cp').textContent = u; }
    });
  }

  if (tool === 'sim') {
    var N = 1000, SP = 10000, run = 0, sd = parseInt(q.get('s'), 10) || 17;
    fromUrl(['g']);
    var draw = function (net, done, ahead, mark) {
      x.fillStyle = '#0d1512'; x.fillRect(0, 0, W, H);
      var mx = 12; for (var i = 0; i < N; i++) mx = Math.max(mx, -net[i], net[i] * 1.6);
      var zero = H * .30, up = (zero - 22) / mx * 1.6, dn = (H - zero - 20) / mx, r = W < 500 ? 1.7 : 2.3;
      x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 1.5; x.setLineDash([7, 6]); x.beginPath(); x.moveTo(0, zero); x.lineTo(W, zero); x.stroke(); x.setLineDash([]);
      for (i = 0; i < N; i++) {
        var X = 8 + (W - 16) * mark[i], v = net[i], Y = v >= 0 ? zero - Math.min(v * up, zero - 10) : zero - v * dn;
        x.fillStyle = v > 0 ? '#4ade80' : v < 0 ? '#ff7a70' : '#cbd5d1'; x.beginPath(); x.arc(X, Y, done && v > 0 && ahead < 40 ? r * 2.6 : r, 0, 7); x.fill();
      }
      x.font = font(W < 500 ? 12 : 14); x.fillStyle = '#fff'; x.textAlign = 'right'; x.fillText(T.line, W - 10, zero - 8);
      x.textAlign = 'left'; x.fillText(n0.format(done) + ' ' + T.spins, 10, 20);
    };
    var start = function (s) {
      var id = ++run, R = rng(s), net = new Int32Array(N), mark = [], p = { eu: 18 / 37, us: 18 / 38, coin: .5 }[$('g').value] || 18 / 37, done = 0, t0 = performance.now();
      for (var i = 0; i < N; i++) mark.push(R()); sd = s; $('go').textContent = T.again; size();
      var step = function (to) { for (; done < to; done++) for (var i = 0; i < N; i++) net[i] += R() < p ? 1 : -1; };
      var show = function (fin) {
        var a = 0, sum = 0; for (var i = 0; i < N; i++) { if (net[i] > 0) a++; sum += net[i]; }
        $('r1').textContent = n0.format(a); $('r2').textContent = n0.format(N - a); $('r3').textContent = money(sum / N); $('r4').textContent = n0.format(done);
        draw(net, fin ? done : done, fin ? a : 999, mark); if (fin) $('say').textContent = T.say.replace('{a}', n0.format(a));
      };
      $('say').textContent = '';
      if (calm) { step(SP); show(true); return; }
      (function frame(now) {
        if (id !== run) return; var k = Math.min(1, (now - t0) / 11000); step(Math.max(1, Math.round(Math.pow(SP, k)))); show(k >= 1); if (k < 1) requestAnimationFrame(frame);
      })(t0);
    };
    $('go').addEventListener('click', function () { start(run ? seed() : sd); }); $('g').addEventListener('change', function () { if (run) start(seed()); });
    size(); x.fillStyle = '#0d1512'; x.fillRect(0, 0, W, H);
    (function () { var R = rng(sd), net = new Int32Array(N), m = []; for (var i = 0; i < N; i++) m.push(R()); draw(net, 0, 999, m); })();
    if (q.has('s')) start(sd); share(['g'], function (p) { p.set('s', sd); });
  }

  if (tool === 'mart') {
    fromUrl(['b', 'm', 'n']); var ms = parseInt(q.get('s'), 10) || 7;
    var go = function (s) {
      ms = s; var R = rng(s), b = val('b', 1, 1000, 5), M = val('m', b, 1e6, 1275), n = Math.round(val('n', 10, 1000, 100)), res = [], good = 0, bust = 0, gs = 0, tot = 0;
      for (var e = 0; e < 1000; e++) {
        var cash = M, bet = b, dead = false;
        for (var i = 0; i < n; i++) { if (bet > cash) { dead = true; break; } if (R() < 18 / 37) { cash += bet; bet = b; } else { cash -= bet; bet *= 2; } }
        var d = cash - M; res.push(d); tot += d; if (dead) bust++; if (d > 0) { good++; gs += d; }
      }
      $('r1').textContent = n0.format(good); $('r2').textContent = n0.format(bust); $('r3').textContent = money(good ? gs / good : 0); $('r4').textContent = money(tot / 1000);
      res.sort(function (u, v) { return v - u; }); // best evening first
      size(); x.fillStyle = '#0d1512'; x.fillRect(0, 0, W, H);
      var lo = Math.min.apply(0, res), hi = Math.max.apply(0, res), zero = 30 + (H - 56) * hi / (hi - lo || 1), k = (H - 56) / (hi - lo || 1);
      for (i = 0; i < 1000; i++) { var X = 8 + (W - 16) * i / 1000, w = Math.max(.7, (W - 16) / 1000); x.fillStyle = res[i] >= 0 ? '#4ade80' : '#ff7a70'; x.globalAlpha = res[i] >= 0 ? .9 : .95; x.fillRect(X, res[i] >= 0 ? zero - res[i] * k : zero, w, Math.max(1, Math.abs(res[i]) * k)); }
      x.globalAlpha = 1; x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, zero); x.lineTo(W, zero); x.stroke();
      title(T.line); x.textAlign = 'right'; x.fillText(money(lo), W - 10, H - 8);
      $('say').textContent = T.say.replace('{b}', n0.format(bust)).replace('{g}', n0.format(good));
    };
    $('go').addEventListener('click', function () { go(seed()); }); ['b', 'm', 'n'].forEach(function (i) { $(i).addEventListener('change', function () { go(ms); }); });
    go(ms); share(['b', 'm', 'n'], function (p) { p.set('s', ms); }); addEventListener('resize', function () { go(ms); });
  }

  if (tool === 'rtp') {
    fromUrl(['b', 'n', 'h', 'r']);
    var calc = function () {
      var b = val('b', 0, 1000, 1), n = +$('n').value, h = +$('h').value, r = +$('r').value / 100, hr = b * n * 60 * (1 - r), yr = hr * h * 52;
      $('no').textContent = n; $('ho').textContent = n0.format(h) + ' ' + T.hour; $('ro').textContent = n1.format(r * 100) + T.pc;
      $('r1').textContent = money(hr, hr < 100); $('r2').textContent = money(yr / 12); $('r3').textContent = money(yr); $('r4').textContent = money(100 * Math.pow(r, 50), 1);
      size(); x.fillStyle = '#0d1512'; x.fillRect(0, 0, W, H); var L = 14, B = H - 30, A = 34, X = function (i) { return L + (W - 2 * L) * i / 100; }, Y = function (v) { return B - (B - A) * v / 100; };
      x.fillStyle = 'rgba(74,222,128,.16)'; x.beginPath(); x.moveTo(X(0), B); for (var i = 0; i <= 100; i++) x.lineTo(X(i), Y(100 * Math.pow(r, i))); x.lineTo(X(100), B); x.fill();
      x.strokeStyle = '#4ade80'; x.lineWidth = 3; x.beginPath(); for (i = 0; i <= 100; i++) x[i ? 'lineTo' : 'moveTo'](X(i), Y(100 * Math.pow(r, i))); x.stroke();
      title(T.line);
      [0, 25, 50, 100].forEach(function (i) { var v = 100 * Math.pow(r, i); x.fillStyle = '#fff'; x.beginPath(); x.arc(X(i), Y(v), 4, 0, 7); x.fill(); x.textAlign = i == 0 ? 'left' : i == 100 ? 'right' : 'center'; if (i) x.fillText(money(v), X(i), Y(v) - 12); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(n0.format(i), X(i), H - 9); });
    };
    ['b', 'n', 'h', 'r'].forEach(function (i) { $(i).addEventListener('input', calc); }); calc(); share(['b', 'n', 'h', 'r']); addEventListener('resize', calc);
  }
})();

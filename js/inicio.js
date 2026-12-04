/* E-SIMULA 24H PADDOCK · Rediseño de la pestaña 0.Inicio.
 * Capa de presentación: cuando el motor dibuja Inicio, reorganiza ese mismo contenido
 * (sin tocar motor-cliente.js/ts ni las demás pestañas). Mueve los nodos originales
 * (hero con su imagen, logo de carrera, notificaciones, nombre de escudería), así que
 * rutas, IDs, clases y eventos de esos elementos no cambian. Si algo falla, se deja el
 * diseño original. Estilos en css/inicio.css (todo bajo .ini). */
(function () {
  'use strict';
  var main = document.getElementById('main');
  if (!main || !window.MutationObserver) return;
  var P = {flag:'M5 21V4m0 0h11l-2 4 2 4H5',coin:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5v8m-3-5.5c0-1 1.3-1.5 3-1.5s3 .5 3 1.5-1.3 1.5-3 1.5-3 .5-3 1.5 1.3 1.5 3 1.5 3-.5 3-1.5',trend:'M3 17l6-6 4 4 8-8M15 7h6v6',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',trophy:'M8 4h8v5a4 4 0 01-8 0V4zM5 5h3v3a3 3 0 01-3-3zm14 0h-3v3a3 3 0 003-3zM12 13v4m-4 4h8',bell:'M6 16V11a6 6 0 1112 0v5l2 2H4zM10 20a2 2 0 004 0',bolt:'M13 2L4 14h7l-1 8 9-12h-7z',cpu:'M7 7h10v10H7zM9 3v4m6-4v4M9 17v4m6-4v4M3 9h4m10 0h4M3 15h4m10 0h4',users:'M16 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM21 20v-1a4 4 0 00-3-3.9M16 4.1a3.5 3.5 0 010 6.8',wrench:'M14.7 6.3a4 4 0 005 5L12 19l-4-4zM3 21l4-4',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',lock:'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',target:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 100 8 4 4 0 000-8z',map:'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14m6-12v14',leaf:'M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19l6-6',chart:'M4 20V10m6 10V4m6 16v-7m5 7H3',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 4v5l3 2',cart:'M3 4h2l2.5 11h10L20 8H7M9 20a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z',flask:'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3',check:'M5 12l5 5 9-10'};
  function ic(n) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (P[n] || P.star) + '"/></svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function num(s) { var m = String(s || '').replace(/[−–]/g, '-').match(/-?\d[\d.]*/); return m ? parseFloat(m[0].replace(/\./g, '')) : 0; }
  function sec(l) { return main.querySelector('section[aria-label="' + l + '"]'); }
  function gb(s) { var g = s && s.querySelector(':scope > .gb'); return g ? g.outerHTML : ''; }
  var BI = {idi:'cpu',rrhh:'users',compras:'wrench',finanzas:'coin',ventas:'star',estrategia:'target',rsc:'leaf',mercados:'map',tiempo:'clock',carrera:'flag'};
  var NT = {RESPUESTA:'chart',PROFESORADO:'flag',ALERTA:'bell',SANCION:'shield',CARRERA:'flag',NOVEDAD:'star'};
  var NIV = ['Novato','Mecánico','Ingeniero','Jefe de pista','Director','Leyenda'];

  function radar(B) {
    var n = B.length, R = 110, C = 140;
    function pt(i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [C + Math.cos(a) * R * v / 100, C + Math.sin(a) * R * v / 100]; }
    var web = [25, 50, 75, 100].map(function (k) { return '<polygon points="' + B.map(function (_, i) { return pt(i, k).join(','); }).join(' ') + '" fill="none" stroke="#e0e3e9"/>'; }).join('');
    var poly = B.map(function (b, i) { return pt(i, b.v).join(','); }).join(' ');
    var dots = B.map(function (b, i) { var p = pt(i, b.v); return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="' + esc(b.col) + '" stroke="#fff" stroke-width="2"/>'; }).join('');
    var lab = B.map(function (b, i) { var p = pt(i, 122); return '<text x="' + p[0] + '" y="' + p[1] + '" text-anchor="' + (p[0] < C - 5 ? 'end' : p[0] > C + 5 ? 'start' : 'middle') + '" dominant-baseline="middle">' + esc(b.l.replace(' estratégica', '').replace(' operativa', '')) + '</text>'; }).join('');
    return '<svg class="radar" viewBox="-96 -14 472 300" role="img" aria-label="Radar de índices">' + web + '<polygon points="' + poly + '" fill="#c40e2733" stroke="#c40e27" stroke-width="2.5" stroke-linejoin="round"/>' + dots + lab + '</svg>';
  }
  function gauge(b) {
    var len = 2 * Math.PI * 36, dcl = /ok/.test(b.dc) ? 'up' : /bad/.test(b.dc) ? 'dn' : 'eq';
    return '<a class="ini-gauge' + (b.key ? ' key' : '') + '" href="#' + esc(b.v2) + '" data-v="' + esc(b.v2) + '" style="--c:' + esc(b.col) + '"><div class="ini-ring"><svg viewBox="0 0 84 84" aria-hidden="true"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" style="--d:' + (len * b.v / 100) + '"/></svg><b>' + b.v + '</b></div><span class="ini-gl">' + esc(b.l) + '</span>' + (b.key ? '<span class="ini-key">CLAVE</span>' : '') + (b.d ? '<em class="ini-d ' + dcl + '">' + esc(b.d) + '</em>' : '') + '</a>';
  }
  function track(r) {
    return '<ol class="ini-track" aria-label="Temporada: 12 rondas">' + Array.apply(null, Array(12)).map(function (_, i) { return '<li class="' + (i + 1 < r ? 'done' : i + 1 === r ? 'now' : '') + '"><b>' + (i + 1) + '</b></li>'; }).join('') + '</ol>';
  }

  function build() {
    if (main.querySelector('.ini')) return;
    var hero = sec('Estado de la ronda'), res = sec('Resumen'), idxS = sec('Índices de gestión'), notS = sec('Notificaciones urgentes'), carS = sec('Próxima carrera'), decS = sec('Estado de las decisiones');
    if (!(hero && res && idxS && notS && carS && decS)) return;
    try {
      /* ---- lectura (sin modificar nada todavía) ---- */
      var tiles = [].map.call(res.querySelectorAll('a.tile'), function (a) {
        var b = a.querySelector('b'), sp = a.querySelector('span');
        return {l: sp ? sp.textContent : '', val: b ? b.textContent : '', cls: b ? b.className : '', sub: (a.querySelector('small') || {}).textContent || '', v: a.getAttribute('data-v') || 'informacion', info: a.getAttribute('data-info')};
      });
      var barsC = idxS.querySelectorAll('.bars'), perf = [], emp = [];
      [].forEach.call(barsC, function (c, k) {
        [].forEach.call(c.querySelectorAll('a.bar'), function (a) {
          var r = a.querySelector('.r'), l = r.firstElementChild.cloneNode(true), vs = r.lastElementChild, dl = vs.querySelector('span');
          [].forEach.call(l.querySelectorAll('.tag'), function (t) { t.remove(); });
          var it = a.querySelector('.t i'), v2 = a.getAttribute('data-v') || '';
          (k === 0 ? perf : emp).push({l: l.textContent.trim(), v: num(vs.firstChild && vs.firstChild.textContent), v2: v2, col: it ? it.style.background || '#c40e27' : '#c40e27', key: a.classList.contains('key'), d: dl ? dl.textContent.trim() : '', dc: dl ? dl.className : ''});
        });
      });
      var decs = [].map.call(decS.querySelectorAll('a.dec'), function (a) {
        var st = a.querySelector('.st'), c = a.cloneNode(true);
        [].forEach.call(c.querySelectorAll('.st,span'), function (x) { x.remove(); });
        var dot = a.querySelector('span');
        return {v: a.getAttribute('data-v') || '', col: dot && dot.style.background || '#64748B', n: c.textContent.trim(), st: st ? st.textContent : '', sty: st ? st.getAttribute('style') || '' : ''};
      });
      var decNote = (decS.querySelector('.note') || {}).textContent || '';
      var notHead = notS.querySelector('a[data-v="notis"]');
      var kText = (hero.querySelector('.k') || {}).textContent || '';
      var ronda = num((kText.match(/RONDA\s+(\d+)/) || [0, 1])[1]) || 1;
      var team = (document.getElementById('hName') || {}).textContent || '';
      var tVal = tiles.filter(function (t) { return /^Valoraci/.test(t.l); })[0];
      var tPos = tiles.filter(function (t) { return /general/.test(t.l); })[0];
      var valAcum = tVal ? num((tVal.sub.match(/\d+/) || [0])[0]) : 0;
      var posGen = tPos ? num(tPos.val) : null, pts = tPos ? num((tPos.sub.match(/(\d+)\s*puntos/) || [0, 0])[1]) : 0;
      var lvl = Math.min(5, Math.floor(valAcum / 20)), xp = (valAcum % 20) * 5;
      var done = decs.filter(function (d) { return /Con decisiones/.test(d.st); }).length;
      var all = perf.concat(emp);
      function iv(k) { return all.filter(function (b) { return b.v2 === k; })[0]; }
      var tesT = tiles[0], tesOk = tesT && num(tesT.val) > 0;
      var LOG = [['En pista', 'flag', ronda >= 2, 'Ronda 1 jugada'], ['Caja positiva', 'shield', !!tesOk, 'Tesorería > 0'], ['Finanzas en forma', 'coin', !!iv('finanzas') && iv('finanzas').v >= 60, 'Financiero ≥ 60'], ['Estratega', 'target', !!iv('estrategia') && iv('estrategia').v >= 50, 'Coherencia ≥ 50'], ['Eco-equipo', 'leaf', !!iv('rsc') && iv('rsc').v >= 60, 'RSC ≥ 60'], ['Top 5', 'trophy', posGen != null && posGen > 0 && posGen <= 5, 'Campeonato']];
      var TI = function (l) { return /^Tesorer/.test(l) ? 'coin' : /^Resultado/.test(l) ? 'trend' : /^Valoraci/.test(l) ? 'star' : /general/.test(l) ? 'trophy' : 'flag'; };
      var TC = ['#0f766e', '#b91c1c', '#5B3DF5', '#C2410C', '#1D4ED8'];

      /* ---- clasificar el resto de hijos de #main ---- */
      var pre = [], extra = [], post = [];
      [].forEach.call(main.children, function (n) {
        if (n === hero || n === res || n === idxS || n === decS || n.contains(notS)) return;
        if (n.classList.contains('banner')) pre.push(n);
        else if (n.matches('p.note')) post.push(n);
        else if (n.querySelector && n.querySelector('.sim-quick')) post.unshift(n);
        else extra.push(n);
      });

      /* ---- plantilla ---- */
      var html = '<div data-slot="pre"></div><div data-slot="hero"></div><div data-slot="extra"></div>' +
        '<section class="ini-pnl ini-player" aria-label="Tu escudería"><div class="ini-lvl" style="--xp:' + xp + '"><b>' + (lvl + 1) + '</b></div><div class="ini-who"><small>NIVEL ' + (lvl + 1) + (team ? ' · ' + esc(team.toUpperCase()) : '') + '</small><h3>' + NIV[lvl] + '</h3><div class="ini-xp"><i style="width:' + xp + '%"></i></div><small>' + xp + ' / 100 XP para el siguiente nivel</small><div class="ini-chips"><span class="ini-chip">' + ic('trophy') + (posGen ? posGen + '.º general' : 'Sin clasificar') + '</span><span class="ini-chip">' + ic('bolt') + pts + ' pts</span><span class="ini-chip">' + ic('check') + done + '/' + decs.length + ' decisiones</span></div></div></section>' +
        '<section class="ini-kpis" aria-label="Resumen">' + gb(res) + tiles.map(function (t) {
          var pv = /^Valoraci/.test(t.l) ? '<div class="ini-prog"><i style="width:' + Math.max(0, Math.min(100, num(t.val))) + '%"></i></div>' : '';
          return '<a class="ini-kpi ' + (/bad/.test(t.cls) ? 'bad' : /ok/.test(t.cls) ? 'ok' : '') + '" href="#' + esc(t.v) + '" data-v="' + esc(t.v) + '"' + (t.info ? ' data-info="' + esc(t.info) + '"' : '') + '><span class="ini-ic">' + ic(TI(t.l)) + '</span><small>' + esc(t.l) + '</small><b>' + esc(t.val) + '</b><small>' + esc(t.sub) + '</small>' + pv + '</a>';
        }).join('') + '</section>' +
        '<section class="ini-pnl" aria-label="Índices de gestión">' + gb(idxS) + '<h2><span class="ini-letter">' + ic('chart') + '</span>Índices de gestión<span class="ini-sub">' + esc((idxS.querySelector('.note') || {}).textContent || '') + '</span></h2><div class="ini-idx">' + radar(all) +
        '<div><div class="ini-sub"><b>Rendimiento</b> · entran en el cálculo de la carrera</div><div class="ini-gauges">' + perf.map(gauge).join('') + '</div><div class="ini-sub"><b>Empresa</b> · patrocinadores, nota y estrategia</div><div class="ini-gauges">' + emp.map(gauge).join('') + '</div></div></div></section>' +
        '<div class="ini-row"><section class="ini-pnl" aria-label="Notificaciones urgentes">' + gb(notS) + '<h2><span class="ini-letter">' + ic('bell') + '</span>Notificaciones' + (notHead ? '<a class="ini-sub" href="#notis" data-v="notis">' + esc(notHead.textContent) + '</a>' : '') + '</h2><div data-slot="notis"></div></section><div data-slot="race"></div></div>' +
        '<section class="ini-pnl" aria-label="Logros"><div class="ini-lg"><div><span class="ini-pillr">' + LOG.filter(function (x) { return x[2]; }).length + ' de ' + LOG.length + ' conseguidos</span><h2>Logros</h2><p>Desbloquea insignias cuidando tus índices y tu tesorería.</p></div></div><div class="ini-badges">' + LOG.map(function (l) { return '<div class="ini-badge ' + (l[2] ? '' : 'lock') + '"><span class="hx">' + ic(l[2] ? l[1] : 'lock') + '</span><b>' + l[0] + '</b><small>' + l[3] + '</small></div>'; }).join('') + '</div></section>' +
        '<section class="ini-pnl" aria-label="Estado de las decisiones">' + gb(decS) + '<h2><span class="ini-letter">' + ic('check') + '</span>Estado de las decisiones<span class="ini-sub">' + esc(decNote) + '</span></h2><div class="ini-prog"><i style="width:' + (decs.length ? Math.round(done * 100 / decs.length) : 0) + '%"></i></div><div class="ini-decs">' + decs.map(function (d) {
          return '<a class="ini-dec" href="#' + esc(d.v) + '" data-v="' + esc(d.v) + '" style="--c:' + esc(d.col) + '"><span class="ini-di">' + ic(BI[d.v]) + '</span><span class="ini-dn">' + esc(d.n) + '</span><span class="ini-ds" style="' + esc(d.sty) + '">' + esc(d.st) + '</span></a>';
        }).join('') + '</div></section><div data-slot="post"></div>';
      var wrap = document.createElement('div');
      wrap.className = 'ini';
      wrap.innerHTML = html;

      /* ---- mover nodos originales a su sitio (no se clonan) ---- */
      function put(slot, nodes) { var s = wrap.querySelector('[data-slot="' + slot + '"]'); if (s) s.replaceWith.apply(s, nodes); }
      var notis = notS.querySelector('.notis');
      [].forEach.call(notis ? notis.querySelectorAll('.noti') : [], function (n) {
        var tg = n.querySelector('.tag'); if (!tg) return;
        n.style.setProperty('--c', tg.style.background || '#4A5768');
        n.insertAdjacentHTML('afterbegin', '<span class="ini-nb">' + ic(NT[tg.textContent.trim()] || 'star') + '</span>');
      });
      var h2c = carS.querySelector('h2'); if (h2c) h2c.insertAdjacentHTML('afterbegin', '<span class="ini-letter">' + ic('flag') + '</span>');
      carS.classList.add('ini-pnl');
      extra.forEach(function (n) { if (n.classList && n.classList.contains('card')) n.classList.add('ini-pnl'); });
      hero.insertAdjacentHTML('beforeend', track(ronda));
      put('pre', pre); put('hero', [hero]); put('extra', extra); put('notis', notis ? [notis] : []); put('race', [carS.closest('.row2') ? carS : carS]); put('post', post);
      main.replaceChildren(wrap);
    } catch (e) { if (window.console) console.warn('Inicio: se mantiene el diseño original', e); }
  }
  var obs = new MutationObserver(function () { obs.disconnect(); try { build(); } finally { obs.observe(main, {childList: true}); } });
  build();
  obs.observe(main, {childList: true});
})();

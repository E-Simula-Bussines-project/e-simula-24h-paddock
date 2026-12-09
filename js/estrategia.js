/* E-SIMULA 24H PADDOCK · Rediseño de la pestaña 3.Dirección y estrategia.
 * Capa de presentación, igual que js/inicio.js: cuando el motor dibuja el formulario de
 * Dirección y estrategia, reorganiza ese mismo formulario (sin tocar motor-cliente.js/ts ni
 * las demás pestañas). Los controles originales (select, input, textarea) NO se clonan: se
 * conservan con sus data-k y el motor sigue recibiendo sus eventos "change". Las tarjetas de
 * elección solo cambian el valor del select original y lanzan ese evento.
 * Si algo falla, se deja el diseño original. Estilos en css/estrategia.css (todo bajo .est). */
(function () {
  'use strict';
  var main = document.getElementById('main');
  if (!main || !window.MutationObserver) return;

  var P = {
    coin: 'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5v8m-3-5.5c0-1 1.3-1.5 3-1.5s3 .5 3 1.5-1.3 1.5-3 1.5-3 .5-3 1.5 1.3 1.5 3 1.5 3-.5 3-1.5',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    leaf: 'M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19l6-6',
    layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
    users: 'M16 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM21 20v-1a4 4 0 00-3-3.9M16 4.1a3.5 3.5 0 010 6.8',
    check: 'M5 12l5 5 9-10',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',
    flag: 'M5 21V4m0 0h11l-2 4 2 4H5',
    swap: 'M7 7h13l-3-3M17 17H4l3 3',
    target: 'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 100 8 4 4 0 000-8z',
    doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6'
  };
  function ic(n) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (P[n] || P.star) + '"/></svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }

  /* Descripciones orientativas de cada estrategia (definiciones generales de dirección de empresas). */
  var STRAT = {
    COSTES: {i: 'coin', t: 'Eficiencia', d: 'Producir y operar al menor coste posible para poder competir en precio.', p: 'ganar con neumáticos bien gestionados y paradas perfectas, gastando justo lo necesario.'},
    DIFERENCIACION: {i: 'star', t: 'Valor de marca', d: 'Ofrecer algo único, ya sea producto, marca o rendimiento, por lo que el cliente paga más.', p: 'el coche más rápido y espectacular de la parrilla, el que todos quieren ver.'},
    ENFOQUE: {i: 'leaf', t: 'Sostenible', d: 'Centrarse en un nicho concreto con una propuesta sostenible.', p: 'especialista en un circuito concreto, con un coche limpio y muy eficiente.'},
    DIVERSIFICACION: {i: 'layers', t: 'Varias líneas', d: 'Repartir el riesgo con varias fuentes de ingresos.', p: 'correr en varias categorías a la vez para no depender de una sola carrera.'},
    ALIANZAS: {i: 'users', t: 'Cooperación', d: 'Crecer de la mano de socios, proveedores y patrocinadores.', p: 'un equipo con grandes socios y patrocinadores que te empujan en cada vuelta.'}
  };
  var JUNTA = {
    MANTENER: {i: 'check', t: 'Continuidad', d: 'Sigues con la estrategia que ya has declarado.'},
    CAMBIAR: {i: 'swap', t: 'Con coste', d: 'Replanteas la estrategia declarada. Implica un coste.'}
  };
  var calcAct = ''; /* activo total escrito en la calculadora (solo en pantalla, no se guarda) */
  var pendingFocus = null; /* tras cada cambio el motor repinta: se devuelve el foco a la misma opción */

  function fire(el) { el.dispatchEvent(new Event('change', {bubbles: true})); }

  /* Grupo de tarjetas que gobierna un <select> original. */
  function radioGroup(sel, meta, labelId) {
    var cur = sel.value, dis = sel.disabled, first = true;
    var opts = [].filter.call(sel.options, function (o) { return o.value !== ''; });
    var anyChecked = opts.some(function (o) { return o.value === cur; });
    var html = opts.map(function (o) {
      var m = meta[o.value] || {i: 'flag', t: '', d: ''}, on = o.value === cur;
      var tab = on || (!anyChecked && first) ? 0 : -1; first = false;
      return '<button type="button" class="est-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" tabindex="' + tab + '" data-val="' + esc(o.value) + '" data-k="' + esc(sel.dataset.k) + '"' + (dis ? ' disabled' : '') + '>' +
        '<span class="est-oi">' + ic(m.i) + '</span>' +
        '<span class="est-ot"><b>' + esc(o.textContent) + '</b>' + (m.d ? '<small>' + esc(m.d) + '</small>' : '') + (m.p ? '<span class="est-pist">' + ic('flag') + '<span><b>En pista:</b> ' + esc(m.p) + '</span></span>' : '') + '</span>' +
        (m.t ? '<em class="est-tag">' + esc(m.t) + '</em>' : '') +
        '<span class="est-tick" aria-hidden="true">' + ic('check') + '</span></button>';
    }).join('');
    var box = document.createElement('div');
    box.className = 'est-opts';
    box.setAttribute('role', 'radiogroup');
    box.setAttribute('aria-labelledby', labelId);
    box.innerHTML = html;
    function choose(btn) {
      if (sel.disabled || btn.disabled) return;
      pendingFocus = {k: sel.dataset.k, v: btn.getAttribute('data-val')};
      sel.value = btn.getAttribute('data-val');
      fire(sel);
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('.est-opt'); if (b) choose(b); });
    box.addEventListener('keydown', function (e) {
      var keys = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1};
      if (!(e.key in keys)) return;
      var bs = [].slice.call(box.querySelectorAll('.est-opt:not([disabled])'));
      var i = bs.indexOf(document.activeElement);
      if (i < 0 || !bs.length) return;
      e.preventDefault();
      choose(bs[(i + keys[e.key] + bs.length) % bs.length]);
    });
    return box;
  }

  /* Cuentarrevoluciones del objetivo ROA (0–20 %): solo visual, el valor real es el input original. */
  function dial(v) {
    var R = 90, cx = 110, cy = 112;
    var ticks = [0, 5, 10, 15, 20].map(function (t) {
      var a = Math.PI * (1 - t / 20);
      return '<text x="' + (cx + Math.cos(a) * (R + 15)).toFixed(1) + '" y="' + (cy - Math.sin(a) * (R + 15) + 4).toFixed(1) + '" text-anchor="middle">' + t + '</text>';
    }).join('');
    return '<svg viewBox="0 0 220 166" role="img" aria-label="Cuentarrevoluciones del objetivo ROA"><defs><linearGradient id="est-g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#1fbf6b"/><stop offset=".55" stop-color="#f5a623"/><stop offset="1" stop-color="#e10600"/></linearGradient></defs>' +
      '<path class="est-arc-bg" d="M20 112A90 90 0 0 1 200 112"/><path class="est-arc-fg" d="M20 112A90 90 0 0 1 200 112"/>' + ticks +
      '<g class="est-needle"><line x1="110" y1="112" x2="110" y2="40"/><circle cx="110" cy="112" r="8"/></g>' +
      '<text class="est-dv" id="est-rv" x="110" y="154" text-anchor="middle">' + (v != null ? v : '—') + '</text></svg>';
  }
  function setDial(box, v) {
    var x = Math.max(0, Math.min(20, v || 0));
    var fg = box.querySelector('.est-arc-fg'), nd = box.querySelector('.est-needle'), tx = box.querySelector('#est-rv');
    if (fg) fg.style.strokeDasharray = (Math.PI * 90 * x / 20).toFixed(1) + ' 999';
    if (nd) nd.style.transform = 'rotate(' + (-90 + 180 * x / 20) + 'deg)';
    if (tx) tx.textContent = v == null ? '—' : String(v);
  }

  function section(n, id, title, help, state) {
    var s = document.createElement('section');
    s.className = 'est-pnl';
    s.setAttribute('aria-labelledby', id);
    s.innerHTML = '<h2 id="' + id + '"><span class="est-n">' + n + '</span>' + esc(title) +
      (state ? '<span class="est-state ' + (state.ok ? 'ok' : 'pend') + '">' + (state.ok ? ic('check') : '') + esc(state.txt) + '</span>' : '') + '</h2>' +
      (help ? '<p class="est-help">' + esc(help) + '</p>' : '');
    return s;
  }

  function build() {
    if (main.querySelector('.est')) return;
    var frm = main.querySelector('form#frm');
    var sEst = frm && frm.querySelector('select[data-k="estrategia"]');
    if (!sEst) return;
    var card = frm.closest('.card');
    if (!card || card.parentNode !== main) return;
    try {
      /* ---- lectura ---- */
      var roa = frm.querySelector('input[data-k="roa"]');
      var jun = frm.querySelector('select[data-k="junta"]');
      var mem = frm.querySelector('textarea[data-k="memoria"]');
      var title = (card.querySelector('h2') || {}).textContent || 'Dirección y estrategia';
      var notes = [].slice.call(card.querySelectorAll(':scope > p.note'));
      var status = notes[0] ? notes[0].textContent : '';
      var devNote = notes.length > 1 ? notes[notes.length - 1] : null;
      var editable = /autom/i.test(status), unavailable = /no est/i.test(status);
      var curOpt = sEst.options[sEst.selectedIndex];
      var curName = curOpt && curOpt.value ? curOpt.textContent : '';
      var roaVal = roa && roa.value !== '' ? Number(roa.value) : null;
      var memLen = mem ? mem.value.length : 0;
      var lblEst = sEst.closest('label'), lblJun = jun && jun.closest('label'), lblRoa = roa && roa.closest('label'), lblMem = mem && mem.closest('label');
      var sub = unavailable ? 'Este bloque no está disponible en este tipo de ronda.' : editable ? 'Define hacia dónde lleva tu escudería la dirección de la empresa. Los cambios se guardan automáticamente.' : 'Solo consulta en esta ronda: puedes ver tus decisiones, pero no modificarlas.';
      var stTxt = unavailable ? 'No disponible' : editable ? 'Editable' : 'Solo consulta';

      /* ---- cabecera ---- */
      var wrap = document.createElement('div');
      wrap.className = 'est';
      wrap.innerHTML = '<header class="est-hero"><div class="est-hero-in"><small class="est-kick">' + ic('flag') + 'Bloque 3 · Dirección</small><h1>' + esc(title) + '</h1><p>' + esc(sub) + '</p>' +
        '<div class="est-chips"><span class="est-chip ' + (editable ? 'live' : '') + '">' + esc(stTxt) + '</span>' +
        '<span class="est-chip">' + ic('target') + (curName ? esc(curName) : 'Sin estrategia declarada') + '</span>' +
        (roa ? '<span class="est-chip">' + ic('coin') + (roaVal != null ? 'ROA objetivo ' + roaVal + ' %' : 'ROA sin fijar') + '</span>' : '') + '</div><div class="est-prog" data-slot="prog"></div></div><div class="est-car" aria-hidden="true"><i class="est-sp"></i><i class="est-sp"></i><i class="est-sp"></i><img src="assets/gt.webp" alt="" width="395" height="121" decoding="async"></div></header><div data-slot="form"></div>';

      /* ---- formulario: se conserva el <form id="frm"> original ---- */
      var native = document.createElement('div');
      native.className = 'est-native';
      native.hidden = true;
      var secs = [], n = 0;

      var s1 = section(++n, 'est-t1', 'Estrategia declarada', 'Elige el enfoque con el que tu escudería quiere competir. Las descripciones son orientativas.', {ok: !!curName, txt: curName ? 'Elegida' : 'Pendiente'});
      s1.appendChild(radioGroup(sEst, STRAT, 'est-t1'));
      if (sEst.disabled && editable) s1.insertAdjacentHTML('beforeend', '<p class="est-lock">' + ic('lock') + 'Ahora está bloqueada: solo se cambia al inicio de la temporada y en las juntas.</p>');
      native.appendChild(lblEst);
      secs.push(s1);

      if (roa) {
        var s2 = section(++n, 'est-t2', 'Objetivo de rentabilidad', 'ROA: resultado de explotación entre activo total, en %. Fija una meta realista para tu plan.', {ok: roaVal != null, txt: roaVal != null ? 'Fijado' : 'Pendiente'});
        var box = document.createElement('div');
        box.className = 'est-roa';
        var dis = roa.disabled ? ' disabled' : '';
        box.innerHTML = '<div class="est-dial">' + dial(roaVal) + '<span class="est-du">% ROA objetivo</span></div>' +
          '<div class="est-ctl"><button type="button" class="est-step" data-d="-1" aria-label="Bajar un punto"' + dis + '>−</button><div data-slot="roa"></div><button type="button" class="est-step" data-d="1" aria-label="Subir un punto"' + dis + '>+</button></div>' +
          '<div class="est-presets" role="group" aria-label="Valores habituales">' + [2, 4, 6, 8, 10].map(function (v) { return '<button type="button" class="est-pre' + (roaVal === v ? ' on' : '') + '" data-pv="' + v + '"' + dis + '>' + v + ' %</button>'; }).join('') + '</div>' +
          '<div class="est-calc"><h3>' + ic('doc') + 'Prueba las cuentas</h3><p>¿Qué resultado necesitas para llegar a tu objetivo? Escribe tu activo total (lo ves en Información › Balance de situación).</p>' +
          '<label class="est-calc-f">Activo total (€)<input type="number" min="0" step="1000" inputmode="numeric" id="est-act" placeholder="Ej.: 120000" value="' + esc(calcAct) + '"></label><p class="est-out" id="est-out" aria-live="polite"></p></div>';
        box.querySelector('[data-slot="roa"]').replaceWith(lblRoa);
        function setRoa(v, key) { if (roa.disabled) return; pendingFocus = {k: 'roa', b: key}; roa.value = String(Math.max(0, v)); fire(roa); }
        function calcOut() {
          var o = box.querySelector('#est-out'), act = Number(calcAct), r = Number(roa.value);
          if (!o) return;
          if (!act || roa.value === '') { o.textContent = 'Fija el ROA y escribe tu activo total para ver el resultado que necesitas.'; return; }
          var f = function (n) { return Math.round(n).toLocaleString('es-ES'); };
          o.innerHTML = 'Con un activo de <b>' + f(act) + ' €</b> y un ROA del <b>' + r + ' %</b>, necesitas un resultado de explotación de <b>' + f(act * r / 100) + ' €</b>.';
        }
        box.addEventListener('click', function (e) {
          var st = e.target.closest('.est-step'), pr = e.target.closest('.est-pre');
          if (st) setRoa((Number(roa.value) || 0) + Number(st.getAttribute('data-d')), 'step' + st.getAttribute('data-d'));
          else if (pr) setRoa(Number(pr.getAttribute('data-pv')), 'pre' + pr.getAttribute('data-pv'));
        });
        roa.addEventListener('input', function () { setDial(box, roa.value === '' ? null : Number(roa.value)); calcOut(); });
        box.querySelector('#est-act').addEventListener('input', function (e) { calcAct = e.target.value; calcOut(); });
        calcOut();
        /* la aguja arranca en 0 y sube hasta el valor al pintar la pestaña */
        var dl = box.querySelector('.est-dial');
        setDial(box, null);
        requestAnimationFrame(function () { requestAnimationFrame(function () { if (dl.isConnected) setDial(box, roaVal); }); });
        s2.appendChild(box);
        secs.push(s2);
      }

      if (jun) {
        var s3 = section(++n, 'est-t3', 'Junta: decisión sobre la estrategia', 'La junta revisa tu estrategia. Decide si la mantienes o la cambias.', {ok: !!jun.value, txt: jun.value ? 'Decidida' : 'Pendiente'});
        s3.insertAdjacentHTML('beforeend', '<img class="est-deco" src="assets/info-pitlane.webp" alt="" width="434" height="186" loading="lazy" decoding="async">');
        s3.appendChild(radioGroup(jun, JUNTA, 'est-t3'));
        native.appendChild(lblJun);
        secs.push(s3);
      }

      if (mem) {
        var s4 = section(++n, 'est-t4', 'Memoria estratégica', 'Explica con tus palabras qué estrategia has seguido y por qué. Se guarda al salir del campo.', {ok: memLen > 0, txt: memLen > 0 ? 'Redactada' : 'Pendiente'});
        var mb = document.createElement('div');
        mb.className = 'est-mem';
        mb.innerHTML = '<div data-slot="mem"></div><small class="est-count" id="est-cnt">' + memLen + ' caracteres</small>';
        mb.querySelector('[data-slot="mem"]').replaceWith(lblMem);
        mem.addEventListener('input', function () { var c = mb.querySelector('#est-cnt'); if (c) c.textContent = mem.value.length + ' caracteres'; });
        s4.appendChild(mb);
        secs.push(s4);
      }

      var done = secs.filter(function (x) { return x.querySelector('.est-state.ok'); }).length;
      wrap.querySelector('[data-slot="prog"]').outerHTML = '<div class="est-pg" role="img" aria-label="Plan de carrera: ' + done + ' de ' + secs.length + ' apartados completos"><span>' + (done === secs.length ? ic('check') + '¡Plan listo para la parrilla!' : 'Plan de carrera <b>' + done + '/' + secs.length + '</b>') + '</span><div class="est-flags">' + secs.map(function (x) { return '<i class="' + (x.querySelector('.est-state.ok') ? 'ok' : '') + '"></i>'; }).join('') + '</div></div>';
      frm.className = 'est-form';
      frm.replaceChildren.apply(frm, secs.concat([native]));
      wrap.querySelector('[data-slot="form"]').replaceWith(frm);
      if (devNote) { devNote.classList.add('est-dev'); wrap.appendChild(devNote); }
      card.replaceWith(wrap);

      /* ---- devolver el foco tras el repintado del motor ---- */
      if (pendingFocus) {
        var pf = pendingFocus, t = null;
        pendingFocus = null;
        if (pf.v != null) t = wrap.querySelector('.est-opt[data-k="' + pf.k + '"][data-val="' + pf.v + '"]');
        else if (pf.b) t = pf.b.indexOf('pre') === 0 ? wrap.querySelector('.est-pre[data-pv="' + pf.b.slice(3) + '"]') : wrap.querySelector('.est-step[data-d="' + pf.b.slice(4) + '"]');
        if (t && !t.disabled && t.focus) t.focus({preventScroll: true});
      }
    } catch (e) { if (window.console) console.warn('Dirección y estrategia: se mantiene el diseño original', e); }
  }

  var obs = new MutationObserver(function () { obs.disconnect(); try { build(); } finally { obs.observe(main, {childList: true}); } });
  build();
  obs.observe(main, {childList: true});
})();

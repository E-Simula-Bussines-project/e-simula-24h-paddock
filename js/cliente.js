(function () {
    const bloques = ['Inicio', 'Información', 'Mercados', 'Dirección y estrategia', 'Finanzas', 'Ventas de la marca', 'Compras y operaciones', 'I+D+i', 'Recursos humanos', 'Gestión del tiempo', 'Responsabilidad social corporativa', 'Carrera', 'Clasificaciones'];
    const ids = ['inicio', 'informacion', 'mercados', 'estrategia', 'finanzas', 'ventas', 'compras', 'idi', 'rrhh', 'tiempo', 'rsc', 'carrera', 'clasificaciones'];
    const calendario = [
        ['Entrega de la escudería', 'Pretemporada'], ['Test oficial', 'Pretemporada'],
        ['6 Horas de Prometeo', 'Tramo 1 · Horas 0 a 3'], ['6 Horas de Prometeo', 'Tramo 2 · Horas 3 a 6'],
        ['12 Horas Quantum Race', 'Tramo 1 · Horas 0 a 6'], ['12 Horas Quantum Race', 'Tramo 2 · Horas 6 a 12'],
        ['Junta de patrocinadores y accionistas', 'Revisión de la estrategia'], ['Preparación de la gran final', 'Presupuesto, recambios, logística y relevos'],
        ['24 Horas del Mare Nostrum', 'Tramo 1 · Horas 0 a 8'], ['24 Horas del Mare Nostrum', 'Tramo 2 · Horas 8 a 16'], ['24 Horas del Mare Nostrum', 'Tramo 3 · Horas 16 a 24'], ['Cierre de la temporada', 'Memorias y defensa']
    ];
    const descripciones = ['', '', 'Mercados de patrocinio, profesionales, proveedores, competencia, estudios y entorno económico.', 'Análisis del entorno, estrategia, objetivos, prioridades, alianzas y memorias.', 'Presupuesto, financiación, ayudas, seguros, impuestos y previsión contable.', 'Comunicación, patrocinios, hospitality, merchandising y tecnología.', 'Proveedores, forma de pago, existencias, control de calidad, equipamiento y taller.', 'Cartera de proyectos, proyectos en curso y licencias de tecnología.', 'Plantilla, mercado de fichajes, salarios y formación.', 'Reparto de horas entre preparación, I+D y mantenimiento.', 'Medio ambiente, acción social, ética, seguridad y memoria de sostenibilidad.', 'Plan de carrera, instrucción de riesgo, emisión y resultados.'];
    const gruposInfo = [['Mi ronda', 'Dossier y respuestas', 'A', 'B', 'D'], ['Carreras', 'Resultados y calendario', 'C', 'E', 'F'], ['Cuentas', 'Estados contables y diario', 'G', 'H', 'I', 'L'], ['Análisis financiero', 'Ratios, evolución e impuestos', 'J', 'K', 'M']];
    const pestanas = { A: 'Resumen de la ronda', B: 'Respuestas', C: 'Informe de carrera', D: 'Informe de análisis', E: 'Próxima carrera', F: 'Calendario', G: 'Balance', H: 'Pérdidas y ganancias', I: 'Flujos de efectivo', J: 'Ratios', K: 'Gráficos de evolución', L: 'Libro diario', M: 'Impuestos' };
    function leer(clave, valor) { try {
        return JSON.parse(localStorage.getItem(clave) || 'null') ?? valor;
    }
    catch {
        return valor;
    } }
    function guardar(clave, valor) { localStorage.setItem(clave, JSON.stringify(valor)); }
    function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
    function eur(n) { return n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0, useGrouping: 'always' }) + ' €'; }
    const gestion = leer('paddock-gestion-ronda', null);
    const ronda = Math.max(1, Math.min(12, Number(gestion?.ronda || localStorage.getItem('ronda') || 5)));
    const ultima = gestion?.finalizada ? 12 : ronda - 1;
    const cerradas = leer('paddock-cerradas', {});
    const decisiones = leer('paddock-decisiones-v17', {});
    const actual = decisiones[ronda] || (decisiones[ronda] = {});
    const nombre = leer('paddock-nombre', 'Grupo Alfa');
    const params = new URLSearchParams(location.search);
    let bloque = params.get('bloque') || 'inicio';
    const pagina = location.pathname.split('/').pop();
    if (pagina === 'recursos-humanos.html')
        bloque = 'rrhh';
    if (pagina === 'perfil.html')
        bloque = 'perfil';
    let tab = params.get('pestana') || 'A', historico = ultima;
    if (!pestanas[tab])
        tab = 'A';
    const app = document.querySelector('#app');
    const inicio = pagina === 'index.html' || pagina === '';
    const cerrado = () => !!cerradas[ronda] || !!gestion?.finalizada || (!!gestion?.iniciada && fechaMadrid(gestion.fecha) <= Date.now());
    const editable = () => !cerrado() && (!gestion || gestion.iniciada);
    function href(id, t) { return id === 'rrhh' ? 'pages/recursos-humanos.html' : 'index.html?bloque=' + id + (t ? '&pestana=' + t : ''); }
    function enlace(id, texto, t) { return `<a class="client-link" href="${href(id, t)}">${esc(texto)}</a>`; }
    function tipo(n) { return n <= 2 ? 'Pretemporada' : [3, 5, 9].includes(n) ? 'Primer tramo de carrera' : [4, 6, 10, 11].includes(n) ? 'Tramo siguiente' : n === 7 ? 'Junta' : n === 8 ? 'Preparación de la final' : 'Cierre'; }
    function noDisponible(id) { if (id === 'carrera' && [1, 7, 8, 12].includes(ronda))
        return true; if (ronda === 12 && ['finanzas', 'ventas', 'compras', 'idi', 'rrhh', 'tiempo'].includes(id))
        return true; return [4, 6, 10, 11].includes(ronda) && ['estrategia', 'ventas', 'idi', 'rsc'].includes(id); }
    function obligatorias() { if (ronda === 1)
        return [['inicio', 'Nombre de la escudería'], ['estrategia', 'Estrategia declarada']]; if (ronda === 2)
        return [['estrategia', 'Objetivos medibles']]; if ([3, 5, 9].includes(ronda))
        return [['finanzas', 'Presupuesto por departamento'], ['carrera', 'Plan de carrera']]; if ([4, 6, 10, 11].includes(ronda))
        return [['carrera', 'Plan de carrera']]; if (ronda === 7)
        return [['estrategia', 'Confirmar o cambiar la estrategia']]; if (ronda === 8)
        return [['rrhh', 'Plan de relevos de pilotos']]; return [['estrategia', 'Memoria estratégica'], ['rsc', 'Memoria de sostenibilidad']]; }
    function hecho(id) { if (id === 'rrhh') {
        if (ronda === 8)
            return !!actual.rrhh;
        const d = leer('rrhh-decisiones', {})[ronda];
        return !!actual[id] || !!d && Object.values(d).some((o) => Object.keys(o).length > 0);
    } return !!actual[id]; }
    function pendientes() { return obligatorias().filter(([id]) => !hecho(id)); }
    function estado(id) { return noDisponible(id) ? ['No disponible', 'neutral'] : pendientes().some(x => x[0] === id) ? ['Obligatorio pendiente', 'bad'] : hecho(id) ? ['Con decisiones', 'good'] : ['Pendiente', 'warn']; }
    const nav = document.querySelector('#main-menu');
    if (nav)
        nav.innerHTML = ids.map((id, i) => `<a href="${href(id)}" title="${bloques[i]}" ${bloque === id ? 'aria-current="page"' : ''} class="${noDisponible(id) ? 'client-off' : ''}"><b class="client-num">${i}</b><span>${bloques[i]}</span></a>`).join('') + '<a href="pages/login.html"><b class="client-num">↪</b><span>Cerrar sesión</span></a><div class="sidebar-bottom"><span>TEMPORADA DE RESISTENCIA</span><b>12 rondas · 3 carreras</b></div>';
    const alertas = [{ tipo: 'PROFESORADO', titulo: 'Revisa las decisiones obligatorias antes del cierre.', id: 'inicio' }, { tipo: 'ALERTA', titulo: 'Comprueba el presupuesto de la próxima carrera.', id: 'finanzas' }];
    const leidas = leer('paddock-notis-v17', {});
    const avisos = alertas.map((a, i) => ({ ...a, i })).filter(a => !leidas[ronda + '-' + a.i]);
    const header = document.querySelector('.header-right');
    if (header) {
        const perfil = header.querySelector('.usr small');
        if (perfil)
            perfil.textContent = 'ITB · ' + nombre + ' · Tutor: Ana M.';
        const bell = header.querySelector('.bell');
        if (bell)
            bell.remove();
        header.insertAdjacentHTML('afterbegin', `<button id="cierreGlobal" class="client-close" ${!editable() ? 'disabled' : ''}>${cerrado() ? 'Ronda cerrada' : gestion && !gestion.iniciada ? 'Sin iniciar' : 'Cerrar ronda ' + ronda}</button><a class="client-help" href="${href('ayuda')}">Ayuda</a><a class="client-bell" href="${href('notificaciones')}" aria-label="Notificaciones"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 6-2 7-2 8h16c0-1-2-2-2-8M10 20h4"/></svg><b>${avisos.length || ''}</b></a>`);
    }
    const fecha = () => gestion?.fecha ? new Date(fechaMadrid(gestion.fecha)).toLocaleString('es-ES', { timeZone: 'Europe/Madrid' }) : 'Modo demostración · sin plazo';
    function cuenta() { if (!gestion?.fecha)
        return 'Sin plazo'; const m = Math.max(0, Math.ceil((fechaMadrid(gestion.fecha) - Date.now()) / 60000)); return Math.floor(m / 1440) + ' d · ' + Math.floor(m % 1440 / 60) + ' h · ' + m % 60 + ' min'; }
    const close = document.querySelector('#cierreGlobal');
    close?.addEventListener('click', () => { if (!editable())
        return; const p = pendientes(); const d = document.createElement('dialog'); d.className = 'client-dialog'; d.innerHTML = `<h2>Cerrar ronda ${ronda}</h2>${p.length ? '<p class="client-bad">Faltan decisiones obligatorias: ' + p.map(x => esc(x[1])).join(', ') + '</p>' : '<p>Decisiones obligatorias completadas.</p>'}<p>Sin cambios: ${ids.slice(2, 12).filter(id => estado(id)[0] === 'Pendiente').map(id => bloques[ids.indexOf(id)]).join(', ') || 'Ninguno'}. Se conserva lo de la ronda anterior.</p><p>Cerrar es definitivo. Solo el profesorado puede reabrir la ronda.</p><div class="client-actions"><button id="volverCierre" class="client-secondary">Volver</button><button id="confirmarCierre" class="client-primary" ${p.length ? 'disabled' : ''}>Cerrar ronda definitivamente</button></div>`; document.body.append(d); d.showModal(); d.querySelector('#volverCierre').addEventListener('click', () => d.close()); d.querySelector('#confirmarCierre').addEventListener('click', () => { cerradas[ronda] = true; guardar('paddock-cerradas', cerradas); guardar('paddock-fecha-cierre-' + ronda, new Date().toISOString()); location.reload(); }); d.addEventListener('close', () => d.remove()); });
    // Datos de maqueta coherentes, no son resultados del motor.
    function datos(k) { const ingresos = k ? 42000 : 0, personal = k ? 21000 : 0, compras = k ? 9000 : 0, otros = k ? 4000 : 0, amort = k ? 2500 : 0; const beneficio = ingresos - personal - compras - otros - amort; const tes = 200000 + k * (ingresos - personal - compras - otros); const inm = 150000 - 2500 * k; const activo = inm + 10000 + tes; return { ingresos, personal, compras, otros, amort, beneficio, tes, inm, activo, capital: 340000, proveedores: 20000, resultado: beneficio * k, patrimonio: activo - 20000 }; }
    const d = datos(ultima);
    function tile(t, v, sub, id, p) { return `<a class="card client-tile" href="${href(id, p)}"><small>${t}</small><b>${v}</b><span>${sub}</span></a>`; }
    function section(t, h) { return `<section class="card client-card"><h2>${t}</h2>${h}</section>`; }
    function tabla(cab, filas) { return `<div class="client-table"><table><thead><tr>${cab.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => '<tr>' + f.map(x => `<td>${esc(x)}</td>`).join('') + '</tr>').join('')}</tbody></table></div>`; }
    const carreras = [{ nombre: '6 Horas de Prometeo', logo: 'prometeo', circuito: 'Circuito de Prometeo · 4,6 km · 14 curvas', reto: 'Primera carrera: prueba tu planificación y aprende de los resultados antes de arriesgar.', horas: ['0 a 3', '3 a 6'], cond: ['Día', 'Día'], temp: ['18 a 24 °C · lluvia 10 %', '18 a 25 °C · lluvia 10 %'], exige: ['Equilibrio', 'Equilibrio'], puntos: 20 }, { nombre: '12 Horas Quantum Race', logo: 'quantum', circuito: 'Autódromo Quantum · 5,8 km · 17 curvas', reto: 'Doce horas con calor: revisa tus proyectos de I+D, tus proveedores y el stock de recambios.', horas: ['0 a 6', '6 a 12'], cond: ['Día', 'Noche'], temp: ['24 a 31 °C · lluvia 5 %', '16 a 22 °C · lluvia 10 %'], exige: ['Tecnología y fiabilidad', 'Tecnología y fiabilidad'], puntos: 20 }, { nombre: '24 Horas del Mare Nostrum', logo: 'marenostrum', circuito: 'Circuit del Mare Nostrum · 7,2 km · 21 curvas', reto: 'Noche y relevos: cuida los turnos, los descansos y la motivación de tu plantilla.', horas: ['0 a 8', '8 a 16', '16 a 24'], cond: ['Día', 'Noche', 'Amanecer'], temp: ['22 a 28 °C · lluvia 20 %', '14 a 19 °C · lluvia 30 %', '15 a 24 °C · lluvia 20 %'], exige: ['Equilibrio', 'Personas', 'Personas'], puntos: 40 }];
    function carreraHtml(completa = false) { if (ronda === 12)
        return '<p>No quedan carreras en la temporada.</p>'; if (ronda === 2 && !completa)
        return '<p>Test oficial · resultados pendientes de publicación.</p>'; if (ronda === 7 && !completa)
        return '<p>Junta de patrocinadores y accionistas. ' + enlace('estrategia', 'Revisar estrategia') + '</p>'; const i = ronda <= 4 ? 0 : ronda <= 6 ? 1 : 2, c = carreras[i]; return `<div class="client-race"><img src="assets/oficial-${c.logo}.png" alt="Logo ${c.nombre}"><div><h3>${c.nombre}</h3><p>Carrera ${i + 1} de 3 · ${c.horas.length} tramos${i === 2 ? ' · Puntúa doble' : ''}</p><p>${c.reto}</p></div></div>${completa ? '<p><b>' + c.circuito + '</b> · ' + c.puntos + ' puntos al ganador</p>' + tabla(['Tramo', 'Horas', 'Condición', 'Previsión', 'Exige'], c.horas.map((h, j) => [j + 1, h, c.cond[j], c.temp[j], c.exige[j]])) + '<p class="client-note">El peso exacto de cada área en el cálculo de la carrera solo lo ve el profesorado.</p>' : '<p class="client-note">' + c.temp[Math.min(c.temp.length - 1, Math.max(0, [4, 6, 10].includes(ronda) ? 1 : ronda === 11 ? 2 : 0))] + '</p>' + enlace('informacion', 'Ver ficha de carrera', 'E')}`; }
    function indice(t, id, v, color, clave = false) { return `<a class="client-index ${clave ? 'key-index' : ''}" href="${href(id)}"><div><b>${t}</b><span>${v}/100 ${ultima ? ' · =' : ''}</span></div><div class="client-meter"><i style="width:${v}%;background:${color}"></i></div>${clave ? '<small>CLAVE EN ESTA CARRERA</small>' : ''}</a>`; }
    function avisoHtml() { return avisos.length ? avisos.map(a => `<div class="client-noti"><small>${a.tipo} · Ronda ${ronda}</small><b>${a.titulo}</b>${enlace(a.id, 'Ver bloque')} <button class="client-secondary" data-leer="${a.i}">Marcar leída</button></div>`).join('') : '<p>No tienes notificaciones urgentes.</p>'; }
    function renderInicio() { const k = ultima; const scores = [50, 50, 50, 50, 50, 50, 50]; app.innerHTML = `<section class="client-hero"><div><small>RONDA ${ronda} DE 12 · ${tipo(ronda).toUpperCase()}</small><h1>${calendario[ronda - 1][0]}</h1><p>${calendario[ronda - 1][1]}</p><b>${cerrado() ? 'Ronda cerrada · Esperando al profesorado' : gestion && !gestion.iniciada ? 'Pendiente de inicio' : 'Ronda abierta'}</b></div><img src="assets/circuito-nocturno.webp" alt=""><div class="client-clock"><small>Cierre: ${fecha()}</small><strong id="cuentaAtras">${cuenta()}</strong></div></section><div class="client-tiles">${tile('Tesorería', eur(d.tes), k ? 'Variación: +' + eur(8000) : 'Saldo inicial', 'informacion', 'G')}${k ? tile('Resultado última ronda', eur(d.beneficio), 'Acumulado: ' + eur(d.resultado), 'informacion', 'H') + tile('Valoración de gestión', '50 / 100', 'Valor provisional', 'clasificaciones') : ''}${ronda >= 3 ? tile('Posición deportiva última ronda', '—', 'Sin resultado calculado', 'clasificaciones') : ''}${ronda >= 5 ? tile('Posición deportiva general', '—', 'Sin puntos calculados', 'clasificaciones') : ''}</div><div class="client-two"><div>${section('Índices de gestión', '<p class="client-note">' + (k ? 'Datos de demostración · última ronda publicada ' + k : 'Valores iniciales') + '</p><h3>Índices de rendimiento</h3>' + indice('Tecnológico', 'idi', scores[0], '#8054bc', [5, 6].includes(ronda)) + indice('Capital humano', 'rrhh', scores[1], '#2c9a6c', [10, 11].includes(ronda)) + indice('Calidad operativa', 'compras', scores[2], '#c17e24', [5, 6].includes(ronda)) + indice('Financiero', 'finanzas', scores[3], '#237bc5') + '<h3>Índices de empresa</h3>' + indice('Marca', 'ventas', scores[4], '#c40e27') + indice('Coherencia estratégica', 'estrategia', scores[5], '#4659a8') + indice('RSC', 'rsc', scores[6], '#168c83'))}${section('Estado de las decisiones', `<p>${ids.slice(2, 12).filter(hecho).length} con decisiones · ${pendientes().length} obligatorias pendientes</p><div class="client-decisions">${ids.slice(2, 12).map(id => `<a href="${href(id)}"><span>${bloques[ids.indexOf(id)]}</span><b class="client-status ${estado(id)[1]}">${estado(id)[0]}</b></a>`).join('')}</div>`)} </div><div>${section('Notificaciones urgentes', `<div class="client-notis">${avisoHtml()}</div>${enlace('notificaciones', 'Ver todas (' + avisos.length + ')')}`)}${ronda !== 12 ? section('Próxima carrera', carreraHtml()) : ''}${section('Accesos rápidos', enlace('finanzas', 'Generar previsión contable') + '<br>' + enlace('estrategia', 'Prioridades de la dirección'))}${ronda === 1 ? section('Nombre de la escudería', `<label>Nombre <input id="nombreEquipo" value="${esc(nombre)}" ${editable() ? '' : 'disabled'}></label>`) : ''}</div></div><p class="client-note">Maqueta · datos de ejemplo, no resultados del motor de cálculo.</p>`; }
    function balance(k) { const x = datos(k), y = datos(Math.max(0, k - 1)); return tabla(['Partida (PGC)', 'Ronda ' + k, 'Anterior'], [['Inmovilizado (206, 213, 218)', eur(x.inm), eur(y.inm)], ['Existencias (300, 310)', eur(10000), eur(10000)], ['Tesorería (572)', eur(x.tes), eur(y.tes)], ['TOTAL ACTIVO', eur(x.activo), eur(y.activo)], ['Capital (100)', eur(x.capital), eur(y.capital)], ['Resultado del ejercicio (129)', eur(x.resultado), eur(y.resultado)], ['Proveedores (400)', eur(x.proveedores), eur(y.proveedores)], ['TOTAL PATRIMONIO NETO Y PASIVO', eur(x.patrimonio + x.proveedores), eur(y.patrimonio + y.proveedores)]]); }
    function infoContenido() { const k = historico, x = datos(k); if (['B', 'C', 'D', 'H', 'I', 'J', 'K', 'L', 'M'].includes(tab) && k === 0)
        return '<p>Aún no hay datos publicados. Disponible después de la primera ronda.</p>'; switch (tab) {
        case 'A': return tabla(['Concepto', 'Detalle'], [['Ronda actual', ronda + ' de 12 · ' + tipo(ronda)], ['Qué se decide', calendario[ronda - 1][1]], ['Decisiones obligatorias', obligatorias().map(a => a[1] + (hecho(a[0]) ? ' ✓' : ' · pendiente')).join('; ')], ['Plazo', fecha()], ['Última publicada', k || 'Balance inicial']]);
        case 'B': return '<p>Ejemplos de respuestas del dossier; el mercado real todavía no está conectado.</p>' + tabla(['Tipo', 'Respuesta', 'Efecto'], [['Patrocinio', 'Propuesta pendiente de resolución', 'Ronda siguiente'], ['Fichajes', 'Oferta registrada', 'Ronda siguiente'], ['I+D', 'Proyecto en evaluación', 'Dos rondas o más']]);
        case 'C': return '<p>El informe estará disponible tras ver la emisión completa. No se ha implementado el motor de carrera.</p>' + tabla(['Resultado del tramo', 'Valor'], [['Posición', '—'], ['Vueltas', '—'], ['Puntos', '—'], ['Costes', '—']]);
        case 'D': return '<h3>Puntos fuertes</h3><p>Ejemplo: tesorería positiva.</p><h3>Puntos débiles</h3><p>Índices de rendimiento pendientes de cálculo.</p><h3>Recomendaciones</h3><p>' + enlace('compras', 'Revisar proveedores y existencias') + '</p>';
        case 'E': return carreraHtml(true);
        case 'F': return tabla(['Ronda', 'Carrera o fase', 'Estado'], calendario.map((a, i) => [i + 1, a.join(' · '), i + 1 < ronda ? 'Publicada (demo)' : i + 1 === ronda ? 'Actual' : 'Futura']));
        case 'G': return balance(k);
        case 'H': return tabla(['Concepto (PGC)', 'Ronda', 'Acumulado'], [['Cifra de negocios (705)', eur(x.ingresos), eur(x.ingresos * k)], ['Aprovisionamientos (601, 602)', eur(-x.compras), eur(-x.compras * k)], ['Gastos de personal (640)', eur(-x.personal), eur(-x.personal * k)], ['Otros gastos (624, 627)', eur(-x.otros), eur(-x.otros * k)], ['Amortización (681)', eur(-x.amort), eur(-x.amort * k)], ['Resultado de explotación', eur(x.beneficio), eur(x.resultado)], ['Resultado del ejercicio', eur(x.beneficio), eur(x.resultado)]]);
        case 'I': return tabla(['Flujos de efectivo', 'Importe'], [['Tesorería inicial', eur(datos(k - 1).tes)], ['Cobros de explotación', eur(x.ingresos)], ['Pagos de explotación', eur(-x.personal - x.compras - x.otros)], ['Actividades de inversión', eur(0)], ['Actividades de financiación', eur(0)], ['Variación de tesorería', eur(x.tes - datos(k - 1).tes)], ['Tesorería final', eur(x.tes)]]);
        case 'J': {
            const ratios = [['Liquidez', (x.tes + 10000) / 20000, 1.5, 1, false, ''], ['Tesorería inmediata', x.tes / 20000, .3, .1, false, ''], ['Solvencia', x.activo / 20000, 1.5, 1.2, false, ''], ['Endeudamiento', 20000 / x.patrimonio, 1, 2, true, ''], ['ROA', 100 * x.beneficio / x.activo, 5, 0, false, '%'], ['ROE', 100 * x.beneficio / x.patrimonio, 8, 0, false, '%'], ['Margen sobre ventas', 100 * x.beneficio / x.ingresos, 10, 0, false, '%'], ['Cobertura de gastos fijos', x.tes / (x.personal + x.otros), 4, 2, false, ' rondas']];
            return tabla(['Ratio', 'Valor', 'Semáforo'], ratios.map(a => { const [n, v, g, w, inv, u] = a; return [n, v.toFixed(2) + u, (inv ? v < g : v >= g) ? 'Verde' : (inv ? v <= w : v >= w) ? 'Amarillo' : 'Rojo']; }));
        }
        case 'K': return '<h3>Tesorería por ronda</h3><div class="client-chart">' + Array.from({ length: k + 1 }, (_, i) => `<div><span>${eur(datos(i).tes)}</span><i style="height:${datos(i).tes / datos(k).tes * 130}px"></i><small>${i}</small></div>`).join('') + '</div>';
        case 'L': return tabla(['Cuenta', 'Concepto', 'Debe', 'Haber'], [['572', 'Cobros por servicios', eur(x.ingresos), '—'], ['705', 'Prestaciones de servicios', '—', eur(x.ingresos)], ['640', 'Sueldos', eur(x.personal), '—'], ['572', 'Pago de sueldos', '—', eur(x.personal)], ['601', 'Compras de recambios', eur(x.compras), '—'], ['572', 'Pago de compras', '—', eur(x.compras)], ['629', 'Otros gastos', eur(x.otros), '—'], ['572', 'Pago de otros gastos', '—', eur(x.otros)], ['681', 'Amortización', eur(x.amort), '—'], ['281', 'Amortización acumulada', '—', eur(x.amort)]]);
        case 'M': return '<p>Calendario fiscal de la simulación. Cuotas todavía sin calcular.</p>' + tabla(['Modelo', 'Periodo', 'Ronda'], [['303 IVA', '1.º trimestre', 2], ['303 IVA', '2.º trimestre', 4], ['303 IVA', '3.º trimestre', 7], ['303 IVA', '4.º trimestre', 12], ['202', '1P / 2P / 3P', '3 / 8 / 12'], ['200', 'Impuesto sobre sociedades', 12]]);
        default: return '';
    } }
    function renderInfo() { const g = gruposInfo.find(a => a.slice(2).includes(tab)) || gruposInfo[0]; app.innerHTML = `<div class="client-heading"><div><h1>Información</h1><p>Consulta la ronda y la situación financiera de tu escudería.</p></div><div class="client-actions"><label>Ronda publicada <select id="historico">${Array.from({ length: ultima + 1 }, (_, i) => `<option value="${i}" ${i === historico ? 'selected' : ''}>${i ? 'Ronda ' + i : 'Balance inicial'}</option>`).join('')}</select></label><button class="client-secondary" id="exportar">Exportar a hoja de cálculo</button></div></div><div class="client-info-groups">${gruposInfo.map(a => `<button class="card ${a === g ? 'selected' : ''}" data-tabla="${a[2]}"><b>${a[0]}</b><small>${a[1]}</small></button>`).join('')}</div><div class="client-tabs">${g.slice(2).map(t => `<button data-tabla="${t}" class="${t === tab ? 'selected' : ''}">${t}. ${pestanas[t]}</button>`).join('')}</div>${section(tab + '. ' + pestanas[tab], infoContenido())}<p class="client-note">Datos de ejemplo · contabilidad diferida. No se incorporan las decisiones de la ronda en curso.</p>`; }
    function renderModulo() {
        const i = ids.indexOf(bloque), disabled = !editable() || noDisponible(bloque), dis = disabled ? 'disabled' : '';
        const data = (actual.campos || {})[bloque] || {};
        function select(key, label, opts) { return `<label>${label}<select data-campo="${key}" ${dis}><option value="">Elige una opción</option>${opts.map(o => `<option ${data[key] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`; }
        function num(key, label, max) { return `<label>${label}<input data-campo="${key}" type="number" min="0" ${max ? 'max="' + max + '"' : ''} value="${esc(data[key] ?? '')}" ${dis}></label>`; }
        function txt(key, label) { return `<label class="wide">${label}<textarea data-campo="${key}" rows="3" ${dis}>${esc(data[key] || '')}</textarea></label>`; }
        let form = '';
        if (bloque === 'mercados')
            form = select('estudio', 'Estudio del mercado de patrocinio', ['No comprar', 'Comprar · 3.000 €']);
        if (bloque === 'estrategia')
            form = ronda === 12 ? txt('memoria', 'Memoria estratégica') : select('estrategia', 'Estrategia declarada', ['Liderazgo en costes', 'Diferenciación', 'Enfoque sostenible', 'Diversificación', 'Alianzas']) + num('roa', 'Objetivo de rentabilidad (ROA, %)') + num('crecimiento', 'Objetivo de crecimiento (%)') + num('solvencia', 'Objetivo de solvencia') + (ronda === 7 ? select('junta', 'Revisión en la junta', ['Mantener estrategia', 'Cambiar estrategia']) : '');
        if (bloque === 'finanzas')
            form = ['I+D+i', 'Recursos humanos', 'Compras y operaciones', 'Ventas de la marca', 'RSC'].map((n, j) => num('presupuesto' + j, 'Presupuesto ' + n + ' (€)')).join('') + num('prestamo', 'Préstamo solicitado (€)') + `<label class="wide"><span><input type="checkbox" data-campo="aprobado" ${data.aprobado ? 'checked' : ''} ${dis}> Apruebo el presupuesto de esta carrera</span></label>`;
        if (bloque === 'ventas')
            form = select('precio', 'Precio de los espacios de patrocinio', ['Bajo', 'Medio', 'Alto']) + select('hospitality', 'Ofrecer hospitality', ['Sí', 'No']);
        if (bloque === 'compras')
            form = select('proveedor', 'Proveedor de piezas', ['Económico', 'Estándar', 'Premium']) + select('stock', 'Stock de recambios', ['Bajo', 'Medio', 'Alto']) + select('pago', 'Forma de pago', ['Contado', 'Aplazado']);
        if (bloque === 'idi')
            form = select('proyecto', 'Proyecto de I+D', ['Ninguno', 'Aerodinámica', 'Sistema híbrido', 'Telemetría']);
        if (bloque === 'tiempo')
            form = num('horas', 'Preparación de la carrera (%)', 100) + num('investigacion', 'I+D (%)', 100) + num('mantenimiento', 'Mantenimiento (%)', 100);
        if (bloque === 'rsc')
            form = ronda === 12 ? txt('memoria', 'Memoria de sostenibilidad') : select('programa', 'Programa de RSC', ['Ninguno', 'Básico', 'Avanzado']);
        if (bloque === 'carrera')
            form = '<p class="wide">Plan de carrera del tramo. El jefe de equipo deportivo toma las decisiones durante la carrera.</p>' + select('riesgo', 'Nivel de riesgo base', ['Conservador', 'Equilibrado', 'Agresivo']) + select('autonomia', 'Autonomía del jefe de equipo', ['Baja', 'Media', 'Alta']) + select('prioridad', 'Prioridad ante una crisis', ['Terminar', 'Mantener la posición', 'Atacar']) + num('limite', 'Límite de compras urgentes (€)');
        app.innerHTML = `<div class="client-heading"><div><h1>${bloques[i]}</h1><p>${descripciones[i]}</p></div><b class="client-status ${estado(bloque)[1]}">${estado(bloque)[0]}</b></div>${section('Decisiones del departamento', `<p>${disabled ? 'Modo consulta. No se permiten cambios en esta ronda.' : 'Los cambios se guardan automáticamente.'}</p><div class="client-form">${form}</div><p class="client-note">Formulario de demostración basado en el prototipo del cliente. Aún no afecta al motor de cálculo.</p>`)}`;
    }
    function render() { if (!inicio || !app)
        return; if (bloque === 'inicio')
        renderInicio();
    else if (bloque === 'informacion')
        renderInfo();
    else if (bloque === 'notificaciones')
        app.innerHTML = section('Centro de notificaciones', avisoHtml());
    else if (bloque === 'ayuda')
        app.innerHTML = section('Ayuda', '<h3>Cómo jugar</h3><p>Consulta Información, toma decisiones en los departamentos y cierra la ronda. El profesorado configura los plazos.</p><h3>Preguntas frecuentes</h3><p>Los resultados se publican en la ronda siguiente. Esta versión es una demostración.</p>');
    else if (bloque === 'clasificaciones')
        app.innerHTML = section('Clasificación general', tabla(['Posición', 'Escudería', 'Puntuación'], ['Alfa', 'Beta', 'Gamma', 'Delta', 'Épsilon'].map((n, i) => [i + 1, 'Grupo ' + n, '50 / 100'])) + '<p class="client-note">Valores provisionales. 40 % empresa, 40 % estrategia y 20 % deporte.</p>');
    else if (ids.includes(bloque))
        renderModulo();
    else
        renderInicio(); }
    if (pagina === 'recursos-humanos.html' && ronda === 8 && app) {
        const plan = document.createElement('section');
        plan.className = 'card client-card';
        plan.innerHTML = '<h2>Plan de relevos de pilotos</h2><label>Plan de relevos<textarea id="relevos" rows="3" ' + (editable() ? '' : 'disabled') + '>' + esc(actual.rrhh || '') + '</textarea></label><p class="client-note">Decisión obligatoria · guardado local.</p>';
        app.before(plan);
        plan.querySelector('textarea').addEventListener('input', e => { actual.rrhh = e.target.value.trim(); guardar('paddock-decisiones-v17', decisiones); });
    }
    if (inicio) {
        render();
        document.addEventListener('click', e => { const b = e.target.closest('[data-tabla],[data-leer],#exportar'); if (!b)
            return; if (b.dataset.tabla) {
            tab = b.dataset.tabla;
            renderInfo();
        }
        else if (b.dataset.leer !== undefined) {
            leidas[ronda + '-' + b.dataset.leer] = true;
            guardar('paddock-notis-v17', leidas);
            location.reload();
        }
        else {
            const tables = Array.from(app.querySelectorAll('table'));
            const csv = tables.flatMap(t => Array.from(t.rows).map(row => Array.from(row.cells).map(c => '"' + c.textContent.replace(/"/g, '""') + '"').join(';'))).join('\r\n');
            if (!csv) {
                alert('Selecciona una pestaña con datos tabulares.');
                return;
            }
            const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = 'informacion-ronda-' + historico + '-' + tab + '.csv';
            a.click();
            URL.revokeObjectURL(url);
        } });
        document.addEventListener('change', e => { const el = e.target; if (el.id === 'historico') {
            historico = Number(el.value);
            renderInfo();
        } });
        document.addEventListener('input', e => { const el = e.target; if (el.dataset.campo && editable() && !noDisponible(bloque)) {
            const todos = actual.campos || (actual.campos = {});
            const valores = todos[bloque] || (todos[bloque] = {});
            valores[el.dataset.campo] = el.type === 'checkbox' ? el.checked : el.value;
            let listo = Object.values(valores).some(v => v !== '' && v !== false);
            if (bloque === 'finanzas')
                listo = !!valores.aprobado && [0, 1, 2, 3, 4].every(i => valores['presupuesto' + i] !== undefined && valores['presupuesto' + i] !== '');
            if (bloque === 'carrera')
                listo = !!valores.riesgo && !!valores.autonomia && !!valores.prioridad;
            if (bloque === 'estrategia')
                listo = ronda === 12 ? !!valores.memoria : ronda === 7 ? !!valores.junta : ronda === 2 ? ['roa', 'crecimiento', 'solvencia'].every(k => valores[k] !== undefined && valores[k] !== '') : !!valores.estrategia;
            if (bloque === 'rsc' && ronda === 12)
                listo = !!valores.memoria;
            actual[bloque] = listo;
            guardar('paddock-decisiones-v17', decisiones);
            const tag = app.querySelector('.client-heading .client-status');
            if (tag) {
                tag.textContent = estado(bloque)[0];
                tag.className = 'client-status ' + estado(bloque)[1];
            }
        } if (el.id === 'nombreEquipo' && editable()) {
            actual.inicio = el.value.trim();
            guardar('paddock-nombre', el.value.trim());
            guardar('paddock-decisiones-v17', decisiones);
        } });
        setInterval(() => { const el = document.querySelector('#cuentaAtras'); if (el)
            el.textContent = cuenta(); if (close && cerrado())
            close.disabled = true; }, 60000);
    }
})();

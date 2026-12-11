// @ts-nocheck
// Motor de demostración del cliente, adaptado al proyecto. Migración de JavaScript pendiente de tipar.
{
    // ---------- utilidades ----------
    const $ = s => document.querySelector(s);
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const eur = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('es-ES') + ' €';
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const rnd = () => Math.random();
    const clone = o => JSON.parse(JSON.stringify(o));
    // ---------- configuración por defecto (la del documento de variables) ----------
    const STD = { tec: .30, cap: .30, cal: .25, fin: .15 };
    const DEFCFG = {
        duracion_emision_min: 2, tesoreria_inicial: 200000, tesoreria_minima: 20000, indice_inicial: 50, automaticas: 10,
        puntos: [20, 16, 13, 11, 9, 8, 7, 6, 5, 4, 3, 2], bonus_tramo: 1, bonus_tramo_top: 3, bonus_sin_averias: 1,
        umbral_verde: 70, umbral_rojo: 40,
        iva_tipo: 21, pago_fraccionado_tipo: 17, is_tipo: 25,
        partida_nombre: 'Temporada 2026-2027', modo: 'COMPETICION', avance: 'MANUAL', dificultad_auto: 'MEDIA', plazos: {},
        ini_coche: 100000, ini_equipamiento: 40000, ini_software: 10000, ini_existencias: 10000, ini_proveedores: 20000,
        vida_coche: 36, vida_equipamiento: 36, vida_software: 24, prestamo_interes_anual: 5.2, prestamo_cuotas: 36, clientes_pendiente: 30,
        semaforo: { liq: [1.5, 1], tesi: [.3, .1], solv: [1.5, 1.2], endeu: [1, 2], roa: [5, 0], roe: [8, 0], margen: [10, 0], cob: [4, 2] },
        emision: { 'ITB': 'jueves, 10:00', 'CIFP Juníper Serra': 'viernes, 10:00' },
        carreras: {
            TEST: { nombre: 'Test oficial', mult: 0, logo: '', reto: 'Sin puntos: sirve para descubrir la fiabilidad del coche.', tramos: [{ h0: 0, h1: 2, cond: 'DIA', p: { ...STD }, clave: [], tmin: 17, tmax: 23, lluvia: 0 }] },
            PROMETEO: { nombre: '6 Horas de Prometeo', mult: 1, logo: 'assets/oficial-prometeo.png', reto: 'Primera carrera: prueba tu planificación y aprende de los resultados antes de arriesgar.', tramos: [
                    { h0: 0, h1: 3, cond: 'DIA', p: { ...STD }, clave: [], tmin: 18, tmax: 24, lluvia: 10 }, { h0: 3, h1: 6, cond: 'DIA', p: { ...STD }, clave: [], tmin: 18, tmax: 25, lluvia: 10 }
                ] },
            QUANTUM: { nombre: '12 Horas Quantum Race', mult: 1, logo: 'assets/oficial-quantum.png', reto: 'Doce horas con calor: revisa tus proyectos de I+D, tus proveedores y el stock de recambios.', tramos: [
                    { h0: 0, h1: 6, cond: 'DIA', p: { tec: .35, cap: .20, cal: .35, fin: .10 }, clave: ['tec', 'cal'], tmin: 24, tmax: 31, lluvia: 5 }, { h0: 6, h1: 12, cond: 'NOCHE', p: { tec: .30, cap: .30, cal: .30, fin: .10 }, clave: ['tec', 'cal'], tmin: 16, tmax: 22, lluvia: 10 }
                ] },
            MARE: { nombre: '24 Horas del Mare Nostrum', mult: 2, logo: 'assets/oficial-marenostrum.png', reto: 'Noche y relevos: cuida los turnos, los descansos y la motivación de tu plantilla.', tramos: [
                    { h0: 0, h1: 8, cond: 'DIA', p: { ...STD }, clave: [], tmin: 22, tmax: 28, lluvia: 20 }, { h0: 8, h1: 16, cond: 'NOCHE', p: { tec: .20, cap: .45, cal: .25, fin: .10 }, clave: ['cap'], tmin: 14, tmax: 19, lluvia: 30 }, { h0: 16, h1: 24, cond: 'AMANECER', p: { tec: .25, cap: .35, cal: .25, fin: .15 }, clave: ['cap'], tmin: 15, tmax: 24, lluvia: 20 }
                ] }
        }
    };
    const CIRC = { TEST: { nombre: 'Circuito de pruebas', km: 3.9, curvas: 12, recta: .8, desc: 'Sesión sin puntos para descubrir la fiabilidad del coche antes de empezar el campeonato.', rasgos: ['Sirve para detectar averías antes de que cuesten puntos', 'Los resultados no cuentan para el campeonato'] },
        PROMETEO: { nombre: 'Circuito de Prometeo', km: 4.6, curvas: 14, recta: .9, desc: 'Trazado técnico y corto, con curvas lentas en el primer sector y una recta larga frente a boxes. Es un buen sitio para aprender: los errores se pagan poco.', rasgos: ['Primera carrera de la temporada: prueba tu planificación', 'La salida de boxes es corta: las paradas cuestan poco tiempo', 'Seis horas: no hace falta un gran plan de relevos'] },
        QUANTUM: { nombre: 'Autódromo Quantum', km: 5.8, curvas: 17, recta: 1.3, desc: 'Circuito rápido y caluroso, con rectas largas que castigan el motor y frenadas fuertes al final de cada recta. En el segundo tramo cae la noche y baja la temperatura.', rasgos: ['El calor del primer tramo pone a prueba la fiabilidad de las piezas', 'Las rectas largas premian la tecnología del coche', 'El segundo tramo es de noche: cuentan los turnos de los pilotos'] },
        MARE: { nombre: 'Circuit del Mare Nostrum', km: 7.2, curvas: 21, recta: 1.6, desc: 'El trazado más largo de la temporada, junto al mar, con viento cambiante y una noche muy larga. Gana quien llega entero al amanecer.', rasgos: ['Es la gran final y puntúa doble', 'La noche es larga: el cansancio de los pilotos marca la diferencia', 'Hay bastante probabilidad de lluvia de madrugada'] } };
    const CAL = [null,
        { tipo: 'PRE', k: 'PRETEMPORADA', t: 'ENTREGA DE LA ESCUDERÍA', s: 'Declara tu estrategia, envía ofertas a patrocinadores y puja por pilotos y profesionales' },
        { tipo: 'PRE', k: 'PRETEMPORADA', t: 'TEST OFICIAL', s: 'Ajusta tu plan. El test se disputa al cerrar la ronda y no da puntos', race: 'TEST', tr: 0 },
        { tipo: 'TRA1', k: 'PRIMER TRAMO DE CARRERA', race: 'PROMETEO', tr: 0 },
        { tipo: 'TRA', k: 'TRAMO DE CARRERA', race: 'PROMETEO', tr: 1 },
        { tipo: 'TRA1', k: 'PRIMER TRAMO DE CARRERA', race: 'QUANTUM', tr: 0 },
        { tipo: 'TRA', k: 'TRAMO DE CARRERA', race: 'QUANTUM', tr: 1 },
        { tipo: 'JUN', k: 'MITAD DE TEMPORADA', t: 'JUNTA DE PATROCINADORES Y ACCIONISTAS', s: 'Revisa tu plan, decide si mantienes o cambias la estrategia y aprovecha el mercado de fichajes' },
        { tipo: 'PREP', k: 'PREPARACIÓN DE LA FINAL', t: 'PREPARACIÓN DE LA GRAN FINAL', s: 'Presupuesto, recambios, logística y plan de relevos para las 24 horas' },
        { tipo: 'TRA1', k: 'GRAN FINAL · PUNTÚA DOBLE', race: 'MARE', tr: 0 },
        { tipo: 'TRA', k: 'GRAN FINAL · PUNTÚA DOBLE', race: 'MARE', tr: 1 },
        { tipo: 'TRA', k: 'GRAN FINAL · PUNTÚA DOBLE', race: 'MARE', tr: 2 },
        { tipo: 'CIE', k: 'CIERRE', t: 'CIERRE DE LA TEMPORADA', s: 'Entrega la memoria estratégica y la memoria de sostenibilidad' }];
    const BLOQ = [['inicio', 'Inicio'], ['informacion', 'Información'], ['mercados', 'Mercados'], ['estrategia', 'Dirección y estrategia'], ['finanzas', 'Finanzas'], ['ventas', 'Ventas de la marca'], ['compras', 'Compras y operaciones'], ['idi', 'I+D+i'], ['rrhh', 'Recursos humanos'], ['tiempo', 'Gestión del tiempo'], ['rsc', 'RSC'], ['carrera', 'Carrera'], ['clasificaciones', 'Clasificaciones']];
    const DEC = ['mercados', 'estrategia', 'finanzas', 'ventas', 'compras', 'idi', 'rrhh', 'tiempo', 'rsc', 'carrera'];
    const DISP = { PRE: { carrera: 'N' }, TRA1: {}, TRA: { estrategia: 'C', ventas: 'C', idi: 'C', rsc: 'C', mercados: 'C' }, JUN: { carrera: 'N' }, PREP: { carrera: 'N' }, CIE: { mercados: 'C', finanzas: 'C', ventas: 'C', compras: 'C', idi: 'C', rrhh: 'C', tiempo: 'C', carrera: 'N' } };
    function disp(r, b) { if (!DEC.includes(b))
        return 'D'; const c = CAL[r]; if (r === 2 && b === 'carrera')
        return 'D'; return (DISP[c.tipo] || {})[b] || 'D'; }
    const IDX = [['tec', 'Tecnológico', '#5B3DF5', 'idi'], ['cap', 'Capital humano', '#0E7490', 'rrhh'], ['cal', 'Calidad operativa', '#A14A0B', 'compras'], ['fin', 'Financiero', '#0B1626', 'finanzas']];
    const IDXE = [['marca', 'Marca', '#DB2777', 'ventas'], ['coh', 'Coherencia estratégica', '#1D4ED8', 'estrategia'], ['rsc', 'RSC', '#15803D', 'rsc']];
    const JEFES = { FIABILISTA: { n: 'Fiabilista', q: 65, sal: 4000 }, ESTRATEGA: { n: 'Estratega', q: 78, sal: 6000 }, AGRESIVO: { n: 'Agresivo', q: 62, sal: 6500 }, JOVEN: { n: 'Joven promesa', q: 45, sal: 2000 } };
    const DEFDEC = { nombre: '', estudio: false, estrategia: '', roa: '', junta: '', memoria: '', idi: 5000, rrhh: 5000, compras: 4000, ventas: 4000, rscp: 1000, prestamo: 0, aprobado: false, precio: 'MEDIO', hospitality: false, proveedor: 'ESTANDAR', stock: 'MEDIO', proyecto: 'NINGUNO', jefe: '', formacion: false, relevo: 3, horas: 50, programa: 'NINGUNO', memoria_sost: '', riesgo: 'EQUILIBRADO', autonomia: 'MEDIA', neumaticos: 'EQUILIBRIO', paradas: 2, urgentes: false, limite: 3000, prioridad: 'TERMINAR' };
    const BOTS = ['Llevant Racing', 'Garbí Motorsport', 'Ponent Team', 'Mestral Endurance', 'Xaloc Racing', 'Migjorn Racing', 'Gregal Team', 'Cierzo Motorsport', 'Levante Endurance', 'Poniente Racing', 'Siroco Team', 'Bóreas Racing', 'Céfiro Endurance', 'Noto Motorsport', 'Euro Racing', 'Alisio Team', 'Monzón Racing', 'Etesio Endurance', 'Austro Team', 'Tramontane GP', 'Bora Racing', 'Foehn Team'];
    // ---------- estado ----------
    const KEY = 'paddock-simulador-v1';
    const role = sessionStorage.getItem('paddock-rol') || 'alumno';
    const isStaff = role === 'profesor' || role === 'admin';
    let S;
    function L0(tes, c) {
        c = c || (typeof S !== 'undefined' && S && S.cfg) || DEFCFG;
        const g = k => c[k] ?? DEFCFG[k];
        const co = g('ini_coche'), eq = g('ini_equipamiento'), so = g('ini_software'), ex = g('ini_existencias'), pv = g('ini_proveedores');
        return { coche: co, equip: eq, soft: so, amAc: 0, exist: ex, cli: 0, tes, capital: co + eq + so + ex + tes - pv, resAcum: 0, prest: 0, prov: pv, hac: 0 };
    }
    const CF = k => (S.cfg[k] ?? DEFCFG[k]);
    const RANGOS = { tesoreria_inicial: [50000, 500000], tesoreria_minima: [0, 200000], indice_inicial: [0, 100], automaticas: [0, 22], duracion_emision_min: [1, 60], umbral_verde: [0, 100], umbral_rojo: [0, 100],
        ini_coche: [0, 300000], ini_equipamiento: [0, 150000], ini_software: [0, 50000], ini_existencias: [0, 50000], ini_proveedores: [0, 100000], vida_coche: [12, 120], vida_equipamiento: [12, 120], vida_software: [6, 60],
        prestamo_interes_anual: [0, 15], prestamo_cuotas: [12, 60], clientes_pendiente: [0, 60], iva_tipo: [0, 21], pago_fraccionado_tipo: [0, 25], is_tipo: [15, 30], bonus_tramo: [0, 5], bonus_tramo_top: [1, 12], bonus_sin_averias: [0, 5] };
    function nuevo() {
        const c = clone(DEFCFG);
        const i = c.indice_inicial;
        const idx = () => ({ tec: i, cap: i, cal: i, fin: i, marca: i, coh: i, rsc: i });
        const team = (id, prov, centro, num, tutor) => ({ id, prov, centro, num, tutor, dec: {}, touch: {}, closed: {}, vis: {}, pub: { 0: { L: L0(c.tesoreria_inicial, c), prog: 0, tes: c.tesoreria_inicial, res: null, acum: 0, val: null, valAcum: null, idx: idx(), posUlt: null, posUltDet: '', posGen: null, pts: 0, notis: [{ tipo: 'PROFESORADO', p: 2, t: 'Bienvenida a E-SIMULA 24H PADDOCK. Recibís la escudería constituida: ¡a por la temporada!', b: 'inicio', r: 1 }] } }, read: 0, estrHist: [] });
        return { cfg: c, ronda: 1, fin: false, res: {}, teams: [team('t1', 'Equipo 3', 'CIFP Juníper Serra', 3, 'Pedro C.'), team('t2', 'Equipo 1', 'ITB', 1, 'Tutor ITB')], bots: [], who: 't1', view: 'inicio', adminTab: 'partida' };
    }
    function load() { try {
        const x = JSON.parse(localStorage.getItem(KEY));
        if (x && x.teams)
            return x;
    }
    catch (e) { } return nuevo(); }
    function save() { try {
        localStorage.setItem(KEY, JSON.stringify(S));
    }
    catch (e) { } }
    S = load();
    const q = new URLSearchParams(location.search);
    S.who = isStaff ? 'admin' : (sessionStorage.getItem('paddock-equipo') || 't1');
    if (!isStaff && !S.teams.some(t => t.id === S.who))
        S.who = S.teams[0].id;
    S.view = q.get('bloque') || 'inicio';
    if (q.get('pestana'))
        S.infoTab = q.get('pestana');
    if (!S.guide)
        S.guide = false;
    if (isStaff)
        S.adminTab = 'partida';
    function initBots() { const dif = S.cfg.dificultad_auto || 'MEDIA'; if (S.bots.length !== S.cfg.automaticas || S.botsDif !== dif) {
        const o = { BAJA: -8, MEDIA: 0, ALTA: 8 }[dif] || 0;
        S.botsDif = dif;
        S.bots = BOTS.slice(0, S.cfg.automaticas).map((n, k) => ({ id: 'b' + k, name: n, base: { tec: 40 + o + rnd() * 25, cap: 40 + o + rnd() * 25, cal: 40 + o + rnd() * 25, fin: 45 + o + rnd() * 20 } }));
    } }
    initBots();
    const T = () => S.teams.find(t => t.id === S.who);
    const tname = t => t.dec[1] && t.dec[1].nombre ? t.dec[1].nombre : ('Escudería del ' + t.prov + ' (' + (t.centro === 'ITB' ? 'ITB' : 'CIFP') + ')');
    function nameOf(id) { const t = S.teams.find(x => x.id === id); if (t)
        return tname(t); const b = S.bots.find(x => x.id === id); return b ? b.name : id; }
    const TRIM = [null, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4];
    const trimOf = r => TRIM[r] || 1;
    const finTrim = r => r === 12 || TRIM[r + 1] !== TRIM[r];
    const iniTrim = r => r > 1 && TRIM[r - 1] !== TRIM[r];
    const FCFG = k => S.cfg[k] ?? ({ iva_tipo: 21, pago_fraccionado_tipo: 17, is_tipo: 25 })[k];
    const NUEVO_FX = () => ({ iva: {}, p202: {}, is: null });
    function isRace(r) { return !!(CAL[r] && CAL[r].race); }
    function raceOf(r) { const c = CAL[r]; return S.cfg.carreras[c.race]; }
    function tramoOf(r) { return raceOf(r).tramos[CAL[r].tr]; }
    function lastTramo(r) { return isRace(r) && CAL[r].tr === raceOf(r).tramos.length - 1; }
    // ronda en la que está el equipo y qué ve
    function teamState(t) {
        for (let k = 1; k < S.ronda; k++) {
            if (isRace(k) && !(t.vis[k] && t.vis[k].done))
                return { mode: 'EMISION', r: k };
        }
        if (S.fin) {
            const k = 12;
            return { mode: 'FIN', r: k };
        }
        const r = S.ronda;
        return { mode: t.closed[r] ? 'CERRADA' : 'ABIERTA', r };
    }
    function pubVisible(t) { const st = teamState(t); const base = st.mode === 'FIN' ? 12 : st.r - 1; let k = base; while (k > 0 && !t.pub[k])
        k--; return t.pub[k]; }
    function dec(t, r) { if (!t.dec[r]) {
        let p = r - 1;
        while (p > 0 && !t.dec[p])
            p--;
        t.dec[r] = p > 0 ? clone(t.dec[p]) : clone(DEFDEC);
        t.dec[r].aprobado = false;
        t.dec[r].junta = '';
        t.dec[r].prestamo = 0;
        t.dec[r].estudio = false;
    } return t.dec[r]; }
    function touched(t, r, b) { return !!(t.touch[r] && t.touch[r][b]); }
    function oblig(t, r) {
        const c = CAL[r];
        const d = dec(t, r);
        const o = [];
        if (r === 1) {
            if (!d.nombre)
                o.push(['inicio', 'Nombre de la escudería (Inicio)']);
            if (!d.estrategia)
                o.push(['estrategia', 'Estrategia declarada (Dirección y estrategia)']);
            if (!d.jefe)
                o.push(['rrhh', 'Fichar al jefe de equipo deportivo (Recursos humanos)']);
        }
        if (r === 2 && !touched(t, r, 'estrategia'))
            o.push(['estrategia', 'Objetivos medibles del plan (Dirección y estrategia)']);
        if (c.tipo === 'TRA1' && !d.aprobado)
            o.push(['finanzas', 'Presupuesto por departamento (Finanzas)']);
        if ((c.tipo === 'TRA1' || c.tipo === 'TRA') && !touched(t, r, 'carrera'))
            o.push(['carrera', 'Plan de carrera del tramo (Carrera)']);
        if (c.tipo === 'JUN' && !d.junta)
            o.push(['estrategia', 'Confirmar o cambiar la estrategia (Dirección y estrategia)']);
        if (c.tipo === 'PREP' && !touched(t, r, 'rrhh'))
            o.push(['rrhh', 'Plan de relevos de pilotos (Recursos humanos)']);
        if (c.tipo === 'CIE') {
            if (!d.memoria.trim())
                o.push(['estrategia', 'Memoria estratégica (Dirección y estrategia)']);
            if (!d.memoria_sost.trim())
                o.push(['rsc', 'Memoria de sostenibilidad (RSC)']);
        }
        return o;
    }
    function estado(t, r, b) { if (disp(r, b) === 'N')
        return 'NO'; if (oblig(t, r).some(x => x[0] === b))
        return 'OBL'; if (touched(t, r, b))
        return 'OK'; if (disp(r, b) === 'C')
        return 'NO'; return 'PEN'; }
    // ---------- motor de cálculo (reglas de prueba) ----------
    function coherencia(d, r, t) {
        if (!d.estrategia)
            return 0;
        const tot = d.idi + d.rrhh + d.compras + d.ventas + d.rscp || 1;
        let s = 55;
        const sh = x => x / tot;
        const j = d.jefe;
        if (d.estrategia === 'COSTES') {
            s += tot < 17000 ? 15 : -10;
            s += d.proveedor !== 'PREMIUM' ? 8 : -12;
            s += (j === 'FIABILISTA' || j === 'JOVEN') ? 10 : -15;
        }
        if (d.estrategia === 'DIFERENCIACION') {
            s += sh(d.idi) >= .3 ? 15 : -12;
            s += d.proveedor !== 'ECONOMICO' ? 8 : -12;
            s += (j === 'ESTRATEGA' || j === 'AGRESIVO') ? 10 : -8;
        }
        if (d.estrategia === 'ENFOQUE') {
            s += (sh(d.rscp) >= .15 || d.programa === 'AVANZADO') ? 18 : -15;
            s += d.proveedor !== 'ECONOMICO' ? 5 : -8;
        }
        if (d.estrategia === 'DIVERSIFICACION') {
            s += sh(d.ventas) >= .25 ? 15 : -10;
            s += d.hospitality ? 10 : -6;
        }
        if (d.estrategia === 'ALIANZAS') {
            s += sh(d.idi) >= .2 ? 12 : -8;
            s += d.estudio ? 6 : 0;
        }
        const prev = t.dec[r - 1];
        if (prev && prev.estrategia && prev.estrategia !== d.estrategia && CAL[r].tipo !== 'JUN')
            s -= 15;
        return clamp(Math.round(s), 0, 100);
    }
    function avanzar() {
        const r = S.ronda;
        if (S.fin)
            return;
        S.teams.forEach(t => { dec(t, r); if (!t.closed[r]) {
            aplicarDefectos(t, r);
            t.closed[r] = 'Cierre automático al vencer el plazo';
        } });
        const c = CAL[r];
        const prevPub = t => { let k = r - 1; while (k > 0 && !t.pub[k])
            k--; return t.pub[k]; };
        // participantes e índices para la carrera (los publicados en la ronda anterior)
        let race = null;
        if (isRace(r)) {
            const tr = tramoOf(r);
            const car = raceOf(r);
            const H = tr.h1 - tr.h0;
            const parts = S.teams.map(t => {
                const d = t.dec[r], I = prevPub(t).idx;
                const j = JEFES[d.jefe] || JEFES.FIABILISTA;
                const C = clamp(j.q + (d.formacion ? 6 : 0), 0, 100);
                const P = planCoh(d, tr);
                return { id: t.id, real: true, I, riesgo: d.riesgo, urg: d.urgentes && d.limite >= 3000, C, H: d.horas, P, relevo: d.relevo, paradas: d.paradas, neu: d.neumaticos, aut: d.autonomia, prio: d.prioridad };
            })
                .concat(S.bots.map(b => ({ id: b.id, real: false, I: { tec: clamp(b.base.tec + (rnd() - .5) * 8, 0, 100), cap: clamp(b.base.cap + (rnd() - .5) * 8, 0, 100), cal: clamp(b.base.cal + (rnd() - .5) * 8, 0, 100), fin: b.base.fin }, riesgo: ['CONSERVADOR', 'EQUILIBRADO', 'EQUILIBRADO', 'AGRESIVO'][Math.floor(rnd() * 4)], urg: rnd() < .5, C: 55 + rnd() * 15, H: 50, P: 60, relevo: 3, paradas: 2, neu: 'EQUILIBRIO', aut: 'MEDIA', prio: 'TERMINAR' })));
            const RF = { CONSERVADOR: [.95, .7, 1], EQUILIBRADO: [1, 1, 1], AGRESIVO: [1.07, 1.4, 1.5] };
            const prevRace = CAL[r].tr > 0 ? S.res[r - 1].race : null;
            const ev = [];
            const steps = 24;
            const snaps = [];
            parts.forEach(p => {
                const base = tr.p.tec * p.I.tec + tr.p.cap * p.I.cap + tr.p.cal * p.I.cal + tr.p.fin * p.I.fin;
                const rf = RF[p.riesgo];
                const ac = clamp((.40 * p.C + .25 * p.I.cap + .20 * p.H + .15 * p.P) / 100, .2, .95);
                p.ac = ac;
                p.ok = 0;
                p.ko = 0;
                p.prevCum = prevRace ? prevRace.cum[p.id] : 0;
                p.abandon = prevRace ? prevRace.ab[p.id] : false;
                p.aver = prevRace ? prevRace.aver[p.id] : 0;
                const perH = base * 0.9 * rf[0];
                let laps = 0;
                const track = [];
                let cost = 0;
                const night = tr.cond === 'NOCHE' ? 1.25 : 1;
                for (let s = 0; s < steps; s++) {
                    const hh = tr.h0 + H * (s + .5) / steps;
                    let lp = perH * H / steps * (1 + (rnd() - .5) * .06);
                    if (!p.abandon) {
                        const pr = (((100 - p.I.cal) / 100) * .18 + ((100 - p.I.cap) / 100) * .10 * night + tr.lluvia / 1000) * rf[1] * H / steps;
                        if (rnd() < pr) {
                            const averia = rnd() < .6;
                            const hit = rnd() < ac;
                            const who = nameOf(p.id);
                            if (averia)
                                p.aver++;
                            if (hit) {
                                p.ok++;
                                lp *= .75;
                                cost += 1500;
                                ev.push({ s, id: p.id, mine: p.real, txt: p.real ? `Radio · ${averia ? 'Avería detectada' : 'Salida de pista'} a la hora ${hh.toFixed(1)}. El jefe de equipo reacciona bien: entrada rápida a boxes y reparación (−1.500 €).` : `${who}: ${averia ? 'avería' : 'salida de pista'}; vuelve a pista.` });
                            }
                            else {
                                p.ko++;
                                if (averia && p.urg) {
                                    lp *= .6;
                                    cost += 3000;
                                    ev.push({ s, id: p.id, mine: p.real, txt: p.real ? `Radio · Avería a la hora ${hh.toFixed(1)}. Decisión tardía del jefe de equipo; usa la compra urgente autorizada (−3.000 €) y salvamos la carrera.` : `${who}: avería, compra urgente de piezas.` });
                                }
                                else if (averia && p.riesgo === 'AGRESIVO' && rnd() < .35) {
                                    p.abandon = true;
                                    lp = 0;
                                    cost += 4000;
                                    ev.push({ s, id: p.id, mine: p.real, txt: p.real ? `Radio · Avería grave a la hora ${hh.toFixed(1)} rodando en riesgo agresivo. Abandono (−4.000 € de reparación).` : `${who}: ABANDONO por avería.` });
                                }
                                else {
                                    lp *= .35;
                                    cost += 4000;
                                    ev.push({ s, id: p.id, mine: p.real, txt: p.real ? `Radio · ${averia ? 'Avería' : 'Incidente'} a la hora ${hh.toFixed(1)}. El jefe de equipo no acierta con la reparación y perdemos mucho tiempo (−4.000 €).` : `${who}: ${averia ? 'avería' : 'incidente'}, pierde mucho tiempo.` });
                                }
                            }
                        }
                    }
                    else
                        lp = 0;
                    laps += lp;
                    track.push(laps);
                }
                if (p.real) {
                    const t = S.teams.find(x => x.id === p.id);
                    const rel = Math.max(1, Math.floor(H / Math.max(1, p.relevo)));
                    for (let k = 1; k <= rel; k++) {
                        const s = Math.min(steps - 1, Math.round(k * steps / (rel + 1)));
                        ev.push({ s, id: p.id, mine: true, txt: `Radio · Relevo de piloto según el plan (turno máximo ${p.relevo} h).` });
                    }
                    const np = Math.max(0, Math.round(p.paradas * H / 6));
                    for (let k = 1; k <= np; k++) {
                        const s = Math.min(steps - 1, Math.round(k * steps / (np + 1)));
                        ev.push({ s, id: p.id, mine: true, txt: `Radio · Parada en boxes: el jefe de equipo monta neumáticos de ${({ DURACION: 'duración', EQUILIBRIO: 'equilibrio', RENDIMIENTO: 'rendimiento' })[p.neu]} según tu estrategia.` });
                    }
                    if (p.aut === 'ALTA' && tr.lluvia >= 20)
                        ev.push({ s: Math.round(steps * .55), id: p.id, mine: true, txt: 'Radio · Empieza a llover. Con autonomía alta, el jefe de equipo adelanta la parada y monta neumáticos de lluvia.' });
                }
                p.laps = laps;
                p.track = track;
                p.cost = cost;
                p.cum = p.prevCum + laps;
            });
            for (let s = 0; s < steps; s++) {
                snaps.push(parts.map(p => ({ id: p.id, v: p.prevCum + p.track[s], ab: p.abandon && p.track[s] === p.track[steps - 1] && p.laps < p.track[steps - 1] + 1e-9 && false })));
            }
            const ordT = [...parts].sort((a, b) => b.laps - a.laps);
            const posT = {};
            ordT.forEach((p, i) => posT[p.id] = i + 1);
            const ord = [...parts].sort((a, b) => (a.abandon - b.abandon) || (b.cum - a.cum));
            const pos = {};
            ord.forEach((p, i) => pos[p.id] = i + 1);
            const top = {};
            parts.forEach(p => { top[p.id] = (prevRace ? prevRace.top[p.id] : 0) + (posT[p.id] <= S.cfg.bonus_tramo_top && !p.abandon ? 1 : 0); });
            ev.sort((a, b) => a.s - b.s);
            ev.forEach(e => { if (!e.tipo)
                e.tipo = /reacciona bien/.test(e.txt) ? 'ACIERTO' : /no acierta|tardía|Abandono/.test(e.txt) ? 'FALLO' : 'PLAN'; });
            const relc = {};
            ev.forEach(e => { if (e.mine)
                e.say = radioLine(e.txt, e.id, relc); });
            race = { steps, snaps, ev, cum: {}, ab: {}, aver: {}, top, posT, pos, cost: {}, pts: {}, detail: {} };
            race.ac = {};
            race.ok = {};
            race.ko = {};
            race.lapsT = {};
            race.ord = ord.map(p => p.id);
            parts.forEach(p => { race.cum[p.id] = p.cum; race.ab[p.id] = p.abandon; race.aver[p.id] = p.aver; race.cost[p.id] = p.cost; race.ac[p.id] = p.ac; race.ok[p.id] = p.ok; race.ko[p.id] = p.ko; race.lapsT[p.id] = p.laps; });
            if (lastTramo(r) && car.mult > 0) {
                parts.forEach(p => { const ps = p.abandon ? 0 : (S.cfg.puntos[pos[p.id] - 1] ?? 1) * car.mult; const bt = top[p.id] * S.cfg.bonus_tramo; const ba = (!p.abandon && p.aver === 0) ? S.cfg.bonus_sin_averias : 0; race.pts[p.id] = { ps, b: bt + ba, tot: ps + bt + ba }; });
            }
            S.botPts = S.botPts || {};
            S.bots.forEach(b => { if (race.pts[b.id])
                S.botPts[b.id] = (S.botPts[b.id] || 0) + race.pts[b.id].tot; });
        }
        S.res[r] = { race };
        // empresa: contabilidad e índices
        S.teams.forEach(t => {
            const d = t.dec[r];
            const pp = prevPub(t);
            const I = { ...pp.idx };
            const j = JEFES[d.jefe] || JEFES.FIABILISTA;
            const notis = [];
            const mv = (k, x) => { I[k] = clamp(Math.round(I[k] + (50 - I[k]) * .08 + x), 0, 100); };
            const tot = d.idi + d.rrhh + d.compras + d.ventas + d.rscp;
            mv('tec', (d.idi - 5000) / 1000 * 1.2 + (d.proyecto !== 'NINGUNO' && d.idi >= 6000 ? 3 : 0));
            mv('cap', (d.rrhh - 5000) / 1000 * 1.2 + (d.formacion ? 2 : 0) + (j.q - 60) / 20 + (d.relevo > 3 ? -1 : 0));
            mv('cal', (d.compras - 4000) / 1000 * 1.2 + ({ ECONOMICO: -4, ESTANDAR: 0, PREMIUM: 4 })[d.proveedor] + ({ BAJO: -1, MEDIO: 0, ALTO: 1.5 })[d.stock]);
            let marcaX = (d.ventas - 4000) / 1000 * 1.2 + (d.hospitality ? 1 : 0) + (d.precio === 'ALTO' ? -1 : 0);
            mv('rsc', (d.rscp - 1000) / 500 + ({ NINGUNO: 0, BASICO: 2, AVANZADO: 4 })[d.programa] + ({ ECONOMICO: -1, ESTANDAR: 0, PREMIUM: 1 })[d.proveedor]);
            const pf = { BAJO: .9, MEDIO: 1, ALTO: 1.1 }[d.precio];
            let premios = 0, repar = 0;
            let posUlt = pp.posUlt, posUltDet = pp.posUltDet, pts = pp.pts, ptsUlt = null;
            if (race) {
                const car = raceOf(r);
                repar = race.cost[t.id] || 0;
                const p = race.pos[t.id];
                posUlt = p;
                if (race.pts[t.id]) {
                    const x = race.pts[t.id];
                    pts += x.tot;
                    ptsUlt = x;
                    premios = x.ps * 800;
                    posUltDet = `${car.nombre}, final · +${x.tot} puntos (${x.ps} + ${x.b} de bonificación)`;
                    marcaX += p <= 3 ? 3 : (race.ab[t.id] ? -4 : 0);
                    notis.push({ tipo: 'CARRERA', p: 1, t: `${car.nombre}: terminas ${race.ab[t.id] ? 'con abandono' : p + '.º'} y sumas ${x.tot} puntos.`, b: 'clasificaciones', r });
                }
                else if (CAL[r].race === 'TEST') {
                    posUltDet = 'Test oficial · sin puntos';
                    notis.push({ tipo: 'CARRERA', p: 2, t: `Test oficial: ${p}.º. Averías detectadas: ${race.aver[t.id]}.`, b: 'carrera', r });
                }
                else {
                    posUltDet = `${car.nombre}, tramo ${CAL[r].tr + 1} · provisional`;
                    notis.push({ tipo: 'CARRERA', p: 2, t: `${car.nombre}, tramo ${CAL[r].tr + 1}: vas ${p}.º provisional.`, b: 'carrera', r });
                }
            }
            mv('marca', marcaX);
            const L = clone(pp.L || L0(pp.tes));
            const prev = t.dec[r - 1] || DEFDEC;
            ['ivaRep', 'ivaSop', 'hpIvaAcr', 'hpIvaDeu', 'pagosCta', 'hacDeu', 'raiAcum'].forEach(x => { L[x] = L[x] || 0; });
            L.fx = L.fx || NUEVO_FX();
            const TIVA = FCFG('iva_tipo') / 100, TPF = FCFG('pago_fraccionado_tipo') / 100, TIS = FCFG('is_tipo') / 100;
            const q = trimOf(r);
            const D = [];
            const ap = (c, ls) => D.push({ c, ls: ls.filter(x => Math.round(x[2] || 0) || Math.round(x[3] || 0)).map(x => [x[0], x[1], Math.round(x[2] || 0), Math.round(x[3] || 0)]) });
            if (r === 1) {
                const L00 = pp.L || L0(pp.tes);
                ap('Asiento de apertura: balance inicial de la escudería', [['206', 'Aplicaciones informáticas', L00.soft, 0], ['213', 'Maquinaria', L00.equip, 0], ['218', 'Elementos de transporte', L00.coche, 0], ['310', 'Existencias de recambios', L00.exist, 0], ['572', 'Bancos', L00.tes, 0], ['100', 'Capital social', 0, L00.capital], ['400', 'Proveedores', 0, L00.prov]]);
            }
            const patro = Math.round((20000 + pp.idx.marca * 250) * pf), hosp = d.hospitality ? 4000 : 0, merch = Math.round(1500 + pp.idx.marca * 20);
            const pyg = { patro, hosp, merch, premios, subv: 0 };
            pyg.cifra = patro + hosp + merch;
            pyg.personal = 7000 + d.rrhh + j.sal + (d.formacion ? 2000 : 0);
            const existN = { BAJO: 5000, MEDIO: 10000, ALTO: 15000 }[d.stock], dEx = existN - L.exist;
            const consumo = ({ ECONOMICO: 2000, ESTANDAR: 4000, PREMIUM: 7000 })[d.proveedor] + ({ BAJO: 1000, MEDIO: 2500, ALTO: 4000 })[d.stock];
            const compras = Math.max(0, consumo + dEx);
            pyg.compras = compras;
            pyg.varEx = -dEx;
            pyg.aprov = compras - dEx;
            pyg.otros = { comunicacion: d.ventas, idi: d.idi, rsc: d.rscp + ({ NINGUNO: 0, BASICO: 1500, AVANZADO: 4000 })[d.programa], estudios: d.estudio ? 3000 : 0, hospitality: d.hospitality ? 1500 : 0, reparaciones: repar, suministros: 5000 };
            pyg.otrosT = Object.values(pyg.otros).reduce((a, b) => a + b, 0);
            pyg.amort = Math.round(L.coche / CF('vida_coche') + L.equip / CF('vida_equipamiento') + L.soft / CF('vida_software'));
            pyg.interes = Math.round(L.prest * CF('prestamo_interes_anual') / 100 / 12);
            pyg.resExp = pyg.cifra + premios - pyg.personal - pyg.aprov - pyg.otrosT - pyg.amort;
            pyg.resFin = -pyg.interes;
            pyg.rai = pyg.resExp + pyg.resFin;
            // IVA de la ronda
            const rep = Math.round(pyg.cifra * TIVA), sop = Math.round((compras + pyg.otrosT) * TIVA);
            pyg.ivaRep = rep;
            pyg.ivaSop = sop;
            // pagos a Hacienda al empezar la ronda
            let pagoIva = 0, pago202 = 0;
            if (iniTrim(r) && L.hpIvaAcr > 0) {
                pagoIva = L.hpIvaAcr;
                const qa = trimOf(r - 1);
                if (L.fx.iva[qa])
                    L.fx.iva[qa].pagado = r;
                ap(`Pago del modelo 303 del ${qa}.º trimestre`, [['4750', 'H.P., acreedora por IVA', pagoIva, 0], ['572', 'Bancos', 0, pagoIva]]);
                L.hpIvaAcr = 0;
            }
            const P202 = { 3: [1, '1P', 'rondas 1 a 2 (primer trimestre)'], 8: [2, '2P', 'rondas 1 a 7 (tres primeros trimestres)'], 12: [3, '3P', 'rondas 1 a 11'] };
            if (P202[r]) {
                const [n, nom, per] = P202[r];
                const base = L.raiAcum;
                const prevP = Object.values(L.fx.p202).reduce((a, x) => a + x.imp, 0);
                const imp = Math.max(0, Math.round(base * TPF) - prevP);
                L.fx.p202[n] = { nom, per, base, tipo: FCFG('pago_fraccionado_tipo'), bruto: Math.max(0, Math.round(base * TPF)), prev: prevP, imp, ronda: r };
                pago202 = imp;
                L.pagosCta += imp;
                if (imp)
                    ap(`Pago fraccionado del impuesto sobre sociedades (modelo 202, ${nom})`, [['473', 'H.P., retenciones y pagos a cuenta', imp, 0], ['572', 'Bancos', 0, imp]]);
                notis.push({ tipo: 'NOVEDAD', p: 2, t: `Modelo 202 (${nom}) presentado automáticamente: ${imp ? 'pago a cuenta de ' + eur(imp) : 'sale a 0 €, no hay beneficio acumulado'}.`, b: 'informacion', r });
            }
            // impuesto sobre sociedades anual (ronda 12)
            L.raiAcum += pyg.rai;
            pyg.imp = 0;
            if (r === 12) {
                const base = L.raiAcum;
                const cuota = Math.max(0, Math.round(base * TIS));
                pyg.imp = cuota;
                const dif = cuota - L.pagosCta;
                L.fx.is = { base, tipo: FCFG('is_tipo'), cuota, pagos: L.pagosCta, dif };
                ap('Impuesto sobre sociedades del ejercicio', [['6300', 'Impuesto corriente', cuota, 0], ['473', 'H.P., retenciones y pagos a cuenta', 0, Math.min(cuota, L.pagosCta)], ['4752', 'H.P., acreedora por impuesto sobre sociedades', 0, Math.max(0, dif)]]);
                if (dif < 0)
                    ap('Pagos a cuenta superiores a la cuota: Hacienda devolverá la diferencia', [['4709', 'H.P., deudora por devolución de impuestos', -dif, 0], ['473', 'H.P., retenciones y pagos a cuenta', 0, -dif]]);
                if (dif >= 0)
                    L.hac += dif;
                else
                    L.hacDeu += -dif;
                L.pagosCta = 0;
            }
            pyg.res = pyg.rai - pyg.imp;
            const cliN = Math.round(patro * (1 + TIVA) * CF('clientes_pendiente') / 100), devol = Math.round(L.prest / CF('prestamo_cuotas')), prestamo = d.prestamo || 0;
            const cobroCli = Math.round(pyg.cifra * (1 + TIVA)) - (cliN - L.cli);
            const pagoProv = Math.round((compras + pyg.otrosT) * (1 + TIVA));
            const fl = { cobrosExp: cobroCli + premios, pagosExp: pyg.personal + pagoProv + pyg.interes, pagoIva, pago202, cobrosInv: 0, pagosInv: 0, cobrosFin: prestamo, pagosFin: devol, tesIni: L.tes };
            fl.exp = fl.cobrosExp - fl.pagosExp - pagoIva - pago202;
            fl.inv = 0;
            fl.fin = prestamo - devol;
            fl.var = fl.exp + fl.inv + fl.fin;
            // asientos de la ronda
            ap('Patrocinios, hospitality y merchandising facturados', [['430', 'Clientes', Math.round(pyg.cifra * (1 + TIVA)), 0], ['705', 'Prestaciones de servicios (patrocinios)', 0, patro], ['705', 'Prestaciones de servicios (hospitality)', 0, hosp], ['700', 'Ventas de mercaderías (merchandising)', 0, merch], ['477', 'H.P., IVA repercutido', 0, Math.round(pyg.cifra * (1 + TIVA)) - patro - hosp - merch]]);
            ap('Cobro de clientes', [['572', 'Bancos', cobroCli, 0], ['430', 'Clientes', 0, cobroCli]]);
            if (premios)
                ap('Premios de la carrera (sin IVA)', [['572', 'Bancos', premios, 0], ['759', 'Ingresos por servicios diversos (premios)', 0, premios]]);
            ap('Nóminas de la ronda', [['640', 'Sueldos y salarios', pyg.personal, 0], ['572', 'Bancos', 0, pyg.personal]]);
            const ivaC = pagoProv - compras - pyg.otrosT;
            const o = pyg.otros;
            ap('Compras y servicios de la ronda, pagados al contado', [['600', 'Compras de recambios', compras, 0], ['627', 'Publicidad y comunicación', o.comunicacion, 0], ['620', 'Gastos en investigación y desarrollo', o.idi, 0], ['622', 'Reparaciones y conservación', o.reparaciones, 0], ['629', 'Otros servicios (RSC y hospitality)', o.rsc + o.hospitality, 0], ['623', 'Servicios de profesionales (estudios)', o.estudios, 0], ['628', 'Suministros', o.suministros, 0], ['472', 'H.P., IVA soportado', ivaC, 0], ['572', 'Bancos', 0, pagoProv]]);
            if (dEx > 0)
                ap('Variación de existencias: aumenta el stock de recambios', [['310', 'Existencias de recambios', dEx, 0], ['610', 'Variación de existencias', 0, dEx]]);
            if (dEx < 0)
                ap('Variación de existencias: se consume stock de recambios', [['610', 'Variación de existencias', -dEx, 0], ['310', 'Existencias de recambios', 0, -dEx]]);
            ap('Amortización de la ronda', [['680/681', 'Amortización del inmovilizado', pyg.amort, 0], ['280/281', 'Amortización acumulada', 0, pyg.amort]]);
            if (pyg.interes)
                ap('Intereses del préstamo', [['662', 'Intereses de deudas', pyg.interes, 0], ['572', 'Bancos', 0, pyg.interes]]);
            if (prestamo)
                ap('Préstamo recibido', [['572', 'Bancos', prestamo, 0], ['170', 'Deudas a largo plazo con entidades de crédito', 0, prestamo]]);
            if (devol)
                ap('Devolución de la cuota del préstamo', [['170', 'Deudas con entidades de crédito', devol, 0], ['572', 'Bancos', 0, devol]]);
            L.ivaRep += Math.round(pyg.cifra * (1 + TIVA)) - patro - hosp - merch;
            L.ivaSop += ivaC;
            L.amAc += pyg.amort;
            L.exist = existN;
            L.cli = cliN;
            L.tes = L.tes + fl.var;
            L.prest = L.prest + prestamo - devol;
            L.resAcum += pyg.res;
            fl.tesFin = L.tes;
            // liquidación trimestral del IVA (modelo 303)
            if (finTrim(r)) {
                const comp = L.hpIvaDeu;
                const res303 = L.ivaRep - L.ivaSop - comp;
                L.fx.iva[q] = { rep: L.ivaRep, sop: L.ivaSop, comp, res: res303, ronda: r, pagado: null, ultimo: q === 4 };
                const ls = [['477', 'H.P., IVA repercutido', L.ivaRep, 0], ['472', 'H.P., IVA soportado', 0, L.ivaSop]];
                if (comp)
                    ls.push(['4700', 'H.P., deudora por IVA (compensación anterior)', 0, comp]);
                if (res303 >= 0)
                    ls.push(['4750', 'H.P., acreedora por IVA', 0, res303]);
                else
                    ls.push(['4700', 'H.P., deudora por IVA', -res303, 0]);
                ap(`Liquidación del IVA del ${q}.º trimestre (modelo 303)`, ls);
                if (res303 >= 0) {
                    L.hpIvaAcr = res303;
                    L.hpIvaDeu = 0;
                }
                else {
                    L.hpIvaDeu = -res303;
                }
                L.ivaRep = 0;
                L.ivaSop = 0;
                notis.push({ tipo: 'NOVEDAD', p: 2, t: `Cierre del ${q}.º trimestre. Modelo 303 presentado automáticamente: ${res303 >= 0 ? 'a ingresar ' + eur(res303) + (q < 4 ? ' (se paga al empezar la ronda ' + (r + 1) + ')' : ' (se paga en enero, después de la temporada)') : (q < 4 ? 'a compensar ' + eur(-res303) + ' en el trimestre siguiente' : 'a devolver ' + eur(-res303))}.`, b: 'informacion', r });
            }
            const dD = D.reduce((a, e) => a + e.ls.reduce((s, x) => s + x[2], 0), 0), dH = D.reduce((a, e) => a + e.ls.reduce((s, x) => s + x[3], 0), 0);
            const resu = pyg.res;
            const tes = L.tes;
            const prog = (d.proyecto !== prev.proyecto ? 0 : (pp.prog || 0)) + ((d.proyecto !== 'NINGUNO' && d.idi >= 6000) ? 34 : 0);
            const resp = [];
            resp.push(['Patrocinios', `${1 + Math.floor(pp.idx.marca / 25)} patrocinadores activos · ${eur(patro)} en la ronda (precio ${d.precio.toLowerCase()}) · ${CF('clientes_pendiente')} % pendiente de cobro`]);
            if (r === 1)
                resp.push(['Fichajes', `Jefe de equipo deportivo: ${j.n} · ${eur(j.sal)} por ronda · desde la ronda 2`]);
            if (d.formacion)
                resp.push(['Fichajes', 'Formación de la plantilla completada: mejora el capital humano']);
            if (prestamo)
                resp.push(['Préstamos', `Concedido ${eur(prestamo)} · ${CF('prestamo_cuotas')} rondas · ${String(CF('prestamo_interes_anual')).replace('.', ',')} % · cuota de devolución ${eur(Math.round((L.prest) / CF('prestamo_cuotas')))} por ronda`]);
            if (d.proveedor !== prev.proveedor || r === 1)
                resp.push(['Proveedores', `Piezas: proveedor ${d.proveedor.toLowerCase()} · pago al contado · se aplica desde la carrera siguiente`]);
            if (d.proyecto !== 'NINGUNO')
                resp.push(['Proyectos de I+D', `${({ AERO: 'Aerodinámica', HIBRIDO: 'Sistema híbrido', TELEMETRIA: 'Telemetría' })[d.proyecto]} · avance ${Math.min(100, prog)} %${d.idi < 6000 ? ' · parado: el presupuesto de I+D es inferior a 6.000 €' : ''}`]);
            if (d.estudio)
                resp.push(['Estudios de mercado', 'Estudio del mercado de patrocinio comprado: resultados en Mercados']);
            if (d.hospitality)
                resp.push(['Patrocinios', 'Hospitality vendida en la carrera: 4.000 € de ingreso']);
            I.fin = clamp(Math.round(30 + tes / 5000), 0, 100);
            I.coh = coherencia(d, r, t);
            const val = clamp(Math.round(.25 * I.fin + .2 * I.cap + .15 * I.cal + .15 * I.coh + .15 * I.marca + .1 * (resu > 0 ? 70 : 40)), 0, 100);
            const vals = Object.values(t.pub).map(x => x.val).filter(v => v != null).concat([val]);
            if (tes < S.cfg.tesoreria_minima)
                notis.push({ tipo: 'ALERTA', p: 1, t: `Tesorería por debajo del mínimo de seguridad: ${eur(tes)}.`, b: 'finanzas', r });
            if (I.coh < S.cfg.umbral_rojo)
                notis.push({ tipo: 'ALERTA', p: 1, t: `Coherencia estratégica baja (${I.coh}): tus decisiones no encajan con la estrategia declarada.`, b: 'estrategia', r });
            if (r === 1)
                notis.push({ tipo: 'RESPUESTA', p: 2, t: `Dos patrocinadores locales aceptan tu propuesta. Jefe de equipo fichado: ${j.n}.`, b: 'ventas', r });
            t.pub[r] = { L, pyg, fl, diario: D, cuadreDiario: dD === dH, resp, prog: Math.min(100, prog), tes, res: resu, acum: (pp.acum || 0) + resu, val, valAcum: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length), idx: I, posUlt, posUltDet, ptsUlt, pts, posGen: null, notis };
        });
        // clasificación general
        const lastR = [11, 6, 4].find(q => q <= r && S.res[q] && S.res[q].race && Object.keys(S.res[q].race.pts || {}).length);
        const mareP = id => (S.res[11] && S.res[11].race && S.res[11].race.pts && S.res[11].race.pts[id]) ? S.res[11].race.pts[id].tot : 0;
        const lastPos = id => lastR ? (S.res[lastR].race.pos[id] || 99) : 99;
        const all = S.teams.map(t => ({ id: t.id, pts: t.pub[r].pts, va: t.pub[r].valAcum || 0 })).concat(S.bots.map(b => ({ id: b.id, pts: (S.botPts || {})[b.id] || 0, va: 0 }))).sort((a, b) => (b.pts - a.pts) || (mareP(b.id) - mareP(a.id)) || (lastPos(a.id) - lastPos(b.id)) || (b.va - a.va));
        S.teams.forEach(t => { const anyPts = Object.values(S.res).some(x => x.race && Object.keys(x.race.pts).length); t.pub[r].posGen = anyPts ? all.findIndex(x => x.id === t.id) + 1 : null; });
        S.res[r].gen = all;
        if (r < 12)
            S.ronda = r + 1;
        else
            S.fin = true;
        save();
    }
    const PILOTOS = { t1: ['Marta', 'Joan', 'Laia'], t2: ['Pau', 'Núria', 'Àlex'] };
    function radioLine(txt, id, relc) {
        const pl = PILOTOS[id] || ['Piloto 1', 'Piloto 2', 'Piloto 3'];
        if (/Relevo/.test(txt)) {
            relc[id] = (relc[id] || 0) + 1;
            const o = pl[(relc[id] - 1) % 3], n = pl[relc[id] % 3];
            return `Box esta vuelta, cambio de piloto. ${o}, gran turno. ${n}, al coche. ¡A por ellos!`;
        }
        if (/Parada en boxes/.test(txt)) {
            const m = txt.match(/neumáticos de (\S+)/);
            return `Box, box, box. Entramos esta vuelta. Neumáticos de ${m ? m[1] : 'carrera'}, como en el plan.`;
        }
        if (/llover|lluvia/.test(txt))
            return '¡Empieza a llover! Box ahora mismo, montamos neumáticos de lluvia.';
        if (/reacciona bien/.test(txt))
            return '¡Tenemos un problema en el coche! Tranquilo, lo tenemos controlado. Entra a boxes, reparación rápida.';
        if (/compra urgente/.test(txt))
            return '¡Avería! Tenemos la pieza de urgencia. Reparamos y seguimos en carrera.';
        if (/Abandono/.test(txt))
            return 'Para el coche, para el coche. Se acabó por hoy. Lo siento, equipo.';
        if (/no acierta/.test(txt))
            return '¡Avería! Mantén la calma... estamos perdiendo mucho tiempo. Lo siento.';
        return txt.replace(/^Radio · /, '');
    }
    function planCoh(d, tr) { let s = 60; if (tr.cond === 'NOCHE' && d.relevo <= 3)
        s += 15; if (tr.lluvia >= 20 && d.autonomia !== 'BAJA')
        s += 10; if (d.prioridad === 'TERMINAR' && d.riesgo === 'AGRESIVO')
        s -= 20; if (d.prioridad === 'ATACAR' && d.riesgo === 'CONSERVADOR')
        s -= 15; return clamp(s, 0, 100); }
    function aplicarDefectos(t, r) { const d = dec(t, r); if (r === 1 && !d.nombre)
        d.nombre = ''; if (r === 1 && !d.jefe)
        d.jefe = 'FIABILISTA'; if (CAL[r].tipo === 'JUN' && !d.junta)
        d.junta = 'MANTENER'; }
    // ---------- vistas ----------
    function plazoDe(r) { const p = (S.cfg.plazos || {})[r]; return p && p.pl ? new Date(fechaMadrid(p.pl)) : null; }
    function aperturaDe(r) { const p = (S.cfg.plazos || {})[r]; return p && p.ap ? new Date(fechaMadrid(p.ap)) : null; }
    function cuentaAtras(r) {
        if ((S.cfg.modo || 'COMPETICION') === 'PRACTICA')
            return { txt: 'Modo práctica · sin plazo', cls: '' };
        const pl = plazoDe(r);
        if (!pl || isNaN(pl))
            return { txt: 'Plazo: lo marca el profesorado', cls: '' };
        const ms = pl - Date.now();
        const f = pl.toLocaleString('es-ES', { timeZone: 'Europe/Madrid', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
        if (ms <= 0)
            return { txt: `Plazo vencido (${f})`, cls: 'bad' };
        const h = Math.floor(ms / 36e5), mi = Math.floor(ms % 36e5 / 6e4);
        const q = h >= 24 ? `${Math.floor(h / 24)} d ${h % 24} h` : `${h} h ${mi} min`;
        return { txt: `Cierre: ${f} · quedan ${q}`, cls: ms < 2 * 36e5 ? 'bad' : ms < 24 * 36e5 ? 'warn' : '' };
    }
    function intentaAvanzar() {
        for (const carrera of Object.values(S.cfg.carreras)) {
            if (carrera.tramos.some(tr => Math.abs(Object.values(tr.p).reduce((a, b) => a + b, 0) - 1) > 0.00001)) {
                S.advErr = 'Los cuatro pesos de cada tramo deben sumar 1.';
                save();
                return false;
            }
        }
        const bk = JSON.stringify(S);
        const r = S.ronda;
        avanzar();
        const fallos = [];
        S.teams.forEach(t => { const P = t.pub[r]; if (!P)
            return; const R = ratios(P); if (!P.cuadreDiario)
            fallos.push(tname(t) + ': el libro diario no cuadra'); if (Math.abs(R.at - (R.pn + R.pex)) >= 1)
            fallos.push(tname(t) + ': el balance no cuadra'); if (P.fl && Math.round(P.fl.tesFin) !== Math.round(P.L.tes))
            fallos.push(tname(t) + ': la tesorería de los flujos no coincide con la 572'); });
        if (fallos.length) {
            S = JSON.parse(bk);
            S.advErr = `No se ha publicado la ronda ${r}. ${fallos.join(' · ')}.`;
            (S.log = S.log || []).push(`${new Date().toLocaleString('es-ES')}: publicación de la ronda ${r} bloqueada por descuadre`);
            save();
            return false;
        }
        S.advErr = '';
        save();
        return true;
    }
    function autoAvance() { if (S.fin || S.cfg.avance !== 'AUTOMATICO_AL_PLAZO' || S.cfg.modo === 'PRACTICA')
        return false; const pl = plazoDe(S.ronda); if (!pl || isNaN(pl) || pl > Date.now())
        return false; const r = S.ronda; if (!intentaAvanzar())
        return false; (S.log = S.log || []).push(`${new Date().toLocaleString('es-ES')}: ronda ${r} avanzada automáticamente al vencer el plazo`); save(); return true; }
    function renderCore() {
        stopRace();
        initBots();
        let nAuto = 0;
        while (nAuto < 12 && autoAvance())
            nAuto++;
        const who = $('#who');
        who.innerHTML = (isStaff ? '<option value="admin">Volver al panel</option>' : '') + S.teams.map(t => `<option value="${t.id}">${esc(tname(t))}</option>`).join('');
        who.value = S.who;
        if (S.who === 'admin')
            return renderAdmin();
        const t = T();
        const st = teamState(t);
        $('#hName').textContent = tname(t).toUpperCase();
        $('#hSub').textContent = `${t.centro} · ${t.prov} · Tutor: ${t.tutor}`;
        const pb = pubVisible(t);
        const allNotis = notisVisibles(t);
        const unread = allNotis.filter(n => !n.leida).length;
        $('#bellN').hidden = !unread;
        $('#bellN').textContent = unread;
        // botón 8
        let act = '';
        if (st.mode === 'ABIERTA' && !isStaff)
            act = `<button class="btn pri" id="bClose" type="button">CERRAR RONDA ${st.r}</button>`;
        else if (st.mode === 'EMISION' && !isStaff)
            act = `<button class="btn live" id="bRace" type="button">▶ IR A LA CARRERA</button>`;
        else if (st.mode === 'CERRADA')
            act = `<button class="btn" disabled type="button">Ronda cerrada</button>`;
        $('#hAct').innerHTML = act ? `<span style="position:relative;display:inline-block">${GB('8')}${act}</span>` : '';
        $('#gA').innerHTML = GB('A');
        const lastRace = (() => { for (let k = S.ronda - 1; k > 0; k--)
            if (isRace(k) && t.vis[k] && t.vis[k].done)
                return k; return 0; })();
        // menú
        const r = st.r;
        const blocked = st.mode === 'EMISION' && S.ronda > st.r;
        $('#nav').innerHTML = GB('B') + '<small>MENÚ</small>' + BLOQ.map(([id, l], i) => { const off = DEC.includes(id) && disp(r, id) === 'N'; const dot = allNotis.some(n => n.b === id && n.p === 1 && !n.leida); return `<a href="#${id}" data-v="${id}" class="${S.view === id ? 'on' : ''} ${off ? 'off' : ''}"><em>${i}</em>${l}${dot ? '<span class="dot" aria-label="Avisos"></span>' : ''}</a>`; }).join('');
        const m = $('#main');
        if (S.view === 'race' && S.res[S.raceR || st.r]?.race && (!isStaff || t.vis[S.raceR || st.r]?.done)) {
            return renderRace(t, S.raceR || st.r);
        }
        if (S.view === 'ayuda') {
            m.innerHTML = '<div class="card"><h2>Ayuda</h2><p>Consulta Información, toma decisiones en los departamentos y cierra la ronda. El profesorado avanza la partida. Después de cada tramo debes ver la emisión completa para consultar los resultados.</p><p>Los datos de este prototipo se guardan en este navegador. Las cuentas son de demostración.</p></div>';
            return;
        }
        if (S.view === 'notis') {
            renderNotis(t);
            return;
        }
        if (S.view !== 'inicio' && !blocked)
            return renderBlock(t, st, S.view);
        // Inicio
        const c = CAL[r];
        const car = isRace(r) ? raceOf(r) : null;
        const tr = car ? tramoOf(r) : null;
        const titulo = car ? `${car.nombre.toUpperCase()} · ${CAL[r].race === 'TEST' ? 'TEST' : 'TRAMO ' + (c.tr + 1)}` : c.t;
        const sub = car ? (CAL[r].race === 'TEST' ? c.s : `Horas ${tr.h0} a ${tr.h1}${tr.cond === 'NOCHE' ? ', de noche' : ''} · ${st.mode === 'EMISION' ? 'El jefe de equipo deportivo aplica tu plan de carrera' : (c.tipo === 'TRA1' ? 'Decisiones de empresa de esta carrera' : 'Reacciona: prepara el plan de carrera del tramo')}`) : c.s;
        const pillM = { ABIERTA: ['Ronda abierta', '#DCFCE7', '#14532D'], CERRADA: ['Ronda cerrada · esperando al profesorado', '#E2E8F0', '#334155'], EMISION: ['Carrera disponible', '#FEE2E2', '#7F1D1D'], FIN: ['Temporada terminada', '#FEF3C7', '#78350F'] }[st.mode];
        const vis = t.vis[r] || { sec: 0 };
        const D = S.cfg.duracion_emision_min * 60;
        const clock = st.mode === 'EMISION' ? `<span>Emisión ${esc(t.centro)}: ${esc(S.cfg.emision[t.centro] || '')}</span><b>Visto: ${Math.floor(vis.sec / 60)}:${String(Math.floor(vis.sec % 60)).padStart(2, '0')} de ${S.cfg.duracion_emision_min}:00</b>` : `<span>Ronda ${r} de 12</span><b class="${st.mode === 'ABIERTA' ? cuentaAtras(r).cls : ''}">${st.mode === 'ABIERTA' ? esc(cuentaAtras(r).txt) : st.mode === 'FIN' ? 'Final' : 'Esperando'}</b>`;
        const tiles = [['Tesorería', eur(pb.tes), pb.res == null ? 'Saldo inicial' : `${pb.res >= 0 ? '+' : ''}${eur(pb.res)} en la última ronda`, pb.tes < 0 ? 'bad' : '', 'informacion'],
            pb.res != null && ['Resultado última ronda', eur(pb.res), 'Acumulado: ' + eur(pb.acum), pb.res < 0 ? 'bad' : '', 'informacion'],
            pb.val != null && ['Valoración de la gestión última ronda', pb.val + ' / 100', 'Acumulada: ' + pb.valAcum, pb.val >= S.cfg.umbral_verde ? 'ok' : pb.val < S.cfg.umbral_rojo ? 'bad' : '', 'clasificaciones'],
            pb.posUlt != null && ['Posición deportiva última ronda', pb.posUlt + '.º de ' + (S.teams.length + S.bots.length), pb.posUltDet, '', 'clasificaciones'],
            pb.posGen != null && ['Posición deportiva general', pb.posGen + '.º de ' + (S.teams.length + S.bots.length), 'Campeonato · ' + pb.pts + ' puntos', '', 'clasificaciones']].filter(Boolean);
        const prevIdx = (() => { const keys = Object.keys(t.pub).map(Number).sort((a, b) => a - b); const cur = keys.indexOf(keys.find(k => t.pub[k] === pb)); return cur > 0 ? t.pub[keys[cur - 1]].idx : null; })();
        const keyIdx = tr ? tr.clave : [];
        const barH = ([k, l, col, b]) => { const v = pb.idx[k]; const dlt = prevIdx ? v - prevIdx[k] : null; const ky = keyIdx.includes(k); return `<a class="bar ${ky ? 'key' : ''}" href="#${b}" data-v="${b}"><div class="r"><span>${l}${ky ? ' <span class="tag" style="background:#F5A623;color:#0B1626">CLAVE EN ESTA CARRERA</span>' : ''}</span><span style="white-space:nowrap">${v} ${dlt == null ? '' : `<span class="${dlt > 0 ? 'ok' : dlt < 0 ? 'bad' : ''}">${dlt > 0 ? '▲' : dlt < 0 ? '▼' : '='} ${Math.abs(dlt)}</span>`}</span></div><div class="t"><i style="width:${v}%;background:${col}"></i></div></a>`; };
        const ob = st.mode === 'ABIERTA' ? oblig(t, r) : [];
        const STL = { NO: ['No disponible', '#94A3B8', '#334155', '#E2E8F0'], PEN: ['Pendiente', '#C2410C', '#7C2D12', '#FFEDD5'], OBL: ['Obligatorio', '#B91C1C', '#7F1D1D', '#FEE2E2'], OK: ['Con decisiones', '#15803D', '#14532D', '#DCFCE7'], CER: ['Cerrado', '#64748B', '#334155', '#E2E8F0'] };
        const decsH = DEC.map(b => { const e = st.mode === 'ABIERTA' ? estado(t, r, b) : 'CER'; const [lb, dot, fg, bg] = STL[e]; return `<a class="dec" href="#${b}" data-v="${b}"><span style="width:10px;height:10px;border-radius:50%;background:${dot}"></span>${BLOQ.find(x => x[0] === b)[1]}<span class="st" style="color:${fg};background:${bg}">${lb}</span></a>`; }).join('');
        const d1 = dec(t, 1);
        m.innerHTML = `
  ${blocked ? `<div class="banner" role="alert"><div><b>La ronda ${S.ronda} ya está abierta. Termina de ver la carrera para acceder.</b><br>Ver el tramo completo es obligatorio: no se puede adelantar ni saltar. Si lo interrumpes, continuará donde lo dejaste. Los resultados se mostrarán al terminar.</div><button class="btn live" data-go="race" type="button">Ir a la carrera</button></div>` : ''}
  ${st.mode === 'EMISION' && !blocked ? `<div class="banner" role="status" style="background:#FFF7ED;border-color:#F5A623;color:#7C2D12"><div><b>La carrera está disponible.</b> Mírala completa para ver tus resultados.</div><button class="btn live" data-go="race" type="button">Ir a la carrera</button></div>` : ''}
  <section class="hero" aria-label="Estado de la ronda">${GB('1')}<div style="flex:1 1 260px"><div class="k">RONDA ${r} DE 12 · ${st.mode === 'EMISION' ? 'RONDA CERRADA · CARRERA EN EMISIÓN' : c.k}</div><h1>${esc(titulo)}</h1><div class="s">${esc(sub)}</div></div><div class="clock">${clock}</div><span class="pill" style="background:${pillM[1]};color:${pillM[2]}">${pillM[0]}</span></section>
  ${st.mode === 'FIN' ? finalH() : ''}
  ${r === 1 && st.mode === 'ABIERTA' && !isStaff ? `<div class="card"><h2>Bienvenida</h2><p style="margin:0 0 10px">Recibís la escudería ya constituida: ${eur(S.cfg.tesoreria_inicial)} de tesorería, coche base y equipo mínimo. Lo primero es ponerle nombre.</p><label class="f" style="max-width:420px">Nombre de la escudería (obligatorio)<input id="iName" value="${esc(d1.nombre)}" maxlength="30" placeholder="Por ejemplo, Escudería Tramuntana"></label></div>` : ''}
  <section class="grid" aria-label="Resumen">${GB('2')}${tiles.map(([a, b, s, cl, lk]) => `<a class="tile" href="#${lk}" data-v="${lk}" ${a === 'Tesorería' ? 'data-info="G"' : a === 'Resultado última ronda' ? 'data-info="H"' : ''}><span>${a}</span><b class="${cl}">${b}</b><small>${esc(s)}</small></a>`).join('')}</section>
  <section class="card" aria-label="Índices de gestión">${GB('3')}<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px"><h2>Índices de gestión</h2><span class="note">${keyIdx.length ? 'Resaltados: los índices que más pesan en este tramo' : 'Este tramo usa los pesos estándar'}</span></div>
    <h3 style="font-size:14px;margin:6px 0">Índices de rendimiento <span class="note" style="font-weight:400">· entran en el cálculo de la carrera</span></h3><div class="bars">${IDX.map(barH).join('')}</div>
    <h3 style="font-size:14px;margin:12px 0 6px">Índices de empresa <span class="note" style="font-weight:400">· patrocinadores, nota y estrategia</span></h3><div class="bars">${IDXE.map(barH).join('')}</div></section>
  <div class="row2">
    <section class="card" aria-label="Notificaciones urgentes">${GB('4')}<div style="display:flex;justify-content:space-between"><h2>Notificaciones</h2><a href="#notis" data-v="notis">Ver todas (${unread})</a></div><div class="notis">${allNotis.filter(n => !n.leida || n.pendiente).slice().reverse().map(notiH).join('') || '<p class="note">No tienes notificaciones urgentes.</p>'}</div></section>
    <section class="card" aria-label="Próxima carrera">${GB('5')}<h2>${st.mode === 'EMISION' ? 'Carrera en emisión' : car ? 'Próxima carrera' : 'Esta ronda'}</h2>${car ? `<div style="display:flex;gap:12px;align-items:center">${car.logo ? `<img src="${car.logo}" alt="Logo de ${esc(car.nombre)}" style="width:96px;height:96px;object-fit:cover;border-radius:10px;border:1px solid #EEF1F5">` : ''}<div><b class="sc" style="font-size:21px">${esc(car.nombre)}</b><div class="note">${CAL[r].race === 'TEST' ? 'Sin puntos' : `Carrera ${['PROMETEO', 'QUANTUM', 'MARE'].indexOf(CAL[r].race) + 1} · Tramo ${c.tr + 1} de ${car.tramos.length} · Horas ${tr.h0} a ${tr.h1}`}</div></div></div>
      <div class="grid" style="margin-top:10px"><div class="box" style="background:#F3F5F8"><span class="note">Previsión</span><br><b>${tr.lluvia >= 20 ? 'Posible lluvia' : 'Seco'}, ${tr.tmin} a ${tr.tmax} °C · lluvia ${tr.lluvia} %</b></div><div class="box" style="background:#F3F5F8"><span class="note">Índice que más pesa</span><br><b>${keyIdx.length ? keyIdx.map(k => IDX.find(x => x[0] === k)[1]).join(' y ') : 'Ninguno (pesos estándar)'}</b></div></div>
      <p class="box" style="background:#EEF0FF;color:#3730A3;font-weight:600;margin:10px 0 0">Reto de gestión: ${esc(car.reto)}</p>` : `<p style="margin:0">${esc(c.s)}</p>`}
      ${lastRace && !blocked ? `<p style="margin:12px 0 0"><button class="btn" data-replay="${lastRace}" type="button">Ver la repetición: ${esc(raceOf(lastRace).nombre)}${CAL[lastRace].race === 'TEST' ? '' : ', tramo ' + (CAL[lastRace].tr + 1)}</button></p>` : ''}</section>
  </div>
  <section class="card" aria-label="Estado de las decisiones">${GB('6')}<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px"><h2>Estado de las decisiones</h2><span class="note">${st.mode === 'ABIERTA' ? (ob.length ? ob.length + ' obligatorias pendientes' : 'Sin obligatorias pendientes') : 'Ronda cerrada · solo consulta'}</span></div><div class="decs">${decsH}</div></section>
  <p class="note">Prototipo funcional · Inicio e Información integrados. Los departamentos restantes usan los formularios y reglas de prueba del cliente. Los datos se guardan solo en este navegador.</p>`;
        const iN = $('#iName');
        if (iN)
            iN.addEventListener('change', () => { d1.nombre = iN.value.trim().slice(0, 30); mark(t, 1, 'inicio'); save(); render(); });
    }
    function notisVisibles(t) { const st = teamState(t); const keys = Object.keys(t.pub).map(Number).filter(k => k < st.r || st.mode === 'FIN'); return keys.flatMap(k => (t.pub[k].notis || []).map((n, i) => { n.uid = 'r' + k + '-' + i; return n; })).concat((t.avisos || []).map((n, i) => { n.uid = 'aviso-' + i; return n; })); }
    function renderNotis(t) {
        const all = notisVisibles(t).slice().reverse();
        const m = $('#main');
        m.innerHTML = '<section class="card"><h2>Centro de notificaciones</h2><div class="form"><label class="f">Tipo<select id="notTipo"><option value="">Todos</option>' + [...new Set(all.map(n => n.tipo))].map(x => `<option>${esc(x)}</option>`).join('') + '</select></label><label class="f">Ronda<select id="notR"><option value="">Todas</option>' + [...new Set(all.map(n => n.r))].sort((a, b) => a - b).map(x => `<option>${x}</option>`).join('') + '</select></label></div><div class="notis" id="listaNotis" style="max-height:none;margin-top:12px"></div></section>';
        const mostrar = () => { $('#listaNotis').innerHTML = all.filter(n => (!$('#notTipo').value || n.tipo === $('#notTipo').value) && (!$('#notR').value || String(n.r) === $('#notR').value)).map(notiH).join('') || '<p class="note">No hay notificaciones.</p>'; };
        $('#notTipo').onchange = mostrar;
        $('#notR').onchange = mostrar;
        mostrar();
    }
    function notiH(n) { const col = { SANCION: '#B91C1C', ALERTA: '#A14A0B', RESPUESTA: '#0E7490', NOVEDAD: '#4A5768', CARRERA: '#B91C1C', PROFESORADO: '#5B3DF5' }[n.tipo] || '#4A5768'; return `<div class="noti ${n.leida ? 'is-read' : ''}"><span class="tag" style="background:${col}">${n.tipo}</span><div><b>${esc(n.t)}</b><small>${esc((BLOQ.find(x => x[0] === n.b) || ['', ''])[1])} · Ronda ${n.r} · ${n.leida ? 'Leído' : n.p === 1 ? 'Urgente' : n.p === 2 ? 'Importante' : 'Informativo'}</small></div>${n.uid ? `<button class="btn" data-noti="${esc(n.uid)}">${n.leida ? 'Ver' : 'Abrir'}</button>` : ''}</div>`; }
    function mark(t, r, b) { t.touch[r] = t.touch[r] || {}; t.touch[r][b] = true; }
    function finalH() { const g = S.res[12] && S.res[12].gen || []; return `<div class="card"><h2>Clasificación deportiva final</h2><div class="scroll"><table><thead><tr><th>Pos.</th><th>Escudería</th><th class="n">Puntos</th></tr></thead><tbody>${g.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(nameOf(x.id))}</td><td class="n">${x.pts}</td></tr>`).join('')}</tbody></table></div><p class="note">La clasificación final del simulador (40 % empresarial, 40 % estratégica, 20 % deportiva) se publica tras evaluar las memorias.</p></div>`; }
    // ---------- bloques (formularios simplificados) ----------
    const SEL = (k, l, opts, d, dis) => `<label class="f">${l}<select data-k="${k}" ${dis}>${opts.map(([v, t]) => `<option value="${v}" ${d[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
    const NUM = (k, l, d, dis, step = 500) => `<label class="f">${l}<input type="number" min="0" step="${step}" data-k="${k}" data-n="1" value="${esc(d[k])}" ${dis}></label>`;
    const CHK = (k, l, d, dis) => `<label class="c"><input type="checkbox" data-k="${k}" ${d[k] ? 'checked' : ''} ${dis}>${l}</label>`;
    const TXT = (k, l, d, dis) => `<label class="f" style="grid-column:1/-1">${l}<textarea rows="5" data-k="${k}" ${dis}>${esc(d[k])}</textarea></label>`;
    function renderBlock(t, st, b) {
        const m = $('#main');
        const r = st.r;
        const name = (BLOQ.find(x => x[0] === b) || ['', b])[1];
        const pb = pubVisible(t);
        if (b === 'informacion')
            return renderInfo(t, st);
        if (b === 'clasificaciones') {
            const k = st.mode === 'FIN' ? 12 : st.r - 1;
            const g = k > 0 ? S.res[k]?.gen : null;
            const tab = S.rankTab || 'deportiva';
            const tabs = [['deportiva', 'Deportiva'], ['empresa', 'Empresarial'], ['estrategia', 'Estratégica'], ['final', 'Final']];
            const teams = S.teams.map(x => ({ t: x, p: x.pub[k] || x.pub[0] }));
            let body = '';
            if (tab === 'deportiva')
                body = g ? `<div class="scroll"><table><thead><tr><th>Pos.</th><th>Escudería</th><th>Puntos</th></tr></thead><tbody>${g.map((x, i) => `<tr ${x.id === t.id ? 'style="font-weight:700;background:#FFF7E6"' : ''}><td>${i + 1}</td><td>${esc(nameOf(x.id))}</td><td>${x.pts}</td></tr>`).join('')}</tbody></table></div>` : '<p class="note">Todavía no hay resultados deportivos publicados.</p>';
            if (tab === 'empresa')
                body = '<p class="note">Comparación de indicadores económicos. Orden provisional por resultado acumulado, pendiente de la ponderación empresarial definitiva.</p><div class="scroll"><table><thead><tr><th>Pos.</th><th>Escudería</th><th>Beneficio acumulado</th><th>ROA</th><th>Solvencia</th><th>Tesorería</th><th>Marca</th></tr></thead><tbody>' + teams.sort((a, b) => b.p.acum - a.p.acum).map(({ t, p }, i) => `<tr><td>${i + 1}</td><td>${esc(tname(t))}</td><td>${eur(p.acum)}</td><td>${n1(ratios(p).roa)}</td><td>${n2(ratios(p).solv)}</td><td>${eur(p.tes)}</td><td>${p.idx.marca}</td></tr>`).join('') + '</tbody></table></div>';
            if (tab === 'estrategia')
                body = '<p class="note">Comparación provisional por coherencia estratégica. La evaluación del plan, de los objetivos y de la memoria final todavía necesita las reglas del cliente.</p><div class="scroll"><table><thead><tr><th>Pos.</th><th>Escudería</th><th>Coherencia</th><th>Valoración de gestión</th><th>Objetivo ROA</th></tr></thead><tbody>' + teams.sort((a, b) => b.p.idx.coh - a.p.idx.coh).map(({ t, p }, i) => `<tr><td>${i + 1}</td><td>${esc(tname(t))}</td><td>${p.idx.coh}/100</td><td>${p.valAcum ?? '—'}</td><td>${esc((t.dec[k] || {}).roa || '—')}</td></tr>`).join('') + '</tbody></table></div>';
            if (tab === 'final')
                body = '<div class="grid"><div class="tile"><span>Resultado empresarial</span><b>40 %</b></div><div class="tile"><span>Dirección estratégica</span><b>40 %</b></div><div class="tile"><span>Resultado deportivo</span><b>20 %</b></div></div><p>El ganador final depende de estas tres notas. Las fórmulas completas de la valoración empresarial y estratégica, incluida la corrección de las memorias, todavía no están definidas en la documentación entregada.</p><p class="note">No se genera una nota final inventada. Los resultados deportivos y de gestión se calculan y se pueden consultar en sus apartados.</p>';
            m.innerHTML = `<section class="card"><h2>Clasificaciones y resultados</h2><div class="tabs">${tabs.map(([v, n]) => `<button data-ranking="${v}" class="${v === tab ? 'on' : ''}">${n}</button>`).join('')}</div></section><section class="card"><h2>${tabs.find(x => x[0] === tab)[1]}</h2>${body}</section><section class="card"><h2>Mi valoración por ronda</h2><div class="scroll"><table><thead><tr><th>Ronda</th><th>Gestión</th><th>Coherencia</th><th>Resultado</th><th>Puntos</th></tr></thead><tbody>${visRounds(t, st).map(n => { const p = t.pub[n]; return `<tr><td>${n}</td><td>${p.val}</td><td>${p.idx.coh}</td><td>${eur(p.res)}</td><td>${p.pts}</td></tr>`; }).join('')}</tbody></table></div></section>`;
            m.querySelectorAll('[data-ranking]').forEach(b => b.onclick = () => { S.rankTab = b.dataset.ranking; save(); render(); });
            return;
        }
        const dv = disp(r, b);
        const open = st.mode === 'ABIERTA' && dv === 'D' && !isStaff;
        const dis = open ? '' : 'disabled';
        const d = dec(t, r);
        let f = '';
        if (b === 'mercados')
            f = CHK('estudio', 'Comprar el estudio del mercado de patrocinio (3.000 €)', d, dis);
        if (b === 'estrategia')
            f = SEL('estrategia', 'Estrategia declarada', [['', '— Elige —'], ['COSTES', 'Liderazgo en costes'], ['DIFERENCIACION', 'Diferenciación'], ['ENFOQUE', 'Enfoque (sostenible)'], ['DIVERSIFICACION', 'Diversificación'], ['ALIANZAS', 'Alianzas']], d, CAL[r].tipo === 'TRA1' || r <= 2 || CAL[r].tipo === 'JUN' ? dis : 'disabled') + NUM('roa', 'Objetivo de rentabilidad (ROA, %)', d, dis, 1) + (CAL[r].tipo === 'JUN' ? SEL('junta', 'Junta: decisión sobre la estrategia', [['', '— Elige —'], ['MANTENER', 'Mantener la estrategia'], ['CAMBIAR', 'Cambiar la estrategia (tiene coste)']], d, dis) : '') + (CAL[r].tipo === 'CIE' ? TXT('memoria', 'Memoria estratégica', d, dis) : '');
        if (b === 'finanzas')
            f = NUM('idi', 'Presupuesto I+D (€ por ronda)', d, dis) + NUM('rrhh', 'Presupuesto Recursos humanos', d, dis) + NUM('compras', 'Presupuesto Compras y operaciones', d, dis) + NUM('ventas', 'Presupuesto Ventas de la marca', d, dis) + NUM('rscp', 'Presupuesto RSC', d, dis) + NUM('prestamo', 'Préstamo solicitado en esta ronda', d, dis, 5000) + CHK('aprobado', 'Apruebo el presupuesto de esta carrera', d, dis);
        if (b === 'ventas')
            f = SEL('precio', 'Precio de los espacios de patrocinio', [['BAJO', 'Bajo (más patrocinadores, menos ingreso)'], ['MEDIO', 'Medio'], ['ALTO', 'Alto (más ingreso, resta marca)']], d, dis) + CHK('hospitality', 'Ofrecer hospitality en la carrera (+4.000 € de ingreso, −1.500 € de coste)', d, dis);
        if (b === 'compras')
            f = SEL('proveedor', 'Proveedor de piezas', [['ECONOMICO', 'Económico (2.000 €, más averías)'], ['ESTANDAR', 'Estándar (4.000 €)'], ['PREMIUM', 'Premium (7.000 €, más fiable)']], d, dis) + SEL('stock', 'Stock de recambios', [['BAJO', 'Bajo'], ['MEDIO', 'Medio'], ['ALTO', 'Alto']], d, dis);
        if (b === 'idi')
            f = SEL('proyecto', 'Proyecto de I+D', [['NINGUNO', 'Ninguno'], ['AERO', 'Aerodinámica'], ['HIBRIDO', 'Sistema híbrido'], ['TELEMETRIA', 'Telemetría']], d, dis) + '<p class="note" style="grid-column:1/-1">El proyecto suma al índice tecnológico si el presupuesto de I+D es de 6.000 € o más.</p>';
        if (b === 'rrhh')
            f = SEL('jefe', 'Jefe de equipo deportivo', [['', '— Elige —'], ...Object.entries(JEFES).map(([k, v]) => [k, `${v.n} (calidad ${v.q}, ${eur(v.sal)} por ronda)`])], d, r === 1 || CAL[r].tipo === 'JUN' ? dis : 'disabled') + CHK('formacion', 'Formación de la plantilla (2.000 €)', d, dis) + NUM('relevo', 'Plan de relevos: turno máximo por piloto (horas)', d, dis, 1);
        if (b === 'tiempo')
            f = NUM('horas', 'Horas de preparación de la carrera (% de las horas de ingeniería)', d, dis, 5);
        if (b === 'rsc')
            f = SEL('programa', 'Programa de RSC', [['NINGUNO', 'Ninguno'], ['BASICO', 'Básico (1.500 €)'], ['AVANZADO', 'Avanzado (4.000 €)']], d, dis) + (CAL[r].tipo === 'CIE' ? TXT('memoria_sost', 'Memoria de sostenibilidad', d, dis) : '');
        if (b === 'carrera')
            f = `<p class="note" style="grid-column:1/-1">Plan de carrera del tramo. Durante la carrera no decides tú: el jefe de equipo deportivo lo aplica y reacciona según su perfil, tu plan y la autonomía que le des.</p>` + SEL('riesgo', 'Nivel de riesgo base', [['CONSERVADOR', 'Conservador'], ['EQUILIBRADO', 'Equilibrado'], ['AGRESIVO', 'Agresivo']], d, dis) + SEL('autonomia', 'Autonomía del jefe de equipo', [['BAJA', 'Baja: sigue el plan'], ['MEDIA', 'Media'], ['ALTA', 'Alta: lo adapta libremente']], d, dis) + SEL('neumaticos', 'Estrategia de neumáticos', [['DURACION', 'Duración'], ['EQUILIBRIO', 'Equilibrio'], ['RENDIMIENTO', 'Rendimiento']], d, dis) + NUM('paradas', 'Paradas previstas cada 6 horas', d, dis, 1) + CHK('urgentes', 'Autorizo compras urgentes', d, dis) + NUM('limite', 'Límite de compras urgentes (€)', d, dis) + SEL('prioridad', 'Prioridad ante una crisis', [['TERMINAR', 'Terminar'], ['MANTENER', 'Mantener la posición'], ['ATACAR', 'Atacar']], d, dis);
        m.innerHTML = `<div class="card"><h2>${esc(name)}</h2><p class="note">${open ? 'Las decisiones se guardan automáticamente.' : dv === 'N' ? 'Este bloque no está disponible en este tipo de ronda.' : 'Solo consulta en esta ronda.'}</p><form class="form" id="frm">${f}</form><p class="note" style="margin-top:12px">Bloque simplificado para la prueba del bloque 0.</p></div>`;
        const frm = $('#frm');
        frm.addEventListener('submit', e => e.preventDefault());
        frm.addEventListener('change', e => { const el = e.target; const k = el.dataset.k; if (!k)
            return; d[k] = el.type === 'checkbox' ? el.checked : (el.dataset.n ? Math.max(0, Number(el.value) || 0) : el.value); mark(t, r, b); save(); render(); });
    }
    // ---------- bloque 1: Información ----------
    const GB = x => S.guide === false ? '' : `<span class="gb" aria-hidden="true">${x}</span>`;
    const INFO_TABS = [['A', 'Resumen de la ronda', '1.1'], ['B', 'Respuestas', '1.1'], ['C', 'Informe de carrera', '1.1'], ['D', 'Informe de análisis', '1.1'], ['E', 'Próxima carrera', '1.1'], ['F', 'Calendario', '1.1'], ['G', 'Balance de situación', '1.2'], ['H', 'Pérdidas y ganancias', '1.2'], ['I', 'Flujos de efectivo', '1.2'], ['J', 'Ratios', '1.2'], ['K', 'Gráficos de evolución', '1.2'], ['L', 'Libro diario', '1.2'], ['M', 'Impuestos', '1.2']];
    const INFO_GRUPOS = [{ id: 'ronda', n: 'Mi ronda', d: 'Qué ha pasado y qué te recomendamos', tabs: ['A', 'B', 'D'], c: '#0E7490', bg: '#E0F2F7', g: '1.1' }, { id: 'carrera', n: 'Carreras', d: 'Tu última carrera, la próxima y el calendario', tabs: ['C', 'E', 'F'], c: '#A14A0B', bg: '#FBEBDD', g: '1.1' }, { id: 'cuentas', n: 'Cuentas', d: 'Balance, resultados, tesorería y libro diario', tabs: ['G', 'H', 'I', 'L'], c: '#15803D', bg: '#E3F3E6', g: '1.2' }, { id: 'analisis', n: 'Análisis financiero', d: 'Ratios, gráficos e impuestos', tabs: ['J', 'K', 'M'], c: '#5B3DF5', bg: '#ECE9FE', g: '1.2' }];
    function visRounds(t, st) { return Object.keys(t.pub).map(Number).filter(k => k > 0 && (k < st.r || st.mode === 'FIN') && (!isRace(k) || (t.vis[k] && t.vis[k].done))).sort((a, b) => a - b); }
    function ledger(p) { return p.L || L0(p.tes); }
    const hpA = L => (L.ivaSop || 0) + (L.hpIvaDeu || 0) + (L.pagosCta || 0) + (L.hacDeu || 0), hpP = L => (L.ivaRep || 0) + (L.hpIvaAcr || 0) + (L.hac || 0);
    function ratios(p) {
        const L = ledger(p);
        const inm = L.coche + L.equip + L.soft - L.amAc;
        const ac = L.exist + L.cli + hpA(L) + L.tes;
        const at = inm + ac;
        const cp = Math.min(L.prest, L.prest / 3) + L.prov + hpP(L);
        const pex = L.prest + L.prov + hpP(L);
        const pn = L.capital + L.resAcum;
        const y = p.pyg;
        const fijos = y ? y.personal + y.otros.suministros : 12000;
        return { liq: cp ? ac / cp : null, tesi: cp ? L.tes / cp : null, solv: pex ? at / pex : null, endeu: pn ? pex / pn : null, roa: y ? y.resExp / at * 100 : null, roe: y ? y.res / pn * 100 : null, margen: y && y.cifra ? y.resExp / y.cifra * 100 : null, cob: L.tes / fijos, at, ac, cp, pex, pn, inm };
    }
    const SEM = { liq: [1.5, 1], tesi: [.3, .1], solv: [1.5, 1.2], endeu: [1, 2, 'inv'], roa: [5, 0], roe: [8, 0], margen: [10, 0], cob: [4, 2] };
    function sem(k, v) { if (v == null || !isFinite(v))
        return ['—', '#94A3B8']; const sc = (S.cfg.semaforo || {})[k] || SEM[k]; const g = sc[0], y = sc[1], inv = SEM[k][2]; const ok = inv ? v < g : v >= g, mid = inv ? v <= y : v >= y; return ok ? ['Bien', '#15803D'] : mid ? ['Atención', '#B45309'] : ['Mal', '#B91C1C']; }
    const n2 = v => v == null || !isFinite(v) ? '—' : v.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const n1 = v => v == null || !isFinite(v) ? '—' : v.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' %';
    function chartLine(series, labels, opts = {}) {
        const W = 640, H = 230, pl = 58, pr = 14, pt = 14, pb = 30;
        const all = series.flatMap(s => s.v).filter(v => v != null);
        if (!all.length)
            return '<p class="note">Todavía no hay datos suficientes.</p>';
        let mn = Math.min(0, ...all, opts.ref ?? 0), mx = Math.max(...all, opts.ref ?? 0);
        if (mx === mn)
            mx = mn + 1;
        const X = i => pl + (labels.length < 2 ? 0 : (W - pl - pr) * i / (labels.length - 1)), Y = v => pt + (H - pt - pb) * (1 - (v - mn) / (mx - mn));
        const ticks = [mn, (mn + mx) / 2, mx];
        const fmt = opts.fmt || (v => Math.round(v).toLocaleString('es-ES'));
        return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.title || 'Gráfico')}" style="width:100%;height:auto">${ticks.map(v => `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E2E8F0"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#4A5768">${fmt(v)}</text>`).join('')}
  ${opts.ref != null ? `<line x1="${pl}" x2="${W - pr}" y1="${Y(opts.ref)}" y2="${Y(opts.ref)}" stroke="#B91C1C" stroke-dasharray="5 4"/><text x="${W - pr}" y="${Y(opts.ref) - 5}" text-anchor="end" font-size="11" fill="#B91C1C">${esc(opts.refLabel || '')}</text>` : ''}
  ${labels.map((l, i) => `<text x="${X(i)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#4A5768">${l}</text>`).join('')}
  ${series.map(s => `<polyline fill="none" stroke="${s.c}" stroke-width="3" points="${s.v.map((v, i) => v == null ? '' : `${X(i)},${Y(v)}`).join(' ')}"/>${s.v.map((v, i) => v == null ? '' : `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${s.c}"><title>${esc(s.n)} · ${labels[i]}: ${fmt(v)}</title></circle>`).join('')}`).join('')}</svg>
  <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:13px">${series.map(s => `<span><i style="display:inline-block;width:12px;height:3px;background:${s.c};vertical-align:middle;margin-right:5px"></i>${esc(s.n)}</span>`).join('')}</div>`;
    }
    function chartBars(groups, labels, opts = {}) {
        const W = 640, H = 230, pl = 58, pr = 14, pt = 14, pb = 30;
        const all = groups.flatMap(g => g.v);
        if (!all.length)
            return '<p class="note">Todavía no hay datos suficientes.</p>';
        const mx = Math.max(1, ...all);
        const bw = (W - pl - pr) / labels.length;
        const Y = v => pt + (H - pt - pb) * (1 - v / mx);
        return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.title || 'Gráfico')}" style="width:100%;height:auto">${[0, mx / 2, mx].map(v => `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E2E8F0"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#4A5768">${Math.round(v).toLocaleString('es-ES')}</text>`).join('')}
  ${labels.map((l, i) => `<text x="${pl + bw * (i + .5)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#4A5768">${l}</text>` + groups.map((g, k) => { const w = bw * .7 / groups.length, x = pl + bw * i + bw * .15 + w * k; return `<rect x="${x}" y="${Y(g.v[i])}" width="${w - 2}" height="${H - pb - Y(g.v[i])}" fill="${g.c}"><title>${esc(g.n)} · ${l}: ${eur(g.v[i])}</title></rect>`; }).join('')).join('')}</svg>
  <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:13px">${groups.map(g => `<span><i style="display:inline-block;width:12px;height:12px;background:${g.c};vertical-align:middle;margin-right:5px"></i>${esc(g.n)}</span>`).join('')}</div>`;
    }
    function analisis(t, p, k) {
        const I = p.idx;
        const R = ratios(p);
        const names = { tec: 'tecnológico', cap: 'capital humano', cal: 'calidad operativa', marca: 'marca', coh: 'coherencia estratégica', rsc: 'RSC' };
        const arr = Object.keys(names).map(x => [x, I[x]]).sort((a, b) => b[1] - a[1]);
        const fu = [], de = [], re = [];
        arr.filter(x => x[1] >= 58).slice(0, 2).forEach(([x, v]) => fu.push(`Tu índice de ${names[x]} (${v}) está por encima del nivel de partida.`));
        if (R.liq != null && R.liq >= 1.5)
            fu.push(`Buena liquidez: el activo corriente cubre ${n2(R.liq)} veces las deudas a corto plazo.`);
        arr.filter(x => x[1] < 45).slice(-2).forEach(([x, v]) => de.push(`Tu índice de ${names[x]} (${v}) es bajo.`));
        if (R.cob < 4)
            de.push(`Tu tesorería cubre solo ${n2(R.cob)} rondas de gastos fijos.`);
        if (p.res != null && p.res < 0)
            de.push(`La última ronda cerró con pérdidas (${eur(p.res)}).`);
        const nx = k + 1 <= 12 ? k + 1 : 12;
        if (isRace(nx)) {
            const tr = tramoOf(nx);
            tr.clave.forEach(c => { if (I[c] < 55)
                re.push({ t: `En la próxima carrera pesa mucho el índice ${names[c] || c} (${I[c]}): revisa las decisiones que lo mueven.`, b: IDX.concat(IDXE).find(x => x[0] === c)[3] }); });
        }
        if (I.coh < 50)
            re.push({ t: 'Tus decisiones no encajan con la estrategia declarada: revísalas en Dirección y estrategia.', b: 'estrategia' });
        if (R.cob < 3)
            re.push({ t: 'Valora pedir financiación o reducir gastos para no quedarte sin tesorería.', b: 'finanzas' });
        if (nx === 8 || nx === 9)
            re.push({ t: 'Antes de la final revisa el turno máximo de tus pilotos: en la larga noche del Mare Nostrum el cansancio decide la carrera.', b: 'rrhh' });
        return { fu: fu.slice(0, 3), de: de.slice(0, 3), re: re.slice(0, 3) };
    }
    function hojasContables(t, st) {
        const rounds = [0, ...visRounds(t, st)];
        const head = ['Concepto', ...rounds.map(k => k ? 'Ronda ' + k : 'Inicial')];
        const table = (nombre, rows) => ({ nombre, filas: [head, ...rows.map(([n, fn]) => [n, ...rounds.map(k => { try {
                        const x = fn(t.pub[k]);
                        return x == null || !isFinite(x) ? null : x;
                    }
                    catch {
                        return null;
                    } })])] });
        const b = [['218 Coche', p => p.L.coche], ['213 Equipamiento', p => p.L.equip], ['206 Software', p => p.L.soft], ['Amortización acumulada', p => -p.L.amAc], ['Activo no corriente', p => ratios(p).inm], ['310 Existencias', p => p.L.exist], ['430 Clientes', p => p.L.cli], ['472 IVA soportado', p => p.L.ivaSop || 0], ['4700 IVA a compensar', p => p.L.hpIvaDeu || 0], ['473 Pagos a cuenta', p => p.L.pagosCta || 0], ['4709 Impuesto a devolver', p => p.L.hacDeu || 0], ['572 Tesorería', p => p.L.tes], ['Activo corriente', p => ratios(p).ac], ['TOTAL ACTIVO', p => ratios(p).at], ['100 Capital social', p => p.L.capital], ['129 Resultado acumulado', p => p.L.resAcum], ['Patrimonio neto', p => ratios(p).pn], ['170 Deudas largo plazo', p => p.L.prest - Math.min(p.L.prest, p.L.prest / 3)], ['520 Deudas corto plazo', p => Math.min(p.L.prest, p.L.prest / 3)], ['400 Proveedores', p => p.L.prov], ['477 IVA repercutido', p => p.L.ivaRep || 0], ['4750 IVA a ingresar', p => p.L.hpIvaAcr || 0], ['4752 Sociedades a pagar', p => p.L.hac || 0], ['TOTAL PATRIMONIO Y PASIVO', p => ratios(p).pn + ratios(p).pex]];
        const y = [['Patrocinios', 'patro'], ['Hospitality', 'hosp'], ['Merchandising', 'merch'], ['Cifra de negocios', 'cifra'], ['Premios', 'premios'], ['Gastos de personal', 'personal'], ['Compras', 'compras'], ['Variación de existencias', 'varEx'], ['Aprovisionamientos', 'aprov'], ['Otros gastos de explotación', 'otrosT'], ['Amortización', 'amort'], ['Resultado de explotación', 'resExp'], ['Intereses', 'interes'], ['Resultado financiero', 'resFin'], ['Resultado antes de impuestos', 'rai'], ['Impuesto sobre sociedades', 'imp'], ['Resultado del ejercicio', 'res']].map(([n, k]) => [n, p => p.pyg?.[k]]);
        const f = [['Tesorería inicial', 'tesIni'], ['Cobros de explotación', 'cobrosExp'], ['Pagos de explotación', 'pagosExp'], ['IVA pagado', 'pagoIva'], ['Pagos a cuenta', 'pago202'], ['Flujo de explotación', 'exp'], ['Flujo de inversión', 'inv'], ['Préstamos recibidos', 'cobrosFin'], ['Devolución de préstamos', 'pagosFin'], ['Flujo de financiación', 'fin'], ['Variación de tesorería', 'var'], ['Tesorería final', 'tesFin']].map(([n, k]) => [n, p => p.fl?.[k]]);
        const ra = [['Liquidez', 'liq'], ['Tesorería inmediata', 'tesi'], ['Solvencia', 'solv'], ['Endeudamiento', 'endeu'], ['ROA (%)', 'roa'], ['ROE (%)', 'roe'], ['Margen (%)', 'margen'], ['Cobertura', 'cob']].map(([n, k]) => [n, p => ratios(p)[k]]);
        return [table('Balance', b), table('Pérdidas y ganancias', y), table('Flujos de efectivo', f), table('Ratios', ra)];
    }
    // ---------- diseño visual de Información: iconos y piezas pequeñas ----------
    const INF_IC = {
        up: '<path d="M12 19V5M5 12l7-7 7 7"/>', down: '<path d="M12 5v14M5 12l7 7 7-7"/>', eq: '<path d="M5 12h14"/>',
        cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
        chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
        star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.2l-5.5 3 1-6.2L3 9.6l6.2-.9z"/>',
        trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M10 17h4"/>',
        flag: '<path d="M5 21V4m0 1h11l-2 4 2 4H5"/>',
        check: '<path d="m5 12 5 5 9-10"/>',
        alert: '<path d="M12 8v5M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
        bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
        moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
        rain: '<path d="M7 16a4 4 0 1 1 .6-7.9A5 5 0 0 1 17 9a3.5 3.5 0 0 1 .5 7zM8 19l-1 2M12 19l-1 2M16 19l-1 2"/>',
        dl: '<path d="M12 4v10m-4-4 4 4 4-4M5 20h14"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
        pin: '<path d="M12 21s7-5.5 7-11a7 7 0 0 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        list: '<path d="M4 6h16M4 12h10M4 18h7"/>',
        doc: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
        radio: '<path d="M5 12a7 7 0 0 1 14 0M8 12a4 4 0 0 1 8 0M12 12v8"/>',
        wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.2-.6-.6-2.2z"/>'
    };
    const infSvg = (n, s = 20) => `<svg class="inf-i" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${INF_IC[n] || ''}</svg>`;
    // Variación con flecha: v>0 sube (verde), v<0 baja (rojo). inv=true cuando bajar es bueno.
    const infDelta = (v, fmt, inv) => v == null || !isFinite(v) ? '' : `<span class="inf-d ${v === 0 ? 'eq' : (v > 0) !== !!inv ? 'up' : 'dn'}">${infSvg(v === 0 ? 'eq' : v > 0 ? 'up' : 'down', 13)}${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v))}</span>`;
    const infVacio = (txt, ico) => `<div class="inf-empty">${infSvg(ico || 'flag', 34)}<p>${txt}</p></div>`;
    // Acabado visual del bloque Información. No modifica la simulación ni sus datos.
    function infRacingVisual(t, st, k, cur, tab) {
        const root = document.querySelector('#main .inf');
        if (!root)
            return;
        const pts = buildTrack().pts;
        const xs = pts.map(p => p[0]), zs = pts.map(p => p[2]);
        const x0 = Math.min(...xs), z0 = Math.min(...zs);
        const scale = Math.min(148 / (Math.max(...xs) - x0), 72 / (Math.max(...zs) - z0));
        const point = p => [12 + (p[0] - x0) * scale, 10 + (p[2] - z0) * scale];
        const path = pts.filter((_, i) => i % 5 === 0).map((p, i) => (i ? 'L' : 'M') + point(p).map(n => n.toFixed(1)).join(' ')).join(' ') + ' Z';
        const [sx, sy] = point(pts[0]);
        const map = `<svg class="inf-circuit-draw" viewBox="0 0 174 94" role="img" aria-label="Trazado común de la retransmisión del simulador"><path d="${path}" fill="none" stroke="#ffffff30" stroke-width="8" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#f3f6fa" stroke-width="3.4" stroke-linejoin="round"/><circle cx="${sx}" cy="${sy}" r="4.6" fill="#e10600" stroke="#fff" stroke-width="1.7"/></svg>`;
        const fmt = n => Number(n).toLocaleString('es-ES');
        const info = (r, title, weather = false) => {
            const ci = CIRC[CAL[r].race] || {};
            const tr = tramoOf(r);
            const phase = { DIA: 'Día', NOCHE: 'Noche', AMANECER: 'Amanecer' };
            return `<div class="inf-circuit-chip">${map}<div><small>${title}</small><b>${esc(ci.nombre || raceOf(r).nombre)}</b><span>${ci.km ? `${fmt(ci.km)} km · ${ci.curvas} curvas` : ''}</span>${weather && tr ? `<span class="inf-circuit-weather">${infSvg(tr.lluvia >= 20 ? 'rain' : tr.cond === 'NOCHE' ? 'moon' : 'sun', 15)}${phase[tr.cond] || ''} · ${tr.tmin}–${tr.tmax} °C</span><span>${tr.lluvia}% de lluvia prevista</span>` : ''}<small class="inf-circuit-caption">Trazado común del simulador</small></div></div>`;
        };
        const hero = root.querySelector('.inf-top');
        let nr = k && isRace(k) ? k : cur;
        while (nr < CAL.length && !isRace(nr))
            nr++;
        if (hero && nr < CAL.length)
            hero.querySelector('.inf-ttl').insertAdjacentHTML('afterend', info(nr, nr === k ? 'Circuito de la ronda' : 'Próximo circuito'));
        const panel = root.querySelector('.inf-panel');
        const logos = { PROMETEO: 'assets/info-prometeo-dark.webp', QUANTUM: 'assets/info-quantum-dark.webp', MARE: 'assets/info-mare-dark.webp' };
        function darkLogo(element, r) {
            const img = element.querySelector('img.inf-logo');
            const src = logos[CAL[r].race];
            if (img && src)
                img.src = src;
        }
        if (tab === 'C' && k && isRace(k) && S.res[k]?.race) {
            const result = panel.querySelector('.inf-podio');
            if (result) {
                darkLogo(result, k);
                result.insertAdjacentHTML('beforeend', info(k, 'Circuito', true));
                const race = S.res[k].race, lead = Math.max(...Object.values(race.cum)), own = race.cum[t.id] || 0;
                if (lead > 0) {
                    const percent = Math.max(0, Math.min(100, 100 * own / lead));
                    result.querySelector('.inf-big').insertAdjacentHTML('beforeend', `<div class="inf-lap-compare"><div><small>Vueltas acumuladas / líder</small><span>${Math.round(own)} / ${Math.round(lead)}</span></div><div class="inf-lap-bar" role="meter" aria-label="Vueltas respecto al líder" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(percent)}"><i style="width:${percent}%"></i></div></div>`);
                }
            }
        }
        if (tab === 'E') {
            let nx = cur;
            while (nx < CAL.length && !isRace(nx))
                nx++;
            const race = panel.querySelector('.inf-race');
            if (race && nx < CAL.length) {
                darkLogo(race, nx);
                race.insertAdjacentHTML('beforeend', info(nx, 'Circuito'));
            }
        }
    }
    function renderInfo(t, st) {
        const m = $('#main');
        const ks = visRounds(t, st);
        if (S.infoR == null || !ks.includes(S.infoR))
            S.infoR = ks.length ? ks[ks.length - 1] : 0;
        const k = S.infoR;
        const p = k ? t.pub[k] : t.pub[0];
        const tab = S.infoTab || 'A';
        const cur = st.mode === 'FIN' ? 12 : st.r;
        const c = CAL[cur];
        const nuevo = {};
        if (k) {
            if (S.res[k] && S.res[k].race)
                nuevo.C = 1;
            if (finTrim(k) || [3, 8, 12].includes(k))
                nuevo.M = 1;
            if (p.resp && p.resp.length)
                nuevo.B = 1;
        }
        const grp = INFO_GRUPOS.find(g => g.tabs.includes(tab)) || INFO_GRUPOS[0];
        const cardsH = INFO_GRUPOS.map(g => { const nw = g.tabs.filter(x => nuevo[x]).length; return `<button type="button" class="inf-gc g-${g.id} ${g === grp ? 'on' : ''}" data-igrp="${g.id}" aria-pressed="${g === grp}"><span class="inf-gi">${infSvg(({ ronda: 'list', carrera: 'flag', cuentas: 'doc', analisis: 'chart' })[g.id], 22)}</span><span class="inf-gt"><b>${g.n}</b><small>${g.d}</small></span>${nw && g !== grp ? '<span class="inf-new">Nuevo</span>' : ''}</button>`; }).join('');
        const subH = grp.tabs.map(l => { const n = INFO_TABS.find(x => x[0] === l)[1]; return `<button type="button" class="inf-tab ${tab === l ? 'on' : ''}" data-itab="${l}">${S.guide === false ? '' : `<b class="gl">${l}</b>`}${n}${nuevo[l] && tab !== l ? '<i class="nd" aria-label="novedad"></i>' : ''}</button>`; }).join('');
        const L = ledger(p);
        const R = ratios(p);
        let body = '';
        if (tab === 'A') {
            const ob = st.mode === 'ABIERTA' ? oblig(t, cur) : [];
            const prevP = k > 1 ? (t.pub[ks[ks.indexOf(k) - 1]] || t.pub[0]) : t.pub[0];
            const ca = cuentaAtras(cur);
            const que = ({ PRE: 'Planificar la temporada: estrategia, patrocinadores y fichajes', TRA1: 'Decisiones de empresa de esta carrera y plan de carrera del tramo', TRA: 'Reaccionar: plan de carrera del tramo y ajustes', JUN: 'Revisar la estrategia en la junta y mercado de fichajes', PREP: 'Preparar la final: presupuesto, recambios, logística y relevos', CIE: 'Cerrar el ejercicio y entregar las memorias' })[c.tipo];
            const titulo = isRace(cur) ? raceOf(cur).nombre + (CAL[cur].race === 'TEST' ? '' : ' · tramo ' + (CAL[cur].tr + 1)) : c.k;
            const camb = k ? [['cash', 'Tesorería', infDelta(p.tes - prevP.tes, eur)], p.posGen && prevP.posGen ? ['trophy', 'Campeonato', prevP.posGen - p.posGen === 0 ? '<span class="inf-d eq">Mantiene la posición</span>' : infDelta(prevP.posGen - p.posGen, x => x + (x === 1 ? ' puesto' : ' puestos'))] : null, ['star', 'Coherencia estratégica', infDelta(p.idx.coh - prevP.idx.coh, x => x)]].filter(Boolean) : [];
            body = `<div class="inf-a"><div class="inf-now"><span class="inf-pill">Ronda ${cur} de 12</span><h3>${esc(titulo)}</h3><p>${esc(que)}</p><small>${esc(c.k)}</small></div>
      <div class="inf-clock ${ca.cls}">${infSvg('clock', 26)}<span>Plazo de cierre</span><b>${esc(ca.txt)}</b></div>
      <div class="inf-box"><h3 class="inf-h">Decisiones obligatorias</h3>${st.mode !== 'ABIERTA' ? `<p class="inf-okline">${infSvg('check', 18)} Ronda cerrada</p>` : ob.length ? `<ul class="inf-todo">${ob.map(o => `<li><a href="#${o[0]}" data-v="${o[0]}">${infSvg('alert', 18)}<span>${esc(o[1])}</span><em>Ir ›</em></a></li>`).join('')}</ul>` : `<p class="inf-okline">${infSvg('check', 18)} <span class="ok">Todas tomadas</span></p>`}</div>
      <div class="inf-box"><h3 class="inf-h">Cambios de la ronda ${k || '—'}</h3>${k ? `<ul class="inf-chg">${camb.map(([ic, l, d]) => `<li>${infSvg(ic, 18)}<span>${l}</span>${d}</li>`).join('')}</ul>` : '<p class="note">Todavía no hay rondas publicadas.</p>'}</div></div>`;
        }
        if (tab === 'B') {
            const resp = p.resp || [];
            body = resp.length ? `<div class="inf-resp">${resp.map(([a, b]) => `<article class="inf-r"><span class="inf-tag">${esc(a)}</span><p>${esc(b)}</p></article>`).join('')}</div>` : infVacio('Todavía no hay respuestas: se publican al avanzar la ronda 1.', 'radio');
        }
        if (tab === 'C') {
            const R0 = k && S.res[k] && S.res[k].race;
            if (!R0)
                body = infVacio((k ? 'La ronda ' + k + ' no tuvo carrera.' : 'Todavía no se ha disputado ninguna carrera.') + ' El informe aparece en las rondas con carrera, después de ver la emisión completa.', 'flag');
            else {
                const car = raceOf(k);
                const ev = R0.ev.filter(e => e.id === t.id);
                const steps = R0.steps;
                const tr = tramoOf(k);
                const x = (R0.pts || {})[t.id];
                const lead = Math.max(...Object.values(R0.cum));
                const AC = R0.ac || {}, OK = R0.ok || {}, KO = R0.ko || {}, LT = R0.lapsT || {}, PT = R0.posT || {};
                const lapsT = LT[t.id] != null ? LT[t.id] : (R0.cum[t.id] - ((CAL[k].tr > 0 && S.res[k - 1] && S.res[k - 1].race) ? S.res[k - 1].race.cum[t.id] : 0));
                const ab = R0.ab[t.id];
                const pos = R0.pos[t.id];
                body = `<div class="inf-podio ${ab ? 'abn' : pos <= 3 ? 'pos' + pos : ''}">${car.logo ? `<img class="inf-logo" src="${car.logo}" alt="Logo de ${esc(car.nombre)}">` : ''}<div class="inf-big"><small>${esc(car.nombre)}${CAL[k].race === 'TEST' ? '' : ' · tramo ' + (CAL[k].tr + 1)}</small><b>${ab ? 'Abandono' : pos + '.º'}</b><span>Posición en la carrera${PT[t.id] ? ' · ' + PT[t.id] + '.º en el tramo' : ''}</span></div></div>
      <div class="inf-stats"><div class="inf-stat"><small>Vueltas</small><b>${Math.round(lapsT || 0)}</b><span>A ${Math.round(lead - R0.cum[t.id])} vueltas del líder</span></div><div class="inf-stat"><small>Puntos</small><b>${x ? '+' + x.tot : '—'}</b><span>${x ? `${x.ps} por el puesto + ${x.b} de bonificación` : CAL[k].race === 'TEST' ? 'El test no da puntos' : 'Se suman al acabar la carrera'}</span></div><div class="inf-stat"><small>Acierto del jefe de equipo</small><b>${AC[t.id] != null ? Math.round(AC[t.id] * 100) + ' %' : '—'}</b><span>${AC[t.id] != null ? (OK[t.id] || 0) + ' aciertos · ' + (KO[t.id] || 0) + ' fallos' : 'Dato no disponible en esta partida'}</span></div><div class="inf-stat"><small>Costes de la carrera</small><b>${eur((R0.cost || {})[t.id] || 0)}</b><span>Reparaciones y compras urgentes</span></div></div>
      <h3 class="inf-h">Cronología del tramo y decisiones del jefe de equipo deportivo</h3>
      <ol class="inf-tl">${ev.map(e => { const hh = tr.h0 + (tr.h1 - tr.h0) * (e.s + .5) / steps; const tp = e.tipo || (/reacciona bien/.test(e.txt) ? 'ACIERTO' : /no acierta|tardía|Abandono/.test(e.txt) ? 'FALLO' : 'PLAN'); const d = tp === 'ACIERTO' ? '<span class="ok">Acierto del jefe de equipo</span>' : tp === 'FALLO' ? '<span class="bad">Fallo del jefe de equipo</span>' : '<span>Según el plan</span>'; return `<li class="${tp.toLowerCase()}"><time>${Math.floor(hh)}:${String(Math.floor((hh % 1) * 60)).padStart(2, '0')}</time><div><p>${esc(e.txt.replace(/^Radio · /, ''))}</p><small>${d}</small></div></li>`; }).join('') || '<li class="plan"><time>—</time><div><p>Sin incidencias.</p></div></li>'}</ol>
      <p class="note">La probabilidad de acierto depende de la calidad del jefe de equipo, del capital humano, de las horas de preparación y del plan de carrera.</p><button class="inf-btn dark" data-replay="${k}" type="button">${infSvg('radio', 18)}Ver la repetición</button>`;
            }
        }
        if (tab === 'D') {
            const a = analisis(t, p, k);
            const lst = (arr, ic, vacio) => arr.length ? arr.map(x => `<li>${infSvg(ic, 16)}<span>${esc(x)}</span></li>`).join('') : `<li class="none"><span>${vacio}</span></li>`;
            body = `<div class="inf-d3"><section class="inf-col ok"><h3>${infSvg('check', 20)}Puntos fuertes</h3><ul>${lst(a.fu, 'check', 'Todavía sin datos.')}</ul></section><section class="inf-col bad"><h3>${infSvg('alert', 20)}Puntos débiles</h3><ul>${lst(a.de, 'alert', 'Ninguno destacable.')}</ul></section><section class="inf-col rec"><h3>${infSvg('bulb', 20)}Recomendaciones</h3><ul>${a.re.length ? a.re.map(x => `<li>${infSvg('bulb', 16)}<span>${esc(x.t)} <a href="#${x.b}" data-v="${x.b}">Ir al bloque ›</a></span></li>`).join('') : '<li class="none"><span>Sigue con tu plan.</span></li>'}</ul></section></div><p class="note">Las recomendaciones orientan, no dan la decisión hecha.</p>`;
        }
        if (tab === 'E') {
            let nx = cur;
            while (nx <= 12 && !isRace(nx))
                nx++;
            if (nx > 12)
                body = infVacio('No quedan carreras en la temporada.', 'trophy');
            else {
                const code = CAL[nx].race;
                const car = raceOf(nx);
                const ci = CIRC[code] || {};
                const exige = { tec: 'Tecnología', cap: 'Personas (pilotos y equipo)', cal: 'Fiabilidad' };
                const hist = [];
                for (let q = 1; q < cur; q++) {
                    const rr = S.res[q] && S.res[q].race;
                    if (rr && lastTramo(q) && raceOf(q).mult > 0 && t.vis[q] && t.vis[q].done)
                        hist.push(`${raceOf(q).nombre}: ${rr.ab[t.id] ? 'abandono' : rr.pos[t.id] + '.º'}${rr.pts && rr.pts[t.id] ? ' · ' + rr.pts[t.id].tot + ' puntos' : ''}`);
                }
                const winPts = (S.cfg.puntos[0] || 0) * car.mult;
                const nmc = { DIA: 'Día', NOCHE: 'Noche', AMANECER: 'Amanecer' };
                const wx = q => q.lluvia >= 20 ? 'rain' : q.cond === 'NOCHE' ? 'moon' : 'sun';
                body = `<div class="inf-race"><div class="inf-race-top">${car.logo ? `<img class="inf-logo" src="${car.logo}" alt="Logo de ${esc(car.nombre)}">` : `<span class="inf-logo ph">${infSvg('flag', 40)}</span>`}<div><span class="inf-kicker">${code === 'TEST' ? 'Sesión sin puntos' : 'Carrera ' + (['PROMETEO', 'QUANTUM', 'MARE'].indexOf(code) + 1) + ' de 3'}</span><h3>${esc(car.nombre)}</h3><div class="inf-chips"><span>${infSvg('clock', 14)}${car.tramos[car.tramos.length - 1].h1} horas</span><span>${car.tramos.length} ${car.tramos.length > 1 ? 'tramos' : 'tramo'}</span>${ci.km ? `<span>${infSvg('pin', 14)}${ci.km.toLocaleString('es-ES')} km · ${ci.curvas} curvas</span>` : ''}${car.mult > 1 ? '<span class="hot">Puntúa doble</span>' : ''}</div></div></div></div>
      <div class="inf-stats"><div class="inf-stat"><small>Circuito</small><b class="sm">${esc(ci.nombre || '—')}</b><span>${ci.km ? 'Recta principal de ' + ci.recta.toLocaleString('es-ES') + ' km' : ''}</span></div><div class="inf-stat"><small>Puntos en juego</small><b>${code === 'TEST' ? '—' : winPts + ' al ganador'}</b><span>${code === 'TEST' ? 'El test no da puntos' : `+${S.cfg.bonus_tramo} por cada tramo entre los ${S.cfg.bonus_tramo_top} primeros · +${S.cfg.bonus_sin_averias} si terminas sin averías`}</span></div><div class="inf-stat w2"><small>Reto de gestión</small><span class="ink">${esc(car.reto)}</span></div></div>
      <p class="inf-lead">${esc(ci.desc || '')}</p>
      <h3 class="inf-h">Tramos y previsión</h3><div class="inf-legs">${car.tramos.map((q, i) => `<article class="inf-leg ${CAL[nx].tr === i && nx === cur ? 'now' : ''}"><span class="inf-wx w-${wx(q)}">${infSvg(wx(q), 26)}</span><div><b>Tramo ${i + 1}</b><small>Horas ${q.h0} a ${q.h1} · ${nmc[q.cond]}</small><p>${q.tmin} a ${q.tmax} °C · lluvia ${q.lluvia} %</p><p class="ex">${q.clave.length ? 'Exige: ' + q.clave.map(z => exige[z]).join(' y ') : 'Equilibrio entre todas las áreas'}</p></div></article>`).join('')}</div>
      <div class="inf-two"><div class="inf-box"><h3 class="inf-h">Claves de la carrera</h3><ul class="inf-li">${(ci.rasgos || []).map(x => `<li>${infSvg('check', 16)}<span>${esc(x)}</span></li>`).join('')}</ul></div><div class="inf-box"><h3 class="inf-h">Tu temporada hasta ahora</h3><ul class="inf-li">${hist.map(x => `<li>${infSvg('trophy', 16)}<span>${esc(x)}</span></li>`).join('') || '<li><span>Todavía no has terminado ninguna carrera.</span></li>'}</ul></div></div>
      <p class="note">El peso exacto de cada área en el cálculo de la carrera solo lo ve el profesorado.</p>`;
            }
        }
        if (tab === 'F') {
            body = `<div class="inf-cal">${CAL.slice(1).map((c2, i) => {
                const n = i + 1;
                const stt = n < cur || (st.mode === 'FIN') ? 'Pasada' : n === cur ? 'Actual' : 'Futura';
                const pend = isRace(n) && n < S.ronda && !(t.vis[n] && t.vis[n].done);
                const rc = isRace(n);
                const rcar = rc ? raceOf(n) : null;
                return `<div class="inf-cr ${stt.toLowerCase()} ${rc ? 'is-race' : ''}"><span class="n">${n}</span>${rcar && rcar.logo ? `<img src="${rcar.logo}" alt="" loading="lazy">` : `<span class="ph">${infSvg(({ PRE: 'clock', JUN: 'star', PREP: 'wrench', CIE: 'trophy' })[c2.tipo] || 'flag', 22)}</span>`}<div><b>${esc(c2.race ? rcar.nombre + (c2.race === 'TEST' ? '' : ' · T' + (c2.tr + 1)) : c2.t.charAt(0) + c2.t.slice(1).toLowerCase())}</b><small>${trimOf(n)}.º trimestre</small></div><span class="st">${stt}${pend ? ' · emisión pendiente' : ''}</span></div>`;
            }).join('')}</div>`;
        }
        if (tab === 'G') {
            const pv = k ? t.pub[ks[ks.indexOf(k) - 1]] || t.pub[0] : null;
            const L2 = pv ? ledger(pv) : null;
            const R2 = pv ? ratios(pv) : null;
            const row = (cta, lab, v, v2, b) => `<tr ${b ? 'style="font-weight:700;background:#F3F5F8"' : ''}><td class="cta">${S.ctas === false ? '' : esc(cta)}</td><td>${esc(lab)}</td><td class="n">${eur(v)}</td><td class="n">${v2 == null ? '' : eur(v2)}</td></tr>`;
            const cp = x => Math.min(x.prest, x.prest / 3), lp = x => x.prest - cp(x);
            body = `<p class="note">Balance al cierre de la ronda ${k || 0}${k && finTrim(k) ? ' · cierre del ' + trimOf(k) + '.º trimestre' + (k === 12 ? ' y del ejercicio' : '') : ''}. ${S.ctas === false ? '' : 'Los números son las cuentas del PGC de pymes.'}</p><div class="scroll"><table><thead><tr><th>Cuenta</th><th>Partida</th><th class="n">Ronda ${k || 0}</th><th class="n">${pv ? 'Ronda anterior' : ''}</th></tr></thead><tbody>
      ${row('', 'ACTIVO NO CORRIENTE', R.inm, R2 && R2.inm, 1)}${row('206', 'Aplicaciones informáticas (telemetría)', L.soft, L2 && L2.soft)}${row('213', 'Maquinaria y equipamiento de taller', L.equip, L2 && L2.equip)}${row('218', 'Elementos de transporte (coche)', L.coche, L2 && L2.coche)}${row('280/281', 'Amortización acumulada', -L.amAc, L2 && -L2.amAc)}
      ${row('', 'ACTIVO CORRIENTE', R.ac, R2 && R2.ac, 1)}${row('310', 'Existencias (recambios)', L.exist, L2 && L2.exist)}${row('430', 'Clientes (patrocinios pendientes de cobro, IVA incluido)', L.cli, L2 && L2.cli)}${L.ivaSop || (L2 && L2.ivaSop) ? row('472', 'H.P., IVA soportado (trimestre en curso)', L.ivaSop || 0, L2 && (L2.ivaSop || 0)) : ''}${L.hpIvaDeu || (L2 && L2.hpIvaDeu) ? row('4700', 'H.P., deudora por IVA', L.hpIvaDeu || 0, L2 && (L2.hpIvaDeu || 0)) : ''}${L.pagosCta || (L2 && L2.pagosCta) ? row('473', 'H.P., retenciones y pagos a cuenta (modelo 202)', L.pagosCta || 0, L2 && (L2.pagosCta || 0)) : ''}${L.hacDeu || (L2 && L2.hacDeu) ? row('4709', 'H.P., deudora por devolución de impuestos', L.hacDeu || 0, L2 && (L2.hacDeu || 0)) : ''}${row('572', 'Tesorería (bancos)', L.tes, L2 && L2.tes)}
      ${row('', 'TOTAL ACTIVO', R.at, R2 && R2.at, 1)}
      ${row('', 'PATRIMONIO NETO', R.pn, R2 && R2.pn, 1)}${row('100', 'Capital social', L.capital, L2 && L2.capital)}${row('129', 'Resultado del ejercicio', L.resAcum, L2 && L2.resAcum)}
      ${row('', 'PASIVO NO CORRIENTE', lp(L), L2 && lp(L2), 1)}${row('170', 'Deudas a largo plazo con entidades de crédito', lp(L), L2 && lp(L2))}
      ${row('', 'PASIVO CORRIENTE', cp(L) + L.prov + hpP(L), L2 && cp(L2) + L2.prov + hpP(L2), 1)}${row('520', 'Deudas a corto plazo con entidades de crédito', cp(L), L2 && cp(L2))}${row('400', 'Proveedores', L.prov, L2 && L2.prov)}${L.ivaRep || (L2 && L2.ivaRep) ? row('477', 'H.P., IVA repercutido (trimestre en curso)', L.ivaRep || 0, L2 && (L2.ivaRep || 0)) : ''}${row('4750', 'H.P., acreedora por IVA (modelo 303 pendiente de pago)', L.hpIvaAcr || 0, L2 && (L2.hpIvaAcr || 0))}${row('4752', 'H.P., acreedora por impuesto sobre sociedades', L.hac, L2 && L2.hac)}
      ${row('', 'TOTAL PATRIMONIO NETO Y PASIVO', R.pn + R.pex, R2 && R2.pn + R2.pex, 1)}</tbody></table></div><p class="note ${Math.abs(R.at - (R.pn + R.pex)) < 1 ? 'ok' : 'bad'}">${Math.abs(R.at - (R.pn + R.pex)) < 1 ? 'El balance cuadra: activo = patrimonio neto + pasivo.' : 'Aviso: el balance no cuadra.'}</p>`;
        }
        if (tab === 'H') {
            const y = p.pyg;
            if (!y)
                body = '<p class="note">La cuenta de pérdidas y ganancias aparece a partir de la ronda 1 publicada.</p>';
            else {
                const pv = t.pub[ks[ks.indexOf(k) - 1]];
                const y2 = pv && pv.pyg;
                const acc = f => ks.filter(x => x <= k).map(x => t.pub[x].pyg).filter(Boolean).reduce((a, q) => a + f(q), 0);
                const row = (cta, lab, f, b) => { const v = f(y), v2 = y2 ? f(y2) : null; const pc = y.cifra ? v / y.cifra * 100 : null; const hz = v2 ? ((v - v2) / Math.abs(v2)) * 100 : null; return `<tr ${b ? 'style="font-weight:700;background:#F3F5F8"' : ''}><td class="cta">${S.ctas === false ? '' : esc(cta)}</td><td>${esc(lab)}</td><td class="n">${eur(v)}</td><td class="n note">${pc == null ? '' : n1(pc)}</td><td class="n">${v2 == null ? '' : eur(v2)}</td><td class="n ${hz == null ? '' : hz >= 0 ? 'ok' : 'bad'}">${hz == null ? '' : (hz >= 0 ? '+' : '') + n1(hz)}</td><td class="n">${eur(acc(f))}</td></tr>`; };
                body = `<div class="scroll"><table><thead><tr><th>Cuenta</th><th>Partida</th><th class="n">Ronda ${k}</th><th class="n">% s/ ventas</th><th class="n">Ronda anterior</th><th class="n">Variación</th><th class="n">Acumulado</th></tr></thead><tbody>
      ${row('705', 'Patrocinios', q => q.patro)}${row('705', 'Hospitality', q => q.hosp)}${row('700', 'Merchandising', q => q.merch)}${row('', '1. Importe neto de la cifra de negocios', q => q.cifra, 1)}
      ${row('600', 'Compras de recambios', q => -(q.compras ?? q.aprov))}${row('610', 'Variación de existencias', q => q.varEx || 0)}${row('', '4. Aprovisionamientos', q => -q.aprov, 1)}${row('759', '5. Otros ingresos de explotación (premios)', q => q.premios)}
      ${row('640/642/649', '6. Gastos de personal', q => -q.personal)}
      ${row('627', 'Comunicación y publicidad', q => -q.otros.comunicacion)}${row('620', 'Investigación y desarrollo', q => -q.otros.idi)}${row('622', 'Reparaciones de carrera', q => -q.otros.reparaciones)}${row('629', 'RSC y hospitality', q => -(q.otros.rsc + q.otros.hospitality))}${row('623', 'Estudios de mercado', q => -q.otros.estudios)}${row('628', 'Suministros y otros servicios', q => -q.otros.suministros)}${row('', '7. Otros gastos de explotación', q => -q.otrosT, 1)}
      ${row('680/681', '8. Amortización del inmovilizado', q => -q.amort)}${row('', 'A) RESULTADO DE EXPLOTACIÓN', q => q.resExp, 1)}
      ${row('662', '13. Gastos financieros', q => -q.interes)}${row('', 'B) RESULTADO FINANCIERO', q => q.resFin, 1)}${row('', 'C) RESULTADO ANTES DE IMPUESTOS', q => q.rai, 1)}${row('6300', '17. Impuesto sobre beneficios', q => -q.imp)}${row('', 'D) RESULTADO DEL EJERCICIO', q => q.res, 1)}</tbody></table></div><p class="note">Los importes no llevan IVA: el IVA va a las cuentas 472 y 477. El impuesto sobre sociedades (25 %) se calcula en la ronda 12, al cerrar el ejercicio; antes se pagan a cuenta los pagos fraccionados del modelo 202 (pestaña Impuestos). % s/ ventas = análisis vertical; variación = análisis horizontal.</p>`;
            }
        }
        if (tab === 'I') {
            const f = p.fl;
            if (!f)
                body = '<p class="note">El estado de flujos aparece a partir de la ronda 1 publicada.</p>';
            else
                body = `<table><thead><tr><th>Concepto</th><th class="n">Importe</th></tr></thead><tbody><tr><td>Tesorería al inicio de la ronda</td><td class="n">${eur(f.tesIni)}</td></tr>
      <tr style="background:#F3F5F8"><td><b>A. Actividades de explotación</b></td><td class="n"><b>${eur(f.exp)}</b></td></tr><tr><td>Cobros (patrocinios, hospitality y merchandising con IVA, premios)</td><td class="n">${eur(f.cobrosExp)}</td></tr><tr><td>Pagos (personal, proveedores y servicios con IVA, intereses)</td><td class="n">${eur(-f.pagosExp)}</td></tr>${f.pagoIva ? `<tr><td>Pago a Hacienda del IVA del trimestre anterior (modelo 303)</td><td class="n">${eur(-f.pagoIva)}</td></tr>` : ''}${f.pago202 ? `<tr><td>Pago a cuenta del impuesto sobre sociedades (modelo 202)</td><td class="n">${eur(-f.pago202)}</td></tr>` : ''}
      <tr style="background:#F3F5F8"><td><b>B. Actividades de inversión</b></td><td class="n"><b>${eur(f.inv)}</b></td></tr>
      <tr style="background:#F3F5F8"><td><b>C. Actividades de financiación</b></td><td class="n"><b>${eur(f.fin)}</b></td></tr><tr><td>Préstamos recibidos</td><td class="n">${eur(f.cobrosFin)}</td></tr><tr><td>Devolución de préstamos</td><td class="n">${eur(-f.pagosFin)}</td></tr>
      <tr style="font-weight:700"><td>Variación de tesorería (A + B + C)</td><td class="n ${f.var >= 0 ? 'ok' : 'bad'}">${eur(f.var)}</td></tr><tr style="font-weight:700"><td>Tesorería al final de la ronda</td><td class="n ${f.tesFin < 0 ? 'bad' : ''}">${eur(f.tesFin)}</td></tr></tbody></table><p class="note">La tesorería final coincide con la cuenta 572 del balance.</p>`;
        }
        if (tab === 'J') {
            const obj = Number((t.dec[cur] || t.dec[k] || {}).roa) || null;
            const rows = [['liq', 'Liquidez', 'Activo corriente / Pasivo corriente', R.liq, n2], ['tesi', 'Tesorería inmediata', 'Tesorería / Pasivo corriente', R.tesi, n2], ['solv', 'Solvencia', 'Activo total / Pasivo exigible', R.solv, n2], ['endeu', 'Endeudamiento', 'Pasivo exigible / Patrimonio neto', R.endeu, n2], ['roa', 'Rentabilidad económica (ROA)', 'Resultado de explotación / Activo total', R.roa, n1], ['roe', 'Rentabilidad financiera (ROE)', 'Resultado del ejercicio / Patrimonio neto', R.roe, n1], ['margen', 'Margen sobre ventas', 'Resultado de explotación / Cifra de negocios', R.margen, n1], ['cob', 'Cobertura de gastos fijos', 'Tesorería / Gastos fijos por ronda', R.cob, v => n2(v) + ' rondas']];
            const gauge = (kk, v) => { if (v == null || !isFinite(v))
                return 0; const sc = (S.cfg.semaforo || {})[kk] || SEM[kk]; const inv = SEM[kk][2]; const G = inv ? -sc[0] : sc[0], Y = inv ? -sc[1] : sc[1], x = inv ? -v : v; const sp = Math.abs(G - Y) || 1; return Math.max(3, Math.min(97, ((x - (Y - sp)) / (3 * sp)) * 100)); };
            body = `<div class="inf-ratios">${rows.map(([kk, l, f, v, fm]) => { const [s, cl] = sem(kk, v); return `<article class="inf-rt"><header><b>${l}</b><span class="tag" style="background:${cl}">${s}</span></header><div class="inf-val" style="color:${cl}">${fm(v)}</div><div class="inf-gauge" role="img" aria-label="${l}: ${s}"><i class="r"></i><i class="o"></i><i class="g"></i><span class="mk" style="left:${gauge(kk, v)}%;background:${cl}"></span></div><small>${f}</small></article>`; }).join('')}</div><p class="note">ROA: objetivo declarado ${obj ? n1(obj) : '(sin objetivo)'} · real ${n1(R.roa)} (por ronda). Los umbrales del semáforo los configura el administrador.</p>`;
        }
        if (tab === 'K') {
            const ps = ks.map(x => t.pub[x]);
            const lb = ks.map(x => 'R' + x);
            body = ks.length < 2 ? '<p class="note">Los gráficos aparecen cuando hay al menos dos rondas publicadas.</p>' : `<div class="charts"><div><h3 style="font-size:14px">1. Tesorería por ronda</h3>${chartLine([{ n: 'Tesorería', c: '#0B1626', v: ps.map(q => q.tes) }], lb, { ref: S.cfg.tesoreria_minima, refLabel: 'Mínimo de seguridad', title: 'Tesorería' })}</div>
      <div><h3 style="font-size:14px">2. Ingresos y gastos por ronda</h3>${chartBars([{ n: 'Ingresos', c: '#15803D', v: ps.map(q => q.pyg ? q.pyg.cifra + q.pyg.premios : 0) }, { n: 'Gastos', c: '#B91C1C', v: ps.map(q => q.pyg ? q.pyg.personal + q.pyg.aprov + q.pyg.otrosT + q.pyg.amort + q.pyg.interes : 0) }], lb, { title: 'Ingresos y gastos' })}</div>
      <div><h3 style="font-size:14px">3. Resultado acumulado</h3>${chartLine([{ n: 'Resultado acumulado', c: '#A14A0B', v: ps.map(q => ledger(q).resAcum) }], lb, { ref: 0, refLabel: '0', title: 'Resultado acumulado' })}</div>
      <div><h3 style="font-size:14px">4. Liquidez y solvencia</h3>${chartLine([{ n: 'Liquidez', c: '#0E7490', v: ps.map(q => ratios(q).liq) }, { n: 'Solvencia', c: '#5B3DF5', v: ps.map(q => ratios(q).solv) }], lb, { fmt: v => n2(v), title: 'Ratios' })}</div>
      <div><h3 style="font-size:14px">5. Valoración de la gestión</h3>${chartLine([{ n: 'Última ronda', c: '#DB2777', v: ps.map(q => q.val) }, { n: 'Acumulada', c: '#64748B', v: ps.map(q => q.valAcum) }], lb, { title: 'Valoración' })}</div></div>`;
        }
        if (tab === 'L') {
            const D = p.diario;
            if (!D)
                body = '<p class="note">El libro diario aparece a partir de la ronda 1 publicada' + (k ? ' (esta ronda se publicó antes de añadir el libro diario: empieza una partida nueva para verlo)' : '') + '.</p>';
            else {
                let n = 0;
                const tD = D.reduce((a, e) => a + e.ls.reduce((s, x) => s + x[2], 0), 0), tH = D.reduce((a, e) => a + e.ls.reduce((s, x) => s + x[3], 0), 0);
                body = `<p class="note">Asientos de la ronda ${k} (${trimOf(k)}.º trimestre). Los genera el simulador a partir de las decisiones del equipo.</p><div class="scroll"><table><thead><tr><th class="n">Asiento</th><th>Cuenta</th><th>Concepto</th><th class="n">Debe</th><th class="n">Haber</th></tr></thead><tbody>${D.map(e => { n++; return `<tr style="background:#F3F5F8"><td class="n"><b>${n}</b></td><td colspan="4"><b>${esc(e.c)}</b></td></tr>` + e.ls.map(x => `<tr><td></td><td class="cta">${esc(x[0])}</td><td style="${x[3] && !x[2] ? 'padding-left:28px' : ''}">${esc(x[1])}</td><td class="n">${x[2] ? eur(x[2]) : ''}</td><td class="n">${x[3] ? eur(x[3]) : ''}</td></tr>`).join(''); }).join('')}<tr style="font-weight:700"><td></td><td></td><td>Sumas</td><td class="n">${eur(tD)}</td><td class="n">${eur(tH)}</td></tr></tbody></table></div><p class="note ${tD === tH ? 'ok' : 'bad'}">${tD === tH ? 'El diario cuadra: la suma del debe es igual a la del haber.' : 'Aviso: el diario no cuadra.'}</p>`;
            }
        }
        if (tab === 'M') {
            const fx = L.fx;
            if (!fx)
                body = '<p class="note">Los impuestos aparecen a partir de la ronda 1 publicada' + (k ? ' (esta ronda se publicó antes de añadir los impuestos: empieza una partida nueva para verlos)' : '') + '.</p>';
            else {
                const rr = { 1: '1 y 2', 2: '3 y 4', 3: '5 a 7', 4: '8 a 12' };
                const fase = { 1: 'Pretemporada', 2: '6 Horas de Prometeo', 3: '12 Horas Quantum Race y junta', 4: 'Preparación, 24 Horas del Mare Nostrum y cierre' };
                const ivaRow = qq => {
                    const x = fx.iva[qq];
                    const enCurso = trimOf(k) === qq && !x;
                    const est = !x ? (enCurso ? 'Trimestre en curso' : 'Pendiente') : x.res >= 0 ? (x.pagado ? `Pagado en la ronda ${x.pagado}` : x.ultimo ? 'A ingresar en enero (después de la temporada)' : 'Se paga al empezar el trimestre siguiente') : (x.ultimo ? 'A devolver por Hacienda' : 'A compensar en el trimestre siguiente');
                    return `<tr><td><b>${qq}.º T</b><br><span class="note">Rondas ${rr[qq]} · ${fase[qq]}</span></td><td class="n">${x ? eur(x.rep) : enCurso ? eur(L.ivaRep || 0) : ''}</td><td class="n">${x ? eur(x.sop) : enCurso ? eur(L.ivaSop || 0) : ''}</td><td class="n">${x && x.comp ? eur(-x.comp) : ''}</td><td class="n ${x ? (x.res >= 0 ? '' : 'ok') : ''}"><b>${x ? eur(x.res) : ''}</b></td><td>${est}</td></tr>`;
                };
                const pfRow = nn => { const x = fx.p202[nn]; const r0 = { 1: 3, 2: 8, 3: 12 }[nn]; return `<tr><td><b>${['', '1P', '2P', '3P'][nn]}</b></td><td>Ronda ${r0}</td><td>${x ? esc(x.per) : ['', 'Rondas 1 a 2', 'Rondas 1 a 7', 'Rondas 1 a 11'][nn]}</td><td class="n">${x ? eur(x.base) : ''}</td><td class="n">${x ? eur(x.bruto) : ''}</td><td class="n">${x ? eur(-x.prev) : ''}</td><td class="n"><b>${x ? eur(x.imp) : ''}</b></td><td>${x ? 'Pagado' : 'Pendiente'}</td></tr>`; };
                const is = fx.is;
                body = `<p class="note">El simulador presenta todos los modelos de forma automática: el equipo no tiene que hacer nada, pero debe tener en cuenta los pagos en su tesorería. Cada fase de la temporada es un trimestre del año.</p>
      <h3 style="font-size:15px">IVA · modelo 303 (trimestral, tipo ${FCFG('iva_tipo')} %)</h3><div class="scroll"><table><thead><tr><th>Trimestre</th><th class="n">IVA repercutido (477)</th><th class="n">IVA soportado (472)</th><th class="n">Compensación anterior</th><th class="n">Resultado</th><th>Estado</th></tr></thead><tbody>${[1, 2, 3, 4].map(ivaRow).join('')}</tbody></table></div>
      <p class="note">Resultado positivo: a ingresar (cuenta 4750). Negativo: a compensar en el trimestre siguiente o, en el 4.º trimestre, a devolver (cuenta 4700). Los premios de carrera y las nóminas no llevan IVA.</p>
      <h3 style="font-size:15px;margin-top:14px">Impuesto sobre sociedades · pagos fraccionados, modelo 202</h3><div class="scroll"><table><thead><tr><th>Periodo</th><th>Se paga</th><th>Beneficio que se tiene en cuenta</th><th class="n">Base (resultado antes de impuestos)</th><th class="n">${FCFG('pago_fraccionado_tipo')} % de la base</th><th class="n">Pagos anteriores</th><th class="n">A ingresar</th><th>Estado</th></tr></thead><tbody>${[1, 2, 3].map(pfRow).join('')}</tbody></table></div>
      <p class="note">Si el resultado acumulado es negativo o los pagos anteriores ya lo cubren, el pago fraccionado es 0 €. Lo pagado se acumula en la cuenta 473 y se descuenta del impuesto anual.</p>
      <h3 style="font-size:15px;margin-top:14px">Impuesto sobre sociedades · liquidación anual (ronda 12)</h3>${is ? `<table><tbody><tr><th>Base imponible (resultado antes de impuestos del ejercicio)</th><td class="n">${eur(is.base)}</td></tr><tr><th>Cuota íntegra (${is.tipo} %)</th><td class="n">${eur(is.cuota)}</td></tr><tr><th>Pagos fraccionados (modelo 202)</th><td class="n">${eur(-is.pagos)}</td></tr><tr style="font-weight:700"><th>${is.dif >= 0 ? 'Cuota diferencial a ingresar (cuenta 4752)' : 'Cuota diferencial a devolver (cuenta 4709)'}</th><td class="n">${eur(Math.abs(is.dif))}</td></tr></tbody></table><p class="note">El modelo 200 se presentaría en julio del año siguiente: por eso el importe queda en el balance final como deuda con Hacienda (o derecho de cobro).</p>` : '<p class="note">Se calcula al cerrar la ronda 12. Mientras tanto, la pérdida y ganancias muestra el impuesto a 0 €.</p>'}`;
            }
        }
        const sumario = l => `<div class="inf-sum">${l.map(([a, v, cl]) => `<div class="inf-sc ${cl || ''}"><small>${a}</small><b>${eur(v)}</b></div>`).join('')}</div>`;
        if (tab === 'G')
            body = sumario([['Activo total', R.at], ['Patrimonio neto', R.pn], ['Pasivo exigible', R.pex]]) + body;
        if (tab === 'H' && p.pyg) {
            const y = p.pyg;
            body = sumario([['Ingresos', y.cifra + y.premios, 'ok'], ['Gastos', y.personal + y.aprov + y.otrosT + y.amort + y.interes, 'bad'], ['Resultado del ejercicio', y.res, y.res < 0 ? 'bad' : 'ok']]) + body;
        }
        if (tab === 'I' && p.fl) {
            const f = p.fl;
            body = sumario([['Explotación', f.exp, f.exp < 0 ? 'bad' : ''], ['Inversión', f.inv], ['Financiación', f.fin], ['Tesorería final', f.tesFin, f.tesFin < 0 ? 'bad' : 'ok']]) + body;
        }
        const tabName = INFO_TABS.find(x => x[0] === tab);
        const prv = k ? (t.pub[ks[ks.indexOf(k) - 1]] || t.pub[0]) : t.pub[0];
        const NT = S.teams.length + S.bots.length;
        const kpis = [['cash', 'Tesorería', eur(p.tes), k ? infDelta(p.tes - prv.tes, eur) : '<small>Saldo inicial</small>', p.tes < 0 ? 'bad' : ''],
            ['chart', 'Resultado de la ronda', p.res == null ? '—' : eur(p.res), p.res == null ? '<small>Aún sin resultado</small>' : `<small>Acumulado ${eur(p.acum)}</small>`, p.res == null ? '' : p.res < 0 ? 'bad' : 'ok'],
            ['star', 'Valoración de gestión', p.val == null ? '—' : p.val + '<em>/100</em>', p.val == null ? '<small>Aún sin nota</small>' : `<small>Acumulada ${p.valAcum}</small>`, p.val == null ? '' : p.val >= S.cfg.umbral_verde ? 'ok' : p.val < S.cfg.umbral_rojo ? 'bad' : ''],
            ['trophy', 'Campeonato', p.posGen == null ? '—' : p.posGen + '.º<em>de ' + NT + '</em>', p.posGen == null ? '<small>Sin puntos todavía</small>' : `<small>${p.pts} puntos</small>`, '']];
        const track = `<ol class="inf-track" aria-label="Rondas de la temporada">${CAL.slice(1).map((c2, i) => { const n = i + 1; const pubd = ks.includes(n) || n === 0; const rc = isRace(n); const tt = 'Ronda ' + n + (rc ? ' · ' + raceOf(n).nombre : ''); return `<li><button type="button" class="inf-st ${n === k ? 'sel' : ''} ${pubd ? 'pub' : ''} ${n === cur && st.mode !== 'FIN' ? 'now' : ''} ${rc ? 'is-race' : ''}" data-itrk="${n}" ${pubd ? '' : 'disabled'} aria-label="${esc(tt)}" title="${esc(tt)}"><b>${n}</b>${rc ? infSvg('flag', 11) : ''}</button></li>`; }).join('')}</ol>`;
        m.innerHTML = `<div class="inf"><header class="inf-hero">${GB('1')}<div class="inf-top"><div class="inf-ttl"><span class="inf-kicker">Ronda ${cur} de 12 · ${esc(c.k)}</span><h1>Información</h1><p>Solo consulta · datos de la última ronda publicada</p></div>
     <div class="inf-ctrl"><label class="inf-sel"><span>Ronda que quieres ver</span><select id="infoR">${(ks.length ? ks : [0]).map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${x ? 'Ronda ' + x + (isRace(x) ? ' · ' + raceOf(x).nombre.split(' ').slice(-2).join(' ') : '') : 'Balance inicial'}</option>`).join('')}</select></label>
     <div class="inf-btns"><button class="inf-btn" id="bXlsx" type="button">${infSvg('dl', 17)}Exportar Excel</button><button class="inf-btn" id="bDownloadCsv" type="button">${infSvg('dl', 17)}Exportar CSV</button><button class="inf-btn" id="bCsv" type="button">${infSvg('copy', 17)}Copiar datos</button></div></div></div>
     <div class="inf-opts"><label class="inf-sw"><input type="checkbox" id="chG" ${S.guide === false ? '' : 'checked'}><i></i>Mostrar las letras de la guía</label><label class="inf-sw"><input type="checkbox" id="chC" ${S.ctas === false ? '' : 'checked'}><i></i>Mostrar cuentas del PGC</label><span id="csvMsg" class="inf-msg" role="status"></span></div>
     ${track}</header>
   <div class="inf-kpis">${kpis.map(([ic, l, v, sub, cl]) => `<div class="inf-kpi ${cl}"><span class="ic">${infSvg(ic, 20)}</span><small>${l}</small><b>${v}</b>${sub.charAt(0) === '<' ? sub : `<small>${sub}</small>`}</div>`).join('')}</div>
   <section class="inf-nav">${GB('2')}<div class="inf-gcs" role="group" aria-label="Apartados de Información">${cardsH}</div><div class="inf-tabs" role="tablist">${subH}</div></section>
   ${st.mode === 'EMISION' ? `<div class="banner" role="status"><div><b>Termina de ver la carrera para ver los resultados.</b> Se muestran los datos anteriores a la carrera.</div><button class="btn live" data-go="race" type="button">Ir a la carrera</button></div>` : ''}
   <section class="inf-panel inf-t-${tab}">${GB(tab)}<h2><span class="inf-letter">${tab}</span>${esc(tabName[1])}<small>· ${k ? 'datos de la ronda ' + k : 'balance inicial'}</small></h2>${body}</section>
   <p class="note">Bloque 1 del prototipo. Los importes salen de las reglas de prueba del prototipo.</p></div>`;
        infRacingVisual(t, st, k, cur, tab);
        m.querySelectorAll('[data-itrk]').forEach(b => b.onclick = () => { S.infoR = Number(b.dataset.itrk); save(); render(); });
        $('#infoR').onchange = e => { S.infoR = Number(e.target.value); save(); render(); };
        $('#chG').onchange = e => { S.guide = e.target.checked; save(); render(); };
        $('#chC').onchange = e => { S.ctas = e.target.checked; save(); render(); };
        m.querySelectorAll('[data-itab]').forEach(b => b.onclick = () => { S.infoTab = b.dataset.itab; save(); render(); });
        m.querySelectorAll('[data-igrp]').forEach(b => b.onclick = () => { const g = INFO_GRUPOS.find(x => x.id === b.dataset.igrp); if (!g.tabs.includes(S.infoTab || 'A'))
            S.infoTab = g.tabs[0]; save(); render(); });
        $('#bXlsx').onclick = () => descargarXLSX(hojasContables(t, st), 'esimula-rondas-publicadas');
        $('#bDownloadCsv').onclick = () => descargarCSV(hojasContables(t, st), 'esimula-rondas-publicadas');
        $('#bCsv').onclick = () => {
            const head = ['Concepto', ...ks.map(x => 'Ronda ' + x)];
            const line = (n, f) => [n, ...ks.map(x => { try {
                    return Math.round(f(t.pub[x]));
                }
                catch (e) {
                    return '';
                } })];
            const rows = [head, line('Tesorería', q => q.tes), line('Cifra de negocios', q => q.pyg.cifra), line('Premios', q => q.pyg.premios), line('Gastos de personal', q => q.pyg.personal), line('Aprovisionamientos', q => q.pyg.aprov), line('Otros gastos de explotación', q => q.pyg.otrosT), line('Amortización', q => q.pyg.amort), line('Resultado de explotación', q => q.pyg.resExp), line('Resultado del ejercicio', q => q.pyg.res), line('Total activo', q => ratios(q).at), line('Patrimonio neto', q => ratios(q).pn), line('Pasivo exigible', q => ratios(q).pex)];
            const csv = rows.map(r => r.join(';')).join('\n');
            try {
                navigator.clipboard.writeText(csv).then(() => { $('#csvMsg').textContent = 'Copiado. Pégalo en una hoja de cálculo.'; }, () => { $('#csvMsg').textContent = 'No se ha podido copiar.'; });
            }
            catch (e) {
                $('#csvMsg').textContent = 'No se ha podido copiar.';
            }
        };
    }
    // ---------- emisión de la carrera (3D con WebGL) ----------
    const COLS = ['#F5A623', '#38BDF8', '#F472B6', '#A3E635', '#FB923C', '#C084FC', '#2DD4BF', '#FACC15', '#F87171', '#60A5FA', '#4ADE80', '#E879F9', '#FDBA74', '#93C5FD', '#86EFAC', '#FCA5A5', '#D8B4FE', '#67E8F9', '#FDE68A', '#A5B4FC', '#BEF264', '#FBCFE8', '#99F6E4', '#FED7AA'];
    const AUD = { voz: true, amb: true };
    try {
        Object.assign(AUD, JSON.parse(localStorage.getItem('esimula24h_audio2') || '{}'));
    }
    catch (e) { }
    function saveAud() { try {
        localStorage.setItem('esimula24h_audio2', JSON.stringify(AUD));
    }
    catch (e) { } }
    let ttsVoices = [];
    function pickVoice() { try {
        const vs = speechSynthesis.getVoices();
        ttsVoices = vs.filter(v => /^es-ES/i.test(v.lang));
        if (!ttsVoices.length)
            ttsVoices = vs.filter(v => /^es/i.test(v.lang));
    }
    catch (e) { } }
    try {
        pickVoice();
        speechSynthesis.onvoiceschanged = pickVoice;
    }
    catch (e) { }
    let actx = null;
    function ac() { try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended')
            actx.resume();
    }
    catch (e) { } return actx; }
    function burst(dur, gainV, freq) { const a = ac(); if (!a)
        return; try {
        const n = a.createBufferSource(), b = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++)
            d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        n.buffer = b;
        const f = a.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = freq || 1800;
        f.Q.value = .8;
        const g = a.createGain();
        g.gain.value = gainV;
        n.connect(f);
        f.connect(g);
        g.connect(a.destination);
        n.start();
    }
    catch (e) { } }
    function beep() { const a = ac(); if (!a)
        return; try {
        const o = a.createOscillator(), g = a.createGain();
        o.frequency.value = 1250;
        g.gain.setValueAtTime(.08, a.currentTime);
        g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + .12);
        o.connect(g);
        g.connect(a.destination);
        o.start();
        o.stop(a.currentTime + .13);
    }
    catch (e) { } }
    const sayQ = [];
    let speaking = false;
    function say(txt, kind) { if (!AUD.voz || !txt)
        return; if (sayQ.length > 2)
        sayQ.splice(0, sayQ.length - 1); sayQ.push([txt, kind]); if (!speaking)
        nextSay(); }
    function nextSay() {
        const it = sayQ.shift();
        if (!it) {
            speaking = false;
            return;
        }
        speaking = true;
        const [txt, kind] = it;
        const go = () => {
            try {
                const u = new SpeechSynthesisUtterance(txt);
                u.lang = 'es-ES';
                const v = ttsVoices[kind === 'com' ? Math.min(1, ttsVoices.length - 1) : 0];
                if (v)
                    u.voice = v;
                u.rate = kind === 'com' ? 1.15 : 1.02;
                u.pitch = kind === 'com' ? 1.2 : .85;
                u.onend = u.onerror = () => { if (kind !== 'com')
                    burst(.12, .12, 2200); setTimeout(nextSay, 300); };
                speechSynthesis.speak(u);
            }
            catch (e) {
                speaking = false;
            }
        };
        if (kind === 'com')
            go();
        else {
            beep();
            burst(.35, .18, 1800);
            setTimeout(go, 380);
        }
    }
    let eng = null;
    function engine(on) {
        const a = ac();
        try {
            if (on && !eng && a) {
                const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
                o.type = 'sawtooth';
                o2.type = 'square';
                f.type = 'lowpass';
                f.frequency.value = 700;
                g.gain.value = .03;
                o.connect(f);
                o2.connect(f);
                f.connect(g);
                g.connect(a.destination);
                o.start();
                o2.start();
                eng = { o, o2, g, f };
            }
            else if (!on && eng) {
                eng.o.stop();
                eng.o2.stop();
                eng = null;
            }
        }
        catch (e) { }
    }
    let raf = null;
    function stopRace() { document.onvisibilitychange = null; cancelAnimationFrame(raf); raf = null; engine(false); sayQ.length = 0; speaking = false; try {
        speechSynthesis.cancel();
    }
    catch (e) { } }
    // ---- matemáticas 3D ----
    const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] };
    function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; }
    function lookAt(e, c, u) { const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(u, z)), y = V.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]; }
    function mm(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++) {
            let s = 0;
            for (let k = 0; k < 4; k++)
                s += a[k * 4 + r] * b[c * 4 + k];
            o[c * 4 + r] = s;
        } return o; }
    function model(p, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, p[0], p[1], p[2], 1]; }
    const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
    // ---- geometría ----
    function Geo() {
        const P = [], N = [], C = [];
        const tri = (a, b, c, col, al) => { const n = V.norm(V.cross(V.sub(b, a), V.sub(c, a))); [a, b, c].forEach(p => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(col[0], col[1], col[2], al ?? 1); }); };
        const quad = (a, b, c, d, col, al) => { tri(a, b, c, col, al); tri(a, c, d, col, al); };
        const box = (cx, cy, cz, sx, sy, sz, col, al, yaw) => {
            const c = Math.cos(yaw || 0), s = Math.sin(yaw || 0);
            const pt = (x, y, z) => [cx + x * c + z * s, cy + y, cz - x * s + z * c];
            const X = sx / 2, Y = sy / 2, Z = sz / 2;
            const v = [pt(-X, -Y, -Z), pt(X, -Y, -Z), pt(X, Y, -Z), pt(-X, Y, -Z), pt(-X, -Y, Z), pt(X, -Y, Z), pt(X, Y, Z), pt(-X, Y, Z)];
            quad(v[4], v[5], v[6], v[7], col, al);
            quad(v[1], v[0], v[3], v[2], col, al);
            quad(v[5], v[1], v[2], v[6], col, al);
            quad(v[0], v[4], v[7], v[3], col, al);
            quad(v[7], v[6], v[2], v[3], col, al);
            quad(v[0], v[1], v[5], v[4], col, al);
        };
        const cone = (x, z, r, h, y0, col) => { for (let i = 0; i < 7; i++) {
            const a1 = i / 7 * Math.PI * 2, a2 = (i + 1) / 7 * Math.PI * 2;
            tri([x + Math.cos(a1) * r, y0, z + Math.sin(a1) * r], [x, y0 + h, z], [x + Math.cos(a2) * r, y0, z + Math.sin(a2) * r], col);
        } };
        return { P, N, C, tri, quad, box, cone };
    }
    function upload(gl, G) { const b = k => { const x = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, x); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(G[k]), gl.STATIC_DRAW); return x; }; return { p: b('P'), n: b('N'), c: b('C'), count: G.P.length / 3 }; }
    let TRK = null;
    function buildTrack() {
        if (TRK)
            return TRK;
        const cp = [[0, 0], [140, -6], [230, 30], [262, 110], [230, 190], [150, 214], [100, 170], [40, 168], [-30, 226], [-120, 206], [-168, 128], [-150, 52], [-80, 10]];
        const S = 700, pts = [];
        const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return .5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
        for (let i = 0; i < S; i++) {
            const u = i / S * cp.length, k = Math.floor(u), t = u - k;
            const g = j => cp[(k + j + cp.length) % cp.length];
            pts.push([cr(g(-1)[0], g(0)[0], g(1)[0], g(2)[0], t), 0, cr(g(-1)[1], g(0)[1], g(1)[1], g(2)[1], t)]);
        }
        const tan = pts.map((p, i) => V.norm(V.sub(pts[(i + 1) % S], pts[(i - 1 + S) % S])));
        const right = tan.map(t => [t[2], 0, -t[0]]);
        const curv = tan.map((t, i) => { const a = tan[(i + 4) % S], b = tan[(i - 4 + S) % S]; return Math.abs(Math.atan2(V.cross(b, a)[1], V.dot(b, a))); });
        let len = 0;
        for (let i = 0; i < S; i++)
            len += Math.hypot(pts[(i + 1) % S][0] - pts[i][0], pts[(i + 1) % S][2] - pts[i][2]);
        TRK = { S, pts, tan, right, curv, len };
        return TRK;
    }
    function buildWorld(T) {
        const G = Geo();
        const W2 = 7, rnd2 = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
        // césped con franjas
        for (let i = -30; i < 30; i++)
            for (let j = -30; j < 30; j++) {
                const c = (i + j) % 2 ? [.27, .5, .2] : [.31, .56, .23];
                G.quad([i * 20, -.05, j * 20 + 20], [i * 20 + 20, -.05, j * 20 + 20], [i * 20 + 20, -.05, j * 20], [i * 20, -.05, j * 20], c);
            }
        const at = (i, o, y) => V.add(V.add(T.pts[i], V.mul(T.right[i], o)), [0, y || 0, 0]);
        for (let i = 0; i < T.S; i++) {
            const j = (i + 1) % T.S;
            G.quad(at(i, -W2, 0), at(i, W2, 0), at(j, W2, 0), at(j, -W2, 0), i % 2 ? [.3, .31, .33] : [.32, .33, .35]);
            if (i % 6 < 3)
                [[-W2 + .15, -W2 + .45], [W2 - .45, W2 - .15]].forEach(([a, b]) => G.quad(at(i, a, .01), at(i, b, .01), at(j, b, .01), at(j, a, .01), [.92, .92, .9]));
            if (T.curv[i] > .035) {
                const red = Math.floor(i / 2) % 2 ? [.85, .12, .1] : [.95, .95, .95];
                G.quad(at(i, W2, .02), at(i, W2 + 1.6, .02), at(j, W2 + 1.6, .02), at(j, W2, .02), red);
                G.quad(at(i, -W2 - 1.6, .02), at(i, -W2, .02), at(j, -W2, .02), at(j, -W2 - 1.6, .02), red);
                G.quad(at(i, W2 + 1.6, .0), at(i, W2 + 8, .0), at(j, W2 + 8, .0), at(j, W2 + 1.6, .0), [.78, .7, .52]);
            }
            [-14, 14].forEach(o => { const c = Math.floor(i / 10) % 2 ? [.85, .85, .88] : [.15, .35, .75]; G.quad(at(i, o, 0), at(j, o, 0), at(j, o, 1.1), at(i, o, 1.1), c); });
            if (i < 3)
                for (let k = 0; k < 8; k++)
                    G.quad(at(i, -W2 + k * 1.75, .03), at(i, -W2 + k * 1.75 + 1.75, .03), at(j, -W2 + k * 1.75 + 1.75, .03), at(j, -W2 + k * 1.75, .03), (k + i) % 2 ? [.05, .05, .05] : [1, 1, 1]);
        }
        // gradas y boxes en la recta de salida
        for (let k = 0; k < 6; k++) {
            const i = (T.S - 40 + k * 16) % T.S, p = at(i, 26, 0), yaw = Math.atan2(T.tan[i][0], T.tan[i][2]);
            for (let s = 0; s < 5; s++) {
                G.box(p[0] + T.right[i][0] * s * 2.4, s * 1.4 + .7, p[2] + T.right[i][2] * s * 2.4, 18, 1.4, 2.4, s % 2 ? [.75, .18, .2] : [.2, .3, .6], 1, yaw);
            }
            for (let s = 0; s < 14; s++) {
                const q = at(i, 26 + ((s % 5) * 2.4) - 0.6, (s % 5) * 1.4 + 1.7);
                const cc = [[.9, .8, .2], [.95, .95, .95], [.9, .3, .2], [.3, .5, .9]][s % 4];
                G.box(q[0] + T.tan[i][0] * ((s * 1.3) % 16 - 8), q[1], q[2] + T.tan[i][2] * ((s * 1.3) % 16 - 8), .6, .9, .6, cc, 1, yaw);
            }
        }
        for (let k = 0; k < 4; k++) {
            const i = (T.S - 30 + k * 14) % T.S, p = at(i, -26, 0), yaw = Math.atan2(T.tan[i][0], T.tan[i][2]);
            G.box(p[0], 3, p[2], 14, 6, 8, [.82, .84, .88], 1, yaw);
            G.box(p[0], 6.3, p[2], 15, .6, 9, [.1, .15, .25], 1, yaw);
            const d = at(i, -21.9, 0);
            G.box(d[0], 2, d[2], 12, 3.6, .3, [.95, .62, .15], 1, yaw);
        }
        const gt = at(0, 0, 0), yaw0 = Math.atan2(T.tan[0][0], T.tan[0][2]);
        G.box(gt[0] + T.right[0][0] * -9, 4, gt[2] + T.right[0][2] * -9, .8, 8, .8, [.1, .1, .12], 1, yaw0);
        G.box(gt[0] + T.right[0][0] * 9, 4, gt[2] + T.right[0][2] * 9, .8, 8, .8, [.1, .1, .12], 1, yaw0);
        G.box(gt[0], 8.3, gt[2], 19, 1.6, .8, [.04, .09, .17], 1, yaw0);
        G.box(gt[0], 8.3, gt[2] - .01, 10, 1, .9, [.96, .65, .14], 0, yaw0);
        // árboles y torres de luz
        let placed = 0, tries = 0;
        while (placed < 320 && tries < 6000) {
            tries++;
            const x = (rnd2() - .5) * 560, z = (rnd2() - .5) * 460 + 110;
            let dmin = 1e9;
            for (let i = 0; i < T.S; i += 6) {
                const d = Math.hypot(T.pts[i][0] - x, T.pts[i][2] - z);
                if (d < dmin)
                    dmin = d;
            }
            if (dmin < 34)
                continue;
            placed++;
            const h = 7 + rnd2() * 7;
            G.box(x, 1.2, z, .6, 2.4, .6, [.35, .22, .12]);
            G.cone(x, z, 2.6 + rnd2() * 1.4, h, 2, [.14 + rnd2() * .06, .36 + rnd2() * .1, .16]);
        }
        for (let i = 22; i < T.S; i += 45) {
            const p = at(i, -17, 0), yaw = Math.atan2(T.tan[i][0], T.tan[i][2]);
            G.box(p[0], 6, p[2], .5, 12, .5, [.25, .25, .28], 1, yaw);
            const q = at(i, -15.6, 12);
            G.box(q[0], 12, q[2], 3, .9, .5, [1, .97, .85], 0, yaw);
        }
        return G;
    }
    function buildCar() {
        const G = Geo();
        const T = [1, 1, 1], tn = .5, dk = [.06, .06, .07], gl = [.08, .12, .18];
        G.box(0, .38, 0, 1.9, .42, 4.6, T, tn);
        G.box(0, .64, .2, 1.5, .3, 2.6, T, tn);
        G.box(0, .88, -.1, .95, .34, 1.4, gl);
        G.box(0, .98, -1.25, .12, .5, 1.6, T, tn);
        G.quad([-.95, .6, 1.5], [.95, .6, 1.5], [.95, .25, 2.35], [-.95, .25, 2.35], T, tn);
        G.box(0, .2, 2.3, 2, .08, .5, dk);
        G.box(0, 1.12, -2.15, 2, .08, .55, dk);
        G.box(-.6, .85, -2.05, .08, .55, .2, dk);
        G.box(.6, .85, -2.05, .08, .55, .2, dk);
        [[-.92, 1.45], [.92, 1.45], [-.92, -1.5], [.92, -1.5]].forEach(([x, z]) => G.box(x, .34, z, .42, .68, .72, dk));
        G.box(-.62, .5, 2.31, .35, .12, .06, [1, .98, .85], 0);
        G.box(.62, .5, 2.31, .35, .12, .06, [1, .98, .85], 0);
        G.box(-.6, .6, -2.31, .4, .1, .06, [1, .08, .05], 0);
        G.box(.6, .6, -2.31, .4, .1, .06, [1, .08, .05], 0);
        return G;
    }
    function buildSky() { const P = []; const R = 900; for (let i = 0; i < 24; i++)
        for (let j = 0; j < 8; j++) {
            const a1 = i / 24 * Math.PI * 2, a2 = (i + 1) / 24 * Math.PI * 2, e1 = j / 8 * Math.PI / 2 - .15, e2 = (j + 1) / 8 * Math.PI / 2 - .15;
            const p = (a, e) => [Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R];
            const A = p(a1, e1), B = p(a2, e1), C = p(a2, e2), D = p(a1, e2);
            P.push(...A, ...B, ...C, ...A, ...C, ...D);
        } return P; }
    const VS = `attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uPV;uniform mat4 uM;uniform vec3 uTint;varying vec3 vN;varying vec3 vC;varying vec3 vW;varying float vE;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;float tin=step(.4,aC.a)*step(aC.a,.6);vC=mix(aC.rgb,uTint,tin);vE=step(aC.a,.1);gl_Position=uPV*w;}`;
    const FS = `precision mediump float;uniform vec3 uL;uniform vec3 uLC;uniform vec3 uAmb;uniform vec3 uFog;uniform float uFogD;uniform vec3 uEye;uniform vec3 uSpP;uniform vec3 uSpD;uniform float uSp;uniform float uWet;varying vec3 vN;varying vec3 vC;varying vec3 vW;varying float vE;
void main(){vec3 n=normalize(vN);float d=abs(dot(n,uL));vec3 lit=uAmb+uLC*d;vec3 q=vW-uSpP;float dist=length(q);float sp=uSp*smoothstep(.82,.97,dot(q/max(dist,.001),uSpD))*clamp(1.-dist/80.,0.,1.);lit+=vec3(1.,.95,.82)*sp*2.;
vec3 c=mix(vC*lit,vC,vE);float spec=uWet*pow(max(n.y,0.),8.)*.12;c+=spec;float fd=length(vW-uEye);float ff=1.-exp(-(fd*uFogD)*(fd*uFogD));gl_FragColor=vec4(mix(c,uFog,ff),1.);}`;
    const SVS = `attribute vec3 aP;uniform mat4 uPV;varying vec3 vD;void main(){vD=aP;vec4 p=uPV*vec4(aP,1.);gl_Position=p.xyww;}`;
    const SFS = `precision mediump float;uniform vec3 uTop;uniform vec3 uHor;uniform vec3 uSun;uniform vec3 uSunC;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=clamp(d.y*1.6,0.,1.);vec3 c=mix(uHor,uTop,h);float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,600.)*2.+pow(s,12.)*.25);gl_FragColor=vec4(c,1.);}`;
    function prog(gl, vs, fs) { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(x)); return x; }; const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(p)); return p; }
    function renderRace(t, r) {
        stopRace();
        const m = $('#main');
        const car = raceOf(r);
        const tr = tramoOf(r);
        const R = S.res[r].race;
        const D = S.cfg.duracion_emision_min * 60;
        t.vis[r] = t.vis[r] || { sec: 0, done: false };
        const v = t.vis[r];
        const replay = v.done;
        let sec = replay ? 0 : v.sec;
        let speed = 1;
        let cam = 'tv';
        const ids = R.snaps[0].map(x => x.id);
        const col = {};
        ids.forEach((id, i) => col[id] = id === t.id ? '#F5A623' : COLS[(i + 1) % COLS.length]);
        const lane = {};
        ids.forEach((id, i) => lane[id] = [-3, 0, 3, -1.5, 1.5][i % 5]);
        const rainy = tr.lluvia >= 20;
        const titulo = `${car.nombre}${CAL[r].race === 'TEST' ? '' : ' · tramo ' + (CAL[r].tr + 1)}`;
        m.innerHTML = `<section class="race" aria-label="Emisión de la carrera">
   <div class="top"><div style="flex:1 1 240px"><div style="font-size:12px;letter-spacing:1.4px;color:#F5A623;font-weight:600">${replay ? 'REPETICIÓN' : 'EN DIRECTO · EMISIÓN'}</div><h1 class="sc" style="font-size:30px">${esc(titulo)}</h1></div>
    <div class="clock"><span>Emisión</span><b id="rcE">0:00</b></div></div>
   <div class="prog" role="progressbar" aria-label="Avance de la emisión"><i id="rcBar" style="width:0"></i></div>
   <div class="stage"><canvas id="gl" width="1280" height="640" aria-label="Retransmisión de la carrera en 3D"></canvas><canvas id="hud" width="1280" height="640" aria-hidden="true"></canvas>
     <div class="radio" id="radio" hidden><div class="rh"><span class="wave on" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><b id="radioWho">RADIO · JEFE DE EQUIPO</b></div><p id="radioTxt"></p></div>
     <div class="flash" id="flash" hidden></div>
     <div class="camsw" role="group" aria-label="Cámara"><button class="btn on" data-cam="tv" type="button">Cámara de TV</button><button class="btn" data-cam="chase" type="button">Detrás del coche</button><button class="btn" data-cam="heli" type="button">Helicóptero</button></div></div>
   <div class="cols">
    <div><h2 style="font-size:15px;margin-bottom:6px">Clasificación en directo</h2><table><thead><tr><th>Pos.</th><th>Escudería</th><th class="n">Vueltas</th><th class="n">A líder</th></tr></thead><tbody id="lb"></tbody></table></div>
    <div><h2 style="font-size:15px;margin-bottom:6px">Radio y comentarista</h2><div class="feed" id="feed"></div>
     <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"><button class="btn" id="aVoz" type="button" style="background:#fff">${AUD.voz ? 'Voz: activada' : 'Voz: desactivada'}</button><button class="btn" id="aAmb" type="button" style="background:#fff">${AUD.amb ? 'Motor: activado' : 'Motor: desactivado'}</button><button class="btn" data-go="inicio" type="button" style="background:#fff">${replay ? 'Volver a Inicio' : 'Salir (se guarda el punto)'}</button>${replay ? '<button class="btn" id="aFast" type="button" style="background:#fff">Velocidad ×4</button>' : ''}</div>
     <p style="font-size:13px;color:#C9D2DD;margin:10px 0 0">${replay ? 'Repetición: puedes verla más rápido.' : 'Visionado obligatorio: no se puede adelantar ni saltar. Si sales, continuará donde lo dejaste.'}</p></div></div>
   <div id="podium"></div></section>`;
        const cv = $('#gl'), hud = $('#hud'), h = hud.getContext('2d');
        const W = cv.width, H = cv.height;
        const gl = cv.getContext('webgl', { antialias: true });
        const TK = buildTrack();
        let P1, P2, world, carM, skyB;
        try {
            P1 = prog(gl, VS, FS);
            P2 = prog(gl, SVS, SFS);
            world = upload(gl, buildWorld(TK));
            carM = upload(gl, buildCar());
            skyB = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, skyB);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(buildSky()), gl.STATIC_DRAW);
        }
        catch (e) {
            P1 = null;
            P2 = null;
            cv.style.visibility = 'hidden';
            m.querySelector('.camsw').hidden = true;
            const p = document.createElement('p');
            p.className = 'sim-fallback';
            p.textContent = 'Vista de circuito 2D · WebGL no disponible';
            m.querySelector('.stage').append(p);
        }
        const U = {};
        if (P1)
            ['uPV', 'uM', 'uTint', 'uL', 'uLC', 'uAmb', 'uFog', 'uFogD', 'uEye', 'uSpP', 'uSpD', 'uSp', 'uWet'].forEach(k => U[k] = gl.getUniformLocation(P1, k));
        const SU = {};
        if (P2)
            ['uPV', 'uTop', 'uHor', 'uSun', 'uSunC'].forEach(k => SU[k] = gl.getUniformLocation(P2, k));
        const bind = (o) => { [['aP', o.p, 3], ['aN', o.n, 3], ['aC', o.c, 4]].forEach(([n, b, s]) => { const l = gl.getAttribLocation(P1, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 0, 0); }); };
        const feed = $('#feed');
        let lastStep = -1, prevOrder = null, pitUntil = 0, flashUntil = 0, radioUntil = 0;
        const drops = Array.from({ length: 160 }, () => [Math.random() * W, Math.random() * H, 10 + Math.random() * 12]);
        const flash = (txt, ms) => { const f = $('#flash'); f.textContent = txt; f.hidden = false; flashUntil = performance.now() + (ms || 1800); };
        const radio = (who, txt, kind) => { $('#radioWho').textContent = who; $('#radioTxt').textContent = txt; $('#radio').hidden = false; $('#radio').className = 'radio ' + (kind === 'com' ? 'com' : ''); radioUntil = performance.now() + 5000; };
        const addFeed = (txt, kind, spoken) => {
            const p = document.createElement('p');
            if (kind === 'mine')
                p.className = 'mine';
            if (kind === 'com')
                p.className = 'com';
            p.textContent = (kind === 'com' ? 'Comentarista · ' : '') + txt;
            feed.prepend(p);
            if (kind === 'mine') {
                radio('RADIO · JEFE DE EQUIPO', spoken || txt.replace(/^Radio · /, ''), kind);
                say(spoken || txt.replace(/^Radio · /, ''), 'mine');
            }
            if (kind === 'com') {
                radio('COMENTARISTA', txt, 'com');
                say(spoken || txt, 'com');
            }
        };
        const prevBase = CAL[r].tr > 0 ? S.res[r - 1].race.cum : {};
        const valAt = f => { const x = f * R.steps; const s = Math.min(R.steps - 1, Math.floor(x)); const k = s > 0 ? x - s : x; const pv = {}; R.snaps[s].forEach((z, i) => { const a0 = s > 0 ? R.snaps[s - 1][i].v : (prevBase[z.id] || 0); pv[z.id] = a0 + (z.v - a0) * clamp(k, 0, 1); }); return { s, pv }; };
        // dónde está cada coche en el circuito (ritmo lento: una vuelta cada 40 s de emisión)
        const LAP = 40;
        const onTrack = (u, off) => { const x = ((u % 1) + 1) % 1 * TK.S, i = Math.floor(x) % TK.S, k = x - Math.floor(x), j = (i + 1) % TK.S; const p = V.lerp(TK.pts[i], TK.pts[j], k), tg = V.norm(V.lerp(TK.tan[i], TK.tan[j], k)), rt = [tg[2], 0, -tg[0]]; return { p: V.add(p, V.mul(rt, off)), tg, i }; };
        const tvCams = [];
        for (let i = 0; i < TK.S; i += 45) {
            const side = (Math.floor(i / 45) % 2 ? 1 : -1);
            tvCams.push({ i, pos: V.add(V.add(TK.pts[i], V.mul(TK.right[i], side * 30)), [0, 9, 0]) });
        }
        let camPos = null, camTgt = null, curTv = -1, fov = 40;
        let t0 = performance.now(), base = sec, saveT = 0;
        document.onvisibilitychange = () => { base = sec; t0 = performance.now(); };
        if (AUD.amb)
            engine(true);
        addFeed(`Semáforo en rojo... ¡y salimos! Arranca ${car.nombre}.`, 'com', `¡Y salimos! Arranca ${car.nombre}. ¡Suerte a todos los equipos!`);
        function frame(now) {
            if (!document.hidden)
                sec = clamp(base + (now - t0) / 1000 * speed, 0, D);
            const f = sec / D;
            if (!replay && Math.floor(sec) !== saveT) {
                saveT = Math.floor(sec);
                v.sec = Math.max(v.sec, sec);
                if (sec >= D)
                    v.done = true;
                save();
            }
            const { s, pv } = valAt(f);
            const hh = tr.h0 + (tr.h1 - tr.h0) * f;
            $('#rcE').textContent = `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')} / ${S.cfg.duracion_emision_min}:00`;
            $('#rcBar').style.width = (f * 100) + '%';
            const ord = ids.slice().sort((a, b) => (pv[b] || 0) - (pv[a] || 0));
            const myPos = ord.indexOf(t.id) + 1;
            const lead = pv[ord[0]] || 0;
            const start = !replay && sec < 4;
            const baseU = start ? 0 : (sec - 4) / LAP;
            const carU = {};
            ord.forEach((id, i) => { carU[id] = start ? -i * .012 : baseU - i * .016 - Math.min(6, lead - (pv[id] || 0)) * .003; });
            const night = tr.cond === 'NOCHE' || (tr.cond === 'AMANECER' && f < .35);
            const dawn = tr.cond === 'AMANECER' && f >= .35 && f < .65;
            const wet = rainy && f > .55;
            const me = onTrack(carU[t.id], lane[t.id]);
            const kmh = now < pitUntil ? 80 : Math.round((start ? sec / 4 : 1) * (298 - TK.curv[me.i] * 900 + Math.sin(now / 1700) * 4 - (wet ? 25 : 0)));
            if (P1) {
                // cámara
                let eye, tgt = V.add(me.p, [0, 1, 0]), fv = 40;
                if (cam === 'tv') {
                    let best = 0, bd = 1e9;
                    tvCams.forEach((c, k) => { let d = (me.i - c.i + TK.S) % TK.S; if (d > TK.S / 2)
                        d -= TK.S; const a = Math.abs(d - 8); if (a < bd) {
                        bd = a;
                        best = k;
                    } });
                    if (best !== curTv) {
                        curTv = best;
                        camPos = null;
                    }
                    eye = tvCams[best].pos;
                    const dist = Math.hypot(...V.sub(eye, me.p));
                    fv = clamp(dist * .28, 16, 36);
                }
                else if (cam === 'chase') {
                    eye = V.add(V.sub(me.p, V.mul(me.tg, 11)), [0, 4, 0]);
                    tgt = V.add(V.add(me.p, V.mul(me.tg, 8)), [0, 1, 0]);
                    fv = 55;
                }
                else {
                    eye = V.add(V.sub(me.p, V.mul(me.tg, 30)), [20, 55, 0]);
                    fv = 45;
                }
                if (!camPos) {
                    camPos = eye;
                    camTgt = tgt;
                    fov = fv;
                }
                else {
                    const k = cam === 'tv' ? .25 : .22;
                    camPos = V.lerp(camPos, eye, k);
                    camTgt = V.lerp(camTgt, tgt, cam === 'tv' ? .45 : .25);
                    fov += (fv - fov) * .06;
                }
                const pr = persp(fov * Math.PI / 180, W / H, .5, 1500);
                const vw = lookAt(camPos, camTgt, [0, 1, 0]);
                const PV = mm(pr, vw);
                const sky = night ? { top: [.01, .02, .07], hor: [.08, .1, .2], sun: V.norm([-.5, .35, -.6]), sc: [.5, .55, .65] } : dawn ? { top: [.25, .2, .45], hor: [1, .62, .35], sun: V.norm([.7, .12, .6]), sc: [1, .6, .3] } : wet ? { top: [.36, .4, .46], hor: [.62, .66, .7], sun: V.norm([.5, .6, .3]), sc: [.15, .15, .15] } : { top: [.18, .42, .82], hor: [.72, .84, .95], sun: V.norm([.5, .6, .3]), sc: [1, .95, .8] };
                gl.viewport(0, 0, W, H);
                gl.clearColor(...sky.hor, 1);
                gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
                gl.useProgram(P2);
                gl.disable(gl.DEPTH_TEST);
                const vr = vw.slice();
                vr[12] = vr[13] = vr[14] = 0;
                gl.uniformMatrix4fv(SU.uPV, false, mm(pr, vr));
                gl.uniform3fv(SU.uTop, sky.top);
                gl.uniform3fv(SU.uHor, sky.hor);
                gl.uniform3fv(SU.uSun, sky.sun);
                gl.uniform3fv(SU.uSunC, sky.sc);
                const l2 = gl.getAttribLocation(P2, 'aP');
                gl.bindBuffer(gl.ARRAY_BUFFER, skyB);
                gl.enableVertexAttribArray(l2);
                gl.vertexAttribPointer(l2, 3, gl.FLOAT, false, 0, 0);
                gl.drawArrays(gl.TRIANGLES, 0, 24 * 8 * 6);
                gl.disableVertexAttribArray(l2);
                gl.enable(gl.DEPTH_TEST);
                gl.useProgram(P1);
                gl.uniformMatrix4fv(U.uPV, false, PV);
                gl.uniform3fv(U.uL, night ? V.norm([.2, 1, .3]) : sky.sun);
                gl.uniform3fv(U.uLC, night ? [.12, .14, .22] : wet ? [.45, .45, .48] : dawn ? [.8, .55, .4] : [.85, .82, .72]);
                gl.uniform3fv(U.uAmb, night ? [.12, .13, .2] : wet ? [.42, .44, .48] : [.42, .45, .5]);
                gl.uniform3fv(U.uFog, sky.hor);
                gl.uniform1f(U.uFogD, night ? .0045 : wet ? .006 : .0022);
                gl.uniform3fv(U.uEye, camPos);
                gl.uniform1f(U.uWet, wet ? 1 : 0);
                gl.uniform3fv(U.uSpP, V.add(me.p, [0, 1, 0]));
                gl.uniform3fv(U.uSpD, V.norm(V.add(me.tg, [0, -.18, 0])));
                gl.uniform1f(U.uSp, night ? 1 : 0);
                gl.uniform3fv(U.uTint, [1, 1, 1]);
                gl.uniformMatrix4fv(U.uM, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
                bind(world);
                gl.drawArrays(gl.TRIANGLES, 0, world.count);
                bind(carM);
                ids.forEach(id => { const c = onTrack(carU[id], lane[id]); gl.uniformMatrix4fv(U.uM, false, model(c.p, Math.atan2(c.tg[0], c.tg[2]))); gl.uniform3fv(U.uTint, hex(col[id])); gl.drawArrays(gl.TRIANGLES, 0, carM.count); });
                // rótulos sobre los coches cercanos
                h.clearRect(0, 0, W, H);
                ids.forEach(id => {
                    const c = onTrack(carU[id], lane[id]);
                    const q = [c.p[0], c.p[1] + 2.4, c.p[2], 1];
                    const cl = [0, 1, 2, 3].map(rw => PV[rw] * q[0] + PV[4 + rw] * q[1] + PV[8 + rw] * q[2] + PV[12 + rw]);
                    if (cl[3] <= 0)
                        return;
                    const sx = (cl[0] / cl[3] * .5 + .5) * W, sy = (1 - (cl[1] / cl[3] * .5 + .5)) * H;
                    const dist = Math.hypot(...V.sub(camPos, c.p));
                    if (dist > 160 || sx < 0 || sx > W || sy < 0 || sy > H)
                        return;
                    const nm = id === t.id ? 'TU COCHE' : nameOf(id);
                    h.font = `${id === t.id ? 700 : 600} 14px Inter`;
                    const tw = h.measureText(nm).width;
                    h.fillStyle = id === t.id ? 'rgba(245,166,35,.95)' : 'rgba(11,22,38,.78)';
                    h.fillRect(sx - tw / 2 - 7, sy - 22, tw + 14, 20);
                    h.fillStyle = id === t.id ? '#0B1626' : '#fff';
                    h.textAlign = 'center';
                    h.fillText(nm, sx, sy - 7);
                });
            }
            else {
                h.clearRect(0, 0, W, H);
                h.fillStyle = '#101925';
                h.fillRect(0, 0, W, H);
                const xs = TK.pts.map(p => p[0]), zs = TK.pts.map(p => p[2]), loX = Math.min(...xs), hiX = Math.max(...xs), loZ = Math.min(...zs), hiZ = Math.max(...zs);
                const sc = Math.min((W - 250) / (hiX - loX), (H - 215) / (hiZ - loZ));
                const offX = (W - (hiX - loX) * sc) / 2, offY = (H - (hiZ - loZ) * sc) / 2;
                const map = p => [offX + (p[0] - loX) * sc, offY + (p[2] - loZ) * sc];
                h.lineJoin = 'round';
                h.lineCap = 'round';
                h.beginPath();
                TK.pts.forEach((p, i) => { const [x, y] = map(p); i ? h.lineTo(x, y) : h.moveTo(x, y); });
                h.closePath();
                h.strokeStyle = '#e7eaf0';
                h.lineWidth = 28;
                h.stroke();
                h.strokeStyle = '#b30f26';
                h.lineWidth = 24;
                h.stroke();
                h.strokeStyle = '#404855';
                h.lineWidth = 18;
                h.stroke();
                for (const id of ord.slice().reverse()) {
                    const c = onTrack(carU[id], lane[id]);
                    const [x, y] = map(c.p);
                    h.fillStyle = col[id];
                    h.beginPath();
                    h.arc(x, y, id === t.id ? 12 : 8, 0, Math.PI * 2);
                    h.fill();
                    if (id === t.id) {
                        h.strokeStyle = '#fff';
                        h.lineWidth = 3;
                        h.stroke();
                        h.font = '700 18px system-ui';
                        h.textAlign = 'center';
                        h.fillText('TU COCHE', x, y - 18);
                    }
                }
            }
            if (wet) {
                h.strokeStyle = 'rgba(220,230,255,.45)';
                h.lineWidth = 1.4;
                h.beginPath();
                drops.forEach(d => { d[1] += d[2] * .8; d[0] -= 1; if (d[1] > H) {
                    d[1] = -10;
                    d[0] = Math.random() * W;
                } h.moveTo(d[0], d[1]); h.lineTo(d[0] - 2, d[1] + d[2]); });
                h.stroke();
            }
            // marcadores de televisión
            h.textAlign = 'left';
            h.fillStyle = 'rgba(11,22,38,.82)';
            h.fillRect(18, 18, 300, 92);
            h.fillStyle = '#F5A623';
            h.font = '800 44px "Saira Condensed",sans-serif';
            h.fillText(`P${myPos}`, 32, 66);
            const pw = h.measureText(`P${myPos}`).width;
            h.fillStyle = '#fff';
            h.font = '600 15px Inter';
            h.fillText(`de ${ids.length}`, 40 + pw, 60);
            h.fillText(`Vuelta ${Math.floor(pv[t.id] || 0) + 1}`, 32, 96);
            h.fillText(myPos > 1 ? `a ${(pv[ord[myPos - 2]] - (pv[t.id] || 0)).toFixed(2)} v. del de delante` : 'Lideras la carrera', 120, 96);
            h.textAlign = 'right';
            h.fillStyle = 'rgba(11,22,38,.82)';
            h.fillRect(W - 232, 18, 214, 66);
            h.fillStyle = '#fff';
            h.font = '600 13px Inter';
            h.fillText('Hora de carrera', W - 32, 40);
            h.font = '800 28px "Saira Condensed",sans-serif';
            h.fillText(`${Math.floor(hh)}:${String(Math.floor((hh % 1) * 60)).padStart(2, '0')} / ${tr.h1}:00`, W - 32, 72);
            h.textAlign = 'left';
            h.fillStyle = 'rgba(11,22,38,.82)';
            h.fillRect(18, H - 92, 170, 74);
            h.fillStyle = '#fff';
            h.font = '800 44px "Saira Condensed",sans-serif';
            h.fillText(kmh, 30, H - 40);
            h.font = '600 14px Inter';
            h.fillText('km/h', 30, H - 24);
            const mx = W - 190, my = H - 150;
            const xs = TK.pts.map(p => p[0]), zs = TK.pts.map(p => p[2]);
            const mnx = Math.min(...xs), mnz = Math.min(...zs), sc = Math.min(150 / (Math.max(...xs) - mnx), 110 / (Math.max(...zs) - mnz));
            h.fillStyle = 'rgba(11,22,38,.82)';
            h.fillRect(mx - 12, my - 12, 174, 134);
            h.strokeStyle = '#94a3b8';
            h.lineWidth = 3;
            h.beginPath();
            TK.pts.forEach((p, k) => { const X = mx + (p[0] - mnx) * sc, Y = my + (p[2] - mnz) * sc; k ? h.lineTo(X, Y) : h.moveTo(X, Y); });
            h.closePath();
            h.stroke();
            ids.forEach(id => { const c = onTrack(carU[id], 0); h.fillStyle = col[id]; h.beginPath(); h.arc(mx + (c.p[0] - mnx) * sc, my + (c.p[2] - mnz) * sc, id === t.id ? 6 : 3.5, 0, Math.PI * 2); h.fill(); });
            if (start) {
                h.fillStyle = '#111';
                h.fillRect(W / 2 - 170, 70, 340, 70);
                for (let i = 0; i < 5; i++) {
                    h.fillStyle = sec > i * .6 && sec < 3.4 ? '#ef4444' : '#3f3f46';
                    h.beginPath();
                    h.arc(W / 2 - 136 + i * 68, 105, 24, 0, Math.PI * 2);
                    h.fill();
                }
            }
            if (eng) {
                eng.o.frequency.value = 40 + kmh * .3;
                eng.o2.frequency.value = 60 + kmh * .45;
                eng.f.frequency.value = 500 + kmh * 1.6;
            }
            $('#lb').innerHTML = ord.map((id, i) => { const was = prevOrder ? prevOrder.indexOf(id) : i; const d = was - i; return `<tr class="${id === t.id ? 'me' : ''}"><td>${i + 1}${d > 0 ? ' <span style="color:#4ADE80">▲</span>' : d < 0 ? ' <span style="color:#F87171">▼</span>' : ''}</td><td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${col[id]};margin-right:6px"></span>${esc(nameOf(id))}</td><td class="n">${Math.floor(pv[id] || 0)}</td><td class="n">${i ? '−' + ((lead - (pv[id] || 0)).toFixed(1)) : '—'}</td></tr>`; }).join('');
            if (s !== lastStep) {
                for (let k = lastStep + 1; k <= s; k++) {
                    R.ev.filter(e => e.s === k && (!e.mine || e.id === t.id)).forEach(e => {
                        const mine = e.id === t.id;
                        if (mine) {
                            if (/Parada|Relevo|boxes|neumáticos de lluvia/i.test(e.txt)) {
                                pitUntil = now + 4000;
                                flash('BOX · BOX · BOX', 1800);
                            }
                            if (/Abandono|ABANDONO/i.test(e.txt))
                                flash('ABANDONO', 3000);
                            if (/Avería|Incidente|Salida/i.test(e.txt))
                                flash('¡AVERÍA!', 1800);
                            addFeed(e.txt, 'mine', e.say);
                        }
                        else if (/ABANDONO/.test(e.txt))
                            addFeed(e.txt, 'com', `¡Mala noticia para ${nameOf(e.id)}! Abandona la carrera.`);
                        else {
                            const p = document.createElement('p');
                            p.textContent = e.txt;
                            feed.prepend(p);
                        }
                    });
                }
                if (prevOrder && s > 0) {
                    if (prevOrder[0] !== ord[0])
                        addFeed(`¡Cambio de líder! ${nameOf(ord[0])} pasa a encabezar la carrera.`, 'com', `¡Atención, cambio de líder! ¡${nameOf(ord[0])} se pone primero!`);
                    const a = prevOrder.indexOf(t.id), b = ord.indexOf(t.id);
                    if (b < a) {
                        flash(`¡ADELANTAMIENTO! P${b + 1}`, 1800);
                        addFeed(`¡${nameOf(t.id)} adelanta y sube a la ${b + 1}.ª posición!`, 'com', `¡Qué maniobra! ¡${nameOf(t.id)} adelanta y ya es ${b + 1}.ª!`);
                    }
                    else if (b > a)
                        addFeed(`${nameOf(t.id)} pierde una posición y cae a la ${b + 1}.ª.`, 'com');
                }
                if (s === Math.floor(R.steps / 2))
                    addFeed(`Mitad del tramo. Lidera ${nameOf(ord[0])}.`, 'com', `¡Llegamos a la mitad del tramo! Lidera ${nameOf(ord[0])}, y la batalla sigue.`);
                if (s === R.steps - 2 && !replay)
                    addFeed('Últimos minutos del tramo.', 'mine', 'Últimos minutos. Empuja, que lo tenemos. ¡Vamos!');
                prevOrder = ord;
                lastStep = s;
            }
            if (now > flashUntil)
                $('#flash').hidden = true;
            if (now > radioUntil)
                $('#radio').hidden = true;
            if (sec >= D && !$('#podium').innerHTML) {
                engine(false);
                $('#podium').innerHTML = podiumH(t, r, ord);
                flash('BANDERA A CUADROS', 4000);
                addFeed(`¡Bandera a cuadros! ${nameOf(ord[0])} gana el tramo.`, 'com', `¡Bandera a cuadros! ¡${nameOf(ord[0])} gana! ${nameOf(t.id)} termina en la posición ${myPos}.`);
            }
            if (sec < D)
                raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);
        $('#aVoz').onclick = e => { AUD.voz = !AUD.voz; saveAud(); e.target.textContent = AUD.voz ? 'Voz: activada' : 'Voz: desactivada'; if (AUD.voz)
            say('Radio comprobada. Te escuchamos alto y claro.', 'mine');
        else {
            sayQ.length = 0;
            try {
                speechSynthesis.cancel();
            }
            catch (x) { }
        } };
        $('#aAmb').onclick = e => { AUD.amb = !AUD.amb; saveAud(); engine(AUD.amb); e.target.textContent = AUD.amb ? 'Motor: activado' : 'Motor: desactivado'; };
        m.querySelectorAll('[data-cam]').forEach(b => b.onclick = () => { cam = b.dataset.cam; camPos = null; m.querySelectorAll('[data-cam]').forEach(x => x.classList.toggle('on', x === b)); });
        const fast = $('#aFast');
        if (fast)
            fast.onclick = () => { base = sec; t0 = performance.now(); speed = speed === 1 ? 4 : 1; fast.textContent = speed === 1 ? 'Velocidad ×4' : 'Velocidad normal'; };
    }
    function podiumH(t, r, ord) {
        const R = S.res[r].race;
        const x = R.pts[t.id];
        const me = R.pos[t.id];
        const top = ord.slice(0, 3);
        const badges = [];
        if (R.posT[t.id] <= S.cfg.bonus_tramo_top && !R.ab[t.id])
            badges.push('Tramo en cabeza');
        if (lastTramo(r) && !R.ab[t.id] && R.aver[t.id] === 0)
            badges.push('Carrera sin averías');
        if (R.ab[t.id])
            badges.push('Abandono');
        return `<div class="podium"><div class="pod">${[1, 0, 2].map(i => top[i] ? `<div class="pstep p${i + 1}"><b>${esc(nameOf(top[i]))}</b><span>${i + 1}</span></div>` : '').join('')}</div>
  <div class="box" style="background:#F5A623;color:#0B1626;flex:1 1 280px"><b class="sc" style="font-size:22px">Bandera a cuadros</b><br>Tu posición: ${R.ab[t.id] ? 'abandono' : me + '.º'}${x ? ` · +${x.tot} puntos (${x.ps} por el puesto + ${x.b} de bonificación)` : CAL[r].race === 'TEST' ? ' · test sin puntos' : ' · posición provisional'}.${badges.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${badges.map(b => `<span class="tag" style="background:#0B1626">${b}</span>`).join('')}</div>` : ''}<br>Ya puedes ver tus resultados en Inicio.<br><button class="btn" data-v="inicio" style="margin-top:8px">Ver resultados</button></div></div>`;
    }
    // ---------- panel del profesorado / administrador ----------
    function renderAdmin() {
        $('#gA').innerHTML = '';
        $('#hName').textContent = 'PANEL DEL PROFESORADO Y DEL ADMINISTRADOR';
        $('#hSub').textContent = 'Configuración y control de la partida de prueba';
        $('#hAct').innerHTML = '';
        $('#bellN').hidden = true;
        $('#nav').innerHTML = '<small>PANEL</small>' + [['partida', 'Estado de la partida'], ['carreras', 'Fichas de las carreras'], ['puntos', 'Puntuación'], ['plazos', 'Calendario y plazos'], ['params', 'Parámetros'], ['contab', 'Contabilidad e impuestos']].map(([k, l]) => `<a href="#${k}" data-tab="${k}" class="${S.adminTab === k ? 'on' : ''}">${l}</a>`).join('');
        const m = $('#main');
        const tab = S.adminTab;
        const C = S.cfg;
        const msg = (S.cfgMsg ? `<div class="banner" role="alert" style="background:#FEE2E2;color:#7F1D1D"><div><b>No se ha guardado.</b> ${esc(S.cfgMsg)}</div></div>` : '') + (S.advErr && tab === 'partida' ? `<div class="banner" role="alert" style="background:#FEE2E2;color:#7F1D1D"><div><b>Ronda no publicada.</b> ${esc(S.advErr)} Revisa la configuración y vuelve a pulsar Avanzar.</div></div>` : '');
        const NI = (lab, k, extra = '') => `<label class="f">${lab}<input type="number" data-cfg="${k}" data-n="1" value="${k.split('.').reduce((o, x) => o == null ? o : o[x], C) ?? DEFCFG[k]}" ${RANGOS[k] ? `min="${RANGOS[k][0]}" max="${RANGOS[k][1]}"` : ''} ${extra}>${RANGOS[k] ? `<small class="note">De ${RANGOS[k][0].toLocaleString('es-ES')} a ${RANGOS[k][1].toLocaleString('es-ES')}</small>` : ''}</label>`;
        const SEL = (lab, k, ops) => `<label class="f">${lab}<select data-cfg="${k}">${ops.map(([v, l]) => `<option value="${v}" ${(C[k] ?? DEFCFG[k]) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
        if (tab === 'plazos') {
            const pz = C.plazos || {};
            const inp = (r, f) => `<input type="datetime-local" style="min-width:215px" data-cfg="plazos.${r}.${f}" value="${esc((pz[r] || {})[f] || '')}">`;
            m.innerHTML = msg + `<div class="card"><h2>Calendario y plazos de las rondas</h2><p class="note">Fecha de apertura y fecha límite de cierre de cada ronda. Si una ronda no tiene plazo, el equipo ve "Plazo: lo marca el profesorado". La cuenta atrás se pone naranja con menos de 24 h y roja con menos de 2 h.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:8px 0 12px"><label class="f">Primera apertura<input type="datetime-local" id="pzIni"></label><button class="btn" id="bPz" type="button">Rellenar todas: una ronda por semana, cierre a los 6 días a las 23:59</button><button class="btn" id="bPzX" type="button">Quitar todos los plazos</button></div>
      <div class="scroll"><table><thead><tr><th>Ronda</th><th>Fase</th><th>Trimestre</th><th>Apertura</th><th>Cierre (plazo)</th></tr></thead><tbody>${CAL.slice(1).map((c2, i) => { const n = i + 1; return `<tr ${n === S.ronda && !S.fin ? 'style="background:#FFF7E6"' : ''}><td>${n}</td><td>${esc(c2.race ? raceOf(n).nombre + (c2.race === 'TEST' ? '' : ' · tramo ' + (c2.tr + 1)) : c2.t.charAt(0) + c2.t.slice(1).toLowerCase())}</td><td>${trimOf(n)}.º</td><td>${inp(n, 'ap')}</td><td>${inp(n, 'pl')}</td></tr>`; }).join('')}</tbody></table></div></div>`;
            return;
        }
        if (tab === 'contab') {
            const sm = C.semaforo || DEFCFG.semaforo;
            const SN = { liq: 'Liquidez', tesi: 'Tesorería inmediata', solv: 'Solvencia', endeu: 'Endeudamiento (al revés: mejor cuanto más bajo)', roa: 'Rentabilidad económica (%)', roe: 'Rentabilidad financiera (%)', margen: 'Margen sobre ventas (%)', cob: 'Cobertura de gastos fijos (rondas)' };
            m.innerHTML = msg + `<div class="card"><h2>Balance inicial de la escudería</h2><p class="note">Igual para todos los equipos. Se aplica al <b>reiniciar la partida</b>. El capital social se calcula solo para que el balance cuadre.</p><div class="form">${NI('Coche de carreras, 218 (€)', 'ini_coche')}${NI('Equipamiento de taller, 213 (€)', 'ini_equipamiento')}${NI('Software de telemetría, 206 (€)', 'ini_software')}${NI('Recambios en almacén, 310 (€)', 'ini_existencias')}${NI('Proveedores, 400 (€)', 'ini_proveedores')}${NI('Tesorería inicial, 572 (€)', 'tesoreria_inicial')}</div>
      <p class="note">Capital social resultante (100): <b>${eur(CF('ini_coche') + CF('ini_equipamiento') + CF('ini_software') + CF('ini_existencias') + CF('tesoreria_inicial') - CF('ini_proveedores'))}</b></p></div>
      <div class="card"><h2>Amortización, préstamos y cobros</h2><p class="note">Se aplican a las rondas que se publiquen a partir de ahora.</p><div class="form">${NI('Vida útil del coche (rondas)', 'vida_coche')}${NI('Vida útil del equipamiento (rondas)', 'vida_equipamiento')}${NI('Vida útil del software (rondas)', 'vida_software')}${NI('Interés anual de los préstamos (%)', 'prestamo_interes_anual', 'step="0.1"')}${NI('Rondas para devolver un préstamo', 'prestamo_cuotas')}${NI('Patrocinios pendientes de cobro al cerrar la ronda (%)', 'clientes_pendiente')}</div></div>
      <div class="card"><h2>Impuestos</h2><div class="form">${NI('Tipo de IVA (%)', 'iva_tipo')}${NI('Pagos fraccionados, modelo 202 (% de la base)', 'pago_fraccionado_tipo')}${NI('Impuesto sobre sociedades (%)', 'is_tipo')}</div><p class="note">El IVA se liquida cada trimestre (rondas 2, 4, 7 y 12); el 202 se paga en las rondas 3, 8 y 12; el impuesto anual se calcula en la ronda 12.</p></div>
      <div class="card"><h2>Semáforos de los ratios</h2><p class="note">"Bien" a partir del primer valor; "Atención" entre los dos; "Mal" por debajo del segundo. En endeudamiento es al revés.</p><div class="scroll"><table><thead><tr><th>Ratio</th><th class="n">Bien a partir de</th><th class="n">Mal por debajo de</th></tr></thead><tbody>${Object.keys(SN).map(k => `<tr><td>${SN[k]}</td><td class="n"><input type="number" step="0.1" data-cfg="semaforo.${k}.0" data-n="1" value="${(sm[k] || [])[0]}"></td><td class="n"><input type="number" step="0.1" data-cfg="semaforo.${k}.1" data-n="1" value="${(sm[k] || [])[1]}"></td></tr>`).join('')}</tbody></table></div></div>`;
            return;
        }
        if (tab === 'partida') {
            const r = S.ronda;
            m.innerHTML = msg + `<section class="hero"><div style="flex:1 1 260px"><div class="k">${esc(C.partida_nombre || '')} · RONDA ABIERTA${C.modo === 'PRACTICA' ? ' · MODO PRÁCTICA' : ''}${C.avance === 'AUTOMATICO_AL_PLAZO' ? ' · AVANCE AUTOMÁTICO' : ''}</div><h1>${S.fin ? 'TEMPORADA TERMINADA' : 'RONDA ' + r + ' DE 12 · ' + (CAL[r].race ? raceOf(r).nombre.toUpperCase() : CAL[r].t)}</h1><div class="s">Al avanzar, el motor cierra la ronda de todos los equipos (los que no la han cerrado, con las opciones por defecto), calcula los resultados y, si hay carrera, la graba para su emisión.</div></div>${S.fin ? '' : `<button class="btn pri" id="bAdv" type="button">AVANZAR A LA RONDA ${r < 12 ? r + 1 : 'FINAL'}</button>`}</section>
    <div class="card"><h2>Escuderías</h2><div class="scroll"><table><thead><tr><th>Escudería</th><th>Centro</th><th>Ronda ${r}</th><th>Visionado de carreras pendientes</th><th></th></tr></thead><tbody>${S.teams.map(t => { const pend = []; for (let k = 1; k < r; k++)
                if (isRace(k) && !(t.vis[k] && t.vis[k].done))
                    pend.push(k); const ob = oblig(t, r); return `<tr><td>${esc(tname(t))}</td><td>${esc(t.centro)}</td><td>${S.fin ? '—' : t.closed[r] ? 'Cerrada' : `Abierta${ob.length ? ' · ' + ob.length + ' obligatorias pendientes' : ''}`}</td><td>${pend.length ? pend.map(k => `Ronda ${k} (${Math.floor((t.vis[k] || { sec: 0 }).sec)} s vistos)`).join(', ') : 'Al día'}</td><td>${pend.length ? `<button class="btn" data-free="${t.id}" type="button">Liberar (excepcional)</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="note">Escuderías automáticas en la parrilla: ${S.bots.length}. Para probar como equipo, elige el equipo en el selector de arriba.</p></div>
    <div class="card"><h2>Reiniciar</h2><p class="note">Borra la partida de prueba y vuelve a la ronda 1 con la configuración actual.</p><button class="btn" id="bReset" type="button">Reiniciar la partida</button><span id="cReset"></span></div>
    <div class="card"><h2>Registro de cambios del profesorado</h2><p class="note">${esc((S.log || []).join(' · ') || 'Sin cambios registrados.')}</p></div>`;
            return;
        }
        if (tab === 'carreras') {
            m.innerHTML = msg + Object.entries(C.carreras).map(([k, c]) => `<div class="card"><h2>${esc(c.nombre)} · multiplicador ×${c.mult}</h2><label class="f" style="margin-bottom:10px">Reto de gestión<input data-cfg="carreras.${k}.reto" value="${esc(c.reto)}"></label><div class="scroll"><table><thead><tr><th>Tramo</th><th>Horas</th><th>Condición</th><th class="n">Tec.</th><th class="n">Cap. humano</th><th class="n">Cal. op.</th><th class="n">Financ.</th><th class="n">Suma</th><th class="n">T. mín</th><th class="n">T. máx</th><th class="n">Lluvia %</th></tr></thead><tbody>${c.tramos.map((tr, i) => { const sum = tr.p.tec + tr.p.cap + tr.p.cal + tr.p.fin; return `<tr><td>${i + 1}</td><td>${tr.h0}–${tr.h1}</td><td>${tr.cond}</td>${['tec', 'cap', 'cal', 'fin'].map(p => `<td class="n"><input type="number" step="0.05" min="0" max="1" data-cfg="carreras.${k}.tramos.${i}.p.${p}" data-n="1" value="${tr.p[p]}"></td>`).join('')}<td class="n ${Math.abs(sum - 1) < .001 ? 'ok' : 'bad'}">${sum.toFixed(2)}</td>${['tmin', 'tmax', 'lluvia'].map(p => `<td class="n"><input type="number" data-cfg="carreras.${k}.tramos.${i}.${p}" data-n="1" value="${tr[p]}"></td>`).join('')}</tr>`; }).join('')}</tbody></table></div><p class="note">Los pesos de cada tramo deben sumar 1,00. Índices clave: los de peso más alto si no son los estándar.</p></div>`).join('');
            return;
        }
        if (tab === 'puntos') {
            m.innerHTML = msg + `<div class="card"><h2>Tabla de puntos por posición (×1)</h2><div class="scroll"><table><thead><tr>${C.puntos.map((_, i) => `<th class="n">${i + 1}.º</th>`).join('')}</tr></thead><tbody><tr>${C.puntos.map((p, i) => `<td class="n"><input type="number" data-cfg="puntos.${i}" data-n="1" value="${p}"></td>`).join('')}</tr></tbody></table></div><p class="note">La final multiplica los puntos del puesto por 2. Las bonificaciones no se multiplican.</p></div>
    <div class="card"><h2>Bonificaciones deportivas</h2><div class="form"><label class="f">Puntos por tramo terminado entre los primeros<input type="number" data-cfg="bonus_tramo" data-n="1" value="${C.bonus_tramo}"></label><label class="f">Cuántos primeros puntúan<input type="number" data-cfg="bonus_tramo_top" data-n="1" value="${C.bonus_tramo_top}"></label><label class="f">Puntos por carrera sin averías<input type="number" data-cfg="bonus_sin_averias" data-n="1" value="${C.bonus_sin_averias}"></label></div></div>`;
            return;
        }
        if (tab === 'params') {
            m.innerHTML = msg + `<div class="card"><h2>Partida</h2><div class="form"><label class="f">Nombre de la partida (no lo ven los equipos)<input data-cfg="partida_nombre" value="${esc(C.partida_nombre || '')}"></label>${SEL('Modo', 'modo', [['COMPETICION', 'Competición (con plazos y cuenta atrás)'], ['PRACTICA', 'Práctica (sin plazos)']])}${SEL('Avance de las rondas', 'avance', [['MANUAL', 'Manual: lo pulsa el profesorado'], ['AUTOMATICO_AL_PLAZO', 'Automático al vencer el plazo']])}${SEL('Dificultad de las escuderías automáticas', 'dificultad_auto', [['BAJA', 'Baja'], ['MEDIA', 'Media'], ['ALTA', 'Alta']])}${NI('Valor inicial de los índices', 'indice_inicial')}</div><p class="note">El valor inicial de los índices se aplica al reiniciar la partida. La dificultad cambia las escuderías automáticas al momento.</p></div><div class="card"><h2>Parámetros de la partida</h2><div class="form"><label class="f">Duración de la emisión de cada tramo (minutos)<input type="number" min="1" data-cfg="duracion_emision_min" data-n="1" value="${C.duracion_emision_min}"></label><label class="f">Tesorería inicial (€)<input type="number" data-cfg="tesoreria_inicial" data-n="1" value="${C.tesoreria_inicial}"></label><label class="f">Tesorería mínima de seguridad (€)<input type="number" data-cfg="tesoreria_minima" data-n="1" value="${C.tesoreria_minima}"></label><label class="f">Escuderías automáticas<input type="number" min="0" max="22" data-cfg="automaticas" data-n="1" value="${C.automaticas}"></label><label class="f">Umbral verde<input type="number" data-cfg="umbral_verde" data-n="1" value="${C.umbral_verde}"></label><label class="f">Umbral rojo<input type="number" data-cfg="umbral_rojo" data-n="1" value="${C.umbral_rojo}"></label><label class="f">Emisión ITB<input data-cfg="emision.ITB" value="${esc(C.emision.ITB)}"></label><label class="f">Emisión CIFP Juníper Serra<input data-cfg="emision.CIFP Juníper Serra" value="${esc(C.emision['CIFP Juníper Serra'])}"></label></div><p class="note">La tesorería inicial y el número de automáticas se aplican al reiniciar la partida.</p></div>`;
        }
    }
    // ---------- eventos ----------
    function modalClose(t) {
        const r = S.ronda;
        const ob = oblig(t, r);
        const pend = DEC.filter(b => estado(t, r, b) === 'PEN').map(b => BLOQ.find(x => x[0] === b)[1]);
        $('#modal').innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="Cerrar la ronda"><div><h2 class="sc" style="font-size:26px">¿Cerrar la ronda ${r}?</h2>
  ${ob.length ? `<div class="box" style="background:#FEE2E2;color:#7F1D1D"><b>No puedes cerrar todavía.</b> Faltan ${ob.length} decisiones obligatorias:<ul style="margin:6px 0 0;padding-left:20px">${ob.map(o => `<li>${esc(o[1])}</li>`).join('')}</ul></div>` : ''}
  ${pend.length ? `<div class="box" style="background:#FFEDD5;color:#7C2D12"><b>Sin cambios en esta ronda</b> (se mantiene lo de la ronda anterior): ${pend.join(', ')}.</div>` : ''}
  <p class="note" style="margin:0">Cerrar es definitivo. Solo el profesorado puede reabrir la ronda.</p>
  <div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px"><button class="btn" data-mx="1" type="button">Volver</button><button class="btn pri" data-cl="1" type="button" ${ob.length ? 'disabled' : ''}>Cerrar ronda definitivamente</button></div></div></div>`;
    }
    document.addEventListener('click', e => {
        const re = e.target.closest('[data-reopen]');
        if (re && isStaff && S.who === 'admin') {
            const t = S.teams.find(x => x.id === re.dataset.reopen);
            if (t && !S.fin) {
                delete t.closed[S.ronda];
                (t.avisos = t.avisos || []).push({ tipo: 'PROFESORADO', p: 1, t: 'El profesorado ha reabierto la ronda ' + S.ronda + '. Puedes modificar tus decisiones.', b: 'inicio', r: S.ronda });
                (S.log = S.log || []).push(new Date().toLocaleString('es-ES') + ': ronda reabierta para ' + tname(t));
                save();
                render();
            }
            return;
        }
        if (e.target.closest('#mark-read') && T()) {
            notisVisibles(T()).forEach(n => n.leida = true);
            save();
            render();
            return;
        }
        const bn = e.target.closest('[data-noti]');
        if (bn && T()) {
            const n = notisVisibles(T()).find(n => n.uid === bn.dataset.noti);
            if (n) {
                n.leida = true;
                S.view = BLOQ.some(x => x[0] === n.b) ? n.b : 'inicio';
                save();
                render();
            }
            return;
        }
        if (e.target.closest('#enviar-aviso') && isStaff && S.who === 'admin') {
            const text = $('#aviso-texto').value.trim(), dest = $('#aviso-destino').value;
            if (!text)
                return;
            S.teams.filter(t => dest === 'todos' || t.id === dest || t.centro === dest).forEach(t => { (t.avisos = t.avisos || []).push({ tipo: 'PROFESORADO', p: 2, t: text, b: 'inicio', r: S.ronda }); });
            (S.log = S.log || []).push(new Date().toLocaleString('es-ES') + ': aviso enviado por ' + role);
            save();
            render();
            return;
        }
        const a = e.target.closest('[data-v]');
        if (a) {
            e.preventDefault();
            if (a.dataset.v === 'ayuda' && S.who === 'admin') {
                $('#modal').innerHTML = '<div class="modal" role="dialog"><div><h2>Ayuda del profesorado y administración</h2><p>Avanza la partida, gestiona plazos, revisa resultados y selecciona una escudería para consultar su pantalla. El administrador puede configurar parámetros del simulador.</p><button class="btn" data-mx="1">Cerrar</button></div></div>';
                return;
            }
            S.view = a.dataset.v;
            if (a.dataset.info)
                S.infoTab = a.dataset.info;
            save();
            render();
            return;
        }
        const tb = e.target.closest('[data-tab]');
        if (tb) {
            if (!isStaff || role === 'profesor' && !['partida', 'plazos'].includes(tb.dataset.tab))
                return;
            e.preventDefault();
            S.adminTab = tb.dataset.tab;
            save();
            render();
            return;
        }
        if (e.target.closest('#bClose') && !isStaff) {
            modalClose(T());
            return;
        }
        if (e.target.closest('[data-mx]')) {
            $('#modal').innerHTML = '';
            return;
        }
        if (e.target.closest('[data-cl]') && !isStaff) {
            const t = T();
            t.closed[S.ronda] = new Date().toLocaleString('es-ES');
            $('#modal').innerHTML = '';
            save();
            render();
            return;
        }
        if (e.target.closest('#bRace') || e.target.closest('[data-go="race"]')) {
            if (isStaff)
                return;
            const st = teamState(T());
            S.raceR = st.r;
            S.view = 'race';
            render();
            return;
        }
        const rp = e.target.closest('[data-replay]');
        if (rp) {
            if (!T()?.vis[Number(rp.dataset.replay)]?.done)
                return;
            S.raceR = Number(rp.dataset.replay);
            S.view = 'race';
            render();
            return;
        }
        const go = e.target.closest('[data-go]');
        if (go) {
            S.view = go.dataset.go;
            save();
            render();
            return;
        }
        if (e.target.closest('#bAdv') && isStaff && S.who === 'admin') {
            intentaAvanzar();
            render();
            return;
        }
        const fr = e.target.closest('[data-free]');
        if (fr) {
            const t = S.teams.find(x => x.id === fr.dataset.free);
            for (let k = 1; k < S.ronda; k++)
                if (isRace(k) && t.vis[k] && !t.vis[k].done || isRace(k) && !t.vis[k]) {
                    t.vis[k] = { sec: S.cfg.duracion_emision_min * 60, done: true };
                }
            (S.log = S.log || []).push(`${new Date().toLocaleString('es-ES')}: visionado liberado para ${tname(t)}`);
            save();
            render();
            return;
        }
        if (e.target.closest('#bReset')) {
            const c = $('#cReset');
            if (c.dataset.ok) {
                const cfg = S.cfg;
                S = nuevo();
                S.cfg = cfg;
                S.who = 'admin';
                S.cfgMsg = '';
                Object.values(S.teams).forEach(t => { t.pub[0].tes = cfg.tesoreria_inicial; t.pub[0].L = L0(cfg.tesoreria_inicial, cfg); const i = cfg.indice_inicial; t.pub[0].idx = { tec: i, cap: i, cal: i, fin: i, marca: i, coh: i, rsc: i }; });
                initBots();
                save();
                render();
            }
            else {
                c.dataset.ok = 1;
                c.innerHTML = ' <button class="btn" id="bReset" type="button" style="border-color:#B91C1C;color:#B91C1C">Pulsa otra vez para confirmar</button>';
            }
            return;
        }
        if (e.target.closest('#bPz')) {
            const v = $('#pzIni').value;
            if (!v) {
                S.cfgMsg = 'Escribe primero la fecha y hora de la primera apertura.';
                render();
                return;
            }
            const d0 = new Date(v);
            const pad = n => String(n).padStart(2, '0');
            const loc = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
            S.cfg.plazos = {};
            for (let r = 1; r <= 12; r++) {
                const ap = new Date(d0.getTime() + (r - 1) * 7 * 864e5);
                const pl = new Date(ap.getTime() + 6 * 864e5);
                pl.setHours(23, 59, 0, 0);
                S.cfg.plazos[r] = { ap: loc(ap), pl: loc(pl) };
            }
            S.cfgMsg = '';
            (S.log = S.log || []).push(`${new Date().toLocaleString('es-ES')}: plazos generados desde ${v}`);
            save();
            render();
            return;
        }
        if (e.target.closest('#bPzX')) {
            S.cfg.plazos = {};
            (S.log = S.log || []).push(`${new Date().toLocaleString('es-ES')}: plazos eliminados`);
            save();
            render();
            return;
        }
        if (e.target.closest('#bell')) {
            S.view = 'notis';
            render();
        }
    });
    function cambiarRolDemo(rol) {
        const destinos = { alumno: 'index.html', profesor: 'pages/profesor.html', admin: 'pages/admin.html' };
        if (!Object.prototype.hasOwnProperty.call(destinos, rol))
            return;
        stopRace();
        sessionStorage.setItem('paddock-rol', rol);
        location.href = new URL(destinos[rol], document.baseURI).href;
    }
    $('#demo-role').value = role;
    $('#demo-role').addEventListener('change', e => cambiarRolDemo(e.target.value));
    $('#who').addEventListener('change', e => { S.who = e.target.value; if (!isStaff)
        sessionStorage.setItem('paddock-equipo', S.who); S.view = 'inicio'; save(); render(); });
    document.addEventListener('change', e => {
        const el = e.target;
        const p = el.dataset.cfg;
        if (!p || !isStaff || S.who !== 'admin' || role === 'profesor' && !p.startsWith('plazos.'))
            return;
        const ks = p.split('.');
        if (['automaticas', 'dificultad_auto'].includes(p) && S.ronda > 1) {
            S.cfgMsg = 'Los bots solo se pueden cambiar antes de comenzar la temporada.';
            render();
            return;
        }
        if (el.dataset.n) {
            const v = Number(el.value);
            const rg = RANGOS[p];
            if (el.value === '' || !isFinite(v)) {
                S.cfgMsg = 'Escribe un número.';
                render();
                return;
            }
            if (rg && (v < rg[0] || v > rg[1])) {
                S.cfgMsg = `El valor de "${p}" debe estar entre ${rg[0].toLocaleString('es-ES')} y ${rg[1].toLocaleString('es-ES')}. Has escrito ${v.toLocaleString('es-ES')}.`;
                render();
                return;
            }
            if (p === 'umbral_rojo' && v >= S.cfg.umbral_verde || p === 'umbral_verde' && v <= S.cfg.umbral_rojo) {
                S.cfgMsg = 'El umbral rojo tiene que ser menor que el verde.';
                render();
                return;
            }
        }
        S.cfgMsg = '';
        let o = S.cfg;
        for (let i = 0; i < ks.length - 1; i++) {
            if (o[ks[i]] == null)
                o[ks[i]] = {};
            o = o[ks[i]];
        }
        o[ks.at(-1)] = el.dataset.n ? Number(el.value) : el.value;
        (S.log = S.log || []).push(`${new Date().toLocaleString('es-ES')}: ${p} = ${el.value}`);
        save();
        render();
    });
    function render() {
        renderCore();
        const nav = $('#nav');
        nav.querySelectorAll('a').forEach((a, i) => { if (a.classList.contains('on'))
            a.setAttribute('aria-current', 'page'); a.title = a.textContent.trim(); if (a.dataset.v) {
            const em = a.querySelector('em');
            const label = BLOQ.find(x => x[0] === a.dataset.v)?.[1] || a.textContent.trim();
            const dot = a.querySelector('.dot');
            a.innerHTML = (em ? em.outerHTML : '') + '<span>' + esc(label) + '</span>' + (dot ? dot.outerHTML : '');
        }
        else {
            a.innerHTML = '<em>' + String(i + 1) + '</em><span>' + esc(a.textContent) + '</span>';
        } });
        nav.insertAdjacentHTML('beforeend', `<a href="pages/login.html" data-logout title="Cerrar sesión"><em>↪</em><span>Cerrar sesión</span></a><div class="sidebar-bottom"><span>TEMPORADA DE RESISTENCIA</span><b>12 rondas · 3 carreras</b></div>`);
        if (S.who === 'admin') {
            $('#hName').textContent = role === 'profesor' ? 'Profesorado' : 'Administración';
            $('#hSub').textContent = 'Gestión de partidas y escuderías';
            if (role === 'profesor') {
                nav.querySelectorAll('[data-tab]').forEach(a => { if (!['partida', 'plazos'].includes(a.dataset.tab))
                    a.remove(); });
            }
            if (S.adminTab === 'partida' && !S.fin) {
                const rows = $('#main').querySelectorAll('tbody tr');
                S.teams.forEach((t, i) => { if (t.closed[S.ronda] && rows[i])
                    rows[i].lastElementChild.insertAdjacentHTML('beforeend', ` <button class="btn" data-reopen="${t.id}">Reabrir ronda</button>`); });
            }
            if (S.adminTab === 'partida') {
                const opts = '<option value="todos">Toda la partida</option>' + [...new Set(S.teams.map(t => t.centro))].map(c => `<option>${esc(c)}</option>`).join('') + S.teams.map(t => `<option value="${t.id}">${esc(tname(t))}</option>`).join('');
                const last = S.fin ? 12 : S.ronda - 1;
                $('#main').insertAdjacentHTML('beforeend', `<section class="card"><h2>Comparativa de escuderías · ${last ? 'Ronda ' + last : 'Balance inicial'}</h2><div class="scroll"><table><thead><tr><th>Escudería</th><th>Centro</th><th>Tesorería</th><th>Resultado</th><th>Coherencia</th><th>Valoración</th><th>Puntos</th></tr></thead><tbody>${S.teams.map(t => { const p = t.pub[last] || t.pub[0]; return `<tr><td>${esc(tname(t))}</td><td>${esc(t.centro)}</td><td>${eur(p.tes)}</td><td>${p.res == null ? '—' : eur(p.res)}</td><td>${p.idx.coh}</td><td>${p.valAcum ?? '—'}</td><td>${p.pts}</td></tr>`; }).join('')}</tbody></table></div></section><section class="card"><h2>Enviar aviso</h2><div class="form"><label class="f">Destinatario<select id="aviso-destino">${opts}</select></label><label class="f">Mensaje<textarea id="aviso-texto" rows="3" maxlength="600"></textarea></label></div><button class="btn pri" id="enviar-aviso" style="margin-top:10px">Enviar aviso</button></section>`);
            }
        }
        else {
            if (S.view === 'inicio' && teamState(T()).mode === 'ABIERTA')
                $('#main').insertAdjacentHTML('beforeend', '<section class="card"><h2>Accesos rápidos</h2><div class="sim-quick"><button class="btn" data-v="informacion">Consultar situación financiera</button><button class="btn" data-v="estrategia">Dirección y prioridades</button></div></section>');
            if (S.view === 'rrhh')
                $('#main').insertAdjacentHTML('beforeend', '<section class="card"><h2>Plantilla y mercado de profesionales</h2><p class="note">Vista de diseño: los fichajes individuales y salarios están pendientes de las reglas completas del bloque 8. El formulario superior sí afecta a la simulación.</p><div class="sim-staff-grid">' + ['Jefe deportivo', 'Piloto', 'Ingeniera', 'Ingeniero', 'Mecánico', 'Mecánica', 'Mecánico', 'Piloto', 'Ingeniero', 'Mecánica', 'Jefa deportiva'].map((cargo, i) => `<div><img src="assets/rrhh-${String(i + 1).padStart(2, '0')}.webp" alt="" width="56" height="56"><b>${cargo}</b></div>`).join('') + '</div></section>');
            if (isStaff) {
                $('#main').querySelectorAll('[data-go="race"]').forEach(b => b.remove());
            }
            if (S.view === 'notis')
                $('#main').insertAdjacentHTML('beforeend', '<button class="btn" id="mark-read">Marcar todos como leídos</button>');
        }
        save();
    }
    render();
    setInterval(() => { if (!S.fin && S.who !== 'admin' && S.view === 'inicio' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        render();
    }
    else if (S.who === 'admin' && S.cfg.avance === 'AUTOMATICO_AL_PLAZO') {
        render();
    } }, 60000);
}

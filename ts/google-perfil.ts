(function () {
    const estado = document.querySelector<HTMLElement>('#estado')!;
    const inscripcion = document.querySelector<HTMLElement>('#inscripcion')!;
    const nuevoEquipo = document.querySelector<HTMLButtonElement>('#nuevoEquipo')!;
    const copiarCodigo = document.querySelector<HTMLButtonElement>('#copiarCodigo')!;
    const formularioInscripcion = document.querySelector<HTMLFormElement>('#formularioInscripcion')!;
    const panelProfesor = document.querySelector<HTMLElement>('#panelProfesor')!;
    const claseProfesor = document.querySelector<HTMLElement>('#claseProfesor')!;
    const formularioEquipo = document.querySelector<HTMLFormElement>('#formularioEquipo')!;
    const nombreEquipo = document.querySelector<HTMLInputElement>('#nombreEquipo')!;
    const partidaEquipo = document.querySelector<HTMLSelectElement>('#partidaEquipo')!;
    const opcionesAlumnos = document.querySelector<HTMLElement>('#opcionesAlumnos')!;
    const listaEquipos = document.querySelector<HTMLUListElement>('#equiposClase')!;
    const avisoEquipo = document.querySelector<HTMLElement>('#avisoEquipo')!;
    const crearEquipo = document.querySelector<HTMLButtonElement>('#crearEquipo')!;
    let claseActualId: number | null = null;
    const avisoClasesProfesor = document.querySelector<HTMLElement>('#avisoClasesProfesor')!;

    type Alumno = { id: number; nom: string | null; correu: string; foto_url: string | null; equip_id: number | null };
    type Equipo = { id: number; nom: string };
    type Partida = { id: number; nom: string; equips: Equipo[] };
    type ClaseProfesor = { id: number; nom: string; codi_alumne: string; alumnes: Alumno[]; partides: Partida[] };

    const api = (ruta: string) => new URL('api/auth/' + ruta, document.baseURI).href;
    const login = () => location.replace(new URL('pages/login.html', document.baseURI).href);

    function abrirFormulario(abierto: boolean) {
        formularioEquipo.hidden = !abierto;
        nuevoEquipo.textContent = abierto ? 'Cancelar' : 'Crear equipo';
        nuevoEquipo.setAttribute('aria-expanded', String(abierto));
        avisoEquipo.hidden = true;
        if (abierto) nombreEquipo.focus();
    }

    nuevoEquipo.addEventListener('click', () => abrirFormulario(formularioEquipo.hidden));

    copiarCodigo.addEventListener('click', async () => {
        const codigo = document.querySelector<HTMLElement>('#codigoAlumnos')!;
        try {
            await navigator.clipboard.writeText(codigo.textContent!);
            copiarCodigo.textContent = 'Copiado';
        } catch {
            copiarCodigo.textContent = 'Copia el código manualmente';
        }
        setTimeout(() => copiarCodigo.textContent = 'Copiar código', 2500);
    });

    function mostrarAlumnos(clase: ClaseProfesor) {
        const lista = document.querySelector<HTMLElement>('#alumnosClase')!;
        lista.replaceChildren();
        const equipos = clase.partides.flatMap(partida => partida.equips);
        for (const alumno of clase.alumnes) {
            const fila = document.createElement('li');
            const identidad = document.createElement('div');
            const nombre = document.createElement('strong');
            nombre.textContent = alumno.nom || alumno.correu;
            const correo = document.createElement('small');
            correo.textContent = alumno.correu;
            identidad.append(nombre, correo);

            if (alumno.foto_url?.startsWith('https://')) {
                const foto = document.createElement('img');
                foto.src = alumno.foto_url;
                foto.alt = '';
                foto.referrerPolicy = 'no-referrer';
                fila.append(foto);
            } else {
                const inicial = document.createElement('b');
                inicial.textContent = nombre.textContent.charAt(0).toUpperCase();
                fila.append(inicial);
            }
            const equipo = document.createElement('span');
            equipo.textContent = equipos.find(item => item.id === alumno.equip_id)?.nom ?? 'Sin equipo';
            if (alumno.equip_id === null) equipo.className = 'libre';
            fila.append(identidad, equipo);
            lista.append(fila);
        }
        if (!clase.alumnes.length) {
            const vacio = document.createElement('li');
            vacio.textContent = 'Todavía no hay alumnos inscritos.';
            lista.append(vacio);
        }
    }

    function mostrarClaseProfesor(clase: ClaseProfesor) {
        claseActualId = clase.id;
        mostrarAlumnos(clase);
        document.querySelector<HTMLElement>('#tituloProfesor')!.textContent = clase.nom;
        document.querySelector<HTMLElement>('#codigoAlumnos')!.textContent = clase.codi_alumne;

        const disponibles = clase.alumnes.filter(alumno => alumno.equip_id === null);
        document.querySelector<HTMLElement>('#resumenClase')!.textContent =
            'Alumnos inscritos: ' + clase.alumnes.length + ' · Sin equipo: ' + disponibles.length;

        const partidaAnterior = partidaEquipo.value;
        partidaEquipo.replaceChildren();
        listaEquipos.replaceChildren();

        for (const partida of clase.partides) {
            partidaEquipo.add(new Option(partida.nom, String(partida.id)));
            for (const equipo of partida.equips) {
                const fila = document.createElement('li');
                const miembros = clase.alumnes
                    .filter(alumno => alumno.equip_id === equipo.id)
                    .map(alumno => alumno.nom || alumno.correu);
                const titulo = document.createElement('strong');
                titulo.textContent = equipo.nom;
                const detalle = document.createElement('small');
                detalle.textContent = partida.nom;
                fila.append(titulo, detalle, miembros.join(' · '));
                listaEquipos.append(fila);
            }
        }
        if (clase.partides.length === 0) {
            partidaEquipo.add(new Option('Se creará la primera partida', ''));
        } else if (clase.partides.some(partida => String(partida.id) === partidaAnterior)) {
            partidaEquipo.value = partidaAnterior;
        }
        document.querySelector<HTMLElement>('#sinEquipos')!.hidden = listaEquipos.children.length > 0;

        opcionesAlumnos.replaceChildren();
        for (const alumno of disponibles) {
            const etiqueta = document.createElement('label');
            const control = document.createElement('input');
            control.type = 'checkbox';
            control.name = 'alumno';
            control.value = String(alumno.id);
            const nombre = alumno.nom && alumno.nom !== alumno.correu ? alumno.nom + ' · ' : '';
            etiqueta.append(control, nombre + alumno.correu);
            opcionesAlumnos.append(etiqueta);
        }

        crearEquipo.disabled = disponibles.length < 2;
        if (disponibles.length < 2) {
            const mensaje = document.createElement('p');
            mensaje.textContent = 'Necesitas al menos 2 alumnos sin equipo.';
            opcionesAlumnos.append(mensaje);
        }
        claseProfesor.hidden = false;
    }

    async function cargarClaseProfesor() {
        panelProfesor.hidden = false;
        avisoClasesProfesor.hidden = false;
        avisoClasesProfesor.textContent = 'Cargando tu clase…';

        const respuesta = await fetch(api('clases-profesor'), { cache: 'no-store' });
        if (respuesta.status === 401) return login();
        if (!respuesta.ok) {
            const datos = await respuesta.json().catch(() => null);
            avisoClasesProfesor.hidden = true;
            throw new Error(datos?.error || 'No se pudo cargar tu clase.');
        }

        const { clases }: { clases: ClaseProfesor[] } = await respuesta.json();
        if (clases.length === 0) {
            location.reload();
            return;
        }

        avisoClasesProfesor.hidden = true;
        mostrarClaseProfesor(clases[0]);
    }

    async function cargarCuenta() {
        try {
            const res = await fetch(api('me'), { cache: 'no-store' });
            if (res.status === 401) return login();
            if (!res.ok) throw new Error('No se ha podido comprobar la sesión.');
            const { usuario } = await res.json();
            // Las cuentas de administración tienen su propia página de gestión.
            if (usuario.rol === 'admin') {
                location.replace(new URL('pages/administracion-clases.html', document.baseURI).href);
                return;
            }
            document.querySelector<HTMLElement>('#nombre')!.textContent = usuario.nombre;
            document.querySelector<HTMLElement>('#email')!.textContent = usuario.email || '';

            const foto = document.querySelector<HTMLImageElement>('#foto')!;
            if (typeof usuario.foto === 'string' && usuario.foto.startsWith('https://')) {
                foto.src = usuario.foto;
                foto.hidden = false;
            }
            document.querySelector<HTMLElement>('#pieCuenta')!.hidden = false;
            estado.hidden = true;

            inscripcion.hidden = true;
            if (usuario.clase === null) {
                inscripcion.hidden = false;
            } else if (usuario.rol === 'profesor') {
                document.body.className = 'panelDocente';
                document.title = usuario.clase + ' · E-SIMULA';
                document.querySelector('main')!.className = 'wrap';
                document.querySelector('main > .brand')!.remove();
                document.querySelector('#contenidoAcceso')!.classList.remove('card');
                document.querySelector<HTMLElement>('#pieCuenta')!.hidden = true;
                mostrarNavegacionGestion(usuario);
                await cargarClaseProfesor();
            } else {
                abrirPerfilAlumno();
            }
        } catch (error) {
            estado.textContent = error instanceof Error
                ? error.message + ' Recarga la página para volver a intentarlo.'
                : 'No se ha podido comprobar la sesión. Recarga la página.';
            estado.hidden = false;
        }
    }

    formularioInscripcion.addEventListener('submit', async evento => {
        evento.preventDefault();
        const codigo = formularioInscripcion.querySelector<HTMLInputElement>('#codigoClase')!.value.trim();
        const mensaje = document.querySelector<HTMLElement>('#mensajeInscripcion')!;
        const boton = formularioInscripcion.querySelector('button')!;
        boton.disabled = true;
        mensaje.hidden = true;
        try {
            const respuesta = await fetch(api('inscripcion-clase'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ codigo })
            });
            if (respuesta.status === 401) return login();
            if (!respuesta.ok) {
                const datos = await respuesta.json().catch(() => null);
                throw new Error(datos?.error || 'No se pudo comprobar el código.');
            }
            // Volvemos a leer la sesión con la clase y el rol ya guardados.
            inscripcion.hidden = true;
            await cargarCuenta();
        } catch (error) {
            mensaje.textContent = error instanceof Error ? error.message : 'No se pudo comprobar el código.';
            mensaje.hidden = false;
        } finally {
            boton.disabled = false;
        }
    });

    formularioEquipo.addEventListener('submit', async evento => {
        evento.preventDefault();
        if (claseActualId === null || crearEquipo.disabled) return;

        avisoEquipo.hidden = false;
        const alumnoIds = Array.from(formularioEquipo.querySelectorAll<HTMLInputElement>('input[name="alumno"]:checked'))
            .map(control => Number(control.value));
        if (alumnoIds.length < 2 || alumnoIds.length > 3) {
            avisoEquipo.textContent = 'Selecciona 2 o 3 alumnos.';
            return;
        }

        nuevoEquipo.disabled = true;
        crearEquipo.disabled = true;
        avisoEquipo.textContent = 'Guardando equipo…';
        try {
            const respuesta = await fetch(api('clases-profesor/' + claseActualId + '/equipos'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nombre: nombreEquipo.value.trim(),
                    partidaId: partidaEquipo.value ? Number(partidaEquipo.value) : null,
                    alumnoIds
                })
            });
            if (respuesta.status === 401) return login();
            const datos = await respuesta.json().catch(() => null);
            if (!respuesta.ok) throw new Error(datos?.error || 'No se pudo crear el equipo.');

            nombreEquipo.value = '';
            abrirFormulario(false);
            avisoEquipo.hidden = false;
            avisoEquipo.textContent = 'Equipo creado.';
            try {
                await cargarClaseProfesor();
            } catch {
                avisoEquipo.textContent = 'Equipo creado. Recarga la página para ver la lista actualizada.';
                avisoClasesProfesor.hidden = true;
            }
        } catch (error) {
            avisoEquipo.textContent = error instanceof Error ? error.message : 'No se pudo crear el equipo.';
            crearEquipo.disabled = false;
        } finally {
            nuevoEquipo.disabled = false;
        }
    });

    async function cerrarSesion(evento: Event) {
        evento.preventDefault();
        try {
            const res = await fetch(api('logout'), { method: 'POST' });
            if (!res.ok) throw new Error();
            sessionStorage.removeItem('paddock-rol');
            login();
        } catch {
            estado.textContent = 'No se ha podido cerrar la sesión. Inténtalo otra vez.';
            estado.hidden = false;
        }
    }

    document.querySelector('#logout')!.addEventListener('click', cerrarSesion);
    document.querySelector('#salirProfesor')!.addEventListener('click', cerrarSesion);

    function abrirPerfilAlumno() {
        sessionStorage.setItem('paddock-google', '1');
        sessionStorage.setItem('paddock-rol', 'alumno');
        location.replace(new URL('pages/perfil.html', document.baseURI).href);
    }

    window.addEventListener('pageshow', evento => {
        if (evento.persisted) location.reload();
    });
    void cargarCuenta();
})();

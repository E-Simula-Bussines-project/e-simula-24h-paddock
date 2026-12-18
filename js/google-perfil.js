(function () {
    const estado = document.querySelector('#estado');
    const inscripcion = document.querySelector('#inscripcion');
    const cuenta = document.querySelector('#cuenta');
    const formularioInscripcion = document.querySelector('#formularioInscripcion');
    const panelProfesor = document.querySelector('#panelProfesor');
    const claseProfesor = document.querySelector('#claseProfesor');
    const formularioEquipo = document.querySelector('#formularioEquipo');
    const nombreEquipo = document.querySelector('#nombreEquipo');
    const partidaEquipo = document.querySelector('#partidaEquipo');
    const opcionesAlumnos = document.querySelector('#opcionesAlumnos');
    const listaEquipos = document.querySelector('#equiposClase');
    const avisoEquipo = document.querySelector('#avisoEquipo');
    const crearEquipo = document.querySelector('#crearEquipo');
    let claseActualId = null;
    const avisoClasesProfesor = document.querySelector('#avisoClasesProfesor');
    const api = (ruta) => new URL('api/auth/' + ruta, document.baseURI).href;
    const login = () => location.replace(new URL('pages/login.html', document.baseURI).href);
    async function enviarFormulario(ruta, datos, formulario, mensaje, alCompletar) {
        const boton = formulario.querySelector('button');
        boton.disabled = true;
        mensaje.hidden = true;
        try {
            const respuesta = await fetch(api(ruta), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            if (respuesta.status === 401)
                return login();
            if (!respuesta.ok) {
                const datosError = await respuesta.json().catch(() => null);
                throw new Error(datosError?.error || 'No se pudo completar la petición.');
            }
            const { rol } = await respuesta.json();
            alCompletar(rol);
        }
        catch (error) {
            mensaje.textContent = error instanceof Error ? error.message : 'No se pudo completar la petición.';
            mensaje.hidden = false;
        }
        finally {
            boton.disabled = false;
        }
    }
    function mostrarClaseProfesor(clase) {
        claseActualId = clase.id;
        document.querySelector('#tituloProfesor').textContent = clase.nom;
        document.querySelector('#codigoAlumnos').textContent = clase.codi_alumne;
        const disponibles = clase.alumnes.filter(alumno => alumno.equip_id === null);
        document.querySelector('#resumenClase').textContent =
            'Alumnos inscritos: ' + clase.alumnes.length + ' · Sin equipo: ' + disponibles.length;
        const alumnosClase = document.querySelector('#alumnosClase');
        alumnosClase.replaceChildren();
        for (const alumno of clase.alumnes) {
            const fila = document.createElement('li');
            if (alumno.foto_url?.startsWith('https://')) {
                const fotoAlumno = document.createElement('img');
                fotoAlumno.src = alumno.foto_url;
                fotoAlumno.alt = '';
                fotoAlumno.width = 32;
                fotoAlumno.height = 32;
                fila.append(fotoAlumno, ' ');
            }
            const nombre = alumno.nom && alumno.nom !== alumno.correu ? alumno.nom + ' · ' : '';
            fila.append(nombre + alumno.correu);
            alumnosClase.append(fila);
        }
        if (clase.alumnes.length === 0) {
            const fila = document.createElement('li');
            fila.textContent = 'Todavía no hay alumnos en esta clase.';
            alumnosClase.append(fila);
        }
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
                fila.textContent = equipo.nom + ' (' + partida.nom + ') · ' + miembros.join(', ');
                listaEquipos.append(fila);
            }
        }
        if (clase.partides.length === 0) {
            partidaEquipo.add(new Option('Se creará la primera partida', ''));
        }
        else if (clase.partides.some(partida => String(partida.id) === partidaAnterior)) {
            partidaEquipo.value = partidaAnterior;
        }
        document.querySelector('#sinEquipos').hidden = listaEquipos.children.length > 0;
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
        if (respuesta.status === 401)
            return login();
        if (!respuesta.ok) {
            const datos = await respuesta.json().catch(() => null);
            throw new Error(datos?.error || 'No se pudo cargar tu clase.');
        }
        const { clases } = await respuesta.json();
        if (clases.length === 0) {
            avisoClasesProfesor.textContent = 'Introduce el código de profesor para vincular tu clase.';
            inscripcion.hidden = false;
            return;
        }
        avisoClasesProfesor.hidden = true;
        mostrarClaseProfesor(clases[0]);
    }
    async function cargarCuenta() {
        try {
            const res = await fetch(api('me'), { cache: 'no-store' });
            if (res.status === 401)
                return login();
            if (!res.ok)
                throw new Error('No se ha podido comprobar la sesión.');
            const { usuario } = await res.json();
            // Las cuentas de administración tienen su propia página de gestión.
            if (usuario.rol === 'admin') {
                location.replace(new URL('pages/administracion-clases.html', document.baseURI).href);
                return;
            }
            document.querySelector('#nombre').textContent = usuario.nombre;
            document.querySelector('#email').textContent = usuario.email || '';
            const foto = document.querySelector('#foto');
            if (typeof usuario.foto === 'string' && usuario.foto.startsWith('https://')) {
                foto.src = usuario.foto;
                foto.hidden = false;
            }
            document.querySelector('#pieCuenta').hidden = false;
            estado.hidden = true;
            inscripcion.hidden = true;
            cuenta.hidden = true;
            if (usuario.rol === 'profesor') {
                await cargarClaseProfesor();
            }
            else if (!usuario.clase) {
                inscripcion.hidden = false;
            }
            else {
                document.querySelector('#claseActual').textContent = 'Clase: ' + usuario.clase;
                cuenta.hidden = false;
            }
        }
        catch (error) {
            estado.textContent = error instanceof Error
                ? error.message + ' Recarga la página para volver a intentarlo.'
                : 'No se ha podido comprobar la sesión. Recarga la página.';
            estado.hidden = false;
        }
    }
    formularioInscripcion.addEventListener('submit', evento => {
        evento.preventDefault();
        const codigo = formularioInscripcion.querySelector('#codigoClase').value.trim();
        const mensaje = document.querySelector('#mensajeInscripcion');
        void enviarFormulario('inscripcion-clase', { codigo }, formularioInscripcion, mensaje, rol => {
            if (rol === 'profesor') {
                formularioInscripcion.reset();
                void cargarCuenta();
            }
            else {
                abrirSimulador();
            }
        });
    });
    formularioEquipo.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        if (claseActualId === null || crearEquipo.disabled)
            return;
        avisoEquipo.hidden = false;
        const alumnoIds = Array.from(formularioEquipo.querySelectorAll('input[name="alumno"]:checked'))
            .map(control => Number(control.value));
        if (alumnoIds.length < 2 || alumnoIds.length > 3) {
            avisoEquipo.textContent = 'Selecciona 2 o 3 alumnos.';
            return;
        }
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
            if (respuesta.status === 401)
                return login();
            const datos = await respuesta.json().catch(() => null);
            if (!respuesta.ok)
                throw new Error(datos?.error || 'No se pudo crear el equipo.');
            nombreEquipo.value = '';
            avisoEquipo.textContent = 'Equipo creado.';
            try {
                await cargarClaseProfesor();
            }
            catch {
                avisoEquipo.textContent = 'Equipo creado. Recarga la página para ver la lista actualizada.';
                avisoClasesProfesor.hidden = true;
            }
        }
        catch (error) {
            avisoEquipo.textContent = error instanceof Error ? error.message : 'No se pudo crear el equipo.';
            crearEquipo.disabled = false;
        }
    });
    document.querySelector('#logout').addEventListener('click', async () => {
        try {
            const res = await fetch(api('logout'), { method: 'POST' });
            if (!res.ok)
                throw new Error();
            sessionStorage.removeItem('paddock-rol');
            login();
        }
        catch {
            estado.textContent = 'No se ha podido cerrar la sesión. Inténtalo otra vez.';
            estado.hidden = false;
        }
    });
    function abrirSimulador() {
        sessionStorage.setItem('paddock-rol', 'alumno');
        location.replace(new URL('index.html', document.baseURI).href);
    }
    document.querySelector('#demo').addEventListener('click', abrirSimulador);
    void cargarCuenta();
})();

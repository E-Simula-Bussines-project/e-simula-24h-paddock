(function () {
    const estado = document.querySelector<HTMLElement>('#estado')!;
    const inscripcion = document.querySelector<HTMLElement>('#inscripcion')!;
    const cuenta = document.querySelector<HTMLElement>('#cuenta')!;
    const formularioInscripcion = document.querySelector<HTMLFormElement>('#formularioInscripcion')!;
    const formularioProfesor = document.querySelector<HTMLFormElement>('#formularioProfesor')!;
    const panelProfesor = document.querySelector<HTMLElement>('#panelProfesor')!;
    const clasesProfesor = document.querySelector<HTMLElement>('#clasesProfesor')!;
    const avisoClasesProfesor = document.querySelector<HTMLElement>('#avisoClasesProfesor')!;

    type Alumno = { nom: string | null; correu: string; foto_url: string | null };
    type ClaseProfesor = { id: number; nom: string; alumnes: Alumno[] };

    const api = (ruta: string) => new URL('api/auth/' + ruta, document.baseURI).href;
    const login = () => location.replace(new URL('pages/login.html', document.baseURI).href);

    async function enviarFormulario(
        ruta: string,
        datos: Record<string, string>,
        formulario: HTMLFormElement,
        mensaje: HTMLElement,
        alCompletar: () => void
    ) {
        const boton = formulario.querySelector<HTMLButtonElement>('button')!;
        boton.disabled = true;
        mensaje.hidden = true;

        try {
            const respuesta = await fetch(api(ruta), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            if (respuesta.status === 401) return login();
            if (!respuesta.ok) {
                const datosError = await respuesta.json().catch(() => null);
                throw new Error(datosError?.error || 'No se pudo completar la petición.');
            }
            alCompletar();
        } catch (error) {
            mensaje.textContent = error instanceof Error ? error.message : 'No se pudo completar la petición.';
            mensaje.hidden = false;
        } finally {
            boton.disabled = false;
        }
    }

    async function cargarClasesProfesor() {
        panelProfesor.hidden = false;
        avisoClasesProfesor.hidden = false;
        avisoClasesProfesor.textContent = 'Cargando clases…';

        const respuesta = await fetch(api('clases-profesor'), { cache: 'no-store' });
        if (respuesta.status === 401) return login();
        if (!respuesta.ok) throw new Error('No se pudieron cargar tus clases.');

        const { clases }: { clases: ClaseProfesor[] } = await respuesta.json();
        clasesProfesor.replaceChildren();
        for (const clase of clases) {
            const detalle = document.createElement('details');
            const titulo = document.createElement('summary');
            titulo.textContent = clase.nom + ' · ' + clase.alumnes.length + ' inscritos';
            detalle.append(titulo);

            const lista = document.createElement('ul');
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
                lista.append(fila);
            }

            if (clase.alumnes.length === 0) {
                const mensaje = document.createElement('p');
                mensaje.textContent = 'Todavía no hay alumnos en esta clase.';
                detalle.append(mensaje);
            } else {
                detalle.append(lista);
            }
            clasesProfesor.append(detalle);
        }
        avisoClasesProfesor.hidden = clases.length > 0;
        avisoClasesProfesor.textContent = 'Todavía no tienes clases vinculadas.';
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

            document.querySelector<HTMLElement>('#inscripcionProfesor')!.hidden = false;
            inscripcion.hidden = true;
            cuenta.hidden = true;

            if (usuario.rol === 'profesor') {
                await cargarClasesProfesor();
            } else if (!usuario.clase) {
                inscripcion.hidden = false;
            } else {
                document.querySelector<HTMLElement>('#claseActual')!.textContent = 'Clase: ' + usuario.clase;
                cuenta.hidden = false;
            }
        } catch (error) {
            estado.textContent = error instanceof Error
                ? error.message + ' Recarga la página para volver a intentarlo.'
                : 'No se ha podido comprobar la sesión. Recarga la página.';
            estado.hidden = false;
        }
    }

    formularioInscripcion.addEventListener('submit', evento => {
        evento.preventDefault();
        const codigo = formularioInscripcion.querySelector<HTMLInputElement>('#codigoClase')!.value.trim();
        const mensaje = document.querySelector<HTMLElement>('#mensajeInscripcion')!;
        // Entramos en el simulador únicamente cuando el servidor confirma la inscripción.
        void enviarFormulario('inscripcion-clase', { codigo }, formularioInscripcion, mensaje, abrirSimulador);
    });

    formularioProfesor.addEventListener('submit', evento => {
        evento.preventDefault();
        const codigo = formularioProfesor.querySelector<HTMLInputElement>('#codigoProfesor')!.value.trim();
        const mensaje = document.querySelector<HTMLElement>('#mensajeProfesor')!;
        void enviarFormulario('inscripcion-profesor', { codigo }, formularioProfesor, mensaje, () => {
            formularioProfesor.reset();
            void cargarCuenta();
        });
    });

    document.querySelector<HTMLButtonElement>('#logout')!.addEventListener('click', async () => {
        try {
            const res = await fetch(api('logout'), { method: 'POST' });
            if (!res.ok) throw new Error();
            sessionStorage.removeItem('paddock-rol');
            login();
        } catch {
            estado.textContent = 'No se ha podido cerrar la sesión. Inténtalo otra vez.';
            estado.hidden = false;
        }
    });

    function abrirSimulador() {
        sessionStorage.setItem('paddock-rol', 'alumno');
        location.replace(new URL('index.html', document.baseURI).href);
    }

    document.querySelector<HTMLButtonElement>('#demo')!.addEventListener('click', abrirSimulador);
    void cargarCuenta();
})();

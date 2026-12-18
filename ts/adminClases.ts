(function () {
    type Clase = { id: number; nom: string; codi_alumne: string; codi_professor: string };

    type Alumno = { nom: string | null; correu: string; foto_url: string | null;};

    const formulario = document.querySelector<HTMLFormElement>('#formularioClase')!;
    const nombreClase = document.querySelector<HTMLInputElement>('#nombreClase')!;
    const botonCrear = formulario.querySelector<HTMLButtonElement>('button')!;
    const avisoPagina = document.querySelector<HTMLElement>('#avisoPagina')!;
    const avisoCreacion = document.querySelector<HTMLElement>('#avisoCreacion')!;
    const panel = document.querySelector<HTMLElement>('#panelClases')!;
    const lista = document.querySelector<HTMLUListElement>('#listaClases')!;
    const sinClases = document.querySelector<HTMLElement>('#sinClases')!;
    const plantilla = document.querySelector<HTMLTemplateElement>('#plantillaClase')!;
    const dialogoEliminar = document.querySelector<HTMLDialogElement>('#dialogoEliminar')!;
    const formularioEliminar = document.querySelector<HTMLFormElement>('#formularioEliminar')!;
    const avisoEliminar = document.querySelector<HTMLElement>('#avisoEliminar')!;
    const cancelarEliminar = document.querySelector<HTMLButtonElement>('#cancelarEliminar')!;
    const confirmarEliminar = document.querySelector<HTMLButtonElement>('#confirmarEliminar')!;
    let claseSeleccionada: { clase: Clase; fila: HTMLLIElement } | undefined;

    function mostrarAviso(aviso: HTMLElement, mensaje: string) {
        aviso.textContent = mensaje;
        aviso.hidden = false;
    }

    async function consultar(ruta: string, opciones?: RequestInit) {
        const respuesta = await fetch('/api/auth/' + ruta, { cache: 'no-store', ...opciones });
        if (respuesta.status === 401) {
            location.replace(new URL('pages/login.html', document.baseURI).href);
            return null;
        }
        if (respuesta.status === 403) {
            location.replace(new URL('pages/google-perfil.html', document.baseURI).href);
            return null;
        }
        if (!respuesta.ok) {
            const datos = await respuesta.json().catch(() => null);
            throw new Error(datos?.error || 'No se pudo completar la petición.');
        }
        return respuesta;
    }

    function mostrarClase(clase: Clase) {
        const fila = plantilla.content.cloneNode(true) as DocumentFragment;
        fila.querySelector('[data-nombre]')!.textContent = clase.nom;
        fila.querySelector('[data-codigo-alumno]')!.textContent = clase.codi_alumne;
        fila.querySelector('[data-codigo-profesor]')!.textContent = clase.codi_professor;

        const eliminar = fila.querySelector<HTMLButtonElement>('[data-eliminar]')!;
        const elemento = fila.querySelector<HTMLLIElement>('li')!;
        eliminar.setAttribute('aria-label', 'Eliminar clase ' + clase.nom);
        eliminar.addEventListener('click', () => {
            claseSeleccionada = { clase, fila: elemento };
            document.querySelector<HTMLElement>('#nombreEliminar')!.textContent = clase.nom;
            avisoEliminar.hidden = true;
            dialogoEliminar.showModal();
        });

        const aviso = fila.querySelector<HTMLElement>('[data-aviso-copia]')!;
        // Los dos códigos se comparten por separado; cada botón copia solo el suyo.
        for (const [selector, tipo, codigo] of [
            ['[data-copiar-alumno]', 'alumnado', clase.codi_alumne],
            ['[data-copiar-profesor]', 'profesorado', clase.codi_professor]
        ]) {
            const boton = fila.querySelector<HTMLButtonElement>(selector)!;
            boton.setAttribute('aria-label', 'Copiar código de ' + tipo + ' de ' + clase.nom);
            boton.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(codigo);
                    mostrarAviso(aviso, 'Código de ' + tipo + ' copiado.');
                } catch {
                    mostrarAviso(aviso, 'Selecciona el código para copiarlo manualmente.');
                }
            });
        }
        const alumnos = fila.querySelector<HTMLDetailsElement>('[data-alumnos]')!;
        const listado = alumnos.querySelector<HTMLUListElement>('[data-lista-alumnos]')!;
        const avisoAlumnos = alumnos.querySelector<HTMLElement>('[data-aviso-alumnos]')!;
        let cargandoAlumnos = false;

        alumnos.addEventListener('toggle', async () => {
            if (!alumnos.open || cargandoAlumnos) return;

            cargandoAlumnos = true;
            listado.hidden = true;
            listado.replaceChildren();
            mostrarAviso(avisoAlumnos, 'Cargando alumnos…');

            try {
                const respuesta = await consultar('clases/' + clase.id + '/alumnos');
                if (!respuesta) return;

                const { alumnos: inscritos }: { alumnos: Alumno[] } = await respuesta.json();
                if (inscritos.length === 0) {
                    mostrarAviso(avisoAlumnos, 'Todavía no hay alumnos en esta clase.');
                    return;
                }

                for (const alumno of inscritos) {
                    const item = document.createElement('li');
                    item.className = 'filaAlumno';

                    if (alumno.foto_url?.startsWith('https://')) {
                        const fotoAlumno = document.createElement('img');
                        fotoAlumno.className = 'fotoAlumno';
                        fotoAlumno.src = alumno.foto_url;
                        fotoAlumno.alt = '';
                        item.append(fotoAlumno);
                    }

                    const datosAlumno = document.createElement('div');
                    datosAlumno.className = 'datosAlumno';

                    if (alumno.nom && alumno.nom !== alumno.correu) {
                        const nombreAlumno = document.createElement('strong');
                        nombreAlumno.className = 'nombreAlumno';
                        nombreAlumno.textContent = alumno.nom;
                        datosAlumno.append(nombreAlumno);
                    }

                    const correoAlumno = document.createElement('span');
                    correoAlumno.className = 'correoAlumno';
                    correoAlumno.textContent = alumno.correu;
                    datosAlumno.append(correoAlumno);

                    item.append(datosAlumno);
                    listado.append(item);
                }
                avisoAlumnos.hidden = true;
                listado.hidden = false;
            } catch (error) {
                mostrarAviso(avisoAlumnos, error instanceof Error ? error.message : 'No se pudieron cargar los alumnos.');
            } finally {
                cargandoAlumnos = false;
            }
        });

        lista.append(fila);
    }

    async function iniciar() {
        try {
            const cuenta = await consultar('me');
            if (!cuenta) return;
            const { usuario } = await cuenta.json();
            if (usuario.rol !== 'admin') {
                location.replace(new URL('pages/google-perfil.html', document.baseURI).href);
                return;
            }
            document.querySelector<HTMLElement>('#nombreAdmin')!.textContent = usuario.nombre;

            const respuesta = await consultar('clases');
            if (!respuesta) return;
            const { clases }: { clases: Clase[] } = await respuesta.json();
            clases.forEach(mostrarClase);
            sinClases.hidden = clases.length > 0;
            avisoPagina.hidden = true;
            panel.hidden = false;
        } catch (error) {
            mostrarAviso(avisoPagina, error instanceof Error ? error.message : 'No se pudo abrir la administración.');
        }
    }

    formulario.addEventListener('submit', async evento => {
        evento.preventDefault();
        botonCrear.disabled = true;
        avisoCreacion.hidden = true;
        try {
            const respuesta = await consultar('clases', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre: nombreClase.value.trim() })
            });
            if (!respuesta) return;

            const { clase }: { clase: Clase } = await respuesta.json();
            mostrarClase(clase);
            sinClases.hidden = true;
            formulario.reset();
            mostrarAviso(avisoCreacion, 'Clase creada. Ya puedes compartir sus dos códigos.');
        } catch (error) {
            mostrarAviso(avisoCreacion, error instanceof Error ? error.message : 'No se pudo crear la clase.');
        } finally {
            botonCrear.disabled = false;
        }
    });

    cancelarEliminar.addEventListener('click', () => dialogoEliminar.close());
    dialogoEliminar.addEventListener('cancel', evento => {
        if (confirmarEliminar.disabled) evento.preventDefault();
    });
    dialogoEliminar.addEventListener('close', () => { claseSeleccionada = undefined; });

    formularioEliminar.addEventListener('submit', async evento => {
        evento.preventDefault();
        if (!claseSeleccionada || confirmarEliminar.disabled) return;

        const { clase, fila } = claseSeleccionada;
        confirmarEliminar.disabled = true;
        cancelarEliminar.disabled = true;
        avisoEliminar.hidden = true;

        try {
            const respuesta = await consultar('clases/' + clase.id, { method: 'DELETE' });
            if (!respuesta) return;
            dialogoEliminar.close();
            fila.remove();
            sinClases.hidden = lista.children.length > 0;
            mostrarAviso(avisoPagina, 'Clase eliminada: ' + clase.nom + '.');
            nombreClase.focus();
        } catch (error) {
            mostrarAviso(avisoEliminar, error instanceof Error ? error.message : 'No se pudo eliminar la clase.');
        } finally {
            confirmarEliminar.disabled = false;
            cancelarEliminar.disabled = false;
        }
    });

    document.querySelector<HTMLButtonElement>('#cerrarSesion')!.addEventListener('click', async () => {
        try {
            const respuesta = await consultar('logout', { method: 'POST' });
            if (respuesta) {
                sessionStorage.removeItem('paddock-rol');
                location.replace(new URL('pages/login.html', document.baseURI).href);
            }
        } catch {
            mostrarAviso(avisoPagina, 'No se ha podido cerrar la sesión. Inténtalo otra vez.');
        }
    });

    void iniciar();
})();

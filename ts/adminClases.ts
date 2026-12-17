(function () {
    type Clase = { nom: string; codi_alumne: string; codi_professor: string };

    const formulario = document.querySelector<HTMLFormElement>('#formularioClase')!;
    const nombreClase = document.querySelector<HTMLInputElement>('#nombreClase')!;
    const botonCrear = formulario.querySelector<HTMLButtonElement>('button')!;
    const avisoPagina = document.querySelector<HTMLElement>('#avisoPagina')!;
    const avisoCreacion = document.querySelector<HTMLElement>('#avisoCreacion')!;
    const panel = document.querySelector<HTMLElement>('#panelClases')!;
    const lista = document.querySelector<HTMLUListElement>('#listaClases')!;
    const sinClases = document.querySelector<HTMLElement>('#sinClases')!;
    const plantilla = document.querySelector<HTMLTemplateElement>('#plantillaClase')!;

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

(async function () {
    const contenido = document.querySelector<HTMLElement>('#app')!;

    type Companero = { nom: string | null; foto_url: string | null };

    function mostrarCompaneros(lista: HTMLElement, companeros: Companero[]) {
        for (const companero of companeros) {
            const fila = document.createElement('li');
            const nombre = companero.nom || 'Compañero de escudería';
            const foto = document.createElement('img');
            mostrarFotoUsuario(foto, companero.foto_url, nombre);
            fila.append(foto, nombre);
            lista.append(fila);
        }
    }

    function cargarScript(ruta: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = ruta;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('No se pudo cargar ' + ruta));
            document.body.append(script);
        });
    }

    try {
        const respuesta = await fetch('/api/auth/me', { cache: 'no-store' });

        // Si no hay sesión de Google o el servidor es estático, se carga el perfil de demostración.
        if (respuesta.status === 401 || respuesta.status === 404) {
            await cargarScript('js/perfil.js');
        } else {
            if (!respuesta.ok) throw new Error('No se pudo consultar la sesión');

            const { usuario } = await respuesta.json();
            const plantilla = document.querySelector<HTMLTemplateElement>('#plantillaPerfilAlumno')!;
            const tarjeta = plantilla.content.cloneNode(true) as DocumentFragment;
            tarjeta.querySelector('#nombrePerfilAlumno')!.textContent = usuario.nombre;
            tarjeta.querySelector('#correoPerfilAlumno')!.textContent = usuario.email;

            // El aviso de equipo depende de si el alumno ya pertenece a una clase.
            if (usuario.clase) {
                tarjeta.querySelector('#clasePerfilAlumno')!.textContent = usuario.clase;

                const equipo = tarjeta.querySelector('#equipoPerfilAlumno')!;
                if (usuario.equipo) {
                    const etiqueta = document.createElement('span');
                    etiqueta.textContent = 'Escudería: ';
                    equipo.replaceChildren(etiqueta, usuario.equipo);
                    const titulo = tarjeta.querySelector<HTMLElement>('#tituloCompaneros')!;
                    const cantidad = usuario.companeros?.length ?? 0;
                    titulo.textContent = cantidad === 1 ? 'Compañero' : 'Compañeros';
                    titulo.hidden = cantidad === 0;
                    equipo.classList.remove('empty');
                    mostrarCompaneros(tarjeta.querySelector<HTMLElement>('#companerosEquipo')!, usuario.companeros ?? []);
                } else {
                    equipo.textContent = 'El profesor aún no te ha asignado una escudería.';
                }
            }

            const cabecera = document.querySelector<HTMLAnchorElement>('#usr')!;
            const nombre = document.createElement('b');
            nombre.textContent = usuario.nombre;
            const texto = document.createElement('span');
            texto.append(nombre);
            cabecera.replaceChildren(texto);
            cabecera.setAttribute('aria-label', 'Mi perfil: ' + usuario.nombre);
            cabecera.hidden = false;

            const foto = tarjeta.querySelector<HTMLImageElement>('#fotoPerfilAlumno')!;
            mostrarFotoUsuario(foto, usuario.foto, usuario.nombre);
            const fotoCabecera = document.createElement('img');
            mostrarFotoUsuario(fotoCabecera, usuario.foto, usuario.nombre);
            cabecera.append(fotoCabecera);

            document.querySelector('.rolebar')?.remove();
            document.querySelector('#who')?.remove();
            contenido.replaceChildren(tarjeta);
        }
    } catch (error) {
        console.error('Error al cargar el perfil', error);
        contenido.textContent = 'No se ha podido cargar tu perfil. Recarga la página.';
    }

    try {
        await cargarScript('js/cliente.js');
        await cargarScript('js/menu.js');
        await cargarScript('js/pwa.js');
    } catch (error) {
        console.error('Error al cargar la navegación del perfil', error);
    }
})();

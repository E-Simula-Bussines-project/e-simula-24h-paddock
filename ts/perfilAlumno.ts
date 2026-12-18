(async function () {
    const contenido = document.querySelector<HTMLElement>('#app')!;

    type Companero = { nom: string | null; foto_url: string | null };

    function mostrarCompaneros(lista: HTMLElement, companeros: Companero[]) {
        for (const [indice, companero] of companeros.entries()) {
            const fila = document.createElement('li');
            const nombre = companero.nom || 'Compañero de equipo';
            const inicial = document.createElement('span');
            inicial.textContent = nombre.charAt(0).toUpperCase();
            inicial.setAttribute('aria-hidden', 'true');
            const foto = document.createElement('img');
            foto.alt = '';
            foto.referrerPolicy = 'no-referrer';
            const url = companero.foto_url || '';
            // Usamos las fotos de demostración del proyecto si falta la de Google.
            const fotoDemo = 'assets/usuario-' + String(indice + 1).padStart(2, '0') + '.webp';
            const esLocal = /^assets\/usuario-(0[1-9]|1[0-8])\.webp$/.test(url);
            foto.onerror = () => {
                foto.onerror = () => foto.replaceWith(inicial);
                foto.src = fotoDemo;
            };
            foto.src = url.startsWith('https://') || esLocal ? url : fotoDemo;
            fila.append(foto);
            fila.append(nombre);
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
                    etiqueta.textContent = 'Equipo: ';
                    equipo.replaceChildren(etiqueta, usuario.equipo);
                    const titulo = tarjeta.querySelector<HTMLElement>('#tituloCompaneros')!;
                    const cantidad = usuario.companeros?.length ?? 0;
                    titulo.textContent = cantidad === 1 ? 'Compañero' : 'Compañeros';
                    titulo.hidden = cantidad === 0;
                    equipo.classList.remove('empty');
                    mostrarCompaneros(tarjeta.querySelector<HTMLElement>('#companerosEquipo')!, usuario.companeros ?? []);
                } else {
                    equipo.textContent = 'El profesor aún no te ha asignado un equipo.';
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
            if (typeof usuario.foto === 'string' && usuario.foto.startsWith('https://')) {
                foto.src = usuario.foto;
                const fotoCabecera = foto.cloneNode() as HTMLImageElement;
                fotoCabecera.removeAttribute('id');
                cabecera.append(fotoCabecera);
            } else {
                foto.parentElement!.remove();
            }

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

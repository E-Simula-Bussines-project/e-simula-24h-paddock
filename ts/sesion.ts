(function () {
    // Este rol solo controla la navegación de las pantallas de prueba.
    const rol = sessionStorage.getItem('paddock-rol');
    const pagina = location.pathname.split('/').pop();
    const requerido = ['profesor.html','gestion-profesor.html'].includes(pagina) ? 'profesor' : ['admin.html','gestion-admin.html'].includes(pagina) ? 'admin' : 'alumno';
    if (requerido === 'alumno') {
        document.addEventListener('DOMContentLoaded', () => {
            const menu = document.querySelector('#main-menu, #nav');
            if (!menu) return;

            // El simulador vuelve a generar los enlaces al cambiar de ronda.
            function desactivarOpciones() {
                menu!.querySelectorAll('a:not([href="pages/login.html"])').forEach(enlace => {
                    enlace.removeAttribute('href');
                    enlace.removeAttribute('data-v');
                    enlace.setAttribute('aria-disabled', 'true');
                    enlace.setAttribute('role', 'link');
                });
            }
            desactivarOpciones();
            new MutationObserver(desactivarOpciones).observe(menu, { childList: true });
        });
    }
    if (rol !== requerido) location.replace(new URL('pages/login.html', document.baseURI).href);
})();
    // La cabecera está en el cuerpo de la página. Esperamos a que exista antes de buscarla.
    document.addEventListener('DOMContentLoaded', async () => {
        const nombreCabecera = document.querySelector<HTMLElement>('#nombreCabecera');
        const accesoGoogle = sessionStorage.getItem('paddock-google') === '1';
        if (!nombreCabecera && !accesoGoogle) return;
        const selectorDemo = document.querySelector<HTMLElement>('#demo-role');
        if (selectorDemo && accesoGoogle) selectorDemo.hidden = true;

        try {
            const respuesta = await fetch('/api/auth/me');
            if (respuesta.status === 401 && accesoGoogle) {
                location.replace(new URL('pages/login.html', document.baseURI).href);
                return;
            }
            if (!respuesta.ok || !nombreCabecera) return;

            const { usuario } = await respuesta.json();
            nombreCabecera.textContent = usuario.nombre;

            const fotoCabecera = document.querySelector<HTMLImageElement>('#fotoCabecera');
            if (fotoCabecera) mostrarFotoUsuario(fotoCabecera, usuario.foto, usuario.nombre);
        } catch (error) {
            console.error('Error al cargar el nombre', error);
        }
    });


// El enlace del simulador también debe cerrar la cookie de Google.
document.addEventListener('click', async evento => {
    if (!(evento.target instanceof Element)) return;
    const enlace = evento.target.closest<HTMLAnchorElement>('a[href="pages/login.html"]');
    if (!enlace || !sessionStorage.getItem('paddock-google')) return;
    evento.preventDefault();
    try {
        const respuesta = await fetch(new URL('api/auth/logout', document.baseURI), { method: 'POST' });
        if (!respuesta.ok) throw new Error();
        sessionStorage.removeItem('paddock-google');
        sessionStorage.removeItem('paddock-rol');
        location.replace(enlace.href);
    } catch {
        alert('No se pudo cerrar la sesión. Inténtalo otra vez.');
    }
});

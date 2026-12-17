(function () {
    // Este rol solo controla la navegación de las pantallas de prueba.
    const rol = sessionStorage.getItem('paddock-rol');
    const pagina = location.pathname.split('/').pop();
    const requerido = ['profesor.html','gestion-profesor.html'].includes(pagina) ? 'profesor' : ['admin.html','gestion-admin.html'].includes(pagina) ? 'admin' : 'alumno';
    if (rol !== requerido) location.replace(new URL('pages/login.html', document.baseURI).href);
})();
    // La cabecera está en el cuerpo de la página. Esperamos a que exista antes de buscarla.
    document.addEventListener('DOMContentLoaded', async () => {
        const nombreCabecera = document.querySelector<HTMLElement>('#nombreCabecera');
        if (!nombreCabecera) return;

        try {
            const respuesta = await fetch('/api/auth/me');
            if (!respuesta.ok) return;

            const { usuario } = await respuesta.json();
            nombreCabecera.textContent = usuario.nombre;

            const fotoCabecera = document.querySelector<HTMLImageElement>('#fotoCabecera');
            if (fotoCabecera && typeof usuario.foto === 'string' && usuario.foto.startsWith('https://')) {
                fotoCabecera.src = usuario.foto;
            }
        } catch (error) {
            console.error('Error al cargar el nombre', error);
        }
    });


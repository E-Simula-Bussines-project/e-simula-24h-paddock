(function () {
    const rol = sessionStorage.getItem('paddock-rol');
    const pagina = location.pathname.split('/').pop();
    const requerido = ['profesor.html', 'gestion-profesor.html'].includes(pagina) ? 'profesor' : ['admin.html', 'gestion-admin.html'].includes(pagina) ? 'admin' : 'alumno';
    if (rol !== requerido)
        location.replace(new URL('pages/login.html', document.baseURI).href);
})();

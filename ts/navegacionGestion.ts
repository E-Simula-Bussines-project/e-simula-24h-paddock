// Los paneles usan el mismo menú plegable y los mismos estilos que el perfil.
(function () {
    const contenedor = document.querySelector<HTMLElement>('#navegacionGestion')!;
    const esAdmin = contenedor.dataset.rol === 'admin';
    const inicio = esAdmin ? 'pages/administracion-clases.html' : 'pages/google-perfil.html';
    const enlaces = esAdmin
        ? [['Clases', inicio], ['Nueva clase', '#tituloNueva'], ['Clases creadas', '#tituloListado']]
        : [['Mi clase', inicio], ['Alumnos', '#tituloAlumnos'], ['Equipos', '#tituloEquipos']];

    contenedor.innerHTML = `
        <header class="bar">
            <div class="in">
                <button type="button" class="menu-toggle" id="menu-toggle" aria-controls="main-menu" aria-label="Menú">
                    <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <path d="M4 6h16M4 12h16M4 18h16"/>
                    </svg>
                </button>
                <a class="brand" href="${inicio}">
                    <img class="official-logo" src="assets/oficial-logo.png" alt="E-SIMULA 24H Paddock">
                </a>
                <div class="header-right">
                    <a class="usr" href="${inicio}">
                        <span><b id="nombreGestion"></b></span>
                        <img id="fotoGestion" alt="" referrerpolicy="no-referrer" hidden>
                    </a>
                </div>
            </div>
        </header>
        <nav id="main-menu" class="nav side-nav" aria-label="${esAdmin ? 'Administración' : 'Profesorado'}">
            <a href="pages/login.html" id="${esAdmin ? 'cerrarSesion' : 'salirProfesor'}" title="Cerrar sesión">
                <b class="client-num">↪</b><span>Cerrar sesión</span>
            </a>
            <div class="sidebar-bottom"><span>TEMPORADA DE RESISTENCIA</span><b>12 rondas · 3 carreras</b></div>
        </nav>
        <button type="button" class="menu-backdrop" id="menu-backdrop" aria-label="Cerrar menú" tabindex="-1"></button>`;

    const menu = contenedor.querySelector('nav')!;
    const salir = menu.querySelector('a')!;
    enlaces.forEach(([nombre, destino], indice) => {
        const enlace = document.createElement('a');
        // Con <base href="../"> los fragmentos necesitan la ruta de la página.
        enlace.href = destino.startsWith('#') ? inicio + destino : destino;
        enlace.title = nombre;
        enlace.innerHTML = `<b class="client-num">${indice}</b><span>${nombre}</span>`;
        if (indice === 0) enlace.setAttribute('aria-current', 'page');
        menu.insertBefore(enlace, salir);
    });
})();

function mostrarNavegacionGestion(usuario: { nombre: string; foto: string | null }) {
    document.querySelector('#nombreGestion')!.textContent = usuario.nombre;
    const foto = document.querySelector<HTMLImageElement>('#fotoGestion')!;
    if (usuario.foto?.startsWith('https://')) {
        foto.src = usuario.foto;
        foto.hidden = false;
    }
    document.querySelector<HTMLElement>('#navegacionGestion')!.hidden = false;
}

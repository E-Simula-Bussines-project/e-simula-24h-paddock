// Los paneles usan el mismo menú plegable y los mismos estilos que el perfil.
(function () {
    const contenedor = document.querySelector<HTMLElement>('#navegacionGestion')!;
    const esAdmin = contenedor.dataset.rol === 'admin';
    const inicio = esAdmin ? 'pages/administracion-clases.html' : 'pages/google-perfil.html';
    const seccion = esAdmin ? 'Clases' : 'Mi clase';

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
                    <button class="client-help" type="button" id="${esAdmin ? 'cerrarSesion' : 'salirProfesor'}">Cerrar sesión</button>
                    <a class="usr" href="${inicio}">
                        <span><b id="nombreGestion"></b></span>
                        <img id="fotoGestion" alt="" referrerpolicy="no-referrer" hidden>
                    </a>
                </div>
            </div>
        </header>
        <nav id="main-menu" class="nav side-nav" aria-label="${esAdmin ? 'Administración' : 'Profesorado'}">
            <a href="${inicio}" title="${seccion}" aria-current="page">
                <b class="client-num">0</b><span>${seccion}</span>
            </a>
        </nav>
        <button type="button" class="menu-backdrop" id="menu-backdrop" aria-label="Cerrar menú" tabindex="-1"></button>`;

})();

function mostrarNavegacionGestion(usuario: { nombre: string; foto: string | null }) {
    document.querySelector('#nombreGestion')!.textContent = usuario.nombre;
    const foto = document.querySelector<HTMLImageElement>('#fotoGestion')!;
    mostrarFotoUsuario(foto, usuario.foto, usuario.nombre);
    document.querySelector<HTMLElement>('#navegacionGestion')!.hidden = false;
}

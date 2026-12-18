(function () {
    const form = document.querySelector('#login');
    const usuario = document.querySelector('#user');
    const password = document.querySelector('#pass');
    const error = document.querySelector('#error');
    const googleError = document.querySelector('#google-error');
    const googleButton = document.querySelector('#google-button');
    const destinos = { alumno: 'index.html', profesor: 'pages/profesor.html', admin: 'pages/admin.html' };
    const api = (ruta) => new URL('api/auth/' + ruta, document.baseURI).href;
    sessionStorage.removeItem('paddock-rol');
    sessionStorage.removeItem('paddock-google');
    function entrar(rol) {
        sessionStorage.setItem('paddock-rol', rol);
        location.href = new URL(destinos[rol], document.baseURI).href;
    }
    document.querySelectorAll('[data-role]').forEach(b => {
        b.addEventListener('click', () => entrar(b.dataset.role));
    });
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const rol = usuario.value.trim().toLowerCase();
        if (!Object.prototype.hasOwnProperty.call(destinos, rol) || password.value !== '1234') {
            error.hidden = false;
            return;
        }
        entrar(rol);
    });
    function mostrarError(mensaje) {
        googleError.textContent = mensaje;
        googleError.hidden = false;
    }
    // La credencial de Google se envía al servidor para que compruebe la identidad.
    async function entrarConGoogle(respuesta) {
        try {
            const res = await fetch(api('google'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ credential: respuesta.credential })
            });
            if (!res.ok)
                throw new Error('No se ha podido iniciar sesión. Recarga la página e inténtalo otra vez.');
            location.href = new URL('pages/google-perfil.html', document.baseURI).href;
        }
        catch (e) {
            mostrarError(e instanceof Error ? e.message : 'Error de conexión.');
        }
    }
    // Se comprueba si ya existe una sesión y se pide la configuración del botón de Google.
    async function iniciarGoogle() {
        try {
            const sesion = await fetch(api('me'), { cache: 'no-store' });
            if (sesion.ok && (sesion.headers.get('content-type') || '').includes('application/json')) {
                document.querySelector('#cuenta-activa').hidden = false;
            }
            const res = await fetch(api('config'), { cache: 'no-store' });
            if (!res.ok)
                throw new Error();
            const config = await res.json();
            if (!config.clientId || !config.nonce)
                throw new Error();
            const script = document.createElement('script');
            script.src = 'https://accounts.google.com/gsi/client';
            script.async = true;
            script.onload = () => {
                const google = window.google;
                google.accounts.id.initialize({ client_id: config.clientId, nonce: config.nonce, callback: entrarConGoogle });
                google.accounts.id.renderButton(googleButton, { theme: 'outline', size: 'large', text: 'signin_with', width: Math.min(320, googleButton.clientWidth || 280) });
            };
            script.onerror = () => mostrarError('No se ha podido cargar Google. Comprueba tu conexión.');
            document.head.appendChild(script);
        }
        catch {
            mostrarError('Para acceder con Google, abre el servidor Express de E-SIMULA.');
        }
    }
    iniciarGoogle();
})();

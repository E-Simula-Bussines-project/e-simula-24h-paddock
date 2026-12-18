(function () {
    const form = document.querySelector<HTMLFormElement>('#login')!;
    const usuario = document.querySelector<HTMLInputElement>('#user')!;
    const password = document.querySelector<HTMLInputElement>('#pass')!;
    const error = document.querySelector<HTMLElement>('#error')!;
    const googleError = document.querySelector<HTMLElement>('#google-error')!;
    const googleButton = document.querySelector<HTMLElement>('#google-button')!;
    const demo = document.querySelector<HTMLDetailsElement>('#demo')!;
    const avisoDemo = document.querySelector<HTMLElement>('#aviso-demo')!;
    const ayudaDemo = document.querySelector<HTMLElement>('#ayuda-demo')!;
    let demoReal = false;
    let demoEstatico = false;
    let entrando = false;
    const destinos: Record<Rol, string> = { alumno: 'index.html', profesor: 'pages/profesor.html', admin: 'pages/admin.html' };
    const api = (ruta: string) => new URL('api/auth/' + ruta, document.baseURI).href;
    sessionStorage.removeItem('paddock-rol');
    sessionStorage.removeItem('paddock-google');

    async function entrar(rol: Rol) {
        if (entrando) return;
        error.hidden = true;
        if (demoEstatico) {
            sessionStorage.setItem('paddock-rol', rol);
            location.href = new URL(destinos[rol], document.baseURI).href;
            return;
        }
        if (!demoReal) return;
        if (!password.value) {
            error.textContent = 'Introduce el código privado de demostración.';
            error.hidden = false;
            password.focus();
            return;
        }
        entrando = true;
        try {
            const res = await fetch(api('demo'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rol, codigo: password.value })
            });
            const datos = await res.json();
            if (!res.ok) throw new Error(datos.error || 'No se ha podido iniciar la demostración.');
            location.href = new URL('pages/google-perfil.html', document.baseURI).href;
        } catch (e) {
            error.textContent = e instanceof Error ? e.message : 'Error de conexión.';
            error.hidden = false;
        } finally {
            entrando = false;
        }
    }

    document.querySelectorAll<HTMLButtonElement>('[data-role]').forEach(b => {
        b.addEventListener('click', () => {
            usuario.value = b.dataset.role!;
            void entrar(b.dataset.role as Rol);
        });
    });

    form.addEventListener('submit', (e: SubmitEvent) => {
        e.preventDefault();
        const rol = usuario.value.trim().toLowerCase();
        if (!Object.prototype.hasOwnProperty.call(destinos, rol) || (demoEstatico && password.value !== '1234')) {
            error.textContent = 'Usuario o código incorrectos.';
            error.hidden = false;
            return;
        }
        void entrar(rol as Rol);
    });

    function mostrarError(mensaje: string) {
        googleError.textContent = mensaje;
        googleError.hidden = false;
    }

    // La credencial de Google se envía al servidor para que compruebe la identidad.
    async function entrarConGoogle(respuesta: { credential: string }) {
        try {
            const res = await fetch(api('google'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ credential: respuesta.credential })
            });
            if (!res.ok) throw new Error('No se ha podido iniciar sesión. Recarga la página e inténtalo otra vez.');
            location.href = new URL('pages/google-perfil.html', document.baseURI).href;
        } catch (e) {
            mostrarError(e instanceof Error ? e.message : 'Error de conexión.');
        }
    }

    // Se comprueba si ya existe una sesión y se pide la configuración del botón de Google.
    async function iniciarGoogle() {
        try {
            const sesion = await fetch(api('me'), { cache: 'no-store' });
            if (sesion.ok && (sesion.headers.get('content-type') || '').includes('application/json')) {
                document.querySelector<HTMLElement>('#cuenta-activa')!.hidden = false;
            }
            const res = await fetch(api('config'), { cache: 'no-store' });
            if (!res.ok) throw new Error();
            const config = await res.json();
            if (!config.clientId || !config.nonce) throw new Error();
            demoReal = config.demoDisponible === true;
            demo.hidden = !demoReal;
            const script = document.createElement('script');
            script.src = 'https://accounts.google.com/gsi/client';
            script.async = true;
            script.onload = () => {
                const google = (window as unknown as { google: { accounts: { id: {
                    initialize: (opciones: { client_id: string; nonce: string; callback: (respuesta: { credential: string }) => void }) => void;
                    renderButton: (elemento: HTMLElement, opciones: { theme: string; size: string; text: string; width: number }) => void;
                } } } }).google;
                google.accounts.id.initialize({ client_id: config.clientId, nonce: config.nonce, callback: entrarConGoogle });
                google.accounts.id.renderButton(googleButton, { theme: 'outline', size: 'large', text: 'signin_with', width: Math.min(320, googleButton.clientWidth || 280) });
            };
            script.onerror = () => mostrarError('No se ha podido cargar Google. Comprueba tu conexión.');
            document.head.appendChild(script);
        } catch {
            // El prototipo estático de GitHub Pages conserva sus accesos antiguos.
            const host = location.hostname;
            if (host.endsWith('.github.io') || host === 'localhost' || host === '127.0.0.1') {
                demoEstatico = true;
                demo.hidden = false;
                avisoDemo.textContent = 'Prototipo local: usa solo datos ficticios, sin conexión a la base de datos.';
                ayudaDemo.textContent = 'Usuarios: alumno, profesor y admin · Contraseña: 1234';
            }
            mostrarError('Para acceder con Google, abre el servidor Express de E-SIMULA.');
        }
    }
    iniciarGoogle();
})();

(function () {
    const estado = document.querySelector('#estado');
    const cuenta = document.querySelector('#cuenta');
    const api = (ruta) => new URL('api/auth/' + ruta, document.baseURI).href;
    const login = () => location.replace(new URL('pages/login.html', document.baseURI).href);
    async function cargarCuenta() {
        try {
            const res = await fetch(api('me'), { cache: 'no-store' });
            if (res.status === 401)
                return login();
            if (!res.ok)
                throw new Error();
            const { usuario } = await res.json();
            document.querySelector('#nombre').textContent = usuario.nombre;
            document.querySelector('#email').textContent = usuario.email;
            const foto = document.querySelector('#foto');
            if (typeof usuario.foto === 'string' && usuario.foto.startsWith('https://')) {
                foto.src = usuario.foto;
                foto.hidden = false;
            }
            estado.textContent = 'Sesión de Google verificada.';
            cuenta.hidden = false;
        }
        catch {
            estado.textContent = 'No se ha podido comprobar la sesión. Recarga la página.';
        }
    }
    document.querySelector('#logout').addEventListener('click', async () => {
        try {
            const res = await fetch(api('logout'), { method: 'POST' });
            if (!res.ok)
                throw new Error();
            sessionStorage.removeItem('paddock-rol');
            login();
        }
        catch {
            estado.textContent = 'No se ha podido cerrar la sesión. Inténtalo otra vez.';
        }
    });
    document.querySelector('#demo').addEventListener('click', () => {
        sessionStorage.setItem('paddock-rol', 'alumno');
        location.href = new URL('index.html', document.baseURI).href;
    });
    cargarCuenta();
})();

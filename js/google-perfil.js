(function () {
    const estado = document.querySelector('#estado');
    const inscripcion = document.querySelector('#inscripcion');
    const cuenta = document.querySelector('#cuenta');
    const formularioInscripcion = document.querySelector('#formularioInscripcion');
    const api = (ruta) => new URL('api/auth/' + ruta, document.baseURI).href;
    const login = () => location.replace(new URL('pages/login.html', document.baseURI).href);
    async function enviarFormulario(ruta, datos, formulario, mensaje, alCompletar) {
        const boton = formulario.querySelector('button');
        boton.disabled = true;
        mensaje.hidden = true;
        try {
            const respuesta = await fetch(api(ruta), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            if (respuesta.status === 401)
                return login();
            if (!respuesta.ok) {
                const datosError = await respuesta.json().catch(() => null);
                throw new Error(datosError?.error || 'No se pudo completar la petición.');
            }
            alCompletar();
        }
        catch (error) {
            mensaje.textContent = error instanceof Error ? error.message : 'No se pudo completar la petición.';
            mensaje.hidden = false;
        }
        finally {
            boton.disabled = false;
        }
    }
    async function cargarCuenta() {
        try {
            const res = await fetch(api('me'), { cache: 'no-store' });
            if (res.status === 401)
                return login();
            if (!res.ok)
                throw new Error('No se ha podido comprobar la sesión.');
            const { usuario } = await res.json();
            // Las cuentas de administración tienen su propia página de gestión.
            if (usuario.rol === 'admin') {
                location.replace(new URL('pages/administracion-clases.html', document.baseURI).href);
                return;
            }
            document.querySelector('#nombre').textContent = usuario.nombre;
            document.querySelector('#email').textContent = usuario.email || '';
            const foto = document.querySelector('#foto');
            if (typeof usuario.foto === 'string' && usuario.foto.startsWith('https://')) {
                foto.src = usuario.foto;
                foto.hidden = false;
            }
            document.querySelector('#pieCuenta').hidden = false;
            estado.hidden = true;
            if (!usuario.clase) {
                inscripcion.hidden = false;
            }
            else {
                document.querySelector('#claseActual').textContent = 'Clase: ' + usuario.clase;
                cuenta.hidden = false;
            }
        }
        catch (error) {
            estado.textContent = error instanceof Error
                ? error.message + ' Recarga la página para volver a intentarlo.'
                : 'No se ha podido comprobar la sesión. Recarga la página.';
            estado.hidden = false;
        }
    }
    formularioInscripcion.addEventListener('submit', evento => {
        evento.preventDefault();
        const codigo = formularioInscripcion.querySelector('#codigoClase').value.trim();
        const mensaje = document.querySelector('#mensajeInscripcion');
        // Entramos en el simulador únicamente cuando el servidor confirma la inscripción.
        void enviarFormulario('inscripcion-clase', { codigo }, formularioInscripcion, mensaje, abrirSimulador);
    });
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
            estado.hidden = false;
        }
    });
    function abrirSimulador() {
        sessionStorage.setItem('paddock-rol', 'alumno');
        location.replace(new URL('index.html', document.baseURI).href);
    }
    document.querySelector('#demo').addEventListener('click', abrirSimulador);
    void cargarCuenta();
})();

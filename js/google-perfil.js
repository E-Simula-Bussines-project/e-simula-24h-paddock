(function () {
    const estado = document.querySelector('#estado');
    const inscripcion = document.querySelector('#inscripcion');
    const administracion = document.querySelector('#administracion');
    const cuenta = document.querySelector('#cuenta');
    const formularioInscripcion = document.querySelector('#formularioInscripcion');
    const formularioClase = document.querySelector('#formularioClase');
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
            await alCompletar(respuesta);
        }
        catch (error) {
            mensaje.textContent = error instanceof Error ? error.message : 'No se pudo completar la petición.';
            mensaje.hidden = false;
        }
        finally {
            boton.disabled = false;
        }
    }
    async function cargarClases() {
        const resultado = await fetch(api('clases'), { cache: 'no-store' });
        if (resultado.status === 401)
            return login();
        if (!resultado.ok)
            throw new Error('No se pudieron cargar las clases.');
        const { clases } = await resultado.json();
        const lista = document.querySelector('#listaClases');
        lista.replaceChildren();
        for (const clase of clases) {
            const fila = document.createElement('li');
            const nombre = document.createElement('span');
            nombre.textContent = clase.nom;
            const codigo = document.createElement('code');
            codigo.textContent = clase.codi_alumne;
            fila.append(nombre, codigo);
            lista.append(fila);
        }
        document.querySelector('#sinClases').hidden = clases.length > 0;
    }
    async function cargarCuenta() {
        try {
            const res = await fetch(api('me'), { cache: 'no-store' });
            if (res.status === 401)
                return login();
            if (!res.ok)
                throw new Error('No se ha podido comprobar la sesión.');
            const { usuario } = await res.json();
            document.querySelector('#nombre').textContent = usuario.nombre;
            document.querySelector('#email').textContent = usuario.email || '';
            const foto = document.querySelector('#foto');
            if (typeof usuario.foto === 'string' && usuario.foto.startsWith('https://')) {
                foto.src = usuario.foto;
                foto.hidden = false;
            }
            document.querySelector('#pieCuenta').hidden = false;
            estado.hidden = true;
            // Cada cuenta ve solo el paso que le corresponde.
            if (usuario.rol === 'admin') {
                administracion.hidden = false;
                // El listado vuelve a consultar los códigos guardados y también funciona tras recargar.
                await cargarClases();
            }
            else if (!usuario.clase) {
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
    formularioClase.addEventListener('submit', evento => {
        evento.preventDefault();
        const nombre = formularioClase.querySelector('#nombreClase').value.trim();
        const mensaje = document.querySelector('#mensajeClase');
        void enviarFormulario('clases', { nombre }, formularioClase, mensaje, async (respuesta) => {
            const { clase } = await respuesta.json();
            formularioClase.reset();
            mensaje.textContent = 'Código de ' + clase.nom + ': ' + clase.codi_alumne;
            mensaje.hidden = false;
            try {
                await cargarClases();
            }
            catch {
                mensaje.textContent += '. Recarga la página para actualizar el listado.';
            }
        });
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

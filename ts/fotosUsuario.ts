// Cada nombre conserva la misma foto de demostración en todas las pantallas.
function mostrarFotoUsuario(foto: HTMLImageElement, url: string | null, nombre: string) {
    let suma = 0;
    for (const letra of nombre) suma += letra.charCodeAt(0);
    const numero = String(1 + suma % 18).padStart(2, '0');
    const alternativa = 'assets/usuario-' + numero + '.webp';
    const esLocal = /^assets\/usuario-(0[1-9]|1[0-8])\.webp$/.test(url || '');

    foto.alt = '';
    foto.referrerPolicy = 'no-referrer';
    foto.onerror = () => {
        foto.onerror = null;
        foto.src = alternativa;
    };
    foto.src = url?.startsWith('https://') || esLocal ? url! : alternativa;
    foto.hidden = false;
}

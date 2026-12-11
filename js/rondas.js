function fechaMadrid(valor) {
    if (!valor)
        return NaN;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(valor))
        return Date.parse(valor);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor))
        return NaN;
    const base = Date.parse(valor + ':00Z');
    if (!Number.isFinite(base))
        return NaN;
    const formato = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    let t = base;
    for (let i = 0; i < 2; i++)
        t += base - Date.parse(formato.format(new Date(t)).replace(' ', 'T') + 'Z');
    return t;
}
function plazoMadrid(d) {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d).replace(' ', 'T');
}

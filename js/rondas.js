function fechaMadrid(valor) {
    if (!valor)
        return NaN;
    const base = Date.parse(valor + ':00Z');
    const formato = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    let t = base;
    for (let i = 0; i < 2; i++)
        t += base - Date.parse(formato.format(new Date(t)).replace(' ', 'T') + 'Z');
    return t;
}
function plazoMadrid(d) {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d).replace(' ', 'T');
}

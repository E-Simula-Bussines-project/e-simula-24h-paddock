function bajarArchivo(contenido, nombre) {
    const url = URL.createObjectURL(contenido);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function descargarCSV(hojas, nombre) {
    const texto = hojas.map(h => h.nombre + '\r\n' + h.filas.map(f => f.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(';')).join('\r\n')).join('\r\n\r\n');
    bajarArchivo(new Blob(['\ufeff', texto], { type: 'text/csv;charset=utf-8' }), nombre + '.csv');
}
// XLSX: cuatro hojas XML dentro de un ZIP sin compresión, sin dependencias externas.
function crearXLSX(hojas) {
    const enc = new TextEncoder();
    const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const pkg = 'http://schemas.openxmlformats.org/package/2006/relationships';
    const xml = (s) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
    const letra = (n) => { let s = ''; for (n++; n > 0; n = Math.floor((n - 1) / 26))
        s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
    const ficheros = {
        '[Content_Types].xml': `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
        '_rels/.rels': `<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
        'xl/workbook.xml': `<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets>${hojas.map((h, i) => `<sheet name="${xml(h.nombre)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
        'xl/_rels/workbook.xml.rels': `<Relationships xmlns="${pkg}">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`
    };
    hojas.forEach((h, i) => { ficheros[`xl/worksheets/sheet${i + 1}.xml`] = `<worksheet xmlns="${ns}"><cols><col min="1" max="1" width="40" customWidth="1"/><col min="2" max="${Math.max(2, h.filas[0].length)}" width="17" customWidth="1"/></cols><sheetData>${h.filas.map((f, r) => `<row r="${r + 1}">${f.map((v, c) => { const a = letra(c) + (r + 1); return typeof v === 'number' && Number.isFinite(v) ? `<c r="${a}"><v>${v}</v></c>` : `<c r="${a}" t="inlineStr"><is><t>${xml(String(v ?? ''))}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData></worksheet>`; });
    const partes = [];
    const directorio = [];
    let offset = 0;
    function crc(b) { let c = 0xffffffff; for (const x of b) {
        c ^= x;
        for (let i = 0; i < 8; i++)
            c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
    } return (c ^ 0xffffffff) >>> 0; }
    for (const [nombre, contenido] of Object.entries(ficheros)) {
        const n = enc.encode(nombre), d = enc.encode(contenido), c = crc(d);
        const local = new Uint8Array(30 + n.length), v = new DataView(local.buffer);
        v.setUint32(0, 0x04034b50, true);
        v.setUint16(4, 20, true);
        v.setUint32(14, c, true);
        v.setUint32(18, d.length, true);
        v.setUint32(22, d.length, true);
        v.setUint16(26, n.length, true);
        local.set(n, 30);
        const central = new Uint8Array(46 + n.length), w = new DataView(central.buffer);
        w.setUint32(0, 0x02014b50, true);
        w.setUint16(4, 20, true);
        w.setUint16(6, 20, true);
        w.setUint32(16, c, true);
        w.setUint32(20, d.length, true);
        w.setUint32(24, d.length, true);
        w.setUint16(28, n.length, true);
        w.setUint32(42, offset, true);
        central.set(n, 46);
        partes.push(local, d);
        directorio.push(central);
        offset += local.length + d.length;
    }
    const final = new Uint8Array(22), v = new DataView(final.buffer), size = directorio.reduce((a, b) => a + b.length, 0);
    v.setUint32(0, 0x06054b50, true);
    v.setUint16(8, directorio.length, true);
    v.setUint16(10, directorio.length, true);
    v.setUint32(12, size, true);
    v.setUint32(16, offset, true);
    const total = new Uint8Array(offset + size + 22);
    let p = 0;
    for (const b of [...partes, ...directorio, final]) {
        total.set(b, p);
        p += b.length;
    }
    return total;
}
function descargarXLSX(hojas, nombre) {
    const data = crearXLSX(hojas);
    bajarArchivo(new Blob([data.buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), nombre + '.xlsx');
}

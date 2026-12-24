/* Unduh berkas, termasuk Excel (.xlsx) yang disusun langsung di browser */

const unduh = (isi, nama) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(isi);
    a.download = nama;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
    kabar(`${nama} diunduh.`);
};

/* berkas .xlsx adalah zip berisi beberapa XML. Isinya kecil, jadi disimpan tanpa dipadatkan */
const zip = berkas => {
    const huruf = new TextEncoder();
    const tabel = Array.from({ length: 256 }, (_, n) => {
        for (let k = 0; k < 8; k++)
            n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1;
        return n >>> 0;
    });
    const crc = b => (b.reduce((c, x) => tabel[(c ^ x) & 255] ^ c >>> 8, -1) ^ -1) >>> 0;
    const angka = l => new Uint8Array(l.flatMap(([n, p]) => Array.from({ length: p }, (_, i) => n >>> i * 8 & 255)));
    const d = new Date();
    const waktu = d.getHours() << 11 | d.getMinutes() << 5;
    const tanggal = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
    const isi = [];
    const daftar = [];
    let letak = 0;
    for (const [nama, teks] of berkas) {
        const n = huruf.encode(nama);
        const b = huruf.encode(teks);
        const umum = [[20, 2], [2048, 2], [0, 2], [waktu, 2], [tanggal, 2], [crc(b), 4], [b.length, 4], [b.length, 4], [n.length, 2], [0, 2]];
        isi.push(angka([[0x04034b50, 4], ...umum]), n, b);
        daftar.push(angka([[0x02014b50, 4], [20, 2], ...umum, [0, 2], [0, 2], [0, 2], [0, 4], [letak, 4]]), n);
        letak += 30 + n.length + b.length;
    }
    const panjang = daftar.reduce((t, x) => t + x.length, 0);
    return new Blob([...isi, ...daftar, angka([[0x06054b50, 4], [0, 2], [0, 2], [berkas.length, 2], [berkas.length, 2], [panjang, 4], [letak, 4], [0, 2]])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
};

/* kolom: [[judul, lebar], ...]; baris: teks, angka, atau Date. Baris yang diawali "Total" ditebalkan */
const unduhExcel = (nama, kolom, baris) => {
    const aman = t => E(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
    const A1 = (x, y) => String.fromCharCode(65 + x) + y;
    const sel = (v, x, y, tebal) => {
        const r = A1(x, y);
        if (v instanceof Date)
            return `<c r="${r}" s="2"><v>${Math.round(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()) / 864e5) + 25569}</v></c>`;
        if (typeof v === 'number')
            return `<c r="${r}" s="${tebal ? 4 : 3}"><v>${v}</v></c>`;
        return v === '' || v == null ? '' : `<c r="${r}" s="${tebal ? 1 : 0}" t="inlineStr"><is><t xml:space="preserve">${aman(v)}</t></is></c>`;
    };
    const ns = 'http://schemas.openxmlformats.org/';
    const kepala = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    const lembar = `${kepala}<worksheet xmlns="${ns}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${kolom.map((k, i) => `<col min="${i + 1}" max="${i + 1}" width="${k[1]}" customWidth="1"/>`).join('')}</cols><sheetData>${[kolom.map(k => k[0]), ...baris].map((b, y) => `<row r="${y + 1}">${b.map((v, x) => sel(v, x, y + 1, !y || b[0] === 'Total')).join('')}</row>`).join('')}</sheetData></worksheet>`;
    unduh(zip([
        ['[Content_Types].xml', `${kepala}<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
        ['_rels/.rels', `${kepala}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
        ['xl/workbook.xml', `${kepala}<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>`],
        ['xl/_rels/workbook.xml.rels', `${kepala}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${ns}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
        ['xl/styles.xml', `${kepala}<styleSheet xmlns="${ns}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/></cellXfs></styleSheet>`],
        ['xl/worksheets/sheet1.xml', lembar]
    ]), nama + '.xlsx');
};

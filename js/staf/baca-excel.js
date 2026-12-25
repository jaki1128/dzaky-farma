/* Membaca berkas Excel (.xlsx) atau CSV langsung di browser, tanpa dikirim ke mana pun.
   Hasilnya baris-baris teks: [[judul kolom, ...], [isi, ...], ...] */

const bukaZip = async b => {
    const d = new DataView(b);
    let e = b.byteLength - 22;
    while (e >= 0 && d.getUint32(e, true) !== 0x06054b50)
        e--;
    if (e < 0)
        throw Error('zip');
    const huruf = new TextDecoder();
    const berkas = {};
    let p = d.getUint32(e + 16, true);
    for (let i = d.getUint16(e + 10, true); i; i--) {
        const cara = d.getUint16(p + 10, true);
        const besar = d.getUint32(p + 20, true);
        const nama = d.getUint16(p + 28, true);
        const letak = d.getUint32(p + 42, true);
        const n = huruf.decode(new Uint8Array(b, p + 46, nama));
        const awal = letak + 30 + d.getUint16(letak + 26, true) + d.getUint16(letak + 28, true);
        berkas[n] = async () => {
            const isi = new Uint8Array(b, awal, besar);
            return cara ? new Response(new Blob([isi]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : huruf.decode(isi);
        };
        p += 46 + nama + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
    }
    return berkas;
};

const bacaXlsx = async b => {
    const z = await bukaZip(b);
    const xml = t => new DOMParser().parseFromString(t, 'application/xml');
    const semua = (e, n) => [...e.getElementsByTagNameNS('*', n)];
    const teksL = e => semua(e, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
    const kata = z['xl/sharedStrings.xml'] ? semua(xml(await z['xl/sharedStrings.xml']()), 'si').map(teksL) : [];
    const lembar = Object.keys(z).filter(n => /^xl\/worksheets\/[^/]+\.xml$/.test(n)).sort((a, b) => a.length - b.length || (a < b ? -1 : 1))[0];
    if (!lembar)
        throw Error('lembar');
    return semua(xml(await z[lembar]()), 'row').map(r => {
        const l = [];
        semua(r, 'c').forEach((c, i) => {
            const huruf = (c.getAttribute('r') || '').replace(/\d/g, '');
            const x = huruf ? [...huruf].reduce((t, h) => t * 26 + h.charCodeAt(0) - 64, 0) - 1 : i;
            const v = semua(c, 'v')[0]?.textContent ?? '';
            const t = c.getAttribute('t');
            l[x] = (t === 's' ? kata[v] ?? '' : t === 'inlineStr' ? teksL(c) : v).trim();
        });
        return Array.from(l, x => x ?? '');
    });
};

/* pemisah CSV ditebak dari baris pertama: titik koma, koma, atau tab. Teks bertanda kutip boleh memuat pemisah */
const bacaCsv = t => {
    t = t.replace(/^\uFEFF/, '');
    const satu = t.split(/\r?\n/, 1)[0];
    const p = [';', '\t', ','].sort((a, b) => satu.split(b).length - satu.split(a).length)[0];
    const baris = [[]];
    let sel = '';
    let kutip = false;
    const tutup = () => {
        baris.at(-1).push(sel.trim());
        sel = '';
    };
    for (let i = 0; i < t.length; i++) {
        const h = t[i];
        if (kutip) {
            if (h !== '"')
                sel += h;
            else if (t[i + 1] === '"')
                sel += t[++i];
            else
                kutip = false;
        }
        else if (h === '"' && !sel)
            kutip = true;
        else if (h === p)
            tutup();
        else if (h === '\n') {
            tutup();
            baris.push([]);
        }
        else if (h !== '\r')
            sel += h;
    }
    tutup();
    return baris;
};

/* sebagian aplikasi menyimpan tabel HTML dengan nama .xls */
const bacaTabelHtml = t => [...new DOMParser().parseFromString(t, 'text/html').querySelectorAll('tr')].map(r => [...r.children].map(c => c.textContent.trim()));

const bacaBerkas = async f => {
    const b = await f.arrayBuffer();
    const a = new Uint8Array(b, 0, Math.min(8, b.byteLength));
    if (a[0] === 0xD0 && a[1] === 0xCF)
        throw Error('Berkas .xls lama belum bisa dibaca. Buka di Excel, lalu simpan sebagai .xlsx.');
    let l;
    if (a[0] === 0x50 && a[1] === 0x4B) {
        if (typeof DecompressionStream === 'undefined')
            throw Error('Browser ini belum bisa membuka .xlsx. Pakai Chrome terbaru, atau simpan sebagai CSV.');
        try {
            l = await bacaXlsx(b);
        }
        catch {
            throw Error('Berkas ini bukan Excel yang bisa dibaca. Coba simpan ulang sebagai .xlsx atau CSV.');
        }
    }
    else {
        const t = new TextDecoder().decode(b);
        l = /^\s*<(!doctype|html|table|\?xml)/i.test(t) ? bacaTabelHtml(t) : bacaCsv(t);
    }
    return l.filter(r => r.some(x => x !== ''));
};

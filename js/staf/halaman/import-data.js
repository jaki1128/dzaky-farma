/* Import data */

const CSV = 'nama,nik,tanggal_lahir,jenis_kelamin,whatsapp,alamat\nMuh. Irfan,,12/03/1992,L,0812xxxx0201,Kec. Kadia\nSri Rahayu,9900015587001002,05/11/1987,P,0812xxxx0202,Kec. Baruga\nRina Marlina,,08/02/1991,P,0812xxxx0121,Kec. Baruga\nAndi Saputra,99000155,1999,L,0812xxxx0203,Kec. Poasia';

/* NIK boleh kosong. Pasien yang sama dikenali dari NIK, atau dari nama dan lahirnya */
const baca = t => {
    const b = bacaCsv(t).slice(1).filter(r => r.some(x => x));
    const nik = new Set(S.pasien.map(p => p.nik).filter(Boolean));
    const orang = new Set(S.pasien.flatMap(p => [p.tl, String(p.lahir)].map(l => p.nama.toLowerCase() + l)));
    return b.map(r => {
        const tl = tanggalDari(r[2]);
        const th = tl ? tl.slice(0, 4) : r[2];
        const kunci = String(r[0]).toLowerCase() + (tl || th);
        const s = !r[0] || r[0].length < 3
            ? 'Nama kosong'
            : r[1] && !nikSah(r[1])
                ? 'NIK bukan 16 angka'
                : r[1] && nik.has(r[1]) || orang.has(kunci)
                    ? 'Sudah terdaftar'
                    : !/^(19|20)\d\d$/.test(th || '') ? 'Tanggal lahir salah' : !/^[LP]$/i.test(r[3] || '') ? 'Jenis kelamin harus L atau P' : '';
        if (!s) {
            r[1] && nik.add(r[1]);
            orang.add(kunci);
        }
        return [r, s, tl, +th];
    });
};

HAL.impor = {
    sub: () => T() === 'obat' ? 'Pindahkan data obat dari Vmedis sekaligus' : 'Pindahkan data pasien lama dari Excel sekaligus',
    tab: () => [['obat', 'Obat dari Vmedis'], ['pasien', 'Pasien']],
    alat: t => t === 'pasien'
        ? `<input type="file" class="sembunyi" id="berkas" accept=".csv,.xlsx,text/csv"><label class="btn b2" for="berkas">Pilih berkas</label>`
        : '<input type="file" class="sembunyi" id="berkasO" accept=".csv,.xlsx,.xls,text/csv">',
    isi(tb) {
        if (tb === 'obat')
            return layarImporObat();
        const t = D('csv', CSV);
        const r = baca(t);
        const ok = r.filter(x => !x[1]).length;
        return `<div class="dua" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,410px),1fr))">
              <section class="tumpuk">${fld('Isi data', 'csv', {
            luas: 1,
            live: 1,
            isi: CSV,
            x: 'rows="10" spellcheck="false" style="font-size:17px;white-space:pre;overflow-x:auto"'
        })}<p class="redup kecil">Pilih berkas Excel atau CSV, atau tempel isinya di sini. NIK boleh dikosongkan.</p>
              </section>
              <section class="tumpuk">
                <div class="baris ujung">
                  <h2>${ok} siap masuk, ${r.length - ok} bermasalah</h2>${btn(`Masukkan ${ok} pasien`, 'impor', '', '', ok ? '' : 'disabled')}</div>${tbl(['Nama', 'Lahir', 'Hasil periksa'], r.map(([x, s, tl]) => [`<b class="tebal">${E(x[0])}</b><br><span class="redup kecil">${x[1] ? 'NIK ' + E(x[1]) : 'Tanpa NIK'}</span>`, E(tl ? bacaLahir(tl) : x[2]), s ? lenc(s) : 'Siap']))}</section></div>`;
    }
};

A.impor = () => {
    const r = baca(D('csv', CSV)).filter(x => !x[1]);
    r.forEach(([x, , tl, th]) => baru(x[0], x[4] || 'Belum ada', { nik: x[1] || '', tl, lahir: th, jk: x[3].toUpperCase(), alamat: x[5] || '' }));
    kabar(`${r.length} pasien masuk dan mendapat nomor rekam medis.`);
};

document.addEventListener('change', e => {
    const f = e.target.id === 'berkas' && e.target.files[0];
    if (!f)
        return;
    bacaBerkas(f).then(l => {
        const aman = x => /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x;
        S.d.csv = l.map(r => r.map(aman).join(',')).join('\n');
        gambar();
    }, x => kabar(x.message));
});

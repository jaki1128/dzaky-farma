/* Import data */

const CSV = 'nama,nik,tahun_lahir,jenis_kelamin,whatsapp\nMuh. Irfan,9900015592000901,1992,L,0812xxxx0201\nSri Rahayu,9900015587001002,1987,P,0812xxxx0202\nRina Marlina,9900015591000001,1991,P,0812xxxx0121\nAndi Saputra,99000155,1999,L,0812xxxx0203';

const baca = t => {
    const b = t.trim().split(/\r?\n/).slice(1).map(x => x.split(',').map(y => y.trim()));
    const ada = new Set(S.pasien.map(p => p.nik));
    return b.map(r => {
        const s = !r[0] || r[0].length < 3
            ? 'Nama kosong'
            : !/^\d{16}$/.test(r[1] || '')
                ? 'NIK bukan 16 angka'
                : ada.has(r[1])
                    ? 'Sudah terdaftar'
                    : !/^(19|20)\d\d$/.test(r[2] || '') ? 'Tahun lahir salah' : !/^[LP]$/.test(r[3] || '') ? 'Jenis kelamin harus L atau P' : '';
        if (!s)
            ada.add(r[1]);
        return [r, s];
    });
};

HAL.impor = {
    sub: () => 'Pindahkan data pasien lama dari Excel sekaligus',
    alat: () => `<input type="file" class="sembunyi" id="berkas" accept=".csv,text/csv"><label class="btn b2" for="berkas">Pilih berkas CSV</label>`,
    isi() {
        const t = D('csv', CSV);
        const r = baca(t);
        const ok = r.filter(x => !x[1]).length;
        return `<div class="dua" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,410px),1fr))">
              <section class="tumpuk">${fld('Isi data', 'csv', {
            luas: 1,
            live: 1,
            isi: CSV,
            x: 'rows="10" spellcheck="false" style="font-size:17px;white-space:pre;overflow-x:auto"'
        })}<p class="redup kecil">Di Excel, simpan sebagai CSV, lalu pilih berkasnya atau tempel isinya di sini.</p>
              </section>
              <section class="tumpuk">
                <div class="baris ujung">
                  <h2>${ok} siap masuk, ${r.length - ok} bermasalah</h2>${btn(`Masukkan ${ok} pasien`, 'impor', '', '', ok ? '' : 'disabled')}</div>${tbl(['Nama', 'NIK', 'Hasil periksa'], r.map(([x, s]) => [E(x[0]), E(x[1]), s ? lenc(s) : 'Siap']))}</section></div>`;
    }
};

A.impor = () => {
    const r = baca(D('csv', CSV)).filter(x => !x[1]);
    r.forEach(([x]) => baru(x[0], x[4] || 'Belum ada', { nik: x[1], lahir: +x[2], jk: x[3] }));
    kabar(`${r.length} pasien masuk dan mendapat nomor rekam medis.`);
};

document.addEventListener('change', e => {
    if (e.target.id === 'berkas' && e.target.files[0])
        e.target.files[0].text().then(t => {
            S.d.csv = t.replace(/;/g, ',');
            gambar();
        });
});

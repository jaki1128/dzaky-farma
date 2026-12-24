/* Keuangan */

const isoH = o => {
    const d = new Date();
    d.setDate(d.getDate() - o);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
};

const jurnalR = () => {
    const a = D('uA', isoH(6));
    const b = D('uB', isoH(0));
    return S.jurnal.filter(j => {
        const x = isoH(j[0]);
        return x >= a && x <= b;
    });
};

HAL.keuangan = {
    alat: () => btn('Salin untuk Excel', 'salin', '', 'b2') + btn('Catat pengeluaran', 'panel', 'keluar/1'),
    isi() {
        const l = jurnalR();
        const m = jum(l, j => j[3]);
        const k = jum(l, j => j[4]);
        return `<div class="baris" style="align-items:flex-end;gap:12px">${fld('Dari', 'uA', { tipe: 'date', isi: isoH(6) })}${fld('Sampai', 'uB', { tipe: 'date', isi: isoH(0) })}<div class="saring">${[['Hari ini', 0], ['7 hari', 6], ['14 hari', 13]].map(([t, n]) => `<button type="button" data-a="rentang" data-v="${n}" aria-pressed="${D('uA', isoH(6)) === isoH(n) && D('uB', isoH(0)) === isoH(0)}">${t}</button>`)
            .join('')}</div>
            </div>
            <dl class="ringkas">
              <div>
                <dt>Pemasukan</dt>
                <dd>${rp(m)}</dd>
              </div>
              <div>
                <dt>Pengeluaran</dt>
                <dd>${rp(k)}</dd>
              </div>
              <div>
                <dt>Selisih</dt>
                <dd>${rp(m - k)}</dd>
              </div>
            </dl>${tbl(['Keterangan', 'Tanggal', 'Cara', '>Masuk', '>Keluar'], l.map(j => [
            `<b class="tebal">${E(j[2])}</b>`,
            `${hr(j[0], { day: 'numeric', month: 'short' })}, ${j[1]}`,
            j[5],
            j[3] ? rp(j[3]) : '',
            j[4] ? rp(j[4]) : ''
        ]), 'Tidak ada catatan di rentang ini.')}`;
    }
};

A.rentang = n => {
    S.d.uA = isoH(+n);
    S.d.uB = isoH(0);
};

PANEL.keluar = () => [
    'Catat pengeluaran',
    `${fld('Keterangan', 'kel.t', { ph: 'Misalnya: beli kertas nota' })}${fld('Jumlah (Rp)', 'kel.n', { ph: '50.000', x: 'inputmode="numeric"' })}<div>${btn('Simpan', 'keluarkan')}</div>`
];

A.keluarkan = () => {
    const t = D('kel.t').trim();
    const n = +D('kel.n').replace(/\D/g, '');
    if (!t || !n)
        return kabar('Isi keterangan dan jumlahnya.'), false;
    catat(t, 0, n, 'Tunai', 'keluar');
    S.d['kel.t'] = S.d['kel.n'] = '';
    S.panel = null;
    kabar(`Pengeluaran ${rp(n)} tercatat.`);
};

A.salin = () => {
    const t = [
        'Tanggal\tJam\tKeterangan\tCara\tMasuk\tKeluar',
        ...jurnalR().map(j => [hr(j[0]), j[1], j[2], j[5], j[3], j[4]].join('\t'))
    ].join('\n');
    (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => kabar('Tersalin. Buka Excel lalu tempel.'), () => kabar('Browser ini menolak menyalin.'));
    return false;
};

HAL.qris = {
    tab: () => [['anggota', 'Membership'], ['trx', 'Transaksi QRIS']],
    alat: t => t === 'anggota' ? btn('Tambah anggota', 'panel', 'anggota/1') : '',
    isi(t) {
        if (t === 'trx') {
            const l = S.jurnal.filter(j => j[5] === 'QRIS');
            return `<dl class="ringkas">
                  <div>
                    <dt>Masuk lewat QRIS hari ini</dt>
                    <dd>${rp(jum(l.filter(j => !j[0]), j => j[3]))}</dd>
                  </div>
                  <div>
                    <dt>Transaksi</dt>
                    <dd>${l.length}</dd>
                  </div>
                </dl>${tbl(['Keterangan', 'Jam', '>Jumlah'], l.map(j => [E(j[2]), j[1], rp(j[3])]))}`;
        }
        const a = S.pasien.filter(p => p.poin > 0).sort((x, y) => y.poin - x.poin);
        return `${tbl(['Anggota', 'WhatsApp', '>Poin'], a.map(p => [nm(p.nama, 'RM ' + p.rm), E(p.wa), N(p.poin)]))}<p class="redup">Contoh aturan: belanja Rp1.000 mendapat 1 poin, bertambah otomatis saat bayar di kasir.</p>`;
    }
};

PANEL.anggota = () => {
    const b = S.pasien.filter(p => !p.poin);
    return [
        'Tambah anggota',
        b.length
            ? `${fld('Pasien', 'ang', { pil: b.map(p => [p.id, `${p.nama}, RM ${p.rm}`]) })}<div>${btn('Jadikan anggota', 'anggota')}</div>`
            : '<p>Semua pasien sudah menjadi anggota.</p>'
    ];
};

A.anggota = () => {
    const p = Pz(D('ang', S.pasien.find(p => !p.poin).id));
    p.poin = 10;
    delete S.d.ang;
    S.panel = null;
    kabar(`${p.nama} menjadi anggota dengan 10 poin awal.`);
};

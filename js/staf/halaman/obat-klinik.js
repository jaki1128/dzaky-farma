/* Obat klinik: persediaan yang dipakai tim medis */

HAL.obatk = {
    sub: () => unitKu() ? `Persediaan tim medis ${Un(unitKu()).n}` : 'Persediaan tim medis tiap klinik',
    alat() {
        const u = unitKu() || D('ok', 'umum');
        return btn('Catat pemakaian', 'panel', 'pakaiK/' + u, 'b2') + btn('Minta ke apotek', 'keMinta', u);
    },
    isi() {
        const u = unitKu() || D('ok', 'umum');
        const m = S.minta.filter(x => x.unit === u);
        const p = S.pemakaian.filter(x => x[1] === u);
        return `${unitKu() ? '' : `<div>${saring('ok', U4.map(x => [x, UNIT[x].n]), 'umum')}</div>`}${m.filter(x => !x.st).map(x => `<p class="kabarB">Permintaan ${x.isi.map(([o, q]) => `${E(Ob(o).n)} × ${q}`).join(', ')} menunggu dikirim apotek.</p>`)
            .join('')}<div class="dua">${`<section class="tumpuk">
                  <h2>Yang ada di klinik</h2>${tbl(['Barang', '>Sisa', '>Minimum', '>Di apotek'], Object.entries(S.stokK[u]).map(([o, x]) => [
            `<b class="tebal">${E(Ob(o).n)}</b>`,
            `${x[0] < x[1] ? `<b class="merah tebal">${x[0]}</b>` : x[0]} ${E(Ob(o).s)}`,
            x[1],
            N(Ob(o).stok)
        ]))}</section>`}<section class="tumpuk">
                <h2>Dipakai hari ini</h2>${p.length
            ? `<ul class="riwayat">${p.map(x => `<li><p class="t">${x[0]}, ${E(x[4])}</p><p>${E(Ob(x[2]).n)}, ${x[3]} ${E(Ob(x[2]).s)}</p></li>`).join('')}</ul>`
            : '<p class="redup">Belum ada pemakaian.</p>'}</section></div>`;
    }
};

A.keMinta = u => {
    S.hal = 'obatk';
    alamat('#obatk', 1);
    if (!unitKu())
        S.d.ok = u;
    S.panel = { j: 'minta', v: u };
};

PANEL.minta = u => [
    'Minta ke apotek',
    `<p class="redup">Isi jumlah yang dibutuhkan ${Un(u).n}. Yang menipis sudah terisi.</p>${dafis(Object.entries(S.stokK[u]).map(([o, x]) => [
        `${E(Ob(o).n)}<br><span class="kecil">sisa ${x[0]}</span>`,
        fld('', 'mi' + o, {
            tipe: 'number',
            isi: x[0] < x[1] ? x[1] * 3 - x[0] : '',
            ph: '0',
            x: `min="0" aria-label="Jumlah ${E(Ob(o).n)}" style="text-align:right;width:104px;margin-left:auto"`
        })
    ]))}<div>${btn('Kirim permintaan', 'minta', u)}</div>`
];

A.minta = u => {
    const l = Object.entries(S.stokK[u]).map(([o, x]) => [+o, parseInt(D('mi' + o, x[0] < x[1] ? x[1] * 3 - x[0] : '')) || 0]).filter(r => r[1] > 0);
    if (!l.length)
        return kabar('Isi jumlah minimal satu barang.'), false;
    S.minta.unshift({ id: Date.now(), unit: u, isi: l, st: 0, t: Date.now() });
    Object.keys(S.d).filter(k => /^mi\d+$/.test(k)).forEach(k => delete S.d[k]);
    S.panel = null;
    kabar('Permintaan terkirim ke apotek.');
};

PANEL.pakaiK = u => [
    'Catat pemakaian',
    `<p class="redup">Untuk obat yang dipakai di luar daftar tindakan.</p>${fld('Barang', 'pk.o', { pil: Object.entries(S.stokK[u]).map(([o, x]) => [o, `${Ob(o).n}, sisa ${x[0]}`]) })}${fld('Jumlah', 'pk.q', { tipe: 'number', isi: '1', x: 'min="1"' })}${fld('Keterangan', 'pk.k', { ph: 'Misalnya: ganti perban A-02' })}<div>${btn('Simpan pemakaian', 'pakaiK', u)}</div>`
];

A.pakaiK = u => {
    const o = +D('pk.o', Object.keys(S.stokK[u])[0]);
    const q = parseInt(D('pk.q', 1));
    if (!(q > 0))
        return kabar('Isi jumlahnya.'), false;
    if (q > stK(u, o))
        return kabar(`Sisa ${Ob(o).n} hanya ${stK(u, o)}.`), false;
    pakaiK(u, o, q, D('pk.k').trim() || 'Pemakaian lain');
    ['pk.o', 'pk.q', 'pk.k'].forEach(k => delete S.d[k]);
    S.panel = null;
    kabar(`${Ob(o).n} berkurang ${q}.`);
};

PANEL.klinik = u => {
    const a = S.kunj.filter(k => k.unit === u);
    const x = UNIT[u];
    const l = tipisK(u);
    return [
        x.n,
        `${dafis([
            ['Dokter', namaDok(u)],
            ['Kunjungan hari ini', a.length],
            ['Menunggu dokter', a.filter(k => ['tunggu', 'periksa'].includes(k.st)).length],
            ['Resep dikirim', a.filter(k => k.resep.length).length],
            ['SATUSEHAT', lenc('Simulasi', 'n')],
            ['BPJS Kesehatan', x.bpjs ? lenc('Simulasi', 'n') : 'Tidak dipakai'],
            ['Obat klinik', l.length ? `<span class="merah tebal">${l.map(o => E(Ob(o).n)).join(', ')} menipis</span>` : 'Cukup']
        ])}<section>
              <h3>Pasien</h3>
              <ul class="antre">${a.map(k => `<li><button type="button" data-a="panel" data-v="kunj/${k.id}"><span class="no">${k.no}</span><b>${E(Pz(k.p).nama)}</b><small>${ST[k.st]}</small></button></li>`)
            .join('')}</ul>
            </section>`
    ];
};

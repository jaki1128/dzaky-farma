/* Stok obat apotek */

const KKAT = () => [...new Set(U4.flatMap(u => Object.keys(S.stokK[u])))].map(Number).sort((a, b) => a - b);

const saatR = t => `${new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${pukul(t)}`;
const tandaR = n => `<b class="tebal${n > 0 ? ' naik' : ''}">${n > 0 ? '+' : '−'}${N(Math.abs(n))}</b>`;

HAL.stok = {
    tab: () => [
        ['stok', 'Stok apotek'],
        ['klinik', `Stok klinik (${S.minta.filter(m => !m.st).length})`],
        ['opname', 'Stok opname'],
        ['riwayat', 'Riwayat'],
        ['pareto', 'Analisis Pareto']
    ],
    alat: t => t === 'stok' ? btn('Unduh Excel', 'excelStok', '', 'b2') : '',
    isi(t) {
        if (t === 'riwayat') {
            const q = D('stokq').toLowerCase();
            const n = +D('rwh', '7');
            const l = S.mutasi.filter(x => isoTgl(-n) <= iso(new Date(x[0])) && (Ob(x[1]).n + x[3]).toLowerCase().includes(q));
            return `<div class="baris ujung">
                  <div style="width:min(320px,100%)">${fld('', 'stokq', { live: 1, ph: 'Cari obat atau keterangan', x: 'aria-label="Cari riwayat"' })}</div>${saring('rwh', [['0', 'Hari ini'], ['2', '3 hari'], ['7', '7 hari']], '7')}</div>${tbl(['Obat', 'Waktu', 'Keterangan', '>Jumlah', '>Sisa'], l.slice(0, 80).map(x => [
                `<b class="tebal">${E(Ob(x[1]).n)}</b>`,
                saatR(x[0]),
                E(x[3]),
                tandaR(x[2]),
                N(x[4])
            ]), 'Tidak ada perubahan stok di rentang ini.')}`;
        }
        if (t === 'klinik') {
            const b = S.minta.filter(m => !m.st);
            return `<section class="tumpuk">
                  <h2>Permintaan dari klinik</h2>${b.length
                ? `<ul class="minta">${b.map(m => `<li>
                      <p><b class="tebal">${Un(m.unit).n}</b><small>${m.isi.map(([o, q]) => `${Ob(o).n} × ${q}`).join(', ')}</small></p><span class="redup kecil">${lama(m.t)}</span>${btn('Kirim ke klinik', 'kirimMinta', m.id, 'pas')}</li>`)
                    .join('')}</ul>`
                : '<p class="redup">Tidak ada permintaan.</p>'}</section>
                <section class="tumpuk">
                  <h2>Persediaan tim medis di tiap klinik</h2>${tbl(['Barang', ...U4.map(u => '>' + UNIT[u].s), '>Di apotek'], KKAT().map(o => [
                `<b class="tebal">${E(Ob(o).n)}</b>`,
                ...U4.map(u => {
                    const x = S.stokK[u][o];
                    return !x ? '<span class="redup">0</span>' : x[0] < x[1] ? `<b class="merah tebal">${x[0]}</b>` : x[0];
                }),
                N(Ob(o).stok)
            ]))}<p class="redup">Merah berarti di bawah minimum klinik itu. Angkanya berkurang sendiri saat dokter mencatat tindakan.</p>
                </section>`;
        }
        if (t === 'stok') {
            const q = D('stokq').toLowerCase();
            const f = D('sar', 'semua');
            const l = S.obat.filter(o => (o.n + o.kode + o.kat).toLowerCase().includes(q) && (f === 'semua' || (f === 'tipis' ? tipis(o) : dekatExp(o))));
            return `<div class="baris ujung">
                  <div style="width:min(320px,100%)">${fld('', 'stokq', { live: 1, ph: 'Cari nama, kode, atau kategori', x: 'aria-label="Cari obat"' })}</div>${saring('sar', [
                ['semua', 'Semua'],
                ['tipis', `Stok menipis (${S.obat.filter(tipis).length})`],
                ['exp', `Hampir kedaluwarsa (${S.obat.filter(dekatExp).length})`]
            ], 'semua')}</div>${tbl(['Obat', 'Golongan', '>Harga', '>Stok', 'Kedaluwarsa'], l.map(o => R([
                `<b class="tebal">${E(o.n)}</b><br><span class="redup kecil">${E(o.kat)}</span>`,
                gol(o.g),
                rp(o.h),
                `${tipis(o) ? `<b class="merah tebal">${N(o.stok)}</b>` : N(o.stok)}${meter(o)}`,
                dekatExp(o) ? `<b class="merah tebal">${blnThn(o.exp)}</b>` : blnThn(o.exp)
            ], 'panel', 'obat/' + o.id, S.panel?.v == o.id)), 'Tidak ada obat yang cocok.')}`;
        }
        if (t === 'opname') {
            const n = S.obat.filter(o => D('op' + o.id) !== '').length;
            return `<div class="baris ujung">
                  <p class="redup">Hitung stok di rak, lalu isi angkanya. ${n} dari ${S.obat.length} sudah dihitung.</p>${btn('Simpan penyesuaian', 'opname', '', '', n ? '' : 'disabled')}</div>${tbl(['Obat', '>Stok sistem', '>Stok di rak', '>Selisih', '>Nilai selisih'], S.obat.map(o => {
                const v = D('op' + o.id);
                const s = v === '' ? null : +v - o.stok;
                return [
                    `<b class="tebal">${E(o.n)}</b>`,
                    N(o.stok),
                    fld('', 'op' + o.id, {
                        tipe: 'number',
                        live: 1,
                        x: `min="0" aria-label="Stok ${E(o.n)} di rak" style="text-align:right;width:104px;margin-left:auto"`
                    }),
                    s === null ? '' : s ? `<b class="merah tebal">${s > 0 ? '+' : '−'}${N(Math.abs(s))}</b>` : 'Cocok',
                    s ? rp(s * o.b) : ''
                ];
            }))}`;
        }
        const by = D('par', 'nilai');
        const f = o => by === 'nilai' ? o.jual * o.h : o.jual;
        const l = S.obat.filter(o => !o.titip).sort((a, b) => f(b) - f(a));
        const tot = jum(l, f);
        let c = 0;
        const r = l.map(o => {
            const s = c / tot;
            c += f(o);
            return [o, f(o), c / tot, s < .8 ? 'A' : s < .95 ? 'B' : 'C'];
        });
        const A1 = r.filter(x => x[3] === 'A');
        return `<div class="baris ujung">
              <p class="besar">${A1.length} dari ${l.length} obat menyumbang ${Math.round(A1.at(-1)[2] * 100)}% penjualan</p>${saring('par', [['nilai', 'Nilai penjualan'], ['jumlah', 'Jumlah terjual']], 'nilai')}</div>${tbl(['Obat', 'Porsi', '>' + (by === 'nilai' ? 'Penjualan' : 'Terjual'), '>Kumulatif', 'Kelas'], r.map(([o, v, k, g]) => [
            `<b class="tebal">${E(o.n)}</b>`,
            `<span class="batang"><span class="r" style="display:block;min-width:140px"><i style="width:${v / r[0][1] * 100}%;${g === 'A' ? 'background:var(--biru)' : ''}"></i></span></span>`,
            by === 'nilai' ? rp(v) : N(v),
            Math.round(k * 100) + '%',
            lenc(g, g === 'A' ? 'b' : 'n')
        ]))}<p class="redup">Kelas A paling sering diperiksa stoknya karena paling besar pengaruhnya. Kelas B menyusul, kelas C cukup sebulan sekali.</p>`;
    }
};

PANEL.obat = v => {
    const o = Ob(v);
    const m = S.mutasi.filter(x => x[1] === o.id).slice(0, 6);
    const k = U4.filter(u => S.stokK[u][o.id]);
    return [
        E(o.n),
        `<div class="baris">${gol(o.g)}${tipis(o) ? lenc('Stok menipis') : ''}${dekatExp(o) ? lenc('Hampir kedaluwarsa') : ''}</div>${dafis([
            ['Kode', o.kode],
            ['Kategori', E(o.kat)],
            ['Satuan', o.s],
            ['Harga jual', rp(o.h)],
            ['Harga beli', rp(o.b)],
            ['Stok', `${N(o.stok)}, minimum ${N(o.min)}`],
            ...k.map(u => ['Di ' + UNIT[u].n, N(S.stokK[u][o.id][0])]),
            ['Batch', E(o.batch)],
            ['Kedaluwarsa', blnThn(o.exp)]
        ])}<div>${btn('Ubah harga dan data', 'panel', 'obatUbah/' + o.id, 'b2')}</div>
            <section>
              <h3>Stok masuk</h3>
              <div class="medan" style="grid-template-columns:1fr 1fr">${fld('Jumlah', 'm.q', { tipe: 'number', x: 'min="1"' })}${fld('Nomor batch', 'm.bt')}${fld('Kedaluwarsa', 'm.ex', { tipe: 'month', kls: 'penuh' })}</div>
              <div>${btn('Catat stok masuk', 'stokMasuk', o.id, 'b2')}</div>
            </section>
            <section>
              <h3>Riwayat stok</h3>${m.length
            ? tbl(['Keterangan', '>Jumlah'], m.map(x => [`${E(x[3])}<br><span class="redup kecil">${saatR(x[0])}</span>`, `${tandaR(x[2])}<br><span class="redup kecil">sisa ${N(x[4])}</span>`]))
            : '<p class="redup">Belum ada perubahan stok.</p>'}</section>`
    ];
};

A.stokMasuk = v => {
    const o = Ob(v);
    const q = parseInt(D('m.q'));
    if (!(q > 0))
        return kabar('Isi jumlah yang masuk.'), false;
    stok(o, q, 'Stok masuk');
    if (D('m.bt').trim())
        o.batch = D('m.bt').trim();
    if (D('m.ex'))
        o.exp = D('m.ex');
    ['m.q', 'm.bt', 'm.ex'].forEach(k => delete S.d[k]);
    kabar(`${N(q)} ${o.s} ${o.n} ditambahkan.`);
};

A.opname = () => {
    let n = 0;
    S.obat.forEach(o => {
        const v = D('op' + o.id);
        if (v !== '' && +v >= 0) {
            if (+v !== o.stok) {
                stok(o, +v - o.stok, 'Stok opname');
                n++;
            }
            delete S.d['op' + o.id];
        }
    });
    kabar(n ? `${n} obat disesuaikan dengan hitungan rak.` : 'Semua yang dihitung sudah cocok.');
};

A.kirimMinta = v => {
    const m = S.minta.find(x => x.id === +v);
    const kr = m.isi.find(([o, q]) => Ob(o).stok < q);
    if (kr)
        return kabar(`Stok ${Ob(kr[0]).n} di apotek tidak cukup.`), false;
    m.isi.forEach(([o, q]) => {
        stok(Ob(o), -q, 'Dikirim ke ' + Un(m.unit).n);
        (S.stokK[m.unit][o] ||= [0, 5])[0] += q;
    });
    m.st = 1;
    m.jam = jam();
    kabar(`Terkirim, stok ${Un(m.unit).n} bertambah.`);
};

A.excelStok = () => {
    unduhExcel(`Stok apotek ${isoTgl()}`, [['Kode', 9], ['Obat', 30], ['Kategori', 24], ['Golongan', 16], ['Satuan', 10], ['Harga beli', 12], ['Harga jual', 12], ['Stok', 10], ['Stok minimum', 14], ['Nilai stok', 15], ['Batch', 14], ['Kedaluwarsa', 14]], [
        ...S.obat.map(o => [o.kode, o.n, o.kat, GOL[o.g], o.s, o.b, o.h, o.stok, o.min, o.stok * o.b, o.batch, new Date(o.exp + '-01T00:00')]),
        ['Total', '', '', '', '', '', '', '', '', jum(S.obat, o => o.stok * o.b)]
    ]);
    return false;
};

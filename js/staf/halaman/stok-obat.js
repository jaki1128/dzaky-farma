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
                      <p><b class="tebal">${Un(m.unit).n}</b><small>${m.isi.map(([o, q]) => `${E(Ob(o).n)} × ${q}`).join(', ')}</small></p><span class="redup kecil">${lama(m.t)}</span>${btn('Kirim ke klinik', 'kirimMinta', m.id, 'pas')}</li>`)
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
            const l = S.obat.filter(o => [o.n, o.kode, o.bar, o.kat, o.rak].join(' ').toLowerCase().includes(q) && (f === 'semua' || (f === 'tipis' ? tipis(o) : dekatExp(o))));
            const [r, lagi] = sebagian(l, 'stok');
            return `<div class="baris ujung">
                  <div style="width:min(320px,100%)">${fld('', 'stokq', { live: 1, ph: 'Cari nama, kode, atau kategori', x: 'aria-label="Cari obat"' })}</div>${saring('sar', [
                ['semua', 'Semua'],
                ['tipis', `Stok menipis (${S.obat.filter(tipis).length})`],
                ['exp', `Hampir kedaluwarsa (${S.obat.filter(dekatExp).length})`]
            ], 'semua')}</div>${tbl(['Obat', 'Golongan', '>Harga', '>Stok', 'Kedaluwarsa'], r.map(o => R([
                `<b class="tebal">${E(o.n)}</b><br><span class="redup kecil">${o.rak ? `Rak ${E(o.rak)}, ` : ''}${E(o.kat)}</span>`,
                gol(o.g),
                rp(o.h),
                `${tipis(o) ? `<b class="merah tebal">${N(o.stok)}</b>` : N(o.stok)}${meter(o)}`,
                dekatExp(o) ? `<b class="merah tebal">${blnThn(o.exp)}</b>` : blnThn(o.exp)
            ], 'panel', 'obat/' + o.id, S.panel?.v == o.id)), 'Tidak ada obat yang cocok.')}${lagi}`;
        }
        if (t === 'opname') {
            const n = S.obat.filter(o => D('op' + o.id) !== '').length;
            const q = D('stokq').toLowerCase();
            const [r, lagi] = sebagian(S.obat.filter(o => [o.n, o.kode, o.bar, o.rak].join(' ').toLowerCase().includes(q)), 'opname');
            return `<div class="baris ujung">
                  <div style="width:min(320px,100%)">${fld('', 'stokq', { live: 1, ph: 'Cari nama, rak, atau barcode', x: 'aria-label="Cari obat"' })}</div>${btn('Simpan penyesuaian', 'opname', '', '', n ? '' : 'disabled')}</div>
                <p class="redup">Hitung stok di rak, lalu isi angkanya. ${n} dari ${N(S.obat.length)} sudah dihitung.</p>${tbl(['Obat', '>Stok sistem', '>Stok di rak', '>Selisih', '>Nilai selisih'], r.map(o => {
                const v = D('op' + o.id);
                const s = v === '' ? null : angkaD('op' + o.id) - o.stok;
                return [
                    `<b class="tebal">${E(o.n)}</b>${o.rak ? `<br><span class="redup kecil">Rak ${E(o.rak)}</span>` : ''}`,
                    N(o.stok),
                    fld('', 'op' + o.id, {
                        live: 1,
                        x: `inputmode="numeric" maxlength="7" aria-label="Stok ${E(o.n)} di rak" style="text-align:right;width:104px;margin-left:auto"`
                    }),
                    s === null ? '' : s ? `<b class="merah tebal">${s > 0 ? '+' : '−'}${N(Math.abs(s))}</b>` : 'Cocok',
                    s ? rp(s * o.b) : ''
                ];
            }), 'Tidak ada obat yang cocok.')}${lagi}`;
        }
        const by = D('par', 'nilai');
        const f = o => by === 'nilai' ? o.jual * o.h : o.jual;
        const l = S.obat.filter(o => !o.titip && f(o)).sort((a, b) => f(b) - f(a));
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
    const c = cukupHari(o);
    return [
        E(o.n),
        `<div class="baris">${gol(o.g)}${tipis(o) ? lenc('Stok menipis') : ''}${dekatExp(o) ? lenc('Hampir kedaluwarsa') : ''}</div>${dafis([
            ['Stok', `${N(o.stok)} ${E(o.s)}, minimum ${N(o.min)}`],
            c !== null && o.stok > 0 && ['Cukup untuk', `${N(c)} hari`],
            ['Letak', o.rak ? 'Rak ' + E(o.rak) : 'Belum diisi'],
            ['Harga jual', rp(o.h) + (o.h2 ? `, anggota ${rp(o.h2)}` : '')],
            ['Harga beli', o.ba ? `${rp(o.ba)}, untung ${untungO(o)}%` : 'Belum ada'],
            o.kand && ['Kandungan', E(o.kand)],
            o.guna && ['Kegunaan', E(o.guna)],
            ['Dibeli dari', E(o.titip ? o.titip.pem : S.pemasok[o.pem]?.n || 'Belum diisi')],
            ...k.map(u => ['Di ' + UNIT[u].n, `${N(S.stokK[u][o.id][0])} ${E(o.s)}`])
        ])}<div>${btn('Ubah data obat', 'panel', 'obatUbah/' + o.id, 'b2')}</div>
            <section>
              <h3>Batch di rak</h3>${o.bts.length
            ? tbl(['Batch', 'Kedaluwarsa', '>Sisa'], o.bts.map((b, i) => [E(b[0]), !i && dekatExp(o) ? `<b class="merah tebal">${blnThn(b[1])}</b>` : blnThn(b[1]), N(b[2])]))
            : '<p class="redup">Stoknya kosong.</p>'}${o.bts.length > 1 ? '<p class="redup kecil">Yang paling dulu kedaluwarsa dikeluarkan lebih dulu.</p>' : ''}
            </section>
            <section>
              <h3>Riwayat stok</h3>${m.length
            ? tbl(['Keterangan', '>Jumlah'], m.map(x => [`${E(x[3])}<br><span class="redup kecil">${saatR(x[0])}</span>`, `${tandaR(x[2])}<br><span class="redup kecil">sisa ${N(x[4])}</span>`]))
            : '<p class="redup">Belum ada perubahan stok.</p>'}</section>
            ${o.stok > 0 && !o.titip ? `<section>
              <h3>Rusak atau kedaluwarsa</h3>
              <div class="medan">${fld('Jumlah dibuang', 'm.q', { ph: '0', x: 'inputmode="numeric" maxlength="6"' })}${fld('Sebabnya', 'm.k', { pil: ['Kedaluwarsa', 'Rusak', 'Hilang'] })}</div>
              <div>${btn('Keluarkan dari stok', 'buangO', o.id, 'b2')}</div>
            </section>` : ''}`
    ];
};

/* barang yang tidak bisa dijual lagi: stoknya berkurang dan nilainya menjadi biaya */
A.buangO = v => {
    const o = Ob(v);
    const q = angkaD('m.q');
    if (!q || q > o.stok)
        return kabar(`Isi jumlahnya, paling banyak ${N(o.stok)}.`), false;
    const n = nilaiS(o, q);
    const sebab = D('m.k', 'Kedaluwarsa');
    stok(o, -q, sebab);
    catat('selisih', `${o.n} ${sebab.toLowerCase()}, ${N(q)} ${o.s}`, [['selisih', n, 'apotek'], ['stok', -n]], { b: 'apotek', s: '' });
    lupa('m.');
    kabar(`${N(q)} ${o.s} ${o.n} dikeluarkan dari stok, nilainya ${rp(n)}.`);
};

A.opname = () => {
    let n = 0;
    let nilai = 0;
    S.obat.forEach(o => {
        const k = 'op' + o.id;
        if (D(k) === '')
            return;
        const s = angkaD(k) - o.stok;
        if (s) {
            nilai += o.titip ? 0 : nilaiS(o, s);
            stok(o, s, 'Stok opname');
            n++;
        }
        delete S.d[k];
    });
    if (nilai)
        catat('selisih', `Selisih stok opname, ${n} obat`, [['selisih', -nilai, 'apotek'], ['stok', nilai]], { b: 'apotek', s: '' });
    kabar(n ? `${n} obat disesuaikan${nilai ? `, selisihnya ${rp(nilai)}` : ''}.` : 'Semua yang dihitung sudah cocok.');
};

A.kirimMinta = v => {
    const m = S.minta.find(x => x.id === +v);
    const kr = m.isi.find(([o, q]) => Ob(o).stok < q);
    if (kr)
        return kabar(`Stok ${Ob(kr[0]).n} di apotek tidak cukup.`), false;
    const nilai = jum(m.isi, ([o, q]) => nilaiS(Ob(o), q));
    m.isi.forEach(([o, q]) => {
        stok(Ob(o), -q, 'Dikirim ke ' + Un(m.unit).n);
        (S.stokK[m.unit][o] ||= [0, 5])[0] += q;
    });
    catat('bahan', `Obat dan alat dikirim ke ${Un(m.unit).n}`, [['bahan', nilai], ['stok', -nilai]], { b: 'klinik', u: m.unit, s: '' });
    m.st = 1;
    m.jam = jam();
    kabar(`Terkirim, stok ${Un(m.unit).n} bertambah.`);
};

A.excelStok = () => {
    unduhExcel(`Stok apotek ${isoTgl()}`, [['Kode', 9], ['Obat', 30], ['Kategori', 24], ['Golongan', 16], ['Rak', 8], ['Satuan', 10], ['Harga beli', 12], ['Harga jual', 12], ['Stok', 10], ['Stok minimum', 14], ['Nilai stok', 15], ['Batch', 14], ['Kedaluwarsa', 14]], [
        ...S.obat.map(o => [o.kode, o.n, o.kat, GOL[o.g], o.rak || '', o.s, Math.round(o.ba), o.h, o.stok, o.min, Math.round(o.stok * o.b), o.batch, o.exp ? new Date(o.exp + '-01T00:00') : '']),
        ['Total', '', '', '', '', '', '', '', '', '', Math.round(jum(S.obat, o => o.stok * o.b))]
    ]);
    return false;
};

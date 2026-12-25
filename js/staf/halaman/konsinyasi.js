/* Konsinyasi: barang titipan, setoran ke pemilik, dan retur barang */

const titipan = () => S.obat.filter(o => o.titip);
const ALASAN_R = ['Tidak laku', 'Hampir kedaluwarsa', 'Sudah kedaluwarsa', 'Rusak', 'Ditarik pemilik'];

HAL.titip = {
    tab: () => [['barang', 'Barang titipan'], ['retur', `Retur (${S.retur.length})`]],
    alat: () => btn('Retur barang', 'panel', 'returT/0', 'b2') + btn('Barang titipan baru', 'panel', 'titipBaru/1'),
    isi(t) {
        if (t === 'retur')
            return tbl(['Barang', 'Pemilik', 'Alasan', '>Jumlah', 'Tanggal', ''], S.retur.map(r => [
                `<b class="tebal">${E(r.n)}</b><br><span class="redup kecil">${r.no}</span>`,
                E(r.pem),
                E(r.alasan) + (r.ket ? `<br><span class="redup kecil">${E(r.ket)}</span>` : ''),
                `${N(r.q)} ${E(r.s)}`,
                `${tglId(r.tgl, pendekT)}<br><span class="redup kecil">${E(r.oleh)}</span>`,
                btn('Cetak bukti', 'buktiRetur', r.no, 'b2 pas')
            ]), 'Belum ada barang yang diretur. Tekan "Retur barang" untuk mengembalikan barang ke pemiliknya.');
        const l = titipan();
        const s = jum(l, o => sisaSetor(o) * o.b);
        return `<dl class="ringkas">
              <div>
                <dt>Harus disetor</dt>
                <dd>${rp(s)}<small>ke ${l.filter(o => sisaSetor(o)).length} pemilik</small></dd>
              </div>
              <div>
                <dt>Untung dari yang laku</dt>
                <dd>${rp(jum(l, o => o.titip.laku * (o.h - o.b)))}<small>bulan ini</small></dd>
              </div>
            </dl>${tbl(['Barang', 'Pemilik', '>Sisa', '>Laku', '>Harus disetor', ''], l.map(o => R([
            `<b class="tebal">${E(o.n)}</b>`,
            E(o.titip.pem),
            N(o.stok),
            N(o.titip.laku),
            sisaSetor(o) ? `<b class="tebal">${rp(sisaSetor(o) * o.b)}</b>` : 'Sudah lunas',
            sisaSetor(o) ? btn('Setor', 'setor', o.id, 'b2 pas') : ''
        ], 'panel', 'titip/' + o.id, S.panel?.v == o.id)))}<p class="redup">Angka laku bertambah sendiri saat barangnya terjual di Penjualan.</p>`;
    }
};

A.setor = v => {
    const o = Ob(v);
    const n = sisaSetor(o) * o.b;
    catat('titip', `Setoran titipan ${o.titip.pem}`, [['titipan', n], ['bank', -n]], { b: 'apotek', s: '' });
    o.titip.setor = o.titip.laku;
    kabar(`${rp(n)} disetor ke ${o.titip.pem}.`);
};

PANEL.titip = v => {
    const o = Ob(v);
    return [
        E(o.n),
        `${dafis([
            ['Pemilik', E(o.titip.pem)],
            ['Harga jual', rp(o.h)],
            ['Setoran per barang', rp(o.b)],
            ['Untung per barang', rp(o.h - o.b)],
            ['Sisa di rak', `${N(o.stok)} ${E(o.s)}`],
            ['Laku', N(o.titip.laku)]
        ])}${o.stok ? `<div>${btn('Retur ke pemilik', 'panel', 'returT/' + v, 'b2')}</div>` : ''}<section>
              <h3>Titipan bertambah</h3>${fld('Jumlah', 'tt.q', { tipe: 'number', x: 'min="1"' })}<div>${btn('Titipan masuk', 'titipMasuk', v, 'b2')}</div>
            </section>`
    ];
};

A.titipMasuk = v => {
    const o = Ob(v);
    const q = parseInt(D('tt.q'));
    if (!(q > 0))
        return kabar('Isi jumlahnya.'), false;
    stok(o, q, 'Titipan masuk');
    delete S.d['tt.q'];
    kabar(`${o.n} bertambah ${q}.`);
};

/* barang yang dikembalikan ke pemiliknya. Barangnya bukan milik apotek, jadi tidak ada uang yang dicatat */
PANEL.returT = v => {
    const l = titipan().filter(o => o.stok);
    if (!l.length)
        return ['Retur barang', '<p class="redup">Tidak ada barang titipan di rak.</p>'];
    const o = Ob(D('rt.o', +v ? v : l[0].id));
    return [
        'Retur barang',
        `${fld('Barang', 'rt.o', { isi: String(o.id), pil: l.map(x => [String(x.id), x.n]) })}
        ${dafis([['Pemilik', E(o.titip.pem)], ['Sisa di rak', `${N(o.stok)} ${E(o.s)}`], o.exp && ['Kedaluwarsa', blnThn(o.exp)]])}
        ${fld(`Jumlah yang dikembalikan (${E(o.s)})`, 'rt.q', { ph: '0', x: 'inputmode="numeric" maxlength="5"' })}
        ${fld('Alasan', 'rt.a', { pil: ALASAN_R })}
        ${fld('Keterangan (opsional)', 'rt.k', { x: 'maxlength="120"' })}
        <div>${btn('Simpan retur', 'simpanRetur', o.id)}</div>`
    ];
};

A.simpanRetur = v => {
    const o = Ob(v);
    const q = angkaD('rt.q');
    if (!q || q > o.stok)
        return kabar(`Isi jumlahnya, paling banyak ${N(o.stok)}.`), $('f-rt-q')?.focus(), false;
    const r = {
        no: 'RT-' + String(++S.noRetur).padStart(3, '0'), tgl: isoTgl(), jam: jam(), o: o.id, n: o.n, pem: o.titip.pem, q, s: o.s, b: o.b,
        alasan: D('rt.a', ALASAN_R[0]), ket: D('rt.k').trim(), oleh: aku().n
    };
    stok(o, -q, `Retur ke pemilik, ${r.no}`);
    S.retur.unshift(r);
    S.log.unshift([jam(), aku().n, `Retur ${r.no}: ${N(q)} ${o.s} ${o.n} ke ${r.pem}`]);
    lupa('rt.');
    S.panel = null;
    S.tab.titip = 'retur';
    gambar();
    A.buktiRetur(r.no);
    kabar(`${o.n} berkurang ${N(q)}.`);
    return false;
};

A.buktiRetur = v => {
    const r = S.retur.find(x => x.no === v);
    dialog(`${kop()}<p class="besar" style="margin-bottom:14px">Bukti retur ${r.no}</p>${dafis([
        ['Tanggal', `${tglId(r.tgl)}, ${r.jam}`],
        ['Pemilik', E(r.pem)],
        ['Barang', E(r.n)],
        ['Jumlah', `${N(r.q)} ${E(r.s)}`],
        ['Alasan', E(r.alasan)],
        r.ket && ['Keterangan', E(r.ket)]
    ])}<div class="ttd2"><p>Yang menyerahkan<br><br><br>${E(r.oleh)}</p><p>Yang menerima<br><br><br>${E(r.pem)}</p></div>`, 1);
    return false;
};

PANEL.titipBaru = () => [
    'Barang titipan baru',
    `${fld('Nama barang', 'tb.n')}${fld('Pemilik', 'tb.p')}<div class="medan">${fld('Setoran per barang', 'tb.b', { rp: 1, ph: '0' })}${fld('Harga jual', 'tb.h', { rp: 1, ph: '0' })}${fld('Jumlah dititipkan', 'tb.q', { ph: '0', x: 'inputmode="numeric" maxlength="5"' })}${fld('Satuan', 'tb.s', { pil: ['botol', 'kotak', 'buah', 'saset', 'pak'] })}</div>${fld('Kedaluwarsa (opsional)', 'tb.e', { tipe: 'month' })}<div>${btn('Simpan titipan', 'titipBaru')}</div>`
];

A.titipBaru = () => {
    const n = D('tb.n').trim();
    const p = D('tb.p').trim();
    const b = angkaD('tb.b');
    const h = angkaD('tb.h');
    const q = angkaD('tb.q');
    if (n.length < 3 || p.length < 3)
        return kabar('Isi nama barang dan pemiliknya.'), false;
    if (!b || h <= b)
        return kabar('Harga jual harus lebih besar dari setoran.'), false;
    if (!q)
        return kabar('Isi jumlah yang dititipkan.'), false;
    if (S.obat.some(o => o.n.toLowerCase() === n.toLowerCase()))
        return kabar('Barang dengan nama itu sudah ada.'), false;
    const o = tambahObat({ n, kat: 'Titipan', g: 'lain', s: D('tb.s', 'botol'), h, b, ba: b, pem: -1, pabrik: p, exp: D('tb.e'), titip: { pem: p, laku: 0, setor: 0 } });
    stok(o, q, 'Titipan masuk', ['Titipan', D('tb.e')]);
    lupa('tb.');
    S.panel = null;
    kabar(`${n} siap dijual di Penjualan.`);
};

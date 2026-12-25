/* Konsinyasi */

HAL.titip = {
    sub: () => 'Barang titipan yang dibayar setelah laku',
    alat: () => btn('Barang titipan baru', 'panel', 'titipBaru/1'),
    isi() {
        const l = S.obat.filter(o => o.titip);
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
            ['Sisa di rak', N(o.stok)],
            ['Laku', N(o.titip.laku)]
        ])}<section>
              <h3>Tambah atau kembalikan</h3>${fld('Jumlah', 'tt.q', { tipe: 'number', x: 'min="1"' })}<div class="baris">${btn('Titipan masuk', 'titipUbah', v + '/1', 'b2')}${btn('Kembalikan ke pemilik', 'titipUbah', v + '/-1', 'b2')}</div>
            </section>`
    ];
};

A.titipUbah = v => {
    const [i, a] = v.split('/').map(Number);
    const o = Ob(i);
    const q = parseInt(D('tt.q'));
    if (!(q > 0))
        return kabar('Isi jumlahnya.'), false;
    if (a < 0 && q > o.stok)
        return kabar(`Sisa di rak hanya ${o.stok}.`), false;
    stok(o, a * q, a > 0 ? 'Titipan masuk' : 'Dikembalikan ke pemilik');
    delete S.d['tt.q'];
    kabar(`${o.n} ${a > 0 ? 'bertambah' : 'berkurang'} ${q}.`);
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

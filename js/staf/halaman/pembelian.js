/* Pembelian */

const pesanan = () => new Set(S.po.filter(x => !x.st).flatMap(x => x.isi.map(r => r[0])));

const perlu = () => {
    const s = pesanan();
    return S.obat.filter(o => tipis(o) && !o.titip && !s.has(o.id));
};

const usulQ = o => Math.ceil((o.min * 3 - o.stok) / 50) * 50;

const jtT = x => x.lunas
    ? ''
    : x.jt < 0
        ? '<b class="merah tebal">Lewat</b>'
        : x.jt <= 3 ? `<b class="merah tebal">${x.jt} hari lagi</b>` : hr(-x.jt, { day: 'numeric', month: 'short' });

HAL.beli = {
    sub: () => 'Pesanan dan faktur pemasok',
    tab: () => [['po', 'Pesanan'], ['perlu', `Perlu dipesan (${perlu().length})`], ['faktur', 'Faktur dan hutang']],
    alat: t => t === 'po' ? btn('Pesanan baru', 'panel', 'poBaru/1') : '',
    isi(t) {
        if (t === 'perlu') {
            const l = perlu();
            if (!l.length)
                return kosong('Tidak ada yang perlu dipesan', 'Obat muncul di sini saat stoknya di bawah minimum dan belum ada pesanannya.');
            return `<div class="baris ujung" style="align-items:flex-end">
                  <div style="width:min(300px,100%)">${fld('Pemasok', 'pem', { pil: S.pemasok.map((x, i) => [i, x]) })}</div>${btn(`Pesan ${l.length} obat`, 'pesanPerlu')}</div>${tbl(['Obat', '>Stok', '>Minimum', '>Dipesan', '>Perkiraan harga'], l.map(o => [
                `<b class="tebal">${E(o.n)}</b>`,
                `<b class="merah tebal">${N(o.stok)}</b>`,
                N(o.min),
                fld('', 'pq' + o.id, {
                    tipe: 'number',
                    live: 1,
                    isi: usulQ(o),
                    x: `min="0" aria-label="Jumlah ${E(o.n)}" style="text-align:right;width:104px;margin-left:auto"`
                }),
                rp((+D('pq' + o.id, usulQ(o)) || 0) * o.b)
            ]))}<p class="redup">Usulan jumlahnya sampai tiga kali stok minimum, boleh diubah.</p>`;
        }
        if (t === 'faktur') {
            const l = S.po.filter(x => x.st);
            const h = l.filter(x => !x.lunas);
            return `<dl class="ringkas">
                  <div>
                    <dt>Hutang ke pemasok</dt>
                    <dd>${rp(jum(h, totPo))}<small>${h.length} faktur</small></dd>
                  </div>
                  <div>
                    <dt>Jatuh tempo dalam 3 hari</dt>
                    <dd>${rp(jum(h.filter(dekatJt), totPo))}</dd>
                  </div>
                </dl>${tbl(['Pemasok', 'Faktur', '>Jumlah', 'Jatuh tempo', ''], l.map(x => [
                `<b class="tebal">${E(S.pemasok[x.pem])}</b>`,
                E(x.faktur),
                rp(totPo(x)),
                x.lunas ? lenc('Lunas', 'b') : jtT(x),
                x.lunas ? '' : btn('Bayar', 'bayarFaktur', x.no, 'b2 pas')
            ]), 'Belum ada faktur.')}`;
        }
        return tbl(['Pesanan', 'Pemasok', 'Isi', '>Total', 'Status'], S.po.map(x => R([
            `<b class="tebal">${x.no}</b><br><span class="redup kecil">${x.o ? hr(x.o, { day: 'numeric', month: 'short' }) : 'Hari ini'}</span>`,
            E(S.pemasok[x.pem]),
            isiPo(x),
            rp(totPo(x)),
            x.st ? lenc('Diterima', 'b') : lenc('Menunggu barang', 'n')
        ], 'panel', 'po/' + x.no, S.panel?.v === x.no)));
    }
};

const poBaru = (pem, isi) => {
    const x = { no: 'PO-' + String(++S.noPo).padStart(3, '0'), pem: +pem, isi, o: 0, st: 0 };
    S.po.unshift(x);
    return x;
};

PANEL.poBaru = () => [
    'Pesanan baru',
    `${fld('Pemasok', 'po.p', { pil: S.pemasok.map((x, i) => [i, x]) })}${fld('Barang', 'po.o', { pil: S.obat.filter(o => !o.titip).map(o => [o.id, `${o.n}, stok ${N(o.stok)}`]) })}${fld('Jumlah', 'po.q', { tipe: 'number', x: 'min="1"' })}<div>${btn('Buat pesanan', 'buatPo')}</div>`
];

A.buatPo = () => {
    const o = Ob(D('po.o', S.obat[0].id));
    const q = parseInt(D('po.q'));
    if (!(q > 0))
        return kabar('Isi jumlah yang dipesan.'), false;
    const x = poBaru(D('po.p', 0), [[o.id, q, o.b]]);
    ['po.p', 'po.o', 'po.q'].forEach(k => delete S.d[k]);
    S.panel = null;
    kabar(`${x.no} dibuat: ${o.n} × ${N(q)}.`);
};

A.pesanPerlu = () => {
    const l = perlu().map(o => [o.id, parseInt(D('pq' + o.id, usulQ(o))) || 0, o.b]).filter(r => r[1] > 0);
    if (!l.length)
        return kabar('Isi jumlah minimal satu obat.'), false;
    const x = poBaru(D('pem', 0), l);
    l.forEach(r => delete S.d['pq' + r[0]]);
    S.tab.beli = 'po';
    kabar(`${x.no} dibuat untuk ${S.pemasok[x.pem]}.`);
};

PANEL.po = v => {
    const x = S.po.find(p => p.no === v);
    return [
        x.no,
        `${dafis([
            ['Pemasok', E(S.pemasok[x.pem])],
            ...x.isi.map(([o, q, h]) => [`${Ob(o).n} × ${N(q)}`, rp(q * h)]),
            ['<b class="tebal" style="color:var(--tinta)">Total</b>', `<b class="tebal">${rp(totPo(x))}</b>`],
            x.st && ['Faktur', E(x.faktur)]
        ])}${x.st
            ? `<div>${lenc('Barang sudah masuk stok', 'b')}</div>`
            : `<section>
                  <h3>Terima barang</h3>${fld('Nomor faktur', 'tf.f')}${x.isi.map(([o]) => `<div class="medan" style="grid-template-columns:1fr 1fr">${fld('Batch ' + Ob(o).n, 'tf.b' + o)}${fld('Kedaluwarsa', 'tf.e' + o, { tipe: 'month' })}</div>`)
                .join('')}${fld('Jatuh tempo', 'tf.j', { pil: [['14', '14 hari'], ['30', '30 hari'], ['0', 'Tunai hari ini']] })}<div>${btn('Barang diterima', 'terimaPo', x.no)}</div>
                </section>`}`
    ];
};

A.terimaPo = v => {
    const x = S.po.find(p => p.no === v);
    const f = D('tf.f').trim();
    if (!f)
        return kabar('Isi nomor fakturnya.'), false;
    if (x.isi.some(([o]) => !D('tf.b' + o).trim() || !D('tf.e' + o)))
        return kabar('Isi batch dan kedaluwarsa tiap barang.'), false;
    x.isi.forEach(([o, q]) => {
        const b = Ob(o);
        stok(b, q, 'Pembelian ' + x.no);
        b.batch = D('tf.b' + o).trim();
        b.exp = D('tf.e' + o);
    });
    x.st = 1;
    x.faktur = f;
    x.jt = +D('tf.j', 14);
    Object.keys(S.d).filter(k => k.startsWith('tf.')).forEach(k => delete S.d[k]);
    S.panel = null;
    kabar(`${x.no} masuk stok, fakturnya tercatat sebagai hutang.`);
};

A.bayarFaktur = v => {
    const x = S.po.find(p => p.no === v);
    x.lunas = true;
    catat(`Faktur ${x.faktur}, ${S.pemasok[x.pem]}`, 0, totPo(x), 'Transfer', 'keluar');
    kabar(`Faktur ${x.faktur} lunas dan tercatat di keuangan.`);
};

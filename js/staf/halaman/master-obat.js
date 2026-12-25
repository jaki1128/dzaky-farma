/* Master data obat: semua keterangan satu obat, dipakai penjualan, pembelian, stok, dan resep */

const SATUAN = ['tablet', 'kapsul', 'botol', 'saset', 'tube', 'ampul', 'strip', 'buah', 'lembar', 'pasang', 'kotak'];
const KEMASAN = ['box', 'strip', 'botol', 'dus', 'pak'];

/* obat baru dengan isian yang lengkap, supaya semua halaman bisa langsung memakainya */
const tambahObat = x => {
    const id = Math.max(0, ...S.obat.map(o => o.id)) + 1;
    const o = {
        id, kode: 'OB' + String(id).padStart(3, '0'), bar: kodeBatang(id), n: '', kat: 'Belum dikelompokkan', g: 'bebas', s: 'tablet',
        h: 0, h2: 0, b: 0, ba: 0, stok: 0, min: 0, jual: 0, pem: 0, awalan: '', pabrik: '', rak: '', kem: null, kand: '', guna: '',
        bts: [], batch: 'Belum ada', exp: '', ...x
    };
    S.obat.push(o);
    return o;
};

const untungO = o => o.h ? Math.round((o.h - (o.ba || o.b)) / o.h * 100) : 0;

const layarObat = () => {
    const q = D('moq').toLowerCase().trim();
    const g = D('mog', 'semua');
    const l = S.obat.filter(o => (g === 'semua' || o.g === g) && [o.n, o.kode, o.bar, o.kand, o.kat, o.pabrik].join(' ').toLowerCase().includes(q));
    const [r, lagi] = sebagian(l, 'mo');
    return `<div class="baris ujung"><div style="width:min(360px,100%)">${fld('', 'moq', { live: 1, ph: 'Cari nama, kandungan, atau barcode', x: 'aria-label="Cari obat"' })}</div>
          ${fld('', 'mog', { pil: [['semua', `Semua golongan (${N(S.obat.length)})`], ...Object.entries(GOL)], x: 'aria-label="Golongan"' })}</div>
        ${tbl(['Obat', 'Golongan', 'Satuan', '>Harga beli', '>Harga jual', '>Untung'], r.map(o => R([
        `<b class="tebal">${E(o.n)}</b><br><span class="redup kecil">${E(o.kand || o.kat)}</span>`,
        gol(o.g),
        E(o.s) + (o.kem ? `<br><span class="redup kecil">${E(o.kem[0])} isi ${N(o.kem[1])}</span>` : ''),
        rp(o.ba),
        rp(o.h) + (o.h2 ? `<br><span class="redup kecil">anggota ${rp(o.h2)}</span>` : ''),
        untungO(o) < 5 ? `<b class="merah tebal">${untungO(o)}%</b>` : untungO(o) + '%'
    ], 'panel', 'obatUbah/' + o.id, S.panel?.v == o.id)), 'Tidak ada obat yang cocok.')}${lagi}`;
};

const punyaKat = o => [...new Set([...S.obat.map(x => x.kat), 'Belum dikelompokkan', ...(o ? [o.kat] : [])])].sort();

/* isian satu obat. a = awalan kunci isian, o = obat yang diubah, kosong untuk obat baru */
const isianObat = (a, o) => {
    const f = (l, k, v, x = {}) => fld(l, `${a}.${k}`, { isi: v, ...x });
    const R2 = { rp: 1, ph: '0' };
    return `<section><h3>Obatnya</h3>
          ${f('Nama dan kekuatan', 'n', o?.n || '', { ph: 'Misalnya: Zinc 20 mg' })}
          ${f('Kandungan', 'kand', o?.kand || '')}
          ${f('Kegunaan', 'guna', o?.guna || '')}
          <div class="medan">${f('Golongan', 'g', o?.g || 'bebas', { pil: Object.entries(GOL) })}${f('Kategori', 'kat', o?.kat || punyaKat()[0], { pil: punyaKat(o) })}${f('Pabrik', 'pabrik', o?.pabrik || '')}${f('Barcode', 'bar', o?.bar || '', { x: 'inputmode="numeric"' })}</div>
        </section>
        <section><h3>Satuan dan harga</h3>
          <div class="medan">${f('Dijual per', 's', o?.s || 'tablet', { pil: [...new Set([...(o ? [o.s] : []), ...SATUAN])] })}${f('Dibeli per', 'kem', o?.kem?.[0] || '', { pil: [['', 'Satuan yang sama'], ...new Set([...(o?.kem ? [o.kem[0]] : []), ...KEMASAN])] })}${f('Isi kemasan', 'isi', o?.kem ? N(o.kem[1]) : '', { ph: '100', rp: 1 })}${f('Harga beli', 'ba', o ? N(o.ba) : '', R2)}${f('Harga jual', 'h', o ? N(o.h) : '', R2)}${f('Harga anggota', 'h2', o?.h2 ? N(o.h2) : '', { ...R2, ph: 'Sama' })}</div>
          <p class="redup kecil">Harga ditulis per satuan jual, bukan per kemasan.</p>
        </section>
        <section><h3>Persediaan</h3>
          <div class="medan">${f('Stok minimum', 'min', o ? N(o.min) : '', R2)}${f('Letak di rak', 'rak', o?.rak || '', { ph: 'A1' })}${o?.titip ? '' : f('Biasa dibeli dari', 'pem', String(o?.pem ?? 0), { pil: pilPemasok(), kls: 'penuh' })}</div>
        </section>`;
};

/* baca isian tadi; kembalikan pesan bila ada yang belum benar */
const bacaObat = (a, o) => {
    const d = (k, asal = '') => String(D(`${a}.${k}`, asal ?? '')).trim();
    const n = (k, asal = 0) => +d(k, String(asal)).replace(/\D/g, '');
    const kem = d('kem', o?.kem?.[0] || '');
    const isi = n('isi', o?.kem?.[1] || 0);
    const x = {
        n: d('n', o?.n), kand: d('kand', o?.kand), guna: d('guna', o?.guna), g: d('g', o?.g || 'bebas'), kat: d('kat', o?.kat || punyaKat()[0]),
        pabrik: d('pabrik', o?.pabrik), bar: d('bar', o?.bar), s: d('s', o?.s || 'tablet'), kem: kem && isi > 1 ? [kem, isi] : null,
        ba: n('ba', Math.round(o?.ba || 0)), h: n('h', o?.h), h2: n('h2', o?.h2), min: n('min', o?.min), rak: d('rak', o?.rak), pem: +d('pem', o?.pem ?? 0)
    };
    const salah = x.n.length < 3 ? 'Isi nama obatnya.'
        : !x.h ? 'Isi harga jualnya.'
        : kem && isi < 2 ? 'Isi berapa satuan dalam satu kemasan.'
        : S.obat.some(y => y !== o && y.n.toLowerCase() === x.n.toLowerCase()) ? 'Obat dengan nama itu sudah ada.'
        : x.bar && S.obat.some(y => y !== o && y.bar === x.bar) ? 'Barcode itu sudah dipakai obat lain.' : '';
    return [x, salah];
};

PANEL.obatBaru = () => ['Tambah obat', `${isianObat('m')}<div>${btn('Simpan obat', 'obatBaru')}</div>`];

A.obatBaru = () => {
    const [x, salah] = bacaObat('m');
    if (salah)
        return kabar(salah), false;
    const o = tambahObat({ ...x, b: x.ba });
    if (!x.bar)
        o.bar = kodeBatang(o.id);
    lupa('m.');
    S.panel = null;
    S.log.unshift([jam(), aku().n, `Menambah obat ${o.n}`]);
    kabar(`${o.n} ditambahkan. Stoknya bertambah saat fakturnya dicatat di Pembelian.`);
};

PANEL.obatUbah = v => {
    const o = Ob(v);
    return [
        E(o.n),
        `${isianObat('ob' + v, o)}<p class="redup kecil">Kode ${E(o.kode)}. Harga baru dipakai untuk nota berikutnya, nota yang sudah dibayar tidak berubah.</p>
        <div class="baris">${btn('Simpan', 'obatUbah', v)}${btn('Batal', 'batalUbah', v, 'b2')}</div>`
    ];
};

const balikOb = v => {
    lupa(`ob${v}.`);
    S.panel = S.hal === 'stok' ? { j: 'obat', v } : null;
};

A.batalUbah = balikOb;

A.obatUbah = v => {
    const o = Ob(v);
    const [x, salah] = bacaObat('ob' + v, o);
    if (salah)
        return kabar(salah), false;
    const lama = o.h;
    /* barang yang belum pernah dibeli memakai harga beli ini sebagai harga pokoknya */
    if (!o.stok)
        x.b = x.ba;
    Object.assign(o, x);
    if (!bebasJual(o))
        o.toko = false;
    S.log.unshift([jam(), aku().n, `Mengubah data ${o.n}`]);
    balikOb(v);
    kabar(lama !== o.h ? `Harga ${o.n} sekarang ${rp(o.h)}.` : `Data ${o.n} tersimpan.`);
};

A.excelObat = () => {
    unduhExcel(`Data obat ${isoTgl()}`, [['Kode', 9], ['Nama obat', 30], ['Kandungan', 34], ['Golongan', 16], ['Kategori', 22], ['Pabrik', 20], ['Barcode', 16], ['Satuan', 10], ['Kemasan', 10], ['Isi', 8], ['Harga beli', 12], ['Harga jual', 12], ['Harga anggota', 14], ['Stok', 10], ['Stok minimum', 14], ['Rak', 8]], S.obat.map(o => [
        o.kode, o.n, o.kand || '', GOL[o.g], o.kat, o.pabrik || '', o.bar || '', o.s, o.kem?.[0] || '', o.kem?.[1] || '', Math.round(o.ba), o.h, o.h2 || '', o.stok, o.min, o.rak || ''
    ]));
    return false;
};

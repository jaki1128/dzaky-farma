/* Master data */

const angkaD = k => +D(k).replace(/\D/g, '');

HAL.master = {
    tab: () => [['obat', 'Obat'], ['tarif', 'Tindakan dan tarif'], ['kamar', 'Kamar'], ['peg', 'Pegawai'], ['jamin', 'Penjamin']],
    alat: t => t === 'obat' ? btn('Tambah obat', 'panel', 'obatBaru/1') : t === 'tarif' ? btn('Tambah tindakan', 'panel', 'tarifBaru/1') : '',
    isi(t) {
        return {
            obat: () => tbl(['Obat', 'Kode', 'Golongan', 'Satuan', '>Harga beli', '>Harga jual', '>Stok minimum'], S.obat.map(o => R([
                `<b class="tebal">${E(o.n)}</b><br><span class="redup kecil">${E(o.kat)}</span>`,
                o.kode,
                gol(o.g),
                o.s,
                rp(o.b),
                rp(o.h),
                N(o.min)
            ], 'panel', 'obatUbah/' + o.id, S.panel?.v == o.id))),
            tarif: () => tbl(['Tindakan', 'Klinik', 'Bahan yang dipotong', '>Tarif'], S.tarif.map((x, i) => R([
                `<b class="tebal">${E(x[0])}</b>`,
                x[2] ? x[2].map(u => UNIT[u].s).join(', ') : 'Semua',
                (x[3] || []).map(([o, q]) => `${Ob(o).n} ${q}`).join(', ') || '<span class="redup">Tidak ada</span>',
                rp(x[1])
            ], 'panel', 'tarifUbah/' + i, S.panel?.v == i))),
            kamar: () => tbl(['Kamar', 'Keadaan', '>Tarif per hari'], S.kamar.map(k => [k.n, k.p ? 'Terisi' : 'Kosong', rp(S.tarifKamar)])),
            peg: () => tbl(['Pegawai', 'Grup menu'], S.peg.map(p => [nm(p.n, p.j), E((a => a ? peran0(a) : 'Belum punya akun')(S.akun.find(a => a.n === p.n)))])),
            jamin: () => tbl(['Penjamin', '>Pasien'], S.jaminan.map(j => [j, S.pasien.filter(p => p.jamin === j).length]))
        }[t]();
    }
};

PANEL.obatBaru = () => [
    'Tambah obat',
    `${fld('Nama dan kekuatan', 'm.n', { ph: 'Misalnya: Zinc 20 mg' })}${fld('Kategori', 'm.k', { pil: [...new Set(S.obat.map(o => o.kat))] })}${fld('Golongan', 'm.g', { pil: Object.entries(GOL) })}${fld('Satuan', 'm.s', { pil: ['tablet', 'kapsul', 'botol', 'saset', 'tube'] })}<div class="medan">${fld('Harga beli', 'm.b', { x: 'inputmode="numeric"' })}${fld('Harga jual', 'm.h', { x: 'inputmode="numeric"' })}</div>
        <div>${btn('Simpan obat', 'obatBaru')}</div>`
];

PANEL.tarifBaru = () => [
    'Tambah tindakan',
    `${fld('Nama tindakan', 'm.t')}${fld('Klinik', 'm.u', { pil: [['', 'Semua klinik'], ...U4.map(u => [u, UNIT[u].n])] })}${fld('Tarif (Rp)', 'm.r', { x: 'inputmode="numeric"' })}<div>${btn('Simpan tindakan', 'tarifBaru')}</div>`
];

/* ubah data: isian awalnya nilai yang sekarang, tersimpan setelah tombol ditekan */
const isianObat = o => {
    const f = (l, k, v, x = {}) => fld(l, `ob${o.id}.${k}`, { isi: v, ...x });
    const rupiah = { x: 'inputmode="numeric"' };
    return `${f('Nama dan kekuatan', 'n', o.n)}<div class="medan">${f('Harga jual', 'h', N(o.h), rupiah)}${f('Harga beli', 'b', N(o.b), rupiah)}${f('Stok minimum', 'min', N(o.min), rupiah)}${f('Satuan', 's', o.s, { pil: [...new Set([o.s, 'tablet', 'kapsul', 'botol', 'saset', 'tube', 'ampul'])] })}</div>${f('Kategori', 'kat', o.kat, { pil: [...new Set(S.obat.map(x => x.kat))] })}${f('Golongan', 'g', o.g, { pil: Object.entries(GOL) })}`;
};

PANEL.obatUbah = v => [
    'Ubah obat',
    `${isianObat(Ob(v))}<p class="redup kecil">Harga baru dipakai untuk tagihan berikutnya. Tagihan yang sudah dibayar tidak berubah.</p>
        <div class="baris">${btn('Simpan', 'obatUbah', v)}${btn('Batal', 'batalUbah', v, 'b2')}</div>`
];

const bersihOb = v => ['n', 'h', 'b', 'min', 's', 'kat', 'g'].forEach(k => delete S.d[`ob${v}.${k}`]);
const balikOb = v => {
    bersihOb(v);
    S.panel = S.hal === 'stok' ? { j: 'obat', v } : null;
};

A.batalUbah = balikOb;

A.obatUbah = v => {
    const o = Ob(v);
    const d = (k, asal) => D(`ob${v}.${k}`, String(asal));
    const a = (k, asal) => +d(k, asal).replace(/\D/g, '');
    const n = d('n', o.n).trim();
    if (n.length < 3 || !a('h', o.h))
        return kabar('Isi nama obat dan harga jualnya.'), false;
    const lama = o.h;
    Object.assign(o, { n, h: a('h', o.h), b: a('b', o.b), min: a('min', o.min), s: d('s', o.s), kat: d('kat', o.kat), g: d('g', o.g) });
    if (!bebasJual(o))
        o.toko = false;
    S.log.unshift([jam(), aku().n, `Mengubah data ${o.n}`]);
    balikOb(v);
    kabar(lama !== o.h ? `Harga ${o.n} sekarang ${rp(o.h)}.` : `Data ${o.n} tersimpan.`);
};

PANEL.tarifUbah = i => [
    'Ubah tindakan',
    `${fld('Nama tindakan', `tr${i}.n`, { isi: S.tarif[i][0] })}${fld('Tarif (Rp)', `tr${i}.h`, { isi: N(S.tarif[i][1]), x: 'inputmode="numeric"' })}
        <div class="baris">${btn('Simpan', 'tarifUbah', i)}${btn('Batal', 'tutupPanel', '', 'b2')}</div>`
];

A.tarifUbah = i => {
    const x = S.tarif[i];
    const n = D(`tr${i}.n`, x[0]).trim();
    const h = +D(`tr${i}.h`, String(x[1])).replace(/\D/g, '');
    if (n.length < 3 || !h)
        return kabar('Isi nama tindakan dan tarifnya.'), false;
    x[0] = n;
    x[1] = h;
    delete S.d[`tr${i}.n`];
    delete S.d[`tr${i}.h`];
    S.panel = null;
    kabar(`Tarif ${n} sekarang ${rp(h)}.`);
};

A.obatBaru = () => {
    const n = D('m.n').trim();
    if (n.length < 3 || !angkaD('m.h'))
        return kabar('Isi nama obat dan harga jualnya.'), false;
    const id = Math.max(...S.obat.map(o => o.id)) + 1;
    S.obat.push({
        id,
        kode: 'OB' + String(id).padStart(3, '0'),
        n,
        kat: D('m.k', S.obat[0].kat),
        g: D('m.g', 'bebas'),
        s: D('m.s', 'tablet'),
        h: angkaD('m.h'),
        b: angkaD('m.b'),
        stok: 0,
        min: 50,
        batch: 'Belum ada',
        exp: '2028-12',
        jual: 0
    });
    ['m.n', 'm.b', 'm.h'].forEach(k => S.d[k] = '');
    S.panel = null;
    kabar(`${n} ditambahkan. Stoknya masih nol.`);
};

A.tarifBaru = () => {
    const n = D('m.t').trim();
    if (!n || !angkaD('m.r'))
        return kabar('Isi nama tindakan dan tarifnya.'), false;
    S.tarif.push([n, angkaD('m.r'), D('m.u') ? [D('m.u')] : null, []]);
    S.d['m.t'] = S.d['m.r'] = S.d['m.u'] = '';
    S.panel = null;
    kabar(`${n} langsung bisa dipilih dokter.`);
};

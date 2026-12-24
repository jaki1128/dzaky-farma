/* Master data */

const angkaD = k => +D(k).replace(/\D/g, '');

HAL.master = {
    tab: () => [['obat', 'Obat'], ['tarif', 'Tindakan dan tarif'], ['kamar', 'Kamar'], ['peg', 'Pegawai'], ['jamin', 'Penjamin']],
    alat: t => t === 'obat' ? btn('Tambah obat', 'panel', 'obatBaru/1') : t === 'tarif' ? btn('Tambah tindakan', 'panel', 'tarifBaru/1') : '',
    isi(t) {
        return {
            obat: () => tbl(['Obat', 'Kode', 'Golongan', 'Satuan', '>Harga beli', '>Harga jual', '>Stok minimum'], S.obat.map(o => [
                `<b class="tebal">${E(o.n)}</b><br><span class="redup kecil">${E(o.kat)}</span>`,
                o.kode,
                gol(o.g),
                o.s,
                rp(o.b),
                rp(o.h),
                N(o.min)
            ])),
            tarif: () => tbl(['Tindakan', 'Klinik', 'Bahan yang dipotong', '>Tarif'], S.tarif.map(x => [
                `<b class="tebal">${E(x[0])}</b>`,
                x[2] ? x[2].map(u => UNIT[u].s).join(', ') : 'Semua',
                (x[3] || []).map(([o, q]) => `${Ob(o).n} ${q}`).join(', ') || '<span class="redup">Tidak ada</span>',
                rp(x[1])
            ])),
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

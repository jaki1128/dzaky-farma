/* Pemasok: dari mana obat dan alat dibeli */

const hutangP = i => jum(S.beli.filter(f => f.pem === i), f => Math.max(0, sisaF(f)));

const layarPemasok = () => tbl(['Pemasok', 'Kota', 'Tempo', '>Belanja', '>Hutang'], S.pemasok.map((s, i) => R([
    `<b class="tebal">${E(s.n)}</b><br><span class="redup kecil">${E(s.jenis)}</span>`,
    E(s.kota) || '<span class="redup">Belum diisi</span>',
    s.tempo ? `${s.tempo} hari` : 'Tunai',
    rp(jum(S.beli.filter(f => f.pem === i), f => f.total)),
    hutangP(i) ? `<b class="tebal">${rp(hutangP(i))}</b>` : 'Tidak ada'
], 'panel', 'pemasok/' + i, S.panel?.v == i))) + '<p class="redup">Belanja dihitung dari faktur yang tercatat di sini.</p>';

/* [kunci, tulisan, tambahan]. Hanya nama yang wajib */
const ISIAN_P = [
    ['n', 'Nama pemasok', { ph: 'Misalnya: PT atau CV' }],
    ['jenis', 'Jenis', { pil: ['Distributor obat (PBF)', 'Penyalur alat kesehatan', 'Apotek lain', 'Toko atau perorangan'] }],
    ['alamat', 'Alamat', {}],
    ['kota', 'Kota', {}],
    ['sales', 'Nama sales', {}],
    ['wa', 'WhatsApp sales', { tipe: 'tel', ph: '0812 3456 7890' }],
    ['email', 'Email', { tipe: 'email' }],
    ['izin', 'Nomor izin PBF', {}],
    ['npwp', 'NPWP', {}],
    ['rek', 'Rekening bank', { ph: 'Bank, nomor, dan nama' }],
    ['tempo', 'Tempo pembayaran', { pil: [['0', 'Tunai'], ['7', '7 hari'], ['14', '14 hari'], ['21', '21 hari'], ['30', '30 hari'], ['45', '45 hari']] }]
];

PANEL.pemasok = v => {
    const s = S.pemasok[v];
    const l = s ? S.beli.filter(f => f.pem === +v).slice(0, 5) : [];
    return [
        s ? E(s.n) : 'Pemasok baru',
        `<div class="medan" style="grid-template-columns:1fr">${ISIAN_P.map(([k, t, x]) => fld(t, `ps.${k}`, { ...x, isi: s ? String(s[k] ?? '') : k === 'tempo' ? '14' : '' })).join('')}</div>
        <div>${btn(s ? 'Simpan' : 'Tambah pemasok', 'simpanPemasok', v)}</div>
        ${l.length ? `<section><h3>Faktur terakhir</h3>${tbl(['Faktur', '>Total'], l.map(f => R([`<b class="tebal">${E(f.faktur)}</b><br><span class="redup kecil">${tglId(f.tgl)}</span>`, rp(f.total)], 'bukaFaktur', f.no)))}</section>` : ''}`
    ];
};

A.simpanPemasok = v => {
    const s = S.pemasok[v] || {};
    const x = Object.fromEntries(ISIAN_P.map(([k, , o]) => [k, String(D('ps.' + k, s[k] ?? (k === 'tempo' ? 14 : o.pil ? o.pil[0] : ''))).trim()]));
    if (x.n.length < 3)
        return kabar('Isi nama pemasoknya.'), false;
    if (S.pemasok.some((p, i) => i !== +v && p.n.toLowerCase() === x.n.toLowerCase()))
        return kabar('Pemasok dengan nama itu sudah ada.'), false;
    x.tempo = +x.tempo;
    if (v === 'baru') {
        S.pemasok.push(x);
        /* sedang mengisi faktur: langsung terpilih */
        if (S.pil.fb)
            S.d['fb.pem'] = String(S.pemasok.length - 1);
    }
    else
        Object.assign(s, x);
    lupa('ps.');
    S.panel = null;
    kabar(`${x.n} tersimpan.`);
};

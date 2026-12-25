/* Master data */

HAL.master = {
    tab: () => [['obat', 'Obat'], ['tarif', 'Tindakan dan tarif'], ['kamar', 'Kamar'], ['peg', 'Pegawai'], ['jamin', 'Penjamin']],
    alat: t => t === 'obat' ? btn('Unduh Excel', 'excelObat', '', 'b2') + (boleh('impor') ? btn('Ambil dari Vmedis', 'buka', 'impor/obat', 'b2') : '') + btn('Tambah obat', 'panel', 'obatBaru/1') : t === 'tarif' ? btn('Tambah tindakan', 'panel', 'tarifBaru/1') : t === 'peg' ? btn('Tambah pegawai', 'panel', 'pegawai/baru') : '',
    isi(t) {
        return {
            obat: layarObat,
            tarif: () => tbl(['Tindakan', 'Klinik', 'Bahan yang dipotong', '>Tarif'], S.tarif.map((x, i) => R([
                `<b class="tebal">${E(x[0])}</b>`,
                x[2] ? x[2].map(u => UNIT[u].s).join(', ') : 'Semua',
                (x[3] || []).map(([o, q]) => `${E(Ob(o).n)} ${q}`).join(', ') || '<span class="redup">Tidak ada</span>',
                rp(x[1])
            ], 'panel', 'tarifUbah/' + i, S.panel?.v == i))),
            kamar: () => tbl(['Kamar', 'Keadaan', '>Tarif per hari'], S.kamar.map(k => [k.n, k.p ? 'Terisi' : 'Kosong', rp(S.tarifKamar)])),
            peg: () => tbl(['Pegawai', 'Jam kerja', 'Akun', '>Gaji pokok', '>Tunjangan penuh'], S.peg.map((p, i) => R([
                nm(p.n, p.j),
                p.jad.join(' sampai '),
                E((a => a ? peran0(a) : 'Belum punya akun')(S.akun.find(a => a.n === p.n))),
                rp(p.pokok),
                rp(p.tunj)
            ], 'panel', 'pegawai/' + i, S.panel?.v == i))),
            jamin: () => tbl(['Penjamin', '>Pasien'], S.jaminan.map(j => [j, S.pasien.filter(p => p.jamin === j).length]))
        }[t]();
    }
};

PANEL.tarifBaru = () => [
    'Tambah tindakan',
    `${fld('Nama tindakan', 'm.t')}${fld('Klinik', 'm.u', { pil: [['', 'Semua klinik'], ...U4.map(u => [u, UNIT[u].n])] })}${fld('Tarif (Rp)', 'm.r', { x: 'inputmode="numeric"' })}<div>${btn('Simpan tindakan', 'tarifBaru')}</div>`
];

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

A.tarifBaru = () => {
    const n = D('m.t').trim();
    if (!n || !angkaD('m.r'))
        return kabar('Isi nama tindakan dan tarifnya.'), false;
    S.tarif.push([n, angkaD('m.r'), D('m.u') ? [D('m.u')] : null, []]);
    S.d['m.t'] = S.d['m.r'] = S.d['m.u'] = '';
    S.panel = null;
    kabar(`${n} langsung bisa dipilih dokter.`);
};

const BAG_P = [['klinik', 'Klinik'], ['apotek', 'Apotek'], ['dua', 'Dibagi dua, klinik dan apotek']];

PANEL.pegawai = v => {
    const p = S.peg[v] || { n: '', j: '', sip: '', bag: 'klinik', pokok: '', tunj: '', jad: ['08.00', '16.00'] };
    const f = (l, k, isi, x = {}) => fld(l, 'pg.' + k, { isi, ...x });
    return [
        S.peg[v] ? E(p.n) : 'Tambah pegawai',
        `${f('Nama lengkap', 'n', p.n, { ph: 'Dengan gelar bila ada' })}${f('Jabatan', 'j', p.j, { ph: 'Misalnya: Perawat' })}${f('Nomor SIP atau SIPA (opsional)', 'sip', p.sip, { ph: 'Dipakai di resep dan surat' })}
        <div class="medan" style="grid-template-columns:1fr 1fr">${f('Masuk', 'a', p.jad[0].replace('.', ':'), { tipe: 'time' })}${f('Pulang', 'b', p.jad[1].replace('.', ':'), { tipe: 'time' })}${f('Gaji pokok', 'pokok', p.pokok && N(p.pokok), { rp: 1, ph: '0' })}${f('Tunjangan penuh', 'tunj', p.tunj && N(p.tunj), { rp: 1, ph: '0' })}</div>
        ${f('Gajinya ditanggung', 'bag', p.bag, { pil: BAG_P })}
        <div>${btn(S.peg[v] ? 'Simpan' : 'Tambah pegawai', 'simpanPeg', v)}</div>
        <p class="redup kecil">Akun untuk masuk dibuat di Master / sistem, dengan nama yang sama.</p>`
    ];
};

A.simpanPeg = v => {
    const p = S.peg[v];
    const d = (k, asal = '') => String(D('pg.' + k, asal)).trim();
    const x = {
        n: d('n', p?.n), j: d('j', p?.j), sip: d('sip', p?.sip), bag: d('bag', p?.bag || 'klinik'),
        jad: [d('a', (p?.jad[0] || '08.00').replace('.', ':')), d('b', (p?.jad[1] || '16.00').replace('.', ':'))].map(j => j.replace(':', '.')),
        pokok: angkaD('pg.pokok', String(p?.pokok || 0)), tunj: angkaD('pg.tunj', String(p?.tunj || 0))
    };
    if (x.n.length < 3 || x.j.length < 3)
        return kabar('Isi nama dan jabatannya.'), false;
    if (!x.jad[0] || !x.jad[1] || x.jad[1] <= x.jad[0])
        return kabar('Periksa jam kerjanya, jam pulang harus setelah jam masuk.'), false;
    if (S.peg.some((q, i) => i !== +v && q.n.toLowerCase() === x.n.toLowerCase()))
        return kabar('Pegawai dengan nama itu sudah ada.'), false;
    if (p) {
        /* akunnya ikut berganti nama supaya tetap tersambung */
        S.akun.filter(a => a.n === p.n).forEach(a => a.n = x.n);
        Object.assign(p, x);
    }
    else
        S.peg.push({ ...x, riw: [], kpi: [{ t: 'Hadir sesuai jadwal', target: 95, hasil: 95, sat: '%', b: 100, st: 1 }] });
    lupa('pg.');
    S.panel = null;
    S.log.unshift([jam(), aku().n, `${p ? 'Mengubah' : 'Menambah'} data pegawai ${x.n}`]);
    kabar(`${x.n} tersimpan.`);
};

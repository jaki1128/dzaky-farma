/* Master data */

HAL.master = {
    tab: () => [['obat', 'Obat'], ['tarif', 'Tindakan dan tarif'], ['kamar', 'Kamar'], ['peg', 'Pegawai'], ['jamin', 'Penjamin']],
    alat: t => t === 'obat' ? btn('Unduh Excel', 'excelObat', '', 'b2') + (boleh('impor') ? btn('Upload data', 'buka', 'impor/obat', 'b2') : '') + btn('Tambah obat', 'panel', 'obatBaru/1') : t === 'tarif' ? btn('Tambah tindakan', 'panel', 'tarifBaru/1') : t === 'peg' ? btn('Tambah pegawai', 'panel', 'pegawai/baru') : t === 'jamin' ? btn('Tambah asuransi', 'panel', 'penjamin/baru') : '',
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
            peg: () => tbl(['Pegawai', 'Shift biasa', 'Akun', '>Gaji pokok', '>Tunjangan penuh'], S.peg.map((p, i) => R([
                nm(p.n, p.j),
                E(biasaP(p)),
                E((a => a ? peran0(a) : 'Belum punya akun')(S.akun.find(a => a.n === p.n))),
                rp(p.pokok),
                rp(p.tunj)
            ], 'panel', 'pegawai/' + i, S.panel?.v == i))),
            jamin: () => tbl(['Penjamin', 'Jenis', 'Dibayar oleh', 'Berlaku di'], S.jaminan.map((j, i) => {
                const b = [
                    `<b class="tebal">${E(j)}</b>`,
                    j === 'Umum' ? 'Tanpa penjamin' : j === 'BPJS' ? 'Jaminan kesehatan nasional' : 'Asuransi',
                    j === 'Umum' ? 'Pasien di kasir' : j === 'BPJS' ? 'BPJS Kesehatan' : 'Perusahaan asuransi',
                    j === 'BPJS' ? 'Klinik Umum dan Klinik Gigi' : 'Semua klinik'
                ];
                return i < 2 ? b : R(b, 'panel', 'penjamin/' + i, S.panel?.v == i);
            }))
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

/* asuransi swasta. Umum dan BPJS selalu ada, jadi tidak bisa diubah */
PANEL.penjamin = v => [
    S.jaminan[v] ? E(S.jaminan[v]) : 'Tambah asuransi',
    `${fld('Nama asuransi', 'pj.n', { isi: S.jaminan[v] || '', x: 'maxlength="40"' })}
    <div class="baris">${btn('Simpan', 'simpanPj', v)}${S.jaminan[v] ? btn('Hapus', 'hapusPj', v, 'bh') : ''}</div>
    <p class="redup kecil">Setelah disimpan, asuransi ini bisa dipilih saat pendaftaran dan tagihannya masuk ke Tagihan ke asuransi.</p>`
];

A.simpanPj = v => {
    const n = D('pj.n', S.jaminan[v] || '').trim();
    if (n.length < 3)
        return kabar('Isi nama asuransinya.'), false;
    if (S.jaminan.some((j, i) => i !== +v && j.toLowerCase() === n.toLowerCase()))
        return kabar('Asuransi itu sudah ada.'), false;
    const lama = S.jaminan[v];
    if (lama) {
        S.jaminan[v] = n;
        [...S.pasien, ...S.kunj].filter(x => x.jamin === lama).forEach(x => x.jamin = n);
    }
    else
        S.jaminan.push(n);
    lupa('pj.');
    S.panel = null;
    kabar(`${n} bisa dipilih di pendaftaran.`);
};

A.hapusPj = v => {
    const n = S.jaminan[v];
    if ([...S.pasien, ...S.kunj].some(x => x.jamin === n))
        return kabar(`${n} masih dipakai pasien, jadi belum bisa dihapus.`), false;
    S.jaminan.splice(v, 1);
    lupa('pj.');
    S.panel = null;
    kabar(`${n} dihapus.`);
};

/* shift yang sama dari Senin sampai Sabtu, atau 'beda' */
const polaP = p => new Set(p.pola.slice(1)).size === 1 ? p.pola[1] : 'beda';
const biasaP = p => {
    const s = shiftK(polaP(p));
    return s ? `${s.n}, ${s.a} sampai ${s.b}` : polaP(p) ? 'Berbeda tiap hari' : 'Belum diatur';
};

const BAG_P = [['klinik', 'Klinik'], ['praktik', 'Praktik dokter'], ['apotek', 'Apotek'], ['dua', 'Dibagi dua, klinik dan apotek']];

PANEL.pegawai = v => {
    const p = S.peg[v] || { n: '', j: '', sip: '', bag: 'klinik', pokok: '', tunj: '', pola: ['', ...Array(6).fill(S.shiftJ[0].k)] };
    const ps = polaP(p);
    const f = (l, k, isi, x = {}) => fld(l, 'pg.' + k, { isi, ...x });
    return [
        S.peg[v] ? E(p.n) : 'Tambah pegawai',
        `${f('Nama lengkap', 'n', p.n, { ph: 'Dengan gelar bila ada' })}${f('Jabatan', 'j', p.j, { ph: 'Misalnya: Perawat' })}${f('Nomor SIP atau SIPA (opsional)', 'sip', p.sip, { ph: 'Dipakai di resep dan surat' })}
        ${f('Shift biasa, Senin sampai Sabtu', 'pola', ps, { pil: [...S.shiftJ.map(s => [s.k, `${s.n}, ${s.a} sampai ${s.b}`]), ...(ps === 'beda' ? [['beda', 'Berbeda tiap hari']] : []), ['', 'Belum diatur']] })}
        <div class="medan" style="grid-template-columns:1fr 1fr">${f('Gaji pokok', 'pokok', p.pokok && N(p.pokok), { rp: 1, ph: '0' })}${f('Tunjangan penuh', 'tunj', p.tunj && N(p.tunj), { rp: 1, ph: '0' })}</div>
        ${f('Gajinya ditanggung', 'bag', p.bag, { pil: BAG_P })}
        <div>${btn(S.peg[v] ? 'Simpan' : 'Tambah pegawai', 'simpanPeg', v)}</div>
        <p class="redup kecil">Jadwal tiap tanggal diatur di Shift dan jadwal. Akun untuk masuk dibuat di Master / sistem, dengan nama yang sama.</p>`
    ];
};

A.simpanPeg = v => {
    const p = S.peg[v];
    const d = (k, asal = '') => String(D('pg.' + k, asal)).trim();
    const x = {
        n: d('n', p?.n), j: d('j', p?.j), sip: d('sip', p?.sip), bag: d('bag', p?.bag || 'klinik'),
        pokok: angkaD('pg.pokok', String(p?.pokok || 0)), tunj: angkaD('pg.tunj', String(p?.tunj || 0))
    };
    if (x.n.length < 3 || x.j.length < 3)
        return kabar('Isi nama dan jabatannya.'), false;
    const pola = D('pg.pola', p ? polaP(p) : S.shiftJ[0].k);
    if (pola !== 'beda')
        x.pola = ['', ...Array(6).fill(pola)];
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

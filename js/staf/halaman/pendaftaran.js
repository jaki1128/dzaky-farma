/* Pendaftaran */

HAL.daftar = {
    alat: t => t === 'online' ? '<a class="btn b2" href="index.html#daftar">Buka halaman depan</a>' : '',
    sub: () => unitKu() ? Un(unitKu()).n : 'Empat klinik',
    tab: () => [
        ['loket', 'Daftar di loket'],
        ['online', `Online (${S.online.filter(onU).length})`],
        ['antre', `Antrean hari ini (${kU().filter(k => k.st !== 'selesai').length})`]
    ],
    isi(t) {
        if (t === 'online')
            return tbl(['Nama', 'Kode booking', 'Klinik', 'Keluhan', 'Kunjungan', ''], S.online.filter(onU).map(o => [
                nm(o.nama, E(o.wa)),
                o.kode,
                o.unit
                    ? Un(o.unit).s
                    : unitKu()
                        ? 'Belum dipilih'
                        : fld('', 'ou' + o.kode, {
                            pil: U4.map(u => [u, UNIT[u].s]),
                            x: `aria-label="Klinik untuk ${E(o.nama)}" style="width:128px"`
                        }),
                E(o.kel),
                o.kapan,
                o.kapan === 'Hari ini'
                    ? btn('Konfirmasi', 'konfirmasi', o.kode, 'pas')
                    : '<span class="redup">Dikonfirmasi pada harinya</span>'
            ]), 'Semua pendaftaran online sudah dikonfirmasi.');
        if (t === 'antre')
            return tbl(['Pasien', 'Klinik', 'Datang', 'Perjalanan', 'Sekarang', '>Menunggu'], [...kU()].sort((a, b) => (a.st === 'selesai') - (b.st === 'selesai') || a.t - b.t).map(k => R([
                nm(Pz(k.p).nama, k.no),
                Un(k.unit).s,
                `${pukul(k.t)}, ${k.asal.toLowerCase()}`,
                jalur(k),
                ST[k.st],
                k.st === 'selesai' ? '' : lama(k.sejak)
            ], 'panel', 'kunj/' + k.id, S.panel?.v == k.id)));
        const q = D('cari').toLowerCase();
        const lm = D('jenis', 'lama') === 'lama';
        const p = lm && Pz(S.pil.daftar);
        const c = q.length > 1 ? S.pasien.filter(x => (x.nama + x.rm + x.nik + x.bpjs).toLowerCase().includes(q)).slice(0, 5) : [];
        const un = unitKu() || D('k.unit', 'umum');
        const U = Un(un);
        const pj = U.bpjs ? S.jaminan : S.jaminan.filter(x => x !== 'BPJS');
        const jw = D('k.jamin', p?.jamin || 'Umum');
        const jm = pj.includes(jw) ? jw : 'Umum';
        return `${saring('jenis', [['lama', 'Pasien lama'], ['baru', 'Pasien baru']], 'lama')}<div class="dua">
              <section class="tumpuk">${lm
            ? p
                ? `<div class="kepalaP" style="padding:0">${av(p.nama, 'g')}<div>
                        <p class="besar">${E(p.nama)}</p>
                        <p class="redup">RM ${p.rm}, ${umur(p)} tahun</p>
                      </div>${btn('Ganti pasien', 'pilihDaftar', '', 'b2 pas')}</div>${p.alergi.length ? `<div>${alergi(p)}</div>` : ''}<div style="max-width:460px">${dafis([
                    ['NIK', p.nik ? '•••• ' + p.nik.slice(-4) : 'Belum ada'],
                    ['Nomor BPJS', E(p.bpjs) || 'Belum ada'],
                    ['WhatsApp', E(p.wa)],
                    ['Lahir', p.lahir]
                ])}</div>
                    <div>${btn('Ubah data pasien', 'panel', 'pasien/' + p.id, 'b2')}</div>`
                : `${fld('Cari pasien', 'cari', { live: 1, ph: 'Nama, nomor rekam medis, NIK, atau nomor BPJS' })}${c.length
                    ? `<div class="usul">${c.map(x => `<button type="button" data-a="pilihDaftar" data-v="${x.id}">${av(x.nama)}<span><b class="tebal">${E(x.nama)}</b><br><span class="redup kecil">RM ${x.rm}, ${umur(x)} tahun</span></span><span class="redup kecil">${x.jamin}</span></button>`)
                        .join('')}</div>`
                    : `<p class="redup">${q.length > 1
                        ? 'Tidak ketemu. Pilih "Pasien baru" untuk mendaftarkan.'
                        : 'Ketik minimal dua huruf, misalnya "Hasan".'}</p>`}`
            : `<div class="medan">${fld('Nama lengkap', 'b.nama', { ph: 'Sesuai KTP', kls: 'penuh' })}${fld('NIK', 'b.nik', { ph: '16 angka', x: 'inputmode="numeric" maxlength="16"' })}${fld('Tahun lahir', 'b.lahir', { ph: '1990', x: 'inputmode="numeric" maxlength="4"' })}${fld('Jenis kelamin', 'b.jk', { pil: [['P', 'Perempuan'], ['L', 'Laki-laki']] })}${fld('Nomor WhatsApp', 'b.wa', { x: 'inputmode="tel"' })}${fld('Alergi obat', 'b.alergi', { pil: [['', 'Tidak ada'], 'Amoxicillin', 'Sulfa'] })}${fld('Nomor BPJS', 'b.bpjs', { ph: 'Kosongkan bila umum', x: 'inputmode="numeric" maxlength="13"' })}<label class="cek penuh"><input type="checkbox" id="f-b-setuju" data-d="b.setuju"${D('b.setuju') ? ' checked' : ''}>Bersedia menerima pesan promosi lewat WhatsApp</label></div>`}</section>
<section class="tumpuk">
                <h2>Kunjungan</h2>${unitKu() ? '' : fld('Klinik', 'k.unit', { pil: U4.map(u => [u, UNIT[u].n]) })}${dafis([['Dokter', U.dok]], 'kiriin')}${fld('Penjamin', 'k.jamin', { pil: pj, isi: jm })}${U.bpjs ? '' : `<p class="redup" style="margin-top:-6px">BPJS hanya untuk Klinik Umum dan Klinik Gigi.</p>`}${jm === 'BPJS' && (p || !lm)
            ? `<div class="baris ujung"><span class="redup">${D('cekB') === String(p?.id || 'baru') ? 'Simulasi: kartu aktif' : 'Kepesertaan belum dicek'}</span>${btn('Cek kepesertaan', 'set', 'cekB=' + (p?.id || 'baru'), 'b2 pas')}</div>`
            : ''}${fld('Keluhan', 'k.kel', { luas: 1, ph: 'Tulis singkat sesuai cerita pasien' })}<div>${btn('Daftarkan', 'daftarkan')}</div>
              </section></div>`;
    }
};

A.pilihDaftar = v => {
    S.pil.daftar = +v || null;
    delete S.d['k.jamin'];
};

A.konfirmasi = v => {
    const i = S.online.findIndex(o => o.kode === v);
    const o = S.online.splice(i, 1)[0];
    const k = daftarkan(baru(o.nama, o.wa), { asal: 'Online', kel: o.kel, kode: o.kode, unit: o.unit || unitKu() || D('ou' + o.kode, 'umum') });
    kabar(`${o.nama} dikonfirmasi di ${Un(k.unit).n}, nomor antrean ${k.no}.`);
};

A.daftarkan = () => {
    let p;
    const no = t => (kabar(t), false);
    if (D('jenis', 'lama') === 'baru') {
        const n = D('b.nama').trim();
        if (n.length < 3)
            return no('Isi nama lengkap pasien.');
        if (!/^\d{16}$/.test(D('b.nik')))
            return no('NIK harus 16 angka.');
        if (S.pasien.some(x => x.nik === D('b.nik')))
            return no('NIK ini sudah terdaftar. Cari di "Pasien lama".');
        p = baru(n, D('b.wa') || 'Belum ada', {
            nik: D('b.nik'),
            jk: D('b.jk', 'P'),
            lahir: +D('b.lahir') || 1990,
            alergi: D('b.alergi') ? [D('b.alergi')] : [],
            bpjs: D('b.bpjs'),
            setuju: !!D('b.setuju')
        });
    }
    else
        p = Pz(S.pil.daftar);
    if (!p)
        return no('Pilih pasien dulu.');
    if (S.kunj.some(k => k.p === p.id && k.st !== 'selesai'))
        return no(`${p.nama} masih dalam antrean hari ini.`);
    const un = unitKu() || D('k.unit', 'umum');
    const jw = D('k.jamin', p.jamin);
    const jn = jw === 'BPJS' && !Un(un).bpjs ? 'Umum' : jw;
    if (Un(un).bpjs)
        p.jamin = jn;
    const k = daftarkan(p, { unit: un, jamin: jn, kel: D('k.kel').trim() || 'Belum diisi' });
    S.d = {};
    S.pil.daftar = null;
    S.tab.daftar = 'antre';
    kabar(`${p.nama} terdaftar di ${Un(un).n} dengan nomor ${k.no}.`);
};

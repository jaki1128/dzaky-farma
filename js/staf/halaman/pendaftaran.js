/* Pendaftaran */

/* link formulir pasien; dari laptop tanpa hosting, QR tetap memakai alamat web yang sudah online */
const halamanDaftar = u => `index.html${u ? '?klinik=' + u : ''}#daftar`;
const linkDaftar = u => new URL(halamanDaftar(u), location.protocol === 'file:' ? ALAMAT_WEB : location.href).href.replace('/index.html', '/');
const unitQr = () => unitKu() || D('qrU');

const poster = u => `<div class="poster">
      <div class="pm"><svg aria-hidden="true"><use href="#lambang"/></svg><b>Dzaky Farma</b></div>
      <p class="pj">Daftar berobat dari HP</p>
      <p class="pk">${u ? `<b>${Un(u).n}</b><br>${namaDok(u)}` : '<b>Empat klinik</b><br>Umum, Anak, THT, dan Gigi'}</p>
      ${svgQr(linkDaftar(u), 'Kode QR pendaftaran ' + (u ? Un(u).n : 'semua klinik'))}
      <p class="pc">Arahkan kamera HP ke kode ini, isi data pasien, lalu datang saat giliran sudah dekat.${Un(u).bpjs || !u ? ' Pasien BPJS mendaftar lewat Mobile JKN atau langsung di klinik.' : ''}</p>
    </div>`;

const halamanQr = () => {
    const u = unitQr();
    return `<div class="qrL">${poster(u)}
          <section class="tumpuk">
            <h2>Tempel di loket, atau bagikan linknya</h2>${unitKu()
        ? `<p class="redup">Pasien yang memindai kode ini langsung mendaftar ke ${Un(u).n}.</p>`
        : `${saring('qrU', [['', 'Semua klinik'], ...U4.map(x => [x, UNIT[x].s])], '')}<p class="redup">${u ? `Pasien yang memindai kode ini langsung mendaftar ke ${Un(u).n}.` : 'Pasien memilih sendiri klinik dan dokternya setelah memindai kode ini.'}</p>`}
            <p class="tautan">${E(linkDaftar(u))}</p>
            <div class="baris">${btn('Cetak', 'cetakQr')}${btn('Salin link', 'salinLink', '', 'b2')}${btn('Unduh gambar', 'unduhQr', '', 'b2')}</div>
          </section>
        </div>`;
};

HAL.daftar = {
    alat: t => t === 'online' ? `<a class="btn b2" href="${halamanDaftar(unitKu())}">Buka formulir pasien</a>` : '',
    sub: () => unitKu() ? Un(unitKu()).n : 'Empat klinik',
    tab: () => [
        ['loket', 'Daftar di loket'],
        ['online', `Online (${S.online.filter(onU).length})`],
        ['antre', `Antrean hari ini (${kU().filter(k => k.st !== 'selesai').length})`],
        ['qr', 'Kode QR']
    ],
    isi(t) {
        const satu = !!unitKu();
        if (t === 'qr')
            return halamanQr();
        if (t === 'online')
            return tbl(['Nama', 'Kode booking', ...(satu ? [] : ['Klinik']), 'Kunjungan', ''], S.online.filter(onU).map(o => [
                nm(o.nama, o.wa),
                o.kode,
                ...(satu ? [] : [o.unit
                    ? `${Un(o.unit).s}<br><span class="redup kecil">${o.dok ? E(o.dok) : namaDok(o.unit)}</span>`
                    : fld('', 'ou' + o.kode, {
                            pil: U4.map(u => [u, UNIT[u].s]),
                            x: `aria-label="Klinik untuk ${E(o.nama)}" style="width:128px"`
                        })]),
                o.kapan,
                o.kapan === 'Hari ini'
                    ? btn('Konfirmasi', 'konfirmasi', o.kode, 'pas')
                    : '<span class="redup">Dikonfirmasi pada harinya</span>'
            ]), 'Belum ada pendaftaran online. Yang baru muncul di sini begitu pasien mengirim formulirnya.');
        if (t === 'antre')
            return tbl(['Pasien', ...(satu ? [] : ['Klinik']), 'Datang', 'Perjalanan', 'Sekarang', '>Menunggu'], [...kU()].sort((a, b) => (a.st === 'selesai') - (b.st === 'selesai') || a.t - b.t).map(k => R([
                nm(Pz(k.p).nama, k.no),
                ...(satu ? [] : [Un(k.unit).s]),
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
        const ld = dokU(un);
        const khusus = nomorKhusus(un);
        const hariD = d => d.jad[new Date().getDay()]?.join(' sampai ') || 'tidak praktik hari ini';
        return `${saring('jenis', [['lama', 'Pasien lama'], ['baru', 'Pasien baru']], 'lama')}<div class="dua">
              <section class="tumpuk">${lm
            ? p
                ? `<div class="kepalaP" style="padding:0">${av(p.nama, 'g')}<div>
                        <p class="besar">${E(p.nama)}</p>
                        <p class="redup">RM ${E(p.rm)}, ${usia(p)}</p>
                      </div>${btn('Ganti pasien', 'pilihDaftar', '', 'b2 pas')}</div>${p.alergi.length ? `<div>${alergi(p)}</div>` : ''}<div style="max-width:460px">${dafis([
                    ['NIK', nikP(p)],
                    ['Nomor BPJS', E(p.bpjs) || 'Belum ada'],
                    ['WhatsApp', E(p.wa)],
                    ['Lahir', lahirP(p)],
                    ['Alamat', E(p.alamat) || 'Belum diisi']
                ])}</div>
                    <div>${btn('Ubah data pasien', 'panel', 'pasien/' + p.id, 'b2')}</div>`
                : `${fld('Cari pasien', 'cari', { live: 1, ph: 'Nama, nomor rekam medis, NIK, atau nomor BPJS' })}${c.length
                    ? `<div class="usul">${c.map(x => `<button type="button" data-a="pilihDaftar" data-v="${x.id}">${av(x.nama)}<span><b class="tebal">${E(x.nama)}</b><br><span class="redup kecil">RM ${E(x.rm)}, ${usia(x)}</span></span><span class="redup kecil">${E(x.jamin)}</span></button>`)
                        .join('')}</div>`
                    : `<p class="redup">${q.length > 1
                        ? 'Tidak ketemu. Pilih "Pasien baru" untuk mendaftarkan.'
                        : 'Ketik minimal dua huruf, misalnya "Hasan".'}</p>`}`
            : `<div class="medan"><div class="penuh"><span class="lab">No. e-Rekam Medik</span><p class="besar angka">${rmNanti()}</p></div>${fld('NIK', 'b.nik', { ph: '16 angka sesuai KTP atau KIA', kls: 'penuh', x: 'inputmode="numeric" maxlength="16"' })}<p class="redup kecil penuh" style="margin-top:-6px">Bayi yang belum punya NIK memakai NIK ibunya.</p>${fld('Nama lengkap', 'b.nama', { ph: 'Sesuai KTP', kls: 'penuh' })}${fldLahir('b.lahir')}${fld('Jenis kelamin', 'b.jk', { pil: [['P', 'Perempuan'], ['L', 'Laki-laki']] })}${fld('Nomor WhatsApp', 'b.wa', { x: 'inputmode="tel"' })}${fld('Alamat', 'b.alamat', { ph: 'Jalan, nomor rumah, kelurahan', kls: 'penuh', x: 'maxlength="200"' })}${fld('Nomor BPJS', 'b.bpjs', { ph: 'Kosongkan bila umum', x: 'inputmode="numeric" maxlength="13"' })}${fld('Alergi obat', 'b.alergi', { pil: [['', 'Tidak ada'], 'Amoxicillin', 'Sulfa'] })}<label class="cek penuh"><input type="checkbox" id="f-b-setuju" data-d="b.setuju"${D('b.setuju') ? ' checked' : ''}>Bersedia menerima pesan promosi lewat WhatsApp</label></div>`}</section>
<section class="tumpuk">
                <h2>Kunjungan</h2>${unitKu() ? '' : fld('Klinik', 'k.unit', { pil: U4.map(u => [u, UNIT[u].n]) })}${ld.length > 1 ? fld('Dokter', 'k.dok.' + un, { isi: dokKini(un), pil: ld.map(d => [d.n, `${d.n}, ${hariD(d)}`]) }) : dafis([['Dokter', E(ld[0].n)], ['Praktik', hariD(ld[0])]], 'kiriin')}${fld('Penjamin', 'k.jamin', { pil: pj, isi: jm })}${U.bpjs ? '' : `<p class="redup" style="margin-top:-6px">BPJS hanya untuk Klinik Umum dan Klinik Gigi.</p>`}${jm === 'BPJS' && (p || !lm)
            ? `<div class="baris ujung"><span class="redup">${D('cekB') === String(p?.id || 'baru') ? 'Simulasi: kartu aktif' : 'Kepesertaan belum dicek'}</span>${btn('Cek kepesertaan', 'set', 'cekB=' + (p?.id || 'baru'), 'b2 pas')}</div>`
            : ''}${fld('Nomor antrean', 'k.no.' + un, { pil: [['', `Otomatis, ${nomorA(un, nomorNanti(un))}`], ...khusus.map(n => [String(n), `${nomorA(un, n)}, nomor yang diblok`])] })}${fld('Keluhan', 'k.kel', { luas: 1, ph: 'Tulis singkat sesuai cerita pasien' })}<div>${btn('Daftarkan', 'daftarkan')}</div>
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
    const k = daftarkan(pasienOnline(o), { asal: 'Online', kel: o.kel, kode: o.kode, unit: o.unit || unitKu() || D('ou' + o.kode, 'umum'), ...(o.dok ? { dok: o.dok } : {}) });
    /* rinciannya langsung terbuka, supaya nomornya bisa dikabarkan ke pasien */
    S.panel = { j: 'kunj', v: String(k.id) };
    kabar(`${o.nama} dikonfirmasi di ${Un(k.unit).n}, nomor antrean ${k.no}.${o.nik && Pz(k.p).nik !== o.nik ? ' NIK-nya tidak cocok dengan data yang ada, periksa KTP.' : ''}`);
};

A.daftarkan = () => {
    let p;
    const no = t => (kabar(t), false);
    if (D('jenis', 'lama') === 'baru') {
        const n = D('b.nama').trim();
        if (n.length < 3)
            return no('Isi nama lengkap pasien.');
        const tl = tanggalDari(D('b.lahir'));
        const al = D('b.alamat').trim();
        const nik = D('b.nik').trim();
        if (!nikSah(nik))
            return $('f-b-nik')?.focus(), no(salahNik(nik, tl));
        if (!tl)
            return no(D('b.lahir') ? 'Periksa tanggal lahir, misalnya 17 Agustus 1990.' : 'Pilih tanggal lahir pasien.');
        if (al.length < 5)
            return no('Isi alamat pasien.');
        if (salahNik(nik, tl))
            return no(salahNik(nik, tl));
        if (S.pasien.some(x => x.tl === tl && x.nama.toLowerCase() === n.toLowerCase()))
            return no('Nama dan tanggal lahir ini sudah terdaftar. Cari di "Pasien lama".');
        p = baru(n, D('b.wa') || 'Belum ada', {
            nik,
            jk: D('b.jk', 'P'),
            lahir: +tl.slice(0, 4),
            tl,
            alamat: al,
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
    const nk = +D('k.no.' + un);
    const k = daftarkan(p, { unit: un, jamin: jn, kel: D('k.kel').trim(), dok: dokU(un).find(d => d.n === D('k.dok.' + un))?.n || dokKini(un), ...(nomorKhusus(un).includes(nk) ? { no: nomorA(un, nk) } : {}) });
    S.d = {};
    S.pil.daftar = null;
    S.tab.daftar = 'antre';
    kabar(`${p.nama} terdaftar di ${Un(un).n} dengan nomor ${k.no}.`);
};

A.cetakQr = () => {
    dialog(poster(unitQr()), 1);
    requestAnimationFrame(() => A.cetak());
    return false;
};

A.salinLink = () => {
    const t = linkDaftar(unitQr());
    (navigator.clipboard?.writeText(t) || Promise.reject()).then(
        () => kabar('Link tersalin. Tempel di WhatsApp atau Instagram.'),
        () => kabar('Browser ini menolak menyalin. Tekan lama pada linknya untuk menyalin sendiri.')
    );
    return false;
};

A.unduhQr = () => {
    const u = unitQr();
    const m = kisiQr(linkDaftar(u));
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const kotak = Math.floor(760 / m.length);
    const tepi = Math.round((1080 - kotak * m.length) / 2);
    const tulis = (t, y, f, w) => {
        g.font = `600 ${f}px "Funnel Display", "Segoe UI", sans-serif`;
        g.fillStyle = w;
        g.fillText(t, 540, y, 980);
    };
    c.width = 1080;
    c.height = 1350;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 1080, 1350);
    g.textAlign = 'center';
    tulis('Dzaky Farma', 110, 44, '#2727dd');
    tulis('Daftar berobat dari HP', 200, 72, '#16173a');
    tulis(u ? Un(u).n : 'Klinik Umum, Anak, THT, dan Gigi', 262, 38, '#565a86');
    u && tulis(dokU(u).map(d => d.n).join(', '), 312, 32, '#565a86');
    g.fillStyle = '#000';
    m.forEach((b, y) => b.forEach((h, x) => h && g.fillRect(tepi + x * kotak, 350 + y * kotak, kotak, kotak)));
    tulis('Arahkan kamera HP ke kode ini', 1230, 38, '#565a86');
    c.toBlob(b => unduh(b, `QR ${u ? Un(u).n : 'semua klinik'} Dzaky Farma.png`));
    return false;
};

/* Resep online: resep elektronik yang ditulis dokter dari rumah atau dari klinik, langsung diterima apotek.
   Isian yang sedang ditulis ada di S.pil.er, bentuknya sama dengan kunjungan supaya alurnya ikut Resep masuk dan Kasir */

const CARA_P = ['Telepon atau WhatsApp', 'Video', 'Bertemu langsung'];

const tulisBaru = () => ({ id: Date.now(), unit: unitKu() || 'umum', p: 0, resep: [], tind: [], uji: [], hasil: {}, v: {}, kel: '', dx: '', cat: '' });

A.tulisResep = () => {
    S.pil.er = tulisBaru();
    lupa('er.');
    S.hal = 'eresep';
    alamat('#eresep', 1);
    S.panel = null;
};

A.batalResep = () => {
    S.pil.er = null;
    lupa('er.');
};

A.pasienR = v => {
    S.pil.er.p = +v;
    S.d['er.q'] = '';
};

const pasienTulis = () => {
    const p = Pz(S.pil.er.p);
    if (p)
        return `<div class="baris ujung">${nm(p.nama, `RM ${p.rm}, ${usia(p)}`)}<span class="baris">${alergi(p)}${btn('Ganti pasien', 'pasienR', '0', 'b2 pas')}</span></div>`;
    if (D('er.baru'))
        return `<div class="medan">${fld('NIK', 'er.nik', { ph: '16 angka sesuai KTP atau KIA', kls: 'penuh', x: 'inputmode="numeric" maxlength="16"' })}${fld('Nama lengkap', 'er.nama', { ph: 'Sesuai KTP', kls: 'penuh' })}${fldLahir('er.lahir')}${fld('Jenis kelamin', 'er.jk', { pil: [['P', 'Perempuan'], ['L', 'Laki-laki']] })}${fld('Nomor WhatsApp', 'er.wa', { tipe: 'tel', ph: '0812 3456 7890' })}${fld('Alergi obat', 'er.alergi', { pil: [['', 'Tidak ada'], 'Amoxicillin', 'Sulfa'] })}${fld('Alamat', 'er.alamat', { kls: 'penuh', x: 'maxlength="200"' })}</div>
            <div class="baris">${btn('Pakai data ini', 'pasienRB')}${btn('Cari pasien lama', 'set', 'er.baru=', 'b2')}</div>`;
    const q = D('er.q').toLowerCase().trim();
    const l = q.length > 1 ? pasienU().filter(x => (x.nama + x.rm).toLowerCase().includes(q)).slice(0, 5) : [];
    return `${fld('', 'er.q', { live: 1, ph: 'Nama atau nomor rekam medis', x: 'aria-label="Cari pasien"' })}${l.length
        ? `<div class="usul">${l.map(x => `<button type="button" data-a="pasienR" data-v="${x.id}"><span><b class="tebal">${E(x.nama)}</b></span>${alergi(x)}<span class="redup kecil">RM ${E(x.rm)}, ${usia(x)}</span></button>`).join('')}</div>`
        : q.length > 1 ? '<p class="redup">Belum ada pasien dengan nama itu.</p>' : ''}
        <div><button type="button" class="taut" data-a="set" data-v="er.baru=1">Pasien baru</button></div>`;
};

A.pasienRB = () => {
    const n = D('er.nama').trim();
    const tl = tanggalDari(D('er.lahir'));
    if (n.length < 3)
        return kabar('Isi nama lengkap pasien.'), false;
    if (!tl)
        return kabar(D('er.lahir') ? 'Periksa tanggal lahir, misalnya 17 Agustus 1990.' : 'Pilih tanggal lahir pasien.'), false;
    const sama = S.pasien.find(x => x.tl === tl && x.nama.toLowerCase() === n.toLowerCase());
    const nik = D('er.nik').trim();
    const sn = !sama && salahNik(nik, tl);
    if (sn)
        return kabar(sn), $('f-er-nik')?.focus(), false;
    const p = sama || baru(n, D('er.wa').trim() || 'Belum ada', { nik, tl, lahir: +tl.slice(0, 4), jk: D('er.jk', 'P'), alamat: D('er.alamat').trim(), alergi: D('er.alergi') ? [D('er.alergi')] : [] });
    S.pil.er.p = p.id;
    ['nik', 'nama', 'lahir', 'jk', 'wa', 'alergi', 'alamat', 'baru', 'q'].forEach(x => delete S.d['er.' + x]);
    kabar(sama ? `${p.nama} sudah terdaftar, dipakai data yang ada.` : `${p.nama} mendapat nomor rekam medis ${p.rm}.`);
};

const kurangR = () => {
    const k = S.pil.er;
    const habis = k.resep.find(r => r[1] > Ob(r[0]).stok);
    const tanpa = k.resep.find(r => !String(r[2]).trim());
    const al = Pz(k.p) && k.resep.find(r => larang(Pz(k.p), Ob(r[0])));
    return !k.p ? 'Pilih pasiennya.'
        : !k.kel.trim() ? 'Isi keluhannya.'
        : !k.resep.length ? 'Pilih obatnya.'
        : al ? `${Ob(al[0]).n} pemicu alergi pasien ini.`
        : habis ? `Stok ${Ob(habis[0]).n} tinggal ${N(Ob(habis[0]).stok)}.`
        : tanpa ? `Isi aturan pakai ${Ob(tanpa[0]).n}.` : '';
};

const layarTulis = () => {
    const k = S.pil.er;
    k.dok = unitKu() ? aku().n : (S.dok.find(d => d.id === +D('er.dok')) || S.dok[0]).n;
    if (!unitKu())
        k.unit = S.dok.find(d => d.n === k.dok).u;
    const p = Pz(k.p);
    const kr = kurangR();
    return `<div class="tulisR">
          ${unitKu() ? '' : bagianR('Dokter', saring('er.dok', S.dok.map(d => [String(d.id), E(d.n)]), String(S.dok[0].id)))}
          ${bagianR('Pasien', pasienTulis())}
          ${bagianR('Diperiksa lewat', saring('er.cara', CARA_P.map(x => [x, x]), CARA_P[0]))}
          ${bagianR('Keluhan', fld('', 'er.kel', { b: `kunj:${k.id}:kel`, isi: k.kel, luas: 1, live: 1, ph: 'Apa yang dirasakan pasien', x: 'aria-label="Keluhan"' }))}
          ${bagianR('Diagnosis (opsional)', isianDx(k))}
          ${bagianR('Obat', isianResep(k, p || { alergi: [] }))}
          ${bagianR('Untuk apotek', `<div class="medan">${fld('Obatnya', 'er.ambil', { pil: ['Diambil di apotek', 'Diantar ke rumah'] })}${fld('Biaya konsultasi (opsional)', 'er.jasa', { rp: 1, ph: '0', live: 1 })}${fld('Catatan (opsional)', 'er.cat', { b: `kunj:${k.id}:cat`, isi: k.cat, ph: 'Misalnya: boleh diganti obat yang setara', kls: 'penuh' })}</div>`)}
          <div class="aksibawah"><p class="utk"><b>${p ? E(p.nama) : 'Pasien belum dipilih'}</b><span class="redup">${E(kr) || `${k.resep.length} obat, ${rp(jum(k.resep, r => Ob(r[0]).h * r[1]) + angkaD('er.jasa'))}`}</span></p>${btn('Kirim ke apotek', 'kirimResep', '', '', kr ? 'disabled' : '')}</div>
        </div>`;
};

const bagianR = (j, h) => `<div class="bagian lebar"><h3>${j}</h3><div class="tumpuk">${h}</div></div>`;

A.kirimResep = () => {
    const kr = kurangR();
    if (kr)
        return kabar(kr), false;
    const x = S.pil.er;
    S.noR = (S.noR || 0) + 1;
    const k = daftarkan(Pz(x.p), {
        id: x.id, unit: x.unit, dok: x.dok, no: 'R-' + String(S.noR).padStart(2, '0'), asal: 'Resep online', jauh: 1, lewat: D('er.cara', CARA_P[0]),
        kel: x.kel.trim(), dx: x.dx, cat: x.cat.trim(), resep: x.resep, jasaJ: angkaD('er.jasa'), ambil: D('er.ambil', 'Diambil di apotek'), jamin: 'Umum'
    });
    lanjut(k);
    A.batalResep();
    gambar();
    A.lihatResep(k.id);
    kabar(`Resep ${k.no} diterima apotek.`);
    return false;
};

const stR = k => k.serah ? lenc('Diserahkan ' + k.serah, 'b') : k.st === 'kasir' ? lenc('Menunggu dibayar', 'n') : lenc('Disiapkan apotek', 'n');

HAL.eresep = {
    sub: () => S.pil.er ? 'Resep langsung masuk ke apotek setelah dikirim' : 'Resep yang dikirim ke apotek hari ini',
    alat: () => S.pil.er ? btn('Batal', 'batalResep', '', 'b2') : btn('Tulis resep', 'tulisResep'),
    isi() {
        if (S.pil.er)
            return layarTulis();
        const l = kU().filter(k => k.resep.length && ['obat', 'kasir', 'selesai'].includes(k.st)).sort((a, b) => b.sejak - a.sejak);
        return l.length
            ? tbl(['Pasien', 'Obat', 'Ditulis', 'Keadaan'], l.map(k => R([
                nm(Pz(k.p).nama, k.no),
                k.resep.map(r => `${E(Ob(r[0]).n)} × ${N(r[1])}`).join('<br>'),
                k.jauh ? `Dari luar klinik<br><span class="redup kecil">lewat ${k.lewat.toLowerCase()}</span>` : 'Di klinik',
                stR(k)
            ], 'lihatResep', k.id)))
            : kosong('Belum ada resep hari ini', 'Tekan "Tulis resep" untuk menulis resep dari rumah. Apotek langsung menerimanya.');
    }
};

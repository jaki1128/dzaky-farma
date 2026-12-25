/* Upload data pasien dari Excel, dipakai di E-Rekam medik dan menu Import data */

const KOLOM_P = {
    nama: ['nama', 'namapasien', 'namalengkap'],
    rm: ['norekammedis', 'nomorrekammedis', 'norm', 'rm', 'noerekammedik', 'norekammedik'],
    nik: ['nik', 'noktp', 'nomornik'],
    tl: ['tanggallahir', 'tgllahir', 'lahir'],
    jk: ['jeniskelamin', 'jk', 'kelamin', 'lp'],
    wa: ['whatsapp', 'nomorwhatsapp', 'wa', 'nohp', 'nomorhp', 'telepon', 'notelepon', 'hp'],
    alamat: ['alamat', 'alamatlengkap'],
    bpjs: ['nobpjs', 'nomorbpjs', 'bpjs'],
    alergi: ['alergi', 'alergiobat']
};

/* contoh berkas: judul kolom dan lebarnya, lalu isinya */
const JUDUL_P = [['No. Rekam Medis', 17], ['NIK', 20], ['Nama', 28], ['Tanggal Lahir', 15], ['Jenis Kelamin', 14], ['WhatsApp', 17], ['Alamat', 34], ['No. BPJS', 17], ['Alergi Obat', 18]];
const CONTOH_P = [
    ['', '9900015592001001', 'Muh. Irfan', '12/03/1992', 'L', '0812xxxx0201', 'Kec. Kadia, Kota Kendari', '', ''],
    ['', '9900015587001002', 'Sri Rahayu', '05/11/1987', 'P', '0812xxxx0202', 'Kec. Baruga, Kota Kendari', '0009912345678', 'Amoxicillin'],
    ['000121', '', 'Rina Marlina', '02/08/1991', 'P', '0812xxxx0121', 'Kec. Baruga, Kota Kendari', '', ''],
    ['', '99000155', 'Andi Saputra', '1999', 'L', '0812xxxx0203', 'Kec. Poasia, Kota Kendari', '', '']
];

/* Excel menyimpan tanggal sebagai jumlah hari sejak 1900 */
const lahirDari = t => /^\d{5}(\.\d+)?$/.test(String(t).trim()) ? new Date((+t - 25569) * 864e5).toISOString().slice(0, 10) : tanggalDari(t);

/* baris berkas menjadi pasien, beserta hasil pemeriksaannya. lama = pasien yang sudah ada */
const periksaPasien = l => {
    const j = l.slice(0, 10).findIndex(r => r.some(x => KOLOM_P.nama.includes(ratakan(x))) && r.filter(x => x).length > 2);
    if (j < 0)
        return null;
    const judul = l[j].map(ratakan);
    const kol = Object.fromEntries(Object.entries(KOLOM_P).map(([k, n]) => [k, n.map(x => judul.indexOf(x)).find(i => i >= 0) ?? -1]).filter(x => x[1] >= 0));
    const lihat = new Set();
    return l.slice(j + 1).filter(r => r.some(x => String(x).trim())).map(r => {
        const a = (k, n = 60) => kol[k] === undefined ? '' : String(r[kol[k]] ?? '').trim().slice(0, n);
        const tl = lahirDari(a('tl'));
        const nik = a('nik').replace(/\s/g, '');
        const jk = a('jk')[0]?.toUpperCase() || '';
        const x = {
            nama: a('nama'), rm: /^\d{1,6}$/.test(a('rm')) ? a('rm').padStart(6, '0') : '', nik, tl, jk, wa: a('wa', 20), alamat: a('alamat', 200),
            bpjs: a('bpjs', 13), alergi: a('alergi')
        };
        const rm = x.rm && S.pasien.find(p => p.rm === x.rm);
        const lama = S.pasien.find(p => nik && p.nik === nik && !bayi(tl)) || (rm && rm.nama.toLowerCase() === x.nama.toLowerCase() ? rm : S.pasien.find(p => p.tl === tl && p.nama.toLowerCase() === x.nama.toLowerCase()));
        const kunci = nik || x.nama.toLowerCase() + tl;
        const salah = x.nama.length < 3 ? 'Nama kosong'
            : nik && !nikSah(nik) ? 'NIK bukan 16 angka'
            : !tl ? 'Tanggal lahir salah'
            : !/^[LP]$/.test(jk) ? 'Jenis kelamin harus L atau P'
            : x.bpjs && !/^\d{13}$/.test(x.bpjs) ? 'Nomor BPJS bukan 13 angka'
            : rm && rm !== lama ? 'Nomor rekam medis dipakai pasien lain'
            : lihat.has(kunci) && !bayi(tl) ? 'Tertulis dua kali di berkas' : '';
        if (!salah)
            lihat.add(kunci);
        return { x, lama: lama?.id || 0, salah, ket: nik ? '' : 'NIK belum ada' };
    });
};

const ATURAN_ADA = [['ganti', 'Hapus data lamanya, pakai isi berkas'], ['lewati', 'Biarkan data lamanya, lewati barisnya']];

const layarUnggahP = () => {
    const l = S.pil.impP;
    const h = l && periksaPasien(l.baris);
    if (!h)
        return `${l ? '<p class="merah tebal" role="alert">Kolom nama pasien tidak ditemukan. Pakai judul kolom seperti di contoh Excel.</p>' : ''}
            <section class="tumpuk" style="max-width:640px">
              <ol class="langkahV">
                <li>Unduh contoh Excel, lalu isi datanya tanpa mengubah judul kolom.</li>
                <li>Upload berkasnya di sini. Datanya diperiksa dulu sebelum masuk.</li>
              </ol>
              <div class="baris"><label class="btn" for="berkasP">Upload data pasien</label>${btn('Unduh contoh Excel', 'contohP', '', 'b2')}${btn('Coba dengan contoh', 'cobaP', '', 'b2')}</div>
              <p class="redup">Berkasnya dibaca di browser ini saja. Ini masih web contoh, jadi jangan memasukkan data pasien sungguhan.</p>
            </section>`;
    const lewati = D('ip.ada', 'ganti') === 'lewati';
    const siap = h.filter(r => !r.salah && !(lewati && r.lama));
    const baru = siap.filter(r => !r.lama).length;
    const [r, lagi] = sebagian(h, 'ip');
    return `<div class="baris ujung"><div><p class="besar">${N(baru)} pasien baru, ${N(siap.length - baru)} diganti, ${N(h.length - siap.length)} dilewati</p><p class="redup">Dari ${E(l.nama)}</p></div>
          <div class="baris">${btn('Batal', 'batalP', '', 'b2')}${btn(`Masukkan ${N(siap.length)} pasien`, 'imporP', '', '', siap.length ? '' : 'disabled')}</div></div>
        <div style="max-width:420px">${fld('Bila pasiennya sudah ada', 'ip.ada', { pil: ATURAN_ADA })}</div>${lewati ? '' : '<p class="redup">Alergi, NIK, dan nomor WhatsApp yang kosong di berkas tetap memakai data lama.</p>'}
        ${tbl(['Pasien', 'Lahir', 'WhatsApp', 'Hasil periksa'], r.map(({ x, lama, salah, ket }) => [
        `<b class="tebal">${E(x.nama) || 'Tanpa nama'}</b><br><span class="redup kecil">${x.nik ? 'NIK ' + E(x.nik) : 'Tanpa NIK'}</span>`,
        x.tl ? E(bacaLahir(x.tl)) : '',
        E(x.wa),
        salah ? lenc(salah) : `${lama ? `${lewati ? 'Dilewati' : 'Diganti'}, sudah ada di RM ${E(Pz(lama).rm)}` : 'Baru'}${ket ? `<br><span class="merah kecil">${ket}</span>` : ''}`
    ]))}${lagi}`;
};

A.contohP = () => {
    unduhExcel('Contoh data pasien', JUDUL_P, CONTOH_P.slice(0, 3));
    return false;
};

A.cobaP = () => {
    S.pil.impP = { nama: 'contoh bawaan', baris: [JUDUL_P.map(x => x[0]), ...CONTOH_P] };
};

A.batalP = () => {
    S.pil.impP = null;
    lupa('ip.');
};

A.imporP = () => {
    const lewati = D('ip.ada', 'ganti') === 'lewati';
    const h = periksaPasien(S.pil.impP.baris).filter(r => !r.salah && !(lewati && r.lama));
    let ganti = 0;
    for (const { x, lama } of h) {
        const { rm, alergi, nama, wa, nik, bpjs, ...isi } = x;
        const tambah = { ...isi, lahir: +x.tl.slice(0, 4), ...(nik ? { nik } : {}), ...(bpjs ? { bpjs, jamin: 'BPJS' } : {}), ...(alergi && !/^(tidak|-)/i.test(alergi) ? { alergi: alergi.split(/\s*[,;]\s*/) } : {}) };
        if (lama) {
            /* alergi, NIK, dan nomor yang kosong di berkas tidak dihapus, supaya datanya tidak hilang tanpa sengaja */
            Object.assign(Pz(lama), tambah, { nama }, wa ? { wa } : {});
            ganti++;
        }
        else
            baru(nama, wa || 'Belum ada', { ...tambah, ...(rm ? { rm } : {}) });
    }
    S.log.unshift([jam(), aku().n, `Memasukkan ${h.length} pasien dari ${S.pil.impP.nama}`]);
    A.batalP();
    kabar(`${N(h.length - ganti)} pasien baru masuk, ${N(ganti)} diganti.`);
};

document.addEventListener('change', e => {
    const f = e.target.id === 'berkasP' && e.target.files[0];
    if (!f)
        return;
    bacaBerkas(f).then(baris => {
        S.pil.impP = { nama: f.name, baris };
        gambar();
    }, x => kabar(x.message));
});

HAL.impor = {
    sub: () => T() === 'obat' ? 'Masukkan banyak obat sekaligus dari Excel' : 'Masukkan banyak pasien sekaligus dari Excel',
    tab: () => [['obat', 'Obat'], ['pasien', 'Pasien']],
    alat: t => `<input type="file" class="sembunyi" id="${t === 'pasien' ? 'berkasP' : 'berkasO'}" accept=".csv,.xlsx,.xls,text/csv">`,
    isi: t => t === 'obat' ? layarImporObat() : layarUnggahP()
};

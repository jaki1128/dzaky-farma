/* Master sistem */

HAL.sistem = {
    tab: () => [['grup', 'Grup pengguna'], ['akun', 'Akun'], ['atur', 'Aturan'], ['sambung', 'Integrasi'], ['log', 'Catatan akses']],
    alat: t => t === 'akun' ? btn('Tambah akun', 'akunBaru') : t === 'grup' ? btn('Kembalikan usulan awal', 'grupUlang', '', 'b2') : '',
    isi(t) {
        if (t === 'grup') {
            const G = S.grupList;
            const sel = (m, n) => `<tr>
                  <td>${n}</td>${G.map(g => `<td><label><input type="checkbox" id="z-${g[0]}-${m}" data-a="izin" data-v="${g[0]}/${m}" aria-label="${E(g[1])}: ${n}"${S.akses[g[0]].includes(m) ? ' checked' : ''}${m === 'home' || (g[0] === 'admin' && m === 'sistem') ? ' disabled' : ''}></label></td>`)
                .join('')}</tr>`;
            return `<p class="redup">Centang menu yang boleh dibuka tiap grup. Perubahan langsung berlaku, coba ganti akun di kiri bawah.</p>
                <div class="gulir">
                  <table class="izin">
                    <thead>
                      <tr>
                        <th>Menu</th>${G.map(g => `<th>${E(g[1])}</th>`).join('')}</tr>
                    </thead>
                    <tbody>${MENU.map(([j, m]) => `${j ? `<tr class="kel"><td colspan="${G.length + 1}">${j}</td></tr>` : ''}${m.map(x => sel(x[0], x[1])).join('')}`)
                .join('')}<tr class="kel"><td colspan="${G.length + 1}">Data rahasia</td>
                    </tr>${sel('dx', 'Melihat diagnosis')}</tbody>
                </table>
                </div>
                <div class="baris" style="align-items:flex-end">
                  <div style="width:240px">${fld('Grup baru', 'grupBaru', { ph: 'Misalnya: Bidan' })}</div>${btn('Tambah grup', 'grupTambah', '', 'b2')}</div>`;
        }
        if (t === 'akun')
            return tbl(['Akun', 'Grup', '>Menu', 'Status'], S.akun.map(a => R([
                nm(a.n),
                a.g.map(g => lenc(E(g === 'dokter' && a.unit ? Un(a.unit).n : namaG(g)), 'n')).join(' ') || '<span class="redup">Belum ada grup</span>',
                SEMUA.filter(m => bolehA(a, m[0])).length,
                a.aktif ? 'Aktif' : '<span class="redup">Nonaktif</span>'
            ], 'panel', 'akun/' + a.id, S.panel?.v == a.id)));
        if (t === 'atur')
            return `<section class="tumpuk" style="gap:4px">
                  <h2>Urutan obat dan pembayaran</h2><label class="cek"><input type="radio" name="ur" id="ur0" data-a="urut" data-v=""${S.bayarDulu ? '' : ' checked'}>Pasien menerima obat dulu, lalu membayar</label><label class="cek"><input type="radio" name="ur" id="ur1" data-a="urut" data-v="1"${S.bayarDulu ? ' checked' : ''}>Pasien membayar dulu, lalu menerima obat</label></section>
                <section class="tumpuk" style="gap:4px">
                  <h2>Rekam medis antar klinik</h2><label class="cek"><input type="radio" name="rm" id="rm0" data-a="rmB" data-v=""${S.rmBersama ? '' : ' checked'}>Terpisah, tiap klinik hanya melihat pasiennya sendiri</label><label class="cek"><input type="radio" name="rm" id="rm1" data-a="rmB" data-v="1"${S.rmBersama ? ' checked' : ''}>Saling terlihat oleh keempat klinik</label></section>
                <section class="tumpuk">
                  <h2>Mulai lagi dari awal</h2>
                  <p class="redup">Semua perubahan di contoh ini dihapus dan data kembali seperti semula.</p>
                  <div>${btn('Kembalikan data contoh', 'ulang', '', 'b2')}</div>
                </section>`;
        if (t === 'sambung') {
            const siapK = u => S.kunj.filter(k => k.unit === u && k.st === 'selesai' && !k.kirim).length;
            const sm = jum(U4, siapK);
            return `<section class="tumpuk">
                  <h2>Tiap klinik punya sambungan sendiri</h2>${tbl(['Klinik', 'SATUSEHAT', 'BPJS Kesehatan', '>Siap dikirim', ''], U4.map(u => [
                `<b class="tebal">${UNIT[u].n}</b>`,
                lenc('Simulasi', 'n'),
                UNIT[u].bpjs ? lenc('Simulasi', 'n') : '<span class="redup">Tidak dipakai</span>',
                siapK(u) + ' kunjungan',
                btn('Kirim', 'satusehat', u, 'b2 pas', siapK(u) ? '' : 'disabled')
            ]))}<p class="redup">${sm
                ? `${sm} kunjungan selesai siap dikirim ke SATUSEHAT, termasuk resep dan obat yang diserahkan.`
                : 'Semua kunjungan yang selesai sudah dikirim.'} Di contoh ini pengirimannya simulasi.</p>
                </section>
                <section class="tumpuk">
                  <h2>Sambungan apotek</h2>${tbl(['Layanan', 'Dipakai untuk', 'Status'], [
                ['Penyedia QRIS', 'Membuat kode bayar dan menerima kabar lunas', 'Belum'],
                ['WhatsApp Business', 'Mengirim pengingat dan promosi', 'Belum']
            ].map(x => [`<b class="tebal">${x[0]}</b>`, x[1], lenc(x[2], 'n')]))}</section>`;
        }
        return tbl(['Yang dibuka', 'Pengguna', 'Jam'], S.log.map(l => [E(l[2]), E(l[1]), l[0]]), 'Belum ada. Setiap rekam medis yang dibuka tercatat di sini.');
    }
};

PANEL.akun = v => {
    const a = S.akun.find(x => x.id === +v);
    return [
        E(a.n),
        `${a.baru ? fld('Nama', 'akN' + a.id, { ph: 'Nama lengkap', isi: '' }) : ''}<section style="gap:0">
              <h3 style="margin-bottom:6px">Grup</h3>${S.grupList.map(g => `<label class="cek"><input type="checkbox" id="ag-${g[0]}" data-a="akunGrup" data-v="${a.id}/${g[0]}"${a.g.includes(g[0]) ? ' checked' : ''}>${E(g[1])}</label>`)
            .join('')}</section>${a.g.includes('dokter')
            ? fld('Akun ini untuk klinik', 'akU' + a.id, { b: `akun:${a.id}:unit`, isi: a.unit || 'umum', pil: U4.map(u => [u, UNIT[u].n]) })
            : ''}<p class="redup">Boleh lebih dari satu grup. Orang yang merangkap melihat gabungan menunya, sekarang ${SEMUA.filter(m => bolehA(a, m[0])).length} menu.</p>${a.baru
            ? `<div>${btn('Simpan akun', 'akunSimpan', a.id)}</div>`
            : `<div class="baris">${btn('Buat kata sandi sementara', 'sandi', a.id, 'b2')}${a.id === S.pakai ? '' : btn(a.aktif ? 'Nonaktifkan' : 'Aktifkan', 'akunAktif', a.id, a.aktif ? 'bh' : 'b2')}</div>`}`
    ];
};

A.akunBaru = () => {
    const id = Date.now();
    S.akun = S.akun.filter(a => !a.baru);
    S.akun.push({ id, n: 'Akun baru', g: [], aktif: true, baru: true });
    S.panel = { j: 'akun', v: id };
};

A.akunSimpan = v => {
    const a = S.akun.find(x => x.id === +v);
    const n = D('akN' + v).trim();
    if (n.length < 3)
        return kabar('Isi nama pemilik akun.'), false;
    if (!a.g.length)
        return kabar('Pilih minimal satu grup.'), false;
    a.n = n;
    delete a.baru;
    S.panel = null;
    kabar(`Akun ${n} dibuat.`);
};

A.akunGrup = v => {
    const [i, g] = v.split('/');
    const a = S.akun.find(x => x.id === +i);
    const n = a.g.indexOf(g);
    if (a.id === S.pakai && g === 'admin')
        return kabar('Akun yang sedang dipakai harus tetap Admin.');
    if (n < 0) {
        a.g.push(g);
        if (g === 'dokter')
            a.unit ||= 'umum';
    }
    else {
        a.g.splice(n, 1);
        if (g === 'dokter')
            delete a.unit;
    }
};

A.akunAktif = v => {
    const a = S.akun.find(x => x.id === +v);
    a.aktif = !a.aktif;
    kabar(`${a.n} ${a.aktif ? 'aktif lagi' : 'dinonaktifkan'}.`);
};

A.sandi = v => {
    kabar(`Contoh: kata sandi sementara ${S.akun.find(x => x.id === +v).n} dikirim, wajib diganti saat masuk.`);
    return false;
};

A.izin = v => {
    const [g, m] = v.split('/');
    const a = S.akses[g];
    const i = a.indexOf(m);
    i < 0 ? a.push(m) : a.splice(i, 1);
};

A.rmB = v => {
    S.rmBersama = !!v;
    kabar(v ? 'Keempat klinik sekarang bisa saling melihat rekam medis.' : 'Rekam medis tiap klinik sekarang terpisah.');
};

A.satusehat = u => {
    S.kunj.filter(k => k.st === 'selesai' && k.unit === u).forEach(k => k.kirim = 1);
    kabar('Simulasi selesai, tidak ada data yang benar-benar dikirim.');
};

A.grupTambah = () => {
    const n = D('grupBaru').trim();
    if (n.length < 3)
        return kabar('Isi nama grupnya.'), false;
    const k = 'g' + Date.now();
    S.grupList.push([k, n]);
    S.akses[k] = ['home', 'absensi'];
    S.d.grupBaru = '';
    kabar(`Grup ${n} dibuat. Centang menunya, lalu pasang ke akun di tab Akun.`);
};

A.grupUlang = () => {
    S.grupList = S.grupList.filter(g => USUL[g[0]]);
    S.akun.forEach(a => a.g = a.g.filter(g => USUL[g]));
    S.akses = JSON.parse(JSON.stringify(USUL));
    kabar('Pembagian menu kembali ke usulan awal.');
};

A.urut = v => {
    S.bayarDulu = !!v;
    kabar(v ? 'Sekarang bayar dulu, baru obat.' : 'Sekarang obat dulu, baru bayar.');
};

A.ulang = () => {
    const g = S.pakai;
    S = awal();
    S.pakai = S.akun.some(a => a.id === g) ? g : 1;
    S.hal = 'sistem';
    kabar('Data contoh kembali ke awal.');
};

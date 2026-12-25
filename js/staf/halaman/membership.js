/* QRIS dan membership */

HAL.qris = {
    tab: () => [['anggota', 'Membership'], ['trx', 'Transaksi QRIS']],
    alat: t => t === 'anggota' ? btn('Tambah anggota', 'panel', 'anggota/1') : '',
    isi(t) {
        if (t === 'trx') {
            const l = S.jurnal.filter(r => nilaiA(r, 'qris') > 0);
            const ini = l.filter(r => r.tgl === isoTgl());
            const [r, lagi] = sebagian(l, 'qris');
            return `<dl class="ringkas">
                  <div>
                    <dt>Masuk lewat QRIS hari ini</dt>
                    <dd>${rp(jum(ini, r => nilaiA(r, 'qris')))}<small>${ini.length} pembayaran</small></dd>
                  </div>
                  <div>
                    <dt>Belum masuk rekening</dt>
                    <dd>${rp(saldo('qris'))}<small>biasanya cair besok</small></dd>
                  </div>
                </dl>${tbl(['Keterangan', 'Waktu', '>Jumlah'], r.map(x => [E(x.ket), `${x.tgl === isoTgl() ? 'Hari ini' : tglId(x.tgl, pendekT)}, ${x.w}`, rp(nilaiA(x, 'qris'))]))}${lagi}`;
        }
        const a = S.pasien.filter(p => p.poin > 0).sort((x, y) => y.poin - x.poin);
        return `${tbl(['Anggota', 'WhatsApp', '>Poin'], a.map(p => [nm(p.nama, 'RM ' + p.rm), E(p.wa), N(p.poin)]))}<p class="redup">Belanja Rp1.000 mendapat 1 poin, dan obat bebas tertentu memakai harga anggota. Aturan ini contoh.</p>`;
    }
};

PANEL.anggota = () => {
    const b = S.pasien.filter(p => !p.poin);
    return [
        'Tambah anggota',
        b.length
            ? `${fld('Pasien', 'ang', { pil: b.map(p => [p.id, `${p.nama}, RM ${p.rm}`]) })}<div>${btn('Jadikan anggota', 'anggota')}</div>`
            : '<p>Semua pasien sudah menjadi anggota.</p>'
    ];
};

A.anggota = () => {
    const p = Pz(D('ang', S.pasien.find(p => !p.poin).id));
    p.poin = 10;
    delete S.d.ang;
    S.panel = null;
    kabar(`${p.nama} menjadi anggota dengan 10 poin awal.`);
};

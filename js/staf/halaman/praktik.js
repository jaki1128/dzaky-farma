/* Praktik dokter: jasa periksa dan tindakan, dibagi antara dokter dan klinik */

const hitungPraktik = (u, r) => {
    const l = jurnalA(r.a, r.b).filter(x => x.u === u && x.k === 'kunj');
    const n = a => -jum(l, x => nilaiA(x, a));
    return { pasien: jum(l, x => x.n || 0), jasa: n('jasa'), tindakan: n('tindakan'), dokter: -n('bagiDokter'), klinik: -n('bagiKlinik') };
};

const layarPraktik = r => {
    const l = U4.map(u => [u, hitungPraktik(u, r), Math.max(0, -saldo('dokter', u))]);
    const t = k => jum(l, x => x[1][k]);
    const semua = t('jasa') + t('tindakan');
    return `<dl class="ringkas">
          <div><dt>Jasa dan tindakan</dt><dd>${rp(semua)}<small>${N(t('pasien'))} pasien</small></dd></div>
          <div><dt>Bagian dokter</dt><dd>${rp(t('dokter'))}</dd></div>
          <div><dt>Bagian klinik</dt><dd>${rp(t('klinik'))}<small>masuk ke keuangan klinik</small></dd></div>
        </dl>
        <section class="tumpuk">
          <div class="baris ujung"><h2>Tiap dokter</h2>${btn('Atur pembagian', 'panel', 'bagi/1', 'b2 pas')}</div>
          ${tbl(['Dokter', '>Pasien', '>Jasa periksa', '>Tindakan', '>Bagian dokter', '>Belum dibayar'], l.map(([u, x, h]) => R([
        `<b class="tebal">${E(UNIT[u].dok)}</b><br><span class="redup kecil">${UNIT[u].n}, dokter ${S.bagi[u]}%</span>`,
        N(x.pasien),
        rp(x.jasa),
        x.tindakan ? rp(x.tindakan) : '',
        rp(x.dokter),
        h ? `<b class="tebal">${rp(h)}</b>` : 'Lunas'
    ], 'panel', 'bayarDok/' + u, S.panel?.v === u)))}
          <p class="redup">Obat, laboratorium, dan rawat inap tidak ikut dibagi. "Belum dibayar" dihitung sampai hari ini.</p>
        </section>`;
};

PANEL.bayarDok = u => {
    const h = Math.max(0, -saldo('dokter', u));
    const l = S.jurnal.filter(r => r.u === u && r.k === 'jasaD').slice(0, 4);
    return [
        E(UNIT[u].dok),
        `${dafis([['Klinik', UNIT[u].n], ['Pembagian', `Dokter ${S.bagi[u]}%, klinik ${100 - S.bagi[u]}%`], ['Belum dibayar', `<b class="tebal">${rp(h)}</b>`]])}
        ${h ? `${fld('Dibayar sekarang (Rp)', 'bg.n', { rp: 1, isi: N(h) })}<div>${btn('Tandai sudah ditransfer', 'bayarDok', u)}</div>` : '<p class="redup">Semua bagiannya sudah dibayar.</p>'}
        ${l.length ? `<section><h3>Pembayaran sebelumnya</h3>${dafis(l.map(r => [tglId(r.tgl), rp(-nilaiA(r, 'bank'))]))}</section>` : ''}`
    ];
};

A.bayarDok = u => {
    const h = -saldo('dokter', u);
    const n = angkaD('bg.n', N(h));
    if (!n || n > h)
        return kabar(`Isi jumlahnya, paling banyak ${rp(h)}.`), false;
    catat('jasaD', `Bagian ${UNIT[u].dok}`, [['dokter', n], ['bank', -n]], { u, s: '' });
    lupa('bg.');
    kabar(`${rp(n)} untuk ${UNIT[u].dok} tercatat dibayar.`);
};

PANEL.bagi = () => [
    'Atur pembagian',
    `<p class="redup">Persen dari jasa periksa dan tindakan yang menjadi hak dokter. Sisanya untuk klinik. Berlaku untuk pembayaran berikutnya.</p>
    ${U4.map(u => fld(`${E(UNIT[u].dok)}, ${UNIT[u].s}`, 'bg.' + u, { isi: String(S.bagi[u]), pil: [30, 40, 45, 50, 55, 60, 65, 70, 75, 80].map(x => [String(x), `${x}% dokter, ${100 - x}% klinik`]) })).join('')}
    <div>${btn('Simpan pembagian', 'bagi')}</div>`
];

A.bagi = () => {
    U4.forEach(u => S.bagi[u] = +D('bg.' + u, String(S.bagi[u])));
    lupa('bg.');
    S.panel = null;
    S.log.unshift([jam(), aku().n, 'Mengubah pembagian jasa dokter']);
    kabar('Pembagian baru berlaku untuk pembayaran berikutnya.');
};

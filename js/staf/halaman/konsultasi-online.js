/* Konsultasi dan penjualan online */

HAL.konsul = { isi() {
        const i = S.pil.obrol || 0;
        const o = S.obrol[i];
        const p = Pz(o.p);
        const k = S.kunj.filter(x => x.p === p.id).flatMap(x => x.resep.map(r => Ob(r[0]).n));
        const l = S.lalu.filter(x => x[0] === p.id).map(x => x[4]);
        return `<div class="lajur">
              <div>
                <h2>Percakapan</h2>
                <ul class="antre">${S.obrol.map((x, n) => `<li><button type="button" style="grid-template-columns:minmax(0,1fr)" data-a="pilihObrol" data-v="${n}" aria-pressed="${n === i}"><b>${E(Pz(x.p).nama)}</b><small style="grid-column:1">${x.isi.at(-1)[0] ? 'Sudah dijawab' : 'Menunggu ' + lama(x.t)}</small></button></li>`)
            .join('')}</ul>
              </div>
              <section class="tumpuk" style="gap:20px">
                <div class="obrol">${o.isi.map(x => `<p class="${x[0] ? 'kita' : ''}">${E(x[1])}</p>`).join('')}</div>${fld('', 'balas' + i, { luas: 1, ph: 'Tulis jawaban untuk pasien', x: 'aria-label="Balasan"' })}<div>${btn('Kirim balasan', 'balas', i)}</div>
              </section>
              <aside class="tumpuk" style="gap:20px">
                <div class="nm">${av(p.nama)}<span><b class="tebal">${E(p.nama)}</b><br><span class="redup kecil">${umur(p)} tahun</span></span></div>${p.alergi.length ? `<div>${alergi(p)}</div>` : '<p class="redup">Tidak ada alergi tercatat.</p>'}<section>
                  <h2>Obat yang pernah diterima</h2>
                  <p class="redup">${[...k, ...l].join(', ') || 'Belum ada'}</p>
                </section></aside>
            </div>`;
    } };

A.pilihObrol = v => {
    S.pil.obrol = +v;
};

A.balas = v => {
    const t = D('balas' + v).trim();
    if (!t)
        return kabar('Tulis jawabannya dulu.'), false;
    S.obrol[v].isi.push([1, t]);
    S.d['balas' + v] = '';
};

const TAHAP = ['Baru', 'Disiapkan', 'Dikirim', 'Selesai'];
const totP = p => jum(p.isi, ([o, q]) => Ob(o).h * q);
const aksiP = (p, i, k = '') => p.st < 3 ? btn(['Siapkan', p.kirim === 'Diantar' ? 'Kirim' : 'Siap diambil', 'Selesaikan'][p.st], 'maju', i, k) : '';

HAL.online = {
    tab: () => [['pesanan', 'Pesanan'], ['produk', 'Produk di toko']],
    isi(t) {
        return t === 'produk'
            ? `<p class="redup">Hanya obat bebas dan bebas terbatas yang bisa ditampilkan.</p>${tbl(['Produk', 'Golongan', '>Harga', '>Stok', 'Tampil di toko'], S.obat.filter(bebasJual).map(o => [
                `<b class="tebal">${E(o.n)}</b>`,
                gol(o.g),
                rp(o.h),
                N(o.stok),
                `<label class="cek"><input type="checkbox" id="tk${o.id}" data-a="toko" data-v="${o.id}"${o.toko ? ' checked' : ''}>${o.toko ? 'Tampil' : 'Disembunyikan'}</label>`
            ]))}`
            : tbl(['Pembeli', 'Isi', 'Pengiriman', '>Total', 'Tahap'], S.pesan.map((p, i) => R([
                nm(p.nama, p.id),
                p.isi.map(([o, q]) => `${Ob(o).n} × ${q}`).join('<br>'),
                p.kirim,
                rp(totP(p)),
                lenc(TAHAP[p.st], p.st ? 'n' : 'b')
            ], 'panel', 'pesan/' + i, S.panel?.v == i)));
    }
};

PANEL.pesan = v => {
    const p = S.pesan[v];
    return [
        p.id,
        `<div class="nm">${av(p.nama)}<span><b class="tebal">${E(p.nama)}</b><br><span class="redup kecil">${p.kirim}, masuk ${lama(p.t)} lalu</span></span></div>
            <ul class="tahap">${TAHAP.map((n, i) => `<li class="${i < p.st || p.st === 3 ? 'l' : i === p.st ? 'k' : ''}"><svg aria-hidden="true"><use href="#hex"/></svg><span>${n === 'Dikirim' && p.kirim !== 'Diantar' ? 'Siap diambil' : n}</span></li>`)
            .join('')}</ul>${dafis([
            ...p.isi.map(([o, q]) => [`${Ob(o).n} × ${q}`, rp(Ob(o).h * q)]),
            ['<b class="tebal" style="color:var(--tinta)">Total</b>', `<b class="tebal">${rp(totP(p))}</b>`]
        ])}<div>${aksiP(p, v)}</div>`
    ];
};

A.toko = v => {
    const o = Ob(v);
    o.toko = !o.toko;
};

A.maju = v => {
    const p = S.pesan[v];
    if (p.st === 0)
        p.isi.forEach(([o, q]) => terjual(Ob(o), q, 'Pesanan ' + p.id));
    p.st++;
    if (p.st === 3)
        catat('Pesanan ' + p.id, totP(p), 0, 'QRIS', 'apotek');
    kabar(`${p.id} sekarang ${TAHAP[p.st].toLowerCase()}.`);
};

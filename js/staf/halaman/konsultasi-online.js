/* Konsultasi dan penjualan online */

HAL.konsul = { isi() {
        const o = S.obrol.find(x => x.id === S.pil.obrol) || S.obrol[0];
        if (!o)
            return kosong('Belum ada pertanyaan', 'Pertanyaan pasien dari halaman Tanya apoteker muncul di sini.');
        const i = o.id;
        const p = o.p ? Pz(o.p) : null;
        const k = !p ? [] : S.kunj.filter(x => x.p === p.id).flatMap(x => x.resep.map(r => Ob(r[0]).n));
        const l = !p ? [] : S.lalu.filter(x => x[0] === p.id).map(x => x[4]);
        return `<div class="lajur">
              <div>
                <h2>Percakapan</h2>
                <ul class="antre">${S.obrol.map(x => `<li><button type="button" style="grid-template-columns:minmax(0,1fr)" data-a="pilihObrol" data-v="${E(x.id)}" aria-pressed="${x === o}"><b>${E(namaO(x))}</b><small style="grid-column:1">${x.isi.at(-1)[0] ? 'Sudah dijawab' : 'Menunggu ' + lama(x.t)}</small></button></li>`)
            .join('')}</ul>
              </div>
              <section class="tumpuk" style="gap:20px">
                <div class="obrol">${o.isi.map(x => `<p class="${x[0] ? 'kita' : ''}">${E(x[1])}</p>`).join('')}</div>${fld('', 'balas' + i, { luas: 1, ph: 'Tulis jawaban untuk pasien', x: 'aria-label="Balasan"' })}<div>${btn('Kirim balasan', 'balas', i)}</div>
              </section>
              <aside class="tumpuk" style="gap:20px">
                ${p
            ? `<div class="nm">${av(p.nama)}<span><b class="tebal">${E(p.nama)}</b><br><span class="redup kecil">${usia(p)}</span></span></div>${p.alergi.length ? `<div>${alergi(p)}</div>` : '<p class="redup">Tidak ada alergi tercatat.</p>'}<section>
                  <h2>Obat yang pernah diterima</h2>
                  <p class="redup">${E([...k, ...l].join(', ')) || 'Belum ada'}</p>
                </section>`
            : `<div class="nm">${av(o.nama)}<span><b class="tebal">${E(o.nama)}</b><br><span class="redup kecil">${E(o.wa)}</span></span></div>
                <p class="redup">Belum ada rekam medisnya. Tanyakan alergi dan obat yang sedang diminum sebelum menyarankan obat.</p>`}</aside>
            </div>`;
    } };

A.pilihObrol = v => {
    S.pil.obrol = v;
};

A.balas = v => {
    const t = D('balas' + v).trim();
    if (!t)
        return kabar('Tulis jawabannya dulu.'), false;
    S.obrol.find(o => o.id === v).isi.push([1, t]);
    S.d['balas' + v] = '';
    kabar('Balasan terkirim ke pasien.');
};

const TAHAP = ['Baru', 'Disiapkan', 'Dikirim', 'Selesai'];
/* harga dikunci saat pesanan disiapkan, sebelum itu mengikuti harga sekarang */
const hargaP = (p, o) => p.harga?.[o] ?? Ob(o).h;
const totP = p => jum(p.isi, ([o, q]) => hargaP(p, o) * q);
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
            : tbl(['Pembeli', 'Isi', 'Pengiriman', '>Total', 'Tahap'], S.pesan.map(p => R([
                nm(p.nama, p.id),
                p.isi.map(([o, q]) => `${E(Ob(o).n)} × ${q}`).join('<br>'),
                E(p.kirim),
                rp(totP(p)),
                lenc(p.st === 2 && p.kirim !== 'Diantar' ? 'Siap diambil' : TAHAP[p.st], p.st ? 'n' : 'b')
            ], 'panel', 'pesan/' + p.id, S.panel?.v === p.id)));
    }
};

PANEL.pesan = v => {
    const p = S.pesan.find(x => x.id === v);
    return [
        p.id,
        `<div class="nm">${av(p.nama)}<span><b class="tebal">${E(p.nama)}</b><br><span class="redup kecil">${E(p.kirim)}, masuk ${lama(p.t)}${mnt(p.t) < 1 ? '' : ' lalu'}</span></span></div>${p.wa ? dafis([['WhatsApp', E(p.wa)], p.alamat && ['Alamat', E(p.alamat)]]) : ''}
            <ul class="tahap">${TAHAP.map((n, i) => `<li class="${i < p.st || p.st === 3 ? 'l' : i === p.st ? 'k' : ''}"><svg aria-hidden="true"><use href="#hex"/></svg><span>${n === 'Dikirim' && p.kirim !== 'Diantar' ? 'Siap diambil' : n}</span></li>`)
            .join('')}</ul>${dafis([
            ...p.isi.map(([o, q]) => [`${E(Ob(o).n)} × ${q}`, rp(hargaP(p, o) * q)]),
            ['<b class="tebal" style="color:var(--tinta)">Total</b>', `<b class="tebal">${rp(totP(p))}</b>`]
        ])}<div class="baris">${aksiP(p, v)}${p.st ? btn('Kirim atau cetak nota', 'nota', v, 'b2') : ''}</div>${kotakWa('pesan', v)}`
    ];
};

A.toko = v => {
    const o = Ob(v);
    o.toko = !o.toko;
};

A.maju = v => {
    const p = S.pesan.find(x => x.id === v);
    const kr = p.st === 0 && p.isi.find(([o, q]) => Ob(o).stok < q);
    if (kr)
        return kabar(`Stok ${Ob(kr[0]).n} tinggal ${N(Ob(kr[0]).stok)}. Hubungi pembeli dulu.`), false;
    const l = p.isi.map(([o, q]) => [Ob(o), q]);
    const titip = l.filter(([o]) => o.titip);
    const biasa = l.filter(([o]) => !o.titip);
    if (p.st === 0) {
        /* barangnya keluar dari rak saat disiapkan, uangnya dicatat saat selesai */
        const pokok = jum(biasa, ([o, q]) => nilaiS(o, q));
        const setor = jum(titip, ([o, q]) => nilaiS(o, q));
        p.harga = Object.fromEntries(p.isi.map(([o]) => [o, Ob(o).h]));
        catat('online', `Barang pesanan ${p.id}`, [['hpp', pokok], ['stok', -pokok], ['setoran', setor], ['titipan', -setor]], { no: p.id, b: 'apotek', s: '' });
        l.forEach(([o, q]) => terjual(o, q, 'Pesanan ' + p.id));
    }
    p.st++;
    if (p.st === 3) {
        const t = jum(titip, ([o, q]) => hargaP(p, o.id) * q);
        p.tBayar = Date.now();
        catat('online', 'Pesanan ' + p.id, [['qris', totP(p)], ['online', t - totP(p)], ['jualTitip', -t]], { no: p.id, b: 'apotek', s: '' });
    }
    kabar(`${p.id} sekarang ${p.st === 2 && p.kirim !== 'Diantar' ? 'siap diambil' : TAHAP[p.st].toLowerCase()}.`);
};

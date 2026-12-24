/* Kasir */

const nota = k => {
    const p = Pz(k.p);
    return `<div class="nota">
          <div class="atas"><svg aria-hidden="true"><use href="#lambang"/></svg><p class="tebal">Dzaky Farma</p>
            <p class="redup kecil">Jl. Sao Sao No. 238, Kota Kendari</p>
          </div>
          <ul>
            <li class="redup"><span>${k.no}, ${E(p.nama)}<br>${Un(k.unit).n}</span><span style="white-space:nowrap">${hr(0, { day: 'numeric', month: 'short', year: 'numeric' })}</span></li>${biaya(k).map(b => `<li><span>${E(b[0])}</span><span>${rp(b[1])}</span></li>`).join('')}<li class="tot"><span>Total</span><span>${rp(total(k))}</span></li>${k.bayar ? `<li class="redup"><span>Dibayar dengan</span><span>${k.bayar}</span></li>` : ''}</ul>
        </div>`;
};

HAL.kasir = {
    tab: () => [['tagih', `Tagihan (${S.kunj.filter(k => k.st === 'kasir').length})`], ['lunas', 'Sudah dibayar']],
    isi(tb) {
        const l = S.kunj.filter(k => k.bayar);
        if (tb === 'lunas')
            return tbl(['Pasien', 'Cara bayar', '>Total'], l.map(k => R([nm(Pz(k.p).nama, k.no), k.bayar, rp(total(k))], 'nota', k.id)), 'Belum ada pembayaran hari ini.');
        const a = S.kunj.filter(k => k.st === 'kasir');
        const k = a.find(x => x.id === S.pil.kasir) || a[0];
        if (!k)
            return kosong('Tidak ada tagihan menunggu', 'Tagihan muncul setelah pasien selesai di dokter dan apotek.');
        const p = Pz(k.p);
        const t = total(k);
        const K = 'ks' + k.id;
        const jn = jm(k);
        const c = D(K + 'c', jn === 'BPJS' ? 'BPJS' : 'Tunai');
        const u = +String(D(K + 'u')).replace(/\D/g, '');
        const cepat = [...new Set([t, Math.ceil(t / 5e4) * 5e4, Math.ceil(t / 1e5) * 1e5])].slice(0, 3);
        return `<div class="lajur">
              <div>
                <h2>Menunggu bayar</h2>
                <ul class="antre">${a.map(x => `<li><button type="button" data-a="pilihKasir" data-v="${x.id}" aria-pressed="${x === k}"><span class="no">${x.no}</span><b>${E(Pz(x.p).nama)}</b><small class="angka">${rp(total(x))}, ${Un(x.unit).s}</small></button></li>`)
            .join('')}</ul>
              </div>
              <section>${nota(k)}</section>
              <aside class="tumpuk" style="gap:18px">
                <div class="nm">${av(p.nama)}<span><b class="tebal">${E(p.nama)}</b><br><span class="redup kecil">${jn}${p.poin ? `, anggota ${N(p.poin)} poin` : ''}</span></span></div><div class="bayar${jn === 'BPJS' ? '' : ' tiga'}">${['Tunai', 'QRIS', 'Debit', ...(jn === 'BPJS' ? ['BPJS'] : [])].map(x => `<button type="button" data-a="set" data-v="${K}c=${x}" aria-pressed="${x === c}">${x}</button>`)
            .join('')}</div>${c === 'Tunai'
            ? `${fld('Uang diterima', K + 'u', { live: 1, ph: N(t), x: 'inputmode="numeric"' })}<div class="tunai">${cepat.map((x, i) => btn(i ? N(x) : 'Uang pas', 'set', `${K}u=${N(x)}`, 'b2 pas')).join('')}</div>
                <div>
                  <p class="redup">Kembalian</p>
                  <p class="besar" id="kembali">${u >= t ? rp(u - t) : u ? `Kurang ${rp(t - u)}` : 'Rp0'}</p>
                </div>`
            : c === 'QRIS'
                ? '<p class="redup">Kode QR muncul di sini setelah klinik terhubung dengan penyedia QRIS. Di contoh ini pembayaran langsung dianggap lunas.</p>'
                : c === 'BPJS'
                    ? '<p class="redup">Ditanggung BPJS, pasien tidak membayar.</p>'
                    : '<p class="redup">Gesek kartu di mesin EDC, lalu tekan tombol di bawah.</p>'}${btn(c === 'BPJS' ? 'Tutup tagihan' : 'Terima pembayaran', 'bayar', k.id, '', c === 'Tunai' && u < t ? 'disabled' : '')}</aside>
            </div>`;
    }
};

A.pilihKasir = v => {
    S.pil.kasir = +v;
};

A.bayar = v => {
    const k = Kj(v);
    const p = Pz(k.p);
    const t = total(k);
    const c = D('ks' + v + 'c', jm(k) === 'BPJS' ? 'BPJS' : 'Tunai');
    if (c === 'Tunai' && !S.shift.buka)
        return kabar('Buka shift dulu di Penjualan dan shift.'), false;
    k.tetap = biaya(k);
    k.bayar = c;
    if (c !== 'BPJS') {
        const ob = k.ranap ? 0 : jum(k.resep, ([o, q]) => Ob(o).h * q);
        if (t - ob)
            catat(`${k.no} ${p.nama}`, t - ob, 0, c);
        if (ob)
            catat(`Obat ${k.no} ${p.nama}`, ob, 0, c, 'apotek');
        if (p.poin)
            p.poin += Math.floor(t / 1000);
    }
    const s = lanjut(k);
    gambar();
    A.nota(v);
    kabar(`Pembayaran ${p.nama} tercatat. Berikutnya: ${s}.`);
    return false;
};

A.nota = v => {
    dialog(nota(Kj(v)), 1);
    return false;
};

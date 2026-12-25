/* Kasir: tagihan pasien klinik. Notanya ada di nota.js */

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
        const c = D(K + 'c', caraJ(jn));
        const lain = caraJ(jn) === 'Tunai' ? [] : [caraJ(jn)];
        const u = angkaD(K + 'u');
        const cepat = [...new Set([t, Math.ceil(t / 5e4) * 5e4, Math.ceil(t / 1e5) * 1e5])].slice(0, 3);
        return `<div class="lajur">
              <div>
                <h2>Menunggu bayar</h2>
                <ul class="antre">${a.map(x => `<li><button type="button" data-a="pilihKasir" data-v="${x.id}" aria-pressed="${x === k}"><span class="no">${x.no}</span><b>${E(Pz(x.p).nama)}</b><small class="angka">${rp(total(x))}, ${Un(x.unit).s}</small></button></li>`)
            .join('')}</ul>
              </div>
              <section>${notaHtml(notaDari(k.id))}</section>
              <aside class="tumpuk" style="gap:18px">
                <div class="nm">${av(p.nama)}<span><b class="tebal">${E(p.nama)}</b><br><span class="redup kecil">${E(jn)}${p.poin ? `, anggota ${N(p.poin)} poin` : ''}</span></span></div><div class="bayar${lain.length ? '' : ' tiga'}">${['Tunai', 'QRIS', 'Debit', ...lain].map(x => `<button type="button" data-a="set" data-v="${K}c=${x}" aria-pressed="${x === c}">${x}</button>`)
            .join('')}</div>${c === 'Tunai'
            ? `${fld('Uang diterima', K + 'u', { live: 1, ph: N(t), rp: 1 })}<div class="tunai">${cepat.map((x, i) => btn(i ? N(x) : 'Uang pas', 'set', `${K}u=${N(x)}`, 'b2 pas')).join('')}</div>
                <div>
                  <p class="redup">Kembalian</p>
                  <p class="besar" id="kembali">${u >= t ? rp(u - t) : u ? `Kurang ${rp(t - u)}` : 'Rp0'}</p>
                </div>`
            : c === 'QRIS'
                ? qrisContoh(t)
                : c === 'BPJS'
                    ? '<p class="redup">Ditanggung BPJS, pasien tidak membayar.</p>'
                    : c === 'Asuransi'
                    ? `<p class="redup">Ditagihkan ke ${E(jn)}. Bila ada yang tidak ditanggung, pilih cara bayar lain.</p>`
                    : '<p class="redup">Gesek kartu di mesin EDC, lalu tekan tombol di bawah.</p>'}${btn(/BPJS|Asuransi/.test(c) ? 'Tutup tagihan' : 'Terima pembayaran', 'bayar', k.id, '', c === 'Tunai' && u < t ? 'disabled' : '')}</aside>
            </div>`;
    }
};

/* cara bayar yang disarankan menurut penjaminnya */
const caraJ = j => j === 'BPJS' ? 'BPJS' : j === 'Umum' ? 'Tunai' : 'Asuransi';

A.pilihKasir = v => {
    S.pil.kasir = +v;
};

A.bayar = v => {
    const k = Kj(v);
    const p = Pz(k.p);
    const t = total(k);
    const c = D('ks' + v + 'c', caraJ(jm(k)));
    if (c === 'Tunai' && !S.shift.t)
        return kabar('Buka shift dulu di Penjualan dan shift.'), false;
    /* rinciannya dikunci, supaya nota lama tidak berubah saat tarif atau harga diganti */
    Object.assign(k, { tetap: biaya(k), bayar: c, tBayar: Date.now(), terima: c === 'Tunai' ? angkaD('ks' + v + 'u') : t });
    catat('kunj', `${k.no}, ${Un(k.unit).n}`, isiTagihan(k.tetap, c), { no: k.no, u: k.unit, n: 1 });
    if (!/BPJS|Asuransi/.test(c) && p.poin)
        p.poin += Math.floor(t / 1000);
    catatTemu('berobat', p);
    lupa('ks' + v);
    const s = lanjut(k);
    gambar();
    A.nota(v, true);
    kabar(`Pembayaran ${p.nama} tercatat. Berikutnya: ${s}.`);
    return false;
};

/* Nota: tampilan di layar dan saat dicetak, lalu tulisannya untuk WhatsApp dan email.
   Dipakai penjualan apotek (PJ-...), pesanan online (ON-...), dan tagihan klinik (nomor kunjungan) */

const satuanN = r => r.kem ? `${N(r.kem[1])} ${r.kem[0]}, ${N(r.q)} ${r.s}` : `${N(r.q)} ${r.s}`;

const notaDari = v => {
    const n = S.nota.find(x => x.no === v);
    if (n)
        return {
            no: n.no,
            t: n.t,
            siapa: n.plg,
            ket: n.resep ? `Resep ${n.resep.dok}` : '',
            baris: n.isi.map(r => [r.n, `${satuanN(r)} × ${rp(r.h)}${r.d ? `, potongan ${rp(r.d)}` : ''}`, nilaiB(r)]),
            kurang: [n.disk && ['Potongan', -n.disk], n.lain && ['Biaya layanan', n.lain], ...(n.retur || []).map(r => [`Dikembalikan, ${r.n} ${N(r.q)} ${r.s}`, -r.nilai])].filter(Boolean),
            total: n.total - jum(n.retur || [], r => r.nilai),
            cara: n.cara,
            terima: n.retur ? 0 : n.terima,
            wa: n.wa || Pz(n.p)?.wa || '',
            email: n.email || '',
            asli: n
        };
    const o = S.pesan.find(x => x.id === v);
    if (o)
        return {
            no: o.id,
            t: o.tBayar || o.t,
            siapa: o.nama,
            ket: 'Pesanan online',
            baris: o.isi.map(([i, q]) => [Ob(i).n, `${N(q)} ${Ob(i).s} × ${rp(hargaP(o, i))}`, hargaP(o, i) * q]),
            kurang: [],
            total: totP(o),
            cara: o.st === 3 ? 'QRIS' : '',
            terima: 0,
            wa: o.wa || '',
            email: o.email || '',
            asli: o
        };
    const k = Kj(v);
    const p = Pz(k.p);
    return {
        no: k.no,
        t: k.tBayar || Date.now(),
        siapa: p.nama,
        ket: k.jauh ? `Resep ${k.dok}` : Un(k.unit).n,
        baris: biaya(k).map(b => [b[0], '', b[1]]),
        kurang: [],
        total: total(k),
        cara: k.bayar || '',
        terima: k.terima || 0,
        wa: k.wa || p.wa,
        email: k.email || '',
        asli: k
    };
};

const notaHtml = n => `<div class="nota">
      <div class="atas"><svg aria-hidden="true"><use href="#lambang"/></svg><p class="tebal">Dzaky Farma</p>
        <p class="redup kecil">${APOTEK.alamat}</p>
      </div>
      <ul>
        <li class="redup"><span>${n.no}${n.siapa ? ', ' + E(n.siapa) : ''}${n.ket ? `<br>${E(n.ket)}` : ''}</span><span style="white-space:nowrap">${new Date(n.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span></li>${n.baris.map(b => `<li><span>${E(b[0])}${b[1] ? `<br><span class="redup kecil">${E(b[1])}</span>` : ''}</span><span>${rp(b[2])}</span></li>`).join('')}${n.kurang.map(b => `<li class="redup"><span>${E(b[0])}</span><span>${rp(b[1])}</span></li>`).join('')}<li class="tot"><span>Total</span><span>${rp(n.total)}</span></li>${n.cara ? `<li class="redup"><span>Dibayar dengan</span><span>${n.cara}</span></li>` : ''}${n.terima > n.total ? `<li class="redup"><span>Diterima ${rp(n.terima)}</span><span>Kembali ${rp(n.terima - n.total)}</span></li>` : ''}</ul>
    </div>`;

/* tulisan nota. Tanda bintang membuat huruf tebal di WhatsApp, di email tidak dipakai */
const notaTeks = (n, tebal = '*') => [
    `${tebal}Dzaky Farma${tebal}`,
    APOTEK.alamat,
    '',
    `Nota ${n.no}`,
    new Date(n.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + pukul(n.t),
    ...(n.siapa ? [`Untuk ${n.siapa}`] : []),
    '',
    ...n.baris.map(b => `${b[0]}\n${b[1] ? b[1].replace('×', 'x') + ' = ' : ''}${rp(b[2])}`),
    ...n.kurang.map(b => `${b[0]} ${rp(b[1])}`),
    '',
    `${tebal}Total ${rp(n.total)}${tebal}`,
    ...(n.cara ? [`Dibayar dengan ${n.cara}${n.terima > n.total ? ` ${rp(n.terima)}, kembali ${rp(n.terima - n.total)}` : ''}`] : []),
    '',
    'Simpan pesan ini sebagai bukti pembayaran. Terima kasih.'
].join('\n');

const emailSah = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

const kotakKirim = v => {
    const n = notaDari(v);
    return `<section class="kirimN takcetak">
          <h3>Kirim nota ke pembeli</h3>
          <div>${fld('WhatsApp', 'nk.wa', { isi: nomorWa(n.wa) ? n.wa : '', ph: '0812 3456 7890', tipe: 'tel' })}${btn('Kirim', 'kirimNota', v + '/wa', '', 'aria-label="Kirim nota lewat WhatsApp"')}</div>
          <div>${fld('Email', 'nk.em', { isi: n.email, ph: 'nama@contoh.com', tipe: 'email' })}${btn('Kirim', 'kirimNota', v + '/em', 'b2', 'aria-label="Kirim nota lewat email"')}</div>
        </section>`;
};

A.kirimNota = v => {
    const [no, ke] = v.split('/');
    const n = notaDari(no);
    if (ke === 'wa') {
        const w = D('nk.wa', n.wa);
        if (!nomorWa(w))
            return kabar('Isi nomor WhatsApp pembeli, misalnya 0812 3456 7890.'), $('f-nk-wa')?.focus(), false;
        n.asli.wa = w;
        window.open(tautanWa(w, notaTeks(n)), '_blank', 'noopener');
        kabar('WhatsApp dibuka dengan notanya. Tekan kirim di sana.');
    }
    else {
        const e = D('nk.em', n.email).trim();
        if (!emailSah(e))
            return kabar('Isi alamat email pembeli.'), $('f-nk-em')?.focus(), false;
        n.asli.email = e;
        window.open(`mailto:${encodeURIComponent(e)}?subject=${encodeURIComponent(`Nota ${n.no} Dzaky Farma`)}&body=${encodeURIComponent(notaTeks(n, '').replace(/\n/g, '\r\n'))}`, '_self');
        kabar('Email berisi notanya dibuka. Tekan kirim di sana.');
    }
    simpan();
    return false;
};

/* baru = baru saja dibayar, kembaliannya ditampilkan besar */
A.nota = (v, baru) => {
    const n = notaDari(v);
    const kembali = n.terima - n.total;
    lupa('nk.');
    dialog(`<div class="notaD">${notaHtml(n)}<div class="takcetak">${baru === true
        ? `<div><p class="redup">${n.cara === 'Tunai' ? 'Kembali' : 'Lunas lewat ' + n.cara}</p><p class="kembaliB angka">${rp(n.cara === 'Tunai' ? Math.max(0, kembali) : n.total)}</p></div>`
        : ''}${kotakKirim(v)}${(n.asli.isi || []).some(r => r.a) || n.asli.resep?.length ? `<div>${btn('Cetak etiket obat', 'etiket', v, 'b2')}</div>` : ''}</div></div>`, 1, 'lebarD');
    return false;
};

/* etiket: tulisan yang ditempel di bungkus obat resep. Biru untuk obat luar, putih untuk obat yang diminum */
const obatLuar = r => r.s === 'tube' || /salep|krim|gel\b|tetes/i.test(r.n);
const etiketHtml = (siapa, isi) => `<div class="etiketL">${isi.map(r => `<div class="etiket${obatLuar(r) ? ' luar' : ''}">
      <p class="kecil">Dzaky Farma, ${APOTEK.alamat}</p>
      <p><b>${E(siapa)}</b><span>${hr(0, { day: 'numeric', month: 'short', year: 'numeric' })}</span></p>
      <p class="tebal">${E(r.n)}, ${N(r.q)} ${E(r.s)}</p>
      <p class="atr">${E(r.a || 'Aturan pakai belum diisi')}</p>${obatLuar(r) ? '\n      <p class="tebal">Obat luar</p>' : ''}
    </div>`).join('')}</div>`;

A.etiket = v => {
    const n = S.nota.find(x => x.no === v);
    const k = n ? null : Kj(v);
    dialog(n
        ? etiketHtml(n.resep?.pasien || n.plg || 'Pembeli', n.isi.filter(r => r.a))
        : etiketHtml(Pz(k.p).nama, k.resep.map(([o, q, a]) => ({ n: Ob(o).n, s: Ob(o).s, q, a }))), 1);
    return false;
};
